# Installs pinned Bob 2.0 for Hermes on Windows. Downloads four files, checks each SHA-256, then adds the MCP server.
# Does not run Bob's own installer, needs no administrator rights, and changes no PATH.
#   powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$commit = '26cd2390740abda49969008b268e73452331f9e6'   # tag v2.0
$raw = "https://raw.githubusercontent.com/Bndrwe/bob/$commit"
$bobDir = Join-Path $env:LOCALAPPDATA 'bob'
$hermesHome = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }
$skillDir = Join-Path (Join-Path $hermesHome 'skills') 'bob'
New-Item -ItemType Directory -Force -Path $bobDir, $skillDir, (Join-Path $bobDir 'work') | Out-Null

function Get-Pinned($url, $file, $sha) {
    $tmp = "$file.download"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $tmp
    if ((Get-FileHash -Algorithm SHA256 $tmp).Hash -ne $sha) { Remove-Item $tmp; throw "Checksum mismatch: $url" }
    Move-Item -Force $tmp $file
    Write-Host "verified $file"
}

$exe = Join-Path $bobDir 'bob.exe'
$mcp = Join-Path $bobDir 'bob-mcp.py'
Get-Pinned 'https://github.com/Bndrwe/bob/releases/download/v2.0/bob-windows-x86_64.exe' $exe '758e32d360d9de291f5c39ba13a4cf2b9be6e1127efbc1bb3d647905fb4a1121'
Get-Pinned "$raw/tools/mcp/bob-mcp.py" $mcp '19fa2519c57b4e0abbf8f0cedc0f5ebb0622e86fe629ff9e872cccdb9095aaa0'
Get-Pinned "$raw/skills/bob/SKILL.md" (Join-Path $skillDir 'SKILL.md') 'bf95233284ae90a4f7c114710864b37c4258f0cf1353742769fa586dfe65a37e'
Get-Pinned "$raw/skills/bob/scenes.md" (Join-Path $skillDir 'scenes.md') 'dc13fde1e26148891a67139882091303a7b09cd3bed116168ae3601eb1e978e1'

if ($env:OS -ne 'Windows_NT') { Write-Host 'Not Windows: files verified, nothing run.'; return }

& $exe version
if ($LASTEXITCODE -ne 0) { throw 'bob.exe did not run. Processors without AVX2 are not covered by this pin.' }

# The MCP server needs Python 3.
$py = $null
foreach ($c in @(@('py', '-3'), @('python'))) {
    if (Get-Command $c[0] -ErrorAction SilentlyContinue) {
        $a = @($c | Select-Object -Skip 1) + @('-c', 'print(1)')
        try { if ((& $c[0] @a 2>$null) -eq '1') { $py = $c; break } } catch { }
    }
}
if (-not $py) { throw 'Python 3 is missing. Install it (winget install Python.Python.3.12), open a new window, run this again.' }
if (-not (Get-Command hermes -ErrorAction SilentlyContinue)) { throw 'Bob is downloaded, but the hermes command was not found. Open Hermes setup, then run this again.' }

# --args must come last.
$serverArgs = @($py | Select-Object -Skip 1) + @($mcp)
hermes mcp add bob --env "BOB=$exe" "BOB_MCP_DIR=$(Join-Path $bobDir 'work')" --command $py[0] --args @serverArgs
hermes mcp test bob
