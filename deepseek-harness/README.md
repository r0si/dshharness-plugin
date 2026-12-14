> **Package rename:** `dsh-seasonal-themes` → `dsh-beautify`.
> `install.ps1` removes the old bundle/dependency entries and `node_modules/dsh-seasonal-themes`, so you never end up with two copies running. User settings are kept (storage key, DOM ids and CSS prefixes were intentionally left unchanged).
# dsh-beautify

An independent native **DeepSeek Harness** (`dshharness`) Cordis plugin that brings 31 seasonal, holiday and ambient themes to the chat UI — 60 FPS Canvas 2D particles rendered through a sprite cache, composer corner & top-edge decorations, UI accent tinting, starfield/aurora background layers, pointer interaction, startup greetings, and a grouped Settings panel (`✨ 季节特效`) with `Ctrl+Shift+S` quick toggle.

## Themes

| Group | Themes |
| --- | --- |
| 智能 | `auto` — matches the lunar/solar calendar automatically |
| 四季 | 春日樱花 `sakura` · 夏夜萤火 `summer` · 秋日落叶 `autumn` · 冬季飘雪 `winter` |
| 节日 | 新春佳节 `lunar` · 元宵灯会 `lanternfest` · 清明时节 `qingming` · 端午龙舟 `dragonboat` · 七夕星河 `qixi` · 中元河灯 `ghostfest` · 中秋佳节 `midautumn` · 重阳登高 `chongyang` · 冬至夜 `dongzhi` · 元旦跨年 `newyear` |
| 西方节日 | 情人节 `valentine` · 超级碗 `superbowl` · 狂欢节 `carnival` · 复活节 `easter` · 愚人节 `aprilfools` · 圣帕特里克节 `stpatricks` · 母亲节 `mothersday` · 父亲节 `fathersday` · 毕业季 `graduation` · 独立日 `independence` · 啤酒节 `oktoberfest` · 万圣节 `halloween` · 亡灵节 `dayofdead` · 感恩节 `thanksgiving` · 圣诞节 `christmas` |
| 氛围 | 极光之夜 `aurora` · 梅雨听雨 `plumrain` |

`auto` resolves 春节（腊月廿三–正月十二）、元宵（正月十三–十五）、端午（五月初四–初六）、七夕（七月初六–初八）、中元（七月十四–十六）、中秋（八月十三–十六）、重阳（九月初八–初十）、清明（4/4–4/6）、冬至（12/21–12/22）、情人节、跨年、圣诞、复活节（受难日–复活节次日）、狂欢节（复活节前 47 天前后）、愚人节（4/1）、圣帕特里克（3/14–3/18）、母亲节（5 月第 2 个周日 ±2 天）、父亲节（6 月第 3 个周日 ±2 天）、毕业季（6/1–6/25）、独立日（6/28–7/6）、啤酒节（9/16–10/5）、万圣（10/24–10/31）、亡灵节（11/1–11/2）、感恩节（11 月第 4 个周四 ±3 天）、超级碗（2 月第一个周日 ±1 天）、梅雨（6/12–7/12）and falls back to the current season.

## Rendering

- **Sprite cache** — petals, maple leaves, hearts, confetti, sparkles and osmanthus are pre-rendered once per colour/size and blitted; six-point snowflakes and glow dots were already cached. A frame now issues ~60 `drawImage` calls and **zero** radial-gradient allocations (previously ~54 gradients + ~110 path ops per frame).
- **Cached corner background** — the composer's radial glow + rim is rendered once per size/theme and restored with `putImageData`, so resizing the window no longer re-creates gradients on every scan.
- **Static starfield layer** — the starfield for 七夕/极光/中秋/冬夜 is drawn once into an offscreen canvas and blended per frame with a slow twinkle.
- **Ambient backdrop** — a cached per-theme wash (top/bottom glow + soft vignette) plus live layers: drifting bokeh orbs, a moon with halo and maria (中秋/万圣/夏夜), drifting cloud bands, slanted sunbeams (樱花/夏夜/复活节/圣帕特里克), fireworks (新春/跨年/独立日/狂欢节) and distant lightning flashes with a cloud glow (梅雨). Toggle it with `背景氛围`; static parts are rebuilt only when the size or theme changes.
- **Western holiday set** — 彩蛋 `egg`、四叶草 `clover`、五角星 `star`、羽毛 `feather`、麦穗 `wheat` five extra sprite shapes join the existing petal/leaf/heart/confetti/sparkle/osmanthus cache, so the six new themes cost the same per particle as the old ones. The composer top edge grows a string of themed bulbs (复活节/狂欢节/独立日/圣帕特里克/感恩节) and a Bavarian blue-white diamond band (啤酒节).
- **Adaptive quality** — if the average frame time stays above ~26 ms the particle count scales down (to 45 %), and recovers when frames are fast again. `低功耗模式` still caps at ~30 FPS, and `prefers-reduced-motion` scales motion to 35 %.
- **Frame error guard** — a single failing frame is caught, logged once, and skipped instead of killing the animation loop.
- Off-screen pages pause rendering; all listeners, canvases and the injected `<style>` are removed on dispose.

