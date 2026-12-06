import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const en = JSON.parse(readFileSync('src/locales/en.json', 'utf8'))
const km = JSON.parse(readFileSync('src/locales/km.json', 'utf8'))

const flatten = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) =>
  typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]])
const placeholders = text => [...new Set([...String(text).matchAll(/\{(\w+)\}/g)].map(m => m[1]))].sort().join(',')

const flatEn = Object.fromEntries(flatten(en))
const flatKm = Object.fromEntries(flatten(km))

test('English and Khmer have exactly the same texts', () => {
  assert.deepEqual(Object.keys(flatKm).sort(), Object.keys(flatEn).sort())
})

test('no text is empty', () => {
  for (const [key, value] of [...Object.entries(flatEn), ...Object.entries(flatKm)]) assert.ok(String(value).trim(), key)
})

test('Khmer keeps the same {placeholders} as English', () => {
  for (const key of Object.keys(flatEn)) assert.equal(placeholders(flatKm[key]), placeholders(flatEn[key]), key)
})

test('Khmer texts contain Khmer letters (or are only a number or symbol)', () => {
  for (const [key, value] of Object.entries(flatKm)) {
    const letters = String(value).replace(/\{\w+\}/g, '').replace(/[^\p{L}]/gu, '')
    if (letters) assert.ok(/[\u1780-\u17FF]/.test(value) || /^[A-Za-z ,.]+$/.test(letters) && /Google|JPG|PDF|Maps|HomeSweet|spam/.test(value), key)
  }
})
