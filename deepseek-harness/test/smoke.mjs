/**
 * Headless smoke test for client.js (no browser, no jsdom dependency).
 *
 * Builds a tiny DOM/canvas stub, loads the Cordis client module exactly like the
 * DeepSeek Harness web loader does (`window.__ModuleLoader__.load`), registers the
 * plugin against a fake ctx, drives the animation loop across every theme and
 * several preference combinations, then disposes it.
 *
 * Usage: node test/smoke.mjs
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import vm from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
const source = readFileSync(join(here, '..', 'client.js'), 'utf8')

const failures = []
const notes = []
function check(cond, msg) {
  if (cond) notes.push(`ok   ${msg}`)
  else failures.push(msg)
}

// ── Minimal DOM ────────────────────────────────────────────────────────────
class Style {
  constructor() { this._props = new Map() }
  setProperty(k, v) { this._props.set(k, String(v)) }
  getPropertyValue(k) { return this._props.get(k) || '' }
  removeProperty(k) { this._props.delete(k) }
}
Object.defineProperty(Style.prototype, 'cssText', { get() { return '' }, set() {} })

class ClassList {
  constructor() { this.set = new Set() }
  add(n) { this.set.add(n) }
  remove(n) { this.set.delete(n) }
  contains(n) { return this.set.has(n) }
}

let canvasCount = 0
class Element {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase()
    this.children = []
    this.style = Object.assign(new Style(), {})
    this.classList = new ClassList()
    this.attrs = new Map()
    this.listeners = new Map()
    this.parentElement = null
    this.textContent = ''
    this.isConnected = false
    if (this.tagName === 'CANVAS') {
      canvasCount++
      this.width = 300
      this.height = 150
      this._ctx = createCtxStub()
    }
  }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null }
  setAttribute(k, v) { this.attrs.set(k, String(v)) }
  removeAttribute(k) { this.attrs.delete(k) }
  appendChild(c) { c.parentElement = this; c.isConnected = true; this.children.push(c); return c }
  insertBefore(c, ref) {
    c.parentElement = this
    c.isConnected = true
    const idx = this.children.indexOf(ref)
    if (idx >= 0) this.children.splice(idx, 0, c)
    else this.children.push(c)
    return c
  }
  append(...cs) { for (const c of cs) this.appendChild(c) }
  removeChild(c) { this.children = this.children.filter(x => x !== c); c.isConnected = false }
  remove() { if (this.parentElement) this.parentElement.removeChild(this) }
  click() { this.dispatch('click') }
  addEventListener(t, fn) {
    if (!this.listeners.has(t)) this.listeners.set(t, new Set())
    this.listeners.get(t).add(fn)
  }
  removeEventListener(t, fn) { this.listeners.get(t)?.delete(fn) }
  dispatch(t, ev = {}) { for (const fn of [...(this.listeners.get(t) || [])]) fn({ preventDefault() {}, ...ev }) }
  getBoundingClientRect() { return this._rect || { left: 200, top: 600, width: 720, height: 120, right: 920, bottom: 720 } }
  getContext() { return this._ctx }
  querySelectorAll(sel) {
    const out = []
    const matchTag = tag => String(sel).toLowerCase().includes(tag.toLowerCase())
    ;(function walk(node) {
      for (const c of node.children || []) {
        if (
          (matchTag('button') && c.tagName === 'BUTTON') ||
          (matchTag('select') && c.tagName === 'SELECT') ||
          (matchTag('input') && c.tagName === 'INPUT') ||
          (String(sel).includes('[role="radio"]') && c.getAttribute('role') === 'radio') ||
          (String(sel).includes('[role="slider"]') && c.getAttribute('role') === 'slider') ||
          (String(sel).includes('.dsh-effort-spark') && c.className === 'dsh-effort-spark')
        ) {
          out.push(c)
        }
        walk(c)
      }
    })(this)
    return out
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null }
  get clientWidth() { return 900 }
  get clientHeight() { return 700 }
}

function createCtxStub() {
  const noop = () => {}
  const gradient = { addColorStop: noop }
  return {
    canvas: null,
    globalAlpha: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    font: '',
    shadowBlur: 0,
    shadowColor: '',
    save: noop, restore: noop, setTransform: noop, resetTransform: noop,
    clearRect: noop, fillRect: noop, strokeRect: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop,
    roundRect: noop, rect: noop, fill: noop, stroke: noop, clip: noop,
    translate: noop, rotate: noop, scale: noop,
    drawImage: noop, fillText: noop, measureText: () => ({ width: 10 }),
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
    createPattern: () => null,
  }
}

class TextNode { constructor(t) { this.textContent = t } }

const document = {
  documentElement: new Element('html'),
  head: new Element('head'),
  body: new Element('body'),
  hidden: false,
  _composer: null,
  createElement: tag => new Element(tag),
  createTextNode: t => new TextNode(t),
  querySelectorAll(sel) { return [] },
  getElementById() { return null },
}
document.documentElement.parentElement = null

// composer box discovery: one textarea inside a styled rounded container
const composerWrapper = new Element('div')
composerWrapper.style.borderTopLeftRadius = '18px'
composerWrapper.style.backgroundColor = 'rgb(20, 20, 30)'
composerWrapper.style.borderTopWidth = '1px'
composerWrapper.style.borderTopColor = 'rgba(255,255,255,0.2)'
composerWrapper.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)'
composerWrapper._rect = { left: 180, top: 560, width: 760, height: 140, right: 940, bottom: 700 }
const textarea = new Element('textarea')
textarea._rect = { left: 200, top: 600, width: 720, height: 60, right: 920, bottom: 660 }
textarea.parentElement = composerWrapper
composerWrapper.children.push(textarea)
composerWrapper.isConnected = true
textarea.isConnected = true
document._composer = composerWrapper

// reasoning-level segmented control ("推理等级": 低 / 中 / 高)
const effortToolbar = new Element('div')
const effortLabel = new Element('span')
effortLabel.textContent = '推理等级'
const effortGroup = new Element('div')
effortGroup.setAttribute('role', 'radiogroup')
effortGroup.setAttribute('aria-label', '推理等级')
let clickedLevel = ''
const effortButtons = ['低', '中', '高'].map((lbl, i) => {
  const b = new Element('button')
  b.textContent = lbl
  b.setAttribute('role', 'radio')
  b.setAttribute('aria-checked', i === 1 ? 'true' : 'false')
  b.addEventListener('click', () => {
    clickedLevel = lbl
    effortButtons.forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'))
  })
  effortGroup.appendChild(b)
  return b
})
effortToolbar.append(effortLabel, effortGroup)
effortToolbar.isConnected = true
effortLabel.isConnected = true
effortGroup.isConnected = true
effortButtons.forEach(b => { b.isConnected = true })

const assistantTurn = new Element('div')
assistantTurn.setAttribute('data-message-author-role', 'assistant')
assistantTurn.textContent = '已完成核心改造，要不要按推荐方案继续？'
assistantTurn._rect = { left: 200, top: 200, width: 680, height: 80, right: 880, bottom: 280 }
assistantTurn.isConnected = true

const originalQSA = document.querySelectorAll
document.querySelectorAll = sel => {
  const s = String(sel)
  if (s.includes('textarea')) return [textarea]
  if (s.includes('data-message-author-role="assistant"')) return [assistantTurn]
  if (s.includes('button')) return effortButtons
  if (s.includes('label')) return [effortLabel, effortGroup]
  return []
}

// ── Window ────────────────────────────────────────────────────────────────
let rafQueue = []
const windowListeners = new Map()
const window = {
  innerWidth: 1280,
  innerHeight: 800,
  devicePixelRatio: 2,
  document,
  addEventListener(t, fn) { if (!windowListeners.has(t)) windowListeners.set(t, new Set()); windowListeners.get(t).add(fn) },
  removeEventListener(t, fn) { windowListeners.get(t)?.delete(fn) },
  requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length },
  cancelAnimationFrame() {},
  setTimeout(fn, ms) { return globalThis.setTimeout(fn, ms) },
  clearTimeout(id) { globalThis.clearTimeout(id) },
  setInterval(fn, ms) { return globalThis.setInterval(fn, ms) },
  clearInterval(id) { globalThis.clearInterval(id) },
  getComputedStyle(el) {
    return { backgroundColor: 'rgb(18, 18, 24)', borderTopLeftRadius: el === composerWrapper ? '18px' : '0px', borderTopWidth: '1px', borderTopColor: 'rgba(255,255,255,0.2)', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }
  },
  matchMedia(q) { return { matches: false, media: q, addEventListener() {}, removeEventListener() {} } },
  localStorage: {
    _m: new Map(),
    getItem(k) { return this._m.has(k) ? this._m.get(k) : null },
    setItem(k, v) { this._m.set(k, String(v)) },
    removeItem(k) { this._m.delete(k) },
  },
}

// ── React stub ────────────────────────────────────────────────────────────
function h(type, props, ...children) {
  return { type, props: props || {}, children: children.flat(Infinity).filter(c => c != null) }
}
const reactStub = {
  createElement: h,
  useState(initial) {
    let value = typeof initial === 'function' ? initial() : initial
    return [value, next => { value = typeof next === 'function' ? next(value) : next }]
  },
  useEffect() {},
  useRef(v) { return { current: v } },
  useMemo(fn) { return fn() },
  useCallback(fn) { return fn },
}

// ── Module loader ─────────────────────────────────────────────────────────
let plugin = null
const windowStub = {
  ...window,
  __ModuleLoader__: {
    load({ id, factory }) {
      const mod = factory(name => {
        if (name === 'react') return reactStub
        throw new Error(`unexpected require(${name})`)
      })
      plugin = { id, mod }
    },
  },
}

const sandbox = { window: windowStub, document, localStorage: window.localStorage, console, Math, Date, JSON, Object, Array, String, Number, Boolean, Map, Set, Float32Array, Uint8Array, RegExp, Error, Promise, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame: window.requestAnimationFrame, cancelAnimationFrame: window.cancelAnimationFrame, getComputedStyle: window.getComputedStyle, performance: { now: () => 0 }, Intl, AbortController, fetch: async url => (String(url).includes('/api/seasonal-themes/suggest') ? { ok: true, json: async () => ({ ok: true, suggestions: ['帮我补上单测并验证边界情况', '顺便更新一下 README 说明'] }) } : { ok: true, json: async () => ({}) }) }
vm.createContext(sandbox)
vm.runInContext(source, sandbox, { filename: 'client.js' })

check(plugin && plugin.id === 'dsh-seasonal-themes', 'client module registers under dsh-seasonal-themes')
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
check(sections.length === 1 && sections[0].info.id === 'seasonal-themes', 'settings.section registered')
check(effects.length >= 2, 'effects registered (engine + update check)')

// render the settings page tree for every prefs state reachable via the panel
const factory = sections[0].render()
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

// ── Drive the animation loop ─────────────────────────────────────────────
async function runFrames(n, t0) {
  for (let i = 0; i < n; i++) {
    const queue = rafQueue
    rafQueue = []
    const t = t0 + i * 16.7
    for (const fn of queue) {
      try {
        fn(t)
      } catch (e) {
        failures.push(`frame threw at t=${Math.round(t0)}: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`)
      }
    }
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

// verify reasoning-level slider mounted & supports continuous fluid drag + sliding trail sparks
const sliderEl = effortToolbar.children.find(c => c.className === 'dsh-effort-slider')
check(Boolean(sliderEl), 'reasoning-level slider mounts for 推理等级 segmented buttons')
if (sliderEl) {
  sliderEl._rect = { left: 100, top: 680, width: 192, height: 30, right: 292, bottom: 710 }
  sliderEl.dispatch('pointerdown', { clientX: 115, clientY: 695, button: 0, pointerId: 1 })
  sliderEl.dispatch('pointermove', { clientX: 170, clientY: 695, pointerId: 1 })
  sliderEl.dispatch('pointermove', { clientX: 240, clientY: 695, pointerId: 1 })
  const midPct = sliderEl.style.getPropertyValue('--effort-p')
  const midSparks = sliderEl.children.filter(c => c.className === 'dsh-effort-spark').length
  check(midPct !== '0%' && midPct !== '50%' && midPct !== '100%', `continuous fluid drag updates --effort-p smoothly (${midPct})`)
  check(midSparks >= 2, `sliding generates trail/crossing sparks (${midSparks})`)
  sliderEl.dispatch('pointerup', { clientX: 280, clientY: 695, pointerId: 1 })
  check(clickedLevel === '高', `releasing slider commits target reasoning level (${clickedLevel})`)
}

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
for (const d of effects) if (typeof d === 'function') d()
check(overrideDisposed >= 1, 'native DSH theme token override disposed cleanly')
check(document.body.children.length === 0, 'engine removes all injected DOM nodes on dispose')

if (failures.length) {
  console.error(`FAIL (${failures.length})`)
  for (const f of failures) console.error('  ✗ ' + f)
  process.exit(1)
}
console.log(`PASS (${notes.length} checks, ${canvasCount} canvas contexts)`)
