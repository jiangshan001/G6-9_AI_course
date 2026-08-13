#!/usr/bin/env bash
set -Eeuo pipefail

recreate=false
for argument in "$@"; do
  case "$argument" in
    --recreate) recreate=true ;;
    *) printf 'Unknown option: %s\n' "$argument" >&2; exit 2 ;;
  esac
done

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
backend_root="$project_root/backend"
frontend_root="$project_root/frontend"
venv_root="$backend_root/venv"
dist_root="$frontend_root/dist"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

printf '%s\n' 'Marine AI Lab macOS installer'
printf '%s\n' 'This release targets an Intel x86_64 Mac. It does not install Node.js for daily use.'

[[ "$(uname -s)" == "Darwin" ]] || fail 'This installer must run on macOS.'
architecture="$(uname -m)"
[[ "$architecture" == "x86_64" ]] || fail "This package targets Intel x86_64. Detected $architecture; Apple Silicon is not validated."

if ! command -v sw_vers >/dev/null 2>&1; then
  fail 'macOS sw_vers was not found; the operating-system check could not complete.'
fi
macos_version="$(sw_vers -productVersion)"
printf 'macOS: %s (%s)\n' "$macos_version" "$architecture"
macos_major="${macos_version%%.*}"
if [[ "$macos_major" =~ ^[0-9]+$ ]] && (( macos_major < 12 )); then
  printf '%s\n' 'WARNING: macOS versions older than 12 are outside the classroom validation baseline.' >&2
fi

python_command=""
for candidate in python3.12 python3; do
  if command -v "$candidate" >/dev/null 2>&1; then
    candidate_version="$("$candidate" -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
    if [[ "$candidate_version" == 3.12.* ]]; then
      python_command="$candidate"
      python_version="$candidate_version"
      break
    fi
  fi
done
[[ -n "$python_command" ]] || fail 'Python 3.12 was not found. Install Python 3.12 for macOS, then run this installer again.'
printf 'Python: %s (%s)\n' "$python_version" "$python_command"

for required_path in \
  "$backend_root/requirements.txt" \
  "$backend_root/app/main.py" \
  "$frontend_root/package.json" \
  "$project_root/start_marine_ai_lab.command" \
  "$project_root/docs/teaching_materials/lesson06_training_lab_teacher_notes.md"; do
  [[ -e "$required_path" ]] || fail "Required package file is missing: $required_path"
done

if [[ -d "$venv_root" ]]; then
  existing_python="$venv_root/bin/python"
  if [[ ! -x "$existing_python" ]]; then
    fail 'backend/venv exists but does not contain a runnable bin/python. Use --recreate after checking that this is the project venv.'
  fi
  existing_version="$("$existing_python" -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
  if [[ "$existing_version" != 3.12.* ]]; then
    if [[ "$recreate" != true ]]; then
      fail "backend/venv uses Python $existing_version. Rerun ./install_macos.command --recreate to replace this exact environment."
    fi
    resolved_venv="$(cd -- "$venv_root" && pwd)"
    resolved_backend="$(cd -- "$backend_root" && pwd)"
    [[ "$(dirname -- "$resolved_venv")" == "$resolved_backend" && "$(basename -- "$resolved_venv")" == "venv" ]] || fail 'Refusing to remove a path other than backend/venv.'
    rm -rf -- "$resolved_venv"
  fi
fi

if [[ ! -d "$venv_root" ]]; then
  "$python_command" -m venv "$venv_root"
fi
python_executable="$venv_root/bin/python"
[[ -x "$python_executable" ]] || fail "The virtual environment was not created at $python_executable"
"$python_executable" -m pip install --upgrade pip
"$python_executable" -m pip install -r "$backend_root/requirements.txt"

if [[ ! -f "$dist_root/index.html" || ! -d "$dist_root/assets" ]]; then
  if command -v npm >/dev/null 2>&1 && command -v node >/dev/null 2>&1; then
    printf '%s\n' 'The bundled frontend build is missing; npm was found, so the installer will build it now.'
    (cd -- "$frontend_root" && npm ci && npm run build)
  else
    fail 'The bundled frontend/dist build is missing. Re-download the complete GitHub ZIP, or install Node.js once and rerun the installer.'
  fi
fi
[[ -f "$dist_root/index.html" && -d "$dist_root/assets" ]] || fail 'Frontend production assets are incomplete.'
printf '%s\n' 'Frontend: bundled production build is ready; Node.js is not needed for daily startup.'

mkdir -p "$project_root/tmp"
asset_report="$project_root/tmp/macos_install_report.txt"
{
  printf 'Marine AI Lab macOS installation report\n'
  printf 'macOS=%s\narchitecture=%s\npython=%s\n' "$macos_version" "$architecture" "$python_version"
  if [[ -f "$project_root/data/course_subset/dataset.yaml" ]]; then
    printf '%s\n' 'dataset=ready'
    printf '%s\n' 'Course dataset: ready.'
  else
    printf '%s\n' 'dataset=not-configured'
    printf '%s\n' 'Course dataset: not configured; the Dashboard will show SETUP PENDING until the teacher prepares it.'
  fi
  if [[ -f "$project_root/models/pretrained/yolo26n.pt" || -f "$project_root/models/pretrained/yolo26s.pt" ]]; then
    printf '%s\n' 'base_model=ready'
    printf '%s\n' 'Base model: at least one official local weight is cached.'
  else
    printf '%s\n' 'base_model=not-cached'
    printf '%s\n' 'Base model: not cached; the first real training run can obtain the selected official Ultralytics weight when online.'
  fi
} | tee "$asset_report"

printf '\n%s\n' 'Installation completed successfully.'
printf 'Next: double-click %s/start_marine_ai_lab.command\n' "$project_root"
printf 'The browser will open at http://127.0.0.1:5718\n'
printf 'Install report: %s\n' "$asset_report"
printf '%s\n' 'REQUIRES MAC VALIDATION: this package has not been run on a physical 2018 Intel MacBook Air in this Windows environment.'
