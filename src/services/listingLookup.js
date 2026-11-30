// Finding the listing a link points to. Pure functions, so they can be tested without Firebase.
// Sample listings have number ids; real listings have Firestore text ids.

export const PLACEHOLDER_IMAGE = '/homesweet/c02ffd00-ccf6-448e-a21c-6202e14a9340.jpeg'

// Exact match only: "3abc" must never open sample listing 3.
export function findListing (list, rawId) {
  const wanted = String(rawId || '')
  if (!wanted) return null
  return (list || []).find(p => String(p.id) === wanted) || null
}

// Could this id belong to a Firestore document? (All-digit ids are the samples.)
export function isRemoteListingId (rawId) {
  const id = String(rawId || '')
  return id.length > 0 && !/^\d+$/.test(id) && !id.includes('/')
}

// Fill in the fields the pages expect, without overwriting anything the landlord entered.
export function normalizeListing (id, data) {
  const images = Array.isArray(data.images) && data.images.length ? data.images : [PLACEHOLDER_IMAGE]
  return {
    ...data,
    id,
    images,
    image: data.image || images[0],
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    beds: data.beds ?? data.bedrooms ?? 1,
    activeSlide: 0,
    liked: false
  }
}
