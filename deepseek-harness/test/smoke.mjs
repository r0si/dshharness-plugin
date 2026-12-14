/**
 * Headless smoke test for client.js (no browser, no jsdom dependency).
 *
 * Uses the shared dom-stub (same stub as perf.mjs), loads the Cordis client module
 * exactly like the DeepSeek Harness web loader does, registers the plugin against a
 * fake ctx, drives the animation loop across every theme and several preference
 * combinations, then disposes it.
 *
 * Usage: node test/smoke.mjs
 */
import { createEnv, stats } from './dom-stub.mjs'

const failures = []
const notes = []
function check(cond, msg) {
  if (cond) notes.push(`ok   ${msg}`)
  else failures.push(msg)
}

const env = createEnv()
const { document, windowListeners, textarea, effortToolbar, effortGroup } = env
const plugin = env.plugin

check(plugin && plugin.id === 'dsh-beautify', 'client module registers under dsh-beautify')
if (!plugin) {
  console.error(failures.join('\n'))
  process.exit(1)
}

// ── Fake ctx to run the plugin ────────────────────────────────────────────
const effects = []
const sections = []
let overrideCalls = 0
let overrideTokensLast = null
let overrideDisposed = 0
const ctx = {
  effect(fn) { const d = fn(); effects.push(d) },
  theme: {
    overrideTokens(id, tokens) {
      overrideCalls++
      overrideTokensLast = tokens
      return () => { overrideDisposed++ }
    },
  },
  slots: {
    inject(name, fn) { fn() },
    register(info, render) { sections.push({ info, render }) },
  },
}
plugin.mod.apply(ctx)
const section = (slot, id) => sections.find(entry => entry.info.name === slot && entry.info.id === id)
const seasonalSection = section('settings.section', 'beautify')
const dockSection = section('conversation.composer.dock', 'beautify-context')
const settingsSections = sections.filter(entry => entry.info.name === 'settings.section')
check(settingsSections.length === 1 && Boolean(seasonalSection), 'one settings section for the whole plugin')
check(String(seasonalSection?.info.label?.() || '').includes('上下文'), 'settings label covers both features')
check(Boolean(dockSection) && dockSection.info.name === 'conversation.composer.dock', 'composer dock registers the context pill')
check(effects.length >= 2, 'effects registered (engine + update check)')

// render the settings page tree for every prefs state reachable via the panel
const factory = seasonalSection.render()
const tree = typeof factory.type === 'function' ? factory.type(factory.props) : factory
check(tree && tree.type === 'div', 'settings page renders a React tree')
let themeButtons = []
;(function walk(node) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) return node.forEach(walk)
  if (node.type === 'button' && node.props && node.props.onClick) themeButtons.push(node)
  if (node.children) node.children.forEach(walk)
})(tree)
check(themeButtons.length >= 11, `settings shows every theme (${themeButtons.length})`)

// 主题自检：每套主题都必须有皮肤 / 氛围 / 粒子调色板 + 绘制器 / 突发配置，
// 漏一条就会表现为「选了主题但画面空着」，而帧循环本身不会报错。
const audit = typeof plugin.mod.__themeAudit === 'function' ? plugin.mod.__themeAudit() : null
check(Boolean(audit), 'theme audit hook is exported')
if (audit) {
  check(audit.count >= 19, `theme registry covers every holiday (${audit.count} selectable)`)
  check(audit.groups.includes('西方节日'), 'western holiday group is registered')
  check(audit.missing.length === 0, `no theme is missing its artwork tables${audit.missing.length ? ': ' + audit.missing.join(', ') : ''}`)
}

// ── 上下文压缩区块（嵌在同一个设置页里） ─────────────────────────────────
const contextText = []
;(function walkText(node) {
  if (node == null) return
  if (typeof node === 'string' || typeof node === 'number') { contextText.push(String(node)); return }
  if (Array.isArray(node)) return node.forEach(walkText)
  if (typeof node.type === 'function') return walkText(node.type(node.props))
  if (node.children) node.children.forEach(walkText)
})(tree)
const contextCopy = contextText.join('')
check(contextCopy.includes('上下文自动压缩'), 'seasonal settings page hosts the auto-compact block')
check(contextCopy.includes('触发阈值'), 'auto-compact block exposes the threshold control')

