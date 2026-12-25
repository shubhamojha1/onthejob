import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { PATTERNS, PATTERN_KEYS, findPattern } from '../../content/patterns'
import { loadIncidentCorpus } from '../../scripts/lib/incidents'
import { IncidentSchema } from './incident'

const all = loadIncidentCorpus()

test('a pattern outside the list is rejected by name', () => {
  const result = IncidentSchema.safeParse({ ...all[0], patterns: ['retry-storm'] })
  assert.equal(result.success, false)
  assert.match(result.error!.issues[0].message, /"retry-storm" is not one of the patterns in content\/patterns\.ts/)
})

test('every pattern is used by at least one incident', () => {
  const used = new Set(all.flatMap(incident => incident.patterns))
  assert.deepEqual(PATTERN_KEYS.filter(key => !used.has(key)), [])
})

test('the extraction prompt lists exactly the same patterns', () => {
  const prompt = readFileSync('prompts/extract-incident.md', 'utf-8')
  const section = prompt.slice(prompt.indexOf('**patterns[]**'), prompt.indexOf('**Never infer.**'))
  const listed = [...section.matchAll(/^- `([^`]+)` — (.+)$/gm)].map(match => [match[1], match[2]])
  assert.deepEqual(listed, Object.entries(PATTERNS))
})

test('old pattern links find the current name, and unknown ones find nothing', () => {
  assert.equal(findPattern('retry-amplification'), 'retry-amplification')
  assert.equal(findPattern('retry-storm'), 'retry-amplification')
  assert.equal(findPattern('untested-backups'), 'untested-recovery-path')
  assert.equal(findPattern('no-such-pattern'), undefined)
  assert.equal(findPattern(null), undefined)
})
