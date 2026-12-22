import assert from 'node:assert/strict'
import test from 'node:test'
import type { Incident } from '../schema/incident'
import { incidentData, searchLine } from './seo'

test('the search line names the company, the kind of event and the month', () => {
  assert.equal(searchLine({ company: 'GitHub', date: '2018-10-21' }), 'GitHub outage, October 2018')
  assert.equal(searchLine({ company: 'Meta', date: '2021-01-04' }), 'Meta (Facebook) outage, January 2021')
  assert.equal(searchLine({ company: 'Cruise', date: '2023-12-02', kind: 'incident' }), 'Cruise incident, December 2023')
})

test('structured data parses, uses real dates, and cannot close its script tag', () => {
  const text = incidentData({
    id: 'a', company: 'A', title: '</script><b>', date: '2020-02-01', impact: 'x', classes: ['cascade'],
    source: 'https://example.com/', date_added: '2026-06-01', checked: '2026-12-22',
  } as unknown as Incident & { checked: string })
  assert.ok(!text.includes('<'))
  const [article, trail] = JSON.parse(text)['@graph']
  assert.equal(article.headline, 'A outage, February 2020: </script><b>')
  assert.deepEqual([article.datePublished, article.dateModified], ['2026-06-01', '2026-12-22'])
  assert.equal(trail.itemListElement.length, 3)
})
