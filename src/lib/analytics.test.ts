import assert from 'node:assert/strict'
import test from 'node:test'
import { CONSENT_DEFAULTS, activeId } from './analytics'

test('analytics stays off without an ID', () => {
  assert.equal(activeId(undefined, 'www.systemsfailed.dev'), null)
  assert.equal(activeId('', 'www.systemsfailed.dev'), null)
})

test('analytics loads only on the live domain', () => {
  assert.equal(activeId('G-TEST', 'www.systemsfailed.dev'), 'G-TEST')
  assert.equal(activeId('G-TEST', 'localhost'), null)
  assert.equal(activeId('G-TEST', 'onthejob-preview.vercel.app'), null)
})

test('analytics storage is denied in the EEA, UK and Switzerland, and granted elsewhere', () => {
  const [regional, general] = CONSENT_DEFAULTS
  assert.equal(regional.analytics_storage, 'denied')
  assert.ok('region' in regional)
  const regions = regional.region as string[]
  assert.equal(new Set(regions).size, 32)
  for (const code of ['DE', 'FR', 'IS', 'LI', 'NO', 'GB', 'CH']) assert.ok(regions.includes(code), code)
  assert.equal(general.analytics_storage, 'granted')
  assert.ok(!('region' in general))
})
