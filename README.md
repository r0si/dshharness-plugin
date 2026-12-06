# wt-antigravity-snow

Antigravity-style **60 FPS GPU snowfall, corner frost, and bottom snowdrift** HLSL pixel shader for **Windows Terminal**.

为 **Windows Terminal** 打造的 Antigravity 风格冬季特效着色器（纯 GPU 60 FPS 渲染，零字符网格开销，不卡顿）：

- **三层景深柔和飘雪**：抗锯齿柔光圆点雪花 + 微风起伏（3-layer parallax anti-aliased snowfall）
- **角落与底边淡冰霜**：左下/右下角细腻冰晶霜纹与柔光冰釉（soft crystalline corner frost）
- **底部平滑积雪堆积**：随时间在前 45 秒内自然堆积出柔和的曲线雪丘（smooth bottom snowdrift accumulation）
- **深浅主题自适应**：自动检测背景明暗，深色/浅色终端都能清晰自然显示（auto dark/light theme adaptation）

## Quick Install / 一键安装

Clone this repository and run `install.ps1` in PowerShell:

```powershell
git clone https://github.com/r0si/wt-antigravity-snow.git
cd wt-antigravity-snow
.\install.ps1
```

Then open a new Windows Terminal tab to see the effect.

## Manual Install / 手动安装

1. Download [`antigravity-snow.hlsl`](./antigravity-snow.hlsl) to any local folder (e.g. `C:\Users\<YourName>\.wt-shaders\antigravity-snow.hlsl`).
2. Open Windows Terminal **Settings** (`Ctrl+,`) → **Open JSON file**.
3. Add `"experimental.pixelShaderPath"` under `profiles.defaults` (or a specific profile):

```json
{
    "profiles": {
        "defaults": {
            "experimental.pixelShaderPath": "C:\\Users\\<YourName>\\.wt-shaders\\antigravity-snow.hlsl"
        }
    }
}
```

## Uninstall / 卸载

Run `.\uninstall.ps1`, or remove `"experimental.pixelShaderPath"` from Windows Terminal `settings.json`.

## License

MIT
