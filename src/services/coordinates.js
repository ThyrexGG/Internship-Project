/** A map position as numbers, or null when either value is missing or impossible. */
export function toCoordinates(lat, lng) {
  if (lat === null || lat === undefined || lat === '' || lng === null || lng === undefined || lng === '') return null
  const point = { lat: Number(lat), lng: Number(lng) }
  const valid = Number.isFinite(point.lat) && Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180
  // Six decimals is about 10 cm
  return valid ? { lat: Number(point.lat.toFixed(6)), lng: Number(point.lng.toFixed(6)) } : null
}

/** First hit of an OpenStreetMap Nominatim search, or null when nothing was found. */
export function parseGeocodeResult(results) {
  const hit = Array.isArray(results) ? results[0] : null
  const point = hit && toCoordinates(hit.lat, hit.lon)
  return point ? { ...point, label: hit.display_name || '' } : null
}
