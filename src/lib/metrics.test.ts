import assert from 'node:assert/strict'
import test from 'node:test'
import { splitMetrics } from './metrics'

const metrics = (text: string) => splitMetrics(text).filter(part => part.metric).map(part => part.text)

test('metrics keep their units, and years stay plain', () => {
  assert.deepEqual(metrics('Hit ~10% of the web for 36 minutes in 2024.'), ['10%', '36 minutes'])
  assert.deepEqual(metrics('Peaked at 34%, from 17:55 to 18:20 UTC.'), ['34%', '17:55', '18:20 UTC'])
  assert.deepEqual(metrics('Lost $460M across 8 servers.'), ['$460M', '8'])
})

test('digits inside names stay plain', () => {
  assert.deepEqual(metrics('S3 in us-east-1 failed for 4 hours; GPT-4o rolled back, INC-20 filed.'), ['4 hours'])
  assert.deepEqual(metrics('Down 30-40 minutes.'), ['30', '40 minutes'])
})

test('splitting never loses text', () => {
  const text = 'Down 24 h; 0.8% of requests, 1,073,741,824 to 65,536.'
  assert.equal(splitMetrics(text).map(part => part.text).join(''), text)
})
