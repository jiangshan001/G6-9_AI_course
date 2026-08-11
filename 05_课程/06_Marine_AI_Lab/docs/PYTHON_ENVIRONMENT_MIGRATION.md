# Python Environment Migration

## Current development-machine finding

The inspected local environment is `backend/venv` running **Python 3.14.3**. Its installed ML stack includes `torch 2.13.0` and `ultralytics 8.4.117`.

The Windows Python launcher currently reports Python 3.14, Python 3.13, and Python 3.11. It does **not** report Python 3.12. For that reason, this V1.1 pass did not delete, recreate, or otherwise modify `backend/venv`.

## Target baseline

Marine AI Lab V1.1 recommends and validates **Python 3.12** as the classroom baseline. This gives teachers a stable, well-supported version target for the PyTorch and Ultralytics stack rather than relying on the current 3.14 development environment.

## Safe migration after Python 3.12 is installed

1. Obtain Python 3.12 through the school or developer-approved software channel. Do not install it silently as part of this project.
2. Verify it with `py -3.12 --version` on Windows or `python3.12 --version` on macOS.
3. Stop Marine AI Lab with the matching stop launcher if it is running.
4. Inspect the existing `backend/venv/pyvenv.cfg` and note any packages or local troubleshooting information you need.
5. Recreate the exact project virtual environment with:

   ```powershell
   ./scripts/setup_backend_windows.ps1 -Recreate
   ```

   or:

   ```bash
   ./scripts/setup_backend_macos.sh --recreate
   ```

6. The setup script verifies Python 3.12, removes only the inspected `backend/venv` directory when explicitly asked, and reinstalls `backend/requirements.txt`.
7. Run `backend/venv/Scripts/python -m pytest -q` on Windows (or `backend/venv/bin/python -m pytest -q` on macOS), then use the one-click launcher and `/dev/status` to verify the application.

## Compatibility considerations

- The pinned `ultralytics==8.4.117` dependency and the PyTorch wheel selected by its requirements must be installed inside the Python 3.12 environment; do not copy packages from the Python 3.14 environment.
- The app stores data, experiment metadata, metrics, and model weights outside `backend/venv`, so recreating the virtual environment does not remove real experiments. Keep the usual backups for any local course data.
- A compatible Python version alone does not create a dataset or trained model. Trash-ICRA19 preparation and the approved local YOLO26n weight remain separate teacher prerequisites.
- The start launchers warn when the current virtual environment is not Python 3.12 so the V1 app remains usable while migration is pending.
