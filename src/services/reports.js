// "Report this listing". A report is a notification addressed to administrators.

export const REPORT_REASONS = [
  'The room is not real or already taken',
  'The photos or price are wrong',
  'I was asked to pay before seeing the room',
  'Something else'
]

export const REPORT_DETAILS_MAX = 300

export function buildReport (property, reason, details, reporterId) {
  if (!REPORT_REASONS.includes(reason)) throw new Error('Please choose a reason.')
  const note = String(details || '').trim().slice(0, REPORT_DETAILS_MAX)
  return {
    type: 'listing_report',
    targetRole: 'admin',
    title: 'Listing reported',
    desc: `${property.name || 'A listing'}: ${reason}${note ? ` (${note})` : ''}`,
    propertyId: property.id,
    propertyName: property.name || '',
    reason,
    details: note,
    reporterId
  }
}

// { propertyId: [reports, newest first] }
export function groupReports (notifications) {
  const groups = {}
  for (const n of notifications) {
    if (n.type !== 'listing_report' || n.propertyId === undefined) continue
    const key = String(n.propertyId)
    if (!groups[key]) groups[key] = []
    groups[key].push(n)
  }
  Object.values(groups).forEach(list =>
    list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))))
  return groups
}
