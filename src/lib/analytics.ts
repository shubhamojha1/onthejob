/**
 * Google Analytics through plain gtag, with no package. It loads only when VITE_GA_ID
 * is set at build time, and only on the live domain, so previews never send data.
 */
import type { FailureClassKey } from '../../content/taxonomy'
import { SITE_URL } from './site'

/** Every custom event and the data it carries. */
export interface AnalyticsEvents {
  hero_click: { case_id: string }
  incident_click: { incident_id: string; placement: 'table' | 'chart' | 'related' }
  /** The form was sent. It does not mean the address was confirmed. */
  follow_submit: { placement: 'home' | 'incident' | 'case' }
  /** The first answer in a practice case. */
  case_start: { case_id: string }
  /** Every step answered. */
  case_finish: { case_id: string; strong_answers: number }
  /** Not named "source": Google uses that word for where a visit came from. */
  interview_start: { failure_class: FailureClassKey; incident_id: string; started_from: 'topic' | 'incident_link' }
}

/** The EEA, the UK and Switzerland. */
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

/** The site has no ads, so advertising storage is denied everywhere. */
const NO_ADS = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }

/** Consent Mode v2. The entry with regions wins over the general one. */
export const CONSENT_DEFAULTS = [
  { ...NO_ADS, analytics_storage: 'denied', region: CONSENT_REGIONS },
  { ...NO_ADS, analytics_storage: 'granted' },
]

/** The ID to load, or null when analytics should stay off. */
export function activeId(id: string | undefined, hostname: string): string | null {
  return id && hostname === new URL(SITE_URL).hostname ? id : null
}

type Gtag = (...args: unknown[]) => void

// undefined until first use; null when analytics is off.
let gtag: Gtag | null | undefined

function start(): Gtag | null {
  const id = activeId(import.meta.env?.VITE_GA_ID?.trim(), location.hostname)
  if (!id) return null

  const queue: unknown[] = []
  ;(window as unknown as { dataLayer: unknown[] }).dataLayer = queue
  // gtag.js ignores arrays: each entry must be an arguments object.
  const send: Gtag = function () { queue.push(arguments) }

  for (const defaults of CONSENT_DEFAULTS) send('consent', 'default', defaults)
  send('js', new Date())
  // The router reports page views, because the homepage search also rewrites the address.
  send('config', id, { send_page_view: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.append(script)
  return send
}

function sendEvent(name: string, data: object) {
  if (gtag === undefined) gtag = start()
  // Without page_location, gtag may keep reporting the address the visit started on.
  gtag?.('event', name, { page_location: location.href, ...data })
}

export function track<Name extends keyof AnalyticsEvents>(name: Name, data: AnalyticsEvents[Name]) {
  sendEvent(name, data)
}

let previousPage: string | undefined

/** Call when the path changes. */
export function trackPageView() {
  const page = location.href
  const referrer = previousPage ?? document.referrer
  if (page === previousPage) return
  previousPage = page
  // <Head> writes the new title in the next frame.
  requestAnimationFrame(() => {
    sendEvent('page_view', { page_location: page, page_referrer: referrer, page_title: document.title })
  })
}
