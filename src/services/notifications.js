import { collection, addDoc } from 'firebase/firestore'
import { db, auth } from '../firebase'

// A notification is only visible to the account in `userId` (see firestore.rules),
// so one without a recipient would never be seen by anybody.
export function buildNotification (fields, now = new Date()) {
  return {
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    group: 'Today',
    unread: true,
    createdAt: now.toISOString(),
    ...fields
  }
}

// Returns false when there is nobody to tell (for example a sample listing).
export async function notifyUser (userId, fields) {
  if (!userId) return false
  await addDoc(collection(db, 'notifications'), buildNotification({ ...fields, userId, senderId: auth.currentUser?.uid || null }))
  return true
}
