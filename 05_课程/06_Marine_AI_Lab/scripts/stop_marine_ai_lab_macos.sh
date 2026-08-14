#!/usr/bin/env bash
set -Eeuo pipefail

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
backend_root="$project_root/backend"
runtime_root="$project_root/tmp/launcher-macos"
state_path="$runtime_root/process.env"

if [[ ! -f "$state_path" ]]; then
  printf '%s\n' 'No Mac Marine AI Lab launcher state file was found. The service is already stopped.'
  exit 0
fi

recorded_pid="$(awk -F= '$1 == "backend_pid" { print $2 }' "$state_path")"
recorded_port="$(awk -F= '$1 == "port" { print $2 }' "$state_path")"
if [[ ! "$recorded_pid" =~ ^[0-9]+$ ]]; then
  printf 'The launcher state file has no valid backend PID: %s\n' "$state_path" >&2
  exit 1
fi

if ! kill -0 "$recorded_pid" 2>/dev/null; then
  rm -f -- "$state_path"
  printf '%s\n' 'The recorded backend process was already stopped; stale launcher state was removed.'
  exit 0
fi

command_line="$(ps -p "$recorded_pid" -o command= 2>/dev/null || true)"
if [[ "$command_line" != *"app.main:app"* || "$command_line" != *"$backend_root"* ]]; then
  printf 'Refusing to stop PID %s because it is not the Marine AI Lab backend recorded for this project.\n' "$recorded_pid" >&2
  printf 'Observed command: %s\n' "$command_line" >&2
  exit 1
fi

kill -TERM "$recorded_pid" 2>/dev/null || true
for _ in {1..10}; do
  kill -0 "$recorded_pid" 2>/dev/null || break
  sleep 1
done
if kill -0 "$recorded_pid" 2>/dev/null; then
  kill -KILL "$recorded_pid" 2>/dev/null || true
fi
rm -f -- "$state_path"
printf 'Marine AI Lab backend on port %s stopped. Logs remain in %s.\n' "${recorded_port:-unknown}" "$runtime_root"
