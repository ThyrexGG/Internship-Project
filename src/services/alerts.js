// Email and push alerts. The Cloud Functions in functions/ do the sending; this file holds the person's choices.
// Choices live in the private document (users/{uid}/private/details), device addresses in users/{uid}/private/push.

import { doc, getDoc, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db, auth } from '../firebase'

const VAPID_KEY = process.env.VUE_APP_FIREBASE_VAPID_KEY || ''

/** Push needs a browser that supports it AND a VAPID key in the settings (public, not secret). */
export function pushAvailable () {
  return !!VAPID_KEY && typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator
}

export async function loadAlertSettings () {
  const uid = auth.currentUser?.uid
  if (!uid) return { email: true, push: false, pushDevices: 0 }
  const [details, push] = await Promise.all([
    getDoc(doc(db, 'users', uid, 'private', 'details')),
    getDoc(doc(db, 'users', uid, 'private', 'push'))
  ])
  const d = details.exists() ? details.data() : {}
  const tokens = push.exists() ? (push.data().tokens || []) : []
  // Email is on unless the person turned it off
  return { email: d.emailAlerts !== false, push: d.pushAlerts !== false && tokens.length > 0, pushDevices: tokens.length }
}

export async function setEmailAlerts (on) {
  const uid = auth.currentUser.uid
  await setDoc(doc(db, 'users', uid, 'private', 'details'), { emailAlerts: !!on, updatedAt: new Date().toISOString() }, { merge: true })
}

function firebaseConfigQuery () {
  const keys = { apiKey: 'VUE_APP_FIREBASE_API_KEY', authDomain: 'VUE_APP_FIREBASE_AUTH_DOMAIN', projectId: 'VUE_APP_FIREBASE_PROJECT_ID', messagingSenderId: 'VUE_APP_FIREBASE_MESSAGING_SENDER_ID', appId: 'VUE_APP_FIREBASE_APP_ID' }
  const env = {
    VUE_APP_FIREBASE_API_KEY: process.env.VUE_APP_FIREBASE_API_KEY,
    VUE_APP_FIREBASE_AUTH_DOMAIN: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN,
    VUE_APP_FIREBASE_PROJECT_ID: process.env.VUE_APP_FIREBASE_PROJECT_ID,
    VUE_APP_FIREBASE_MESSAGING_SENDER_ID: process.env.VUE_APP_FIREBASE_MESSAGING_SENDER_ID,
    VUE_APP_FIREBASE_APP_ID: process.env.VUE_APP_FIREBASE_APP_ID
  }
  return new URLSearchParams(Object.fromEntries(Object.entries(keys).map(([name, key]) => [name, env[key] || '']))).toString()
}

/** Asks the browser for permission and saves this device. Resolves to 'on', 'denied' or 'unsupported'. */
export async function enablePush () {
  if (!pushAvailable()) return 'unsupported'
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return 'denied'
  const { getMessaging, getToken } = await import('firebase/messaging')
  const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${firebaseConfigQuery()}`)
  const token = await getToken(getMessaging(), { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration })
  const uid = auth.currentUser.uid
  await setDoc(doc(db, 'users', uid, 'private', 'push'), { tokens: arrayUnion(token), updatedAt: new Date().toISOString() }, { merge: true })
  await setDoc(doc(db, 'users', uid, 'private', 'details'), { pushAlerts: true }, { merge: true })
  return 'on'
}

/** Stops push on this device. */
export async function disablePush () {
  const uid = auth.currentUser.uid
  if (pushAvailable()) {
    try {
      const { getMessaging, getToken, deleteToken } = await import('firebase/messaging')
      const registration = await navigator.serviceWorker.getRegistration('/firebase-messaging-sw.js')
      const token = await getToken(getMessaging(), { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration })
      await setDoc(doc(db, 'users', uid, 'private', 'push'), { tokens: arrayRemove(token) }, { merge: true })
      await deleteToken(getMessaging())
    } catch (err) {
      console.warn('This device could not be removed cleanly:', err.code || err.message)
    }
  }
  await setDoc(doc(db, 'users', uid, 'private', 'details'), { pushAlerts: false }, { merge: true })
}
