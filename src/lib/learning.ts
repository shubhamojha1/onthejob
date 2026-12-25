/** Links between topics, practice cases and incidents. The texts are in content/topics.ts and content/cases.ts. */
import type { PracticeCase } from '../../content/cases'
import type { Topic } from '../../content/topics'

/** What lists and links need. Kept apart from the full texts, so no page ships a case's answers by accident. */
export interface LearningIndex {
  topics: (Pick<Topic, 'key' | 'label' | 'question' | 'desc'> & { incidents: string[] })[]
  cases: Pick<PracticeCase, 'key' | 'incident' | 'topic' | 'question' | 'scene'>[]
}

export function learningIndex(topics: Topic[], cases: PracticeCase[]): LearningIndex {
  return {
    topics: topics.map(({ key, label, question, desc, compare }) => ({
      key, label, question, desc, incidents: compare.map(entry => entry.incident),
    })),
    cases: cases.map(({ key, incident, topic, question, scene }) => ({ key, incident, topic, question, scene })),
  }
}

/** Topics that compare this incident, and the case built on it. */
export function lessonsFrom({ topics, cases }: LearningIndex, incident: string) {
  return {
    topics: topics.filter(topic => topic.incidents.includes(incident)),
    practice: cases.find(entry => entry.incident === incident),
  }
}

/** The case after this one, going round, or undefined when there is only one. */
export function nextCase({ cases }: LearningIndex, key: string) {
  const next = cases[(cases.findIndex(entry => entry.key === key) + 1) % cases.length]
  return next.key === key ? undefined : next
}

/** Broken links and gaps that types cannot catch. Empty when all is well. */
export function learningProblems(topics: Topic[], cases: PracticeCase[], incidentIds: string[]): string[] {
  const problems: string[] = []
  const known = new Set(incidentIds)

  for (const [file, keys] of [
    ['content/topics.ts', topics.map(topic => topic.key)],
    ['content/cases.ts', cases.map(entry => entry.key)],
  ] as const) {
    keys.forEach((key, index) => {
      if (!/^[a-z0-9-]+$/.test(key)) problems.push(`${file}: "${key}" must be lowercase words joined by hyphens`)
      if (keys.indexOf(key) !== index) problems.push(`${file}: "${key}" is used twice`)
    })
  }

  for (const topic of topics) {
    if (topic.compare.length < 3) problems.push(`${topic.key}: compare at least three incidents`)
    for (const { incident } of topic.compare) {
      if (!known.has(incident)) problems.push(`${topic.key}: no incident "${incident}"`)
    }
  }

  for (const entry of cases) {
    if (!known.has(entry.incident)) problems.push(`${entry.key}: no incident "${entry.incident}"`)
    const topic = topics.find(topic => topic.key === entry.topic)
    if (!topic) problems.push(`${entry.key}: no topic "${entry.topic}"`)
    else if (!topic.compare.some(({ incident }) => incident === entry.incident)) {
      problems.push(`${entry.key}: its topic "${entry.topic}" does not compare its incident`)
    }
    entry.steps.forEach((step, index) => {
      if (!step.choices.some(choice => choice.strong)) problems.push(`${entry.key}: step ${index + 1} has no strong answer`)
    })
  }
  return problems
}
