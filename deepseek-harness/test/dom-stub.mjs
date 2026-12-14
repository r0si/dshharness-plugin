/**
 * Shared headless DOM / canvas / module-loader stub for client.js tests.
 *
 * Used by smoke.mjs (behaviour) and perf.mjs (per-frame cost). Keeps one copy of
 * the fixture: a composer card with a textarea, the host reasoning-level buttons,
 * one assistant turn, and a counting 2D context so both tests see every draw.
 *
 * `stats` counts canvas work; `resetStats()` zeroes it for a measurement window.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import vm from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
export const source = readFileSync(join(here, '..', 'client.js'), 'utf8')

export const stats = {
  canvasCreated: 0,
  gradients: 0,
  drawImage: 0,
  fill: 0,
  stroke: 0,
  pathOps: 0,
  transformOps: 0,
  styleWrites: 0,
  domWrites: 0,
  ctxProps: 0,
  saves: 0,
  restores: 0,
  clearRects: 0,
}

export function resetStats() {
  for (const k of Object.keys(stats)) stats[k] = 0
}

// ── DOM ────────────────────────────────────────────────────────────────────
class Style {
  constructor(stats) {
    this._props = new Map()
    this._stats = stats
  }
  setProperty(k, v) {
    this._stats.styleWrites++
    this._props.set(k, String(v))
  }
  getPropertyValue(k) { return this._props.get(k) || '' }
  removeProperty(k) { this._props.delete(k) }
}
Object.defineProperty(Style.prototype, 'cssText', { get() { return '' }, set() {} })

// Canvas 2D property writes go through counting accessors. They must be defined
// on the context object itself: object spread would copy the values, not the
// accessors, and every write would go uncounted.
const CTX_STYLE_PROPS = [
  'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap',
  'globalAlpha', 'globalCompositeOperation', 'font', 'shadowBlur', 'shadowColor',
]

function attachCountingProps(target, stats) {
  for (const key of CTX_STYLE_PROPS) {
    let value = key === 'globalAlpha' ? 1 : ''
    Object.defineProperty(target, key, {
      get() { return value },
      set(v) {
        stats.ctxProps++
        value = v
      },
      enumerable: true,
      configurable: true,
    })
  }
  return target
}

function createCtxStub(stats) {
  const gradient = { addColorStop() {} }
  const inc = key => () => { stats[key]++ }
  const ctx = attachCountingProps({
    canvas: null,
    save: inc('saves'),
    restore: inc('restores'),
    setTransform: inc('transformOps'),
    resetTransform: inc('transformOps'),
    clearRect: inc('clearRects'),
    fillRect: inc('fill'),
    strokeRect: inc('stroke'),
    beginPath: inc('pathOps'),
    closePath: inc('pathOps'),
    moveTo: inc('pathOps'),
    lineTo: inc('pathOps'),
    quadraticCurveTo: inc('pathOps'),
    bezierCurveTo: inc('pathOps'),
    arc: inc('pathOps'),
    ellipse: inc('pathOps'),
    roundRect: inc('pathOps'),
    rect: inc('pathOps'),
    fill: inc('fill'),
    stroke: inc('stroke'),
    clip: inc('pathOps'),
    translate: inc('transformOps'),
    rotate: inc('transformOps'),
    scale: inc('transformOps'),
    drawImage: inc('drawImage'),
    fillText: inc('fill'),
    measureText: () => ({ width: 10 }),
    createRadialGradient: () => { stats.gradients++; return gradient },
    createLinearGradient: () => { stats.gradients++; return gradient },
    createPattern: () => null,
  }, stats)
  return ctx
}

class ClassList {
  constructor() { this.set = new Set() }
  add(n) { this.set.add(n) }
  remove(n) { this.set.delete(n) }
  contains(n) { return this.set.has(n) }
}

// Every inline-style assignment counts as one DOM write: that is the cost the
// browser pays for style recalculation, and the stub can measure it cheaply.
function countingStyle(stats) {
  const style = new Style(stats)
  return new Proxy(style, {
    set(target, key, value) {
      stats.domWrites++
      target[key] = value
      return true
    },
  })
}

class Element {
  constructor(tag, stats) {
    this.tagName = String(tag).toUpperCase()
    this.children = []
    this.style = countingStyle(stats)
    this.classList = new ClassList()
    this.attrs = new Map()
    this.listeners = new Map()
    this.parentElement = null
    this.textContent = ''
    this.isConnected = false
    this.className = ''
    if (this.tagName === 'CANVAS') {
      stats.canvasCreated++
      this.width = 300
      this.height = 150
      this._ctx = createCtxStub(stats)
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

class TextNode { constructor(t) { this.textContent = t } }

export function createEnv({ dpr = 2, width = 1280, height = 800 } = {}) {
  const document = {
    documentElement: new Element('html', stats),
    head: new Element('head', stats),
    body: new Element('body', stats),
    hidden: false,
    createElement: tag => new Element(tag, stats),
    createTextNode: t => new TextNode(t),
    querySelectorAll() { return [] },
    getElementById() { return null },
    addEventListener(t, fn) { this._l = this._l || new Map(); if (!this._l.has(t)) this._l.set(t, new Set()); this._l.get(t).add(fn) },
    removeEventListener(t, fn) { this._l?.get(t)?.delete(fn) },
  }

  // composer card: a textarea inside a rounded, filled container
  const composer = new Element('div', stats)
  composer.style.borderTopLeftRadius = '18px'
  composer.style.backgroundColor = 'rgb(20, 20, 30)'
  composer.style.borderTopWidth = '1px'
  composer.style.borderTopColor = 'rgba(255,255,255,0.2)'
  composer.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)'
  composer._rect = { left: 180, top: 560, width: 760, height: 140, right: 940, bottom: 700 }
  const textarea = new Element('textarea', stats)
  textarea._rect = { left: 200, top: 600, width: 720, height: 60, right: 920, bottom: 660 }
  textarea.parentElement = composer
  composer.children.push(textarea)
  composer.isConnected = true
  textarea.isConnected = true

  // host reasoning-level segmented control — the plugin must leave it alone
  const effortToolbar = new Element('div', stats)
  const effortLabel = new Element('span', stats)
  effortLabel.textContent = '推理等级'
  const effortGroup = new Element('div', stats)
  effortGroup.setAttribute('role', 'radiogroup')
  effortGroup.setAttribute('aria-label', '推理等级')
  const clicked = { level: '' }
  const effortButtons = ['低', '中', '高'].map((lbl, i) => {
    const b = new Element('button', stats)
    b.textContent = lbl
    b.setAttribute('role', 'radio')
    b.setAttribute('aria-checked', i === 1 ? 'true' : 'false')
    b.addEventListener('click', () => {
      clicked.level = lbl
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

  const assistantTurn = new Element('div', stats)
  assistantTurn.setAttribute('data-message-author-role', 'assistant')
  assistantTurn.textContent = '已完成核心改造，要不要按推荐方案继续？'
  assistantTurn._rect = { left: 200, top: 200, width: 680, height: 80, right: 880, bottom: 280 }
  assistantTurn.isConnected = true

  document.querySelectorAll = sel => {
    const s = String(sel)
    if (s.includes('textarea')) return [textarea]
    if (s.includes('data-message-author-role="assistant"')) return [assistantTurn]
    if (s.includes('button')) return effortButtons
    if (s.includes('label')) return [effortLabel, effortGroup]
    return []
  }

  // ── window ───────────────────────────────────────────────────────────────
  let rafQueue = []
  const windowListeners = new Map()
  const window = {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: dpr,
    document,
    addEventListener(t, fn) {
      if (!windowListeners.has(t)) windowListeners.set(t, new Set())
      windowListeners.get(t).add(fn)
    },
    removeEventListener(t, fn) { windowListeners.get(t)?.delete(fn) },
    requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length },
    cancelAnimationFrame() {},
    setTimeout(fn, ms) { return globalThis.setTimeout(fn, ms) },
    clearTimeout(id) { globalThis.clearTimeout(id) },
    setInterval(fn, ms) { return globalThis.setInterval(fn, ms) },
    clearInterval(id) { globalThis.clearInterval(id) },
    getComputedStyle(el) {
      return {
        backgroundColor: 'rgb(18, 18, 24)',
        borderTopLeftRadius: el === composer ? '18px' : '0px',
        borderTopWidth: '1px',
        borderTopColor: 'rgba(255,255,255,0.2)',
        boxShadow: '0 1px 2px rgba(0,0,0,.2)',
      }
    },
    matchMedia(q) { return { matches: false, media: q, addEventListener() {}, removeEventListener() {} } },
    localStorage: {
      _m: new Map(),
      getItem(k) { return this._m.has(k) ? this._m.get(k) : null },
      setItem(k, v) { this._m.set(k, String(v)) },
      removeItem(k) { this._m.delete(k) },
    },
  }

  // ── React stub ───────────────────────────────────────────────────────────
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

  // ── module loader + sandbox ──────────────────────────────────────────────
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

  const sandbox = {
    window: windowStub,
    document,
    localStorage: window.localStorage,
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, Map, Set,
    Float32Array, Uint8Array, RegExp, Error, Promise,
    setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    getComputedStyle: window.getComputedStyle,
    performance: { now: () => 0 },
    Intl, AbortController,
    fetch: async (url) => {
      const target = String(url)
      if (target.includes('/api/beautify/suggest')) {
        return { ok: true, json: async () => ({ ok: true, suggestions: ['帮我补上单测并验证边界情况', '顺便更新一下 README 说明'] }) }
      }
      if (target.includes('/api/beautify/context/config')) {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            saved: true,
            config: { enabled: true, threshold: 0.6, cooldownSec: 120, minTokens: 0, skipSubagents: true },
          }),
        }
      }
      if (target.includes('/api/beautify/context/compact')) {
        return { ok: true, json: async () => ({ ok: true, compact: { shadowed: 3, tokens: 1200, summarySeq: 9 } }) }
      }
      if (target.includes('/api/beautify/context')) {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            config: { enabled: true, threshold: 0.6, cooldownSec: 120, minTokens: 0, skipSubagents: true },
            defaults: { threshold: 0.75 },
            focus: '',
            sessions: [{
              id: 'session-root', origin: null, cwd: 'C:/work', used: 90_000, contextWindow: 100_000,
              ratio: 0.9, idle: true, inflight: false, attempts: 1, lastAt: 0, lastError: '', lastCompact: null,
            }],
            engine: { scheduling: true, lastTickAt: 0, lastTrigger: null, compactionAvailable: true, store: 'ctx.json' },
          }),
        }
      }
      return { ok: true, json: async () => ({}) }
    },
  }
  vm.createContext(sandbox)
  vm.runInContext(source, sandbox, { filename: 'client.js' })

  let clock = 0
  const frameErrors = []
  async function step(n = 1, stepMs = 16.7) {
    for (let i = 0; i < n; i++) {
      const queue = rafQueue
      rafQueue = []
      clock += stepMs
      for (const fn of queue) {
        try {
          fn(clock)
        } catch (err) {
          frameErrors.push(err)
        }
      }
    }
    await new Promise(r => setImmediate(r))
  }

  return {
    plugin, document, window, composer, textarea, effortToolbar, effortLabel,
    effortGroup, effortButtons, assistantTurn, clicked,
    windowListeners, step, frameErrors,
    get clock() { return clock },
    set clock(v) { clock = v },
  }
}
