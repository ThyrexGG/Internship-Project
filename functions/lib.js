// Pure helpers for the Cloud Functions. No Firebase here, so they are easy to test.

const DAY_MS = 24 * 60 * 60 * 1000
const ID_RETENTION_DAYS = 30

// Keep in step with src/services/retention.js (the website's admin button uses the same rule)
const ID_DETAIL_FIELDS = ['idNumber', 'userName', 'userEmail', 'userAvatar', 'faceMatchScore', 'matchMethod', 'livenessPassed', 'consent']

function isIdDetailsExpired (request, now = new Date(), days = ID_RETENTION_DAYS) {
  if (!request || request.sample || request.idDetailsDeletedAt) return false
  if (request.status !== 'approved' && request.status !== 'rejected') return false
  const decided = new Date(request.reviewedAt || NaN).getTime()
  return Number.isFinite(decided) && now.getTime() - decided >= days * DAY_MS
}

function idErasePatch (now = new Date()) {
  const patch = { idDetailsDeletedAt: now.toISOString() }
  for (const field of ID_DETAIL_FIELDS) patch[field] = null
  return patch
}

// Types of notification that are worth an email or a push. Sample or admin-only ones never are.
const ALERT_TYPES = ['booking', 'payment', 'system']

function shouldAlert (notification) {
  return !!notification && typeof notification.userId === 'string' && notification.userId !== '' &&
    ALERT_TYPES.includes(notification.type) && !notification.targetRole
}

// Email is on unless the person turned it off in Settings
function emailAllowed (privateDetails) {
  return !!privateDetails && !!privateDetails.email && privateDetails.emailAlerts !== false
}

function cleanText (value, max) {
  return String(value || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
}

function buildEmail (notification, appUrl) {
  const title = cleanText(notification.title, 120) || 'New alert on HomeSweet'
  const body = cleanText(notification.desc, 400)
  const link = appUrl || 'https://homesweet.site'
  return {
    subject: title,
    text: `${title}\n\n${body}\n\nOpen HomeSweet: ${link}\n\nYou can turn these emails off in Settings.`,
    html: `<p><strong>${escapeHtml(title)}</strong></p><p>${escapeHtml(body)}</p><p><a href="${escapeHtml(link)}">Open HomeSweet</a></p><p style="color:#777;font-size:12px">You can turn these emails off in Settings.</p>`
  }
}

function escapeHtml (s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function buildPush (notification, tokens, appUrl) {
  return {
    tokens: [...new Set(tokens || [])].filter(Boolean).slice(0, 20),
    notification: { title: cleanText(notification.title, 80) || 'HomeSweet', body: cleanText(notification.desc, 160) },
    data: { url: appUrl || 'https://homesweet.site' }
  }
}

module.exports = { ID_RETENTION_DAYS, ID_DETAIL_FIELDS, isIdDetailsExpired, idErasePatch, shouldAlert, emailAllowed, buildEmail, buildPush }
