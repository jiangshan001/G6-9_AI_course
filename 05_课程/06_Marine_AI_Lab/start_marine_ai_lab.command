#!/usr/bin/env bash

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
launcher="$script_dir/scripts/start_marine_ai_lab_macos.sh"

set +e
"$launcher" "$@"
status=$?
set -e
if (( status != 0 )); then
  printf '\nMarine AI Lab did not start. Read the message above.\n'
  if [[ -t 0 ]]; then
    read -r -p 'Press Return to close this window.' _ || true
  fi
  exit "$status"
fi
