$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$statePath = Join-Path $projectRoot 'tmp\launcher\processes.json'

if (-not (Test-Path -LiteralPath $statePath)) {
    Write-Output 'No Marine AI Lab launcher state file was found.'
    exit 0
}

$state = Get-Content -Raw -LiteralPath $statePath | ConvertFrom-Json
function Stop-RecordedProcess([string]$Label, [int]$Id, [string]$ExpectedStartTime) {
    $process = Get-Process -Id $Id -ErrorAction SilentlyContinue
    if (-not $process) { Write-Output "$Label process $Id is already stopped."; return }
    $actualStartTime = $process.StartTime.ToUniversalTime().ToFileTimeUtc().ToString()
    if ($actualStartTime -ne $ExpectedStartTime) { Write-Warning "Skipping $Label process $Id because its start time no longer matches the launcher record."; return }
    & taskkill.exe /PID $Id /T /F | Out-Host
}

Stop-RecordedProcess 'Frontend' ([int]$state.frontend_pid) ([string]$state.frontend_start_time)
Stop-RecordedProcess 'Backend' ([int]$state.backend_pid) ([string]$state.backend_start_time)
Remove-Item -LiteralPath $statePath -Force
Write-Output 'Marine AI Lab launcher processes stopped. Logs remain in tmp/launcher.'