## Interaction

- Pointer glow follows the cursor over the particle canvas (the canvas itself stays `pointer-events: none`).
- Clicking spawns a themed ripple with glowing spokes.
- 极光/七夕/跨年/中秋/冬夜 occasionally get shooting stars.

## 内存与功耗

| 机制 | 效果 |
| --- | --- |
| 画布 DPR 上限 1.5（低功耗 1） | 4K@2x 全屏画布 33 MB → 18 MB |
| 关闭 / 安全模式 / 后台 → 画布后备存储缩到 1×1 | 立即释放 3 块全屏画布 |
| 同时丢弃星空层、氛围层、角落缓存 | 释放是最容易堆住的部分 |
| `visibilitychange` 立即释放 | 不用等下一帧 |
| 后台不再排帧 | Chromium 自身暂停 rAF，无 CPU 空转 |
| `deviceMemory ≤ 4GB` | 同屏粒子上限压到 30 |

`window.__dshSeasonDiag.memReleased` 记录释放次数，`diag.paused` 表示当前处于暂停态。
## Settings hygiene

Borrowed from agy-beautify's `sanitizeSettings`:

- every field is validated on load **and** on every write: booleans stay booleans, numbers are clamped (`density 10–140`, `opacity 0.2–1`, …), enums are whitelisted (`theme`, `uiFont`, `codeFont`), URLs must be `https:` and accents must be `#rrggbb`
- removed/legacy values migrate instead of breaking: `theme: green|blue|snow → winter`, `sakura-night → sakura`, legacy `wallpaperGlass` feeds the new `glass` flag
- a corrupted `localStorage` entry therefore degrades to defaults instead of poisoning the render loop

## Plugin-level conflict scan

The server half registers a read-only `/api/beautify/diagnostics` route (5 min cache) that walks every profile in `~/.dsh/profiles/*/package.json`, looks at the non-official `bundles`, and fingerprints each one's `client.js`:

| fingerprint | meaning |
| --- | --- |
| 强信号 | 说明 |
| --- | --- |
| `attachShadow(` | Shadow DOM 隔离 |
| `overrideTokens(` | 接管官方主题 token |
| `createElement('canvas')` | 画布叠加 |

| 弱信号（需命中 ≥2 条） | 说明 |
| --- | --- |
| `document.head.appendChild(` | 注入全局样式 |
| `--dsw-*:` | 自己定义官方变量 |
| `addEventListener('keydown')` | 全局快捷键 |
| `requestAnimationFrame(` | 逐帧动画 |

只读取 `var(--dsw-*)` 的组件样式、普通 React 组件都不算冲突（避免误报）。

Settings → 运行状态自检 shows `界面类插件 · N`; hover it to see each plugin with its version and matched fingerprints. It never writes to those plugins.
## Runtime self-check & residue cleanup

