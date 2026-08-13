#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
state_path="$project_root/tmp/launcher/processes.env"

if [[ ! -f "$state_path" ]]; then
  printf '%s\n' 'No Marine AI Lab launcher state file was found.'
  exit 0
fi

recorded_pid() { awk -F= -v key="$1" '$1 == key { print $2 }' "$state_path"; }
terminate_tree() {
  local pid="$1"
  [[ "$pid" =~ ^[0-9]+$ ]] || return 0
  kill -0 "$pid" 2>/dev/null || return 0
  local child
  for child in $(pgrep -P "$pid" 2>/dev/null || true); do terminate_tree "$child"; done
  kill -TERM "$pid" 2>/dev/null || true
  sleep 1
  kill -0 "$pid" 2>/dev/null && kill -KILL "$pid" 2>/dev/null || true
}

frontend_pid="$(recorded_pid frontend_pid)"
backend_pid="$(recorded_pid backend_pid)"
terminate_tree "$frontend_pid"
terminate_tree "$backend_pid"
rm -f -- "$state_path"
printf '%s\n' 'Marine AI Lab launcher processes stopped. Logs remain in tmp/launcher.'
