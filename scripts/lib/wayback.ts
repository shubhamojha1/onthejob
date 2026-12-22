/**
 * Address of the newest copy the Internet Archive already holds, or '' if it has none.
 * Making a new copy needs an account, so nothing here asks for one.
 * Throws if the lookup itself fails, so "no copy" is never a guess.
 */
export async function findArchivedCopy(url: string): Promise<string> {
  const response = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, {
    signal: AbortSignal.timeout(20_000),
  })
  if (!response.ok) throw new Error(`archive.org answered HTTP ${response.status}`)
  return copyFrom(await response.json())
}

export function copyFrom(answer: unknown): string {
  const closest = (answer as { archived_snapshots?: { closest?: { available?: boolean; status?: string; url?: string } } })
    .archived_snapshots?.closest
  if (!closest?.available || closest.status !== '200' || !closest.url) return ''
  return closest.url.replace(/^http:/, 'https:')
}