Borrowed from [agy-beautify](https://github.com/hongyanmo/agy-beautify)'s hardening work:

- **Style singletons** — every injected `<style>` goes through `ensureStyleTag(id, css)`, so a hot reload reuses and updates the node instead of stacking duplicates.
- **Zombie cleanup** — engine start removes leftover canvases / toggle button from a previous (crashed or hot-reloaded) instance and dedupes styles by id; the count is reported in `window.__dshSeasonDiag.cleaned`.
- **Anchor health** — the composer scan reports `ok / searching / lost`. After ~2.4 s without a hit the plugin logs once, speeds the scan to 150 ms, and after 20 s backs off to 700 ms to save CPU; the corner art and quick buttons resume automatically when the anchor returns.
- **Conflict probe** — only counts styles that are plugin-tagged or actually define global tokens (`--dsw-*`, `--background:` …), so component styles that merely read `var(--background)` are not false positives.
- **Settings → 运行状态自检** — one card showing anchor / canvas / FPS / official token state / foreign overlay count, refreshed every 1.2 s.

## Theming through the official token pipeline

Instead of only writing private `--dsh-accent*` variables, the seasonal accent is fed into the app's own design tokens with `ctx.theme.overrideTokens('seasonal-themes', …)`:

| token | value |
| --- | --- |
| `--dsw-alias-brand-primary` / `-brand-text` | 季节主色 |
| `--dsw-alias-border-selected` / `--dsw-focus-ring-color` | 主题色 / 主题色 46–58 % |
| `--dsw-alias-bg-multi-select` / `-bg-document-selection` | 主题色 15–20 % / 10–14 % |
| `--dsw-alias-interactive-bg-hover-accent` | 主题色 10–14 % |
| `--dsw-alias-trajectory-accent`, `--dsw-specific-sidebar-nav-item-active-accent`, `--dsw-alias-link` | 季节主色 |

Rules that the official API enforces and this plugin follows:

- every override is a `{ light, dark }` pair (a bare string throws)
- the layer is replaced on theme / accent / scheme change and the previous layer is disposed, so nothing leaks when the user switches themes
- if `ctx.theme` is missing the plugin silently keeps using its own CSS variables
- state is visible in the console: `window.__dshSeasonDiag.themeTokens` → `applied` / `off` / `unavailable` / `error`

## Background moods

| Theme | Backdrop |
| --- | --- |
| 四季 / 节日 | 主题色光雾 + 暗角 + 漂浮光斑 |
| 中秋 / 万圣 / 夏夜 | 加一轮带光晕与月海的月亮；中秋另有横向云雾 |
| 樱花 / 夏夜 | 从右上斜射的柔光束 |
| 新春 / 跨年 | 远处升空炸开的烟花 |
| 梅雨 | 云层漂移 + 偶发远雷闪光 |

## Burst events（雪崩等）

Every 20–50 s one short, dramatic event runs for ~4 s (toggle `突发特效`, trigger manually with `Ctrl+Shift+A` or by double-clicking the corner button):

| Theme | Event |
| --- | --- |
| 冬季 / 圣诞 | **雪崩** — 一堵波浪形雪墙横扫画面，墙后是密集斜向雪线、镜头震动，输入框顶部积雪瞬间堆高 |
| 梅雨 | **飑线** — 斜雨骤密 + 推进的雨墙 + 远雷 |
| 樱花 / 秋日 / 情人节 / 万圣 | **风暴** — 花瓣、枫叶、爱心、浮尘被强风卷起并拖出运动残影 |
| 新春 / 跨年 / 七夕 / 中秋 / 夏夜 / 极光 | **升腾** — 火星、星芒、萤火被气流带起，底部泛起主题色光 |

Mechanics: a single intensity curve (0.45 s ramp → hold → 1.1 s fade) drives particle count (+75 %), speed (+170 %), a directional gust, plus per-kind overlay (`drawSurgeFront` / `drawSurgeGust`) and screen shake for snow/rain. The drift accumulator cap rises from 7.5 px to 13 px during a surge so snow piles up visibly.

## Settings

`Settings → ✨ 季节特效 · 上下文`: grouped theme cards (live "current" hint on the auto card), toggles for corner art, top-edge art, pointer interaction, UI tinting, startup greeting, safe mode, low-power mode and adaptive quality, sliders for density, speed, opacity and wind, an online update check, and — at the bottom of the same page — the 上下文自动压缩 block. One setting for the whole plugin; nothing is split into a second entry.

## Auto-compact context（阈值自动压缩）

The block at the bottom of `Settings → ✨ 季节特效 · 上下文` (one settings entry for the whole plugin) plus the pill above the composer:

| Piece | Behaviour |
| --- | --- |
| Threshold | 35 %–98 % of `pressureTokens / contextWindow`; raising it compacts later, lowering it compacts sooner |
| Scheduler | Host-side, every 4 s, over live agents only; page closed still works |
| Trigger path | `ctx.compaction.compactNow(agent, signal)` — the same seam `/compact` uses, so `compactNow`'s own bracket/lock/summary rules apply |
| Guards | per-session in-flight set, cooldown (20–3600 s), `minTokens` floor, open-turn check, subagent/side/fork skip (`header.origin`) |
| Failures | `busy` retries on the next tick without consuming cooldown; `changed` / `summary` / `commit` / `persistence` are shown in the panel |
| Store | `~/.dsh/dsh-beautify/context.json` (Host side, so the timer keeps the same settings without a page) |
| Routes | `GET /api/beautify/context`, `POST /api/beautify/context/config`, `POST /api/beautify/context/compact` |

DSH's own automatic compaction (`compaction-basic`, `thresholdRatio 0.8` with 64K headroom by default) stays untouched: this feature only starts a compaction *earlier* than that backend would, so the recent turns you still care about stay verbatim longer.

## Tests & preview

```bash
node test/smoke.mjs          # headless DOM/canvas harness: boots the plugin, renders every theme and both panels, disposes it
node test/autocompact.mjs    # host-half scheduler/routes: threshold, cooldown, idle-only, busy retry, config persistence
node test/perf.mjs           # per-frame cost benchmark (ms/f, draw ops, gradients, DOM writes)
pwsh -File test/render.ps1   # renders test/preview.html per theme into test/out/*.png with headless Edge
```

`test/preview.html` accepts `?theme=<id>`, `&panel=1` (settings section), `&density=<n>`, `&perf=1`, `&count=1` (canvas call counters), `&src=<path>` (render an alternate build) and `&debug=1`.
