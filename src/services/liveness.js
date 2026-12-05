/** Head-turn check used by the liveness step. */

/** How long the person has to finish both turns before the request goes to manual review. */
export const LIVENESS_TIMEOUT_SECONDS = 45

/**
 * True when the 68 face points show the turn this stage asks for. It compares how far the nose tip
 * (point 30) is from each side of the jaw (points 0 and 16).
 */
export function turnDetected(stage, positions) {
  const nose = positions?.[30]
  const left = positions?.[0]
  const right = positions?.[16]
  if (!nose || !left || !right) return false
  const toLeft = nose.x - left.x
  const toRight = right.x - nose.x
  if (toRight <= 0) return false
  if (stage === 'turnRight') return toLeft / toRight < 0.7
  if (stage === 'turnLeft') return toLeft / toRight > 1.4
  return false
}
