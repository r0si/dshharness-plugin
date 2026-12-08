# dsh-seasonal-themes (`dshharness-plugin`)

An independent native **DeepSeek Harness** (`dshharness`) Cordis client plugin that adds 60 FPS seasonal & holiday ambient themes (Canvas 2D + UI accent theming + startup greetings + built-in Settings panel), with zero `app.asar` patching required.

**DeepSeek Harness (dshharness)** 独立原生 Cordis 季节与节日主题插件：无需修改 `app.asar`，内置农历/公历自动切换、13 套四季/节日/氛围主题、界面主题着色、启动欢迎层、鼠标交互、低功耗与自适应画质、在线检查更新及可视化设置面板。

## Features / 功能亮点

- ✨ **自动匹配 (`auto`, 默认)** — 自动识别农历春节（腊月廿三–正月十五）、中秋（八月十三–十六）、七夕（七月初六–初八）、情人节（2/12–2/14）、元旦跨年（12/30–1/2）、圣诞节（12/18–12/26）、万圣节（10/24–11/2）、梅雨（6/12–7/12）及春夏秋冬四季
- ❄️ **冬季飘雪 (`winter`)** — 视差飘雪、六角枝晶、四角冰霜与输入框顶边积雪
- 🎄 **圣诞节 (`christmas`)** — 飘雪彩光、松枝浆果与闪烁彩灯
- 🎆 **元旦跨年 (`newyear`)** — 香槟金彩纸、星芒闪烁与跨年流光边线
- 💖 **情人节 (`valentine`)** — 缓缓升腾的爱心、柔粉光晕与角落心形装饰
- 🌕 **中秋佳节 (`midautumn`)** — 皎月清辉、桂金微尘与宫灯角饰
- 🎃 **万圣节 (`halloween`)** — 幽紫暖橙星火、振翅蝙蝠与角落蛛网
- 🌸 **春日樱花 (`sakura`)** — 旋转飘落樱花花瓣与柔粉樱枝
- 🌟 **夏夜萤火 (`summer`)** — 脉动萤火虫与青金微光
- 🍁 **秋日落叶 (`autumn`)** — 金红枫叶飘落与暖秋光晕
- 🏮 **新春佳节 (`lunar`)** — 上升流金星火、底部暖红光晕与迷你宫灯
- 🌉 **七夕星河 (`qixi`)** — 斜贯天河光带、密集星野、鹊桥拱光与双星相望
- 🌠 **极光之夜 (`aurora`)** — 多层柔光极光幕、竖向光丝、碎冰星尘与流星
- 🌧️ **梅雨听雨 (`plumrain`)** — 斜斜细雨、顶边挂珠与水面涟漪
- 🎨 **全界面主题化** — 选区/光标/滚动条/滑块跟随主题色、推理强度选择器主题光晕
- 🖱️ **鼠标交互** — 柔光跟随与点击迸散光环（不拦截任何点击）
- 🎚️ **推理等级滑杆** — 自动把「推理/思考强度」分段按钮换成可拖动滑杆，冷暖渐变、流光、拖动光晕与切换粒子
- 🌌 **背景氛围** — 主题光雾与暗角、漂浮光斑、月光月海、横向云雾、斜射光束、烟花与远雷（可独立开关）
- 🌨️ **突发特效（雪崩等）** — 冬季/圣诞的雪崩雪墙、梅雨飑线、樱花/秋叶/情人节风暴、新春火星升腾；`Ctrl+Shift+A` 或双击右下角按钮手动触发
- ⚡ **性能** — 精灵图缓存（每帧径向渐变 54 → 0、路径绘制改为位图合成）、角饰背景缓存、静态星空层、自适应画质（掉帧自动降粒子）、页面隐藏暂停、低功耗 30 FPS、单帧异常保护、尊重系统「减少动态效果」
- 内置设置页面（**Settings → `✨ 季节特效`**）与右下角快捷开关按钮（左键开关、右键轮换主题、快捷键 `Ctrl+Shift+S`）

## Install / 安装使用

```powershell
git clone https://github.com/r0si/dshharness-plugin.git
cd dshharness-plugin\deepseek-harness
.\install.ps1
```

运行 `install.ps1` 后重启 DeepSeek Harness 即可生效（旧版 `dsh-antigravity-snow` 会自动清理并保留原有设置）。  
卸载：`.\uninstall.ps1`

## Develop / 开发

```bash
node test/smoke.mjs          # 无浏览器冒烟测试：加载插件、渲染所有主题、验证清理
pwsh -File test/render.ps1   # 用 headless Edge 渲染各主题预览到 test/out/*.png
```

`test/preview.html` 支持 `?theme=<id>`、`&panel=1`（设置面板）、`&density=<n>`、`&perf=1`、`&count=1`（画布调用计数）、`&src=<path>`（渲染其它构建）与 `&debug=1`。

## License

MIT
