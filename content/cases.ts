/**
 * Practice cases: one real incident, decided step by step before the reader sees what happened.
 *
 * `situation` and `happened` are facts and must match the incident's own record in
 * content/incidents/. A situation says only what the engineers could have known at that point.
 * `feedback`, `strong` and the redesign are this site's advice, and the page says so.
 */
export interface CaseStep {
  situation: string
  question: string
  /** `strong` marks an answer we would defend. More than one can be. */
  choices: { text: string; strong?: true; feedback: string }[]
  happened: string
}

export interface PracticeCase {
  /** The address: /interview/<key>. */
  key: string
  incident: string
  /** Key of the topic it practises. */
  topic: string
  /** The opening question: the page's heading, its link preview and the homepage lead. */
  question: string
  /** Sets the scene on the homepage and at the top of the case. */
  scene: string
  steps: CaseStep[]
  redesign: { question: string; points: string[] }
  /** The day this case's text last changed. */
  updated: string
}

export const CASES: PracticeCase[] = [
  {
    key: 'undo-that-made-it-worse',
    incident: 'circleci-2021-backwards-incompatible-schema-change',
    topic: 'changing-stored-data',
    question: 'Your deployment broke everything. Do you roll it back?',
    scene:
      'You run a service that hands out build jobs. You have just changed the type of one database field, and no customer jobs are running.',
    steps: [
      {
        situation:
          'The deployment went out at 18:50 UTC. Errors and alerts began immediately. The service reads waiting jobs from a database and hands them out. When it finds bad data, it stops and starts again from the beginning.',
        question: 'What do you want to know before you act?',
        choices: [
          {
            text: 'Which data the new code cannot read',
            strong: true,
            feedback: 'This decides everything else. If the code is fine and the data is the problem, replacing the code may not help.',
          },
          {
            text: 'Whether the database is overloaded',
            feedback: 'Worth a glance, but the errors began with the deployment and nothing points to load.',
          },
          {
            text: 'Nothing. Roll back first and ask later',
            feedback: 'Usually a good habit, because a rollback is fast and safe. It is only safe if the old code can read what the new code has written.',
          },
        ],
        happened:
          'Jobs queued before the deployment were in the old format, and the new code could not read them. One unreadable job was enough to block all the others.',
      },
      {
        situation:
          'New jobs have kept arriving since the deployment, and they are saved in the new format. The queue now holds both kinds.',
        question: 'Do you roll back?',
        choices: [
          {
            text: 'Yes. The old code was working',
            feedback: 'It was working with old jobs. Now the queue also holds jobs in a format the old code has never seen.',
          },
          {
            text: 'No. Ship a version that copes with both formats',
            strong: true,
            feedback: 'It is slower than a rollback, but it is the only version that can read everything in the queue.',
          },
          {
            text: 'Delete the unreadable jobs, then roll back',
            feedback: 'It could work, but it throws away customers\' work, and you would have to be sure which jobs to delete.',
          },
        ],
        happened:
          'CircleCI rolled back. Jobs saved between the two deployments then became the unreadable ones, and the queue stayed blocked. Engineers wrote and deployed a version that ignored the changed field. No jobs had run for about 53 minutes.',
      },
      {
        situation:
          'Jobs are being handed out again, and everything that waited now wants to run at once. New servers are slow to join.',
        question: 'What could still go wrong?',
        choices: [
          {
            text: 'Health checks could remove servers that are still starting',
            strong: true,
            feedback: 'Slow to start looks the same as broken if the check does not allow for it.',
          },
          {
            text: 'A provider could limit how fast you add machines',
            strong: true,
            feedback: 'Limits like this rarely show until you need a lot of machines at once.',
          },
          {
            text: 'Nothing much. The bug is fixed',
            feedback: 'The cause is gone, but the backlog is a new problem. Recovery is often the heaviest load of the day.',
          },
        ],
        happened:
          'Both happened. Many new servers were marked unhealthy and shut down, and a provider limited how quickly machines could be added. Queue times were back to normal at 20:19 UTC, 36 minutes after jobs began running again.',
      },
    ],
    redesign: {
      question: 'How would you make this change safely, and what would it cost you?',
      points: [
        'Deploy code that reads both formats before anything writes the new one. Then either version can be undone.',
        'Set an unreadable job aside and carry on, so that one bad entry cannot block the queue. Someone then has to watch the pile of jobs set aside.',
        'Test each new version against data written by the previous one, and the previous version against data written by the new one.',
        'The cost is at least two deployments instead of one, and code for both formats in between.',
      ],
    },
    updated: '2026-12-25',
  },
  {
    key: 'quiet-servers',
    incident: 'slack-2021-herd',
    topic: 'health-checks-and-failover',
    question: 'CPU is low, so autoscaling removes servers. Do you trust it?',
    scene:
      'It is the first working Monday of the year. Your chat service is still up, but only 99% of messages are being sent.',
    steps: [
      {
        situation:
          'An outside monitoring service pages you about rising error rates. For you, 99% is bad: the normal figure is above 99.999%. The busiest minutes of the hour are about to start.',
        question: 'What do you check first?',
        choices: [
          {
            text: 'How far it reaches: all users or some, one service or many',
            strong: true,
            feedback: 'Knowing the reach tells you where to look and how loudly to raise the alarm.',
          },
          {
            text: 'What was deployed most recently',
            strong: true,
            feedback: 'A quick and sensible check, because recent changes cause many outages. Here it would not have found the cause.',
          },
          {
            text: 'The application logs, one server at a time',
            feedback: 'Too narrow for now. You do not yet know whether the servers are the problem.',
          },
        ],
        happened:
          'Traffic had jumped after the holidays, and part of the AWS network linking Slack\'s systems had not scaled up fast enough. It was losing packets. Then Slack\'s own dashboards and alerts failed, because they depended on the same network.',
      },
      {
        situation:
          'Without dashboards, you learn that CPU use on the web servers has dropped. Autoscaling reads that as spare capacity and has begun to remove servers.',
        question: 'Do you trust it?',
        choices: [
          {
            text: 'Yes. Low CPU means the servers have little to do',
            feedback: 'That holds when servers are busy computing. A server that is waiting for a reply also uses little CPU.',
          },
          {
            text: 'No. Stop it from removing servers',
            strong: true,
            feedback: 'When errors are rising, less capacity is rarely the answer. Stopping the removals is quick and easy to undo.',
          },
          {
            text: 'Wait for the dashboards to come back',
            feedback: 'They depend on the thing that is broken, so they may not return until the outage ends.',
          },
        ],
        happened:
          'CPU was low because threads were waiting on their backends across a network that was losing packets. The servers were tied up, not idle.',
      },
      {
        situation:
          'At 15:00 UTC the hourly peak arrives and the web servers are saturated. Slack is down. Autoscaling changes direction and tries to add 1,200 servers in 14 minutes, but most of them cannot take traffic.',
        question: 'Where do you look?',
        choices: [
          {
            text: 'The service that prepares new servers',
            strong: true,
            feedback: 'Every new server depends on it, so a limit there stops all of them at once.',
          },
          {
            text: 'The size limit. Raise it and add more servers',
            feedback: 'More half-prepared servers would add to the load on whatever is failing to prepare them.',
          },
          {
            text: 'The application code on the new servers',
            feedback: 'It is the same code that ran on the old ones. What changed is how many servers are starting at once.',
          },
        ],
        happened:
          'Preparing so many servers at once pushed that service past its open files limit and an AWS quota. The half-prepared servers also used up the group\'s size limit. Engineers repaired the service, healthy servers joined, and AWS added network capacity by hand.',
      },
    ],
    redesign: {
      question: 'How would you redesign this, and what would it cost you?',
      points: [
        'Scale on work waiting or threads in use as well as CPU. It is harder to tune than one number.',
        'Limit how fast servers can be removed, especially while errors are rising. You will sometimes pay for servers you do not need.',
        'Add capacity before surges you can predict, such as the first Monday back. Ask your cloud provider to do the same.',
        'Load test the service that prepares servers at the rate autoscaling can really ask for.',
        'Keep dashboards off the network path they are meant to watch. That means running and paying for a separate one.',
      ],
    },
    updated: '2026-12-25',
  },
]
