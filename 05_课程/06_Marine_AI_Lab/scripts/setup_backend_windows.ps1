param([switch]$Recreate)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$backendRoot = Join-Path $projectRoot 'backend'
$venvRoot = Join-Path $backendRoot 'venv'

if (Get-Command py -ErrorAction SilentlyContinue) {
    $installedPythons = & py -0p 2>$null
    if ($installedPythons -notmatch '(?m)^\s*-V:3\.12') {
        throw 'Python 3.12 was not found. Install it through the approved school/developer channel, then run this script again. The existing backend/venv was not changed.'
    }
    $pythonCommand = 'py'
    $pythonPrefix = @('-3.12')
} elseif (Get-Command python3.12 -ErrorAction SilentlyContinue) {
    $pythonCommand = 'python3.12'
    $pythonPrefix = @()
} else {
    throw 'Python 3.12 was not found. Install it through the approved school/developer channel, then run this script again. The existing backend/venv was not changed.'
}

function Invoke-Python312 {
    param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Arguments)
    & $pythonCommand @pythonPrefix @Arguments
}

$version = Invoke-Python312 -c "import sys; print('.'.join(map(str, sys.version_info[:3])))"
if ($LASTEXITCODE -ne 0 -or -not $version -or -not ([string]$version).StartsWith('3.12.')) {
    throw "The selected interpreter is not Python 3.12 (reported: $version). backend/venv was not changed."
}

if (Test-Path -LiteralPath $venvRoot) {
    $configPath = Join-Path $venvRoot 'pyvenv.cfg'
    $existingConfig = if (Test-Path -LiteralPath $configPath) { Get-Content -Raw -LiteralPath $configPath } else { 'pyvenv.cfg is missing' }
    Write-Output "Existing backend/venv inspected:`n$existingConfig"
    $venvPython = Join-Path $venvRoot 'Scripts\python.exe'
    $existingVersion = if (Test-Path -LiteralPath $venvPython) { & $venvPython -c "import sys; print('.'.join(map(str, sys.version_info[:3])))" } else { '' }
    if (-not $existingVersion -or -not ([string]$existingVersion).StartsWith('3.12.')) {
        if (-not $Recreate) {
            throw "backend/venv uses Python $existingVersion. Review docs/PYTHON_ENVIRONMENT_MIGRATION.md, then rerun with -Recreate to replace this exact environment."
        }
        $resolvedVenv = (Resolve-Path -LiteralPath $venvRoot).Path
        $resolvedBackend = (Resolve-Path -LiteralPath $backendRoot).Path
        if ((Split-Path -Parent $resolvedVenv) -ne $resolvedBackend -or (Split-Path -Leaf $resolvedVenv) -ne 'venv') {
            throw 'Refusing to remove a path other than backend/venv.'
        }
        Remove-Item -LiteralPath $resolvedVenv -Recurse -Force
    }
}

if (-not (Test-Path -LiteralPath $venvRoot)) {
    Invoke-Python312 -m venv $venvRoot
}

$pythonExecutable = Join-Path $venvRoot 'Scripts\python.exe'
& $pythonExecutable -m pip install --upgrade pip
& $pythonExecutable -m pip install -r (Join-Path $backendRoot 'requirements.txt')
Write-Output "Backend environment ready with Python ${version}: $venvRoot"
