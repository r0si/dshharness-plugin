# Renders test/preview.html for every theme into test/out/<theme>.png
# using headless Edge. Each run gets its own profile dir so parallel/leftover
# browser processes can't lock the cache.
param(
    [string[]]$Themes = @('auto', 'winter', 'christmas', 'halloween', 'sakura', 'summer', 'autumn', 'lunar', 'newyear', 'valentine', 'midautumn', 'qixi', 'aurora', 'plumrain', 'carnival', 'easter', 'stpatricks', 'independence', 'oktoberfest', 'thanksgiving', 'superbowl', 'aprilfools', 'mothersday', 'fathersday', 'graduation', 'dayofdead', 'lanternfest', 'qingming', 'dragonboat', 'ghostfest', 'chongyang', 'dongzhi'),
    [int]$Budget = 4200,
    [int]$Width = 1246,
    [int]$Height = 720
)
$ErrorActionPreference = 'Stop'

$edge = @(
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found' }

$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $PSScriptRoot 'out'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$html = ((Resolve-Path (Join-Path $PSScriptRoot 'preview.html')).Path -replace '\\', '/')

$i = 0
foreach ($t in $Themes) {
    $png = Join-Path $out "$t.png"
    Remove-Item $png -ErrorAction SilentlyContinue
    $profile = Join-Path $out "profile-$i"
    $args = @(
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
        '--no-default-browser-check', '--disable-crash-reporter',
        "--user-data-dir=$profile",
        "--window-size=$Width,$Height",
        "--virtual-time-budget=$Budget",
        "--screenshot=$png",
        "file:///$html`?theme=$t"
    )
    $p = Start-Process -FilePath $edge -ArgumentList $args -PassThru -Wait -WindowStyle Hidden
    if (Test-Path $png) { Write-Host ("{0,-12} {1,8} bytes" -f $t, (Get-Item $png).Length) }
    else { Write-Host ("{0,-12} FAILED (exit {1})" -f $t, $p.ExitCode) }
    Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
    $i++
}
