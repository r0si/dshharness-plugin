$ErrorActionPreference = "Stop"

$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\desktop"
$pkgJsonPath = Join-Path $profileDir "package.json"
$pluginDst = Join-Path $profileDir "node_modules\dsh-antigravity-snow"

if (Test-Path $pkgJsonPath) {
    $json = Get-Content $pkgJsonPath -Raw | ConvertFrom-Json
    if ($json.dsh -and $json.dsh.profile -and $json.dsh.profile.bundles) {
        $json.dsh.profile.bundles = @($json.dsh.profile.bundles | Where-Object { $_ -ne "dsh-antigravity-snow" })
    }
    if ($json.dependencies -and ($json.dependencies.PSObject.Properties.Name -contains "dsh-antigravity-snow")) {
        $json.dependencies.PSObject.Properties.Remove("dsh-antigravity-snow")
    }
    $json | ConvertTo-Json -Depth 32 | Set-Content -Path $pkgJsonPath -Encoding UTF8
    Write-Host "Removed dsh-antigravity-snow from $pkgJsonPath"
}

if (Test-Path $pluginDst) {
    Remove-Item $pluginDst -Recurse -Force
    Write-Host "Deleted $pluginDst"
}

Write-Host "Done! Restart DeepSeek Harness to complete uninstallation."
