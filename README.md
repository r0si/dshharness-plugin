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

Native Cordis client plugin (`dsh-antigravity-snow`) — no `app.asar` patching required:
- 60 FPS anti-aliased Canvas 2D snowfall across the window
- Dendritic ice-fern frost crystals on the chat composer corners
- Real-time smooth snowdrift accumulation along the top border of the chat composer
- Built-in Settings page (**Settings → `❄️ 冬季飘雪`**) to toggle snow/frost/drift and tune density & speed
- Quick toggle button (`❄ Hide snow`) + `Ctrl+Shift+S` hotkey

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
