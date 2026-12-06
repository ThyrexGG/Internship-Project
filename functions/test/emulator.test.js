// Runs the real functions on the Firebase emulators. Needs Java 21 (see functions/README.md).
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const admin = require('firebase-admin')

let db
let eraseExpiredIdDetails
before(() => {
  // Loading the functions file also sets up the admin connection (project id comes from the emulator)
  ;({ eraseExpiredIdDetails } = require('../index'))
  db = admin.firestore()
})

// Close the database connection so the test run can end
after(async () => { await admin.app().delete() })

const wait = async (fn, ms = 20000) => {
  const end = Date.now() + ms
  for (;;) {
    const value = await fn()
    if (value || Date.now() > end) return value
    await new Promise(r => setTimeout(r, 400))
  }
}
const outbox = async () => (await db.collection('dev_outbox').get()).docs.map(d => d.data())

test('a new notification is sent by email and push', async () => {
  await db.doc('users/ann/private/details').set({ email: 'ann@example.test' })
  await db.doc('users/ann/private/push').set({ tokens: ['token-1', 'token-2'] })
  await db.collection('notifications').add({ userId: 'ann', type: 'booking', title: 'New request', desc: 'Someone applied', senderId: 'bob' })
  const sent = await wait(async () => { const o = await outbox(); return o.length >= 2 ? o : null })
  assert.ok(sent, 'nothing was written to the outbox')
  assert.ok(sent.some(m => m.kind === 'email' && m.to === 'ann@example.test' && m.subject === 'New request'))
  assert.ok(sent.some(m => m.kind === 'push' && m.userId === 'ann' && m.tokens === 2))
})

test('someone who turned email off gets no email, and admin-only items send nothing', async () => {
  await db.doc('users/cat/private/details').set({ email: 'cat@example.test', emailAlerts: false })
  await db.collection('notifications').add({ userId: 'cat', type: 'booking', title: 'Quiet one', desc: 'x', senderId: 'bob' })
  await db.collection('notifications').add({ targetRole: 'admin', type: 'system', title: 'Admin only', desc: 'x', senderId: 'bob' })
  await new Promise(r => setTimeout(r, 4000))
  const o = await outbox()
  assert.ok(!o.some(m => m.to === 'cat@example.test'))
  assert.ok(!o.some(m => m.subject === 'Admin only'))
})

test('the daily job erases ID details older than 30 days and nothing else', async () => {
  const old = new Date(Date.now() - 40 * 86400000).toISOString()
  const recent = new Date(Date.now() - 5 * 86400000).toISOString()
  await db.doc('verification_requests/old').set({ userId: 'u1', userName: 'Old', idNumber: '111', status: 'approved', reviewedAt: old })
  await db.doc('verification_requests/new').set({ userId: 'u2', userName: 'New', idNumber: '222', status: 'approved', reviewedAt: recent })
  await db.doc('verification_requests/waiting').set({ userId: 'u3', userName: 'Wait', idNumber: '333', status: 'pending' })
  const erased = await eraseExpiredIdDetails()
  assert.equal(erased, 1)
  const [a, b, c] = await Promise.all(['old', 'new', 'waiting'].map(id => db.doc(`verification_requests/${id}`).get()))
  assert.equal(a.data().idNumber, null)
  assert.ok(a.data().idDetailsDeletedAt)
  assert.equal(a.data().status, 'approved')
  assert.equal(b.data().idNumber, '222')
  assert.equal(c.data().idNumber, '333')
})
