import assert from 'node:assert/strict'
import test from 'node:test'
import MiniSearch from 'minisearch'
import { loadIncidentCorpus } from '../../scripts/lib/incidents'
import type { Incident } from '../schema/incident'
import { SEARCH_OPTIONS, searchIds } from './search-config'

const built = new MiniSearch<Incident>(SEARCH_OPTIONS)
built.addAll(loadIncidentCorpus())
// Saved and loaded again, as in the browser.
const index = MiniSearch.loadJSON<Incident>(JSON.stringify(built), SEARCH_OPTIONS)
const find = (query: string) => searchIds(index, query)

/** Real searches, and an incident that must be in the first three results. */
const EXPECTED: Record<string, string> = {
  'facebook outage': 'meta-2021-bgp',
  'whatsapp down': 'meta-2021-bgp',
  'instagram': 'meta-2021-bgp',
  'what caused the facebook outage': 'meta-2021-bgp',
  'bgp': 'meta-2021-bgp',
  'github down 2018': 'github-2018-splitbrain',
  'github october 2018': 'github-2018-splitbrain',
  'split brain': 'github-2018-splitbrain',
  'splitbrain': 'github-2018-splitbrain',
  'amazon': 'aws-2021-autoscale',
  'amaz': 'aws-2021-autoscale',
  'amazon s3 outage': 'aws-s3-2017-typo',
  'outage caused by typo': 'aws-s3-2017-typo',
  'aws 2021': 'aws-2021-autoscale',
  'retry storm': 'aws-2021-autoscale',
  'single point of failure': 'roblox-2021-consul',
  'k8s': 'incident-io-2023-gke-dataplane-tcp-storms',
  'kubernetes': 'incident-io-2023-gke-dataplane-tcp-storms',
  'postgresql': 'incident-io-2021-postgres-sequence-skip',
  'dns': 'aws-2018-seoul-dns-resolver',
  'database ran out of ids': 'basecamp-2018-events-table-integer-overflow',
  'ddos': 'basecamp-2014-ddos-extortion',
  'knight capital trading loss': 'knight-2012-powerpeg',
  'chatgpt too nice': 'openai-2025-gpt4o-sycophancy',
  'self driving car accident': 'cruise-2023-post-collision-pullover',
  'robotaxi': 'cruise-2023-post-collision-pullover',
  'cache stampede': 'circleci-github-recovery',
  'certificate expired': 'github-2026-actions-runner-cert-expiry',
  'expired cert': 'github-2026-actions-runner-cert-expiry',
  'ssl': 'github-2026-actions-runner-cert-expiry',
  'gihub outge': 'github-2024-database-config-outage',
  'cloudflair': 'cloudflare-2019-regex',
  'how long was roblox down': 'roblox-2021-consul',
  'autoscaling': 'github-2026-sidecar-autoscaling-cascade',
  'feature flag': 'github-2025-copilot-rate-limiter',
  'rate limit': 'github-2025-copilot-rate-limiter',
  'human error': 'gitlab-2017-rmrf',
  'rm -rf': 'gitlab-2017-rmrf',
  'deleted database': 'gitlab-2017-rmrf',
  'why did slack go down': 'slack-2021-herd',
}

test('everyday searches put the right incident near the top', () => {
  const wrong = Object.entries(EXPECTED)
    .filter(([query, id]) => !find(query).slice(0, 3).includes(id))
    .map(([query, id]) => `"${query}" wants ${id}, got ${find(query).slice(0, 3).join(', ') || 'nothing'}`)
  assert.deepEqual(wrong, [])
})

test('a clear question gets a short answer, not the whole archive', () => {
  assert.deepEqual(find('what caused the facebook outage'), ['meta-2021-bgp'])
  assert.ok(find('amazon').every((id, index) => index > 4 || id.startsWith('aws')), 'AWS incidents come first')
})

test('a year matches exactly', () => {
  assert.ok(find('2018').length > 0)
  assert.ok(find('2018').every(id => id.includes('2018')))
})

test('a search with no answer finds nothing, and an empty one does not search', () => {
  assert.deepEqual(find('twitter'), [])
  assert.deepEqual(find('  ?! '), [])
})
