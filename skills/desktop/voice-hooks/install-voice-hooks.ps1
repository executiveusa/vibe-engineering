<#
.SYNOPSIS
  Safely installs Vibe Engineering real-voice hooks into Claude Code (~/.claude/settings.json)
  and Gemini CLI (~/.gemini/settings.json) WITHOUT overwriting any existing hooks.
#>
$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$destDir = Join-Path $env:USERPROFILE '.vibe-voice'
if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }

Copy-Item (Join-Path $scriptDir 'vibe-voice.py') (Join-Path $destDir 'vibe-voice.py') -Force

$pythonExe = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $pythonExe) { $pythonExe = 'python' }
$runner = (Join-Path $destDir 'vibe-voice.py') -replace '\\', '/'
$pyFwd = $pythonExe -replace '\\', '/'

# Use Python to merge JSON cleanly & idempotently with timestamped backups
$mergeScript = @'
import json, pathlib, shutil, sys, datetime

py_exe, runner = sys.argv[1], sys.argv[2]
ts = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')

def ensure_hook(settings_path: pathlib.Path, events: list[tuple[str, str]]):
    if not settings_path.exists():
        print(f"SKIP (not found): {settings_path}")
        return
    backup = settings_path.with_suffix(f".json.bak.{ts}")
    shutil.copy2(settings_path, backup)
    data = json.loads(settings_path.read_text(encoding='utf-8'))
    hooks = data.setdefault('hooks', {})
    added = []
    for event_name, hook_arg in events:
        cmd = f'"{py_exe}" "{runner}" --hook {hook_arg}'
        entries = hooks.setdefault(event_name, [])
        already = any(
            isinstance(e, dict) and any(
                isinstance(h, dict) and 'vibe-voice.py' in str(h.get('command', ''))
                for h in e.get('hooks', [])
            )
            for e in entries
        )
        if not already:
            entries.append({
                "hooks": [
                    {
                        "type": "command",
                        "command": cmd,
                        "timeout": 15
                    }
                ]
            })
            added.append(event_name)
    settings_path.write_text(json.dumps(data, indent=2) + "\n", encoding='utf-8')
    print(f"UPDATED: {settings_path} (backup={backup.name}, added={added or 'already present'})")

home = pathlib.Path.home()
ensure_hook(home / '.claude' / 'settings.json', [
    ('Stop', 'Stop'),
    ('SubagentStop', 'SubagentStop'),
    ('Notification', 'Notification'),
])
ensure_hook(home / '.gemini' / 'settings.json', [
    ('AfterAgent', 'AfterAgent'),
])
'@

$mergeScript | & $pythonExe - $pyFwd $runner
Write-Host 'Voice Mode was not enabled. Review current status and obtain owner approval before enabling.'
& $pythonExe (Join-Path $destDir 'vibe-voice.py') --status
