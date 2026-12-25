/** Titles, addresses and structured data that search engines read. Rules: specs/search-visibility.md. */
import type { PracticeCase } from '../../content/cases'
import { FAILURE_CLASSES } from '../../content/taxonomy'
import type { FailureClassKey } from '../../content/taxonomy'
import type { Topic } from '../../content/topics'
import type { Incident } from '../schema/incident'
import { SITE_URL, cardUrl } from './site'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December']

/** Companies people look for under another name. */
const KNOWN_AS: Record<string, string> = { Meta: 'Meta (Facebook)' }

const PUBLISHER = { '@type': 'Person', name: 'Shubham Ojha', url: 'https://shubham-ojha.com' }

/** "GitHub outage, October 2018" */
export function searchLine({ company, date, kind }: Pick<Incident, 'company' | 'date' | 'kind'>): string {
  return `${KNOWN_AS[company] ?? company} ${kind ?? 'outage'}, ${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`
}

export const incidentUrl = (id: string) => `${SITE_URL}/incident/${id}`
export const topicUrl = (key: string) => `${SITE_URL}/learn/${key}`
export const caseUrl = (key: string) => `${SITE_URL}/interview/${key}`
export const classUrl = (key: FailureClassKey) => `${SITE_URL}/class/${key}`

function breadcrumbs(steps: [name: string, url: string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
  }
}

/** Text for a JSON-LD script tag. "<" is escaped so that no text can close the tag. */
function jsonLd(...graph: object[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

export function incidentData(incident: Incident & { checked: string }): string {
  const url = incidentUrl(incident.id)
  const mainClass = incident.classes[0]
  return jsonLd({
    '@type': 'TechArticle',
    headline: `${searchLine(incident)}: ${incident.title}`,
    description: incident.impact,
    url,
    mainEntityOfPage: url,
    image: cardUrl(`cards/${incident.id}.png`),
    datePublished: incident.date_added,
    dateModified: incident.checked,
    author: PUBLISHER,
    about: { '@type': 'Organization', name: incident.company },
    keywords: incident.classes.map(key => FAILURE_CLASSES[key].label).join(', '),
    citation: [incident.source, ...(incident.second_source ? [incident.second_source.url] : [])],
  }, breadcrumbs([
    ['Incident archive', `${SITE_URL}/`],
    [FAILURE_CLASSES[mainClass].label, classUrl(mainClass)],
    [searchLine(incident), url],
  ]))
}

export function classData(key: FailureClassKey, incidents: { id: string; title: string }[]): string {
  const { label, desc } = FAILURE_CLASSES[key]
  return jsonLd({
    '@type': 'CollectionPage',
    name: label,
    description: desc,
    url: classUrl(key),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: incidents.map(({ id, title }, index) => ({
        '@type': 'ListItem', position: index + 1, name: title, url: incidentUrl(id),
      })),
    },
  }, breadcrumbs([['Incident archive', `${SITE_URL}/`], [label, classUrl(key)]]))
}

/** A topic or a practice case: this site's own writing, citing the incidents it uses. */
function lessonData(headline: string, description: string, url: string, updated: string, incidents: string[], image: string) {
  return {
    '@type': 'LearningResource',
    name: headline,
    description,
    url,
    image: cardUrl(image),
    dateModified: updated,
    author: PUBLISHER,
    citation: incidents.map(incidentUrl),
  }
}

export function topicData(topic: Topic): string {
  const url = topicUrl(topic.key)
  return jsonLd(
    lessonData(topic.label, topic.desc, url, topic.updated, topic.compare.map(entry => entry.incident), `cards/learn-${topic.key}.png`),
    breadcrumbs([['Incident archive', `${SITE_URL}/`], [topic.label, url]]),
  )
}

export function caseData(entry: PracticeCase): string {
  const url = caseUrl(entry.key)
  return jsonLd(
    lessonData(entry.question, entry.scene, url, entry.updated, [entry.incident], `cards/case-${entry.key}.png`),
    breadcrumbs([['Incident archive', `${SITE_URL}/`], ['Interview prep', `${SITE_URL}/interview`], [entry.question, url]]),
  )
}

export function siteData(description: string): string {
  return jsonLd({ '@type': 'WebSite', name: 'Systems Failed', url: `${SITE_URL}/`, description, publisher: PUBLISHER })
}
