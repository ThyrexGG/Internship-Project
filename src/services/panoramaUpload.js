import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage, auth } from '../firebase'
import { makeSmallPanorama } from './panorama'

// Takes the file returned by preparePanorama. Saves it and a lighter copy for slow connections,
// and gives back both public addresses.
export async function uploadPanorama (file) {
  const unique = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const folder = `property_images/${auth.currentUser.uid}`
  const small = await makeSmallPanorama(file)
  const [full, light] = await Promise.all([
    uploadBytes(storageRef(storage, `${folder}/360_${unique}.jpg`), file, { contentType: 'image/jpeg' }),
    uploadBytes(storageRef(storage, `${folder}/360_${unique}_small.jpg`), small, { contentType: 'image/jpeg' })
  ])
  const [url, smallUrl] = await Promise.all([getDownloadURL(full.ref), getDownloadURL(light.ref)])
  return { url, smallUrl }
}
