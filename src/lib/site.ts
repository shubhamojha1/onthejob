export const SITE_URL = 'https://www.systemsfailed.dev'

/** The practice case that opens the homepage: a key from content/cases.ts. The build fails if it does not exist. */
export const CURRENT_CASE = 'undo-that-made-it-worse'

/** Buttondown account that receives the follow box. The box stays hidden while this is empty. */
export const BUTTONDOWN_USERNAME: string = ''

/** Raise when the link preview design changes: social sites keep the old image until its address changes. */
const CARD_VERSION = 3

/** Address of a link preview image made by scripts/og-cards.ts. */
export function cardUrl(path: string): string {
  return `${SITE_URL}/${path}?v=${CARD_VERSION}`
}
