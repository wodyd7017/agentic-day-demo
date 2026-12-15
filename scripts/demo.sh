#!/usr/bin/env bash
# Starts the mocks and the app in the background, then returns (proto-build §4).
set -euo pipefail
cd "$(dirname "$0")/.."
port="$(node -e 'try { console.log(require("./.devcontainer/devcontainer.json").forwardPorts[0]) } catch { console.log(3000) }')"
mkdir -p .scratch
docker compose up -d --wait
docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U app -d app \
  -f /docker-entrypoint-initdb.d/003-supplier-improvement-requests.sql \
  -f /docker-entrypoint-initdb.d/004-energy-saving-tasks.sql \
  -f /docker-entrypoint-initdb.d/005-equipment-inspection-tickets.sql
[ -f app/.env ] || cp app/.env.example app/.env
[ -d node_modules ] || yarn install --frozen-lockfile --non-interactive
if curl -fs -o /dev/null --max-time 3 "http://localhost:$port"; then
  echo "the app already answers on port $port"
  exit 0
fi
nohup setsid yarn --cwd app dev --hostname 0.0.0.0 --port "$port" > .scratch/app.log 2>&1 < /dev/null &
for _ in $(seq 60); do
  curl -fs -o /dev/null --max-time 3 "http://localhost:$port" && { echo "the app answers on port $port"; exit 0; }
  sleep 2
done
echo "the app did not answer on port $port: see .scratch/app.log" >&2
exit 1
