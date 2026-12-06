/* Shows push alerts when HomeSweet is not open. The settings come from the address the page registered it with. */
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-messaging-compat.js')

const params = new URL(self.location.href).searchParams
firebase.initializeApp({
  apiKey: params.get('apiKey'),
  authDomain: params.get('authDomain'),
  projectId: params.get('projectId'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId')
})
const messaging = firebase.messaging()

messaging.onBackgroundMessage(payload => {
  const note = payload.notification || {}
  self.registration.showNotification(note.title || 'HomeSweet', {
    body: note.body || '',
    icon: '/logo.png',
    data: { url: (payload.data && payload.data.url) || '/' }
  })
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data.url))
})
