import { signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

/** The signed-in person's name from their account or profile, or '' when neither has one. */
export async function accountName() {
  const user = auth.currentUser
  if (!user) return ''
  if (user.displayName) return user.displayName
  try {
    const snap = await getDoc(doc(db, 'users', user.uid))
    const data = snap.exists() ? snap.data() : {}
    return [data.firstName, data.lastName].filter(Boolean).join(' ') || data.name || ''
  } catch (err) {
    console.warn('Name not available:', err.code || err.message)
    return ''
  }
}

/**
 * Sign the current person out of Firebase and return them to the login page.
 * Used by every "Log out" button, so signing out behaves the same everywhere.
 */
export async function logOut(router) {
  try {
    await signOut(auth)
  } catch (err) {
    // Even if Firebase reports a problem, leave the signed-in screens.
    console.warn('Sign-out problem:', err)
  }
  router.push('/login')
}
