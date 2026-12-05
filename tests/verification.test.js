import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildVerificationRequest, reviewableRequest, storedImage, livenessLabel, verificationGate } from '../src/services/verification.js'

const user = { uid: 'test-uid-1' }
const now = new Date('2026-12-06T00:00:00Z')

test('only people without a pending or approved request start the check', () => {
  assert.equal(verificationGate('pending'), 'pending')
  assert.equal(verificationGate('verified'), 'verified')
  assert.equal(verificationGate('rejected'), 'rejected')
  assert.equal(verificationGate('unverified'), 'start')
  assert.equal(verificationGate(undefined), 'start')
})

test('nobody signed in means no request', () => {
  assert.equal(buildVerificationRequest({ user: null, kycMode: 'test' }), null)
  assert.equal(buildVerificationRequest({ user: {}, kycMode: 'test' }), null)
})

test('missing values are saved as null, never made up', () => {
  const r = buildVerificationRequest({ user, kycMode: 'test', now })
  for (const key of ['userName', 'userEmail', 'userAvatar', 'idNumber', 'idPreviewUrl', 'selfieUrl', 'faceMatchScore', 'consent']) {
    assert.equal(r[key], null, key)
  }
  assert.equal(r.livenessPassed, false)
  assert.equal(r.matchMethod, 'manual_override')
  assert.equal('sex' in r, false)
  assert.equal('nationality' in r, false)
})

test('real values are kept', () => {
  const r = buildVerificationRequest({
    user: { uid: 'u', email: 'tester@example.test', photoURL: 'https://example.test/me.jpg' },
    profile: { firstName: 'Test', lastName: 'Person' },
    idData: { idNumber: '000000000' },
    face: { faceMatchScore: 71, matchMethod: 'biometric' },
    liveness: { livenessPassed: true },
    kycMode: 'test',
    now
  })
  assert.equal(r.userName, 'Test Person')
  assert.equal(r.userAvatar, 'https://example.test/me.jpg')
  assert.equal(r.idNumber, '000000000')
  assert.equal(r.faceMatchScore, 71)
  assert.equal(r.livenessPassed, true)
})

test('sample and temporary pictures do not count as stored', () => {
  assert.equal(storedImage('blob:http://localhost/abc'), null)
  assert.equal(storedImage('/examples/id_good.png'), null)
  assert.equal(storedImage(''), null)
  assert.equal(storedImage('https://example.test/id.jpg'), 'https://example.test/id.jpg')
})

test('older records lose their stand-in values and their liveness claim', () => {
  const old = reviewableRequest({
    userName: 'Resident Applicant',
    userEmail: 'applicant@example.com',
    idNumber: 'Verified',
    idPreviewUrl: '/examples/id_good.png',
    selfieUrl: '/examples/selfie_good.png',
    livenessPassed: true
  })
  assert.deepEqual(
    [old.userName, old.userEmail, old.idNumber, old.idPreviewUrl, old.selfieUrl, old.livenessPassed],
    [null, null, null, null, null, null]
  )
  assert.equal(livenessLabel(old), 'Not reliable (older record)')
})

test('labelled sample records are shown as written', () => {
  const sample = { sample: true, idPreviewUrl: '/examples/id_good.png', livenessPassed: true }
  assert.equal(reviewableRequest(sample), sample)
})
