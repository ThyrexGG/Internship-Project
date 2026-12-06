import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findListing, isRemoteListingId, normalizeListing, PLACEHOLDER_IMAGE, mergeListings, withinPrice } from '../src/services/listingLookup.js'
import { smallPanoramaSize, isSlowConnection, checkPanoramaShape, panoramaTargetSize, PANORAMA_MAX_WIDTH } from '../src/services/panorama.js'
import { toCoordinates, parseGeocodeResult } from '../src/services/coordinates.js'
import { buildReport, groupReports, REPORT_REASONS, REPORT_DETAILS_MAX } from '../src/services/reports.js'

const list = [{ id: 1, name: 'Sample one' }, { id: 3, name: 'Sample three' }, { id: 'abc123', name: 'Real' }]

test('a link opens exactly the listing it names', () => {
  assert.equal(findListing(list, '3').name, 'Sample three')
  assert.equal(findListing(list, 'abc123').name, 'Real')
})

test('an unknown id never falls back to another listing', () => {
  assert.equal(findListing(list, '99'), null)
  assert.equal(findListing(list, '3abc'), null) // parseInt would have opened sample 3
  assert.equal(findListing(list, ''), null)
  assert.equal(findListing(list, undefined), null)
})

test('only text ids are looked up in the database', () => {
  assert.equal(isRemoteListingId('8fK2xQ'), true)
  assert.equal(isRemoteListingId('3abc'), true)
  assert.equal(isRemoteListingId('12'), false)
  assert.equal(isRemoteListingId(''), false)
  assert.equal(isRemoteListingId('a/b'), false)
})

test('a loaded listing gets the fields the pages need', () => {
  const bare = normalizeListing('x1', { name: 'Room', bedrooms: 2 })
  assert.deepEqual(bare.images, [PLACEHOLDER_IMAGE])
  assert.deepEqual(bare.amenities, [])
  assert.equal(bare.beds, 2)
  const full = normalizeListing('x2', { images: ['a.jpg'], beds: 4, bedrooms: 1 })
  assert.equal(full.image, 'a.jpg')
  assert.equal(full.beds, 4)
})

test('only a full 360 photo of a useful size is accepted', () => {
  assert.equal(checkPanoramaShape(4096, 2048), '')
  assert.equal(checkPanoramaShape(8000, 4000), '')
  assert.match(checkPanoramaShape(4000, 3000), /twice as wide/) // ordinary photo
  assert.match(checkPanoramaShape(9000, 2000), /twice as wide/) // phone panorama strip
  assert.match(checkPanoramaShape(1000, 500), /too small/)
  assert.match(checkPanoramaShape(0, 0), /could not read/)
})

test('large 360 photos are shrunk, small ones are left alone', () => {
  assert.deepEqual(panoramaTargetSize(8000, 4000), { width: PANORAMA_MAX_WIDTH, height: 2048 })
  assert.deepEqual(panoramaTargetSize(3000, 1500), { width: 3000, height: 1500 })
})

test('a report needs a reason, goes to admins, and trims long details', () => {
  const property = { id: 'abc', name: 'Room A' }
  assert.throws(() => buildReport(property, '', '', 'u1'), /choose a reason/)
  const report = buildReport(property, REPORT_REASONS[0], 'x'.repeat(1000), 'u1')
  assert.equal(report.targetRole, 'admin')
  assert.equal(report.reporterId, 'u1')
  assert.equal(report.details.length, REPORT_DETAILS_MAX)
  assert.equal('userId' in report, false)
})

test('reports are grouped by listing, newest first', () => {
  const groups = groupReports([
    { type: 'listing_report', propertyId: 'a', createdAt: '2026-11-01' },
    { type: 'booking', propertyId: 'a', createdAt: '2026-11-02' },
    { type: 'listing_report', propertyId: 'a', createdAt: '2026-11-03' },
    { type: 'listing_report', propertyId: 'b', createdAt: '2026-11-01' }
  ])
  assert.equal(groups.a.length, 2)
  assert.equal(groups.a[0].createdAt, '2026-11-03')
  assert.equal(groups.b.length, 1)
})

test('a map position is kept only when both numbers are real', () => {
  assert.deepEqual(toCoordinates('11.5621', 104.916), { lat: 11.5621, lng: 104.916 })
  for (const [lat, lng] of [[null, 104], ['', 104], [11, undefined], ['abc', 104], [91, 0], [0, 181]]) {
    assert.equal(toCoordinates(lat, lng), null, `${lat},${lng}`)
  }
})

test('an address that is not found gives no position', () => {
  assert.equal(parseGeocodeResult([]), null)
  assert.equal(parseGeocodeResult(null), null)
  assert.equal(parseGeocodeResult([{ display_name: 'No numbers' }]), null)
  assert.deepEqual(parseGeocodeResult([{ lat: '11.5', lon: '104.9', display_name: 'Test street' }]), { lat: 11.5, lng: 104.9, label: 'Test street' })
})

test('reloading never shows a listing twice and keeps samples last', () => {
  const samples = [{ id: 1, name: 'Sample' }]
  const first = mergeListings(samples, [{ id: 'a', data: { name: 'Real' } }])
  const again = mergeListings([{ ...first[0], liked: true }, ...samples], [{ id: 'a', data: { name: 'Real, renamed' } }])
  assert.deepEqual(again.map(p => p.id), ['a', 1])
  assert.equal(again[0].name, 'Real, renamed')
  assert.equal(again[0].liked, true)
})

test('cheap and expensive rooms show until the price filter is moved', () => {
  assert.equal(withinPrice(40, 50, 610), true)
  assert.equal(withinPrice(900, 50, 610), true)
  assert.equal(withinPrice(40, 60, 610), false)
  assert.equal(withinPrice(900, 50, 300), false)
})

test('a lighter 360 copy is 2048 wide, and slow connections are recognised', () => {
  assert.deepEqual(smallPanoramaSize(4096, 2048), { width: 2048, height: 1024 })
  assert.deepEqual(smallPanoramaSize(2000, 1000), { width: 2000, height: 1000 })
  assert.equal(isSlowConnection({ effectiveType: '3g' }), true)
  assert.equal(isSlowConnection({ effectiveType: '4g', saveData: true }), true)
  assert.equal(isSlowConnection({ effectiveType: '4g', downlink: 1.6 }), true)
  assert.equal(isSlowConnection({ effectiveType: '4g', downlink: 9 }), false)
  assert.equal(isSlowConnection({ effectiveType: '4g' }), false)
  assert.equal(isSlowConnection(undefined), false)
})
