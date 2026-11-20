// Run with: npm test   (uses Node's built-in test runner; no extra packages)
const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const path = require('path')

// The app code uses ES module syntax, so load it through a data: URL.
async function load(file) {
  const src = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))
}

const photo = n => `https://firebasestorage.googleapis.com/v0/b/x/o/property_images%2F${n}.jpg`
const longText = 'A bright room near the campus with a private bathroom, fast wifi, a shared kitchen and a quiet street. '
const complete = {
  id: 'abc123', price: 250, location: 'Chroy Chongva, Phnom Penh', sqft: 30, beds: 1,
  description: longText, images: [photo(1), photo(2), photo(3)],
  contactName: 'Mr Dara', contactPhone: '012 345 678'
}

test('weights add up to 100', async () => {
  const { TRUST_WEIGHTS, TRUST_MAX } = await load('src/services/trustScore.js')
  assert.strictEqual(Object.values(TRUST_WEIGHTS).reduce((a, b) => a + b, 0), TRUST_MAX)
})

test('a complete but unchecked listing cannot reach more than 30 and reads "Not checked yet"', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const r = computeTrustScore(complete)
  assert.strictEqual(r.score, 30)
  assert.strictEqual(r.level, 'low')
  assert.strictEqual(r.label, 'Not checked yet')
})

test('a landlord cannot raise the score by writing their own fields', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  // verification is read only from the admin-written object; other fields named like it do nothing
  const r = computeTrustScore({ ...complete, verified: true, trustScore: 100, landlordVerified: true })
  assert.strictEqual(r.score, 30)
})

test('admin-checked listing with a verified landlord scores 100 and is "High trust"', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const r = computeTrustScore({ ...complete, verification: { landlord: 'verified', listing: 'checked', method: 'both' } })
  assert.strictEqual(r.score, 100)
  assert.strictEqual(r.level, 'high')
  assert.match(r.items.find(i => i.key === 'listingChecked').note, /documents and a visit/)
})

test('landlord verified but listing not checked is "Partly checked" only with enough completeness', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const bare = computeTrustScore({ id: 'x1', price: 100, verification: { landlord: 'verified' } })
  assert.strictEqual(bare.level, 'low') // 35 + 0 completeness
  const good = computeTrustScore({ ...complete, verification: { landlord: 'verified' } })
  assert.strictEqual(good.score, 65)
  assert.strictEqual(good.level, 'medium')
})

test('stock pictures do not count as real photos; one or two real photos count half', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const stock = computeTrustScore({ ...complete, images: ['https://images.unsplash.com/photo-1.jpg'] })
  assert.strictEqual(stock.items.find(i => i.key === 'photos').points, 0)
  const two = computeTrustScore({ ...complete, images: [photo(1), photo(2)] })
  assert.strictEqual(two.items.find(i => i.key === 'photos').points, 5)
})

test('short description and missing contact lose their points', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const r = computeTrustScore({ ...complete, description: 'Nice room', contactPhone: '' })
  assert.strictEqual(r.items.find(i => i.key === 'description').points, 0)
  assert.strictEqual(r.items.find(i => i.key === 'contact').points, 0)
})

test('sample listings (numeric ids) are labelled as samples, not scored as real', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  const r = computeTrustScore({ ...complete, id: 1 })
  assert.strictEqual(r.sample, true)
  assert.strictEqual(r.level, 'sample')
})

test('missing or empty input does not throw', async () => {
  const { computeTrustScore } = await load('src/services/trustScore.js')
  assert.strictEqual(computeTrustScore(undefined).score, 0)
  assert.strictEqual(computeTrustScore({}).score, 0)
  assert.strictEqual(computeTrustScore({ images: 'not-an-array', verification: null }).score, 0)
})

test('age check: boundaries and formats', async () => {
  const { checkAge } = await load('src/config/legal.js')
  const today = new Date(2026, 10, 16)
  assert.strictEqual(checkAge('2008-11-16', today), 'adult') // turns 18 today
  assert.strictEqual(checkAge('2008-11-17', today), 'minor') // turns 18 tomorrow
  assert.strictEqual(checkAge('15/06/1998', today), 'adult')
  assert.strictEqual(checkAge('09 Oct, 2006', today), 'adult')
  assert.strictEqual(checkAge('31/02/2000', today), 'invalid')
  assert.strictEqual(checkAge('2027-01-01', today), 'invalid')
  assert.strictEqual(checkAge('', today), 'invalid')
})
