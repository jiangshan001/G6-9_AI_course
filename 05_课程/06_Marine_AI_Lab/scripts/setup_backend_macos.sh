#!/usr/bin/env bash
set -euo pipefail

recreate=false
if [[ "${1:-}" == "--recreate" ]]; then
  recreate=true
fi

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
backend_root="$project_root/backend"
venv_root="$backend_root/venv"

if ! command -v python3.12 >/dev/null 2>&1; then
  printf '%s\n' 'Python 3.12 was not found. Install it through the approved school/developer channel, then run this script again. The existing backend/venv was not changed.' >&2
  exit 1
fi

python_version="$(python3.12 -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
if [[ "$python_version" != 3.12.* ]]; then
  printf 'Expected Python 3.12, received %s. backend/venv was not changed.\n' "$python_version" >&2
  exit 1
fi

if [[ -d "$venv_root" ]]; then
  existing_version=""
  if [[ -x "$venv_root/bin/python" ]]; then
    existing_version="$("$venv_root/bin/python" -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
  fi
  printf 'Existing backend/venv uses Python %s.\n' "${existing_version:-unknown}"
  if [[ "$existing_version" != 3.12.* ]]; then
    if [[ "$recreate" != true ]]; then
      printf '%s\n' 'Review docs/PYTHON_ENVIRONMENT_MIGRATION.md, then rerun with --recreate to replace this exact environment.' >&2
      exit 1
    fi
    if [[ "$(dirname "$venv_root")" != "$backend_root" || "$(basename "$venv_root")" != "venv" ]]; then
      printf '%s\n' 'Refusing to remove a path other than backend/venv.' >&2
      exit 1
    fi
    rm -rf -- "$venv_root"
  fi
fi

if [[ ! -d "$venv_root" ]]; then
  python3.12 -m venv "$venv_root"
fi

"$venv_root/bin/python" -m pip install --upgrade pip
"$venv_root/bin/python" -m pip install -r "$backend_root/requirements.txt"
printf 'Backend environment ready with Python %s: %s\n' "$python_version" "$venv_root"
