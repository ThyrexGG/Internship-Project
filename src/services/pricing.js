/** What a listing really says about costs. A value the landlord did not give stays null. */

export const NOT_PROVIDED = 'Not provided by landlord'

/** A dollar amount of 0 or more, or null when none was given. */
export function toAmount(value) {
  if (value === null || value === undefined || String(value).trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

/** Short free text such as "1,000 riel per kWh", or null. */
export function toFeeText(value) {
  return String(value ?? '').trim().slice(0, 80) || null
}

/** Rent, deposit and other charges for the booking card, with a total of the known amounts only. */
export function priceBreakdown(listing) {
  const rent = toAmount(listing?.price)
  const deposit = toAmount(listing?.deposit)
  const fees = [
    { label: 'Electricity', value: toFeeText(listing?.electricityRate) },
    { label: 'Water', value: toFeeText(listing?.waterRate) },
    { label: 'Other fees', value: toFeeText(listing?.otherFees) }
  ]
  const leftOut = ['electricity', 'water', 'other fees']
  if (deposit === null) leftOut.unshift('the deposit')
  return {
    rent,
    deposit,
    fees,
    total: rent === null ? null : rent + (deposit ?? 0),
    note: `The total does not include ${leftOut.slice(0, -1).join(', ')} or ${leftOut[leftOut.length - 1]}.`
  }
}
