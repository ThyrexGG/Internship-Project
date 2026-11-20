/**
 * HomeSweet Trust Score: ONE score from 0 to 100 for a listing.
 *
 * It answers "how much has HomeSweet been able to confirm about this listing and its landlord?".
 * It is NOT a rating of the property and NOT a guarantee. Spec: docs/feco301/07_TRUST_SCORE_SPEC.md.
 *
 * Why it cannot be gamed by a landlord: 70 of the 100 points come from the `verification` object, which
 * only an administrator can write (see firestore.rules). The other 30 points are completeness, so a
 * listing that is complete but unchecked tops out at 30 ("Not checked yet").
 *
 * The score is calculated here from stored facts every time it is shown. It is never stored, so it
 * cannot drift or be edited.
 */

export const TRUST_MAX = 100

// Points per signal. Keep the total at TRUST_MAX.
export const TRUST_WEIGHTS = {
  landlordVerified: 35, // admin confirmed the landlord's identity
  listingChecked: 35,   // admin checked the listing itself (documents and/or a visit)
  photos: 10,           // real photos uploaded by the landlord (not a stock picture)
  description: 10,      // a description long enough to be useful
  basics: 5,            // rent, location and size given
  contact: 5            // a way to reach the landlord
}

export const MIN_DESCRIPTION_LENGTH = 100
export const MIN_OWN_PHOTOS = 3

// Photos uploaded through the app live in Firebase Storage. Anything else (stock pictures, the placeholder) does not count.
const OWN_PHOTO = /firebasestorage|storage\.googleapis/i

/** Sample listings (built into the app for demos) have numeric ids. Real listings have Firestore string ids. */
export function isSampleListing(property) {
  return typeof property?.id === 'number'
}

export function trustLevel(score) {
  if (score >= 80) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}

export const TRUST_LEVEL_LABEL = {
  high: 'High trust',
  medium: 'Partly checked',
  low: 'Not checked yet',
  sample: 'Sample listing'
}

const METHOD_LABEL = { documents: 'documents', visit: 'a visit', both: 'documents and a visit' }

/**
 * Work out the score and the reasons for it.
 * Returns { score, max, level, label, sample, items: [{ key, label, max, points, ok, partial, note }] }.
 */
export function computeTrustScore(property) {
  const p = property || {}
  const v = p.verification || {}
  const items = []
  const add = (key, label, points, note = '') => {
    const max = TRUST_WEIGHTS[key]
    items.push({ key, label, max, points, ok: points === max, partial: points > 0 && points < max, note })
  }

  add('landlordVerified', 'Landlord identity verified by HomeSweet',
    v.landlord === 'verified' ? TRUST_WEIGHTS.landlordVerified : 0)

  const checked = v.listing === 'checked'
  add('listingChecked', 'Listing checked by HomeSweet',
    checked ? TRUST_WEIGHTS.listingChecked : 0,
    checked && METHOD_LABEL[v.method] ? `Checked using ${METHOD_LABEL[v.method]}` : '')

  const ownPhotos = (Array.isArray(p.images) ? p.images : []).filter(u => typeof u === 'string' && OWN_PHOTO.test(u)).length
  add('photos', 'Real photos from the landlord',
    ownPhotos >= MIN_OWN_PHOTOS ? TRUST_WEIGHTS.photos : ownPhotos >= 1 ? TRUST_WEIGHTS.photos / 2 : 0,
    `${ownPhotos} uploaded, ${MIN_OWN_PHOTOS} or more needed`)

  const descLength = String(p.description || '').trim().length
  add('description', 'Clear description',
    descLength >= MIN_DESCRIPTION_LENGTH ? TRUST_WEIGHTS.description : 0,
    descLength >= MIN_DESCRIPTION_LENGTH ? '' : `At least ${MIN_DESCRIPTION_LENGTH} characters needed`)

  const basics = Number(p.price) > 0 && String(p.location || '').trim().length >= 6 && (Number(p.sqft) > 0 || Number(p.beds) > 0)
  add('basics', 'Rent, location and size given', basics ? TRUST_WEIGHTS.basics : 0)

  const contact = String(p.contactName || '').trim() && (String(p.contactPhone || '').trim() || String(p.contactSocial || '').trim())
  add('contact', 'Way to contact the landlord', contact ? TRUST_WEIGHTS.contact : 0)

  const score = Math.round(items.reduce((sum, i) => sum + i.points, 0))
  const sample = isSampleListing(p)
  const level = sample ? 'sample' : trustLevel(score)
  return { score, max: TRUST_MAX, level, label: TRUST_LEVEL_LABEL[level], sample, items }
}
