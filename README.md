# dshharness-plugin

Native **DeepSeek Harness** (`dshharness`) Cordis client plugin that adds 60 FPS seasonal & holiday ambient effects (Canvas 2D + built-in Settings panel), with zero `app.asar` patching required.

**DeepSeek Harness (dshharness)** 原生 Cordis 客户端插件：无需修改 `app.asar`，内置农历/公历自动季节与节日切换及可视化设置面板。

## Features / 功能亮点

- ✨ **自动匹配 (`auto`, 默认)** — 自动识别农历春节（腊月廿三–正月十五）、圣诞节（12/18–12/26）、万圣节（10/24–11/2）及春夏秋冬四季
- ❄️ **冬季飘雪 (`winter`)** — 60 FPS 视差飘雪、四角冰霜枝晶与输入框顶边积雪
- 🎄 **圣诞节 (`christmas`)** — 飘雪彩光、松枝浆果与闪烁彩灯
- 🎃 **万圣节 (`halloween`)** — 幽紫暖橙星火、振翅蝙蝠与角落蛛网
- 🌸 **春日樱花 (`sakura`)** — 旋转飘落樱花花瓣与柔粉樱枝
- 🌟 **夏夜萤火 (`summer`)** — 脉动萤火虫与青金微光
- 🍁 **秋日落叶 (`autumn`)** — 金红枫叶飘落与暖秋光晕
- 🏮 **新春佳节 (`lunar`)** — 上升流金星火、赤金光晕与迷你宫灯
- 内置设置页面（**Settings → `✨ 季节特效`**）：随时切换主题、开关各图层、调节密度与速度
- 快捷开关按钮（左键开关、右键轮换主题）

## Install / 安装使用

```powershell
git clone https://github.com/r0si/dshharness-plugin.git
cd dshharness-plugin\deepseek-harness
.\install.ps1
```

运行 `install.ps1` 后重启 DeepSeek Harness 即可生效。  
卸载：`.\uninstall.ps1`

## License

MIT
