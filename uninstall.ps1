$ErrorActionPreference = "Stop"

$settingsPaths = @(
    "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState\settings.json",
    "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminalPreview_8wekyb3d8bbwe\LocalState\settings.json",
    "$env:LOCALAPPDATA\Microsoft\Windows Terminal\settings.json"
) | Where-Object { Test-Path $_ }

foreach ($settingsPath in $settingsPaths) {
    $json = Get-Content $settingsPath -Raw | ConvertFrom-Json
    if ($json.profiles -and $json.profiles.defaults -and ($json.profiles.defaults.PSObject.Properties.Name -contains "experimental.pixelShaderPath")) {
        $json.profiles.defaults.PSObject.Properties.Remove("experimental.pixelShaderPath")
        $json | ConvertTo-Json -Depth 32 | Set-Content -Path $settingsPath -Encoding UTF8
        Write-Host "Removed pixelShaderPath from: $settingsPath"
    }
}

Write-Host "Done! Open a new Windows Terminal tab to restore default rendering."
