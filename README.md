# dsh-beautify (`dshharness-plugin`)

An independent native **DeepSeek Harness** (`dshharness`) Cordis plugin that combines **native full-UI theming (`ctx.theme.overrideTokens` + `--dsw-alias-*`)**, **31 seasonal & holiday ambient themes with scenic silhouette backdrops**, **custom wallpapers**, **frosted glassmorphism**, **Claude/Codex-style thinking-level slider**, **quick Start/Continue composer actions**, **aurora startup reveal**, and **daily auto-update notifications** — with zero `app.asar` patching required.

**DeepSeek Harness (dshharness)** 独立原生 Cordis 主题与氛围插件：无需修改 `app.asar`，集成了 **官方 `--dsw-alias-*` 全界面深浅双色换肤**、**31 套季节/节日专属意境剪影画卷与 60 FPS 动态粒子**、**自定义壁纸（URL / 本地图片）**、**毛玻璃与排版细调**、**极简思考等级滑杆**、**输入框旁「开始 / 继续」快捷推进按钮**、**极光幕布启动揭幕** 与 **每日自动检查更新**。

---

## Features / 功能亮点

### 1. Native Full-UI Theming & Glassmorphism / 原生全界面换肤与毛玻璃
- 🎨 **接入官方 `ctx.theme.overrideTokens` + `--dsw-alias-*` 自动发现**：覆盖背景、侧边栏、卡片、输入框、品牌强调色、边框与滚动条，同时精细适配 Markdown 代码块、行内代码、引用块、链接与表格，自动识别 DSH 官方 `body[data-ds-dark-theme]` 深浅色模式。
- 🧊 **毛玻璃与强调色细调**：支持调节 **毛玻璃模糊度（`0–24px`）**、**面板不透明度（`55%–100%`）** 与 **自定义强调色覆盖**。
- 🖼️ **自定义背景壁纸**：支持粘贴 `https://` 图床链接或直接选择本地图片（自动压缩保存），搭配 **壁纸暗化遮罩（`0–85%`）** 与 **壁纸模糊度（`0–20px`）**，自然铺在毛玻璃界面与粒子下方。
- 🔤 **字体与阅读排版**：支持自定义界面正文字体、代码等宽字体（JetBrains Mono / Fira Code / Cascadia Code / Consolas）与基础字号。

### 2. 31 Seasonal & Holiday Themes + Scenic Backdrops / 31 套主题与专属意境剪影画卷
每张主题卡片自带 **4 格真实色板预览条**，并配有离屏缓存的专属远景剪影（零额外 CPU 损耗）：

