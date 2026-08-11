$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$frontendRoot = Join-Path $projectRoot 'frontend'

Push-Location $frontendRoot
try {
    npm install
} finally {
    Pop-Location
}
