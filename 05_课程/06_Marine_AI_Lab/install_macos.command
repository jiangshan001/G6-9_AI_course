#!/usr/bin/env bash

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
installer="$script_dir/scripts/install_macos.sh"

set +e
"$installer" "$@"
status=$?
set -e
if (( status != 0 )); then
  printf '\nInstallation did not complete. Read the message above.\n'
  if [[ -t 0 ]]; then
    read -r -p 'Press Return to close this window.' _ || true
  fi
  exit "$status"
fi

if [[ -t 0 ]]; then
  read -r -p 'Installation complete. Press Return to close this window.' _ || true
fi
