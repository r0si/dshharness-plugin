$ErrorActionPreference = "Stop"

$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\desktop"
$pkgJsonPath = Join-Path $profileDir "package.json"
if (-not (Test-Path $pkgJsonPath)) {
    throw "Cannot find DeepSeek Harness desktop profile at $pkgJsonPath"
}

$pluginDst = Join-Path $profileDir "node_modules\dsh-antigravity-snow"
New-Item -ItemType Directory -Force -Path $pluginDst | Out-Null

foreach ($f in @("package.json", "cordis.patch.yml", "index.js", "client.js", "README.md")) {
    $src = Join-Path $PSScriptRoot $f
    if (Test-Path $src) {
        Copy-Item $src (Join-Path $pluginDst $f) -Force
    }
}

$json = Get-Content $pkgJsonPath -Raw | ConvertFrom-Json
$bundles = @($json.dsh.profile.bundles)
if ($bundles -notcontains "dsh-antigravity-snow") {
    $bundles += "dsh-antigravity-snow"
    $json.dsh.profile.bundles = $bundles
}
if (-not $json.dependencies) {
    $json | Add-Member -NotePropertyName "dependencies" -NotePropertyValue ([pscustomobject]@{})
}
$fileSpec = "file:" + ($pluginDst -replace "\\", "/")
$json.dependencies | Add-Member -NotePropertyName "dsh-antigravity-snow" -NotePropertyValue $fileSpec -Force

$json | ConvertTo-Json -Depth 32 | Set-Content -Path $pkgJsonPath -Encoding UTF8
Write-Host "Installed dsh-antigravity-snow into $profileDir"
Write-Host "Restart DeepSeek Harness to enable the plugin (Settings -> ❄️ 冬季飘雪, or Ctrl+Shift+S)."
