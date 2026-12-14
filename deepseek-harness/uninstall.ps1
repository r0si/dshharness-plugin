$ErrorActionPreference = "Stop"

$pkgNames = @("dsh-beautify", "dsh-seasonal-themes", "dsh-antigravity-snow")
$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\desktop"
$pkgJsonPath = Join-Path $profileDir "package.json"

if (Test-Path $pkgJsonPath) {
    $json = Get-Content $pkgJsonPath -Raw | ConvertFrom-Json
    if ($json.dsh -and $json.dsh.profile -and $json.dsh.profile.bundles) {
        $json.dsh.profile.bundles = @($json.dsh.profile.bundles | Where-Object { $pkgNames -notcontains $_ })
    }
    if ($json.dependencies) {
        foreach ($name in $pkgNames) {
            if ($json.dependencies.PSObject.Properties.Name -contains $name) {
                $json.dependencies.PSObject.Properties.Remove($name)
            }
        }
    }
    $outJson = ($json | ConvertTo-Json -Depth 32) + "`n"
    [System.IO.File]::WriteAllText($pkgJsonPath, $outJson, [System.Text.UTF8Encoding]::new($false))
    Write-Host "Removed plugin entries from $pkgJsonPath"
}

foreach ($name in $pkgNames) {
    $pluginDst = Join-Path $profileDir ("node_modules\" + $name)
    if (Test-Path $pluginDst) {
        Remove-Item $pluginDst -Recurse -Force
        Write-Host "Deleted $pluginDst"
    }
}

Write-Host "Done! Restart DeepSeek Harness to complete uninstallation."
