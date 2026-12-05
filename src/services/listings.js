import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import { properties } from '../store'
import { mergeListings } from './listingLookup'

// Adds the published listings to the shared list, newest first, ahead of the samples.
export async function loadRealListings () {
  const snap = await getDocs(collection(db, 'properties'))
  properties.value = mergeListings(properties.value, snap.docs.map(d => ({ id: d.id, data: d.data() })))
}
