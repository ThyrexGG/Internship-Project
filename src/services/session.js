import { signOut } from 'firebase/auth'
import { auth } from '../firebase'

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
