/**
 * Identity-verification records.
 *
 * Rule: nothing is invented. A value we do not have is stored as null and shown as "Not provided".
 * Sample pictures and temporary browser ("blob:") addresses are never stored.
 */

/** Records written by this version only say "liveness passed" when the head turns were detected. */
export const CHECKS_VERSION = 2

// Stand-in values that older versions of the app saved when the real value was missing.
const INVENTED = ['Resident Applicant', 'applicant@example.com', 'Verified']
const NOT_A_STORED_IMAGE = ['blob:', '/examples/', 'https://images.unsplash.com/']

const text = (value) => {
  const s = String(value ?? '').trim()
  return s && !INVENTED.includes(s) ? s : null
}

/**
 * What the verification page should do for a user's saved status:
 * 'pending' and 'verified' only show the status, 'rejected' may try again, anything else starts.
 */
export function verificationGate(status) {
  if (status === 'pending' || status === 'verified') return status
  return status === 'rejected' ? 'rejected' : 'start'
}

/** The address of a picture we really hold, or null. */
export function storedImage(url) {
  const s = String(url || '').trim()
  return s && !NOT_A_STORED_IMAGE.some(prefix => s.startsWith(prefix)) ? s : null
}

/**
 * The document saved in `verification_requests`. Returns null when nobody is signed in,
 * because a request that belongs to no account cannot be reviewed.
 */
export function buildVerificationRequest({ user, profile, idData, face, liveness, kycMode, consent, now = new Date() }) {
  if (!user?.uid) return null
  const profileName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')
  return {
    userId: user.uid,
    userName: text(user.displayName) || text(profileName),
    userEmail: text(user.email),
    userAvatar: storedImage(user.photoURL),
    idType: 'National ID',
    idNumber: text(idData?.idNumber),
    kycMode,
    consent: consent || null,
    // The ID photo and the selfie are never uploaded, so there is nothing to point to.
    idPreviewUrl: null,
    selfieUrl: null,
    faceMatchScore: face?.faceMatchScore ?? null,
    matchMethod: face?.matchMethod ?? 'manual_override',
    livenessPassed: liveness?.livenessPassed === true,
    checksVersion: CHECKS_VERSION,
    status: 'pending',
    submittedAt: now.toISOString()
  }
}

/**
 * A record as the admin should see it. Older records may hold stand-in names, sample pictures,
 * and "liveness passed" even when no head turn was detected. Sample records are left as written.
 */
export function reviewableRequest(record) {
  if (record.sample) return record
  const livenessReliable = record.checksVersion >= CHECKS_VERSION
  return {
    ...record,
    userName: text(record.userName),
    userEmail: text(record.userEmail),
    userAvatar: storedImage(record.userAvatar),
    idNumber: text(record.idNumber),
    idPreviewUrl: storedImage(record.idPreviewUrl),
    selfieUrl: storedImage(record.selfieUrl),
    livenessPassed: livenessReliable ? record.livenessPassed === true : null
  }
}

/** What to print for the liveness result. */
export function livenessLabel(record) {
  if (record.idDetailsDeletedAt) return 'Deleted'
  if (record.livenessPassed === true) return 'Passed (head-turn challenge)'
  if (record.livenessPassed === false) return 'Not passed — check manually'
  return 'Not reliable (older record)'
}
