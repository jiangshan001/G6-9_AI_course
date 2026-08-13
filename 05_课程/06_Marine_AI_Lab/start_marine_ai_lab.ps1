[CmdletBinding()]
param(
    [switch]$NoBrowser,
    [switch]$FollowLogs
)

$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$backendRoot = Join-Path $projectRoot 'backend'
$frontendRoot = Join-Path $projectRoot 'frontend'
$pythonExecutable = Join-Path $backendRoot 'venv\Scripts\python.exe'
$nodeModules = Join-Path $frontendRoot 'node_modules'
$runtimeRoot = Join-Path $projectRoot 'tmp\launcher'
$backendLog = Join-Path $runtimeRoot 'backend.out.log'
$backendErrorLog = Join-Path $runtimeRoot 'backend.err.log'
$frontendLog = Join-Path $runtimeRoot 'frontend.out.log'
$frontendErrorLog = Join-Path $runtimeRoot 'frontend.err.log'
$statePath = Join-Path $runtimeRoot 'processes.json'
$backendPort = 8008
$frontendPort = 5718
$frontendPackageManager = $null
$frontendPackageArguments = @()

function Test-HttpUrl([string]$Uri) {
    try {
        $response = Invoke-WebRequest -Uri $Uri -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -ge 200 -and $response.StatusCode -lt 400
    } catch {
        return $false
    }
}

function Wait-ForUrl([string]$Uri, [string]$Name) {
    foreach ($attempt in 1..30) {
        if (Test-HttpUrl $Uri) { return }
        Start-Sleep -Seconds 1
    }
    throw "$Name did not respond at $Uri within 30 seconds."
}

function Stop-StartedProcess($Process) {
    if ($Process -and -not $Process.HasExited) {
        & taskkill.exe /PID $Process.Id /T /F | Out-Host
    }
}

function Assert-PortAvailable([int]$Port, [string]$ServiceName) {
    if (-not (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue)) { return }
    $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listener) { throw "$ServiceName cannot start because port $Port is already in use by process $($listener.OwningProcess). Stop the existing service or use its current URL." }
}

if (-not (Test-Path -LiteralPath $pythonExecutable)) { throw "Backend environment not found: $pythonExecutable. Run scripts/setup_backend_windows.ps1 first." }
if (-not (Test-Path -LiteralPath $nodeModules)) { throw "Frontend dependencies not found: $nodeModules. Run scripts/setup_frontend_windows.ps1 first." }
$npmCommand = Get-Command 'npm.cmd' -ErrorAction SilentlyContinue
$viteExecutable = Join-Path $nodeModules '.bin\vite.cmd'
if ($npmCommand) {
    $frontendPackageManager = $npmCommand.Source
    $frontendPackageArguments = @('run', 'dev', '--', '--host', '127.0.0.1', '--port', $frontendPort, '--strictPort')
} elseif (Test-Path -LiteralPath $viteExecutable) {
    $frontendPackageManager = $viteExecutable
    $frontendPackageArguments = @('--host', '127.0.0.1', '--port', $frontendPort, '--strictPort')
} else {
    throw 'Neither npm.cmd nor the local Vite executable was found. Install Node.js/npm and frontend dependencies first.'
}
if (Test-Path -LiteralPath $statePath) { throw "A launcher state file already exists: $statePath. Run stop_marine_ai_lab.ps1 or inspect the recorded logs first." }
Assert-PortAvailable $backendPort 'FastAPI backend'
Assert-PortAvailable $frontendPort 'Vite frontend'
New-Item -ItemType Directory -Force -Path $runtimeRoot | Out-Null
foreach ($logPath in ($backendLog, $backendErrorLog, $frontendLog, $frontendErrorLog)) { Set-Content -LiteralPath $logPath -Value '' -Encoding UTF8 }

$pythonVersion = & $pythonExecutable -c "import sys; print('.'.join(map(str, sys.version_info[:3])))"
if (-not $pythonVersion) { throw 'Could not read the Python version from backend/venv. Inspect the backend environment before starting.' }
if (-not ([string]$pythonVersion).StartsWith('3.12.')) { Write-Warning "This existing backend/venv uses Python $pythonVersion. Python 3.12 is the validated classroom baseline; see docs/PYTHON_ENVIRONMENT_MIGRATION.md." }

$backendProcess = $null
$frontendProcess = $null
try {
    $backendProcess = Start-Process -FilePath $pythonExecutable -ArgumentList @('-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', $backendPort) -WorkingDirectory $backendRoot -PassThru -RedirectStandardOutput $backendLog -RedirectStandardError $backendErrorLog
    if ($backendProcess.HasExited) { throw 'FastAPI backend exited immediately. Inspect the backend logs.' }
    Wait-ForUrl "http://127.0.0.1:$backendPort/api/health" 'FastAPI backend'
    $frontendProcess = Start-Process -FilePath $frontendPackageManager -ArgumentList $frontendPackageArguments -WorkingDirectory $frontendRoot -PassThru -RedirectStandardOutput $frontendLog -RedirectStandardError $frontendErrorLog
    if ($frontendProcess.HasExited) { throw 'Vite frontend exited immediately. Inspect the frontend logs.' }
    Wait-ForUrl "http://127.0.0.1:$frontendPort" 'Vite frontend'
} catch {
    Stop-StartedProcess $frontendProcess
    Stop-StartedProcess $backendProcess
    Write-Host "Backend logs: $backendLog`nBackend errors: $backendErrorLog`nFrontend logs: $frontendLog`nFrontend errors: $frontendErrorLog" -ForegroundColor Yellow
    throw
}

[pscustomobject]@{
    backend_pid = $backendProcess.Id
    backend_start_time = $backendProcess.StartTime.ToUniversalTime().ToFileTimeUtc().ToString()
    frontend_pid = $frontendProcess.Id
    frontend_start_time = $frontendProcess.StartTime.ToUniversalTime().ToFileTimeUtc().ToString()
} | ConvertTo-Json | Set-Content -LiteralPath $statePath -Encoding UTF8

Write-Host "Marine AI Lab is ready at http://127.0.0.1:$frontendPort" -ForegroundColor Cyan
Write-Host "Backend logs: $backendLog`nBackend errors: $backendErrorLog`nFrontend logs: $frontendLog`nFrontend errors: $frontendErrorLog"
if (-not $NoBrowser) { Start-Process "http://127.0.0.1:$frontendPort" }
if ($FollowLogs) { Get-Content -LiteralPath $backendLog -Tail 50 -Wait }
