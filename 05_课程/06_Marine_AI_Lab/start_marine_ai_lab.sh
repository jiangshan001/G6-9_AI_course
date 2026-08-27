#!/usr/bin/env bash
set -euo pipefail

no_browser=false
follow_logs=false
for argument in "$@"; do
  case "$argument" in
    --no-browser) no_browser=true ;;
    --follow-logs) follow_logs=true ;;
    *) printf 'Unknown option: %s\n' "$argument" >&2; exit 2 ;;
  esac
done

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
backend_root="$project_root/backend"
frontend_root="$project_root/frontend"
python_executable="$backend_root/venv/bin/python"
runtime_root="$project_root/tmp/launcher"
state_path="$runtime_root/processes.env"
backend_log="$runtime_root/backend.out.log"
backend_error_log="$runtime_root/backend.err.log"
frontend_log="$runtime_root/frontend.out.log"
frontend_error_log="$runtime_root/frontend.err.log"
backend_pid=""
frontend_pid=""

wait_for_url() {
  local url="$1"
  local name="$2"
  for _ in {1..30}; do
    if curl --fail --silent --show-error "$url" >/dev/null; then return 0; fi
    sleep 1
  done
  printf '%s did not respond at %s within 30 seconds.\n' "$name" "$url" >&2
  return 1
}

cleanup_started() {
  [[ -n "$frontend_pid" ]] && kill "$frontend_pid" 2>/dev/null || true
  [[ -n "$backend_pid" ]] && kill "$backend_pid" 2>/dev/null || true
}

if [[ ! -x "$python_executable" ]]; then printf 'Backend environment not found: %s. Run scripts/setup_backend_macos.sh first.\n' "$python_executable" >&2; exit 1; fi
if [[ ! -d "$frontend_root/node_modules" ]]; then printf 'Frontend dependencies not found: %s. Run scripts/setup_frontend_macos.sh first.\n' "$frontend_root/node_modules" >&2; exit 1; fi
if ! command -v curl >/dev/null 2>&1; then printf '%s\n' 'curl is required for launcher health checks.' >&2; exit 1; fi
if [[ -f "$state_path" ]]; then printf 'A launcher state file already exists: %s. Run stop_marine_ai_lab.sh or inspect the recorded logs first.\n' "$state_path" >&2; exit 1; fi
if command -v lsof >/dev/null 2>&1; then
  for port in 8008 5718; do
    if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
      printf 'A service is already listening on port %s. Stop it or use its current URL before launching Marine AI Lab.\n' "$port" >&2
      exit 1
    fi
  done
fi
mkdir -p "$runtime_root"
: > "$backend_log"
: > "$backend_error_log"
: > "$frontend_log"
: > "$frontend_error_log"

python_version="$($python_executable -c 'import sys; print(".".join(map(str, sys.version_info[:3])))')"
if [[ "$python_version" != 3.12.* ]]; then printf 'Warning: existing backend/venv uses Python %s. Python 3.12 is the validated classroom baseline; see docs/PYTHON_ENVIRONMENT_MIGRATION.md.\n' "$python_version" >&2; fi

trap cleanup_started ERR
nohup "$python_executable" -m uvicorn app.main:app --host 127.0.0.1 --port 8008 >"$backend_log" 2>"$backend_error_log" &
backend_pid=$!
if ! kill -0 "$backend_pid" 2>/dev/null; then printf '%s\n' 'FastAPI backend exited immediately. Inspect the backend logs.' >&2; exit 1; fi
wait_for_url 'http://127.0.0.1:8008/api/health' 'FastAPI backend'
pushd "$frontend_root" >/dev/null
nohup npm run dev -- --host 127.0.0.1 --port 5718 --strictPort >"$frontend_log" 2>"$frontend_error_log" &
frontend_pid=$!
popd >/dev/null
if ! kill -0 "$frontend_pid" 2>/dev/null; then printf '%s\n' 'Vite frontend exited immediately. Inspect the frontend logs.' >&2; exit 1; fi
wait_for_url 'http://127.0.0.1:5718' 'Vite frontend'
trap - ERR

printf 'backend_pid=%s\nfrontend_pid=%s\n' "$backend_pid" "$frontend_pid" > "$state_path"
printf 'Marine AI Lab is ready at http://127.0.0.1:5718\n'
printf 'Backend logs: %s\nBackend errors: %s\nFrontend logs: %s\nFrontend errors: %s\n' "$backend_log" "$backend_error_log" "$frontend_log" "$frontend_error_log"
if [[ "$no_browser" != true ]]; then open 'http://127.0.0.1:5718'; fi
if [[ "$follow_logs" == true ]]; then tail -n 50 -f "$backend_log"; fi
