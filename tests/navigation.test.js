import { test } from 'node:test'
import assert from 'node:assert/strict'
import { goBackOr, canGoBack } from '../src/services/navigation.js'

function fakeRouter() {
  const calls = []
  return { calls, back: () => calls.push(['back']), push: p => calls.push(['push', p]) }
}

test('goes back when the app has an earlier page', () => {
  const r = fakeRouter()
  assert.equal(goBackOr(r, '/home', { back: '/search?q=phnom' }), 'back')
  assert.deepEqual(r.calls, [['back']])
})

test('goes to the fallback when there is no earlier page', () => {
  const r = fakeRouter()
  assert.equal(goBackOr(r, '/home', { back: null }), 'fallback')
  assert.deepEqual(r.calls, [['push', '/home']])
  const r2 = fakeRouter()
  assert.equal(goBackOr(r2, '/search', null), 'fallback')
  assert.deepEqual(r2.calls, [['push', '/search']])
})

test('canGoBack is false for an empty state', () => {
  assert.equal(canGoBack({}), false)
  assert.equal(canGoBack(null), false)
  assert.equal(canGoBack({ back: '/x' }), true)
})
