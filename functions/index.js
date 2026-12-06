// HomeSweet Cloud Functions.
//   sendNotificationAlerts: a new notification is also sent by email and push (if the person allows it).
//   deleteExpiredIdDetails: every day, erases ID details 30 days after a decision.
// Deploying needs the Firebase Blaze plan. See functions/README.md.

const { onDocumentCreated } = require('firebase-functions/v2/firestore')
const { onSchedule } = require('firebase-functions/v2/scheduler')
const { defineSecret } = require('firebase-functions/params')
const logger = require('firebase-functions/logger')
const admin = require('firebase-admin')
const lib = require('./lib')

admin.initializeApp()
const db = admin.firestore()

// Secrets and settings live in Firebase, never in the website code
const RESEND_API_KEY = defineSecret('RESEND_API_KEY')
// Plain settings (not secret). Set them in functions/.env.<project id> to change them.
const MAIL_FROM = () => process.env.MAIL_FROM || 'HomeSweet <onboarding@resend.dev>'
const APP_URL = () => process.env.APP_URL || 'https://homesweet.site'

const inEmulator = () => process.env.FUNCTIONS_EMULATOR === 'true'

async function sendEmail (to, mail) {
  if (inEmulator()) {
    // Nothing is sent from the emulator: it is written down so a test can read it
    await db.collection('dev_outbox').add({ kind: 'email', to, subject: mail.subject, text: mail.text, at: new Date().toISOString() })
    return true
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_FROM(), to: [to], subject: mail.subject, text: mail.text, html: mail.html })
  })
  if (!response.ok) throw new Error(`Email provider answered ${response.status}`)
  return true
}

async function sendPush (userId, payload) {
  if (!payload.tokens.length) return 0
  if (inEmulator()) {
    await db.collection('dev_outbox').add({ kind: 'push', userId, title: payload.notification.title, tokens: payload.tokens.length, at: new Date().toISOString() })
    return payload.tokens.length
  }
  const result = await admin.messaging().sendEachForMulticast(payload)
  // Forget device addresses that no longer work
  const dead = payload.tokens.filter((token, i) => !result.responses[i].success &&
    /registration-token-not-registered|invalid-registration-token/.test(result.responses[i].error?.code || ''))
  if (dead.length) {
    await db.doc(`users/${userId}/private/push`).set({ tokens: admin.firestore.FieldValue.arrayRemove(...dead) }, { merge: true })
  }
  return result.successCount
}

exports.sendNotificationAlerts = onDocumentCreated(
  { document: 'notifications/{notificationId}', secrets: [RESEND_API_KEY] },
  async (event) => {
    const notification = event.data && event.data.data()
    if (!lib.shouldAlert(notification)) return
    const uid = notification.userId
    const [details, push] = await Promise.all([
      db.doc(`users/${uid}/private/details`).get(),
      db.doc(`users/${uid}/private/push`).get()
    ])
    const appUrl = APP_URL()

    // One failure must not stop the other way of telling the person
    const jobs = []
    if (lib.emailAllowed(details.data())) jobs.push(sendEmail(details.data().email, lib.buildEmail(notification, appUrl)))
    const tokens = (push.data() && push.data().tokens) || []
    if (details.data() && details.data().pushAlerts !== false && tokens.length) jobs.push(sendPush(uid, lib.buildPush(notification, tokens, appUrl)))
    const results = await Promise.allSettled(jobs)
    for (const r of results) if (r.status === 'rejected') logger.warn('Alert not sent', r.reason && r.reason.message)
  }
)

// Used by the schedule below and by the tests
async function eraseExpiredIdDetails (now = new Date()) {
  const cutoff = new Date(now.getTime() - lib.ID_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const snap = await db.collection('verification_requests').where('reviewedAt', '<=', cutoff).get()
  let erased = 0
  for (const docSnap of snap.docs) {
    if (!lib.isIdDetailsExpired(docSnap.data(), now)) continue
    await docSnap.ref.update(lib.idErasePatch(now))
    erased++
  }
  return erased
}
exports.eraseExpiredIdDetails = eraseExpiredIdDetails

exports.deleteExpiredIdDetails = onSchedule(
  { schedule: 'every day 03:00', timeZone: 'Asia/Phnom_Penh' },
  async () => {
    const erased = await eraseExpiredIdDetails()
    logger.info(`Erased the ID details of ${erased} request(s)`)
  }
)
