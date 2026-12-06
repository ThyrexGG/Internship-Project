const { test } = require('node:test')
const assert = require('node:assert/strict')
const lib = require('../lib')

const now = new Date('2026-12-31T00:00:00Z')
const daysAgo = n => new Date(now.getTime() - n * 86400000).toISOString()

test('only decided requests older than 30 days expire', () => {
  assert.equal(lib.isIdDetailsExpired({ status: 'approved', reviewedAt: daysAgo(31) }, now), true)
  assert.equal(lib.isIdDetailsExpired({ status: 'rejected', reviewedAt: daysAgo(30) }, now), true)
  assert.equal(lib.isIdDetailsExpired({ status: 'approved', reviewedAt: daysAgo(29) }, now), false)
  assert.equal(lib.isIdDetailsExpired({ status: 'pending', reviewedAt: daysAgo(90) }, now), false)
  assert.equal(lib.isIdDetailsExpired({ status: 'approved', reviewedAt: daysAgo(90), idDetailsDeletedAt: 'x' }, now), false)
})

test('erasing removes the details and keeps the decision', () => {
  const patch = lib.idErasePatch(now)
  for (const field of lib.ID_DETAIL_FIELDS) assert.equal(patch[field], null)
  for (const kept of ['status', 'reviewedAt', 'reviewedBy', 'userId']) assert.equal(kept in patch, false)
})

test('alerts go only to a named person, for the right kinds of notification', () => {
  assert.equal(lib.shouldAlert({ userId: 'u1', type: 'booking' }), true)
  assert.equal(lib.shouldAlert({ userId: 'u1', type: 'maintenance' }), false)
  assert.equal(lib.shouldAlert({ targetRole: 'admin', type: 'system' }), false)
  assert.equal(lib.shouldAlert({ userId: '', type: 'booking' }), false)
  assert.equal(lib.shouldAlert(null), false)
})

test('email is sent when there is an address and it was not turned off', () => {
  assert.equal(lib.emailAllowed({ email: 'a@example.test' }), true)
  assert.equal(lib.emailAllowed({ email: 'a@example.test', emailAlerts: false }), false)
  assert.equal(lib.emailAllowed({ emailAlerts: true }), false)
  assert.equal(lib.emailAllowed(undefined), false)
})

test('the email is short, safe to show, and says how to stop it', () => {
  const mail = lib.buildEmail({ title: 'New <b>request</b>', desc: 'Line one\nLine two "quoted"' }, 'https://example.test')
  assert.equal(mail.subject, 'New <b>request</b>')
  assert.ok(!mail.html.includes('<b>request</b>'))
  assert.ok(mail.html.includes('&lt;b&gt;'))
  assert.ok(!mail.text.includes('\nLine two'))
  assert.ok(/turn these emails off/.test(mail.text))
})

test('push is limited to 20 different devices', () => {
  const tokens = Array.from({ length: 30 }, (_, i) => 't' + (i % 25))
  const push = lib.buildPush({ title: 'T', desc: 'D' }, tokens, 'https://example.test')
  assert.equal(push.tokens.length, 20)
  assert.equal(new Set(push.tokens).size, 20)
})
