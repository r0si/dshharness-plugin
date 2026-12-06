/**
 * dsh-antigravity-snow — browser half (DeepSeek Harness Cordis client plugin).
 *
 * Adds Antigravity-style 60 FPS snowfall, dendritic corner frost crystals, and
 * smooth accumulating snowdrifts on top of the chat composer, plus a native
 * Settings section (`settings.section` id `antigravity-snow`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-antigravity-snow',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect } = React

    const STORAGE_KEY = 'dsh_antigravity_snow_prefs_v1'
    const DEFAULT_PREFS = {
      enabled: true,
      frost: true,
      drift: true,
      density: 58,
      speed: 1.0,
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return { ...DEFAULT_PREFS }
        return { ...DEFAULT_PREFS, ...JSON.parse(raw) }
      } catch {
        return { ...DEFAULT_PREFS }
      }
    }

    function savePrefs(prefs) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
      } catch {}
    }

    function isDarkMode() {
      const html = document.documentElement
      const body = document.body
      const themeAttr = (html.getAttribute('data-theme') || body?.getAttribute('data-theme') || '').toLowerCase()
      if (themeAttr.includes('dark')) return true
      if (themeAttr.includes('light')) return false
      if (html.classList.contains('dark') || body?.classList.contains('dark')) return true
      const bg = getComputedStyle(body || html).backgroundColor
      const m = bg && bg.match(/\d+/g)
      if (m && m.length >= 3) {
        const luma = (+m[0] * 0.299 + +m[1] * 0.587 + +m[2] * 0.114) / 255
        return luma < 0.5
      }
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    }

    function findComposerBox() {
      const candidates = Array.from(
        document.querySelectorAll('textarea, [contenteditable="true"][role="textbox"], [contenteditable="true"]'),
      ).filter(el => {
        const r = el.getBoundingClientRect()
        return r.width > 220 && r.height >= 20 && r.bottom > window.innerHeight * 0.45
      })
      if (candidates.length === 0) return null
      candidates.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)
      let el = candidates[0]
      let best = el
      for (let i = 0; i < 6 && el && el.parentElement && el.parentElement !== document.body; i++) {
        el = el.parentElement
        const r = el.getBoundingClientRect()
        const st = getComputedStyle(el)
        const radius = parseFloat(st.borderTopLeftRadius) || 0
        const hasBorderOrBg =
          (parseFloat(st.borderTopWidth) > 0 && st.borderTopColor !== 'rgba(0, 0, 0, 0)') ||
          (st.backgroundColor && st.backgroundColor !== 'rgba(0, 0, 0, 0)') ||
          (st.boxShadow && st.boxShadow !== 'none')
        if (r.width > 260 && r.width < window.innerWidth * 0.96 && r.height >= 44 && r.height <= 320 && radius >= 8 && hasBorderOrBg) {
          best = el
        }
      }
      return best
    }

    function drawFrostBranch(ctx, x, y, angle, len, depth, maxDepth, color, alpha) {
      if (depth > maxDepth || len < 2.2) return
      const x2 = x + Math.cos(angle) * len
      const y2 = y + Math.sin(angle) * len

      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = `rgba(${color}, ${alpha * (1 - depth / (maxDepth + 1.5))})`
      ctx.lineWidth = Math.max(0.55, (maxDepth - depth + 1) * 0.42)
      ctx.lineCap = 'round'
      ctx.stroke()

      const steps = depth === 0 ? 4 : 3
      for (let i = 1; i <= steps; i++) {
        const t = i / (steps + 0.4)
        const bx = x + (x2 - x) * t
        const by = y + (y2 - y) * t
        const childLen = len * (0.48 - t * 0.14)
        drawFrostBranch(ctx, bx, by, angle + 0.88, childLen, depth + 1, maxDepth, color, alpha * 0.85)
        drawFrostBranch(ctx, bx, by, angle - 0.88, childLen, depth + 1, maxDepth, color, alpha * 0.85)
      }
    }

    function renderFrostOverlay(canvas, width, height, radius, dark) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const padTop = 14
      canvas.width = Math.ceil(width * dpr)
      canvas.height = Math.ceil((height + padTop) * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height + padTop}px`

      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height + padTop)

      ctx.save()
      ctx.beginPath()
      const r = Math.min(radius, height / 2, width / 2)
      ctx.roundRect(0.5, padTop + 0.5, width - 1, height - 1, r)
      ctx.clip()

      const mistColor = dark ? '148, 206, 255' : '120, 178, 236'
      const corners = [
        { x: width, y: padTop, rad: Math.min(180, width * 0.24), a: dark ? 0.16 : 0.18 },
        { x: width, y: padTop + height, rad: Math.min(130, width * 0.18), a: dark ? 0.10 : 0.12 },
        { x: 0, y: padTop + height, rad: Math.min(140, width * 0.18), a: dark ? 0.12 : 0.14 },
        { x: 0, y: padTop, rad: Math.min(90, width * 0.12), a: dark ? 0.08 : 0.09 },
      ]
      for (const c of corners) {
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rad)
        g.addColorStop(0, `rgba(${mistColor}, ${c.a})`)
        g.addColorStop(0.55, `rgba(${mistColor}, ${c.a * 0.35})`)
        g.addColorStop(1, `rgba(${mistColor}, 0)`)
        ctx.fillStyle = g
        ctx.fillRect(0, padTop, width, height)
      }

      const crystalColor = dark ? '190, 228, 255' : '116, 170, 224'
      const crystalAlpha = dark ? 0.36 : 0.34

      drawFrostBranch(ctx, width - 2, padTop + 2, Math.PI * 0.78, 52, 0, 2, crystalColor, crystalAlpha)
      drawFrostBranch(ctx, width - 18, padTop, Math.PI * 0.62, 34, 0, 2, crystalColor, crystalAlpha * 0.8)
      drawFrostBranch(ctx, width, padTop + 18, Math.PI * 0.92, 38, 0, 2, crystalColor, crystalAlpha * 0.85)

      drawFrostBranch(ctx, 2, padTop + height - 2, -Math.PI * 0.22, 36, 0, 2, crystalColor, crystalAlpha * 0.72)
      drawFrostBranch(ctx, 14, padTop + height, -Math.PI * 0.38, 24, 0, 2, crystalColor, crystalAlpha * 0.55)
      drawFrostBranch(ctx, width - 4, padTop + height - 2, -Math.PI * 0.78, 28, 0, 2, crystalColor, crystalAlpha * 0.6)

      ctx.strokeStyle = dark ? 'rgba(160, 212, 255, 0.22)' : 'rgba(116, 174, 232, 0.32)'
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.roundRect(0.75, padTop + 0.75, width - 1.5, height - 1.5, r)
      ctx.stroke()

      ctx.restore()
    }

    function createFlake(i, total, viewW, viewH) {
      const ratio = i / Math.max(1, total)
      const layer = ratio < 0.48 ? 0 : ratio < 0.82 ? 1 : 2
      return {
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: layer === 0 ? 1.1 + Math.random() * 0.7 : layer === 1 ? 1.7 + Math.random() * 0.9 : 2.4 + Math.random() * 1.2,
        vy: layer === 0 ? 16 + Math.random() * 12 : layer === 1 ? 28 + Math.random() * 16 : 44 + Math.random() * 18,
        vx: (Math.random() - 0.35) * (layer === 0 ? 6 : layer === 1 ? 11 : 16),
        swayAmp: layer === 0 ? 6 : layer === 1 ? 11 : 16,
        swayFreq: 0.5 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.28 + Math.random() * 0.16 : layer === 1 ? 0.42 + Math.random() * 0.2 : 0.58 + Math.random() * 0.22,
      }
    }

    function startSnowEngine(getPrefs, onPrefsChange) {
      let disposed = false
      let rafId = 0

      const snowCanvas = document.createElement('canvas')
      snowCanvas.id = 'dsh-antigravity-snow-canvas'
      Object.assign(snowCanvas.style, {
        position: 'fixed',
        inset: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '2147483640',
      })

      const frostCanvas = document.createElement('canvas')
      frostCanvas.id = 'dsh-antigravity-frost-canvas'
      Object.assign(frostCanvas.style, {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483641',
        display: 'none',
      })

      const driftCanvas = document.createElement('canvas')
      driftCanvas.id = 'dsh-antigravity-drift-canvas'
      Object.assign(driftCanvas.style, {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483642',
        display: 'none',
      })

      const toggleBtn = document.createElement('button')
      toggleBtn.type = 'button'
      toggleBtn.title = 'Toggle Antigravity Snow (Ctrl+Shift+S)'
      Object.assign(toggleBtn.style, {
        position: 'fixed',
        right: '14px',
        bottom: '10px',
        zIndex: '2147483645',
        fontSize: '11px',
        lineHeight: '1',
        padding: '4px 8px',
        borderRadius: '999px',
        border: '1px solid rgba(130, 175, 225, 0.28)',
        background: 'rgba(128, 168, 216, 0.10)',
        color: 'rgba(130, 170, 215, 0.78)',
        backdropFilter: 'blur(6px)',
        cursor: 'pointer',
        opacity: '0.26',
        transition: 'opacity 160ms ease',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      })
      const onEnter = () => { toggleBtn.style.opacity = '0.95' }
      const onLeave = () => { toggleBtn.style.opacity = '0.26' }
      const onToggleClick = () => {
        const cur = getPrefs()
        onPrefsChange({ ...cur, enabled: !cur.enabled })
      }
      const onKeyDown = e => {
        if (e.ctrlKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
          e.preventDefault()
          const cur = getPrefs()
          onPrefsChange({ ...cur, enabled: !cur.enabled })
        }
      }
      toggleBtn.addEventListener('mouseenter', onEnter)
      toggleBtn.addEventListener('mouseleave', onLeave)
      toggleBtn.addEventListener('click', onToggleClick)
      window.addEventListener('keydown', onKeyDown)

      document.body.appendChild(snowCanvas)
      document.body.appendChild(frostCanvas)
      document.body.appendChild(driftCanvas)
      document.body.appendChild(toggleBtn)

      let viewW = window.innerWidth
      let viewH = window.innerHeight
      let dpr = Math.min(window.devicePixelRatio || 1, 2)

      const resizeSnow = () => {
        viewW = window.innerWidth
        viewH = window.innerHeight
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        snowCanvas.width = Math.ceil(viewW * dpr)
        snowCanvas.height = Math.ceil(viewH * dpr)
      }
      resizeSnow()
      window.addEventListener('resize', resizeSnow)

      let flakes = []
      const syncFlakeCount = target => {
        if (flakes.length === target) return
        if (flakes.length < target) {
          for (let i = flakes.length; i < target; i++) {
            flakes.push(createFlake(i, target, viewW, viewH))
          }
        } else {
          flakes.length = target
        }
      }

      const DRIFT_BINS = 72
      const drift = new Float32Array(DRIFT_BINS)
      for (let i = 0; i < DRIFT_BINS; i++) {
        const edge = Math.sin((i / (DRIFT_BINS - 1)) * Math.PI)
        drift[i] = (0.7 + 0.5 * Math.sin(i * 0.45)) * edge
      }
      let driftDirty = true

      function depositDrift(normX, amount) {
        const center = Math.floor(normX * (DRIFT_BINS - 1))
        for (let offset = -3; offset <= 3; offset++) {
          const idx = center + offset
          if (idx <= 0 || idx >= DRIFT_BINS - 1) continue
          const w = Math.exp(-(offset * offset) / 3.2)
          drift[idx] = Math.min(7.5, drift[idx] + amount * w)
        }
        for (let i = 1; i < DRIFT_BINS - 1; i++) {
          drift[i] = drift[i] * 0.92 + (drift[i - 1] + drift[i + 1]) * 0.04
        }
        driftDirty = true
      }

      function drawDrift(rect, radius, dark) {
        const padTop = 14
        const w = rect.width
        const h = padTop + 8
        if (driftCanvas.width !== Math.ceil(w * dpr) || driftCanvas.height !== Math.ceil(h * dpr)) {
          driftCanvas.width = Math.ceil(w * dpr)
          driftCanvas.height = Math.ceil(h * dpr)
          driftCanvas.style.width = `${w}px`
          driftCanvas.style.height = `${h}px`
        }
        const ctx = driftCanvas.getContext('2d')
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        const inset = Math.min(radius * 0.72, 22)
        const span = Math.max(1, w - inset * 2)
        const baseY = padTop + 1

        ctx.beginPath()
        ctx.moveTo(inset, baseY)
        for (let i = 0; i < DRIFT_BINS; i++) {
          const t = i / (DRIFT_BINS - 1)
          const x = inset + t * span
          const taper = Math.sin(t * Math.PI)
          const y = baseY - drift[i] * Math.pow(taper, 0.45)
          if (i === 0) ctx.lineTo(x, y)
          else {
            const prevT = (i - 1) / (DRIFT_BINS - 1)
            const prevX = inset + prevT * span
            const prevY = baseY - drift[i - 1] * Math.pow(Math.sin(prevT * Math.PI), 0.45)
            ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2)
          }
        }
        ctx.lineTo(inset + span, baseY)
        ctx.closePath()

        const fillGrad = ctx.createLinearGradient(0, baseY - 8, 0, baseY + 1)
        if (dark) {
          fillGrad.addColorStop(0, 'rgba(225, 242, 255, 0.72)')
          fillGrad.addColorStop(1, 'rgba(155, 204, 245, 0.25)')
        } else {
          fillGrad.addColorStop(0, 'rgba(240, 248, 255, 0.92)')
          fillGrad.addColorStop(1, 'rgba(170, 208, 245, 0.42)')
        }
        ctx.fillStyle = fillGrad
        ctx.fill()

        ctx.strokeStyle = dark ? 'rgba(180, 224, 255, 0.65)' : 'rgba(126, 178, 232, 0.68)'
        ctx.lineWidth = 1.15
        ctx.stroke()
        driftDirty = false
      }

      let cachedBoxRect = null
      let cachedFrostKey = ''
      let lastBoxScan = 0
      let lastTime = performance.now()
      const snowCtx = snowCanvas.getContext('2d')

      function syncVisibility(prefs) {
        toggleBtn.textContent = prefs.enabled ? '❄ Hide snow' : '❄ Snow'
        snowCanvas.style.display = prefs.enabled ? 'block' : 'none'
        if (!prefs.enabled) {
          frostCanvas.style.display = 'none'
          driftCanvas.style.display = 'none'
        } else {
          if (!prefs.frost) frostCanvas.style.display = 'none'
          if (!prefs.drift) driftCanvas.style.display = 'none'
        }
      }

      function tick(now) {
        if (disposed) return
        rafId = requestAnimationFrame(tick)
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        lastTime = now

        const prefs = getPrefs()
        syncVisibility(prefs)
        if (!prefs.enabled) return

        syncFlakeCount(Math.max(10, Math.min(140, Math.round(prefs.density || 58))))
        const speedMul = Math.max(0.3, Math.min(2.5, Number(prefs.speed) || 1.0))
        const dark = isDarkMode()

        if (now - lastBoxScan > 250) {
          lastBoxScan = now
          const box = findComposerBox()
          if (box && (prefs.frost || prefs.drift)) {
            const rect = box.getBoundingClientRect()
            const radius = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 18
            cachedBoxRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height, radius }
            const padTop = 14
            if (prefs.frost) {
              frostCanvas.style.left = `${rect.left}px`
              frostCanvas.style.top = `${rect.top - padTop}px`
              frostCanvas.style.display = 'block'
              const key = `${Math.round(rect.width)}x${Math.round(rect.height)}:${Math.round(radius)}:${dark}`
              if (key !== cachedFrostKey) {
                cachedFrostKey = key
                renderFrostOverlay(frostCanvas, rect.width, rect.height, radius, dark)
                driftDirty = true
              }
            } else {
              frostCanvas.style.display = 'none'
            }
            if (prefs.drift) {
              driftCanvas.style.left = `${rect.left}px`
              driftCanvas.style.top = `${rect.top - padTop}px`
              driftCanvas.style.display = 'block'
            } else {
              driftCanvas.style.display = 'none'
            }
          } else {
            cachedBoxRect = null
            frostCanvas.style.display = 'none'
            driftCanvas.style.display = 'none'
          }
        }

        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        snowCtx.clearRect(0, 0, viewW, viewH)

        const tSec = now / 1000
        const breeze = Math.sin(tSec * 0.35) * 10
        const rgb = dark ? '214, 234, 255' : '118, 174, 230'

        for (const f of flakes) {
          const prevY = f.y
          f.y += f.vy * speedMul * dt
          f.x += (f.vx + breeze * 0.35 + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp) * dt

          if (
            prefs.drift &&
            cachedBoxRect &&
            prevY <= cachedBoxRect.top &&
            f.y >= cachedBoxRect.top &&
            f.x >= cachedBoxRect.left + 12 &&
            f.x <= cachedBoxRect.left + cachedBoxRect.width - 12
          ) {
            const normX = (f.x - cachedBoxRect.left) / cachedBoxRect.width
            depositDrift(normX, 0.32 * (f.r / 2.2))
            f.y = -6 - Math.random() * 14
            f.x = Math.random() * viewW
            continue
          }

          if (f.y > viewH + 8) {
            f.y = -6 - Math.random() * 12
            f.x = Math.random() * viewW
          }
          if (f.x < -10) f.x = viewW + 8
          if (f.x > viewW + 10) f.x = -8

          const topFade = Math.min(1, Math.max(0, (f.y + 4) / 36))
          const bottomFade = Math.min(1, Math.max(0, (viewH - f.y) / 40))
          const a = f.alpha * topFade * bottomFade
          if (a <= 0.01) continue

          const grad = snowCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.45)
          grad.addColorStop(0, `rgba(${rgb}, ${a})`)
          grad.addColorStop(0.55, `rgba(${rgb}, ${a * 0.65})`)
          grad.addColorStop(1, `rgba(${rgb}, 0)`)
          snowCtx.fillStyle = grad
          snowCtx.beginPath()
          snowCtx.arc(f.x, f.y, f.r * 1.45, 0, Math.PI * 2)
          snowCtx.fill()
        }

        if (prefs.drift && cachedBoxRect && driftDirty) {
          drawDrift(cachedBoxRect, cachedBoxRect.radius, dark)
        }
      }

      rafId = requestAnimationFrame(tick)

      return () => {
        disposed = true
        cancelAnimationFrame(rafId)
        window.removeEventListener('resize', resizeSnow)
        window.removeEventListener('keydown', onKeyDown)
        toggleBtn.removeEventListener('mouseenter', onEnter)
        toggleBtn.removeEventListener('mouseleave', onLeave)
        toggleBtn.removeEventListener('click', onToggleClick)
        snowCanvas.remove()
        frostCanvas.remove()
        driftCanvas.remove()
        toggleBtn.remove()
      }
    }

    // Shared reactive prefs store so Settings UI and Canvas engine stay in sync
    let currentPrefs = loadPrefs()
    const listeners = new Set()
    function updatePrefs(next) {
      currentPrefs = { ...DEFAULT_PREFS, ...next }
      savePrefs(currentPrefs)
      for (const fn of listeners) fn(currentPrefs)
    }

    function SettingsPage() {
      const [prefs, setPrefs] = useState(currentPrefs)
      useEffect(() => {
        listeners.add(setPrefs)
        return () => listeners.delete(setPrefs)
      }, [])

      const rowStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle, rgba(128,128,128,0.2))',
        marginBottom: '10px',
      }

      const toggle = (key, title, desc) =>
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, title),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, desc),
          ),
          h('input', {
            type: 'checkbox',
            checked: !!prefs[key],
            onChange: e => updatePrefs({ ...prefs, [key]: e.target.checked }),
            style: { width: '16px', height: '16px', cursor: 'pointer' },
          }),
        )

      return h('div', { style: { padding: '20px', maxWidth: '560px' } },
        h('h2', { style: { fontSize: '18px', fontWeight: 600, marginBottom: '6px' } }, '❄️ Antigravity Snow'),
        h('p', { style: { fontSize: '13px', opacity: 0.72, marginBottom: '18px' } },
          'Antigravity 风格冬季飘雪、输入框冰晶霜花与顶部积雪特效（快捷键 Ctrl+Shift+S 快速切换）。',
        ),
        toggle('enabled', '开启冬季飘雪特效', '全窗口 60 FPS 柔光圆点飘雪'),
        toggle('frost', '输入框冰晶霜花', '在聊天输入框四角绘制柔和的枝状冰霜晶体'),
        toggle('drift', '输入框顶边积雪', '雪花落到输入框顶部时自动平滑堆积雪丘'),
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `雪花密度：${prefs.density}`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, '调节屏幕中同时飘落的雪花数量'),
          ),
          h('input', {
            type: 'range',
            min: 20,
            max: 120,
            step: 2,
            value: prefs.density,
            onChange: e => updatePrefs({ ...prefs, density: Number(e.target.value) }),
            style: { width: '140px' },
          }),
        ),
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `飘落速度：${Number(prefs.speed).toFixed(1)}x`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, '调节雪花下落速度'),
          ),
          h('input', {
            type: 'range',
            min: 0.4,
            max: 2.0,
            step: 0.1,
            value: prefs.speed,
            onChange: e => updatePrefs({ ...prefs, speed: Number(e.target.value) }),
            style: { width: '140px' },
          }),
        ),
      )
    }

    const inject = ['slots']

    function apply(ctx) {
      ctx.effect(() => {
        if (!document.body) return () => {}
        return startSnowEngine(() => currentPrefs, updatePrefs)
      }, 'antigravity-snow: canvas overlay')

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'antigravity-snow',
        order: 85,
        label: () => '❄️ 冬季飘雪',
      }, () => h(SettingsPage)))
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'antigravity-snow'
    return module.exports
  },
})
