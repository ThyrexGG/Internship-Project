// Security rule tests. They run against the local Firebase emulators (no real data):
//   npm run test:rules        (needs Java 21)
import { test, before, after, beforeEach } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, collectionGroup, addDoc, arrayUnion, query, where } from 'firebase/firestore'
import { ref, uploadBytes, deleteObject, getBytes } from 'firebase/storage'

let env
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-homesweet-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') }
  })
})
after(async () => { await env.cleanup() })
beforeEach(async () => { await env.clearFirestore(); await env.clearStorage() })

const as = (uid, claims = {}) => env.authenticatedContext(uid, claims)
const admin = () => as('admin1', { email: 'admin@homesweet.com', email_verified: true })
const seed = fn => env.withSecurityRulesDisabled(ctx => fn(ctx.firestore()))

// ---------------- members and private details ----------------
test('a member reads their own private details, others cannot', async () => {
  await seed(db => setDoc(doc(db, 'users/ann/private/details'), { email: 'ann@example.test', phone: '1' }))
  await assertSucceeds(getDoc(doc(as('ann').firestore(), 'users/ann/private/details')))
  await assertFails(getDoc(doc(as('bob').firestore(), 'users/ann/private/details')))
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/ann/private/details')))
})

test('only admins can list every private document', async () => {
  await seed(db => setDoc(doc(db, 'users/ann/private/details'), { email: 'ann@example.test' }))
  await assertSucceeds(getDocs(collectionGroup(admin().firestore(), 'private')))
  await assertFails(getDocs(collectionGroup(as('bob').firestore(), 'private')))
})

test('nobody can make themselves admin or verified', async () => {
  const db = as('ann').firestore()
  await assertFails(setDoc(doc(db, 'users/ann'), { role: 'admin' }))
  await assertFails(setDoc(doc(db, 'users/ann'), { role: 'resident', verificationStatus: 'verified' }))
  await assertSucceeds(setDoc(doc(db, 'users/ann'), { role: 'resident', firstName: 'Ann' }))
  await assertSucceeds(updateDoc(doc(db, 'users/ann'), { verificationStatus: 'pending' }))
  await assertFails(updateDoc(doc(db, 'users/ann'), { verificationStatus: 'verified' }))
  await assertFails(updateDoc(doc(db, 'users/ann'), { role: 'admin' }))
})

// ---------------- listings ----------------
test('listings: only the owner edits, and only an admin writes the checks', async () => {
  await seed(db => setDoc(doc(db, 'properties/p1'), { ownerId: 'ann', name: 'Room' }))
  await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), 'properties/p1')))
  await assertSucceeds(updateDoc(doc(as('ann').firestore(), 'properties/p1'), { price: 50 }))
  await assertFails(updateDoc(doc(as('bob').firestore(), 'properties/p1'), { price: 1 }))
  await assertFails(updateDoc(doc(as('ann').firestore(), 'properties/p1'), { verification: { landlord: 'verified' } }))
  await assertSucceeds(updateDoc(doc(admin().firestore(), 'properties/p1'), { verification: { landlord: 'verified' } }))
  await assertFails(setDoc(doc(as('bob').firestore(), 'properties/p2'), { ownerId: 'ann', name: 'Not mine' }))
})

// ---------------- applications ----------------
const application = { applicantId: 'stu', landlordId: 'own', status: 'pending', propertyId: 'p1' }

