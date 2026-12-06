// Deleting identity-check details on time. Pure functions, so they are easy to test.
// The decision itself (who, when, approved or rejected) is kept; the personal details are erased.

import { ID_RETENTION_DAYS } from '../config/legal.js'

const DAY_MS = 24 * 60 * 60 * 1000

/** Fields that identify the person or describe their ID check. Erased after the retention period. */
export const ID_DETAIL_FIELDS = [
  'idNumber', 'userName', 'userEmail', 'userAvatar',
  'faceMatchScore', 'matchMethod', 'livenessPassed', 'consent'
]

/** A request was decided (approved or rejected) at least `days` days before `now`, and not yet erased. */
export function isIdDetailsExpired (request, now = new Date(), days = ID_RETENTION_DAYS) {
  if (!request || request.sample || request.idDetailsDeletedAt) return false
  if (request.status !== 'approved' && request.status !== 'rejected') return false
  const decided = new Date(request.reviewedAt || NaN).getTime()
  return Number.isFinite(decided) && now.getTime() - decided >= days * DAY_MS
}

/** The update that erases a request's personal details but keeps the decision. */
export function idErasePatch (now = new Date()) {
  const patch = { idDetailsDeletedAt: now.toISOString() }
  for (const field of ID_DETAIL_FIELDS) patch[field] = null
  return patch
}
