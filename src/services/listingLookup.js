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

const published = p => (p.createdAt?.toMillis ? p.createdAt.toMillis() : 0)

// Real listings (newest first) before the samples, each id only once.
export function mergeListings (current, fetched) {
  const byId = new Map((current || []).filter(p => typeof p.id === 'string').map(p => [p.id, p]))
  for (const { id, data } of fetched) {
    // Keep what this visitor changed (saved heart, photo shown) when a listing is reloaded
    const before = byId.get(id)
    byId.set(id, { ...normalizeListing(id, data), ...(before ? { liked: before.liked, activeSlide: before.activeSlide } : {}) })
  }
  const real = [...byId.values()].sort((a, b) => published(b) - published(a))
  return [...real, ...(current || []).filter(p => typeof p.id === 'number')]
}

// The ends of the price slider mean "no limit", so a $40 or $900 room is not hidden by default.
export const PRICE_SLIDER = { min: 50, max: 610 }
export function withinPrice (price, min, max) {
  const value = Number(price)
  if (min > PRICE_SLIDER.min && value < min) return false
  if (max < PRICE_SLIDER.max && value > max) return false
  return true
}
