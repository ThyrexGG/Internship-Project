// Roommate matching by everyday habits. Pure functions, so they can be tested.
//
// RULE: only the five habits below are ever looked at. Gender, relationship status,
// nationality, age, religion and the like are never read, stored here or used to rank anyone.

export const HABITS = {
  sleep: ['early', 'middle', 'late'],
  cleanliness: [1, 2, 3, 4, 5],
  smoking: ['no', 'outside', 'yes'],
  noise: ['quiet', 'some', 'lively'],
  study: ['morning', 'afternoon', 'evening', 'night']
}

export const HABIT_KEYS = Object.keys(HABITS)

// How much each habit counts towards the score (adds up to 1)
const WEIGHTS = { sleep: 0.25, cleanliness: 0.25, smoking: 0.2, noise: 0.15, study: 0.15 }

/** The fields saved in a roommate profile. Nothing else is accepted by the rules either. */
export const PROFILE_FIELDS = ['uid', 'optedIn', 'displayName', ...HABIT_KEYS, 'updatedAt']

/** True when every habit holds one of its allowed answers. */
export function isCompleteHabits (profile) {
  return HABIT_KEYS.every(key => HABITS[key].includes(profile?.[key]))
}

/** The document to save for a person who chose to take part. Only habits and a first name. */
export function buildRoommateProfile (uid, displayName, habits, now = new Date()) {
  const profile = { uid, optedIn: true, displayName: String(displayName || '').trim().slice(0, 40) || 'Student', updatedAt: now.toISOString() }
  for (const key of HABIT_KEYS) profile[key] = habits?.[key]
  if (!isCompleteHabits(profile)) return null
  return profile
}

const ordinal = (key, value) => HABITS[key].indexOf(value)

function similarity (key, a, b) {
  if (key === 'study') {
    // morning, afternoon, evening, night sit in a circle
    const gap = Math.abs(ordinal(key, a) - ordinal(key, b))
    const circular = Math.min(gap, 4 - gap)
    return circular === 0 ? 1 : circular === 1 ? 0.5 : 0
  }
  const steps = HABITS[key].length - 1
  const distance = Math.abs(ordinal(key, a) - ordinal(key, b))
  // A smoker with someone who wants no smoking at all is a clash, not a near miss
  if (key === 'smoking' && distance === 2) return 0
  return 1 - distance / steps
}

/** A score from 0 to 100, and which habits are the same or differ. */
export function scoreMatch (a, b) {
  if (!isCompleteHabits(a) || !isCompleteHabits(b)) return null
  let total = 0
  const same = []
  const differ = []
  for (const key of HABIT_KEYS) {
    const s = similarity(key, a[key], b[key])
    total += WEIGHTS[key] * s
    if (s === 1) same.push(key)
    else if (s < 0.5) differ.push(key)
  }
  return { score: Math.round(total * 100), same, differ }
}

/** People who opted in, best match first. Never includes yourself. */
export function rankMatches (me, others) {
  return (others || [])
    .filter(other => other && other.optedIn === true && other.uid && other.uid !== me?.uid)
    .map(other => ({ profile: other, ...scoreMatch(me, other) }))
    .filter(entry => typeof entry.score === 'number')
    .sort((x, y) => y.score - x.score || String(x.profile.displayName).localeCompare(String(y.profile.displayName)))
}

/** The id of a request from one person to another. */
export const requestId = (fromUid, toUid) => `${fromUid}_${toUid}`

/** The id of the chat two people share (the same one the chat page uses). */
export const chatIdFor = (a, b) => [a, b].sort().join('_')

/**
 * The state between me and one other person, from the requests I can see.
 * 'none' | 'sent' | 'received' | 'matched' | 'declined'
 */
export function matchState (myUid, otherUid, requests) {
  const mine = (requests || []).find(r => r.fromUid === myUid && r.toUid === otherUid)
  const theirs = (requests || []).find(r => r.fromUid === otherUid && r.toUid === myUid)
  if ((mine && mine.status === 'accepted') || (theirs && theirs.status === 'accepted')) return 'matched'
  if (theirs && theirs.status === 'pending') return 'received'
  if (mine && mine.status === 'pending') return 'sent'
  if (mine && mine.status === 'declined') return 'declined'
  return 'none'
}
