import { Head } from 'vite-react-ssg'
import ticket from '../../lab/sf/incident/ticket.md?raw'
import prompt from '../../lab/sf/incident/prompt.txt?raw'
import { Band } from '../components/Band'
import { CopyCommand } from '../components/CopyCommand'
import { labData, labUrl } from '../lib/seo'
import { cardUrl } from '../lib/site'

const TITLE = 'Outage lab: fix a real Kubernetes outage yourself'
const DESC = 'Debug a Kubernetes cluster that broke the way a real company\'s did. Use your browser, your own machine, Claude Code or Codex.'

const REPO = 'shubhamojha1/onthejob'
const CODESPACE = `https://codespaces.new/${REPO}?devcontainer_path=.devcontainer%2Fsf-001%2Fdevcontainer.json`
const DOCKER = `docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock $(docker build -q "https://github.com/${REPO}.git#main:lab")`
const TOOLS = 'docker exec -i systemsfailed sf mcp'
// Windows PowerShell drops an empty "", so --tools= is written this way.
// Both agents lose their own shell, files and web, so they cannot look the answer up.
// The lab's shell is not pre-approved: cluster admin can become root on the Docker host.
// The codespace is disposable, so .devcontainer/sf-001/setup.sh approves it there.
// Codex starts without the lab's tools unless they are marked required.
const PROMPT = prompt.trim()
const CLAUDE = `claude "${PROMPT}" --tools= --allowedTools=mcp__systemsfailed__ticket,mcp__systemsfailed__diagnose`
const CODEX = `codex --disable shell_tool --disable unified_exec -c web_search=disabled -c mcp_servers.systemsfailed.required=true "${PROMPT}"`

export function Component() {
  const [headline, ...body] = ticket.trim().split('\n')
  return (
    <div className="oj-root">
      <Head>
        <title>{TITLE}</title>
        <link rel="canonical" href={labUrl} />
        <meta name="description" content={DESC} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={labUrl} />
        <meta property="og:image" content={cardUrl('cards/lab.png')} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={cardUrl('cards/lab.png')} />
        <script type="application/ld+json">{labData(TITLE, DESC)}</script>
      </Head>

      <Band>
        <h1 className="oj-display">Fix a real outage</h1>
        <p className="oj-band-note">
          This Kubernetes cluster broke the way a real company's did. Find the cause and fix it for good.
          At the end you learn which company it was, and what its engineers tried.
        </p>
      </Band>

      <main className="oj-wrap oj-lab">
        <section className="oj-section">
          <h2>The ticket</h2>
          <div>
            <p className="oj-lead">{headline}</p>
            <pre className="oj-ticket">{body.join('\n').trim()}</pre>
          </div>
        </section>

        <section className="oj-section">
          <h2>In your browser</h2>
          <div>
            <p><a href={CODESPACE} target="_blank" rel="noreferrer">Open in GitHub Codespaces</a></p>
            <p>
              Create the codespace, wait for its terminal, then type <code>play</code>.
              It uses your own GitHub account's Codespaces allowance, so stop or delete it when you finish.
            </p>
          </div>
        </section>

        <section className="oj-section">
          <h2>On your machine</h2>
          <div>
            <p>You need Docker, with 4 GB of memory and 5 GB of disk free. In PowerShell, bash or zsh, run:</p>
            <CopyCommand>{DOCKER}</CopyCommand>
            <p>
              The first start takes a few minutes. The command can control Docker, because it creates the cluster's
              containers. When you finish, this removes them:
            </p>
            <CopyCommand>docker exec systemsfailed sf cleanup</CopyCommand>
          </div>
        </section>

        <section className="oj-section">
          <h2>With an AI agent</h2>
          <div>
            <p>Start the outage first, then open a second terminal. In a codespace, skip the "Connect" step.</p>
            <h3>Claude Code</h3>
            <p>Connect it once, then start it:</p>
            <CopyCommand>{`claude mcp add --scope user systemsfailed -- ${TOOLS}`}</CopyCommand>
            <CopyCommand>{CLAUDE}</CopyCommand>
            <h3>Codex</h3>
            <p>Connect it once, then start it:</p>
            <CopyCommand>{`codex mcp add systemsfailed -- ${TOOLS}`}</CopyCommand>
            <CopyCommand>{CODEX}</CopyCommand>
            <p>
              The start commands turn off the agent's own shell, file editing and web access, so it cannot look up the answer.
              Agent runs use your own plan or API credit.
            </p>
            <p>
              On your machine, the agent asks before it runs a command in the lab. Read each one: the lab's shell controls
              the cluster, and whoever controls the cluster can get root access to the machine Docker runs on.
              To let an agent work without asking, use a codespace, which you can throw away.
            </p>
          </div>
        </section>

        <section className="oj-section">
          <h2>How it is judged</h2>
          <div>
            <p>
              When you type <code>sf submit</code>, a program checks the cluster. It runs customer jobs through every machine,
              repeats what set off the outage, and looks for lost work. No AI is involved in the verdict.
            </p>
            <ul className="oj-list">
              <li><strong>Resolved:</strong> it works, it stays fixed, and nothing was lost.</li>
              <li><strong>Resolved, with damage:</strong> it stays fixed, but customer work or part of the service is gone.</li>
              <li><strong>Mitigated only:</strong> it works for now, but the outage comes back.</li>
              <li><strong>Not resolved:</strong> customers still cannot run jobs.</li>
            </ul>
          </div>
        </section>

        <section className="oj-section">
          <h2>What is real</h2>
          <div>
            <p>
              Kubernetes really fails here, with the same kind of errors the company published. Nothing on screen is scripted.
              The small service that runs on the cluster is ours, and so is its scale: three nodes instead of a production fleet.
              The answer lists every other difference.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
