import MiniSearch from 'minisearch'
import type { Incident } from '../schema/incident'
import { SEARCH_OPTIONS } from './search-config'

let loading: Promise<MiniSearch<Incident>> | null = null

export function getSearchIndex(): Promise<MiniSearch<Incident>> {
  loading ??= fetch('/data/search-index.json')
    .then(response => response.text())
    .then(text => MiniSearch.loadJSON<Incident>(text, SEARCH_OPTIONS))
  return loading
}
