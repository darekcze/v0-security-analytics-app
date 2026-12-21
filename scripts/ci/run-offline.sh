#!/usr/bin/env bash
set -euo pipefail

/usr/bin/python3 -I -B - <<'PY'
import os
from pathlib import Path
import socket

if {name for _, name in socket.if_nameindex()} != {'lo'}:
    raise SystemExit('The demo must use loopback-only networking')
if Path('/workspace').exists() or Path('/var/run/docker.sock').exists():
    raise SystemExit('The demo can see a host workspace or Docker socket')
if not os.statvfs('/src').f_flag & os.ST_RDONLY:
    raise SystemExit('The source snapshot must be mounted read-only')
print('Isolation preflight passed. Loopback and read-only source verified.', flush=True)
PY

bash scripts/ci/check-source.sh
node node_modules/next/dist/bin/next build

port=3039
server_log=$(mktemp)
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port "$port" >"$server_log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true; wait "$server" 2>/dev/null || true' EXIT
deadline=$((SECONDS + 45))
until curl --fail --silent --max-time 3 --output /dev/null "http://127.0.0.1:$port/"; do
    if ! kill -0 "$server" 2>/dev/null || [[ $SECONDS -ge $deadline ]]; then
        cat "$server_log" >&2
        exit 1
    fi
    sleep 1
done
/venv/bin/python -I -B /src/scripts/ci/dashboard-smoke.py --port "$port" --chromium /usr/bin/chromium
