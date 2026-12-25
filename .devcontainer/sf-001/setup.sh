#!/usr/bin/env bash
# Prepares a codespace: downloads what the outage needs and connects the AI
# agents. It does not start the outage, because that starts the clock.
set -euo pipefail
cd "$(dirname "$0")/../.."

sudo tee /usr/local/bin/play >/dev/null <<SCRIPT
#!/bin/sh
exec docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock "\$(docker build -q '$PWD/lab')" start
SCRIPT
sudo chmod 755 /usr/local/bin/play

docker build -q lab
docker pull -q "$(sed -n 's/^\tnodeImage *= "\(.*\)"$/\1/p' lab/sf/world.go)"

npm install -g --silent @openai/codex

# Agents may use the lab without asking here, because a codespace is disposable.
# Do not copy this to a real machine: see Security in specs/outage-lab.md.
claude mcp add --scope user systemsfailed -- docker exec -i systemsfailed sf mcp
mkdir -p ~/.claude ~/.codex
[ -s ~/.claude/settings.json ] || echo '{}' > ~/.claude/settings.json
settings=$(jq '.permissions.allow += ["mcp__systemsfailed"]' ~/.claude/settings.json)
echo "$settings" > ~/.claude/settings.json
cat >> ~/.codex/config.toml <<'CODEX'

[mcp_servers.systemsfailed]
command = "docker"
args = ["exec", "-i", "systemsfailed", "sf", "mcp"]
default_tools_approval_mode = "approve"
CODEX

cat >> ~/.bashrc <<'WELCOME'
if [ -z "$(docker ps -q --filter name='^systemsfailed$' 2>/dev/null)" ]; then
  printf '\nType \033[1mplay\033[0m to start the outage. The clock starts when it is ready, in about three minutes.\n\n'
else
  printf '\nThe outage is running. Type \033[1mplay\033[0m to open a shell in it.\n\n'
fi
WELCOME
