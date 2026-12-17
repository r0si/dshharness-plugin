$ErrorActionPreference = "Stop"

$pkgName = "dsh-beautify"
# 旧包名：安装时一并清理，避免新旧两份插件同时生效
$legacyPkgNames = @("dsh-seasonal-themes", "dsh-antigravity-snow")
$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\desktop"
$pkgJsonPath = Join-Path $profileDir "package.json"
if (-not (Test-Path $pkgJsonPath)) {
    throw "Cannot find DeepSeek Harness desktop profile at $pkgJsonPath"
}

$pluginDst = Join-Path $profileDir ("node_modules\" + $pkgName)
New-Item -ItemType Directory -Force -Path $pluginDst | Out-Null

foreach ($f in @("package.json", "cordis.patch.yml", "index.js", "client.js", "update.json", "README.md")) {
    $src = Join-Path $PSScriptRoot $f
    if (Test-Path $src) {
        Copy-Item $src (Join-Path $pluginDst $f) -Force
    }
}
$assetsSrc = Join-Path $PSScriptRoot "assets"
if (Test-Path $assetsSrc) {
    $assetsDst = Join-Path $pluginDst "assets"
    New-Item -ItemType Directory -Force -Path $assetsDst | Out-Null
    Copy-Item (Join-Path $assetsSrc "*") $assetsDst -Recurse -Force
}

$json = Get-Content $pkgJsonPath -Raw | ConvertFrom-Json
$bundles = @($json.dsh.profile.bundles | Where-Object { $_ -ne $pkgName -and $legacyPkgNames -notcontains $_ })
$bundles += $pkgName
$json.dsh.profile.bundles = $bundles

if (-not $json.dependencies) {
    $json | Add-Member -NotePropertyName "dependencies" -NotePropertyValue ([pscustomobject]@{})
}
foreach ($legacy in $legacyPkgNames) {
    if ($json.dependencies.PSObject.Properties.Name -contains $legacy) {
        $json.dependencies.PSObject.Properties.Remove($legacy)
    }
}
$fileSpec = "file:" + ($pluginDst -replace "\\", "/")
$json.dependencies | Add-Member -NotePropertyName $pkgName -NotePropertyValue $fileSpec -Force

$outJson = ($json | ConvertTo-Json -Depth 32) + "`n"
[System.IO.File]::WriteAllText($pkgJsonPath, $outJson, [System.Text.UTF8Encoding]::new($false))

foreach ($legacy in $legacyPkgNames) {
    $legacyDst = Join-Path $profileDir ("node_modules\" + $legacy)
    if (Test-Path $legacyDst) {
        Remove-Item $legacyDst -Recurse -Force
        Write-Host "Removed legacy $legacy"
    }
}

Write-Host "Installed $pkgName into $profileDir"
Write-Host "Restart DeepSeek Harness to enable the plugin (Settings -> season effects, or Ctrl+Shift+S)."
