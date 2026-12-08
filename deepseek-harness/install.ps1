$ErrorActionPreference = "Stop"

$pkgName = "dsh-seasonal-themes"
$legacyPkgName = "dsh-antigravity-snow"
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

$json = Get-Content $pkgJsonPath -Raw | ConvertFrom-Json
$bundles = @($json.dsh.profile.bundles | Where-Object { $_ -ne $legacyPkgName })
if ($bundles -notcontains $pkgName) {
    $bundles += $pkgName
}
$json.dsh.profile.bundles = $bundles

if (-not $json.dependencies) {
    $json | Add-Member -NotePropertyName "dependencies" -NotePropertyValue ([pscustomobject]@{})
}
if ($json.dependencies.PSObject.Properties.Name -contains $legacyPkgName) {
    $json.dependencies.PSObject.Properties.Remove($legacyPkgName)
}
$fileSpec = "file:" + ($pluginDst -replace "\\", "/")
$json.dependencies | Add-Member -NotePropertyName $pkgName -NotePropertyValue $fileSpec -Force

$outJson = ($json | ConvertTo-Json -Depth 32) + "`n"
[System.IO.File]::WriteAllText($pkgJsonPath, $outJson, [System.Text.UTF8Encoding]::new($false))

$legacyDst = Join-Path $profileDir ("node_modules\" + $legacyPkgName)
if (Test-Path $legacyDst) {
    Remove-Item $legacyDst -Recurse -Force
}

Write-Host "Installed $pkgName into $profileDir"
Write-Host "Restart DeepSeek Harness to enable the plugin (Settings -> ✨ 季节特效, or Ctrl+Shift+S)."
