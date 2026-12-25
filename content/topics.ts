/**
 * Lessons the archive can teach. Each compares real incidents around one design question.
 *
 * There is no fixed list and no required subject: add a topic when at least three incidents
 * have something to say about the same question, whatever kind of failure they are.
 *
 * `did` and `happened` are facts and must match the incident's own record in content/incidents/.
 * `answer`, `options` and `why` are this site's advice, and the page says so.
 */
export interface Topic {
  /** The address: /learn/<key>. */
  key: string
  label: string
  question: string
  /** One line for lists and link previews. */
  desc: string
  answer: string
  options: { choice: string; gain: string; cost: string }[]
  compare: { incident: string; did: string; happened: string }[]
  resources: { title: string; url: string; why: string }[]
  /** The day this page's text last changed. */
  updated: string
}

export const TOPICS: Topic[] = [
  {
    key: 'health-checks-and-failover',
    label: 'Health checks and failover',
    question: 'When should a system act on its own?',
    desc: 'Automation that removes servers or moves databases can fix a fault in seconds, or turn a small one into an outage.',
    answer:
      'Let automation act when the signal is clear, the action is small and it is easy to undo. When one signal can condemn many servers at once, or the action cannot be reversed, limit how much it may do and bring in a person.',
    options: [
      {
        choice: 'Act on every failed check',
        gain: 'A broken server stops hurting users within seconds.',
        cost: 'A bad signal removes healthy servers too, and the rest take on their load.',
      },
      {
        choice: 'Act, but cap how much can be removed',
        gain: 'Single failures are still handled, and a false signal cannot empty the pool.',
        cost: 'Some users reach servers that really are broken while the cap holds.',
      },
      {
        choice: 'Alert a person before acting',
        gain: 'Someone can ask whether the signal makes sense before an action that is hard to undo.',
        cost: 'Recovery waits for a person, even when the answer was obvious.',
      },
    ],
    compare: [
      {
        incident: 'slack-2021-herd',
        did: 'Autoscaling treated low CPU use as a sign of spare capacity.',
        happened: 'CPU was low because threads were waiting on a bad network. It removed web servers that Slack needed.',
      },
      {
        incident: 'github-2018-splitbrain',
        did: 'A failover tool moved database writes across the country after a 43-second network cut.',
        happened: 'Each coast held writes the other lacked, so moving back was unsafe. GitHub ran degraded for just over a day.',
      },
      {
        incident: 'chef-2014-healthcheck',
        did: 'The load balancer removed servers that answered slowly.',
        happened: 'Each removal sent more traffic to the servers that were left, until all three were out.',
      },
      {
        incident: 'github-2024-database-config-outage',
        did: 'The routing service stopped using databases that did not answer its health checks.',
        happened: 'A configuration change had broken the answers. Every GitHub service was down for 36 minutes.',
      },
    ],
    resources: [
      {
        title: 'Implementing health checks (Amazon)',
        url: 'https://builder.aws.com/content/3Ev53O39izHCtWLzp4XU6t8PC1O/implementing-health-checks',
        why: 'Compares kinds of health check, and what to do when every server fails at once.',
      },
      {
        title: 'Addressing Cascading Failures (Google SRE book)',
        url: 'https://sre.google/sre-book/addressing-cascading-failures/',
        why: 'Shows how health checks can make a service unhealthy, and how to shed load instead.',
      },
    ],
    updated: '2026-12-25',
  },
  {
    key: 'changing-stored-data',
    label: 'Changing data that is already in use',
    question: 'How do you change stored data without breaking what reads it?',
    desc: 'Code can be replaced in minutes. The data it has already written stays, and every version has to live with it.',
    answer:
      'Assume old and new code will run side by side, and that you may have to go back. Teach every reader the new format first, write it second, and remove the old one last. Choose types and numbering for the size you will reach, because changing them later is slow.',
    options: [
      {
        choice: 'Change the format in one deployment',
        gain: 'One step, and no code that handles two formats.',
        cost: 'Data written before the change can break the new code, and data written after it can break a rollback.',
      },
      {
        choice: 'Read both formats, then write the new one',
        gain: 'Any single step can be undone safely.',
        cost: 'Several deployments, and code for both formats until the last one.',
      },
      {
        choice: 'Pause writes and convert everything',
        gain: 'Only one format ever exists.',
        cost: 'Users cannot change anything while it runs, and a large table can take hours.',
      },
    ],
    compare: [
      {
        incident: 'circleci-2021-backwards-incompatible-schema-change',
        did: 'Changed the type of a database field in one deployment, then rolled back.',
        happened: 'New code could not read old jobs. After the rollback, old code could not read new ones. No jobs ran for about 53 minutes.',
      },
      {
        incident: 'basecamp-2018-events-table-integer-overflow',
        did: 'Kept a small number type for the IDs of a very busy table.',
        happened: 'The IDs ran out at 2,147,483,647. Switching to a larger type took hours, and Basecamp 3 was read-only for almost five.',
      },
      {
        incident: 'incident-io-2021-postgres-sequence-skip',
        did: 'Used a database counter for numbers that customers see.',
        happened: 'The counter does not promise numbers without gaps. After an upgrade, incident numbers jumped by 32.',
      },
    ],
    resources: [
      {
        title: 'Ensuring rollback safety during deployments (Amazon)',
        url: 'https://builder.aws.com/content/3F04j2yRAAMBuPSPs50xwXZqg01/ensuring-rollback-safety-during-deployments',
        why: 'Splits a format change into two deployments, so that either one can be undone.',
      },
      {
        title: 'Parallel Change (Martin Fowler)',
        url: 'https://www.martinfowler.com/bliki/ParallelChange.html',
        why: 'A short description of the same idea for any interface: expand, migrate, contract.',
      },
    ],
    updated: '2026-12-25',
  },
]
