/**
 * Central legal / data-protection configuration.
 * Keep the version string in sync with docs/legal/ when the policy text changes.
 */

export const LEGAL_VERSION = '2026-11-20-draft'
export const LEGAL_UPDATED = '20 November 2026'

/** HomeSweet is for adults only: tenants and landlords alike. */
export const MIN_AGE = 18

/** Fixed demo ID number used in test mode. It is not a real person's number. */
export const DEMO_ID_NUMBER = '098214753'

/** Days we keep ID-verification data after a decision, if live mode is ever switched on. */
export const ID_RETENTION_DAYS = 30

/**
 * Parse a date of birth from a Date, 'yyyy-mm-dd' (date input), 'dd/mm/yyyy' or '09 Oct, 2006'.
 * Returns a Date, or null when it is not a real calendar date.
 */
export function parseBirthDate(input) {
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input
  const s = String(input || '').trim()
  let y, m, d
  let hit = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (hit) {
    y = +hit[1]; m = +hit[2]; d = +hit[3]
  } else if ((hit = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) {
    d = +hit[1]; m = +hit[2]; y = +hit[3]
  } else if ((hit = s.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/))) {
    const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(hit[2].slice(0, 3).toLowerCase())
    if (month < 0) return null
    d = +hit[1]; m = month + 1; y = +hit[3]
  } else {
    return null
  }
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

/** Whole years between a birth date and today. */
export function ageFromBirthDate(birth, today = new Date()) {
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

/**
 * Age gate. Returns 'adult', 'minor' or 'invalid' (not a real date, in the future, or before 1900).
 * The date itself is never stored by the sign-up flow: only the pass/fail result is used.
 */
export function checkAge(input, today = new Date()) {
  const birth = parseBirthDate(input)
  if (!birth || birth > today || birth.getFullYear() < 1900) return 'invalid'
  return ageFromBirthDate(birth, today) >= MIN_AGE ? 'adult' : 'minor'
}

/**
 * What we tell people, right where they upload an ID. Keep in step with what the code really does:
 * - the ID photo is never uploaded or saved by HomeSweet (it is a browser-session blob URL);
 * - in test mode nothing leaves the device;
 * - in live mode the photo is sent once to Google Cloud Vision to read the number.
 * NOTE: the 30-day deletion promised for live mode needs the scheduled job in
 * docs/legal/01_DATA_PROTECTION_POLICY.md (blocker B5) before live mode may be switched on.
 */
export const ID_PRIVACY = {
  test: {
    headline: 'Your ID photo stays on this device',
    points: [
      'It is not uploaded and not saved anywhere.',
      'It is cleared as soon as you finish or leave this page.',
      'Test results are deleted when the test round ends.'
    ],
    received: 'Photo received. It stays on this device, is not uploaded or saved, and is cleared when you leave this page.',
    short: 'Test mode: your ID photo stays on this device and is not sent anywhere.'
  },
  live: {
    headline: `We keep your ID details for ${ID_RETENTION_DAYS} days at most`,
    points: [
      'The photo is sent once to Google Cloud Vision to read the number. HomeSweet does not save the photo.',
      `Your ID number and the result are deleted within ${ID_RETENTION_DAYS} days of a decision.`,
      'Only you and HomeSweet reviewers can see them, never landlords or other tenants.'
    ],
    received: `Photo received. It is used once to read your ID number and is not saved by HomeSweet. Your ID details are deleted within ${ID_RETENTION_DAYS} days of a decision.`,
    short: `Your ID details are deleted within ${ID_RETENTION_DAYS} days of a decision. The photo is not saved.`
  }
}

/**
 * Identity-verification (KYC) mode, set with VUE_APP_KYC_MODE at build time.
 *
 *   off  - the verification flow is paused; nobody can submit anything.
 *   test - (default) the flow runs for usability testing only. The user must
 *          confirm they are using the synthetic demo ID, and the ID is never
 *          sent to a third-party OCR service.
 *   live - real identity checks with a real consent step. Do NOT use until the
 *          open items in docs/legal/01_DATA_PROTECTION_POLICY.md are closed.
 *
 * Any unrecognised value fails safe to 'off'.
 */
const RAW_KYC_MODE = String(process.env.VUE_APP_KYC_MODE || 'test').trim().toLowerCase()
export const KYC_MODE = ['off', 'test', 'live'].includes(RAW_KYC_MODE) ? RAW_KYC_MODE : 'off'

/** Build the consent record stored alongside an account or a KYC submission. */
export function buildConsentRecord(extra = {}) {
  return {
    version: LEGAL_VERSION,
    acceptedAt: new Date().toISOString(),
    ...extra
  }
}
