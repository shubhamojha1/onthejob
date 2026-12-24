export const SITE_URL = 'https://www.systemsfailed.dev'

/**
 * The incidents that take turns at the top of the homepage, in this order. Put the
 * strongest first: many visitors see only that one. Each is an incident's file name
 * in content/incidents/, and the build fails if one does not exist.
 */
export const FEATURED_INCIDENTS = [
  'github-2026-sidecar-autoscaling-cascade',
  'meta-2021-bgp',
  'knight-2012-powerpeg',
  'gitlab-2017-rmrf',
  'roblox-2021-consul',
]

/** Buttondown account that receives the follow box. The box stays hidden while this is empty. */
export const BUTTONDOWN_USERNAME: string = ''

/** Raise when the link preview design changes: social sites keep the old image until its address changes. */
const CARD_VERSION = 3

/** Address of a link preview image made by scripts/og-cards.ts. */
export function cardUrl(path: string): string {
  return `${SITE_URL}/${path}?v=${CARD_VERSION}`
}
