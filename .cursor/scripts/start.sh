#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../.."

if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
  echo "[start] readme-preview already running"
  exit 0
fi

npm start --prefix .cursor/preview >/tmp/readme-preview.log 2>&1 &
echo $! >/tmp/readme-preview.pid

for _ in $(seq 1 30); do
  if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
    echo "[start] readme-preview ready on http://localhost:3000"
    exit 0
  fi
  sleep 1
done

echo "[start] readme-preview failed to become ready" >&2
exit 1
