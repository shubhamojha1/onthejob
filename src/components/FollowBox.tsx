import { track } from '../lib/analytics'
import type { AnalyticsEvents } from '../lib/analytics'
import { BUTTONDOWN_USERNAME } from '../lib/site'
import { Section } from './Section'

/** Sends the address straight to Buttondown. Shows nothing until a username is set. */
export function FollowBox({ placement }: AnalyticsEvents['follow_submit']) {
  if (!BUTTONDOWN_USERNAME) return null

  return (
    <Section title="Follow">
      <form
        className="oj-follow"
        action={`https://buttondown.com/api/emails/embed-subscribe/${BUTTONDOWN_USERNAME}`}
        method="post"
        target="_blank"
        onSubmit={() => track('follow_submit', { placement })}
      >
        <label>
          <span>Get new cases and incidents by email</span>
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <input type="hidden" name="embed" value="1" />
        <button type="submit" className="oj-button">Follow</button>
      </form>
    </Section>
  )
}
