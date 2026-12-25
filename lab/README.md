# Outage lab

A real outage, rebuilt so you can fix it. SF-001 is a Kubernetes cluster where
every pod is healthy and customers' jobs do not run.

**Spoilers:** the answer is in `sf/incident/`. Play before you look.

## Start

You need Docker, with 4 GB of memory and 5 GB of disk free.

```sh
docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock $(docker build -q "https://github.com/shubhamojha1/onthejob.git#main:lab")
```

From a copy of this repo, replace the address with `lab`:

```sh
docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock $(docker build -q lab)
```

Both lines work in bash, zsh and PowerShell. The command can control Docker,
because it creates the cluster's containers.

| To | Run |
|---|---|
| Open another shell | `docker exec -it systemsfailed sf shell` |
| Save your result and recording | `docker cp systemsfailed:/runs ./my-run` |
| Remove everything | `docker exec systemsfailed sf cleanup` |

`run.cast` plays in [asciinema](https://asciinema.org).

## Let an agent try

Start the outage first. Connect the agent once:

```sh
claude mcp add --scope user systemsfailed -- docker exec -i systemsfailed sf mcp
codex mcp add systemsfailed -- docker exec -i systemsfailed sf mcp
```

The [lab page](https://www.systemsfailed.dev/lab) has the full start commands.
They turn off the agent's own shell, files and web, so it cannot look up the answer.

**Read each command before you approve it.** The lab's shell controls the cluster, and
whoever controls the cluster can get root access to the machine Docker runs on. To
let an agent work without asking, use a codespace, where commands are pre-approved.

## Work on it

- `app/`: the CI service that runs on the cluster
- `jumpbox/`: the on-call engineer's tools
- `sf/`: the runner, the judge, the recorder and the agent tools
- `selftest.sh`: plays the outage in six ways and checks each verdict

Design and limits: `specs/outage-lab.md`.
