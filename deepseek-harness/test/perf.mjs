/**
 * Per-frame cost benchmark for client.js.
 *
 * Loads the plugin through the shared dom-stub, clicks through every theme card,
 * then measures steady-state frames (warm-up excluded) and reports JS time plus
 * the canvas/DOM work each frame issues:
 *
 *   ms/f    — wall-clock milliseconds per animation frame (stub canvas, JS path only)
 *   ops/f   — 2D-context operations (paths, fills, strokes, transforms, images)
 *   grad/f  — gradient objects allocated per frame
 *   ctxW/f  — 2D-context property writes (fillStyle, globalAlpha, …)
 *   domW/f  — inline-style DOM writes per frame
 *   save/f  — save()/restore() pairs per frame
 *
 * Usage: node test/perf.mjs [--frames N] [--json]
 */
import { createEnv, resetStats, stats } from './dom-stub.mjs'

const argv = process.argv.slice(2)
const argOf = (name, fallback) => {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : fallback
}
const FRAMES = argOf('--frames', 240)
const JSON_OUT = argv.includes('--json')

const env = createEnv()
const plugin = env.plugin
if (!plugin) {
  console.error('plugin did not register')
  process.exit(1)
}

const effects = []
const sections = []
const ctx = {
  effect(fn) { const d = fn(); effects.push(d) },
  theme: { overrideTokens() { return () => {} } },
  slots: {
    inject(name, fn) { fn() },
    register(info, render) { sections.push({ info, render }) },
  },
}
plugin.mod.apply(ctx)

const tree = sections[0].render()

// Theme cards are the only left-aligned titled buttons in the panel; every other
// button (surge trigger, wallpaper reset, …) has no textAlign and is skipped.
function collectThemeCards(root) {
  const out = []
  ;(function walk(node) {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach(walk)
    const p = node.props
    if (node.type === 'button' && p && typeof p.onClick === 'function' && p.style && p.style.textAlign === 'left' && p.title) out.push(node)
    if (node.children) node.children.forEach(walk)
  })(root)
  return out
}

// If the settings panel uses category tabs, switch to the "全部" tab first so every theme is benchmarked.
function findAllTab(root) {
  let hit = null
  ;(function walk(node) {
    if (hit || !node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach(walk)
    if (node.type === 'button' && node.props && typeof node.props.onClick === 'function' && Array.isArray(node.children) && typeof node.children[0] === 'string' && node.children[0].startsWith('全部')) {
      hit = node
      return
    }
    if (node.children) node.children.forEach(walk)
  })(root)
  return hit
}

let rendered = typeof tree.type === 'function' ? tree.type(tree.props) : tree
const allTab = findAllTab(rendered)
if (allTab) {
  allTab.props.onClick()
  rendered = typeof tree.type === 'function' ? tree.type(tree.props) : tree
}
const themeCards = collectThemeCards(rendered)
if (!themeCards.length) {
  console.error('no theme cards found in the settings panel')
  process.exit(1)
}

const now = () => Number(process.hrtime.bigint() / 1000n) / 1000

async function measureSetup() {
  // pointer interaction on: the glow follows the cursor, the worst steady case
  for (const fn of env.windowListeners.get('pointermove') || []) fn({ clientX: 480, clientY: 320 })
  for (const fn of env.windowListeners.get('pointerdown') || []) fn({ clientX: 480, clientY: 320, button: 0 })
}

function label(card, i) {
  const t = String(card.props.title || '')
  return t.split('·')[0].trim().slice(0, 12) || `theme-${i}`
}

const BATCHES = 3

const rows = []
for (let i = 0; i < themeCards.length; i++) {
  themeCards[i].props.onClick()
  await env.step(40) // warm-up: settle theme fade, sprite caches, layout scan
  await measureSetup()
  // Three measured batches: the fastest one is the cleanest estimate of the
  // steady-state cost (later batches still show cache/GC noise).
  let best = null
  for (let b = 0; b < BATCHES; b++) {
    resetStats()
    const t0 = now()
    await env.step(FRAMES)
    const elapsed = now() - t0
    const snapshot = { ...stats }
    if (!best || elapsed < best.elapsed) best = { elapsed, snapshot }
  }
  const f = FRAMES
  const s = best.snapshot
  rows.push({
    theme: label(themeCards[i], i),
    ms: best.elapsed / f,
    ops: (s.pathOps + s.fill + s.stroke + s.transformOps + s.drawImage + s.clearRects) / f,
    grad: s.gradients / f,
    ctxW: s.ctxProps / f,
    domW: s.domWrites / f,
    save: s.saves / f,
  })
}

for (const d of effects) if (typeof d === 'function') d()

const avg = key => rows.reduce((s, r) => s + r[key], 0) / rows.length
const total = { ms: avg('ms'), ops: avg('ops'), grad: avg('grad'), ctxW: avg('ctxW'), domW: avg('domW'), save: avg('save') }

if (JSON_OUT) {
  console.log(JSON.stringify({ frames: FRAMES, themes: rows, average: total }, null, 2))
} else {
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`${pad('theme', 14)}${pad('ms/f', 8)}${pad('ops/f', 8)}${pad('grad/f', 9)}${pad('ctxW/f', 9)}${pad('domW/f', 9)}save/f`)
  for (const r of rows) {
    console.log(`${pad(r.theme, 14)}${pad(r.ms.toFixed(2), 8)}${pad(r.ops.toFixed(0), 8)}${pad(r.grad.toFixed(1), 9)}${pad(r.ctxW.toFixed(0), 9)}${pad(r.domW.toFixed(2), 9)}${r.save.toFixed(0)}`)
  }
  console.log(`${pad('AVERAGE', 14)}${pad(total.ms.toFixed(2), 8)}${pad(total.ops.toFixed(0), 8)}${pad(total.grad.toFixed(1), 9)}${pad(total.ctxW.toFixed(0), 9)}${pad(total.domW.toFixed(2), 9)}${total.save.toFixed(0)}`)
}
