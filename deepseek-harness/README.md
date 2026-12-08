# dsh-seasonal-themes

An independent native **DeepSeek Harness** (`dshharness`) Cordis plugin that brings 13 seasonal, holiday and ambient themes to the chat UI — 60 FPS Canvas 2D particles rendered through a sprite cache, composer corner & top-edge decorations, UI accent tinting, starfield/aurora background layers, pointer interaction, startup greetings, and a grouped Settings panel (`✨ 季节特效`) with `Ctrl+Shift+S` quick toggle.

## Themes

| Group | Themes |
| --- | --- |
| 智能 | `auto` — matches the lunar/solar calendar automatically |
| 四季 | 春日樱花 `sakura` · 夏夜萤火 `summer` · 秋日落叶 `autumn` · 冬季飘雪 `winter` |
| 节日 | 新春佳节 `lunar` · 中秋佳节 `midautumn` · 七夕星河 `qixi` · 情人节 `valentine` · 元旦跨年 `newyear` · 圣诞节 `christmas` · 万圣节 `halloween` |
| 氛围 | 极光之夜 `aurora` · 梅雨听雨 `plumrain` |

`auto` resolves 春节（腊月廿三–正月十五）、中秋（八月十三–十六）、七夕（七月初六–初八）、情人节、跨年、圣诞、万圣、梅雨（6/12–7/12）and falls back to the current season.

## Rendering

- **Sprite cache** — petals, maple leaves, hearts, confetti, sparkles and osmanthus are pre-rendered once per colour/size and blitted; six-point snowflakes and glow dots were already cached. A frame now issues ~60 `drawImage` calls and **zero** radial-gradient allocations (previously ~54 gradients + ~110 path ops per frame).
- **Cached corner background** — the composer's radial glow + rim is rendered once per size/theme and restored with `putImageData`, so resizing the window no longer re-creates gradients on every scan.
- **Static starfield layer** — the starfield for 七夕/极光/中秋/冬夜 is drawn once into an offscreen canvas and blended per frame with a slow twinkle.
- **Ambient backdrop** — a cached per-theme wash (top/bottom glow + soft vignette) plus live layers: drifting bokeh orbs, a moon with halo and maria (中秋/万圣/夏夜), drifting cloud bands, slanted sunbeams (樱花/夏夜), fireworks (新春/跨年) and distant lightning flashes with a cloud glow (梅雨). Toggle it with `背景氛围`; static parts are rebuilt only when the size or theme changes.
- **Adaptive quality** — if the average frame time stays above ~26 ms the particle count scales down (to 45 %), and recovers when frames are fast again. `低功耗模式` still caps at ~30 FPS, and `prefers-reduced-motion` scales motion to 35 %.
- **Frame error guard** — a single failing frame is caught, logged once, and skipped instead of killing the animation loop.
- Off-screen pages pause rendering; all listeners, canvases and the injected `<style>` are removed on dispose.

## Interaction

- Pointer glow follows the cursor over the particle canvas (the canvas itself stays `pointer-events: none`).
- Clicking spawns a themed ripple with glowing spokes.
- 极光/七夕/跨年/中秋/冬夜 occasionally get shooting stars.

## Reasoning-effort slider

The plugin's heuristics find the app's 「推理强度 / thinking effort」 segmented control (a group of 低/中/高 buttons) and replaces it with a slider:

- drag anywhere on the track or use `←` `→` `Home` `End`; the value only commits on release, and the commit clicks the app's own level button, so nothing about the real setting path changes
- the level colour runs cool → warm (`#38bdf8 → #fb7185`), the fill has a slow sheen, the thumb's halo grows while dragging and pulses on change
- a level bubble (`中` / `高` …) floats above the thumb, plus a burst of 8 sparks per level change
- if the control is missing (model without effort, collapsed toolbar) the slider simply doesn't mount; the periodic 1.5 s rescan re-attaches when it reappears
- toggles: `推理等级滑杆`, `滑杆切换特效`, `隐藏原始分段按钮`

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

`Settings → ✨ 季节特效`: grouped theme cards (live "current" hint on the auto card), toggles for corner art, top-edge art, pointer interaction, UI tinting, reasoning-effort widget theming, startup greeting, low-power mode and adaptive quality, plus sliders for density, speed, opacity and wind, and an online update check.

## Tests & preview

```bash
node test/smoke.mjs          # headless DOM/canvas harness: boots the plugin, renders every theme, disposes it
pwsh -File test/render.ps1   # renders test/preview.html per theme into test/out/*.png with headless Edge
```

`test/preview.html` accepts `?theme=<id>`, `&panel=1` (settings section), `&density=<n>`, `&perf=1`, `&count=1` (canvas call counters), `&src=<path>` (render an alternate build) and `&debug=1`.