test('applications: start as pending, the student can only withdraw, the landlord can only decide', async () => {
  await assertFails(setDoc(doc(as('stu').firestore(), 'rental_applications/a1'), { ...application, status: 'approved' }))
  await assertSucceeds(setDoc(doc(as('stu').firestore(), 'rental_applications/a1'), application))
  await assertFails(updateDoc(doc(as('stu').firestore(), 'rental_applications/a1'), { status: 'approved' }))
  await assertFails(updateDoc(doc(as('stu').firestore(), 'rental_applications/a1'), { landlordId: 'stu' }))
  await assertFails(updateDoc(doc(as('other').firestore(), 'rental_applications/a1'), { status: 'approved' }))
  await assertFails(updateDoc(doc(as('own').firestore(), 'rental_applications/a1'), { status: 'approved', income: 'x' }))
  await assertSucceeds(updateDoc(doc(as('own').firestore(), 'rental_applications/a1'), { status: 'approved', updatedAt: 'now' }))
  await assertSucceeds(updateDoc(doc(as('stu').firestore(), 'rental_applications/a1'), { status: 'cancelled', updatedAt: 'now' }))
})

test('applications: only the two sides and admins can read them', async () => {
  await seed(db => setDoc(doc(db, 'rental_applications/a1'), application))
  await assertSucceeds(getDoc(doc(as('stu').firestore(), 'rental_applications/a1')))
  await assertSucceeds(getDoc(doc(as('own').firestore(), 'rental_applications/a1')))
  await assertFails(getDoc(doc(as('bob').firestore(), 'rental_applications/a1')))
})

// ---------------- notifications ----------------
test('notifications: signed by the sender, to a person or the admins only', async () => {
  const db = as('stu').firestore()
  const n = collection(db, 'notifications')
  await assertSucceeds(addDoc(n, { userId: 'own', senderId: 'stu', title: 'Hi' }))
  await assertFails(addDoc(n, { userId: 'own', title: 'No sender' }))
  await assertFails(addDoc(n, { userId: 'own', senderId: 'someone-else', title: 'Spoof' }))
  await assertFails(addDoc(n, { senderId: 'stu', title: 'To nobody' }))
  await assertFails(addDoc(n, { senderId: 'stu', targetRole: 'landlord', type: 'system', title: 'All landlords' }))
  await assertSucceeds(addDoc(n, { senderId: 'stu', targetRole: 'admin', type: 'listing_report', title: 'Report' }))
  await assertFails(addDoc(n, { senderId: 'stu', targetRole: 'admin', type: 'booking', title: 'Wrong type' }))
})

test('notifications: you read your own, admins read the admin ones', async () => {
  await seed(async db => {
    await setDoc(doc(db, 'notifications/n1'), { userId: 'own', senderId: 'stu' })
    await setDoc(doc(db, 'notifications/n2'), { targetRole: 'admin', senderId: 'stu', type: 'system' })
  })
  await assertSucceeds(getDoc(doc(as('own').firestore(), 'notifications/n1')))
  await assertFails(getDoc(doc(as('stu').firestore(), 'notifications/n1')))
  await assertFails(getDoc(doc(as('stu').firestore(), 'notifications/n2')))
  await assertSucceeds(getDoc(doc(admin().firestore(), 'notifications/n2')))
})

// ---------------- chats ----------------
test('chats: two people only, and the people cannot be changed', async () => {
  const db = as('ann').firestore()
  await assertSucceeds(setDoc(doc(db, 'chats/ann_bob'), { participants: ['ann', 'bob'] }))
  await assertFails(setDoc(doc(db, 'chats/x'), { participants: ['ann', 'bob', 'cat'] }))
  await assertFails(setDoc(doc(db, 'chats/y'), { participants: ['bob', 'cat'] }))
  await assertFails(updateDoc(doc(db, 'chats/ann_bob'), { participants: ['ann', 'cat'] }))
  await assertSucceeds(updateDoc(doc(db, 'chats/ann_bob'), { lastMessage: 'hi' }))
  // the other person replies and writes the same two people in the other order
  await assertSucceeds(setDoc(doc(as('bob').firestore(), 'chats/ann_bob'), { participants: ['bob', 'ann'], lastMessage: 'reply' }, { merge: true }))
  await assertFails(getDoc(doc(as('cat').firestore(), 'chats/ann_bob')))
  await assertSucceeds(addDoc(collection(db, 'chats/ann_bob/messages'), { senderId: 'ann', text: 'hi' }))
  await assertFails(addDoc(collection(as('cat').firestore(), 'chats/ann_bob/messages'), { senderId: 'cat', text: 'hi' }))
  await assertFails(addDoc(collection(as('bob').firestore(), 'chats/ann_bob/messages'), { senderId: 'ann', text: 'as ann' }))
})

