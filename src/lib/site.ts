export const SITE_URL = 'https://www.systemsfailed.dev'

/** Raise when the link preview design changes: social sites keep the old image until its address changes. */
const CARD_VERSION = 2

/** Address of a link preview image made by scripts/og-cards.ts. */
export function cardUrl(path: string): string {
  return `${SITE_URL}/${path}?v=${CARD_VERSION}`
}
