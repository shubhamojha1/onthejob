import assert from 'node:assert/strict'
import test from 'node:test'
import { copyFrom } from './wayback.js'

const url = 'http://web.archive.org/web/20250527001800/https://example.com/'
const answer = (closest: object) => ({ archived_snapshots: { closest } })

test('a stored copy gives an https address', () => {
  assert.equal(copyFrom(answer({ available: true, status: '200', url })), url.replace('http:', 'https:'))
})

test('no copy, or a copy of an error page, gives nothing', () => {
  assert.equal(copyFrom({ archived_snapshots: {} }), '')
  assert.equal(copyFrom(answer({ available: true, status: '404', url })), '')
  assert.equal(copyFrom(answer({ available: false, status: '200', url })), '')
})
