# wt-antigravity-snow

Antigravity-style winter **snowfall, frost crystals, and snowdrift accumulation** effects — organized into two directories:

为 **Windows Terminal** 和 **DeepSeek Harness** 打造的 Antigravity 风格冬季飘雪、冰霜晶体与积雪堆积特效，按目录区分：

```text
.
├── windows-terminal/   # Windows Terminal GPU HLSL 60 FPS 着色器
└── deepseek-harness/   # DeepSeek Harness 原生 Cordis 插件（Canvas 2D + 设置面板）
```

---

## 1. Windows Terminal (`windows-terminal/`)

60 FPS GPU HLSL pixel shader (`experimental.pixelShaderPath`) — zero character-grid overhead:
- 3-layer parallax anti-aliased snowfall
- Soft crystalline corner frost
- Smooth bottom snowdrift accumulation
- Auto dark/light theme adaptation

```powershell
git clone https://github.com/r0si/wt-antigravity-snow.git
cd wt-antigravity-snow\windows-terminal
.\install.ps1
```

卸载：`.\uninstall.ps1`

---

## 2. DeepSeek Harness Plugin (`deepseek-harness/`)

Native Cordis client plugin (`dsh-antigravity-snow`) — no `app.asar` patching required, **automatically switches by season & holiday** (and supports manual override in Settings):
- ✨ **自动匹配 (`auto`, 默认)** — Automatically selects Lunar New Year (腊月廿三–正月十五), Christmas (12/18–12/26), Halloween (10/24–11/2), or the current season (Spring / Summer / Autumn / Winter)
- ❄️ **冬季飘雪 (`winter`)** — Antigravity-style snowfall, corner ice-fern frost & top snowdrift
- 🎄 **圣诞节 (`christmas`)** — Snowfall + golden sparkles, evergreen pine & holly berries, twinkling fairy lights
- 🎃 **万圣节 (`halloween`)** — Spooky amber/violet dust, fluttering silhouette bats & corner spiderwebs
- 🌸 **春日樱花 (`sakura`)** — Rotating tumbling cherry blossom petals & corner sakura twigs
- 🌟 **夏夜萤火 (`summer`)** — Drifting bioluminescent summer fireflies & soft green-gold glow
- 🍁 **秋日落叶 (`autumn`)** — Golden/crimson falling autumn leaves & warm corner leaf glow
- 🏮 **新春佳节 (`lunar`)** — Rising golden embers, crimson-gold glow & hanging mini lanterns
- Built-in Settings page (**Settings → `✨ 季节特效`**) to switch themes, toggle layers, and tune density & speed
- Quick toggle button (left-click toggle, right-click cycle theme) + `Ctrl+Shift+S` hotkey

```powershell
git clone https://github.com/r0si/wt-antigravity-snow.git
cd wt-antigravity-snow\deepseek-harness
.\install.ps1
```

Restart DeepSeek Harness after running `install.ps1`.  
卸载：`.\uninstall.ps1`

---

## License

MIT