// ---------------- feed ----------------
test('feed: your own like, one comment at a time, never edit someone else\'s text', async () => {
  await seed(db => setDoc(doc(db, 'feed_posts/f1'), { authorId: 'ann', text: 'hello', likedBy: [], commentsList: [] }))
  const bob = as('bob').firestore()
  await assertSucceeds(updateDoc(doc(bob, 'feed_posts/f1'), { likedBy: arrayUnion('bob') }))
  await assertFails(updateDoc(doc(bob, 'feed_posts/f1'), { likedBy: arrayUnion('cat') }))
  await assertFails(updateDoc(doc(bob, 'feed_posts/f1'), { text: 'changed' }))
  await assertSucceeds(updateDoc(doc(bob, 'feed_posts/f1'), { commentsList: [{ authorId: 'bob', text: 'nice' }] }))
  await assertFails(updateDoc(doc(bob, 'feed_posts/f1'), { commentsList: [{ authorId: 'bob', text: 'a' }, { authorId: 'bob', text: 'b' }] }))
  await assertFails(deleteDoc(doc(bob, 'feed_posts/f1')))
  await assertSucceeds(deleteDoc(doc(as('ann').firestore(), 'feed_posts/f1')))
})

// ---------------- identity checks ----------------
test('identity requests: you create your own, only admins decide', async () => {
  const stu = as('stu').firestore()
  await assertSucceeds(setDoc(doc(stu, 'verification_requests/r1'), { userId: 'stu', status: 'pending' }))
  await assertFails(setDoc(doc(stu, 'verification_requests/r2'), { userId: 'stu', status: 'approved' }))
  await assertFails(setDoc(doc(stu, 'verification_requests/r3'), { userId: 'bob', status: 'pending' }))
  await assertFails(updateDoc(doc(stu, 'verification_requests/r1'), { status: 'approved' }))
  await assertFails(getDoc(doc(as('bob').firestore(), 'verification_requests/r1')))
  await assertSucceeds(updateDoc(doc(admin().firestore(), 'verification_requests/r1'), { status: 'approved' }))
})

// ---------------- roommate matching ----------------
const habits = { sleep: 'early', cleanliness: 4, smoking: 'no', noise: 'quiet', study: 'evening' }
const profile = uid => ({ uid, optedIn: true, displayName: 'Ann', ...habits, updatedAt: 'now' })

test('roommate profiles: habits only, shown only if you opted in', async () => {
  await assertFails(setDoc(doc(as('ann').firestore(), 'roommate_profiles/ann'), { ...profile('ann'), gender: 'Female' }))
  await assertFails(setDoc(doc(as('ann').firestore(), 'roommate_profiles/ann'), { ...profile('ann'), relationship: 'Single' }))
  await assertFails(setDoc(doc(as('bob').firestore(), 'roommate_profiles/ann'), profile('ann')))
  await assertSucceeds(setDoc(doc(as('ann').firestore(), 'roommate_profiles/ann'), profile('ann')))
  await assertSucceeds(getDoc(doc(as('bob').firestore(), 'roommate_profiles/ann')))
  await assertSucceeds(getDocs(query(collection(as('bob').firestore(), 'roommate_profiles'), where('optedIn', '==', true))))
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'roommate_profiles/ann')))
  await seed(db => setDoc(doc(db, 'roommate_profiles/cat'), { ...profile('cat'), optedIn: false }))
  await assertFails(getDoc(doc(as('bob').firestore(), 'roommate_profiles/cat')))
  await assertSucceeds(getDoc(doc(as('cat').firestore(), 'roommate_profiles/cat')))
  await assertFails(deleteDoc(doc(as('bob').firestore(), 'roommate_profiles/ann')))
  await assertSucceeds(deleteDoc(doc(as('ann').firestore(), 'roommate_profiles/ann')))
})

