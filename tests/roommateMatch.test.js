import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HABITS, PROFILE_FIELDS, buildRoommateProfile, scoreMatch, rankMatches, matchState, isCompleteHabits } from '../src/services/roommateMatch.js'

const habits = { sleep: 'early', cleanliness: 4, smoking: 'no', noise: 'quiet', study: 'evening' }
const person = (uid, extra = {}) => ({ uid, optedIn: true, displayName: uid, ...habits, ...extra })

test('identical habits score 100, opposite habits score low', () => {
  assert.equal(scoreMatch(person('a'), person('b')).score, 100)
  const opposite = person('c', { sleep: 'late', cleanliness: 1, smoking: 'yes', noise: 'lively', study: 'morning' })
  assert.ok(scoreMatch(person('a'), opposite).score < 20)
})

test('a smoker and a no-smoking person clash, a near miss does not', () => {
  const clash = scoreMatch(person('a'), person('b', { smoking: 'yes' }))
  const near = scoreMatch(person('a'), person('b', { smoking: 'outside' }))
  assert.ok(near.score > clash.score)
  assert.ok(clash.differ.includes('smoking'))
})

test('the score never depends on gender, relationship status or nationality', () => {
  const plain = scoreMatch(person('a'), person('b', { sleep: 'middle' }))
  const withPrivate = scoreMatch(
    person('a', { gender: 'Female', relationship: 'Single', nationality: 'Cambodian' }),
    person('b', { sleep: 'middle', gender: 'Male', relationship: 'In a relationship', nationality: 'French' })
  )
  assert.deepEqual(withPrivate, plain)
})

test('the saved profile holds habits and a first name, nothing more', () => {
  const saved = buildRoommateProfile('u1', 'Sokha', { ...habits, gender: 'x', relationship: 'y' })
  assert.deepEqual(Object.keys(saved).sort(), [...PROFILE_FIELDS].sort())
  assert.equal(saved.optedIn, true)
  assert.equal(buildRoommateProfile('u1', 'Sokha', { ...habits, sleep: 'never' }), null)
  assert.equal(buildRoommateProfile('u1', 'Sokha', {}), null)
})

test('ranking lists only people who opted in, never yourself, best first', () => {
  const me = person('me')
  const list = rankMatches(me, [
    person('far', { sleep: 'late', cleanliness: 1 }),
    person('twin'),
    person('hidden', { optedIn: false }),
    person('me'),
    { uid: 'nohabits', optedIn: true }
  ])
  assert.deepEqual(list.map(e => e.profile.uid), ['twin', 'far'])
})

test('every habit has allowed answers, and missing ones are incomplete', () => {
  for (const key of Object.keys(HABITS)) assert.ok(HABITS[key].length >= 3)
  assert.equal(isCompleteHabits(habits), true)
  assert.equal(isCompleteHabits({ ...habits, noise: undefined }), false)
})

test('chat opens only after both agree', () => {
  assert.equal(matchState('a', 'b', []), 'none')
  assert.equal(matchState('a', 'b', [{ fromUid: 'a', toUid: 'b', status: 'pending' }]), 'sent')
  assert.equal(matchState('a', 'b', [{ fromUid: 'b', toUid: 'a', status: 'pending' }]), 'received')
  assert.equal(matchState('a', 'b', [{ fromUid: 'b', toUid: 'a', status: 'accepted' }]), 'matched')
  assert.equal(matchState('a', 'b', [{ fromUid: 'a', toUid: 'b', status: 'declined' }]), 'declined')
})
