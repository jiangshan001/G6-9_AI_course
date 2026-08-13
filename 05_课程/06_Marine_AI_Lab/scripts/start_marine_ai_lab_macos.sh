#!/usr/bin/env bash
set -Eeuo pipefail

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
backend_root="$project_root/backend"
python_executable="$backend_root/venv/bin/python"
dist_index="$project_root/frontend/dist/index.html"
runtime_root="$project_root/tmp/launcher-macos"
state_path="$runtime_root/process.env"
backend_log="$runtime_root/backend.out.log"
backend_error_log="$runtime_root/backend.err.log"
port="${MARINE_AI_LAB_PORT:-5718}"
url="http://127.0.0.1:$port"
backend_pid=""

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

wait_for_url() {
  local check_url="$1"
  local name="$2"
  for _ in {1..45}; do
    if curl --fail --silent --show-error "$check_url" >/dev/null; then
      return 0
    fi
    sleep 1
  done
  printf '%s did not respond at %s within 45 seconds.\n' "$name" "$check_url" >&2
  return 1
}

cleanup_started() {
  if [[ -n "$backend_pid" ]] && kill -0 "$backend_pid" 2>/dev/null; then
    kill -TERM "$backend_pid" 2>/dev/null || true
  fi
}

[[ "$(uname -s)" == "Darwin" ]] || fail 'This launcher must run on macOS.'
[[ "$(uname -m)" == "x86_64" ]] || fail "This package targets Intel x86_64; detected $(uname -m)."
[[ -x "$python_executable" ]] || fail "Backend environment not found: $python_executable. Run install_macos.command first."
[[ -f "$dist_index" ]] || fail "Frontend production build not found: $dist_index. Run install_macos.command first."
command -v curl >/dev/null 2>&1 || fail 'curl is required for the local health check.'
[[ "$port" =~ ^[0-9]+$ ]] || fail "Invalid MARINE_AI_LAB_PORT: $port"

if [[ -f "$state_path" ]]; then
  recorded_pid="$(awk -F= '$1 == "backend_pid" { print $2 }' "$state_path")"
  if [[ "$recorded_pid" =~ ^[0-9]+$ ]] && kill -0 "$recorded_pid" 2>/dev/null; then
    fail "Marine AI Lab is already running according to $state_path. Stop it first with stop_marine_ai_lab.command."
  fi
  rm -f -- "$state_path"
fi

if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
  fail "Port $port is already in use. Stop the other local service, then run this launcher again."
fi

mkdir -p "$runtime_root"
: > "$backend_log"
: > "$backend_error_log"
python_version="$($python_executable -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
if [[ "$python_version" != 3.12.* ]]; then
  printf 'WARNING: backend/venv uses Python %s; Python 3.12 is the validated classroom baseline.\n' "$python_version" >&2
fi

trap cleanup_started ERR
pushd "$backend_root" >/dev/null
nohup env MARINE_AI_LAB_ENV=production "$python_executable" -m uvicorn app.main:app --host 127.0.0.1 --port "$port" >"$backend_log" 2>"$backend_error_log" &
backend_pid=$!
popd >/dev/null

if ! kill -0 "$backend_pid" 2>/dev/null; then
  fail 'FastAPI backend exited immediately. Inspect tmp/launcher-macos/backend.err.log.'
fi
wait_for_url "$url/api/health" 'FastAPI backend'
wait_for_url "$url" 'Marine AI Lab frontend'

printf 'backend_pid=%s\nport=%s\n' "$backend_pid" "$port" > "$state_path"
trap - ERR

printf 'Marine AI Lab is ready at %s\n' "$url"
printf 'Backend logs: %s\nBackend errors: %s\n' "$backend_log" "$backend_error_log"
printf '%s\n' 'Stop it with stop_marine_ai_lab.command.'
if command -v open >/dev/null 2>&1; then
  open "$url" >/dev/null 2>&1 || printf 'WARNING: the browser could not be opened automatically. Visit %s manually.\n' "$url" >&2
else
  printf 'WARNING: macOS open command was not found. Visit %s manually.\n' "$url" >&2
fi
