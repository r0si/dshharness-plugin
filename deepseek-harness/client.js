/**
 * dsh-antigravity-snow — browser half (DeepSeek Harness Cordis client plugin).
 *
 * Adds Antigravity-style 60 FPS seasonal visual themes (Winter Snow, Christmas,
 * Halloween, Spring Sakura, Autumn Leaves, Lunar New Year) with bespoke Canvas 2D
 * particles, composer corner decorations, and top-edge effects, plus a native
 * Settings section (`settings.section` id `antigravity-snow`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-antigravity-snow',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect } = React

    const STORAGE_KEY = 'dsh_antigravity_snow_prefs_v2'
    const THEMES = [
      { id: 'auto', icon: '✨', name: '自动匹配', desc: '根据当前季节与节日自动切换（春节/圣诞/万圣/四季）', accent: '#60a5fa' },
      { id: 'winter', icon: '❄️', name: '冬季飘雪', desc: 'Antigravity 同款柔雪、枝状冰晶与顶部积雪', accent: '#7ab8f5' },
      { id: 'christmas', icon: '🎄', name: '圣诞节', desc: '飘雪 + 暖金星光、松枝浆果与顶部圣诞彩灯', accent: '#e56b6f' },
      { id: 'halloween', icon: '🎃', name: '万圣节', desc: '幽紫暖橙浮尘、微光蝙蝠与角落精致蛛网', accent: '#f59e0b' },
      { id: 'sakura', icon: '🌸', name: '春日樱花', desc: '轻盈旋转飘落的樱花花瓣与柔粉角饰', accent: '#f472b6' },
      { id: 'summer', icon: '🌟', name: '夏夜萤火', desc: '夏夜微光萤火虫与柔和青金微光角饰', accent: '#4ade80' },
      { id: 'autumn', icon: '🍁', name: '秋日落叶', desc: '暖金枫叶随风飘落与秋日暖光边框', accent: '#ea580c' },
      { id: 'lunar', icon: '🏮', name: '新春佳节', desc: '流金星火、暖红金光晕与迷你宫灯角饰', accent: '#ef4444' },
    ]
    const THEME_MAP = Object.fromEntries(THEMES.map(t => [t.id, t]))

    function getLunarMonthDay(date) {
      try {
        const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(date)
        const mRaw = parts.find(p => p.type === 'month')?.value || ''
        const dRaw = parts.find(p => p.type === 'day')?.value || ''
        const month = parseInt(mRaw, 10)
        const day = parseInt(dRaw, 10)
        if (!Number.isNaN(month) && !Number.isNaN(day)) return { month, day }
      } catch {}
      return null
    }

    function resolveAutoTheme(date = new Date()) {
      const m = date.getMonth() + 1
      const d = date.getDate()

      // 1. Chinese Lunar New Year: 腊月廿三 ~ 正月十五 (元宵)
      const lunar = getLunarMonthDay(date)
      if (lunar && ((lunar.month === 12 && lunar.day >= 23) || (lunar.month === 1 && lunar.day <= 15))) {
        return 'lunar'
      }
      // 2. Christmas: Dec 18 – Dec 26
      if (m === 12 && d >= 18 && d <= 26) return 'christmas'
      // 3. Halloween: Oct 24 – Nov 2
      if ((m === 10 && d >= 24) || (m === 11 && d <= 2)) return 'halloween'

      // 4. Seasons fallback
      if (m >= 3 && m <= 5) return 'sakura'
      if (m >= 6 && m <= 8) return 'summer'
      if (m >= 9 && m <= 11) return 'autumn'
      return 'winter'
    }

    function resolveEffectiveTheme(themeId, date = new Date()) {
      if (themeId === 'auto' || !THEME_MAP[themeId]) return resolveAutoTheme(date)
      return themeId
    }

    const DEFAULT_PREFS = {
      enabled: true,
      theme: 'auto',
      frost: true,
      drift: true,
      density: 58,
      speed: 1.0,
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dsh_antigravity_snow_prefs_v1')
        if (!raw) return { ...DEFAULT_PREFS }
        const parsed = JSON.parse(raw)
        const theme = THEME_MAP[parsed.theme] ? parsed.theme : DEFAULT_PREFS.theme
        return { ...DEFAULT_PREFS, ...parsed, theme }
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

    // ── Corner Artwork Helpers ──────────────────────────────────────────────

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

    function drawSpiderWeb(ctx, cx, cy, startAngle, endAngle, maxR, spokes, rings, color) {
      ctx.save()
      ctx.strokeStyle = color
      ctx.lineWidth = 0.8
      const angles = []
      for (let i = 0; i <= spokes; i++) {
        const a = startAngle + ((endAngle - startAngle) * i) / spokes
        angles.push(a)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR)
        ctx.stroke()
      }
      for (let r = 1; r <= rings; r++) {
        const rad = (maxR * r) / (rings + 0.35)
        ctx.beginPath()
        for (let i = 0; i < angles.length - 1; i++) {
          const a1 = angles[i]
          const a2 = angles[i + 1]
          const x1 = cx + Math.cos(a1) * rad
          const y1 = cy + Math.sin(a1) * rad
          const x2 = cx + Math.cos(a2) * rad
          const y2 = cy + Math.sin(a2) * rad
          const midA = (a1 + a2) / 2
          const sag = rad * 0.86
          const mx = cx + Math.cos(midA) * sag
          const my = cy + Math.sin(midA) * sag
          if (i === 0) ctx.moveTo(x1, y1)
          ctx.quadraticCurveTo(mx, my, x2, y2)
        }
        ctx.stroke()
      }
      ctx.restore()
    }

    function drawPineSprig(ctx, x, y, angle, len, dark) {
      ctx.save()
      const x2 = x + Math.cos(angle) * len
      const y2 = y + Math.sin(angle) * len
      ctx.strokeStyle = dark ? 'rgba(72, 168, 112, 0.48)' : 'rgba(34, 120, 74, 0.42)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      ctx.stroke()

      const needles = 10
      for (let i = 1; i <= needles; i++) {
        const t = i / (needles + 0.5)
        const bx = x + (x2 - x) * t
        const by = y + (y2 - y) * t
        const nLen = 9 * (1 - t * 0.35)
        ctx.lineWidth = 0.85
        for (const side of [-1, 1]) {
          const na = angle + side * 0.72
          ctx.beginPath()
          ctx.moveTo(bx, by)
          ctx.lineTo(bx + Math.cos(na) * nLen, by + Math.sin(na) * nLen)
          ctx.stroke()
        }
      }
      // Holly berries near the base
      const berryCol = dark ? 'rgba(244, 88, 96, 0.78)' : 'rgba(215, 52, 62, 0.72)'
      ctx.fillStyle = berryCol
      for (const [dx, dy] of [[4, 3], [8, 1], [6, 7]]) {
        const rx = x + Math.cos(angle) * dx - Math.sin(angle) * dy
        const ry = y + Math.sin(angle) * dx + Math.cos(angle) * dy
        ctx.beginPath()
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    function drawSakuraTwig(ctx, x, y, angle, len, dark) {
      ctx.save()
      const x2 = x + Math.cos(angle) * len
      const y2 = y + Math.sin(angle) * len
      ctx.strokeStyle = dark ? 'rgba(196, 146, 162, 0.42)' : 'rgba(136, 94, 108, 0.34)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 - 4, x2, y2)
      ctx.stroke()

      const blossomPts = [0.35, 0.68, 0.95]
      for (const t of blossomPts) {
        const bx = x + (x2 - x) * t
        const by = y + (y2 - y) * t - Math.sin(t * Math.PI) * 3
        ctx.fillStyle = dark ? 'rgba(255, 192, 218, 0.55)' : 'rgba(244, 143, 177, 0.55)'
        for (let p = 0; p < 5; p++) {
          const pa = (p * Math.PI * 2) / 5
          ctx.beginPath()
          ctx.ellipse(bx + Math.cos(pa) * 3.2, by + Math.sin(pa) * 3.2, 2.6, 1.5, pa, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = dark ? 'rgba(255, 232, 180, 0.7)' : 'rgba(230, 160, 110, 0.65)'
        ctx.beginPath()
        ctx.arc(bx, by, 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    function drawMiniLantern(ctx, x, y, dark) {
      ctx.save()
      // String
      ctx.strokeStyle = dark ? 'rgba(255, 214, 120, 0.55)' : 'rgba(202, 138, 4, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y - 8)
      ctx.lineTo(x, y)
      ctx.stroke()
      // Soft lantern glow
      const glow = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 18)
      glow.addColorStop(0, dark ? 'rgba(255, 120, 75, 0.35)' : 'rgba(239, 68, 68, 0.24)')
      glow.addColorStop(1, 'rgba(239, 68, 68, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y + 6, 18, 0, Math.PI * 2)
      ctx.fill()
      // Lantern body
      ctx.fillStyle = dark ? 'rgba(239, 68, 68, 0.78)' : 'rgba(220, 38, 38, 0.72)'
      ctx.beginPath()
      ctx.ellipse(x, y + 6, 5.5, 6.5, 0, 0, Math.PI * 2)
      ctx.fill()
      // Gold caps & tassel
      ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.85)' : 'rgba(217, 119, 6, 0.8)'
      ctx.fillRect(x - 2.5, y - 1, 5, 1.6)
      ctx.fillRect(x - 2.5, y + 11.8, 5, 1.6)
      ctx.strokeStyle = dark ? 'rgba(253, 224, 71, 0.65)' : 'rgba(217, 119, 6, 0.6)'
      ctx.beginPath()
      ctx.moveTo(x, y + 13.4)
      ctx.lineTo(x, y + 18)
      ctx.stroke()
      ctx.restore()
    }

    function renderCornerOverlay(canvas, width, height, radius, dark, themeId) {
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

      const palettes = {
        winter: { mist: dark ? '148, 206, 255' : '120, 178, 236', rim: dark ? 'rgba(160, 212, 255, 0.24)' : 'rgba(116, 174, 232, 0.34)' },
        christmas: { mist: dark ? '250, 204, 120' : '220, 165, 95', rim: dark ? 'rgba(248, 196, 112, 0.28)' : 'rgba(202, 138, 60, 0.34)' },
        halloween: { mist: dark ? '192, 112, 255' : '168, 85, 247', rim: dark ? 'rgba(245, 158, 11, 0.30)' : 'rgba(217, 119, 6, 0.34)' },
        sakura: { mist: dark ? '249, 168, 212' : '244, 143, 177', rim: dark ? 'rgba(249, 168, 212, 0.26)' : 'rgba(236, 120, 164, 0.34)' },
        summer: { mist: dark ? '134, 239, 172' : '74, 222, 128', rim: dark ? 'rgba(134, 239, 172, 0.24)' : 'rgba(34, 197, 94, 0.30)' },
        autumn: { mist: dark ? '251, 146, 60' : '234, 118, 42', rim: dark ? 'rgba(251, 146, 60, 0.26)' : 'rgba(217, 119, 6, 0.32)' },
        lunar: { mist: dark ? '248, 113, 113' : '239, 68, 68', rim: dark ? 'rgba(251, 191, 36, 0.32)' : 'rgba(217, 119, 6, 0.36)' },
      }
      const pal = palettes[themeId] || palettes.winter

      const corners = [
        { x: width, y: padTop, rad: Math.min(180, width * 0.24), a: dark ? 0.16 : 0.17 },
        { x: width, y: padTop + height, rad: Math.min(130, width * 0.18), a: dark ? 0.10 : 0.11 },
        { x: 0, y: padTop + height, rad: Math.min(140, width * 0.18), a: dark ? 0.12 : 0.13 },
        { x: 0, y: padTop, rad: Math.min(95, width * 0.13), a: dark ? 0.08 : 0.09 },
      ]
      for (const c of corners) {
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rad)
        g.addColorStop(0, `rgba(${pal.mist}, ${c.a})`)
        g.addColorStop(0.55, `rgba(${pal.mist}, ${c.a * 0.35})`)
        g.addColorStop(1, `rgba(${pal.mist}, 0)`)
        ctx.fillStyle = g
        ctx.fillRect(0, padTop, width, height)
      }

      if (themeId === 'winter') {
        const crystalColor = dark ? '190, 228, 255' : '116, 170, 224'
        const crystalAlpha = dark ? 0.36 : 0.34
        drawFrostBranch(ctx, width - 2, padTop + 2, Math.PI * 0.78, 52, 0, 2, crystalColor, crystalAlpha)
        drawFrostBranch(ctx, width - 18, padTop, Math.PI * 0.62, 34, 0, 2, crystalColor, crystalAlpha * 0.8)
        drawFrostBranch(ctx, width, padTop + 18, Math.PI * 0.92, 38, 0, 2, crystalColor, crystalAlpha * 0.85)
        drawFrostBranch(ctx, 2, padTop + height - 2, -Math.PI * 0.22, 36, 0, 2, crystalColor, crystalAlpha * 0.72)
        drawFrostBranch(ctx, 14, padTop + height, -Math.PI * 0.38, 24, 0, 2, crystalColor, crystalAlpha * 0.55)
        drawFrostBranch(ctx, width - 4, padTop + height - 2, -Math.PI * 0.78, 28, 0, 2, crystalColor, crystalAlpha * 0.6)
      } else if (themeId === 'christmas') {
        drawPineSprig(ctx, width - 4, padTop + 4, Math.PI * 0.82, 46, dark)
        drawPineSprig(ctx, width - 10, padTop + 2, Math.PI * 0.62, 32, dark)
        drawPineSprig(ctx, 4, padTop + height - 4, -Math.PI * 0.18, 36, dark)
      } else if (themeId === 'halloween') {
        const webCol = dark ? 'rgba(216, 180, 254, 0.32)' : 'rgba(126, 86, 178, 0.28)'
        drawSpiderWeb(ctx, width, padTop, Math.PI * 0.5, Math.PI, 62, 5, 4, webCol)
        drawSpiderWeb(ctx, 0, padTop + height, -Math.PI * 0.5, 0, 44, 4, 3, webCol)
      } else if (themeId === 'sakura') {
        drawSakuraTwig(ctx, width - 2, padTop + 4, Math.PI * 0.82, 52, dark)
        drawSakuraTwig(ctx, 2, padTop + height - 4, -Math.PI * 0.16, 40, dark)
      } else if (themeId === 'summer') {
        const spots = [
          [width - 14, padTop + 12, 3.2],
          [width - 28, padTop + 18, 2.1],
          [width - 10, padTop + 28, 1.8],
          [14, padTop + height - 12, 2.8],
          [28, padTop + height - 8, 1.9],
        ]
        const rgb = dark ? '190, 242, 100' : '34, 197, 94'
        for (const [sx, sy, sr] of spots) drawGlowingDot(ctx, sx, sy, sr, rgb, dark ? 0.55 : 0.42)
      } else if (themeId === 'autumn') {
        // Warm corner leaf silhouettes
        const cols = dark
          ? ['rgba(251, 146, 60, 0.45)', 'rgba(245, 158, 11, 0.42)', 'rgba(239, 68, 68, 0.38)']
          : ['rgba(217, 119, 6, 0.38)', 'rgba(194, 65, 12, 0.34)', 'rgba(180, 83, 9, 0.32)']
        const pts = [
          [width - 14, padTop + 12, 0.4, 7, cols[0]],
          [width - 28, padTop + 8, 1.2, 5.5, cols[1]],
          [width - 10, padTop + 26, -0.5, 5, cols[2]],
          [14, padTop + height - 10, -0.4, 6, cols[1]],
          [26, padTop + height - 6, 0.3, 4.5, cols[0]],
        ]
        for (const [lx, ly, rot, s, c] of pts) {
          ctx.save()
          ctx.translate(lx, ly)
          ctx.rotate(rot)
          ctx.fillStyle = c
          ctx.beginPath()
          ctx.moveTo(0, -s)
          ctx.quadraticCurveTo(s * 0.85, -s * 0.2, 0, s)
          ctx.quadraticCurveTo(-s * 0.85, -s * 0.2, 0, -s)
          ctx.fill()
          ctx.restore()
        }
      } else if (themeId === 'lunar') {
        drawMiniLantern(ctx, width - 16, padTop + 10, dark)
        drawMiniLantern(ctx, 16, padTop + 10, dark)
      }

      ctx.strokeStyle = pal.rim
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.roundRect(0.75, padTop + 0.75, width - 1.5, height - 1.5, r)
      ctx.stroke()

      ctx.restore()
    }

    // ── Particle Factory & Renderers ────────────────────────────────────────

    function createParticle(i, total, viewW, viewH, themeId) {
      const ratio = i / Math.max(1, total)
      const layer = ratio < 0.48 ? 0 : ratio < 0.82 ? 1 : 2
      const base = {
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: layer === 0 ? 1.1 + Math.random() * 0.7 : layer === 1 ? 1.7 + Math.random() * 0.9 : 2.4 + Math.random() * 1.2,
        vy: layer === 0 ? 16 + Math.random() * 12 : layer === 1 ? 28 + Math.random() * 16 : 44 + Math.random() * 18,
        vx: (Math.random() - 0.35) * (layer === 0 ? 6 : layer === 1 ? 11 : 16),
        swayAmp: layer === 0 ? 6 : layer === 1 ? 11 : 16,
        swayFreq: 0.5 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.2,
        alpha: layer === 0 ? 0.28 + Math.random() * 0.16 : layer === 1 ? 0.42 + Math.random() * 0.2 : 0.58 + Math.random() * 0.22,
        variant: i % 5,
      }
      if (themeId === 'sakura') {
        base.r = layer === 0 ? 2.4 + Math.random() * 1.2 : layer === 1 ? 3.5 + Math.random() * 1.5 : 4.8 + Math.random() * 1.8
        base.vy *= 0.72
        base.vx = 10 + Math.random() * 14
      } else if (themeId === 'autumn') {
        base.r = layer === 0 ? 2.8 + Math.random() * 1.2 : layer === 1 ? 4.0 + Math.random() * 1.6 : 5.4 + Math.random() * 2.0
        base.vy *= 0.8
        base.vx = 12 + Math.random() * 16
      } else if (themeId === 'summer') {
        base.r = layer === 0 ? 1.4 + Math.random() * 0.8 : layer === 1 ? 2.1 + Math.random() * 1.0 : 2.8 + Math.random() * 1.1
        base.vy = -(6 + Math.random() * 10)
        base.vx = (Math.random() - 0.5) * 14
        base.swayAmp = 14 + Math.random() * 12
      } else if (themeId === 'lunar') {
        // Gentle rising warm embers & gold dust
        base.vy = -(layer === 0 ? 12 + Math.random() * 10 : layer === 1 ? 20 + Math.random() * 12 : 30 + Math.random() * 14)
      } else if (themeId === 'halloween') {
        base.vy = layer === 2 && i % 6 === 0 ? -8 - Math.random() * 8 : base.vy * 0.55
        if (layer === 2 && i % 6 === 0) {
          // Tiny silhouette bat drifting horizontally
          base.vx = (Math.random() < 0.5 ? 1 : -1) * (28 + Math.random() * 20)
          base.r = 5.5 + Math.random() * 2.5
        }
      }
      return base
    }

    function drawGlowingDot(ctx, x, y, r, rgb, a) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 1.45)
      grad.addColorStop(0, `rgba(${rgb}, ${a})`)
      grad.addColorStop(0.55, `rgba(${rgb}, ${a * 0.65})`)
      grad.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(x, y, r * 1.45, 0, Math.PI * 2)
      ctx.fill()
    }

    function drawSakuraPetal(ctx, x, y, r, rot, tumble, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(tumble)))
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.bezierCurveTo(r * 0.9, -r * 0.7, r * 0.9, r * 0.6, 0, r)
      ctx.bezierCurveTo(-r * 0.9, r * 0.6, -r * 0.9, -r * 0.7, 0, -r)
      ctx.fill()
      ctx.restore()
    }

    function drawAutumnLeaf(ctx, x, y, r, rot, tumble, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(tumble)))
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.15)
      ctx.quadraticCurveTo(r * 0.95, -r * 0.15, 0, r)
      ctx.quadraticCurveTo(-r * 0.95, -r * 0.15, 0, -r * 1.15)
      ctx.fill()
      ctx.restore()
    }

    function drawTinyBat(ctx, x, y, r, flap, dark, a) {
      ctx.save()
      ctx.translate(x, y)
      const wingY = Math.sin(flap) * r * 0.45
      ctx.fillStyle = dark ? `rgba(216, 180, 254, ${a * 0.65})` : `rgba(88, 56, 128, ${a * 0.58})`
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(-r * 0.6, -r * 0.5 + wingY, -r, wingY)
      ctx.quadraticCurveTo(-r * 0.45, r * 0.25, 0, r * 0.25)
      ctx.quadraticCurveTo(r * 0.45, r * 0.25, r, wingY)
      ctx.quadraticCurveTo(r * 0.6, -r * 0.5 + wingY, 0, 0)
      ctx.fill()
      ctx.restore()
    }

    // ── Main Engine ─────────────────────────────────────────────────────────

    function startEngine(getPrefs, onPrefsChange) {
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
      toggleBtn.title = '点击切换开关 / 右键切换主题 (Ctrl+Shift+S)'
      Object.assign(toggleBtn.style, {
        position: 'fixed',
        right: '14px',
        bottom: '10px',
        zIndex: '2147483645',
        fontSize: '11px',
        lineHeight: '1',
        padding: '4px 9px',
        borderRadius: '999px',
        border: '1px solid rgba(130, 175, 225, 0.28)',
        background: 'rgba(128, 168, 216, 0.10)',
        color: 'rgba(130, 170, 215, 0.82)',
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
      const onContextMenu = e => {
        e.preventDefault()
        const cur = getPrefs()
        const idx = THEMES.findIndex(t => t.id === cur.theme)
        const nextTheme = THEMES[(idx + 1) % THEMES.length].id
        onPrefsChange({ ...cur, enabled: true, theme: nextTheme })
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
      toggleBtn.addEventListener('contextmenu', onContextMenu)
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

      let activeThemeId = resolveEffectiveTheme(getPrefs().theme)
      let particles = []
      const DRIFT_BINS = 72
      const drift = new Float32Array(DRIFT_BINS)
      let driftDirty = true

      function resetDrift() {
        for (let i = 0; i < DRIFT_BINS; i++) {
          const edge = Math.sin((i / (DRIFT_BINS - 1)) * Math.PI)
          drift[i] = (0.7 + 0.5 * Math.sin(i * 0.45)) * edge
        }
        driftDirty = true
      }
      resetDrift()

      function syncParticles(target, themeId) {
        if (themeId !== activeThemeId) {
          activeThemeId = themeId
          particles = Array.from({ length: target }, (_, i) => createParticle(i, target, viewW, viewH, themeId))
          resetDrift()
          return
        }
        if (particles.length === target) return
        if (particles.length < target) {
          for (let i = particles.length; i < target; i++) {
            particles.push(createParticle(i, target, viewW, viewH, themeId))
          }
        } else {
          particles.length = target
        }
      }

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

      function drawTopAccent(rect, radius, dark, themeId, tSec) {
        const padTop = 14
        const w = rect.width
        const h = padTop + 10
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

        if (themeId === 'winter' || themeId === 'christmas' || themeId === 'sakura' || themeId === 'autumn') {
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
          if (themeId === 'sakura') {
            fillGrad.addColorStop(0, dark ? 'rgba(255, 205, 228, 0.65)' : 'rgba(255, 222, 238, 0.88)')
            fillGrad.addColorStop(1, dark ? 'rgba(244, 143, 177, 0.20)' : 'rgba(244, 143, 177, 0.36)')
            ctx.strokeStyle = dark ? 'rgba(249, 168, 212, 0.55)' : 'rgba(236, 120, 164, 0.60)'
          } else if (themeId === 'autumn') {
            fillGrad.addColorStop(0, dark ? 'rgba(253, 186, 116, 0.62)' : 'rgba(254, 215, 170, 0.86)')
            fillGrad.addColorStop(1, dark ? 'rgba(234, 88, 12, 0.20)' : 'rgba(234, 88, 12, 0.34)')
            ctx.strokeStyle = dark ? 'rgba(251, 146, 60, 0.55)' : 'rgba(217, 119, 6, 0.58)'
          } else {
            fillGrad.addColorStop(0, dark ? 'rgba(225, 242, 255, 0.72)' : 'rgba(240, 248, 255, 0.92)')
            fillGrad.addColorStop(1, dark ? 'rgba(155, 204, 245, 0.25)' : 'rgba(170, 208, 245, 0.42)')
            ctx.strokeStyle = dark ? 'rgba(180, 224, 255, 0.65)' : 'rgba(126, 178, 232, 0.68)'
          }
          ctx.fillStyle = fillGrad
          ctx.fill()
          ctx.lineWidth = 1.15
          ctx.stroke()
        }

        // Christmas twinkling warm fairy lights along top border
        if (themeId === 'christmas') {
          const bulbs = Math.max(8, Math.floor(span / 46))
          const bulbColors = ['255, 210, 96', '248, 113, 113', '74, 222, 128', '147, 197, 253']
          for (let i = 0; i < bulbs; i++) {
            const bx = inset + ((i + 0.5) / bulbs) * span
            const by = baseY + 1 + Math.sin(i * 1.4) * 1.2
            const tw = 0.55 + 0.45 * Math.sin(tSec * 2.6 + i * 1.7)
            const rgb = bulbColors[i % bulbColors.length]
            drawGlowingDot(ctx, bx, by, 2.3 + tw * 0.9, rgb, 0.55 + tw * 0.35)
          }
        } else if (themeId === 'halloween') {
          // Subtle eerie violet-amber mist shimmer on top rim
          const g = ctx.createLinearGradient(inset, 0, inset + span, 0)
          g.addColorStop(0, 'rgba(168, 85, 247, 0)')
          g.addColorStop(0.25, `rgba(192, 132, 252, ${0.26 + 0.08 * Math.sin(tSec * 1.2)})`)
          g.addColorStop(0.5, `rgba(245, 158, 11, ${0.32 + 0.1 * Math.cos(tSec * 1.5)})`)
          g.addColorStop(0.75, `rgba(192, 132, 252, ${0.26 + 0.08 * Math.sin(tSec * 1.2 + 2)})`)
          g.addColorStop(1, 'rgba(168, 85, 247, 0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(inset, baseY)
          ctx.lineTo(inset + span, baseY)
          ctx.stroke()
        } else if (themeId === 'summer') {
          const glowPos = 0.5 + 0.35 * Math.sin(tSec * 0.9)
          const g = ctx.createLinearGradient(inset, 0, inset + span, 0)
          g.addColorStop(0, 'rgba(74, 222, 128, 0)')
          g.addColorStop(Math.max(0.15, glowPos - 0.2), 'rgba(134, 239, 172, 0.28)')
          g.addColorStop(glowPos, 'rgba(217, 249, 157, 0.65)')
          g.addColorStop(Math.min(0.85, glowPos + 0.2), 'rgba(134, 239, 172, 0.28)')
          g.addColorStop(1, 'rgba(74, 222, 128, 0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(inset, baseY)
          ctx.lineTo(inset + span, baseY)
          ctx.stroke()
        } else if (themeId === 'lunar') {
          // Warm imperial gold shimmer line
          const shimmer = 0.5 + 0.4 * Math.sin(tSec * 1.8)
          const g = ctx.createLinearGradient(inset, 0, inset + span, 0)
          g.addColorStop(0, 'rgba(239, 68, 68, 0)')
          g.addColorStop(0.2, 'rgba(251, 191, 36, 0.45)')
          g.addColorStop(Math.max(0.21, Math.min(0.79, shimmer)), 'rgba(254, 240, 138, 0.85)')
          g.addColorStop(0.8, 'rgba(251, 191, 36, 0.45)')
          g.addColorStop(1, 'rgba(239, 68, 68, 0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(inset, baseY)
          ctx.lineTo(inset + span, baseY)
          ctx.stroke()
        }

        driftDirty = false
      }

      let cachedBoxRect = null
      let cachedFrostKey = ''
      let lastBoxScan = 0
      let lastTime = performance.now()
      const snowCtx = snowCanvas.getContext('2d')

      function syncVisibility(prefs, effectiveTheme) {
        const meta = THEME_MAP[effectiveTheme] || THEMES[1]
        toggleBtn.textContent = prefs.enabled ? `${meta.icon} 隐藏特效` : `${meta.icon} ${meta.name}`
        snowCanvas.style.display = prefs.enabled ? 'block' : 'none'
        if (!prefs.enabled) {
          frostCanvas.style.display = 'none'
          driftCanvas.style.display = 'none'
        } else {
          if (!prefs.frost) frostCanvas.style.display = 'none'
          if (!prefs.drift) driftCanvas.style.display = 'none'
        }
      }

      let lastDateCheck = 0
      let cachedAutoTheme = resolveAutoTheme()

      function tick(now) {
        if (disposed) return
        rafId = requestAnimationFrame(tick)
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        lastTime = now

        if (now - lastDateCheck > 60000) {
          lastDateCheck = now
          cachedAutoTheme = resolveAutoTheme()
        }

        const prefs = getPrefs()
        const themeId = prefs.theme === 'auto' || !THEME_MAP[prefs.theme] ? cachedAutoTheme : prefs.theme
        syncVisibility(prefs, themeId)
        if (!prefs.enabled) return

        syncParticles(Math.max(10, Math.min(140, Math.round(prefs.density || 58))), themeId)
        const speedMul = Math.max(0.3, Math.min(2.5, Number(prefs.speed) || 1.0))
        const dark = isDarkMode()
        const tSec = now / 1000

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
              const key = `${Math.round(rect.width)}x${Math.round(rect.height)}:${Math.round(radius)}:${dark}:${themeId}`
              if (key !== cachedFrostKey) {
                cachedFrostKey = key
                renderCornerOverlay(frostCanvas, rect.width, rect.height, radius, dark, themeId)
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

        const breeze = Math.sin(tSec * 0.35) * 10
        const canAccumulate = themeId === 'winter' || themeId === 'christmas' || themeId === 'sakura' || themeId === 'autumn'

        for (let idx = 0; idx < particles.length; idx++) {
          const f = particles[idx]
          const prevY = f.y
          f.y += f.vy * speedMul * dt
          f.x += (f.vx + breeze * 0.35 + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp) * dt
          f.rot += f.vrot * dt

          if (
            prefs.drift &&
            canAccumulate &&
            f.vy > 0 &&
            cachedBoxRect &&
            prevY <= cachedBoxRect.top &&
            f.y >= cachedBoxRect.top &&
            f.x >= cachedBoxRect.left + 12 &&
            f.x <= cachedBoxRect.left + cachedBoxRect.width - 12
          ) {
            const normX = (f.x - cachedBoxRect.left) / cachedBoxRect.width
            depositDrift(normX, 0.30 * Math.min(1.4, f.r / 2.2))
            f.y = -6 - Math.random() * 14
            f.x = Math.random() * viewW
            continue
          }

          if (f.vy > 0 && f.y > viewH + 10) {
            f.y = -8 - Math.random() * 14
            f.x = Math.random() * viewW
          } else if (f.vy < 0 && f.y < -12) {
            f.y = viewH + 6 + Math.random() * 14
            f.x = Math.random() * viewW
          }
          if (f.x < -14) f.x = viewW + 10
          if (f.x > viewW + 14) f.x = -10

          const topFade = Math.min(1, Math.max(0, (f.y + 4) / 36))
          const bottomFade = Math.min(1, Math.max(0, (viewH - f.y) / 40))
          const a = f.alpha * topFade * bottomFade
          if (a <= 0.01) continue

          if (themeId === 'winter') {
            drawGlowingDot(snowCtx, f.x, f.y, f.r, dark ? '214, 234, 255' : '118, 174, 230', a)
          } else if (themeId === 'christmas') {
            const palette = dark
              ? ['226, 240, 255', '226, 240, 255', '253, 224, 130', '248, 113, 113', '110, 231, 183']
              : ['126, 178, 232', '126, 178, 232', '217, 154, 42', '220, 68, 76', '42, 168, 110']
            drawGlowingDot(snowCtx, f.x, f.y, f.r, palette[f.variant], a)
          } else if (themeId === 'halloween') {
            if (f.vy < 0 && f.r > 4.5) {
              drawTinyBat(snowCtx, f.x, f.y, f.r, tSec * 9 + f.phase, dark, a)
            } else {
              const palette = dark
                ? ['251, 146, 60', '192, 132, 252', '245, 158, 11', '167, 139, 250', '253, 186, 116']
                : ['217, 119, 6', '147, 51, 234', '194, 65, 12', '126, 34, 206', '234, 88, 12']
              drawGlowingDot(snowCtx, f.x, f.y, f.r, palette[f.variant], a)
            }
          } else if (themeId === 'sakura') {
            const palette = dark
              ? ['255, 205, 228', '249, 168, 212', '255, 228, 240', '244, 143, 177', '252, 188, 216']
              : ['244, 143, 177', '236, 112, 158', '248, 172, 200', '228, 100, 148', '240, 132, 170']
            drawSakuraPetal(snowCtx, f.x, f.y, f.r, f.rot, tSec * 1.6 + f.phase, palette[f.variant], a)
          } else if (themeId === 'summer') {
            const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + f.phase * 2))
            const palette = dark
              ? ['217, 249, 157', '190, 242, 100', '254, 240, 138', '134, 239, 172', '253, 224, 71']
              : ['34, 197, 94', '101, 163, 13', '202, 138, 4', '22, 163, 74', '132, 204, 22']
            drawGlowingDot(snowCtx, f.x, f.y, f.r * (0.85 + pulse * 0.45), palette[f.variant], a * pulse)
          } else if (themeId === 'autumn') {
            const palette = dark
              ? ['251, 146, 60', '245, 158, 11', '239, 68, 68', '253, 186, 116', '234, 88, 12']
              : ['217, 119, 6', '194, 65, 12', '185, 28, 28', '234, 88, 12', '180, 83, 9']
            drawAutumnLeaf(snowCtx, f.x, f.y, f.r, f.rot, tSec * 1.4 + f.phase, palette[f.variant], a)
          } else if (themeId === 'lunar') {
            const palette = dark
              ? ['253, 224, 71', '251, 191, 36', '248, 113, 113', '254, 240, 138', '251, 146, 60']
              : ['217, 119, 6', '220, 38, 38', '202, 138, 4', '234, 88, 12', '185, 28, 28']
            drawGlowingDot(snowCtx, f.x, f.y, f.r, palette[f.variant], a)
          }
        }

        const animatedTop = themeId === 'christmas' || themeId === 'halloween' || themeId === 'lunar' || themeId === 'summer'
        if (prefs.drift && cachedBoxRect && (driftDirty || animatedTop)) {
          drawTopAccent(cachedBoxRect, cachedBoxRect.radius, dark, themeId, tSec)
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
        toggleBtn.removeEventListener('contextmenu', onContextMenu)
        snowCanvas.remove()
        frostCanvas.remove()
        driftCanvas.remove()
        toggleBtn.remove()
      }
    }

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

      const autoResolved = THEME_MAP[resolveAutoTheme()] || THEMES[1]

      return h('div', { style: { padding: '20px', maxWidth: '620px' } },
        h('h2', { style: { fontSize: '18px', fontWeight: 600, marginBottom: '6px' } }, '✨ 季节与节日特效'),
        h('p', { style: { fontSize: '13px', opacity: 0.72, marginBottom: '16px' } },
          `Antigravity 风格 60 FPS 动态粒子特效（默认按季节/节日自动切换，当前自动匹配：${autoResolved.icon} ${autoResolved.name}；快捷键 Ctrl+Shift+S 开关）。`,
        ),
        h('div', {
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '10px',
            marginBottom: '16px',
          },
        },
          THEMES.map(theme => {
            const active = prefs.theme === theme.id
            return h('button', {
              key: theme.id,
              type: 'button',
              onClick: () => updatePrefs({ ...prefs, enabled: true, theme: theme.id }),
              style: {
                textAlign: 'left',
                padding: '11px 12px',
                borderRadius: '10px',
                cursor: 'pointer',
                border: active ? `1.5px solid ${theme.accent}` : '1px solid var(--border-subtle, rgba(128,128,128,0.22))',
                background: active ? 'rgba(128, 168, 224, 0.12)' : 'transparent',
                color: 'inherit',
                transition: 'border-color 140ms ease, background 140ms ease',
              },
            },
              h('div', { style: { fontWeight: 600, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' } },
                h('span', null, theme.icon),
                h('span', null, theme.name),
                active ? h('span', { style: { marginLeft: 'auto', fontSize: '11px', opacity: 0.85, color: theme.accent } }, '使用中') : null,
              ),
              h('div', { style: { fontSize: '11.5px', opacity: 0.68, marginTop: '4px', lineHeight: 1.4 } }, theme.desc),
            )
          }),
        ),
        toggle('enabled', '开启特效', '全窗口 60 FPS 动态粒子特效'),
        toggle('frost', '输入框四角装饰', '冰晶霜花 / 圣诞松枝 / 万圣蛛网 / 樱花枝 / 宫灯'),
        toggle('drift', '输入框顶边装饰与堆积', '顶部积雪、圣诞彩灯、幽光或流金边线'),
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `粒子密度：${prefs.density}`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, '调节屏幕中同时飘动的粒子数量'),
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
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `运动速度：${Number(prefs.speed).toFixed(1)}x`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, '调节雪花 / 花瓣 / 落叶的飘动速度'),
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
        return startEngine(() => currentPrefs, updatePrefs)
      }, 'antigravity-snow: seasonal canvas overlay')

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'antigravity-snow',
        order: 85,
        label: () => '✨ 季节特效',
      }, () => h(SettingsPage)))
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'antigravity-snow'
    return module.exports
  },
})
