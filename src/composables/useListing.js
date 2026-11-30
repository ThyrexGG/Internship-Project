import { ref, computed } from 'vue'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { properties } from '../store'
import { findListing, isRemoteListingId, normalizeListing } from '../services/listingLookup'

// The listing for a page, taken from the link.
// status: 'loading' | 'found' | 'missing' | 'error'. There is deliberately no fallback listing:
// showing a different room would let someone apply or pay for the wrong place.
export function useListing (rawId) {
  const remote = ref(null)
  const fetchState = ref('loading')
  const property = computed(() => findListing(properties.value, rawId) || remote.value)
  const status = computed(() => (property.value ? 'found' : fetchState.value))

  async function load () {
    if (property.value) return
    if (!isRemoteListingId(rawId)) {
      fetchState.value = 'missing'
      return
    }
    fetchState.value = 'loading'
    try {
      const snap = await getDoc(doc(db, 'properties', String(rawId)))
      if (snap.exists()) remote.value = normalizeListing(snap.id, snap.data())
      else fetchState.value = 'missing'
    } catch (err) {
      console.warn('Could not load the listing:', err.code || err.message)
      fetchState.value = 'error'
    }
  }

  load()

  return { property, status, reload: load }
}