const dockProps = {
  sessionId: 'session-root',
  useProjection: key => (key === 'contextPressure' ? { pressureTokens: 50_000, contextWindow: 100_000 } : undefined),
}
const dockElement = dockSection.render(dockProps)
const dockTree = typeof dockElement.type === 'function' ? dockElement.type(dockElement.props) : dockElement
check(
  Boolean(dockTree) && String(dockTree.props?.className || '').includes('dsh-ctx-dock'),
  'composer pill renders occupancy from the pressure projection',
)
const hiddenElement = dockSection.render({ sessionId: 'session-root', useProjection: () => undefined })
const hiddenTree = hiddenElement && typeof hiddenElement.type === 'function' ? hiddenElement.type(hiddenElement.props) : hiddenElement
check(hiddenTree === null, 'composer pill stays hidden until pressure or host state is known')

// ── Drive the animation loop ─────────────────────────────────────────────
async function runFrames(n, t0) {
  env.clock = t0 - 16.7
  await env.step(n)
  for (const err of env.frameErrors.splice(0)) {
    failures.push(`frame threw at t=${Math.round(t0)}: ${err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err}`)
  }
}

// Clicking a theme card in the settings panel is what the user actually does;
// it routes through updatePrefs -> engine, so every theme gets rendered.
const themeIds = []
let t0 = 800
for (let i = 0; i < themeButtons.length; i++) {
  const btn = themeButtons[i]
  if (typeof btn.props.onClick !== 'function') continue
  try {
    btn.props.onClick()
  } catch (e) {
    failures.push(`theme card #${i} click threw: ${e.message}`)
    continue
  }
  const title = String(btn.props.title || btn.props.children?.map?.(c => c?.props?.children) || '')
  themeIds.push(title.slice(0, 40))
  await runFrames(5, t0)
  t0 += 100
  document.hidden = true
  await runFrames(1, t0)
  document.hidden = false
  t0 += 20
}
check(themeIds.length >= 11, `every theme card renders frames (${themeIds.length})`)

// verify startup aurora curtain reveal mounts with icon emblem and no greeting text
const veilEl = document.body.children.find(c => c.className === 'dsh-startup-veil')
check(Boolean(veilEl), 'startup aurora curtain veil mounts on boot')
if (veilEl) {
  const emblemEl = veilEl.children.find(c => c.className === 'dsh-startup-emblem')
  check(Boolean(emblemEl) && veilEl.children.length === 2, 'startup veil contains aurora layer and icon emblem only (no greeting text)')
  veilEl.dispatch('click')
}

// verify OMP-style ghost prompt suggestion appears after idle turn, receives AI suggestions, Tab fills it, Enter sends it
textarea.value = ''
document.activeElement = textarea
await runFrames(2, 4200)
await runFrames(2, 5100)
await new Promise(r => setTimeout(r, 20))
await runFrames(2, 5300)
const ghostHint = document.body.children.find(c => c.id === 'dsh-seasonal-ghost-hint')
const ghostShown = ghostHint && ghostHint.style.display === 'inline-flex'
const ghostSuggestionText = ghostHint && ghostHint.children[0] ? ghostHint.children[0].textContent : ''
check(Boolean(ghostShown) && ghostSuggestionText === '帮我补上单测并验证边界情况', `OMP AI ghost suggestion renders after turn completes (${ghostSuggestionText})`)
if (ghostShown) {
  for (const fn of [...(windowListeners.get('keydown') || [])]) fn({ key: 'Tab', preventDefault() {}, stopPropagation() {} })
  check(textarea.value === ghostSuggestionText, `Tab accepts full ghost suggestion into composer (${textarea.value})`)
  textarea.value = ''
  await runFrames(2, 6000)
  for (const fn of [...(windowListeners.get('keydown') || [])]) fn({ key: 'Enter', preventDefault() {}, stopPropagation() {} })
  check(textarea.value === ghostSuggestionText, `Enter directly starts ghost suggestion (${textarea.value})`)
}