| 分组 | 主题 | 动态粒子与远景意境画卷 |
| --- | --- | --- |
| 智能 | ✨ **自动匹配 (`auto`, 默认)** | 自动识别春节、元宵、清明、端午、七夕、中元、中秋、重阳、冬至等东亚传统节日，以及情人节、跨年、圣诞、复活节、狂欢节、愚人节、圣帕特里克、母亲节、父亲节、毕业季、独立日、啤酒节、万圣、亡灵节、感恩节、超级碗、梅雨及四季 |
| 四季 | 🌸 **春日樱花 (`sakura`)** | 旋转樱花瓣 + 远山薄雾与右上樱枝剪影 + 斜射晨光 |
| 四季 | 🌟 **夏夜萤火 (`summer`)** | 脉动萤火虫 + 远丘静湖与芦苇剪影 + 月光 |
| 四季 | 🍁 **秋日落叶 (`autumn`)** | 五裂金红枫叶 + 层林秋山与暖阳低照 |
| 四季 | ❄️ **冬季飘雪 (`winter`)** | 视差柔雪与六角枝晶 + 雪岭松林剪影 + 顶边积雪 |
| 节日 | 🏮 **新春佳节 (`lunar`)** | 上升流金星火 + 宫阙飞檐与灯笼暖晕 + 远处烟花 |
| 节日 | 🪔 **元宵灯会 (`lanternfest`)** | 花灯上浮与金粉 + 拱桥灯串、水面灯影与满月 |
| 节日 | 🌿 **清明时节 (`qingming`)** | 斜雨丝与纸鸢 + 远山薄雾、垂柳与田埂 |
| 节日 | 🐉 **端午龙舟 (`dragonboat`)** | 粽子缓落与水花 + 江面波纹、龙舟（龙头/鼓/桨） |
| 节日 | 🕯️ **中元河灯 (`ghostfest`)** | 河灯顺流漂远与幽蓝萤点 + 暗河面、成排河灯与芦苇 |
| 节日 | 🌼 **重阳登高 (`chongyang`)** | 菊花花瓣缓落 + 层叠远山、登山石阶与山脚菊丛 |
| 节日 | 🥟 **冬至夜 (`dongzhi`)** | 寒星与热气上浮 + 雪夜村舍（雪顶暖窗）与梅枝 |
| 节日 | 🌕 **中秋佳节 (`midautumn`)** | 桂花微落 + 水墨远山、桂枝剪影与皎月月海 |
| 节日 | 🌉 **七夕星河 (`qixi`)** | 密集星野 + 斜贯银河光带与拱形鹊桥剪影 |
| 节日 | 🎆 **元旦跨年 (`newyear`)** | 香槟金彩纸与星芒 + 午夜城市天际线剪影与烟花 |
| 西方节日 | 💖 **情人节 (`valentine`)** | 升腾爱心与花瓣 + 暮色柔丘与花径弧光 |
| 西方节日 | 🏈 **超级碗 (`superbowl`)** | 橄榄球与夺冠彩纸 + 球场草皮、白色码线、门柱与看台灯海 |
| 西方节日 | 🃏 **愚人节 (`aprilfools`)** | 红黄蓝彩纸与星芒 + 红白条纹马戏团帐篷、顶旗与笑脸气球 |
| 西方节日 | 🌷 **母亲节 (`mothersday`)** | 康乃馨花瓣轻落 + 康乃馨花丛、窗边暖光 |
| 西方节日 | 👔 **父亲节 (`fathersday`)** | 领带沉稳下落与金色星点 + 书桌台灯暖光、远城灯点 |
| 西方节日 | 🎓 **毕业季 (`graduation`)** | 抛起的学士帽与金蓝彩纸 + 校园主楼、钟楼尖顶与飘起的气球 |
| 西方节日 | 💀 **亡灵节 (`dayofdead`)** | 万寿菊瓣缓落与烛火星点 + 祭坛台阶、骨烛、万寿菊花环与纸雕彩旗 |
| 西方节日 | 🎭 **狂欢节 (`carnival`)** | 金紫绿纸屑与羽毛 + 拱廊剪影、悬空三角彩旗与面具角饰 |
| 西方节日 | 🐣 **复活节 (`easter`)** | 旋落彩蛋与晨光 + 缓丘花田、草地彩蛋与兔子剪影 |
| 西方节日 | 🍀 **圣帕特里克节 (`stpatricks`)** | 四叶草与金币微光 + 翠绿丘陵、彩虹拱与金罐 |
| 西方节日 | 🗽 **独立日 (`independence`)** | 红白蓝星屑与烟花 + 城市天际线、星条旗与条纹角饰 |
| 西方节日 | 🍻 **啤酒节 (`oktoberfest`)** | 上升啤酒沫与麦粒 + 阿尔卑斯山脊、蓝白条纹帐篷与菱格边 |
| 西方节日 | 🎃 **万圣节 (`halloween`)** | 幽紫暖橙浮尘与振翅蝙蝠 + 哥特尖塔远山与角落蛛网 |
| 西方节日 | 🦃 **感恩节 (`thanksgiving`)** | 橡叶与麦穗飘落 + 谷仓、干草卷、南瓜堆与暖光角饰 |
| 西方节日 | 🎄 **圣诞节 (`christmas`)** | 飘雪与暖金星光 + 雪岭松林、暖光木屋与闪烁彩灯 |
| 氛围 | 🌠 **极光之夜 (`aurora`)** | 多层极光光幕与流星 + 北欧峡湾雪峰与冰湖倒影 |
| 氛围 | 🌧️ **梅雨听雨 (`plumrain`)** | 斜雨丝与偶发远雷 + 江南远山与徽派马头墙剪影 |