test('roommate requests: you ask, only they answer, both can see it', async () => {
  const ann = as('ann').firestore()
  const bob = as('bob').firestore()
  await assertFails(setDoc(doc(ann, 'roommate_matches/ann_bob'), { fromUid: 'ann', toUid: 'bob', status: 'accepted' }))
  await assertFails(setDoc(doc(ann, 'roommate_matches/bob_ann'), { fromUid: 'bob', toUid: 'ann', status: 'pending' }))
  await assertFails(setDoc(doc(ann, 'roommate_matches/ann_ann'), { fromUid: 'ann', toUid: 'ann', status: 'pending' }))
  await assertSucceeds(setDoc(doc(ann, 'roommate_matches/ann_bob'), { fromUid: 'ann', toUid: 'bob', status: 'pending' }))
  await assertFails(updateDoc(doc(ann, 'roommate_matches/ann_bob'), { status: 'accepted' })) // cannot accept your own request
  await assertFails(updateDoc(doc(as('cat').firestore(), 'roommate_matches/ann_bob'), { status: 'accepted' }))
  await assertFails(updateDoc(doc(bob, 'roommate_matches/ann_bob'), { status: 'accepted', fromUid: 'cat' }))
  await assertSucceeds(updateDoc(doc(bob, 'roommate_matches/ann_bob'), { status: 'accepted', respondedAt: 'now' }))
  await assertSucceeds(getDocs(query(collection(bob, 'roommate_matches'), where('toUid', '==', 'bob'))))
  await assertSucceeds(getDocs(query(collection(ann, 'roommate_matches'), where('fromUid', '==', 'ann'))))
  await assertFails(getDoc(doc(as('cat').firestore(), 'roommate_matches/ann_bob')))
})

// ---------------- storage ----------------
test('storage: each person writes only inside their own folder', async () => {
  const ann = as('ann').storage()
  const bob = as('bob').storage()
  const meta = { contentType: 'image/png' }
  await assertSucceeds(uploadBytes(ref(ann, 'property_images/ann/room.png'), png, meta))
  await assertFails(uploadBytes(ref(bob, 'property_images/ann/room.png'), png, meta)) // overwrite
  await assertFails(uploadBytes(ref(bob, 'property_images/ann/other.png'), png, meta))
  await assertFails(uploadBytes(ref(ann, 'property_images/old_style.png'), png, meta)) // old root files are read-only
  await assertFails(deleteObject(ref(bob, 'property_images/ann/room.png')))
  await assertSucceeds(getBytes(ref(env.unauthenticatedContext().storage(), 'property_images/ann/room.png')))
  await assertSucceeds(deleteObject(ref(ann, 'property_images/ann/room.png')))
  await assertSucceeds(uploadBytes(ref(ann, 'feed_images/ann/post.png'), png, meta))
  await assertFails(uploadBytes(ref(bob, 'feed_images/ann/post.png'), png, meta))
  await assertFails(uploadBytes(ref(env.unauthenticatedContext().storage(), 'property_images/x/a.png'), png, meta))
})

test('storage: only pictures, and ID documents stay private', async () => {
  const ann = as('ann').storage()
  await assertFails(uploadBytes(ref(ann, 'property_images/ann/not-a-picture.txt'), new Uint8Array([1]), { contentType: 'text/plain' }))
  await assertSucceeds(uploadBytes(ref(ann, 'verification_docs/ann/id.png'), png, { contentType: 'image/png' }))
  await assertFails(getBytes(ref(as('bob').storage(), 'verification_docs/ann/id.png')))
  await assertSucceeds(getBytes(ref(admin().storage(), 'verification_docs/ann/id.png')))
  await assertFails(uploadBytes(ref(ann, 'users/bob/profilePic'), png, { contentType: 'image/png' }))
})