// verify quick-action Start / Continue buttons mount and populate composer textarea
const quickWrap = document.body.children.find(c => c.id === 'dsh-seasonal-quick-actions')
check(Boolean(quickWrap) && quickWrap.children.length === 2, 'quick-action Start/Continue buttons mounted')
if (quickWrap && quickWrap.children[0]) {
  quickWrap.children[0].dispatch('click')
  check(textarea.value === '开始', `clicking Start button populates composer (${textarea.value})`)
  quickWrap.children[1].dispatch('click')
  check(textarea.value === '继续', `clicking Continue button populates composer (${textarea.value})`)
}

// the reasoning-effort slider / particles were removed: the host's own level buttons stay untouched
const sliderEl = effortToolbar.children.find(c => c.className === 'dsh-effort-slider')
check(!sliderEl, 'reasoning-level slider is no longer injected into the composer')
check(!String(effortGroup.className || '').includes('dsh-season-effort'), 'host reasoning buttons keep their original styling')

// pointer interaction: move, then click (burst), across a few themes
for (const fn of windowListeners.get('pointermove') || []) fn({ clientX: 320, clientY: 240 })
for (const fn of windowListeners.get('pointerdown') || []) fn({ clientX: 320, clientY: 240, button: 0 })
await runFrames(8, t0)
t0 += 200
for (const fn of windowListeners.get('pointerleave') || []) fn({})
await runFrames(3, t0)
t0 += 60
check((windowListeners.get('pointermove') || new Set()).size >= 1, 'pointer listeners active for interaction')

// exercise the toggle button interactions
const toggleButtons = document.body.children.filter(c => c.tagName === 'BUTTON')
check(toggleButtons.length === 1, 'quick toggle button mounted')
if (toggleButtons[0]) {
  toggleButtons[0].dispatch('mouseenter')
  toggleButtons[0].dispatch('mouseleave')
  toggleButtons[0].dispatch('click')
  await runFrames(4, 2000)
  const snowEl = document.body.children.find(c => c.id === 'dsh-seasonal-particle-canvas')
  check(Boolean(snowEl) && snowEl.width === 1 && snowEl.height === 1, 'canvas backing store released while effects are off (memory)')
  toggleButtons[0].dispatch('contextmenu', { preventDefault() {} })
  await runFrames(4, 2100)
}

// resize + reduced motion + low power
for (const fn of windowListeners.get('resize') || []) fn()
const keydown = [...(windowListeners.get('keydown') || [])]
check(keydown.length >= 1, 'keyboard shortcut listener registered')
for (const fn of keydown) fn({ ctrlKey: true, shiftKey: true, key: 'S', preventDefault() {} })
await runFrames(8, 3000)

// dispose everything
check(overrideCalls >= 1 && Boolean(overrideTokensLast && overrideTokensLast['--dsw-alias-bg-base'] && overrideTokensLast['--dsw-alias-brand-primary']), `native DSH theme tokens applied via ctx.theme.overrideTokens (${overrideCalls} calls)`)
// 皮肤表里 accentSoft / glassSurface / glassElevated 只存透明度，加载时补齐：
// 补错会直接漏成 undefined/NaN，这条断言把它挡在前面。
const tokenValues = Object.values(overrideTokensLast || {}).map(v => String(v))
check(tokenValues.length > 0 && tokenValues.every(v => !v.includes('undefined') && !v.includes('NaN')), 'skin palette derivation leaves no undefined/NaN in native tokens')
for (const d of effects) if (typeof d === 'function') d()
check(overrideDisposed >= 1, 'native DSH theme token override disposed cleanly')
check(document.body.children.length === 0, 'engine removes all injected DOM nodes on dispose')

if (failures.length) {
  console.error(`FAIL (${failures.length})`)
  for (const f of failures) console.error('  ✗ ' + f)
  process.exit(1)
}
console.log(`PASS (${notes.length} checks, ${stats.canvasCreated} canvas contexts)`)
