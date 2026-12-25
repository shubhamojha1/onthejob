import { z } from 'zod'
import { PATTERN_KEYS } from '../../content/patterns'
import type { PatternKey } from '../../content/patterns'
import { FAILURE_CLASSES } from '../../content/taxonomy'

const failureClassKeys = Object.keys(FAILURE_CLASSES) as [
  keyof typeof FAILURE_CLASSES,
  ...Array<keyof typeof FAILURE_CLASSES>,
]

function isCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month - 1
    && parsed.getUTCDate() === day
}

const calendarDate = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD')
  .refine(isCalendarDate, 'date must be a real calendar date')

const timelineAt = z.string()
  .regex(
    /^\d{4}-\d{2}-\d{2}( ([01]\d|2[0-3]):[0-5]\d)?$/,
    'at must be "YYYY-MM-DD HH:MM" in UTC, or "YYYY-MM-DD"',
  )
  .refine(value => isCalendarDate(value.slice(0, 10)), 'at must be a real calendar date')

/** Compares at the precision both share, so a day-only entry fits anywhere in its day. */
function isLater(a: string, b: string): boolean {
  const shared = Math.min(a.length, b.length)
  return a.slice(0, shared) > b.slice(0, shared)
}

const timeline = z.array(z.object({
  at:      timelineAt,
  event:   z.string().min(1),
  failure: z.boolean().optional(),
})).min(1).superRefine((entries, ctx) => {
  entries.forEach((entry, index) => {
    // Check every earlier entry, not just the previous one: a day-only entry
    // in between would otherwise hide two timed entries in the wrong order.
    const conflict = entries.slice(0, index).find(earlier => isLater(earlier.at, entry.at))
    if (!conflict) return
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [index],
      message: `"${entry.at}" is listed after "${conflict.at}"; entries must be in time order`,
    })
  })
})

function uniqueValues<T extends z.ZodTypeAny>(schema: T, label: string, maximum: number) {
  return z.array(schema).min(1).max(maximum).refine(
    values => new Set(values).size === values.length,
    `${label} must not contain duplicates`,
  )
}

const pattern = z.enum(PATTERN_KEYS as [PatternKey, ...PatternKey[]], {
  errorMap: (_issue, { data }) => ({ message: `"${data}" is not one of the patterns in content/patterns.ts` }),
})

// These become links, and url() alone would accept "javascript:".
const httpsUrl = z.string().url().refine(url => url.startsWith('https://'), 'must start with https://')

export const IncidentSchema = z.object({
  id:          z.string().regex(/^[a-z0-9-]+$/, 'id must be lowercase kebab-case'),
  company:     z.string().min(1),
  title:       z.string().min(1),
  year:        z.number().int().min(2000).max(2030),
  date:        calendarDate,
  duration:    z.string().min(1),
  // What the search line calls it. Left out for an outage; "incident" when nothing was down.
  kind:        z.literal('incident').optional(),
  classes:     uniqueValues(z.enum(failureClassKeys), 'classes', 3),
  patterns:    uniqueValues(pattern, 'patterns', 5),
  impact:      z.string().min(1),
  trigger:     z.string().min(1),
  mechanism:   z.string().min(1),
  lesson:      z.string().min(1),
  // The page's opening answer. Restates the other fields and adds nothing new.
  summary:     z.string().min(1).optional(),
  // Products or features that people could not use normally, by the names they know.
  affected:    uniqueValues(z.string().min(1).max(50), 'affected', 8).optional(),
  // What ended the incident. Left out when the source does not say.
  fix:         z.string().min(1).optional(),
  // Postmortem fields: filled only from the source, never inferred.
  cause:                z.string().max(90).regex(/^[^\r\n]+$/, 'cause must be one non-empty line').optional(),
  duration_minutes:     z.number().positive().optional(),
  timeline:             timeline.optional(),
  detection:            z.string().min(1).optional(),
  contributing_factors: z.array(z.string().min(1)).min(1).optional(),
  // A concise talking point for system design interviews. Voice is guided at
  // extraction time; the schema validates content shape, not English grammar.
  interview:   z.string().min(1),
  source:      httpsUrl,
  sourceLabel: z.string().min(1),
  // An authentic second source, for facts the main one leaves out. The note says what it is.
  second_source: z.object({
    url:   httpsUrl,
    label: z.string().min(1),
    note:  z.string().min(1),
  }).strict().optional(),
  // Provenance — populated by scripts/archive.ts or on human review
  source_quote:  z.string().optional(),
  archive_url:   z.union([httpsUrl, z.literal('')]).optional(),
  date_added:    calendarDate,
  verified:      z.boolean(),
})

export type Incident = z.infer<typeof IncidentSchema>

export type InterviewIndexEntry = Pick<
  Incident,
  | 'id'
  | 'company'
  | 'year'
  | 'date'
  | 'title'
  | 'classes'
  | 'patterns'
  | 'lesson'
  | 'mechanism'
  | 'interview'
>
