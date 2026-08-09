@echo off
setlocal EnableExtensions
pushd "%~dp0"

set "ENV_NAME=turtle_ai_course"
set "PYPI_INDEX=https://pypi.org/simple"

echo [1/4] Checking conda...
where conda >nul 2>nul
if errorlevel 1 (
  echo Conda was not found.
  echo Install Miniconda for Windows first, then open Anaconda Prompt again.
  echo Official guide: https://docs.conda.io/projects/conda/en/stable/user-guide/install/windows.html
  popd
  exit /b 1
)

echo [2/4] Creating or updating the %ENV_NAME% environment...
call conda env update --name "%ENV_NAME%" --file "environment.yml" --prune
if errorlevel 1 (
  echo Conda could not finish the environment. Try the mirror instructions in README.md.
  popd
  exit /b 1
)

echo [3/4] Installing the pinned Python packages...
call conda run --no-capture-output --name "%ENV_NAME%" python -m pip install --requirement "requirements.txt" --index-url "%PYPI_INDEX%"
if errorlevel 1 (
  echo PyPI installation failed. Try this command with the Tsinghua mirror:
  echo conda run --name %ENV_NAME% python -m pip install -r requirements.txt -i https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple
  popd
  exit /b 1
)

echo [4/4] Verifying the environment...
call conda run --no-capture-output --name "%ENV_NAME%" python verify_environment.py
if errorlevel 1 (
  echo Verification failed. Read the error above and the troubleshooting table in README.md.
  popd
  exit /b 1
)

echo.
echo Installation completed. Start JupyterLab with:
echo conda activate %ENV_NAME%
echo jupyter lab
popd
endlocal
