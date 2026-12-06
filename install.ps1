$ErrorActionPreference = "Stop"

$shaderSrc = Join-Path $PSScriptRoot "antigravity-snow.hlsl"
if (-not (Test-Path $shaderSrc)) {
    throw "Cannot find antigravity-snow.hlsl next to install.ps1"
}

$shaderDir = Join-Path $env:USERPROFILE ".wt-shaders"
New-Item -ItemType Directory -Force -Path $shaderDir | Out-Null
$shaderDst = Join-Path $shaderDir "antigravity-snow.hlsl"
Copy-Item $shaderSrc $shaderDst -Force

$settingsPaths = @(
    "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState\settings.json",
    "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminalPreview_8wekyb3d8bbwe\LocalState\settings.json",
    "$env:LOCALAPPDATA\Microsoft\Windows Terminal\settings.json"
) | Where-Object { Test-Path $_ }

if ($settingsPaths.Count -eq 0) {
    Write-Host "Shader copied to: $shaderDst"
    Write-Warning "Could not locate Windows Terminal settings.json automatically. Please set experimental.pixelShaderPath manually."
    exit 0
}

foreach ($settingsPath in $settingsPaths) {
    $json = Get-Content $settingsPath -Raw | ConvertFrom-Json
    if (-not $json.profiles) {
        $json | Add-Member -NotePropertyName "profiles" -NotePropertyValue ([pscustomobject]@{})
    }
    if (-not $json.profiles.defaults) {
        $json.profiles | Add-Member -NotePropertyName "defaults" -NotePropertyValue ([pscustomobject]@{})
    }
    $json.profiles.defaults | Add-Member -NotePropertyName "experimental.pixelShaderPath" -NotePropertyValue $shaderDst -Force
    $json | ConvertTo-Json -Depth 32 | Set-Content -Path $settingsPath -Encoding UTF8
    Write-Host "Updated: $settingsPath"
}

Write-Host "Done! Open a new Windows Terminal tab to enjoy the snow effect."
