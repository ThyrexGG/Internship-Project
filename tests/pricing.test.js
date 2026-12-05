import { test } from 'node:test'
import assert from 'node:assert/strict'
import { priceBreakdown, toAmount, toFeeText } from '../src/services/pricing.js'
import { createNormalizedAgreement } from '../src/services/agreementService.js'

test('nothing is assumed for a listing that only has a rent', () => {
  const costs = priceBreakdown({ price: 120 })
  assert.equal(costs.deposit, null)
  assert.deepEqual(costs.fees.map(f => f.value), [null, null, null])
  assert.equal(costs.total, 120)
  assert.equal(costs.note, 'The total does not include the deposit, electricity, water or other fees.')
})

test('the landlord values are shown and only known amounts are added', () => {
  const costs = priceBreakdown({ price: '60', deposit: 30, electricityRate: '1,000 riel per kWh' })
  assert.equal(costs.total, 90)
  assert.equal(costs.fees[0].value, '1,000 riel per kWh')
  assert.equal(costs.note, 'The total does not include electricity, water or other fees.')
})

test('a deposit of zero is a real answer, an empty box is not', () => {
  assert.equal(toAmount(0), 0)
  assert.equal(toAmount(''), null)
  assert.equal(toAmount(null), null)
  assert.equal(toAmount(-5), null)
  assert.equal(toFeeText('   '), null)
})

test('an agreement has no default amounts or included utilities', () => {
  const agreement = createNormalizedAgreement({})
  assert.equal(agreement.monthlyRent, null)
  assert.equal(agreement.depositAmount, null)
  assert.deepEqual(agreement.metadata.utilitiesIncluded, [])
})
