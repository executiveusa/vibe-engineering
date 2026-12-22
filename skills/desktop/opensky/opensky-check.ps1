param(
  [switch]$Launch
)

$ErrorActionPreference = 'SilentlyContinue'

$exe = (Join-Path $env:USERPROFILE "Documents\Opensky\v0.6.3-curl\Opensky.exe")
$procs = Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -eq $exe -or $_.Name -eq 'Opensky.exe' }

if ($Launch -and (-not $procs) -and (Test-Path $exe)) {
  Start-Process -FilePath $exe -WorkingDirectory (Split-Path $exe -Parent)
  Start-Sleep -Seconds 2
  $procs = Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -eq $exe -or $_.Name -eq 'Opensky.exe' }
}

$ollamaOk = $false
$hasQwenVl = $false
$ollamaModels = @()
try {
  $tags = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 3
  $ollamaOk = $true
  $ollamaModels = @($tags.models | ForEach-Object { $_.name })
  $hasQwenVl = $ollamaModels -contains 'qwen3-vl:2b-instruct'
} catch {}

$codexCmd = Get-Command codex -ErrorAction SilentlyContinue
$codexAuth = Test-Path "$env:USERPROFILE\.codex\auth.json"

[PSCustomObject]@{
  BinaryExists      = (Test-Path $exe)
  Running           = [bool]$procs
  ProcessCount      = @($procs).Count
  OllamaReachable   = $ollamaOk
  Qwen3VlInstalled  = $hasQwenVl
  OllamaModels      = ($ollamaModels -join ', ')
  CodexInstalled    = [bool]$codexCmd
  CodexSignedIn     = $codexAuth
} | Format-List
