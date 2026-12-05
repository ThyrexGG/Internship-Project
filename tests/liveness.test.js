import { test } from 'node:test'
import assert from 'node:assert/strict'
import { turnDetected } from '../src/services/liveness.js'

// Made-up face points: jaw from x=0 to x=100, nose tip wherever we put it
const face = noseX => {
  const points = []
  points[0] = { x: 0 }
  points[16] = { x: 100 }
  points[30] = { x: noseX }
  return points
}

test('looking straight ahead passes neither turn', () => {
  assert.equal(turnDetected('turnRight', face(50)), false)
  assert.equal(turnDetected('turnLeft', face(50)), false)
})

test('each turn is only accepted for its own stage', () => {
  assert.equal(turnDetected('turnRight', face(30)), true)
  assert.equal(turnDetected('turnLeft', face(30)), false)
  assert.equal(turnDetected('turnLeft', face(70)), true)
  assert.equal(turnDetected('turnRight', face(70)), false)
})

test('missing points or other stages never pass', () => {
  assert.equal(turnDetected('turnRight', []), false)
  assert.equal(turnDetected('turnRight', undefined), false)
  assert.equal(turnDetected('done', face(30)), false)
})
