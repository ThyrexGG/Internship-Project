import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage, auth } from '../firebase'

// Takes the file returned by preparePanorama and gives back its public URL.
export async function uploadPanorama (file) {
  const unique = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const fileRef = storageRef(storage, `property_images/${auth.currentUser.uid}/360_${unique}.jpg`)
  const snapshot = await uploadBytes(fileRef, file, { contentType: 'image/jpeg' })
  return getDownloadURL(snapshot.ref)
}