### 3. Interactive UX Enhancements / 交互与效率增强
- 🌌 **极光幕布启动揭幕**：启动时播放纯视觉磨砂极光幕布与中心主题粒子迸发（无文字打扰，点击可跳过，设置页支持一键预览）。

- ▶️ **快捷推进按钮（`▶ 开始` / `⏭ 继续`）**：紧邻输入框停靠（宽屏右侧、窄屏右上角，被弹窗遮挡自动隐藏），点击一键填入并发送，推进任务无需反复打字。
- 🌨️ **突发特效 & 鼠标交互**：每隔 20–50 秒触发雪崩/花瓣暴风/骤雨/荧火升腾（`Ctrl+Shift+A` 或双击右下角按钮手动触发）；鼠标划过产生柔光与粒子微气流，点击触发双层主题形状涟漪。
- 🔄 **自动检查更新**：默认每日启动后静默检查 GitHub 上的 `update.json`（仅读版本号与更新说明，不下载或执行任何远程代码），发现新版本时在右上角弹出主题色提示卡片。

### 4. Auto-Compact Context / 上下文自动压缩（阈值可调）
- ⚡ **阈值自动压缩**：在 `设置 → ✨ 季节特效 · 上下文` 页面底部拖动阈值（35%–98%），开启后由 **Host 侧每 4 秒巡检**活跃会话；占用超过阈值、会话空闲、冷却期已过时，调用与 `/compact` 同一条官方压缩链路（`ctx.compaction.compactNow`）把较早历史换成摘要节点，最近几轮原样保留。季节特效与压缩**共用同一个设置项**，不额外占一个入口。
- 🧊 **输入框上方的压缩胶囊**：实时占用进度条 + 阈值刻度 + 百分比 + `自动 75%` 开关 +「压缩」按钮，一眼看清当前会话离阈值还有多远；占用超过阈值变黄、超过 92% 变红。
- 🛡️ **四层防重**：进行中集合、每会话冷却（20–3600 秒）、`busy` 失败码不推进冷却自动重试、子智能体/侧对话默认跳过；正在生成的轮次绝不插手，压缩成功与否都会写回面板。
- 💾 **配置存在 Host 侧**（`~/.dsh/dsh-beautify/context.json`），页面关掉调度照跑；DSH 自带的自动压缩（`compaction-basic`，默认 80% 窗口 / 64K headroom）保持原样，本插件只是在更低的阈值上先动手。

---

## Install / 安装使用

### 方式一：本地脚本一键安装（Windows Desktop Profile）

```powershell
git clone https://github.com/r0si/dshharness-plugin.git
cd dshharness-plugin\deepseek-harness
.\install.ps1
```

运行 `install.ps1` 后重启 DeepSeek Harness 即可生效（旧版 `dsh-antigravity-snow` 会自动清理并保留原有偏好设置）。  
卸载：`.\uninstall.ps1`

### 方式二：通过 `dsh plugin` 命令安装

```bash
npx @deepseek-ai/dsh plugin add github:r0si/dshharness-plugin
```

---

## Shortcuts & Settings / 快捷键与设置

- **设置面板**：`Settings → ✨ 季节特效`
- **开关特效**：`Ctrl + Shift + S`（或左键点击右下角浮动按钮）
- **轮换主题**：右键点击右下角浮动按钮
- **手动触发突发特效**：`Ctrl + Shift + A`（或双击右下角浮动按钮，或在设置页点击「⚡ 立即触发一波突发特效」）

---

## Develop / 开发与测试

```bash
node deepseek-harness/test/smoke.mjs          # 无浏览器冒烟测试（30 项断言：全主题渲染、原生 Token、快捷按钮、清理、内存释放）
node deepseek-harness/test/perf.mjs           # 每帧开销基准：ms/帧、绘制操作、渐变分配、DOM 写入（--json 输出原始数据）
pwsh -File deepseek-harness/test/render.ps1   # 使用 headless Edge 渲染各主题预览到 test/out/*.png
```

`test/dom-stub.mjs` 是 smoke 与 perf 共用的无浏览器 DOM/画布底座，两边跑同一个桩，断言与基准不会各说各话。

## License

MIT
