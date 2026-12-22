/**
 * Validates every incident without generating output. Each needs an evidence file
 * and must pass the evidence and format checks. Incidents that predate the checks
 * are listed in content/evidence-waiting.json; that list may only shrink.
 * Needs no network. Rules: specs/content-pipeline.md.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { checkEvidence, checkFormat } from './lib/evidence.js'
import { EVIDENCE_DIR, evidencePath, readEvidence, readIncidentCorpus } from './lib/incidents.js'

const { incidents, errors } = readIncidentCorpus()
const allowed: string[] = JSON.parse(readFileSync('content/evidence-waiting.json', 'utf-8'))
const waiting: string[] = []

for (const incident of incidents) {
  if (!existsSync(evidencePath(incident.id))) {
    if (allowed.includes(incident.id) && !incident.second_source) waiting.push(incident.id)
    else errors.push(`${incident.id}: needs an evidence file, content/evidence/${incident.id}.json`)
    continue
  }
  if (allowed.includes(incident.id)) errors.push(`${incident.id}: has evidence now, so remove it from content/evidence-waiting.json`)
  try {
    const problems = [...checkEvidence(incident, readEvidence(incident.id)), ...checkFormat(incident)]
    if (problems.length > 0) errors.push(`${incident.id}:\n  ${problems.join('\n  ')}`)
  } catch (error) {
    errors.push(`${incident.id}: unreadable evidence file\n  ${error instanceof Error ? error.message : error}`)
  }
}

const ids = new Set(incidents.map(incident => incident.id))
for (const file of existsSync(EVIDENCE_DIR) ? readdirSync(EVIDENCE_DIR) : []) {
  if (errors.length === 0 && !ids.has(file.replace(/\.json$/, ''))) errors.push(`${file}: evidence for an incident that does not exist`)
}

if (errors.length > 0) {
  console.error(errors.join('\n\n'))
  process.exit(1)
}
console.log(`${incidents.length} incidents valid; ${incidents.length - waiting.length} with evidence, ${waiting.length} still without`)
