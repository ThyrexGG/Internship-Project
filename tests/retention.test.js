import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isIdDetailsExpired, idErasePatch, ID_DETAIL_FIELDS } from '../src/services/retention.js'

const now = new Date('2026-12-31T00:00:00Z')
const decided = daysAgo => new Date(now.getTime() - daysAgo * 86400000).toISOString()

test('a decision older than 30 days expires, a newer one does not', () => {
  assert.equal(isIdDetailsExpired({ status: 'approved', reviewedAt: decided(31) }, now), true)
  assert.equal(isIdDetailsExpired({ status: 'rejected', reviewedAt: decided(30) }, now), true)
  assert.equal(isIdDetailsExpired({ status: 'approved', reviewedAt: decided(29) }, now), false)
})

test('requests still waiting, already erased, sample or undated never expire', () => {
  assert.equal(isIdDetailsExpired({ status: 'pending', reviewedAt: decided(90) }, now), false)
  assert.equal(isIdDetailsExpired({ status: 'approved', reviewedAt: decided(90), idDetailsDeletedAt: 'x' }, now), false)
  assert.equal(isIdDetailsExpired({ status: 'approved', reviewedAt: decided(90), sample: true }, now), false)
  assert.equal(isIdDetailsExpired({ status: 'approved' }, now), false)
  assert.equal(isIdDetailsExpired(null, now), false)
})

test('erasing keeps the decision and removes the personal details', () => {
  const patch = idErasePatch(now)
  assert.equal(patch.idDetailsDeletedAt, now.toISOString())
  for (const field of ID_DETAIL_FIELDS) assert.equal(patch[field], null, field)
  for (const kept of ['status', 'reviewedAt', 'reviewedBy', 'userId', 'submittedAt']) assert.equal(kept in patch, false, kept)
})
