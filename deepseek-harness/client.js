/**
 * dsh-seasonal-themes — browser half (DeepSeek Harness Cordis client plugin).
 *
 * Independent seasonal & holiday ambient themes plugin for DeepSeek Harness
 * (Winter Snow, Christmas, Halloween, Spring Sakura, Summer Fireflies, Autumn Leaves,
 * Lunar New Year, New Year, Valentine's Day, Mid-Autumn) with bespoke Canvas 2D
 * particles, composer corner & top-edge effects, UI theming, startup greeting,
 * and a native Settings section (`settings.section` id `seasonal-themes`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-seasonal-themes',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect, useRef } = React

    const STORAGE_KEY = 'dsh_seasonal_themes_prefs_v1'
    const PLUGIN_VERSION = '2.7.0'
    const THEMES = [
      { id: 'auto', icon: '✨', name: '自动匹配', desc: '根据当前季节与节日自动切换（春节/中秋/七夕/梅雨/情人节/跨年/圣诞/万圣/四季）', accent: '#60a5fa', group: '智能' },
      // 四季
      { id: 'sakura', icon: '🌸', name: '春日樱花', desc: '轻盈旋转飘落的樱花花瓣与柔粉角饰', accent: '#f472b6', group: '四季' },
      { id: 'summer', icon: '🌟', name: '夏夜萤火', desc: '夏夜微光萤火虫与柔和青金微光角饰', accent: '#4ade80', group: '四季' },
      { id: 'autumn', icon: '🍁', name: '秋日落叶', desc: '暖金枫叶随风飘落与秋日暖光边框', accent: '#ea580c', group: '四季' },
      { id: 'winter', icon: '❄️', name: '冬季飘雪', desc: '轻盈视差柔雪、枝状冰晶与顶部积雪', accent: '#7ab8f5', group: '四季' },
      // 节日
      { id: 'lunar', icon: '🏮', name: '新春佳节', desc: '流金星火、暖红金光晕与迷你宫灯角饰', accent: '#ef4444', group: '节日' },
      { id: 'midautumn', icon: '🌕', name: '中秋佳节', desc: '皎月清辉、桂金微尘与宫灯角饰', accent: '#fde047', group: '节日' },
      { id: 'qixi', icon: '🌉', name: '七夕星河', desc: '银河星尘、鹊桥微光与双星相望角饰', accent: '#c084fc', group: '节日' },
      { id: 'valentine', icon: '💖', name: '情人节', desc: '缓缓升腾的爱心、柔粉光晕与角落心形装饰', accent: '#f472b6', group: '节日' },
      { id: 'newyear', icon: '🎆', name: '元旦跨年', desc: '香槟金彩纸、星芒闪烁与跨年流光边线', accent: '#fbbf24', group: '节日' },
      { id: 'christmas', icon: '🎄', name: '圣诞节', desc: '飘雪 + 暖金星光、松枝浆果与顶部圣诞彩灯', accent: '#e56b6f', group: '节日' },
      { id: 'halloween', icon: '🎃', name: '万圣节', desc: '幽紫暖橙浮尘、微光蝙蝠与角落精致蛛网', accent: '#f59e0b', group: '节日' },
      // 氛围
      { id: 'aurora', icon: '🌠', name: '极光之夜', desc: '流动的极光光带、碎冰星尘与偶尔划过的流星', accent: '#34d399', group: '氛围' },
      { id: 'plumrain', icon: '🌧️', name: '梅雨听雨', desc: '斜斜细雨、水面涟漪与青灰雾色角饰', accent: '#38bdf8', group: '氛围' },
    ]
    const THEME_GROUPS = ['智能', '四季', '节日', '氛围']
    const DAY_MS = 24 * 3600 * 1000

    function compareVersions(a, b) {
      const pa = String(a).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0)
      const pb = String(b).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0)
      for (let i = 0; i < Math.max(pa.length, pb.length, 3); i++) {
        const d = (pa[i] || 0) - (pb[i] || 0)
        if (d !== 0) return d > 0 ? 1 : -1
      }
      return 0
    }

    // 在线检查更新：仅读取 JSON 清单 { version, notes, url }，不会下载或执行任何远程代码
    async function checkUpdate(url) {
      if (!/^https:\/\//i.test(url || '')) return { state: 'error', message: '请填写 https:// 开头的更新清单地址' }
      try {
        const ctrl = new AbortController()
        const timer = setTimeout(() => ctrl.abort(), 8000)
        const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal })
        clearTimeout(timer)
        if (!res.ok) throw new Error('HTTP ' + res.status)
        const data = await res.json()
        if (!data || !data.version) throw new Error('清单缺少 version 字段')
        return {
          state: compareVersions(data.version, PLUGIN_VERSION) > 0 ? 'available' : 'latest',
          version: String(data.version),
          notes: typeof data.notes === 'string' ? data.notes.slice(0, 600) : '',
          page: typeof data.url === 'string' && /^https:\/\//i.test(data.url) ? data.url : '',
          checkedAt: Date.now(),
        }
      } catch (e) {
        return { state: 'error', message: String((e && e.message) || e) }
      }
    }
    let lastUpdate = { state: 'idle' }

    const THEME_MAP = Object.fromEntries(THEMES.map(t => [t.id, t]))

    // ── 官方主题 token 桥接（ctx.theme.overrideTokens） ────────────────────
    // 不再只在 <html> 上写自有变量：把季节色接进官方 --dsw-alias-* token 管线，
    // 这样和用户自选主题、亮/暗切换、以及官方派生的按钮/边框/选中态能一起合成。
    let themeService = null
    let tokenDisposer = null
    let tokenKey = ''

    const ACCENT_TOKEN_MAP = [
      '--dsw-alias-brand-primary',
      '--dsw-alias-border-selected',
      '--dsw-focus-ring-color',
      '--dsw-alias-bg-multi-select',
      '--dsw-alias-bg-document-selection',
      '--dsw-alias-interactive-bg-hover-accent',
      '--dsw-alias-trajectory-accent',
      '--dsw-specific-sidebar-nav-item-active-accent',
      '--dsw-alias-link',
    ]

    function hexToRgba(hex, alpha) {
      const clean = String(hex || '').replace('#', '')
      if (!/^[0-9a-f]{6}$/i.test(clean)) return `rgba(96, 165, 250, ${alpha})`
      const r = parseInt(clean.slice(0, 2), 16)
      const g = parseInt(clean.slice(2, 4), 16)
      const b = parseInt(clean.slice(4, 6), 16)
      return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }

    function buildAccentTokens(accent, dark) {
      const pair = value => ({ light: value, dark: value })
      const soft = hexToRgba(accent, dark ? 0.20 : 0.15)
      const hover = hexToRgba(accent, dark ? 0.14 : 0.10)
      const ring = hexToRgba(accent, dark ? 0.58 : 0.46)
      const thinkFill = dark ? hexToRgba(accent, 0.13) : hexToRgba(accent, 0.10)
      const tokens = {}
      for (const name of ACCENT_TOKEN_MAP) {
        tokens[name] = pair(
          name === '--dsw-focus-ring-color' ? ring
            : name === '--dsw-alias-bg-multi-select' ? soft
              : name === '--dsw-alias-bg-document-selection' ? hover
                : name === '--dsw-alias-interactive-bg-hover-accent' ? hover
                  : accent,
        )
      }
      // 推理/思考选择区的底色渐变，跟着季节色走
      tokens['--dsw-linear-think-select'] = pair(
        `linear-gradient(180deg, ${thinkFill} 20.19%, ${hexToRgba(accent, 0)} 100%)`,
      )
      return tokens
    }

    function markTokenState(state, extra) {
      const host = typeof window !== 'undefined' ? window : null
      if (!host) return
      const d = host.__dshSeasonDiag || (host.__dshSeasonDiag = {})
      d.themeTokens = state
      if (extra) d.themeTokensDetail = String(extra)
    }

    // accent / 明暗 / 开关 变化时才重建覆盖层，避免每帧调用 publish()
    function syncAccentTokens(accent, dark, on) {
      if (!themeService || typeof themeService.overrideTokens !== 'function') {
        markTokenState('unavailable')
        return
      }
      const safe = /^#[0-9a-f]{6}$/i.test(String(accent || '')) ? accent : '#60a5fa'
      const key = on ? `${safe}|${dark ? 'd' : 'l'}` : 'off'
      if (key === tokenKey) return
      tokenKey = key
      try {
        if (tokenDisposer) { try { tokenDisposer() } catch {} tokenDisposer = null }
        if (!on) { markTokenState('off'); return }
        tokenDisposer = themeService.overrideTokens('seasonal-themes', buildAccentTokens(safe, dark))
        markTokenState('applied', safe)
      } catch (err) {
        markTokenState('error', err && err.message)
        console.info('[seasonal-themes] 官方主题 token 覆盖失败，已回落到自有 CSS 变量：', err && err.message)
      }
    }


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
      // 中秋: 农历八月十三 ~ 十六
      if (lunar && lunar.month === 8 && lunar.day >= 13 && lunar.day <= 16) return 'midautumn'
      // 七夕: 农历七月初六 ~ 初八
      if (lunar && lunar.month === 7 && lunar.day >= 6 && lunar.day <= 8) return 'qixi'
      // 情人节: Feb 12 ~ 14
      if (m === 2 && d >= 12 && d <= 14) return 'valentine'
      // 跨年: Dec 30 ~ Jan 2
      if ((m === 12 && d >= 30) || (m === 1 && d <= 2)) return 'newyear'
      if (m === 12 && d >= 18 && d <= 26) return 'christmas'
      // 3. Halloween: Oct 24 – Nov 2
      if ((m === 10 && d >= 24) || (m === 11 && d <= 2)) return 'halloween'

      // 4. 梅雨季（江淮流域 6 月中旬 ~ 7 月中旬）
      if ((m === 6 && d >= 12) || (m === 7 && d <= 12)) return 'plumrain'

      // 5. Seasons fallback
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
      nativeSkin: true,
      glass: true,
      glassBlur: 14,
      surfaceOpacity: 0.82,
      customAccent: '',
      uiFont: 'default',
      codeFont: 'default',
      fontSize: 0,
      wallpaperUrl: '',
      wallpaperDim: 0.45,
      wallpaperBlur: 0,
      frost: true,
      drift: true,
      density: 42,
      speed: 0.85,
      opacity: 0.78,
      wind: 0.7,
      lowPower: false,
      tint: true,
      effortTheme: true,
      effortSlider: true,
      effortHideOriginal: true,
      effortParticles: true,
      splash: true,
      interact: true,
      adaptive: true,
      ambient: true,
      scenic: true,
      surge: true,
      quickActions: true,
      ghostSuggest: true,
      ghostAi: true,
      ghostModel: '',
      updateUrl: 'https://raw.githubusercontent.com/r0si/dshharness-plugin/main/deepseek-harness/update.json',
      autoCheck: true,
      lastCheckAt: 0,
    }

    // 13 套季节/节日原生全界面配色（深色 + 浅色）：覆盖 DSH 官方 --dsw-alias-* 语义 Token
    const THEME_SKINS = {
      sakura: {
        dark:  { bgBase: '#140f17', bgSurface: '#1c1521', bgElevated: '#251c2c', bgHover: '#30243a', border: 'rgba(249,168,212,0.14)', borderStrong: 'rgba(249,168,212,0.28)', fg: '#f7edf4', fg2: '#bfa9b9', accent: '#f472b6', accentHover: '#f9a8d4', accentSoft: 'rgba(244,114,182,0.18)', glassSurface: 'rgba(28,21,33,0.78)', glassElevated: 'rgba(37,28,44,0.82)' },
        light: { bgBase: '#fff7fa', bgSurface: '#fceef4', bgElevated: '#ffffff', bgHover: '#f7dfe9', border: 'rgba(219,39,119,0.12)', borderStrong: 'rgba(219,39,119,0.26)', fg: '#2b1822', fg2: '#755365', accent: '#db2777', accentHover: '#be185d', accentSoft: 'rgba(219,39,119,0.12)', glassSurface: 'rgba(252,238,244,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      summer: {
        dark:  { bgBase: '#0b1517', bgSurface: '#111f23', bgElevated: '#172a2f', bgHover: '#1f373d', border: 'rgba(74,222,128,0.14)', borderStrong: 'rgba(74,222,128,0.28)', fg: '#e9f6f2', fg2: '#96b5ae', accent: '#4ade80', accentHover: '#86efac', accentSoft: 'rgba(74,222,128,0.16)', glassSurface: 'rgba(17,31,35,0.78)', glassElevated: 'rgba(23,42,47,0.82)' },
        light: { bgBase: '#f3fbf7', bgSurface: '#e7f5ee', bgElevated: '#ffffff', bgHover: '#d7eee2', border: 'rgba(22,163,74,0.13)', borderStrong: 'rgba(22,163,74,0.26)', fg: '#13261d', fg2: '#4c6d5d', accent: '#16a34a', accentHover: '#15803d', accentSoft: 'rgba(22,163,74,0.12)', glassSurface: 'rgba(231,245,238,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      autumn: {
        dark:  { bgBase: '#17110d', bgSurface: '#211812', bgElevated: '#2c2018', bgHover: '#38291f', border: 'rgba(251,146,60,0.15)', borderStrong: 'rgba(251,146,60,0.30)', fg: '#f7efe8', fg2: '#bfa898', accent: '#fb923c', accentHover: '#fdba74', accentSoft: 'rgba(251,146,60,0.18)', glassSurface: 'rgba(33,24,18,0.78)', glassElevated: 'rgba(44,32,24,0.82)' },
        light: { bgBase: '#fdf8f3', bgSurface: '#f6ebe0', bgElevated: '#ffffff', bgHover: '#eedcc9', border: 'rgba(234,88,12,0.13)', borderStrong: 'rgba(234,88,12,0.26)', fg: '#2b1b11', fg2: '#755844', accent: '#ea580c', accentHover: '#c2410c', accentSoft: 'rgba(234,88,12,0.12)', glassSurface: 'rgba(246,235,224,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      winter: {
        dark:  { bgBase: '#0c131d', bgSurface: '#121c2b', bgElevated: '#192639', bgHover: '#22334c', border: 'rgba(122,184,245,0.15)', borderStrong: 'rgba(122,184,245,0.30)', fg: '#ebf3fc', fg2: '#9ab0c9', accent: '#7ab8f5', accentHover: '#a5cff9', accentSoft: 'rgba(122,184,245,0.18)', glassSurface: 'rgba(18,28,43,0.78)', glassElevated: 'rgba(25,38,57,0.82)' },
        light: { bgBase: '#f4f9ff', bgSurface: '#e8f1fc', bgElevated: '#ffffff', bgHover: '#d8e7f9', border: 'rgba(37,99,235,0.12)', borderStrong: 'rgba(37,99,235,0.24)', fg: '#122033', fg2: '#4e6480', accent: '#2563eb', accentHover: '#1d4ed8', accentSoft: 'rgba(37,99,235,0.11)', glassSurface: 'rgba(232,241,252,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      lunar: {
        dark:  { bgBase: '#180d10', bgSurface: '#231317', bgElevated: '#2f1a1f', bgHover: '#3d2228', border: 'rgba(251,191,36,0.16)', borderStrong: 'rgba(251,191,36,0.32)', fg: '#fbf0ec', fg2: '#c5a5a0', accent: '#f87171', accentHover: '#fbbf24', accentSoft: 'rgba(239,68,68,0.20)', glassSurface: 'rgba(35,19,23,0.78)', glassElevated: 'rgba(47,26,31,0.82)' },
        light: { bgBase: '#fff8f5', bgSurface: '#fcedea', bgElevated: '#ffffff', bgHover: '#f7dad5', border: 'rgba(220,38,38,0.13)', borderStrong: 'rgba(217,119,6,0.28)', fg: '#2d1414', fg2: '#7a5250', accent: '#dc2626', accentHover: '#b91c1c', accentSoft: 'rgba(220,38,38,0.12)', glassSurface: 'rgba(252,237,234,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      midautumn: {
        dark:  { bgBase: '#0f1320', bgSurface: '#171c2e', bgElevated: '#20273e', bgHover: '#2a3350', border: 'rgba(253,224,71,0.15)', borderStrong: 'rgba(253,224,71,0.30)', fg: '#f6f3e8', fg2: '#b3b0a2', accent: '#fde047', accentHover: '#fef08a', accentSoft: 'rgba(253,224,71,0.16)', glassSurface: 'rgba(23,28,46,0.78)', glassElevated: 'rgba(32,39,62,0.82)' },
        light: { bgBase: '#fdfbf2', bgSurface: '#f5f0dc', bgElevated: '#ffffff', bgHover: '#ece4c5', border: 'rgba(202,138,4,0.14)', borderStrong: 'rgba(202,138,4,0.28)', fg: '#262112', fg2: '#6d6448', accent: '#ca8a04', accentHover: '#a16207', accentSoft: 'rgba(202,138,4,0.12)', glassSurface: 'rgba(245,240,220,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      qixi: {
        dark:  { bgBase: '#0f0d1e', bgSurface: '#18142e', bgElevated: '#211c3e', bgHover: '#2c2552', border: 'rgba(192,132,252,0.16)', borderStrong: 'rgba(192,132,252,0.32)', fg: '#f2edfc', fg2: '#afa5c9', accent: '#c084fc', accentHover: '#d8b4fe', accentSoft: 'rgba(192,132,252,0.18)', glassSurface: 'rgba(24,20,46,0.78)', glassElevated: 'rgba(33,28,62,0.82)' },
        light: { bgBase: '#faf7ff', bgSurface: '#f0e9fe', bgElevated: '#ffffff', bgHover: '#e4d8fd', border: 'rgba(147,51,234,0.13)', borderStrong: 'rgba(147,51,234,0.26)', fg: '#211533', fg2: '#645180', accent: '#9333ea', accentHover: '#7e22ce', accentSoft: 'rgba(147,51,234,0.12)', glassSurface: 'rgba(240,233,254,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      valentine: {
        dark:  { bgBase: '#180e15', bgSurface: '#241520', bgElevated: '#301c2b', bgHover: '#3e2437', border: 'rgba(244,114,182,0.16)', borderStrong: 'rgba(244,114,182,0.32)', fg: '#fbedf4', fg2: '#c2a4b4', accent: '#f472b6', accentHover: '#fb7185', accentSoft: 'rgba(244,114,182,0.18)', glassSurface: 'rgba(36,21,32,0.78)', glassElevated: 'rgba(48,28,43,0.82)' },
        light: { bgBase: '#fff6f9', bgSurface: '#fceaf1', bgElevated: '#ffffff', bgHover: '#f7d8e5', border: 'rgba(225,29,72,0.13)', borderStrong: 'rgba(225,29,72,0.26)', fg: '#2d1420', fg2: '#7a4f62', accent: '#e11d48', accentHover: '#be123c', accentSoft: 'rgba(225,29,72,0.12)', glassSurface: 'rgba(252,234,241,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      newyear: {
        dark:  { bgBase: '#10121b', bgSurface: '#181c29', bgElevated: '#212638', bgHover: '#2b3248', border: 'rgba(251,191,36,0.16)', borderStrong: 'rgba(251,191,36,0.32)', fg: '#f8f5ec', fg2: '#b6b1a3', accent: '#fbbf24', accentHover: '#fde047', accentSoft: 'rgba(251,191,36,0.18)', glassSurface: 'rgba(24,28,41,0.78)', glassElevated: 'rgba(33,38,56,0.82)' },
        light: { bgBase: '#fefcf5', bgSurface: '#f6f0de', bgElevated: '#ffffff', bgHover: '#ece3c8', border: 'rgba(217,119,6,0.14)', borderStrong: 'rgba(217,119,6,0.28)', fg: '#251e10', fg2: '#6c5f45', accent: '#d97706', accentHover: '#b45309', accentSoft: 'rgba(217,119,6,0.12)', glassSurface: 'rgba(246,240,222,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      christmas: {
        dark:  { bgBase: '#0d1613', bgSurface: '#14211c', bgElevated: '#1c2d27', bgHover: '#253b33', border: 'rgba(248,196,112,0.16)', borderStrong: 'rgba(229,107,111,0.32)', fg: '#eef6f2', fg2: '#9fb5aa', accent: '#e56b6f', accentHover: '#f4a261', accentSoft: 'rgba(229,107,111,0.18)', glassSurface: 'rgba(20,33,28,0.78)', glassElevated: 'rgba(28,45,39,0.82)' },
        light: { bgBase: '#f6fbf8', bgSurface: '#e9f3ed', bgElevated: '#ffffff', bgHover: '#daeae0', border: 'rgba(22,163,74,0.14)', borderStrong: 'rgba(220,38,38,0.26)', fg: '#14261c', fg2: '#4d6b5a', accent: '#dc2626', accentHover: '#b91c1c', accentSoft: 'rgba(220,38,38,0.12)', glassSurface: 'rgba(233,243,237,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      halloween: {
        dark:  { bgBase: '#140e1c', bgSurface: '#1e152a', bgElevated: '#281d38', bgHover: '#35264a', border: 'rgba(245,158,11,0.16)', borderStrong: 'rgba(245,158,11,0.32)', fg: '#f6effb', fg2: '#b6a4c6', accent: '#f59e0b', accentHover: '#fbbf24', accentSoft: 'rgba(245,158,11,0.18)', glassSurface: 'rgba(30,21,42,0.78)', glassElevated: 'rgba(40,29,56,0.82)' },
        light: { bgBase: '#fbf8ff', bgSurface: '#f1eafc', bgElevated: '#ffffff', bgHover: '#e5daf9', border: 'rgba(217,119,6,0.14)', borderStrong: 'rgba(147,51,234,0.26)', fg: '#231630', fg2: '#66537a', accent: '#d97706', accentHover: '#b45309', accentSoft: 'rgba(217,119,6,0.12)', glassSurface: 'rgba(241,234,252,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      aurora: {
        dark:  { bgBase: '#081317', bgSurface: '#0e1f26', bgElevated: '#152b34', bgHover: '#1d3945', border: 'rgba(52,211,153,0.16)', borderStrong: 'rgba(52,211,153,0.32)', fg: '#e8faf6', fg2: '#92b8b3', accent: '#34d399', accentHover: '#67e8f9', accentSoft: 'rgba(52,211,153,0.18)', glassSurface: 'rgba(14,31,38,0.76)', glassElevated: 'rgba(21,43,52,0.80)' },
        light: { bgBase: '#f2fcf9', bgSurface: '#e3f6f0', bgElevated: '#ffffff', bgHover: '#d1efe6', border: 'rgba(5,150,105,0.13)', borderStrong: 'rgba(5,150,105,0.26)', fg: '#0f2622', fg2: '#466c65', accent: '#059669', accentHover: '#047857', accentSoft: 'rgba(5,150,105,0.12)', glassSurface: 'rgba(227,246,240,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
      plumrain: {
        dark:  { bgBase: '#0e151d', bgSurface: '#15202b', bgElevated: '#1d2b39', bgHover: '#26384a', border: 'rgba(56,189,248,0.15)', borderStrong: 'rgba(56,189,248,0.28)', fg: '#eaf2f8', fg2: '#95adc2', accent: '#38bdf8', accentHover: '#7dd3fc', accentSoft: 'rgba(56,189,248,0.17)', glassSurface: 'rgba(21,32,43,0.78)', glassElevated: 'rgba(29,43,57,0.82)' },
        light: { bgBase: '#f3f8fb', bgSurface: '#e6eff6', bgElevated: '#ffffff', bgHover: '#d7e6f1', border: 'rgba(2,132,199,0.13)', borderStrong: 'rgba(2,132,199,0.25)', fg: '#142330', fg2: '#4d6578', accent: '#0284c7', accentHover: '#0369a1', accentSoft: 'rgba(2,132,199,0.12)', glassSurface: 'rgba(230,239,246,0.82)', glassElevated: 'rgba(255,255,255,0.88)' },
      },
    }

    const UI_FONT_PRESETS = [
      { id: 'default', name: '跟随客户端默认', stack: '' },
      { id: 'system', name: '系统无衬线 (Segoe / YaHei)', stack: '"Segoe UI Variable", "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif' },
      { id: 'noto', name: '思源黑体 / Inter', stack: '"Inter", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif' },
      { id: 'harmony', name: '鸿蒙黑体 / MiSans', stack: '"HarmonyOS Sans SC", "MiSans", "PingFang SC", "Microsoft YaHei", sans-serif' },
      { id: 'serif', name: '阅读衬线 (思源宋体 / Georgia)', stack: '"Noto Serif SC", "Source Han Serif SC", "Songti SC", Georgia, serif' },
    ]
    const CODE_FONT_PRESETS = [
      { id: 'default', name: '跟随客户端默认', stack: '' },
      { id: 'jetbrains', name: 'JetBrains Mono', stack: '"JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, monospace' },
      { id: 'fira', name: 'Fira Code', stack: '"Fira Code", "JetBrains Mono", Consolas, monospace' },
      { id: 'cascadia', name: 'Cascadia Code / Mono', stack: '"Cascadia Code", "Cascadia Mono", Consolas, monospace' },
      { id: 'consolas', name: 'Consolas / Menlo', stack: 'Consolas, Menlo, Monaco, "Courier New", monospace' },
    ]
    function hexWithAlpha(hex, alpha) {
      const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i)
      if (!m) return hex
      const h = m[1]
      const r = parseInt(h.slice(0, 2), 16)
      const g = parseInt(h.slice(2, 4), 16)
      const b = parseInt(h.slice(4, 6), 16)
      return `rgba(${r}, ${g}, ${b}, ${Math.max(0.05, Math.min(1, Number(alpha) || 1)).toFixed(2)})`
    }

    function isSafeWallpaperUrl(url) {
      const s = String(url || '').trim()
      if (!s || /["'()\r\n]/.test(s)) return ''
      if (/^https:\/\//i.test(s) || /^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(s)) return s
      return ''
    }

    function compressWallpaperFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('读取图片失败'))
        reader.onload = () => {
          const img = new Image()
          img.onerror = () => reject(new Error('无法解析该图片格式'))
          img.onload = () => {
            const maxDim = 1920
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1))
            const w = Math.max(1, Math.round(img.width * scale))
            const h = Math.max(1, Math.round(img.height * scale))
            const c = document.createElement('canvas')
            c.width = w
            c.height = h
            const g = c.getContext('2d')
            g.drawImage(img, 0, 0, w, h)
            let dataUrl = ''
            try { dataUrl = c.toDataURL('image/webp', 0.82) } catch {}
            if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
              dataUrl = c.toDataURL('image/jpeg', 0.82)
            }
            resolve(dataUrl)
          }
          img.src = String(reader.result || '')
        }
        reader.readAsDataURL(file)
      })
    }

    // 运行时扫描页面加载的样式表，自动发现当前 DSH 版本实际定义的所有 --dsw-alias-* 语义 Token
    let cachedDswTokens = null
    function discoverDswTokens() {
      if (cachedDswTokens) return cachedDswTokens
      const found = new Set()
      try {
        for (const sheet of Array.from(document.styleSheets || [])) {
          let rules
          try { rules = sheet.cssRules } catch { continue }
          if (!rules) continue
          for (const rule of Array.from(rules)) {
            const st = rule && rule.style
            if (!st) continue
            for (let i = 0; i < st.length; i++) {
              const name = st[i]
              if (name && (name.startsWith('--dsw-alias-') || name.startsWith('--dsw-bg-') || name.startsWith('--dsw-brand-'))) {
                found.add(name)
              }
            }
          }
        }
      } catch {}
      cachedDswTokens = Array.from(found)
      return cachedDswTokens
    }

    function buildNativeTokenOverrides(themeId, dark, glass, prefs) {
      const entry = THEME_SKINS[themeId] || THEME_SKINS.winter
      const baseSkin = dark ? entry.dark : entry.light
      const custom = prefs && /^#[0-9a-f]{6}$/i.test(String(prefs.customAccent || '').trim()) ? String(prefs.customAccent).trim() : ''
      const accent = custom || baseSkin.accent
      const accentHover = custom || baseSkin.accentHover
      const accentSoft = custom ? hexWithAlpha(custom, dark ? 0.18 : 0.12) : baseSkin.accentSoft
      const border = custom ? hexWithAlpha(custom, dark ? 0.16 : 0.14) : baseSkin.border
      const borderStrong = custom ? hexWithAlpha(custom, dark ? 0.32 : 0.28) : baseSkin.borderStrong
      const surfAlpha = Math.max(0.55, Math.min(1, Number(prefs && prefs.surfaceOpacity) || 0.82))
      const glassSurface = hexWithAlpha(baseSkin.bgSurface, surfAlpha)
      const glassElevated = hexWithAlpha(baseSkin.bgElevated, Math.min(0.96, surfAlpha + 0.05))
      const codeBg = dark ? hexWithAlpha(baseSkin.bgSurface, 0.92) : hexWithAlpha(baseSkin.bgSurface, 0.78)
      const s = { ...baseSkin, accent, accentHover, accentSoft, border, borderStrong, glassSurface, glassElevated, codeBg }
      const hasWallpaper = !!isSafeWallpaperUrl(prefs && prefs.wallpaperUrl)
      const baseBg = hasWallpaper ? 'transparent' : s.bgBase
      const surface = glass || hasWallpaper ? s.glassSurface : s.bgSurface
      const elevated = glass || hasWallpaper ? s.glassElevated : s.bgElevated
      // 1. 标准核心语义 Token（兼顾各版本 DSH）
      const tokens = {
        '--dsw-alias-bg-base': baseBg,
        '--dsw-alias-bg-page': baseBg,
        '--dsw-alias-bg-canvas': baseBg,
        '--dsw-alias-bg-primary': baseBg,
        '--dsw-alias-bg-layer-0': baseBg,
        '--dsw-alias-bg-layer-1': surface,
        '--dsw-alias-bg-layer-2': elevated,
        '--dsw-alias-bg-layer-3': s.bgHover,
        '--dsw-alias-bg-secondary': surface,
        '--dsw-alias-bg-subtle': surface,
        '--dsw-alias-bg-sidebar': surface,
        '--dsw-alias-bg-sider': surface,
        '--dsw-alias-bg-elevated': elevated,
        '--dsw-alias-bg-card': elevated,
        '--dsw-alias-bg-input': elevated,
        '--dsw-alias-bg-composer': elevated,
        '--dsw-alias-bg-popover': elevated,
        '--dsw-alias-bg-float': elevated,
        '--dsw-alias-bg-code': s.codeBg,
        '--dsw-alias-code-bg': s.codeBg,
        '--dsw-alias-bg-hover': s.bgHover,
        '--dsw-alias-bg-active': s.accentSoft,
        '--dsw-alias-border-primary': s.borderStrong,
        '--dsw-alias-border-secondary': s.border,
        '--dsw-alias-border-subtle': s.border,
        '--dsw-alias-border-l1': s.border,
        '--dsw-alias-border-l2': s.borderStrong,
        '--dsw-alias-border-focus': s.accent,
        '--dsw-alias-brand-primary': s.accent,
        '--dsw-alias-brand-primary-hover': s.accentHover,
        '--dsw-alias-brand-primary-active': s.accent,
        '--dsw-alias-brand-primary-soft': s.accentSoft,
        '--dsw-alias-brand-bg': s.accent,
        '--dsw-alias-brand-text': s.accent,
        '--dsw-alias-interactive-primary': s.accent,
        '--dsw-alias-interactive-bg-hover': s.bgHover,
        '--dsw-alias-interactive-bg-selected': s.accentSoft,
        '--dsw-alias-label-primary': s.fg,
        '--dsw-alias-label-secondary': s.fg2,
        '--dsw-alias-text-primary': s.fg,
        '--dsw-alias-text-secondary': s.fg2,
        '--dsw-alias-scrollbar-thumb': s.borderStrong,
        '--dsw-alias-scrollbar-thumb-hover': s.accent,
      }
      // 2. 动态匹配当前客户端样式表中实际存在的所有 --dsw-alias-* Token，确保不同版本 DSH 都能 100% 命中
      for (const name of discoverDswTokens()) {
        if (tokens[name]) continue
        const low = name.toLowerCase()
        if (low.includes('danger') || low.includes('error') || low.includes('warn') || low.includes('success') || low.includes('red') || low.includes('green') || low.includes('syntax')) continue
        if (low.includes('code') && (low.includes('bg') || low.includes('surface'))) {
          tokens[name] = s.codeBg
          continue
        }
        if (low.includes('code')) continue
        if (low.includes('brand') || low.includes('accent')) {
          if (low.includes('soft') || low.includes('subtle') || low.includes('tint') || low.includes('light')) tokens[name] = s.accentSoft
          else if (low.includes('hover')) tokens[name] = s.accentHover
          else if (!low.includes('on-') && !low.includes('inverse')) tokens[name] = s.accent
        } else if (low.includes('scrollbar')) {
          if (low.includes('thumb')) tokens[name] = low.includes('hover') ? s.accent : s.borderStrong
        } else if (low.includes('border') || low.includes('divider') || low.includes('stroke')) {
          if (low.includes('focus') || low.includes('active') || low.includes('brand')) tokens[name] = s.accent
          else if (low.includes('strong') || low.includes('hover') || low.includes('l2')) tokens[name] = s.borderStrong
          else tokens[name] = s.border
        } else if (low.includes('bg') || low.includes('surface') || low.includes('fill')) {
          if (low.includes('hover') || low.includes('pressed')) tokens[name] = s.bgHover
          else if (low.includes('selected') || low.includes('active')) tokens[name] = s.accentSoft
          else if (low.includes('base') || low.includes('page') || low.includes('canvas') || low.includes('layer-0') || low.includes('root')) tokens[name] = s.bgBase
          else if (low.includes('elevated') || low.includes('card') || low.includes('input') || low.includes('composer') || low.includes('modal') || low.includes('popover') || low.includes('float') || low.includes('layer-2') || low.includes('layer-3')) tokens[name] = elevated
          else if (low.includes('sider') || low.includes('sidebar') || low.includes('subtle') || low.includes('secondary') || low.includes('layer-1') || low.includes('muted')) tokens[name] = surface
        }
      }
      return { skin: s, tokens }
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dsh_antigravity_snow_prefs_v2') || localStorage.getItem('dsh_antigravity_snow_prefs_v1')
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
      // DeepSeek Harness 官方深色主题标记
      if (body && (body.getAttribute?.('data-ds-dark-theme') != null || body.classList?.contains('ds-dark-theme'))) return true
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

    function parseCornerRadii(st, width, height) {
      const cap = Math.min(width / 2, height / 2)
      const one = v => {
        const n = parseFloat(v)
        return Number.isFinite(n) && n >= 0 ? Math.min(n, cap) : 0
      }
      const tl = one(st.borderTopLeftRadius)
      const tr = st.borderTopRightRadius != null ? one(st.borderTopRightRadius) : tl
      const br = st.borderBottomRightRadius != null ? one(st.borderBottomRightRadius) : tl
      const bl = st.borderBottomLeftRadius != null ? one(st.borderBottomLeftRadius) : tl
      return [tl, tr, br, bl]
    }

    function findComposerInput() {
      const candidates = Array.from(
        document.querySelectorAll('textarea, [contenteditable="true"][role="textbox"], [contenteditable="true"]'),
      ).filter(el => {
        const r = el.getBoundingClientRect()
        return r.width > 180 && r.height >= 18 && r.bottom > window.innerHeight * 0.40
      })
      if (candidates.length === 0) return null
      candidates.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)
      return candidates[0]
    }

    function isInputEmpty(input) {
      if (!input) return false
      if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
        return String(input.value || '').trim().length === 0
      }
      return String(input.textContent || '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim().length === 0
    }

    function fillComposerInput(input, text) {
      if (!input) return false
      try { input.focus?.() } catch {}
      if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
        const proto = input.tagName === 'TEXTAREA'
          ? (typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null)
          : (typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null)
        try {
          const desc = proto && Object.getOwnPropertyDescriptor(proto, 'value')
          if (desc && desc.set) desc.set.call(input, text)
          else input.value = text
        } catch {
          input.value = text
        }
        try {
          if (typeof input.setSelectionRange === 'function') input.setSelectionRange(text.length, text.length)
        } catch {}
        try {
          input.dispatchEvent(new Event('input', { bubbles: true }))
        } catch {}
      } else {
        // 先选中当前输入框内部全部内容，避免重复追加；execCommand 成功后不再二次写入或派发重复 InputEvent
        let inserted = false
        try {
          if (typeof window.getSelection === 'function' && typeof document.createRange === 'function') {
            const range = document.createRange()
            range.selectNodeContents(input)
            const sel = window.getSelection()
            if (sel) {
              sel.removeAllRanges()
              sel.addRange(range)
            }
          }
          if (typeof document.execCommand === 'function') {
            inserted = document.execCommand('insertText', false, text)
          }
        } catch {}
        const cleanNow = (input.textContent || '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim()
        if (!inserted && !cleanNow) {
          input.textContent = text
          try {
            input.dispatchEvent(new Event('input', { bubbles: true }))
          } catch {}
        }
      }
      return true
    }

    let lastQuickSendAt = 0
    let lastQuickText = ''
    function sendQuickPrompt(text, boxEl) {
      const now = Date.now()
      if (text === lastQuickText && now - lastQuickSendAt < 350) return false
      const input = findComposerInput()
      if (!input) return false
      lastQuickSendAt = now
      lastQuickText = text
      fillComposerInput(input, text)
      // 等 React 状态刷新启用发送按钮后再触发发送
      setTimeout(() => {
        const scope = (boxEl && boxEl.isConnected ? boxEl : input.parentElement) || document
        const btns = Array.from(scope.querySelectorAll?.('button') || [])
          .filter(b => !b.disabled && !b.classList?.contains('dsh-quick-btn'))
        let sendBtn = btns.find(b => b.type === 'submit' || /发送|send|submit|提交/i.test((b.getAttribute?.('aria-label') || b.title || b.textContent || '').trim()))
        if (!sendBtn && btns.length > 0) {
          // 兜底：取输入框内最靠右下角且带图标的按钮
          const iconBtns = btns.filter(b => b.querySelector?.('svg'))
          if (iconBtns.length > 0) {
            iconBtns.sort((a, b) => {
              const ra = a.getBoundingClientRect()
              const rb = b.getBoundingClientRect()
              return (rb.right + rb.bottom) - (ra.right + ra.bottom)
            })
            sendBtn = iconBtns[0]
          }
        }
        if (sendBtn && typeof sendBtn.click === 'function') {
          sendBtn.click()
        } else {
          try {
            if (typeof KeyboardEvent !== 'undefined') {
              input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }))
            }
          } catch {}
        }
      }, 50)
      return true
    }

    function readRecentTurns(composerBox) {
      const items = []
      const seen = new Set()
      const collect = (sel, role) => {
        try {
          for (const el of document.querySelectorAll(sel)) {
            if (!el || !el.isConnected || seen.has(el)) continue
            if (composerBox && (el === composerBox || (typeof composerBox.contains === 'function' && composerBox.contains(el)))) continue
            const txt = (el.textContent || '').trim()
            if (txt.length < 2) continue
            const r = el.getBoundingClientRect()
            if (r.width < 60 || r.height < 12 || r.bottom <= 0) continue
            seen.add(el)
            items.push({ role, text: txt.slice(-900), top: r.top })
          }
        } catch {}
      }
      collect('[data-message-author-role="user"], [data-role="user"], .turn.user .body', 'user')
      collect('[data-message-author-role="assistant"], [data-role="assistant"], .turn:not(.user) .body', 'assistant')
      if (items.length === 0) {
        collect('.markdown-body, .prose, article', 'assistant')
      }
      items.sort((a, b) => a.top - b.top)
      return items.slice(-4).map(({ role, text }) => ({ role, text }))
    }

    // ── OMP 风格幽灵提示词：优先调用 DSH 后端 AI 模型结合上下文生成，离线/失败时自动降级 ──
    function readLastTurnSnapshot(composerBox) {
      try {
        const selectors = [
          '[data-message-author-role="assistant"]',
          '[data-role="assistant"]',
          '.markdown-body',
          '.prose',
          'article',
          '.turn:not(.user) .body',
        ]
        let best = null
        let bestBottom = -1
        for (const sel of selectors) {
          for (const el of document.querySelectorAll(sel)) {
            if (!el || !el.isConnected) continue
            if (composerBox && (el === composerBox || (typeof composerBox.contains === 'function' && composerBox.contains(el)))) continue
            const txt = (el.textContent || '').trim()
            if (txt.length < 4) continue
            const r = el.getBoundingClientRect()
            if (r.width < 80 || r.height < 14 || r.bottom <= 0) continue
            if (r.bottom >= bestBottom) {
              bestBottom = r.bottom
              best = txt
            }
          }
          if (best) break
        }
        return best || ''
      } catch {
        return ''
      }
    }

    function isComposerStreaming(boxEl) {
      const scope = (boxEl && boxEl.isConnected ? boxEl : document)
      try {
        for (const b of scope.querySelectorAll('button')) {
          if (b.disabled || b.classList?.contains('dsh-quick-btn')) continue
          const label = `${b.getAttribute?.('aria-label') || ''} ${b.title || ''} ${b.textContent || ''}`.trim()
          if (/(停止|中止|中断|stop\s*generat|stop\s*stream|^stop$)/i.test(label)) return true
        }
      } catch {}
      return false
    }

    function buildGhostSuggestions(lastText) {
      const tail = String(lastText || '').slice(-420)
      const list = []
      const push = s => { if (s && !list.includes(s)) list.push(s) }
      if (/(失败|报错|error|fail|exception|异常|未通过)/i.test(tail)) {
        push('定位报错原因并修复')
        push('重新运行测试验证')
      } else if (/(方案|选项|倾向|建议|要不要|是否|需要我|可以吗|确认|哪一种|哪几项|[?？]\s*$)/i.test(tail)) {
        if (/方案/.test(tail)) push('按推荐方案开始')
        else push('开始')
        push('继续')
      } else if (/(测试.*通过|PASS|已完成|已修复|已修改|已实现|已落地)/i.test(tail)) {
        if (/推送|push|github/i.test(tail)) push('继续优化细节')
        else push('运行测试并提交推送')
        push('继续')
      } else if (/(计划|步骤|架构|设计|总结|摘要)/i.test(tail)) {
        push('开始按步骤实现')
        push('继续')
      } else {
        push('继续')
      }
      push('开始')
      push('检查并修复问题')
      return list.slice(0, 4)
    }

    function findComposerBox() {
      const leaf = findComposerInput()
      if (!leaf) return null
      const leafRect = leaf.getBoundingClientRect()
      let el = leaf
      let best = leaf
      let bestRect = leafRect
      let foundCard = false
      for (let i = 0; i < 6 && el && el.parentElement && el.parentElement !== document.body && el.parentElement !== document.documentElement; i++) {
        el = el.parentElement
        const r = el.getBoundingClientRect()
        if (r.width <= 200 || r.width >= window.innerWidth * 0.96) break
        if (r.height < 36 || r.height > Math.min(420, window.innerHeight * 0.55)) break
        // 一旦已找到圆角输入框卡片，若再往外明显变宽（如底部整行外栏）或失去圆角，立即停止，避免套到外层壳上
        if (foundCard && (r.width > bestRect.width + 48 || r.height > bestRect.height + 90)) break
        const st = getComputedStyle(el)
        const tl = parseFloat(st.borderTopLeftRadius) || 0
        const bl = parseFloat(st.borderBottomLeftRadius) || 0
        const hasRadius = tl >= 6 || bl >= 6
        if (foundCard && !hasRadius) break
        const hasBorder =
          (parseFloat(st.borderTopWidth) > 0 && st.borderTopColor !== 'rgba(0, 0, 0, 0)') ||
          (parseFloat(st.borderBottomWidth) > 0 && st.borderBottomColor !== 'rgba(0, 0, 0, 0)') ||
          (parseFloat(st.borderLeftWidth) > 0 && st.borderLeftColor !== 'rgba(0, 0, 0, 0)')
        const hasBg =
          (st.backgroundColor && st.backgroundColor !== 'rgba(0, 0, 0, 0)' && st.backgroundColor !== 'transparent') ||
          (st.backgroundImage && st.backgroundImage !== 'none')
        const hasShadowOrBlur =
          (st.boxShadow && st.boxShadow !== 'none') ||
          (st.backdropFilter && st.backdropFilter !== 'none')
        if (hasRadius && (hasBorder || hasBg || hasShadowOrBlur)) {
          best = el
          bestRect = r
          foundCard = true
        } else if (!foundCard && (hasBorder || hasBg) && r.width <= leafRect.width + 180) {
          best = el
          bestRect = r
        }
      }
      return best
    }

    function isComposerVisible(box, rect) {
      if (!box || !box.isConnected || rect.width < 100 || rect.height < 20) return false
      if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) return false
      if (typeof document.elementFromPoint === 'function') {
        const cx = Math.max(1, Math.min(window.innerWidth - 2, rect.left + rect.width * 0.5))
        const cy = Math.max(1, Math.min(window.innerHeight - 2, rect.top + rect.height * 0.5))
        const topEl = document.elementFromPoint(cx, cy)
        if (topEl && topEl !== box && !(typeof box.contains === 'function' && box.contains(topEl))) {
          return false
        }
      }
      return true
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

    function drawLanternGlow(ctx, x, y, r, dark, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, dark ? `rgba(255, 120, 75, ${a})` : `rgba(239, 68, 68, ${a * 0.7})`)
      g.addColorStop(0.5, dark ? `rgba(255, 96, 64, ${a * 0.35})` : `rgba(239, 68, 68, ${a * 0.22})`)
      g.addColorStop(1, 'rgba(239, 68, 68, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    function renderCornerOverlay(canvas, width, height, radii, dark, themeId) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const padTop = 14
      const cw = Math.max(1, Math.ceil(width * dpr))
      const ch = Math.max(1, Math.ceil((height + padTop) * dpr))
      canvas.width = cw
      canvas.height = ch
      canvas.style.width = `${width}px`
      canvas.style.height = `${height + padTop}px`

      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height + padTop)

      const rArr = Array.isArray(radii) ? radii : [radii, radii, radii, radii]
      // 尺寸变化时重新预渲染背景光晕，避免每次扫描输入框都重画径向渐变
      const bgKey = `${cw}x${ch}:${rArr.map(n => Math.round(n)).join(',')}:${dark}:${themeId}`
      if (canvas._bgKey === bgKey && canvas._bgData) {
        ctx.putImageData(canvas._bgData, 0, 0)
      } else {
        canvas._bgKey = bgKey
        drawCornerBackground(ctx, width, height, rArr, dark, themeId, padTop)
        try {
          canvas._bgData = ctx.getImageData(0, 0, cw, ch)
        } catch {
          canvas._bgData = null
        }
      }
      drawCornerArtwork(ctx, width, height, rArr, dark, themeId, padTop)
    }

    function drawCornerBackground(ctx, width, height, radii, dark, themeId, padTop) {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(0, padTop, width, height, radii)
      ctx.clip()

      const palettes = {
        winter: { mist: dark ? '148, 206, 255' : '120, 178, 236', rim: dark ? 'rgba(160, 212, 255, 0.28)' : 'rgba(116, 174, 232, 0.36)' },
        christmas: { mist: dark ? '250, 204, 120' : '220, 165, 95', rim: dark ? 'rgba(248, 196, 112, 0.30)' : 'rgba(202, 138, 60, 0.36)' },
        halloween: { mist: dark ? '192, 112, 255' : '168, 85, 247', rim: dark ? 'rgba(245, 158, 11, 0.32)' : 'rgba(217, 119, 6, 0.36)' },
        sakura: { mist: dark ? '249, 168, 212' : '244, 143, 177', rim: dark ? 'rgba(249, 168, 212, 0.28)' : 'rgba(236, 120, 164, 0.36)' },
        summer: { mist: dark ? '134, 239, 172' : '74, 222, 128', rim: dark ? 'rgba(134, 239, 172, 0.26)' : 'rgba(34, 197, 94, 0.32)' },
        autumn: { mist: dark ? '251, 146, 60' : '234, 118, 42', rim: dark ? 'rgba(251, 146, 60, 0.28)' : 'rgba(217, 119, 6, 0.34)' },
        lunar: { mist: dark ? '248, 113, 113' : '239, 68, 68', rim: dark ? 'rgba(251, 191, 36, 0.34)' : 'rgba(217, 119, 6, 0.38)' },
        newyear: { mist: dark ? '251, 191, 36' : '234, 160, 20', rim: dark ? 'rgba(253, 224, 71, 0.32)' : 'rgba(202, 138, 4, 0.36)' },
        valentine: { mist: dark ? '244, 114, 182' : '236, 72, 153', rim: dark ? 'rgba(249, 168, 212, 0.32)' : 'rgba(219, 39, 119, 0.34)' },
        midautumn: { mist: dark ? '253, 224, 71' : '234, 179, 8', rim: dark ? 'rgba(254, 240, 138, 0.32)' : 'rgba(202, 138, 4, 0.36)' },
        qixi: { mist: dark ? '192, 132, 252' : '147, 51, 234', rim: dark ? 'rgba(232, 121, 249, 0.32)' : 'rgba(168, 85, 247, 0.34)' },
        aurora: { mist: dark ? '52, 211, 153' : '16, 185, 129', rim: dark ? 'rgba(103, 232, 249, 0.30)' : 'rgba(6, 182, 212, 0.32)' },
        plumrain: { mist: dark ? '125, 211, 252' : '56, 189, 248', rim: dark ? 'rgba(148, 163, 184, 0.32)' : 'rgba(71, 85, 105, 0.30)' },
      }
      const pal = palettes[themeId] || palettes.winter

      // 柔和全框内晕，保证输入框四边与四角完整包裹无断层
      const edgeTop = ctx.createLinearGradient(0, padTop, 0, padTop + Math.min(34, height * 0.42))
      edgeTop.addColorStop(0, `rgba(${pal.mist}, ${dark ? 0.08 : 0.09})`)
      edgeTop.addColorStop(1, `rgba(${pal.mist}, 0)`)
      ctx.fillStyle = edgeTop
      ctx.fillRect(0, padTop, width, Math.min(34, height * 0.42))

      const edgeBot = ctx.createLinearGradient(0, padTop + height, 0, padTop + height - Math.min(28, height * 0.35))
      edgeBot.addColorStop(0, `rgba(${pal.mist}, ${dark ? 0.065 : 0.075})`)
      edgeBot.addColorStop(1, `rgba(${pal.mist}, 0)`)
      ctx.fillStyle = edgeBot
      ctx.fillRect(0, padTop + height - Math.min(28, height * 0.35), width, Math.min(28, height * 0.35))

      const corners = [
        { x: width, y: padTop, rad: Math.min(200, width * 0.28), a: dark ? 0.16 : 0.17 },
        { x: width, y: padTop + height, rad: Math.min(155, width * 0.22), a: dark ? 0.11 : 0.12 },
        { x: 0, y: padTop + height, rad: Math.min(165, width * 0.22), a: dark ? 0.12 : 0.13 },
        { x: 0, y: padTop, rad: Math.min(130, width * 0.18), a: dark ? 0.10 : 0.11 },
      ]
      for (const c of corners) {
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rad)
        g.addColorStop(0, `rgba(${pal.mist}, ${c.a * 0.85})`)
        g.addColorStop(0.55, `rgba(${pal.mist}, ${c.a * 0.28})`)
        g.addColorStop(1, `rgba(${pal.mist}, 0)`)
        ctx.fillStyle = g
        ctx.fillRect(0, padTop, width, height)
      }

      ctx.restore()
    }

    function drawCornerArtwork(ctx, width, height, radii, dark, themeId, padTop) {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(0, padTop, width, height, radii)
      ctx.clip()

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
        // 左下角放置灯笼：避开首行文字，只作角落点缀
        drawMiniLantern(ctx, 20, padTop + height - 16, dark)
      } else if (themeId === 'newyear') {
        const rgb = dark ? '253, 224, 71' : '202, 138, 4'
        drawSparkle(ctx, width - 16, padTop + 14, 7, rgb, dark ? 0.8 : 0.7)
        drawSparkle(ctx, width - 34, padTop + 8, 4, rgb, dark ? 0.6 : 0.5)
        drawSparkle(ctx, 18, padTop + height - 12, 5.5, rgb, dark ? 0.7 : 0.6)
        drawGlowingDot(ctx, width - 10, padTop + 30, 2.4, rgb, 0.55)
        drawGlowingDot(ctx, 34, padTop + height - 8, 2, rgb, 0.5)
      } else if (themeId === 'valentine') {
        const rgb = dark ? '251, 113, 133' : '225, 29, 72'
        drawHeart(ctx, width - 16, padTop + 14, 6.5, 0.4, rgb, dark ? 0.7 : 0.6)
        drawHeart(ctx, width - 32, padTop + 8, 4, -0.5, rgb, dark ? 0.5 : 0.45)
        drawHeart(ctx, 16, padTop + height - 12, 5.5, -0.3, rgb, dark ? 0.6 : 0.5)
        drawHeart(ctx, 30, padTop + height - 6, 3.2, 0.5, rgb, dark ? 0.45 : 0.4)
      } else if (themeId === 'midautumn') {
        drawCrescent(ctx, width - 22, padTop + 18, 9, dark)
        drawMiniLantern(ctx, 20, padTop + height - 16, dark)
      } else if (themeId === 'qixi') {
        // 鹊桥：对角两簇星尘之间的一拱微光 + 相隔的双星
        const rgb = dark ? '216, 180, 254' : '147, 51, 234'
        const rgbWarm = dark ? '253, 230, 138' : '217, 119, 6'
        const arcY = padTop + height - 26
        ctx.save()
        const g = ctx.createLinearGradient(width * 0.55, arcY, width, arcY - 40)
        g.addColorStop(0, 'rgba(192, 132, 252, 0)')
        g.addColorStop(0.5, 'rgba(216, 180, 254, 0.42)')
        g.addColorStop(1, 'rgba(253, 230, 138, 0.10)')
        ctx.strokeStyle = g
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(width * 0.56, arcY)
        ctx.quadraticCurveTo(width * 0.82, arcY - 46, width - 6, arcY - 26)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(width * 0.62, arcY + 4)
        ctx.quadraticCurveTo(width * 0.84, arcY - 34, width - 10, arcY - 16)
        ctx.stroke()
        ctx.restore()
        for (let k = 0; k < 7; k++) {
          const t = k / 6
          const bx = width * 0.58 + (width * 0.40) * t
          const by = arcY - 6 - Math.sin(t * Math.PI) * 30
          drawGlowingDot(ctx, bx, by, 1.5 + t * 0.6, rgb, dark ? 0.42 : 0.34)
        }
        drawSparkle(ctx, width - 18, padTop + 12, 6.5, rgbWarm, dark ? 0.85 : 0.7)
        drawSparkle(ctx, width - 34, padTop + 20, 4, rgb, dark ? 0.65 : 0.55)
        drawGlowingDot(ctx, 18, padTop + 14, 2.2, rgb, 0.5)
      } else if (themeId === 'aurora') {
        // 极光角饰：贴着右缘的柔和竖向光丝
        const wisps = [
          { c: '52, 211, 153', x: width - 34, w: 66, a: 0.26 },
          { c: '56, 189, 248', x: width - 66, w: 50, a: 0.19 },
          { c: '167, 139, 250', x: width - 12, w: 40, a: 0.16 },
        ]
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        for (const wsp of wisps) {
          const sprite = getSoftBand(wsp.c, 1).c
          ctx.globalAlpha = wsp.a * (dark ? 1 : 0.5)
          ctx.drawImage(sprite, wsp.x - wsp.w / 2, padTop - 4, wsp.w, height + 14)
        }
        ctx.globalAlpha = 1
        ctx.restore()
        const starRgb = dark ? '226, 240, 255' : '71, 85, 105'
        const stars = [
          [width - 16, padTop + 12, 2.4],
          [width - 40, padTop + 8, 1.7],
          [width - 28, padTop + 26, 1.4],
          [width - 58, padTop + 20, 1.2],
          [20, padTop + height - 14, 2.0],
          [40, padTop + height - 8, 1.4],
        ]
        for (const [sx, sy, sr] of stars) drawGlowingDot(ctx, sx, sy, sr, starRgb, dark ? 0.62 : 0.4)
      } else if (themeId === 'plumrain') {
        // 梅雨角饰：斜雨丝 + 水面涟漪
        const rainCol = dark ? 'rgba(186, 230, 253, 0.50)' : 'rgba(100, 116, 139, 0.38)'
        ctx.strokeStyle = rainCol
        ctx.lineWidth = 1
        ctx.lineCap = 'round'
        for (let k = 0; k < 9; k++) {
          const rx = width - 8 - ((k * 37) % 150)
          const ry = padTop + 4 + ((k * 23) % Math.max(20, height - 16))
          ctx.beginPath()
          ctx.moveTo(rx, ry)
          ctx.lineTo(rx - 3.2, ry + 11)
          ctx.stroke()
        }
        const rippleCol = dark ? 'rgba(125, 211, 252, 0.45)' : 'rgba(51, 65, 85, 0.32)'
        for (const [cx, cy, rr] of [[width - 34, padTop + height - 12, 7], [width - 56, padTop + height - 7, 4.5], [width - 18, padTop + height - 6, 3.4]]) {
          ctx.strokeStyle = rippleCol
          ctx.lineWidth = 0.9
          ctx.beginPath()
          ctx.ellipse(cx, cy, rr, rr * 0.36, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      ctx.restore()
    }

    // ── Particle Factory & Renderers ────────────────────────────────────────

    function createParticle(i, total, viewW, viewH, themeId) {
      const ratio = i / Math.max(1, total)
      const layer = ratio < 0.48 ? 0 : ratio < 0.82 ? 1 : 2
      const base = {
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: layer === 0 ? 1.2 + Math.random() * 0.8 : layer === 1 ? 2.0 + Math.random() * 1.1 : 3.2 + Math.random() * 1.6,
        vy: layer === 0 ? 11 + Math.random() * 7 : layer === 1 ? 18 + Math.random() * 10 : 27 + Math.random() * 12,
        vx: (Math.random() - 0.35) * (layer === 0 ? 4 : layer === 1 ? 7 : 11),
        swayAmp: layer === 0 ? 5 : layer === 1 ? 9 : 13,
        swayFreq: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.1,
        alpha: layer === 0 ? 0.22 + Math.random() * 0.14 : layer === 1 ? 0.34 + Math.random() * 0.16 : 0.48 + Math.random() * 0.18,
        layer,
        variant: i % 5,
      }
      if (themeId === 'sakura') {
        base.r = layer === 0 ? 2.6 + Math.random() * 1.0 : layer === 1 ? 3.6 + Math.random() * 1.3 : 4.8 + Math.random() * 1.6
        base.vy *= 0.68
        base.vx = 6 + Math.random() * 10
        base.alpha *= 0.85
      } else if (themeId === 'newyear') {
        base.r = layer === 0 ? 1.8 + Math.random() * 0.7 : layer === 1 ? 2.5 + Math.random() * 0.9 : 3.2 + Math.random() * 1.1
        base.vy *= 0.75
        base.vx = (Math.random() - 0.5) * 14
        base.vrot = (Math.random() - 0.5) * 2.8
        base.alpha *= 0.8
      } else if (themeId === 'valentine') {
        base.r = layer === 0 ? 2.8 + Math.random() * 0.9 : layer === 1 ? 3.8 + Math.random() * 1.2 : 5.0 + Math.random() * 1.5
        base.vy = -(layer === 0 ? 8 + Math.random() * 6 : layer === 1 ? 13 + Math.random() * 8 : 19 + Math.random() * 9)
        base.vx = (Math.random() - 0.5) * 8
        base.swayAmp = 10 + Math.random() * 8
        base.alpha *= 0.78
      } else if (themeId === 'midautumn') {
        // 桂花微落 + 清辉微尘
        base.r = layer === 0 ? 1.5 + Math.random() * 0.7 : layer === 1 ? 2.4 + Math.random() * 1.0 : 3.4 + Math.random() * 1.2
        base.vy = layer === 0 ? -(4 + Math.random() * 5) : 9 + Math.random() * 9
        base.vx = (Math.random() - 0.3) * 10
        base.swayAmp = 9 + Math.random() * 10
        base.alpha *= 0.82
      } else if (themeId === 'autumn') {
        base.r = layer === 0 ? 3.0 + Math.random() * 1.2 : layer === 1 ? 4.4 + Math.random() * 1.6 : 6.0 + Math.random() * 2.0
        base.vy *= 0.75
        base.vx = 8 + Math.random() * 12
        base.alpha *= 0.86
      } else if (themeId === 'summer') {
        base.r = layer === 0 ? 1.3 + Math.random() * 0.6 : layer === 1 ? 1.9 + Math.random() * 0.8 : 2.5 + Math.random() * 0.9
        base.vy = -(3.5 + Math.random() * 6)
        base.vx = (Math.random() - 0.5) * 10
        base.swayAmp = 14 + Math.random() * 12
        base.alpha *= 0.85
      } else if (themeId === 'lunar') {
        base.vy = -(layer === 0 ? 8 + Math.random() * 7 : layer === 1 ? 14 + Math.random() * 9 : 21 + Math.random() * 10)
        base.alpha *= 0.82
      } else if (themeId === 'halloween') {
        base.vy = layer === 2 && i % 6 === 0 ? -5 - Math.random() * 6 : base.vy * 0.52
        base.alpha *= 0.78
        if (layer === 2 && i % 6 === 0) {
          base.vx = (Math.random() < 0.5 ? 1 : -1) * (20 + Math.random() * 14)
          base.r = 5.0 + Math.random() * 2.0
        }
      } else if (themeId === 'qixi') {
        // 星尘缓慢上升 + 疏密不一的星点闪烁
        base.r = layer === 0 ? 1.1 + Math.random() * 0.7 : layer === 1 ? 1.7 + Math.random() * 0.9 : 2.4 + Math.random() * 1.1
        base.vy = -(2 + Math.random() * 7)
        base.vx = (Math.random() - 0.5) * 6
        base.swayAmp = 6 + Math.random() * 8
        base.alpha *= 0.8
      } else if (themeId === 'aurora') {
        // 极光下的碎冰星尘：几乎静止，靠闪烁与轻微下沉制造层次
        base.r = layer === 0 ? 1.0 + Math.random() * 0.6 : layer === 1 ? 1.5 + Math.random() * 0.8 : 2.1 + Math.random() * 0.9
        base.vy = 2.5 + Math.random() * 6
        base.vx = (Math.random() - 0.5) * 5
        base.swayAmp = 8 + Math.random() * 10
        base.swayFreq *= 0.6
        base.alpha *= 0.72
      } else if (themeId === 'plumrain') {
        // 斜雨：细长、快、少摇摆
        base.r = layer === 0 ? 1.0 + Math.random() * 0.5 : layer === 1 ? 1.4 + Math.random() * 0.6 : 1.9 + Math.random() * 0.8
        base.vy = layer === 0 ? 190 + Math.random() * 70 : layer === 1 ? 260 + Math.random() * 90 : 330 + Math.random() * 110
        base.vx = 34 + Math.random() * 26
        base.swayAmp = 1.5 + Math.random() * 1.5
        base.swayFreq *= 0.35
        base.alpha *= 0.62
      }
      return base
    }

    // 预渲染光点精灵：避免每帧为每个粒子创建径向渐变（大幅降低 CPU 占用）
    const glowSprites = new Map()
    function getGlowSprite(rgb, r) {
      const rb = Math.max(0.5, Math.round(r * 4) / 4)
      const key = `${rgb}|${rb}`
      let s = glowSprites.get(key)
      if (!s) {
        if (glowSprites.size > 500) glowSprites.clear()
        const sc = Math.min(window.devicePixelRatio || 1, 2)
        const R = rb * 1.45
        const size = Math.max(2, Math.ceil(R * 2 * sc))
        const c = document.createElement('canvas')
        c.width = c.height = size
        const g = c.getContext('2d')
        const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
        grad.addColorStop(0, `rgba(${rgb}, 1)`)
        grad.addColorStop(0.55, `rgba(${rgb}, 0.65)`)
        grad.addColorStop(1, `rgba(${rgb}, 0)`)
        g.fillStyle = grad
        g.fillRect(0, 0, size, size)
        s = { c, R }
        glowSprites.set(key, s)
      }
      return s
    }

    function drawGlowingDot(ctx, x, y, r, rgb, a) {
      const s = getGlowSprite(rgb, r)
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * Math.max(0, Math.min(1, a))
      ctx.drawImage(s.c, x - s.R, y - s.R, s.R * 2, s.R * 2)
      ctx.globalAlpha = prev
    }

    function drawHeart(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.sin(rot) * 0.35)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, r * 0.9)
      ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.45)
      ctx.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9)
      ctx.fill()
      ctx.restore()
    }

    function drawConfetti(ctx, x, y, r, rot, tumble, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(tumble)))
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.fillRect(-r * 0.5, -r, r, r * 2)
      ctx.restore()
    }

    function drawSparkle(ctx, x, y, s, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -s)
      ctx.quadraticCurveTo(s * 0.12, -s * 0.12, s, 0)
      ctx.quadraticCurveTo(s * 0.12, s * 0.12, 0, s)
      ctx.quadraticCurveTo(-s * 0.12, s * 0.12, -s, 0)
      ctx.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s)
      ctx.fill()
      ctx.restore()
    }

    function drawCrescent(ctx, x, y, r, dark) {
      ctx.save()
      const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.4)
      glow.addColorStop(0, dark ? 'rgba(254, 240, 138, 0.35)' : 'rgba(234, 179, 8, 0.24)')
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = dark ? 'rgba(254, 240, 138, 0.88)' : 'rgba(202, 138, 4, 0.82)'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.88, 0, Math.PI * 2, true)
      ctx.fill('evenodd')
      ctx.restore()
    }

    // 预渲染六角真实雪花精灵：兼顾真实晶体细节与低 CPU 占用
    const flakeSprites = new Map()
    function getFlakeSprite(rgb, r, style) {
      const rb = Math.max(2, Math.round(r * 2) / 2)
      const key = `${rgb}|${rb}|${style}`
      let s = flakeSprites.get(key)
      if (!s) {
        if (flakeSprites.size > 200) flakeSprites.clear()
        const sc = Math.min(window.devicePixelRatio || 1, 2)
        const R = rb * 1.55
        const size = Math.max(4, Math.ceil(R * 2 * sc))
        const c = document.createElement('canvas')
        c.width = c.height = size
        const g = c.getContext('2d')
        g.scale(sc, sc)
        g.translate(R, R)
        g.strokeStyle = `rgba(${rgb}, 0.95)`
        g.lineCap = 'round'
        g.lineWidth = Math.max(0.65, rb * 0.16)
        const arm = rb * 1.22
        for (let k = 0; k < 6; k++) {
          g.save()
          g.rotate((k * Math.PI) / 3)
          g.beginPath()
          g.moveTo(0, 0)
          g.lineTo(0, -arm)
          // 枝晶侧叉
          const b1 = arm * 0.48
          const b2 = arm * 0.76
          const bl1 = arm * (style ? 0.36 : 0.28)
          const bl2 = arm * 0.22
          g.moveTo(0, -b1)
          g.lineTo(-bl1 * 0.7, -b1 - bl1 * 0.7)
          g.moveTo(0, -b1)
          g.lineTo(bl1 * 0.7, -b1 - bl1 * 0.7)
          g.moveTo(0, -b2)
          g.lineTo(-bl2 * 0.7, -b2 - bl2 * 0.7)
          g.moveTo(0, -b2)
          g.lineTo(bl2 * 0.7, -b2 - bl2 * 0.7)
          g.stroke()
          g.restore()
        }
        // 中心微弱冰核
        g.fillStyle = `rgba(${rgb}, 0.75)`
        g.beginPath()
        g.arc(0, 0, Math.max(0.5, rb * 0.22), 0, Math.PI * 2)
        g.fill()
        s = { c, R }
        flakeSprites.set(key, s)
      }
      return s
    }

    function drawSnowflake(ctx, x, y, r, rot, rgb, a, style) {
      const s = getFlakeSprite(rgb, r, style)
      ctx.save()
      ctx.globalAlpha *= Math.max(0, Math.min(1, a))
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.drawImage(s.c, -s.R, -s.R, s.R * 2, s.R * 2)
      ctx.restore()
    }

    function drawOsmanthus(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.55, r * 0.34, r * 0.52, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    function drawSakuraPetal(ctx, x, y, r, rot, tumble, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, 0.52 + 0.48 * Math.abs(Math.cos(tumble)))
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      // 真实樱花花瓣尖端带微缺口
      ctx.moveTo(0, r * 0.95)
      ctx.bezierCurveTo(r * 0.95, r * 0.45, r * 0.9, -r * 0.75, r * 0.22, -r * 0.95)
      ctx.lineTo(0, -r * 0.62)
      ctx.lineTo(-r * 0.22, -r * 0.95)
      ctx.bezierCurveTo(-r * 0.9, -r * 0.75, -r * 0.95, r * 0.45, 0, r * 0.95)
      ctx.fill()
      ctx.restore()
    }

    function drawAutumnLeaf(ctx, x, y, r, rot, tumble, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, 0.46 + 0.54 * Math.abs(Math.cos(tumble)))
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      // 真实五裂枫叶轮廓
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.15)
      ctx.lineTo(r * 0.24, -r * 0.45)
      ctx.lineTo(r * 0.88, -r * 0.55)
      ctx.lineTo(r * 0.45, -r * 0.05)
      ctx.lineTo(r * 0.75, r * 0.38)
      ctx.lineTo(r * 0.18, r * 0.36)
      ctx.lineTo(0, r * 0.85)
      ctx.lineTo(-r * 0.18, r * 0.36)
      ctx.lineTo(-r * 0.75, r * 0.38)
      ctx.lineTo(-r * 0.45, -r * 0.05)
      ctx.lineTo(-r * 0.88, -r * 0.55)
      ctx.lineTo(-r * 0.24, -r * 0.45)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // 形状精灵缓存：花瓣/枫叶/爱心/彩纸/星芒等路径图形预渲染为位图，
    // 每帧只做一次 drawImage + 旋转/压扁，避免重复走贝塞尔路径（约省 40~60% 绘制耗时）。
    const shapeSprites = new Map()
    function getShapeSprite(kind, rgb, r) {
      const rb = Math.max(1.5, Math.round(r * 2) / 2)
      const key = `${kind}|${rgb}|${rb}`
      let s = shapeSprites.get(key)
      if (s) return s
      if (shapeSprites.size > 400) shapeSprites.clear()
      const sc = Math.min(window.devicePixelRatio || 1, 2)
      const R = rb * 1.3
      const size = Math.max(4, Math.ceil(R * 2 * sc))
      const c = document.createElement('canvas')
      c.width = c.height = size
      const g = c.getContext('2d')
      g.scale(sc, sc)
      g.translate(R, R)
      const draw = SHAPE_DRAWERS[kind]
      if (draw) draw(g, rgb, rb)
      s = { c, R }
      shapeSprites.set(key, s)
      return s
    }

    // 各种形状的签名不同（有的带 tumble），这里统一成 (ctx, rgb, r) 的适配器，
    // 否则多传一个参数会让 drawX(...) 把数字当颜色、把颜色串当 alpha，画出一片怪色。
    const SHAPE_DRAWERS = {
      sakura: (g, rgb, r) => drawSakuraPetal(g, 0, 0, r, 0, 0, rgb, 1),
      leaf: (g, rgb, r) => drawAutumnLeaf(g, 0, 0, r, 0, 0, rgb, 1),
      heart: (g, rgb, r) => drawHeart(g, 0, 0, r, 0, rgb, 1),
      confetti: (g, rgb, r) => drawConfetti(g, 0, 0, r, 0, 0, rgb, 1),
      sparkle: (g, rgb, r) => drawSparkle(g, 0, 0, r, rgb, 1),
      osmanthus: (g, rgb, r) => drawOsmanthus(g, 0, 0, r, 0, rgb, 1),
    }

    function drawCachedShape(ctx, kind, x, y, r, rot, flatten, rgb, a) {
      const s = getShapeSprite(kind, rgb, r)
      ctx.save()
      ctx.globalAlpha *= Math.max(0, Math.min(1, a))
      ctx.translate(x, y)
      if (rot) ctx.rotate(rot)
      if (flatten !== 1) ctx.scale(1, flatten)
      ctx.drawImage(s.c, -s.R, -s.R, s.R * 2, s.R * 2)
      ctx.restore()
    }

    function drawRainStreak(ctx, x, y, r, rgb, a, len) {
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * Math.max(0, Math.min(1, a))
      ctx.strokeStyle = `rgba(${rgb}, 1)`
      ctx.lineWidth = Math.max(0.7, r * 0.42)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - len * 0.30, y + len)
      ctx.stroke()
      ctx.globalAlpha = prev
    }

    function drawSkyBridge(ctx, x, y, r, rgb, a) {
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * Math.max(0, Math.min(1, a))
      ctx.strokeStyle = `rgba(${rgb}, 1)`
      ctx.lineWidth = Math.max(0.6, r * 0.3)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(x, y, r * 1.15, Math.PI * 1.12, Math.PI * 1.88)
      ctx.stroke()
      ctx.globalAlpha = prev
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

    // 流星 / 光尾：用于极光、七夕、跨年等氛围
    function makeMeteor(viewW, viewH, seedRandom) {
      const fromLeft = seedRandom() < 0.5
      const speed = 460 + seedRandom() * 340
      const angle = (fromLeft ? 0.52 : 0.62) + seedRandom() * 0.16
      return {
        x: fromLeft ? -60 : viewW * (0.1 + seedRandom() * 0.5),
        y: seedRandom() * viewH * 0.4 - 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.32 + seedRandom() * 0.22,
        len: 90 + seedRandom() * 120,
        w: 1.1 + seedRandom() * 1.4,
      }
    }

    // 柔和光带精灵：纵向渐隐 + 横向羽化 + 可选竖向光丝，用于极光与银河
    const softBandCache = new Map()
    function getSoftBand(rgb, rays) {
      const key = `${rgb}|${rays ? 1 : 0}`
      let s = softBandCache.get(key)
      if (s) return s
      const W = 256
      const H = 256
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      const vg = g.createLinearGradient(0, 0, 0, H)
      vg.addColorStop(0, `rgba(${rgb}, 0)`)
      vg.addColorStop(0.18, `rgba(${rgb}, 0.55)`)
      vg.addColorStop(0.52, `rgba(${rgb}, 0.34)`)
      vg.addColorStop(1, `rgba(${rgb}, 0)`)
      g.fillStyle = vg
      g.fillRect(0, 0, W, H)
      if (rays) {
        g.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 16; i++) {
          const x = Math.random() * W
          const w = 1.2 + Math.random() * 5.5
          const a = 0.025 + Math.random() * 0.07
          const rg = g.createLinearGradient(0, 0, 0, H)
          rg.addColorStop(0, `rgba(${rgb}, 0)`)
          rg.addColorStop(0.3 + Math.random() * 0.2, `rgba(${rgb}, ${a})`)
          rg.addColorStop(1, `rgba(${rgb}, 0)`)
          g.fillStyle = rg
          g.fillRect(x, 0, w, H)
        }
        g.globalCompositeOperation = 'source-over'
      }
      g.globalCompositeOperation = 'destination-in'
      const hg = g.createLinearGradient(0, 0, W, 0)
      hg.addColorStop(0, 'rgba(0, 0, 0, 0)')
      hg.addColorStop(0.3, 'rgba(0, 0, 0, 0.55)')
      hg.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
      hg.addColorStop(0.7, 'rgba(0, 0, 0, 0.55)')
      hg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      g.fillStyle = hg
      g.fillRect(0, 0, W, H)
      g.globalCompositeOperation = 'source-over'
      s = { c }
      softBandCache.set(key, s)
      return s
    }

    // ── 背景氛围层（Ambient Backdrop） ──────────────────────────────────────
    // 每个主题一套：顶部/底部光雾、暗角、漂浮光斑（bokeh）、月光、云雾、光束、
    // 烟花与远雷。静态部分（光雾+暗角）按尺寸/主题缓存，动态部分只做少量位图合成。

    const AMBIENT = {
      winter: { top: '150, 200, 245', topA: 0.16, bot: '90, 140, 205', botA: 0.13, bokeh: ['160, 205, 255', '210, 232, 255'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.35, rays: 0, fire: 0, bolt: 0 },
      christmas: { top: '255, 198, 130', topA: 0.15, bot: '200, 90, 70', botA: 0.12, bokeh: ['255, 214, 150', '255, 172, 162'], bokehA: 0.086, bokehN: 8, moon: 0, clouds: 0.25, rays: 0, fire: 0, bolt: 0 },
      halloween: { top: '150, 92, 220', topA: 0.17, bot: '238, 150, 62', botA: 0.13, bokeh: ['200, 152, 255', '255, 184, 104'], bokehA: 0.086, bokehN: 9, moon: 1, clouds: 0.55, rays: 0, fire: 0, bolt: 0 },
      sakura: { top: '255, 192, 216', topA: 0.17, bot: '240, 152, 190', botA: 0.11, bokeh: ['255, 206, 230', '255, 232, 242'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.2, rays: 1, fire: 0, bolt: 0 },
      summer: { top: '42, 122, 112', topA: 0.15, bot: '18, 58, 84', botA: 0.13, bokeh: ['160, 236, 172', '226, 242, 152'], bokehA: 0.072, bokehN: 8, moon: 1, clouds: 0.2, rays: 0, fire: 0, bolt: 0 },
      autumn: { top: '255, 172, 92', topA: 0.15, bot: '180, 92, 42', botA: 0.16, bokeh: ['255, 192, 122', '236, 142, 82'], bokehA: 0.079, bokehN: 8, moon: 0, clouds: 0.3, rays: 0, fire: 0, bolt: 0 },
      lunar: { top: '232, 92, 72', topA: 0.10, bot: '255, 168, 74', botA: 0.13, bokeh: ['255, 200, 122', '255, 142, 112'], bokehA: 0.086, bokehN: 9, moon: 0, clouds: 0.25, rays: 0, fire: 1, bolt: 0 },
      newyear: { top: '250, 202, 112', topA: 0.10, bot: '122, 170, 230', botA: 0.11, bokeh: ['255, 220, 152', '192, 220, 255'], bokehA: 0.086, bokehN: 9, moon: 0, clouds: 0.2, rays: 0, fire: 0.7, bolt: 0 },
      valentine: { top: '255, 172, 202', topA: 0.17, bot: '228, 118, 158', botA: 0.12, bokeh: ['255, 196, 216', '255, 226, 236'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.2, rays: 0, fire: 0, bolt: 0 },
      midautumn: { top: '250, 222, 132', topA: 0.13, bot: '198, 158, 80', botA: 0.10, bokeh: ['255, 236, 162', '255, 212, 142'], bokehA: 0.072, bokehN: 7, moon: 1, clouds: 1, rays: 0, fire: 0, bolt: 0 },
      qixi: { top: '150, 122, 240', topA: 0.17, bot: '88, 68, 178', botA: 0.12, bokeh: ['200, 172, 255', '255, 226, 152'], bokehA: 0.086, bokehN: 9, moon: 0, clouds: 0.35, rays: 0, fire: 0, bolt: 0 },
      aurora: { top: '58, 198, 170', topA: 0.11, bot: '28, 96, 118', botA: 0.09, bokeh: ['150, 240, 210', '182, 230, 255'], bokehA: 0.058, bokehN: 6, moon: 0, clouds: 0.15, rays: 0, fire: 0, bolt: 0 },
      plumrain: { top: '118, 158, 198', topA: 0.15, bot: '58, 88, 118', botA: 0.13, bokeh: ['182, 208, 234', '152, 178, 210'], bokehA: 0.058, bokehN: 6, moon: 0, clouds: 0.85, rays: 0, fire: 0, bolt: 1 },
    }

    const blobSprites = new Map()
    function getBlobSprite(rgb) {
      let c = blobSprites.get(rgb)
      if (c) return c
      const S = 96
      c = document.createElement('canvas')
      c.width = c.height = S
      const g = c.getContext('2d')
      const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
      grad.addColorStop(0, `rgba(${rgb}, 0.95)`)
      grad.addColorStop(0.45, `rgba(${rgb}, 0.45)`)
      grad.addColorStop(0.78, `rgba(${rgb}, 0.12)`)
      grad.addColorStop(1, `rgba(${rgb}, 0)`)
      g.fillStyle = grad
      g.fillRect(0, 0, S, S)
      blobSprites.set(rgb, c)
      return c
    }

    const raySprites = new Map()
    function getRaySprite(rgb) {
      let c = raySprites.get(rgb)
      if (c) return c
      const W = 64
      const H = 256
      c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      const side = g.createLinearGradient(0, 0, W, 0)
      side.addColorStop(0, `rgba(${rgb}, 0)`)
      side.addColorStop(0.5, `rgba(${rgb}, 0.55)`)
      side.addColorStop(1, `rgba(${rgb}, 0)`)
      g.fillStyle = side
      g.fillRect(0, 0, W, H)
      g.globalCompositeOperation = 'destination-in'
      const fade = g.createLinearGradient(0, 0, 0, H)
      fade.addColorStop(0, 'rgba(0, 0, 0, 1)')
      fade.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)')
      fade.addColorStop(1, 'rgba(0, 0, 0, 0)')
      g.fillStyle = fade
      g.fillRect(0, 0, W, H)
      g.globalCompositeOperation = 'source-over'
      raySprites.set(rgb, c)
      return c
    }

    // ── 13 套主题专属「远景剪影 + 流动光影画卷」（离屏缓存一次，每帧仅一次 drawImage） ──
    function drawRidge(g, w, h, baseY, amp, freq, phase, color, rimColor) {
      g.save()
      g.beginPath()
      g.moveTo(0, h)
      const steps = 42
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = t * w
        const y = baseY - Math.sin(t * Math.PI * freq + phase) * amp - Math.sin(t * Math.PI * freq * 2.3 + phase * 1.7) * (amp * 0.36)
        g.lineTo(x, y)
      }
      g.lineTo(w, h)
      g.closePath()
      g.fillStyle = color
      g.fill()
      if (rimColor) {
        g.beginPath()
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          const x = t * w
          const y = baseY - Math.sin(t * Math.PI * freq + phase) * amp - Math.sin(t * Math.PI * freq * 2.3 + phase * 1.7) * (amp * 0.36)
          if (i === 0) g.moveTo(x, y)
          else g.lineTo(x, y)
        }
        g.strokeStyle = rimColor
        g.lineWidth = 1.2
        g.stroke()
      }
      g.restore()
    }

    function drawPineTree(g, x, baseY, h, color) {
      g.save()
      g.fillStyle = color
      for (let tier = 0; tier < 3; tier++) {
        const ty = baseY - h * (0.28 + tier * 0.25)
        const tw = h * (0.34 - tier * 0.08)
        const th = h * 0.42
        g.beginPath()
        g.moveTo(x, ty - th)
        g.lineTo(x - tw, ty)
        g.lineTo(x + tw, ty)
        g.closePath()
        g.fill()
      }
      g.restore()
    }

    function drawScenicBackdrop(g, w, h, dark, themeId) {
      const a = dark ? 1 : 0.72
      g.save()
      if (themeId === 'winter' || themeId === 'christmas') {
        // 雪岭远山 + 两侧松林剪影（圣诞附带暖光小屋微点）
        drawRidge(g, w, h, h * 0.84, h * 0.11, 1.8, 0.5, dark ? `rgba(18, 34, 58, ${0.32 * a})` : `rgba(130, 168, 210, ${0.18 * a})`, dark ? 'rgba(186, 224, 255, 0.14)' : 'rgba(255, 255, 255, 0.35)')
        drawRidge(g, w, h, h * 0.91, h * 0.075, 2.4, 2.1, dark ? `rgba(11, 22, 38, ${0.44 * a})` : `rgba(104, 146, 192, ${0.22 * a})`, dark ? 'rgba(160, 212, 255, 0.12)' : 'rgba(255, 255, 255, 0.28)')
        const pineCol = dark ? 'rgba(10, 22, 34, 0.52)' : 'rgba(72, 108, 140, 0.24)'
        for (const [px, ph] of [[0.04, 0.13], [0.09, 0.17], [0.14, 0.11], [0.86, 0.12], [0.91, 0.18], [0.96, 0.14]]) {
          drawPineTree(g, w * px, h, h * ph, pineCol)
        }
        if (themeId === 'christmas') {
          // 暖光小屋窗点
          for (const [wx, wy] of [[0.885, 0.945], [0.896, 0.945], [0.072, 0.955]]) {
            const glow = g.createRadialGradient(w * wx, h * wy, 0, w * wx, h * wy, 14)
            glow.addColorStop(0, 'rgba(255, 216, 128, 0.72)')
            glow.addColorStop(1, 'rgba(255, 190, 90, 0)')
            g.fillStyle = glow
            g.beginPath()
            g.arc(w * wx, h * wy, 14, 0, Math.PI * 2)
            g.fill()
          }
        }
      } else if (themeId === 'sakura') {
        // 远山薄雾 + 右上角斜探樱花枝影
        drawRidge(g, w, h, h * 0.88, h * 0.09, 1.5, 0.9, dark ? `rgba(48, 26, 52, ${0.30 * a})` : `rgba(232, 164, 194, ${0.16 * a})`, null)
        drawRidge(g, w, h, h * 0.94, h * 0.055, 2.2, 2.6, dark ? `rgba(34, 18, 38, ${0.38 * a})` : `rgba(218, 142, 178, ${0.18 * a})`, null)
        g.strokeStyle = dark ? 'rgba(128, 82, 106, 0.30)' : 'rgba(148, 92, 114, 0.22)'
        g.lineWidth = 3.2
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(w + 10, h * 0.08)
        g.quadraticCurveTo(w * 0.86, h * 0.16, w * 0.74, h * 0.24)
        g.moveTo(w * 0.88, h * 0.15)
        g.quadraticCurveTo(w * 0.82, h * 0.24, w * 0.78, h * 0.31)
        g.stroke()
        const blooms = [[0.92, 0.12, 22], [0.85, 0.17, 26], [0.78, 0.22, 18], [0.74, 0.24, 14], [0.81, 0.27, 17], [0.95, 0.19, 16]]
        for (const [bx, by, br] of blooms) {
          const bg = g.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, br)
          bg.addColorStop(0, dark ? 'rgba(255, 196, 222, 0.22)' : 'rgba(244, 143, 177, 0.22)')
          bg.addColorStop(1, 'rgba(255, 196, 222, 0)')
          g.fillStyle = bg
          g.beginPath()
          g.arc(w * bx, h * by, br, 0, Math.PI * 2)
          g.fill()
        }
      } else if (themeId === 'summer') {
        // 夏夜远丘 + 静谧湖面倒影 + 荷叶芦苇剪影
        drawRidge(g, w, h, h * 0.84, h * 0.08, 1.6, 1.2, dark ? `rgba(14, 42, 46, ${0.38 * a})` : `rgba(88, 158, 132, ${0.16 * a})`, null)
        g.fillStyle = dark ? 'rgba(10, 28, 36, 0.34)' : 'rgba(72, 148, 128, 0.12)'
        g.fillRect(0, h * 0.87, w, h * 0.13)
        g.strokeStyle = dark ? 'rgba(134, 239, 172, 0.22)' : 'rgba(34, 140, 84, 0.20)'
        g.lineWidth = 1.6
        for (const [rx, rh, lean] of [[0.06, 0.15, 0.02], [0.09, 0.19, -0.01], [0.12, 0.13, 0.025], [0.89, 0.16, -0.02], [0.93, 0.20, -0.015]]) {
          g.beginPath()
          g.moveTo(w * rx, h)
          g.quadraticCurveTo(w * (rx + lean), h * (1 - rh * 0.6), w * (rx + lean * 1.4), h * (1 - rh))
          g.stroke()
        }
      } else if (themeId === 'autumn') {
        // 层林秋山 + 暖阳低照
        drawRidge(g, w, h, h * 0.84, h * 0.10, 1.7, 0.4, dark ? `rgba(62, 30, 16, ${0.34 * a})` : `rgba(210, 126, 68, ${0.18 * a})`, dark ? 'rgba(251, 146, 60, 0.14)' : null)
        drawRidge(g, w, h, h * 0.92, h * 0.065, 2.3, 1.9, dark ? `rgba(42, 20, 11, ${0.44 * a})` : `rgba(186, 98, 46, ${0.20 * a})`, null)
      } else if (themeId === 'lunar') {
        // 宫阙飞檐剪影 + 底部淡金祥云弧线
        const roofCol = dark ? 'rgba(42, 14, 18, 0.56)' : 'rgba(176, 62, 52, 0.18)'
        g.fillStyle = roofCol
        // 右下角古建筑飞檐
        g.beginPath()
        g.moveTo(w * 0.72, h)
        g.lineTo(w * 0.75, h * 0.87)
        g.quadraticCurveTo(w * 0.86, h * 0.84, w * 0.98, h * 0.78)
        g.quadraticCurveTo(w * 0.94, h * 0.86, w, h * 0.88)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        // 顶部柔和灯笼暖晕
        for (const lx of [0.12, 0.88]) {
          const lg = g.createRadialGradient(w * lx, h * 0.06, 0, w * lx, h * 0.06, Math.min(w, h) * 0.18)
          lg.addColorStop(0, dark ? 'rgba(255, 138, 76, 0.18)' : 'rgba(239, 68, 68, 0.12)')
          lg.addColorStop(1, 'rgba(255, 138, 76, 0)')
          g.fillStyle = lg
          g.beginPath()
          g.arc(w * lx, h * 0.06, Math.min(w, h) * 0.18, 0, Math.PI * 2)
          g.fill()
        }
      } else if (themeId === 'midautumn') {
        // 水墨远山云海 + 右上桂枝剪影
        drawRidge(g, w, h, h * 0.85, h * 0.095, 1.6, 0.8, dark ? `rgba(22, 28, 52, ${0.38 * a})` : `rgba(156, 142, 102, ${0.16 * a})`, dark ? 'rgba(253, 224, 71, 0.10)' : null)
        drawRidge(g, w, h, h * 0.92, h * 0.06, 2.5, 2.3, dark ? `rgba(14, 18, 36, ${0.46 * a})` : `rgba(132, 118, 82, ${0.18 * a})`, null)
        g.strokeStyle = dark ? 'rgba(253, 224, 71, 0.16)' : 'rgba(162, 124, 42, 0.18)'
        g.lineWidth = 2.4
        g.beginPath()
        g.moveTo(w, h * 0.24)
        g.quadraticCurveTo(w * 0.88, h * 0.20, w * 0.78, h * 0.27)
        g.stroke()
      } else if (themeId === 'qixi') {
        // 星野远山 + 银河下方的鹊桥弧光
        drawRidge(g, w, h, h * 0.89, h * 0.075, 1.9, 1.1, dark ? `rgba(24, 18, 48, ${0.42 * a})` : `rgba(138, 102, 198, ${0.16 * a})`, null)
        const bridge = g.createLinearGradient(w * 0.18, h * 0.62, w * 0.82, h * 0.62)
        bridge.addColorStop(0, 'rgba(192, 132, 252, 0)')
        bridge.addColorStop(0.5, dark ? 'rgba(232, 188, 255, 0.20)' : 'rgba(147, 51, 234, 0.16)')
        bridge.addColorStop(1, 'rgba(253, 230, 138, 0)')
        g.strokeStyle = bridge
        g.lineWidth = 2.2
        g.beginPath()
        g.moveTo(w * 0.18, h * 0.78)
        g.quadraticCurveTo(w * 0.50, h * 0.52, w * 0.82, h * 0.76)
        g.stroke()
      } else if (themeId === 'valentine') {
        // 暮色柔丘 + 梦幻花径弧光
        drawRidge(g, w, h, h * 0.89, h * 0.07, 1.4, 0.6, dark ? `rgba(48, 20, 38, ${0.34 * a})` : `rgba(232, 148, 182, ${0.16 * a})`, null)
        g.strokeStyle = dark ? 'rgba(249, 168, 212, 0.12)' : 'rgba(225, 29, 72, 0.10)'
        g.lineWidth = 2
        g.beginPath()
        g.arc(w * 0.5, h * 0.92, Math.min(w, h) * 0.48, Math.PI * 1.12, Math.PI * 1.88)
        g.stroke()
      } else if (themeId === 'newyear') {
        // 午夜城市天际线剪影 + 香槟金微光窗点
        const skyCol = dark ? 'rgba(14, 18, 30, 0.55)' : 'rgba(128, 118, 96, 0.18)'
        const rand = seededRandom(20260101)
        let bx = 0
        g.fillStyle = skyCol
        while (bx < w) {
          const bw = 22 + Math.floor(rand() * 38)
          const bh = h * (0.045 + rand() * 0.11)
          g.fillRect(bx, h - bh, bw - 2, bh)
          // 少量暖金窗光
          g.fillStyle = dark ? 'rgba(253, 224, 128, 0.28)' : 'rgba(217, 119, 6, 0.22)'
          for (let wy = h - bh + 8; wy < h - 8; wy += 10) {
            for (let wx = bx + 5; wx < bx + bw - 8; wx += 8) {
              if (rand() < 0.26) g.fillRect(wx, wy, 2.5, 3.5)
            }
          }
          g.fillStyle = skyCol
          bx += bw
        }
      } else if (themeId === 'halloween') {
        // 哥特尖塔远山 + 右侧枯枝剪影
        drawRidge(g, w, h, h * 0.87, h * 0.095, 2.2, 0.3, dark ? `rgba(26, 14, 42, ${0.46 * a})` : `rgba(116, 86, 152, ${0.18 * a})`, null)
        // 左侧远山尖塔剪影
        g.fillStyle = dark ? 'rgba(22, 10, 36, 0.55)' : 'rgba(98, 72, 132, 0.22)'
        const cx = w * 0.14
        const cy = h * 0.82
        g.fillRect(cx - 12, cy, 24, h * 0.18)
        g.beginPath()
        g.moveTo(cx - 15, cy)
        g.lineTo(cx, cy - 34)
        g.lineTo(cx + 15, cy)
        g.closePath()
        g.fill()
      } else if (themeId === 'aurora') {
        // 北欧峡湾尖峰剪影 + 冰湖倒影微光带
        g.fillStyle = dark ? 'rgba(7, 20, 26, 0.56)' : 'rgba(64, 122, 118, 0.20)'
        g.beginPath()
        g.moveTo(0, h)
        const peaks = [[0, 0.86], [0.11, 0.74], [0.22, 0.84], [0.35, 0.71], [0.49, 0.83], [0.64, 0.75], [0.78, 0.69], [0.91, 0.82], [1, 0.77]]
        for (const [px, py] of peaks) g.lineTo(w * px, h * py)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        const lake = g.createLinearGradient(0, h * 0.86, 0, h)
        lake.addColorStop(0, dark ? 'rgba(52, 211, 153, 0.10)' : 'rgba(16, 185, 129, 0.08)')
        lake.addColorStop(1, 'rgba(6, 182, 212, 0)')
        g.fillStyle = lake
        g.fillRect(0, h * 0.86, w, h * 0.14)
      } else if (themeId === 'plumrain') {
        // 江南远山 + 黛瓦马头墙阶梯剪影
        drawRidge(g, w, h, h * 0.84, h * 0.085, 1.5, 1.4, dark ? `rgba(18, 30, 44, ${0.38 * a})` : `rgba(104, 126, 148, ${0.18 * a})`, null)
        g.fillStyle = dark ? 'rgba(14, 24, 34, 0.52)' : 'rgba(78, 96, 116, 0.22)'
        // 左下角徽派马头墙剪影
        const steps = [[0, 0.86, 0.06], [0.06, 0.89, 0.05], [0.11, 0.92, 0.06], [0.84, 0.92, 0.05], [0.89, 0.88, 0.06], [0.95, 0.85, 0.05]]
        for (const [sx, sy, sw] of steps) g.fillRect(w * sx, h * sy, w * sw + 1, h * (1 - sy))
      }
      g.restore()
    }

    // 静态底色：顶部/底部光雾 + 13 套主题专属意境剪影画卷 + 四角暗角，尺寸/主题/明暗不变时直接复用
    function buildAmbientBase(viewW, viewH, dark, themeId, scenic) {
      const cfg = AMBIENT[themeId] || AMBIENT.winter
      const k = dark ? 1 : 0.62
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.ceil(viewW))
      c.height = Math.max(1, Math.ceil(viewH))
      const g = c.getContext('2d')
      const top = g.createLinearGradient(0, 0, 0, viewH * 0.55)
      top.addColorStop(0, `rgba(${cfg.top}, ${cfg.topA * k})`)
      top.addColorStop(1, `rgba(${cfg.top}, 0)`)
      g.fillStyle = top
      g.fillRect(0, 0, viewW, viewH * 0.55)
      const bot = g.createLinearGradient(0, viewH, 0, viewH * 0.35)
      bot.addColorStop(0, `rgba(${cfg.bot}, ${cfg.botA * k})`)
      bot.addColorStop(1, `rgba(${cfg.bot}, 0)`)
      g.fillStyle = bot
      g.fillRect(0, viewH * 0.35, viewW, viewH * 0.65)
      if (scenic !== false) drawScenicBackdrop(g, viewW, viewH, dark, themeId)
      // 柔和暗角，让内容区更聚焦
      const vig = g.createRadialGradient(viewW * 0.5, viewH * 0.46, Math.min(viewW, viewH) * 0.28, viewW * 0.5, viewH * 0.46, Math.max(viewW, viewH) * 0.72)
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)')
      vig.addColorStop(1, `rgba(2, 6, 14, ${dark ? 0.30 : 0.12})`)
      g.fillStyle = vig
      g.fillRect(0, 0, viewW, viewH)
      return c
    }

    function seededRandom(seed) {
      let s = seed >>> 0
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0
        return s / 4294967296
      }
    }

    function createAmbientState(viewW, viewH, themeId) {
      const cfg = AMBIENT[themeId] || AMBIENT.winter
      const rand = seededRandom(0x9e3779b9 ^ (themeId.length * 2654435761))
      const bokeh = []
      for (let i = 0; i < cfg.bokehN; i++) {
        bokeh.push({
          x: rand() * viewW,
          y: rand() * viewH,
          r: viewH * (0.05 + rand() * 0.11),
          rgb: cfg.bokeh[i % cfg.bokeh.length],
          a: 0.45 + rand() * 0.55,
          vx: (rand() - 0.5) * 7,
          vy: (rand() - 0.5) * 5,
          ph: rand() * Math.PI * 2,
          sp: 0.15 + rand() * 0.3,
        })
      }
      return {
        key: `${Math.round(viewW)}x${Math.round(viewH)}:${themeId}`,
        base: null,
        bokeh,
        fireworks: [],
        nextFire: 0,
        flashAt: -1e9,
        nextBolt: 0,
      }
    }

    function drawFirework(ctx, fw, now, speedMul) {
      const age = (now - fw.born) / 1000
      if (age > 2.4) return false
      const cx = fw.x
      const cy = fw.y
      const riseT = 0.5
      if (age < riseT) {
        // 升空尾迹
        const p = age / riseT
        const y = cy + (1 - p) * 120
        const tail = ctx.createLinearGradient(cx, y, cx, y + 46)
        tail.addColorStop(0, `rgba(255, 244, 214, ${0.85 * (1 - p * 0.4)})`)
        tail.addColorStop(1, 'rgba(255, 220, 160, 0)')
        ctx.strokeStyle = tail
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(cx, y)
        ctx.lineTo(cx, y + 46)
        ctx.stroke()
        drawGlowingDot(ctx, cx, y, 1.8, '255, 246, 220', 0.9)
        return true
      }
      const t = (age - riseT) / (2.4 - riseT)
      const fade = Math.pow(1 - t, 1.6)
      const radius = 18 + t * Math.max(70, fw.spread)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < fw.sparks.length; i++) {
        const sp = fw.sparks[i]
        const d = radius * sp.d
        const x = cx + Math.cos(sp.ang) * d
        const y = cy + Math.sin(sp.ang) * d + t * t * 26
        drawGlowingDot(ctx, x, y, sp.r * (0.5 + fade * 0.7), sp.rgb, fade * 0.85)
      }
      const ringA = Math.max(0, 0.18 * fade)
      if (ringA > 0.01) {
        ctx.strokeStyle = `rgba(${fw.rgb}, ${ringA})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
      return true
    }

    function drawAmbient(ctx, prefs, viewW, viewH, dark, themeId, tSec, now, speedMul, state) {
      const cfg = AMBIENT[themeId]
      if (!cfg) return
      const k = dark ? 1 : 0.62
      const scenicOn = prefs.scenic !== false
      if (!state.base || state.scenic !== scenicOn) {
        state.scenic = scenicOn
        state.base = buildAmbientBase(viewW, viewH, dark, themeId, scenicOn)
      }
      ctx.drawImage(state.base, 0, 0, viewW, viewH)

      // 光束（樱花 / 夏日斜射晨光）
      if (cfg.rays) {
        const ray = getRaySprite(dark ? '255, 238, 246' : '255, 250, 244')
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 4; i++) {
          const base = 0.16 + i * 0.07 + Math.sin(tSec * 0.08 + i * 1.7) * 0.015
          ctx.save()
          ctx.translate(viewW * base, -viewH * 0.18)
          ctx.rotate(0.32 + Math.sin(tSec * 0.05 + i) * 0.02)
          ctx.globalAlpha = (dark ? 0.10 : 0.07) * (0.6 + 0.4 * Math.sin(tSec * 0.2 + i * 2))
          ctx.drawImage(ray, -viewW * 0.06, 0, viewW * 0.12, viewH * 0.9)
          ctx.restore()
        }
        ctx.restore()
      }

      // 云雾（横向漂移的柔光带）
      if (cfg.clouds > 0) {
        const band = getSoftBand(dark ? '226, 236, 250' : '255, 255, 255', 0).c
        ctx.save()
        for (let i = 0; i < 3; i++) {
          const speed = 6 + i * 3.5
          const w = viewW * (0.9 + i * 0.18)
          const x = ((tSec * speed + i * viewW * 0.45) % (viewW + w)) - w * 0.5
          const y = viewH * (0.12 + i * 0.19) + Math.sin(tSec * 0.06 + i) * 8
          ctx.globalAlpha = cfg.clouds * (dark ? 0.085 : 0.06) * (0.7 + 0.3 * Math.sin(tSec * 0.11 + i * 2))
          ctx.drawImage(band, x, y, w, viewH * (0.16 + i * 0.05))
        }
        ctx.globalAlpha = 1
        ctx.restore()
      }

      // 月亮（中秋 / 万圣 / 夏夜）
      if (cfg.moon) {
        const mx = viewW * 0.815
        const my = viewH * 0.13
        const mr = Math.min(viewH * 0.062, 46)
        const moonHalo = themeId === 'halloween' ? '232, 220, 255' : themeId === 'summer' ? '206, 232, 255' : '255, 240, 190'
        const moonDisc0 = themeId === 'halloween' ? 'rgba(246, 242, 255, 0.95)' : themeId === 'summer' ? 'rgba(238, 248, 255, 0.95)' : 'rgba(255, 250, 226, 0.95)'
        const moonDisc1 = themeId === 'halloween' ? 'rgba(206, 196, 240, 0.86)' : themeId === 'summer' ? 'rgba(196, 222, 245, 0.86)' : 'rgba(248, 232, 176, 0.88)'
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = dark ? 0.38 : 0.24
        ctx.drawImage(getBlobSprite(moonHalo), mx - mr * 5, my - mr * 5, mr * 10, mr * 10)
        ctx.restore()
        ctx.save()
        const disc = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr)
        disc.addColorStop(0, moonDisc0)
        disc.addColorStop(1, moonDisc1)
        ctx.fillStyle = disc
        ctx.beginPath()
        ctx.arc(mx, my, mr, 0, Math.PI * 2)
        ctx.fill()
        // 月海：几处更暗的斑块
        const maria = [[-0.34, -0.22, 0.30], [0.18, -0.36, 0.18], [0.32, 0.16, 0.24], [-0.1, 0.34, 0.14]]
        ctx.globalAlpha = dark ? 0.10 : 0.06
        ctx.fillStyle = themeId === 'halloween' ? '#6b5aa0' : '#b9a05a'
        for (const [dx, dy, rr] of maria) {
          ctx.beginPath()
          ctx.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // 光斑漂浮
      for (let i = 0; i < state.bokeh.length; i++) {
        const b = state.bokeh[i]
        b.x += b.vx * speedMul * 0.016
        b.y += b.vy * speedMul * 0.016
        if (b.x < -b.r * 2) b.x = viewW + b.r * 2
        if (b.x > viewW + b.r * 2) b.x = -b.r * 2
        if (b.y < -b.r * 2) b.y = viewH + b.r * 2
        if (b.y > viewH + b.r * 2) b.y = -b.r * 2
        const pulse = 0.72 + 0.28 * Math.sin(tSec * b.sp + b.ph)
        ctx.globalAlpha = cfg.bokehA * k * b.a * pulse
        ctx.drawImage(getBlobSprite(b.rgb), b.x - b.r, b.y - b.r, b.r * 2, b.r * 2)
      }
      ctx.globalAlpha = 1

      // 烟花（新春 / 跨年）
      if (cfg.fire > 0) {
        if (now > state.nextFire) {
          state.nextFire = now + 1800 + Math.random() * 3200
          if (state.fireworks.length < 3) {
            const palette = themeId === 'lunar'
              ? ['255, 178, 96', '255, 118, 108', '255, 236, 168']
              : ['255, 224, 150', '160, 214, 255', '246, 190, 255']
            const rgb = palette[Math.floor(Math.random() * palette.length)]
            const sparks = []
            for (let i = 0; i < 20; i++) {
              sparks.push({ ang: (i / 20) * Math.PI * 2 + Math.random() * 0.14, d: 0.68 + Math.random() * 0.55, r: 1.5 + Math.random() * 1.3, rgb })
            }
            state.fireworks.push({
              x: viewW * (0.18 + Math.random() * 0.62),
              y: viewH * (0.12 + Math.random() * 0.24),
              born: now,
              rgb,
              spread: 80 + Math.random() * 70,
              sparks,
            })
          }
        }
        for (let i = state.fireworks.length - 1; i >= 0; i--) {
          if (!drawFirework(ctx, state.fireworks[i], now, speedMul)) state.fireworks.splice(i, 1)
        }
      }

      // 远雷（梅雨）
      if (cfg.bolt > 0) {
        if (now > state.nextBolt) {
          state.nextBolt = now + 7000 + Math.random() * 12000
          state.flashAt = now
        }
        const age = (now - state.flashAt) / 1000
        if (age < 0.55) {
          const flicker = age < 0.12 ? 1 : age < 0.2 ? 0.15 : age < 0.3 ? 0.7 : 0.2
          const a = Math.max(0, 1 - age / 0.55) * flicker
          if (a > 0.01) {
            ctx.save()
            ctx.globalCompositeOperation = 'lighter'
            ctx.fillStyle = `rgba(176, 208, 246, ${a * (dark ? 0.11 : 0.07)})`
            ctx.fillRect(0, 0, viewW, viewH)
            // 云后的一道光
            const g = ctx.createLinearGradient(viewW * 0.1, 0, viewW * 0.9, viewH * 0.5)
            g.addColorStop(0, `rgba(196, 224, 255, 0)`)
            g.addColorStop(0.45, `rgba(210, 232, 255, ${a * 0.22})`)
            g.addColorStop(1, `rgba(196, 224, 255, 0)`)
            ctx.fillStyle = g
            ctx.fillRect(0, 0, viewW, viewH * 0.55)
            ctx.restore()
          }
        }
      }
    }

    // 静态星空层：按尺寸/主题缓存一次，每帧只做一次 drawImage + 缓慢闪烁
    const STARFIELD_DENSITY = { qixi: 1, aurora: 0.85, midautumn: 0.45, winter: 0.25 }
    function buildStarField(viewW, viewH, dark, themeId) {
      const sc = Math.min(window.devicePixelRatio || 1, 2)
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.ceil(viewW * sc))
      c.height = Math.max(1, Math.ceil(viewH * sc))
      const g = c.getContext('2d')
      g.scale(sc, sc)
      const count = Math.round((viewW * viewH) / 9000 * (STARFIELD_DENSITY[themeId] || 0.5))
      const palette = themeId === 'qixi'
        ? ['226, 232, 240', '216, 180, 254', '196, 181, 253', '253, 230, 138']
        : themeId === 'aurora'
          ? ['226, 240, 255', '167, 243, 208', '191, 219, 254', '226, 232, 240']
          : ['226, 232, 240', '253, 230, 138', '226, 232, 240', '203, 213, 225']
      for (let i = 0; i < count; i++) {
        const x = Math.random() * viewW
        const y = Math.random() * viewH * 0.86
        const r = 0.35 + Math.pow(Math.random(), 2.2) * 1.25
        const a = (dark ? 0.22 : 0.14) + Math.random() * (dark ? 0.55 : 0.32)
        const rgb = palette[i % palette.length]
        g.fillStyle = `rgba(${rgb}, ${a})`
        g.beginPath()
        g.arc(x, y, r, 0, Math.PI * 2)
        g.fill()
      }
      // 少量亮星带十字光芒
      const flares = Math.max(3, Math.round(count / 26))
      for (let i = 0; i < flares; i++) {
        const x = Math.random() * viewW
        const y = Math.random() * viewH * 0.7
        const s = 2.4 + Math.random() * 3.4
        const rgb = palette[i % palette.length]
        g.strokeStyle = `rgba(${rgb}, ${dark ? 0.5 : 0.3})`
        g.lineWidth = 0.8
        g.beginPath()
        g.moveTo(x - s, y)
        g.lineTo(x + s, y)
        g.moveTo(x, y - s)
        g.lineTo(x, y + s)
        g.stroke()
        g.fillStyle = `rgba(${rgb}, ${dark ? 0.8 : 0.5})`
        g.beginPath()
        g.arc(x, y, 1.1, 0, Math.PI * 2)
        g.fill()
      }
      return c
    }

    // 极光光幕：多层柔和光带缓慢流动，叠加竖向光丝
    const AURORA_BANDS = [
      { c: '52, 211, 153', x: 0.22, w: 0.46, h: 0.72, a: 0.34, ph: 0, sp: 0.16, rays: 1 },
      { c: '56, 189, 248', x: 0.47, w: 0.52, h: 0.80, a: 0.30, ph: 1.9, sp: 0.11, rays: 1 },
      { c: '167, 139, 250', x: 0.70, w: 0.38, h: 0.64, a: 0.22, ph: 3.4, sp: 0.19, rays: 1 },
      { c: '103, 232, 249', x: 0.88, w: 0.32, h: 0.52, a: 0.16, ph: 5.1, sp: 0.23, rays: 0 },
    ]
    function drawAuroraCurtain(ctx, viewW, viewH, dark, tSec) {
      const depth = dark ? 1 : 0.45
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let b = 0; b < AURORA_BANDS.length; b++) {
        const band = AURORA_BANDS[b]
        const sprite = getSoftBand(band.c, band.rays).c
        const w = viewW * band.w
        const h = viewH * band.h
        const drift = Math.sin(tSec * band.sp + band.ph) * viewW * 0.05
        const drift2 = Math.cos(tSec * band.sp * 0.6 + band.ph) * viewW * 0.02
        const top = -viewH * 0.16 + Math.sin(tSec * band.sp * 0.8 + band.ph) * viewH * 0.02
        ctx.globalAlpha = band.a * depth
        ctx.drawImage(sprite, band.x * viewW - w / 2 + drift + drift2, top, w, h)
      }
      ctx.globalAlpha = 1
      // 地平线微光
      const hg = ctx.createLinearGradient(0, 0, 0, viewH * 0.3)
      hg.addColorStop(0, `rgba(94, 234, 212, ${dark ? 0.09 : 0.05})`)
      hg.addColorStop(1, 'rgba(94, 234, 212, 0)')
      ctx.fillStyle = hg
      ctx.fillRect(0, 0, viewW, viewH * 0.3)
      ctx.restore()
    }

    // 七夕天河：一条斜向柔和光带 + 沿线星点
    function drawMilkyWay(ctx, viewW, viewH, dark, tSec) {
      const sprite = getSoftBand(dark ? '196, 181, 253' : '167, 139, 250', 1).c
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.translate(viewW * 0.54, viewH * 0.24)
      ctx.rotate(-0.26 + Math.sin(tSec * 0.08) * 0.01)
      ctx.globalAlpha = dark ? 0.44 : 0.26
      const w = viewW * 1.3
      const h = viewH * 0.46
      ctx.drawImage(sprite, -w / 2, -h / 2, w, h)
      ctx.globalAlpha = 1
      ctx.restore()
    }


    const PARTICLE_PALETTES = {
      winter: { dark: ['238, 246, 255'], light: ['148, 180, 214'] },
      christmas: { dark: ['242, 248, 255'], light: ['152, 182, 214'] },
      christmasWarm: { dark: ['252, 224, 152', '238, 138, 138'], light: ['202, 148, 62', '196, 82, 86'] },
      halloween: {
        dark: ['232, 162, 98', '186, 152, 226', '224, 168, 86', '166, 148, 218', '236, 192, 136'],
        light: ['188, 118, 46', '132, 84, 186', '174, 92, 42', '118, 72, 168', '196, 116, 56'],
      },
      sakura: {
        dark: ['252, 214, 232', '246, 184, 214', '255, 232, 242', '238, 166, 198', '248, 198, 222'],
        light: ['232, 152, 182', '222, 132, 168', '240, 178, 202', '214, 122, 158', '228, 146, 176'],
      },
      summer: {
        dark: ['220, 242, 168', '196, 234, 136', '248, 236, 160', '162, 226, 176', '244, 226, 128'],
        light: ['72, 168, 98', '116, 158, 56', '182, 142, 48', '64, 152, 92', '132, 172, 64'],
      },
      autumn: {
        dark: ['232, 148, 84', '224, 166, 72', '208, 98, 78', '236, 184, 122', '214, 114, 62'],
        light: ['192, 118, 44', '176, 86, 42', '168, 58, 48', '202, 108, 48', '164, 92, 38'],
      },
      newyear: {
        dark: ['246, 222, 136', '238, 176, 176', '186, 218, 244', '236, 228, 206', '242, 192, 212'],
        light: ['188, 142, 48', '194, 88, 92', '76, 146, 192', '156, 132, 86', '186, 98, 138'],
      },
      valentine: {
        dark: ['244, 152, 170', '238, 162, 200', '248, 184, 194', '242, 196, 222', '232, 126, 142'],
        light: ['204, 82, 108', '198, 86, 138', '216, 104, 124', '210, 112, 156', '182, 68, 92'],
      },
      midautumn: {
        dark: ['248, 228, 148', '244, 212, 112', '250, 236, 174', '240, 202, 102', '252, 242, 204'],
        light: ['192, 146, 42', '174, 124, 34', '202, 142, 48', '166, 112, 32', '212, 164, 56'],
      },
      lunar: {
        dark: ['248, 220, 122', '244, 192, 92', '236, 126, 118', '252, 236, 164', '242, 158, 98'],
        light: ['196, 132, 38', '196, 72, 68', '182, 134, 42', '204, 108, 48', '176, 62, 58'],
      },
      qixi: {
        dark: ['216, 180, 254', '196, 181, 253', '253, 230, 138', '233, 213, 255', '165, 180, 252'],
        light: ['147, 51, 234', '124, 58, 237', '180, 83, 9', '139, 92, 246', '79, 70, 229'],
      },
      aurora: {
        dark: ['110, 231, 183', '103, 232, 249', '167, 139, 250', '209, 250, 229', '125, 211, 252'],
        light: ['5, 150, 105', '8, 145, 178', '109, 40, 217', '15, 118, 110', '3, 105, 161'],
      },
      plumrain: {
        dark: ['186, 230, 253', '148, 163, 184', '224, 242, 254', '165, 180, 252', '203, 213, 225'],
        light: ['71, 85, 105', '100, 116, 139', '51, 65, 85', '30, 64, 175', '71, 85, 105'],
      },
    }

    // ── 突发特效（雪崩 / 花瓣暴风 / 骤雨 …） ────────────────────────────────
    // 每隔一段时间（或手动触发）来一波短促的强风+密集粒子：雪崩是其中最猛的一种。
    const SURGE = {
      winter: { kind: 'snow', dir: 1, gain: 1.0, rgb: '240, 248, 255', shake: 1 },
      christmas: { kind: 'snow', dir: 1, gain: 1.0, rgb: '246, 252, 255', shake: 1 },
      sakura: { kind: 'petal', dir: 1, gain: 0.85, rgb: '255, 205, 230', shake: 0.3 },
      autumn: { kind: 'leaf', dir: 1, gain: 0.9, rgb: '255, 172, 112', shake: 0.35 },
      summer: { kind: 'spark', dir: -1, gain: 0.7, rgb: '214, 246, 168', shake: 0.15 },
      valentine: { kind: 'heart', dir: 1, gain: 0.8, rgb: '255, 176, 200', shake: 0.2 },
      plumrain: { kind: 'rain', dir: 1, gain: 1.0, rgb: '186, 230, 253', shake: 0.8 },
      halloween: { kind: 'mist', dir: 1, gain: 0.8, rgb: '206, 176, 255', shake: 0.3 },
      lunar: { kind: 'ember', dir: -1, gain: 0.9, rgb: '255, 190, 120', shake: 0.2 },
      newyear: { kind: 'spark', dir: 1, gain: 0.85, rgb: '255, 226, 150', shake: 0.25 },
      qixi: { kind: 'spark', dir: 1, gain: 0.85, rgb: '226, 210, 255', shake: 0.2 },
      midautumn: { kind: 'ember', dir: -1, gain: 0.75, rgb: '255, 236, 172', shake: 0.2 },
      aurora: { kind: 'spark', dir: 1, gain: 0.75, rgb: '160, 240, 210', shake: 0.15 },
    }

    function createSurgeState() {
      return { startedAt: -1e9, dur: 0, kind: '', gained: 0, motes: [], nextAt: 0 }
    }

    function beginSurge(state, themeId, viewW, viewH, now) {
      const cfg = SURGE[themeId] || SURGE.winter
      state.kind = cfg.kind
      state.startedAt = Number.isFinite(now) ? now : performance.now()
      state.dur = cfg.kind === 'snow' ? 4200 : 3400 + Math.random() * 900
      state.gained = 0
      const rand = Math.random
      const n = cfg.kind === 'snow' ? 120 : 56
      const motes = []
      for (let i = 0; i < n; i++) {
        motes.push({
          y: rand() * viewH,
          off2: Math.pow(rand(), 0.7),        // 0 = 前沿，1 = 尾部
          r: cfg.kind === 'snow' ? 0.7 + rand() * 2.1 : 1.2 + rand() * 2.6,
          len: 14 + rand() * 54,
          a: 0.22 + rand() * 0.5,
          skew: (rand() - 0.5) * 0.5,
          seed: rand() * Math.PI * 2,
        })
      }
      state.motes = motes
    }

    // 强度曲线：0.45s 冲起来 → 保持 → 1.1s 退去
    function surgeIntensity(state, now) {
      if (!state.kind) return 0
      const t = (now - state.startedAt) / 1000
      const dur = state.dur / 1000
      if (t < 0 || t > dur) return 0
      const ramp = 0.45
      const fade = 1.1
      if (t < ramp) return t / ramp
      if (t > dur - fade) return Math.max(0, (dur - t) / fade)
      return 1
    }

    // 雪崩/风暴的前锋：一堵斜向推进的粒子墙（含墙面、密集雪线、前沿亮边）
    function drawSurgeFront(ctx, state, cfg, i, viewW, viewH, elapsed, dark) {
      const dir = cfg.dir
      const dur = state.dur / 1000
      const phase = Math.max(0, Math.min(1, elapsed / dur))
      const wallX = dir > 0
        ? (-0.25 + phase * 1.55) * viewW
        : (1.25 - phase * 1.55) * viewW
      const wallW = viewW * 0.42

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      // 墙面：从尾部透明到前沿变亮，前缘做波浪形羽化（避免生硬矩形边）
      const rearX = wallX - dir * wallW * 1.35
      const wall = ctx.createLinearGradient(rearX, 0, wallX, 0)
      wall.addColorStop(0, `rgba(${cfg.rgb}, 0)`)
      wall.addColorStop(0.58, `rgba(${cfg.rgb}, ${0.045 * i})`)
      wall.addColorStop(0.86, `rgba(${cfg.rgb}, ${0.13 * i})`)
      wall.addColorStop(0.96, `rgba(${cfg.rgb}, ${0.21 * i})`)
      wall.addColorStop(1, `rgba(${cfg.rgb}, 0)`)
      const SEG = 16
      ctx.beginPath()
      ctx.moveTo(rearX, 0)
      for (let s = 1; s <= SEG; s++) {
        const y = (s / SEG) * viewH
        const wob = Math.sin(y * 0.0075 + elapsed * 2.1) * 16 + Math.sin(y * 0.019 - elapsed * 1.4) * 7
        ctx.lineTo(wallX + wob, y)
      }
      ctx.lineTo(rearX, viewH)
      ctx.closePath()
      ctx.fillStyle = wall
      ctx.fill()

      // 密集雪线：贴着墙面分布，越靠前沿越亮
      const last = state.motes.length
      for (let k = 0; k < last; k++) {
        const m = state.motes[k]
        const depth = m.off2
        const wob = Math.sin((m.y) * 0.0075 + elapsed * 2.1) * 16
        const x = wallX + wob - dir * depth * wallW * 1.1 + Math.sin(elapsed * 3 + m.seed) * 8
        const y = m.y + Math.sin(elapsed * 2.2 + m.seed) * 7
        const near = 1 - Math.min(1, depth)
        const len = m.len * (0.5 + i) * (0.6 + near * 0.9)
        const a = m.a * i * (0.25 + near * 0.85) * (dark ? 0.95 : 0.6)
        ctx.strokeStyle = `rgba(${cfg.rgb}, ${a})`
        ctx.lineWidth = m.r * (cfg.kind === 'snow' ? 1.1 : 0.9)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x - dir * len, y + len * 0.26 + m.skew * 14)
        ctx.stroke()
      }
      ctx.restore()
    }

    // 主题色雾气带：非雪主题的“暴风”观感
    function drawSurgeGust(ctx, cfg, i, viewW, viewH, tSec, dark) {
      const band = getSoftBand(cfg.rgb, 0).c
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 3; k++) {
        const w = viewW * (0.7 + k * 0.2)
        const speed = 120 + k * 60
        const x = ((tSec * speed + k * viewW * 0.4) % (viewW + w)) - w * 0.5
        ctx.globalAlpha = i * (dark ? 0.10 : 0.07) * (0.7 + 0.3 * Math.sin(tSec * 1.6 + k))
        ctx.drawImage(band, x, viewH * (0.15 + k * 0.24), w, viewH * 0.3)
      }
      ctx.globalAlpha = 1
      ctx.restore()
    }

    // ── Main Engine ─────────────────────────────────────────────────────────

    function startEngine(getPrefs, onPrefsChange, hostCtx) {
      let disposed = false
      let rafId = 0

      const snowCanvas = document.createElement('canvas')
      snowCanvas.id = 'dsh-seasonal-particle-canvas'
      Object.assign(snowCanvas.style, {
        position: 'fixed',
        inset: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '2147483640',
      })

      const frostCanvas = document.createElement('canvas')
      frostCanvas.id = 'dsh-seasonal-corner-canvas'
      Object.assign(frostCanvas.style, {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483641',
        display: 'none',
      })

      const driftCanvas = document.createElement('canvas')
      driftCanvas.id = 'dsh-seasonal-top-canvas'
      Object.assign(driftCanvas.style, {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483642',
        display: 'none',
      })

      const toggleBtn = document.createElement('button')
      toggleBtn.type = 'button'
      toggleBtn.title = '点击切换开关 / 右键切换主题 / 双击来一波 (Ctrl+Shift+S 开关, Ctrl+Shift+A 突发)'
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
        } else if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
          // 手动来一波（雪崩 / 风暴）
          e.preventDefault()
          triggerSurge()
        }
      }
      toggleBtn.addEventListener('mouseenter', onEnter)
      toggleBtn.addEventListener('mouseleave', onLeave)
      toggleBtn.addEventListener('click', onToggleClick)
      toggleBtn.addEventListener('contextmenu', onContextMenu)
      toggleBtn.addEventListener('dblclick', triggerSurge)
      window.addEventListener('keydown', onKeyDown)

      const quickActionsEl = document.createElement('div')
      quickActionsEl.id = 'dsh-seasonal-quick-actions'
      quickActionsEl.className = 'dsh-quick-actions'
      quickActionsEl.style.display = 'none'
      const quickBtns = [
        { text: '开始', icon: '▶', title: '一键发送「开始」' },
        { text: '继续', icon: '⏭', title: '一键发送「继续」' },
      ].map(item => {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'dsh-quick-btn'
        b.title = item.title
        b.textContent = `${item.icon} ${item.text}`
        b.addEventListener('click', e => {
          e.preventDefault()
          e.stopPropagation?.()
          b.setAttribute('data-fired', '1')
          setTimeout(() => b.removeAttribute('data-fired'), 320)
          sendQuickPrompt(item.text, cachedBoxEl)
        })
        quickActionsEl.appendChild(b)
        return b
      })

      const ghostEl = document.createElement('div')
      ghostEl.id = 'dsh-seasonal-ghost-hint'
      ghostEl.className = 'dsh-ghost-hint'
      ghostEl.style.display = 'none'
      const ghostTextEl = document.createElement('span')
      ghostTextEl.className = 'dsh-ghost-text'
      const ghostKeysEl = document.createElement('span')
      ghostKeysEl.className = 'dsh-ghost-keys'
      ghostKeysEl.innerHTML = '<kbd>Tab</kbd> 补全 · <kbd>Enter</kbd> 发送'
      ghostEl.append(ghostTextEl, ghostKeysEl)

      document.body.appendChild(snowCanvas)
      document.body.appendChild(frostCanvas)
      document.body.appendChild(driftCanvas)
      document.body.appendChild(quickActionsEl)
      document.body.appendChild(ghostEl)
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
      let themeFade = 1
      let particles = []
      // 轻量运行时诊断（帧数 / 输入框扫描命中），排查「特效没出现」时可直接在控制台查看
      const diag = (window.__dshSeasonDiag = { frames: 0, scans: 0, found: 0, last: null, now: 0 })
      const DRIFT_BINS = 72
      const drift = new Float32Array(DRIFT_BINS)
      let driftCap = 7.5
      let driftDirty = true

      // ── 指针交互：柔光跟随 + 点击迸散 ──────────────────────────────
      const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false }
      const bursts = []
      const onPointerMove = e => {
        if (!getPrefs().enabled || getPrefs().interact === false) return
        pointer.tx = e.clientX
        pointer.ty = e.clientY
        if (!pointer.active) {
          pointer.x = e.clientX
          pointer.y = e.clientY
          pointer.active = true
        }
      }
      const onPointerLeave = () => { pointer.active = false }
      const onPointerDown = e => {
        if (!getPrefs().enabled || getPrefs().interact === false) return
        if (e.button != null && e.button !== 0) return
        if (bursts.length > 6) bursts.shift()
        bursts.push({ x: e.clientX, y: e.clientY, t: 0, life: 0.9 })
      }
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave, { passive: true })
      window.addEventListener('pointerdown', onPointerDown, { passive: true })

      // ── 流星池 ────────────────────────────────────────────────────
      const meteors = []
      let starField = null
      let ambient; // 背景氛围状态（尺寸/主题变化时重建）
      const surge = createSurgeState()
      let forcedSurge = 0
      let lastFrameNow = typeof performance !== 'undefined' ? performance.now() : 0
      const METEOR_THEMES = { aurora: 0.9, qixi: 1.15, newyear: 0.75, midautumn: 0.5, winter: 0.35 }
      let nextMeteorAt = 0

      function triggerSurge() {
        if (disposed) return
        forcedSurge++
        beginSurge(surge, resolveEffectiveTheme(getPrefs().theme), viewW, viewH, lastFrameNow)
        surge.nextAt = lastFrameNow + surge.dur + 22000 + Math.random() * 26000
      }
      triggerActiveSurge = triggerSurge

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
          themeFade = 0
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
          drift[idx] = Math.min(driftCap, drift[idx] + amount * w)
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

        const topRadius = Array.isArray(radius) ? Math.max(radius[0] || 0, radius[1] || 0) : (radius || 0)
        const inset = Math.min(topRadius * 0.45, 14)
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

        // Christmas soft warm candle-like fairy lights along top border
        if (themeId === 'christmas') {
          const bulbs = Math.max(7, Math.floor(span / 58))
          const bulbColors = ['253, 218, 138', '235, 132, 132', '134, 214, 166', '254, 232, 176']
          for (let i = 0; i < bulbs; i++) {
            const bx = inset + ((i + 0.5) / bulbs) * span
            const by = baseY + 1 + Math.sin(i * 1.4) * 1.0
            const tw = 0.65 + 0.35 * Math.sin(tSec * 1.3 + i * 1.7)
            const rgb = bulbColors[i % bulbColors.length]
            drawGlowingDot(ctx, bx, by, 1.9 + tw * 0.5, rgb, 0.38 + tw * 0.25)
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

        const shimmerCfg = {
          newyear: ['251, 191, 36', '125, 211, 252'],
          valentine: ['244, 114, 182', '251, 113, 133'],
          midautumn: ['253, 224, 71', '254, 243, 199'],
          qixi: ['192, 132, 252', '253, 230, 138'],
          aurora: ['52, 211, 153', '103, 232, 249'],
        }[themeId]
        if (shimmerCfg) {
          const pos = 0.5 + 0.35 * Math.sin(tSec * 1.3)
          const g = ctx.createLinearGradient(inset, 0, inset + span, 0)
          g.addColorStop(0, `rgba(${shimmerCfg[0]}, 0)`)
          g.addColorStop(Math.max(0.12, pos - 0.22), `rgba(${shimmerCfg[0]}, 0.30)`)
          g.addColorStop(pos, `rgba(${shimmerCfg[1]}, 0.80)`)
          g.addColorStop(Math.min(0.88, pos + 0.22), `rgba(${shimmerCfg[0]}, 0.30)`)
          g.addColorStop(1, `rgba(${shimmerCfg[0]}, 0)`)
          ctx.strokeStyle = g
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(inset, baseY)
          ctx.lineTo(inset + span, baseY)
          ctx.stroke()
        }

        // 梅雨：顶边挂着细密水珠，缓慢滑落
        if (themeId === 'plumrain') {
          const drops = Math.max(9, Math.floor(span / 62))
          for (let i = 0; i < drops; i++) {
            const t = (i + 0.5) / drops
            const seed = i * 1.7
            const slide = (tSec * (0.35 + (i % 3) * 0.16) + seed) % 1.4
            const dx = inset + t * span + Math.sin(seed + tSec * 0.6) * 1.6
            const dy = baseY + 0.6 + Math.max(0, slide - 0.25) * 7
            const a = (1 - Math.min(1, Math.max(0, slide - 0.6) / 0.55)) * 0.55
            if (a <= 0.02) continue
            ctx.fillStyle = dark ? `rgba(186, 230, 253, ${a})` : `rgba(71, 85, 105, ${a * 0.7})`
            ctx.beginPath()
            ctx.ellipse(dx, dy, 1.5, 2.1, 0, 0, Math.PI * 2)
            ctx.fill()
          }
          const g = ctx.createLinearGradient(inset, 0, inset + span, 0)
          g.addColorStop(0, 'rgba(56, 189, 248, 0)')
          g.addColorStop(0.5, dark ? 'rgba(125, 211, 252, 0.45)' : 'rgba(56, 189, 248, 0.35)')
          g.addColorStop(1, 'rgba(56, 189, 248, 0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.moveTo(inset, baseY)
          ctx.lineTo(inset + span, baseY)
          ctx.stroke()
        }

        driftDirty = false
      }

      let cachedBoxEl = null
      let cachedBoxRect = null
      let cachedFrostKey = ''
      let lastBoxScan = 0

      // ── OMP 幽灵提示词运行时状态 ─────────────────────────────────────────
      let ghostInputEl = null
      let ghostSuggestions = []
      let ghostIdx = 0
      let ghostVisible = false
      let ghostLoading = false
      let ghostDismissedFor = ''
      let lastTurnText = ''
      let lastTurnChangedAt = 0
      let wasStreaming = false
      const ghostAiCache = new Map()
      let ghostAbort = null
      let ghostInflightKey = ''

      function cancelGhostFetch() {
        if (ghostAbort) {
          try { ghostAbort.abort() } catch {}
          ghostAbort = null
        }
        ghostInflightKey = ''
        ghostLoading = false
      }

      function hideGhostHint() {
        ghostVisible = false
        ghostEl.style.display = 'none'
        if (ghostInputEl) {
          ghostInputEl.classList?.remove('dsh-ghost-active')
          ghostInputEl = null
        }
      }

      function requestAiGhostSuggestions(turnKey, box, prefs) {
        if (ghostAiCache.has(turnKey) || ghostInflightKey === turnKey) return
        if (typeof fetch !== 'function') return
        cancelGhostFetch()
        const turns = readRecentTurns(box)
        if (turns.length === 0) return
        ghostInflightKey = turnKey
        ghostLoading = true
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
        ghostAbort = ctrl
        fetch('/api/seasonal-themes/suggest', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ turns, model: prefs.ghostModel || '' }),
          signal: ctrl ? ctrl.signal : undefined,
        })
          .then(res => (res && res.ok ? res.json() : null))
          .then(data => {
            if (ghostInflightKey !== turnKey) return
            ghostLoading = false
            ghostInflightKey = ''
            ghostAbort = null
            if (data && data.ok && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
              if (ghostAiCache.size > 24) ghostAiCache.clear()
              ghostAiCache.set(turnKey, data.suggestions)
              if (turnKey === lastTurnText && ghostVisible) {
                ghostSuggestions = data.suggestions
                ghostIdx = 0
                ghostTextEl.textContent = ghostSuggestions[0]
                ghostKeysEl.innerHTML = ghostSuggestions.length > 1
                  ? '<kbd>Tab</kbd> 补全 · <kbd>Enter</kbd> 发送 · <kbd>→</kbd> 换一条'
                  : '<kbd>Tab</kbd> 补全 · <kbd>Enter</kbd> 发送'
              }
            } else {
              ghostAiCache.set(turnKey, null)
            }
          })
          .catch(() => {
            if (ghostInflightKey === turnKey) {
              ghostLoading = false
              ghostInflightKey = ''
              ghostAbort = null
            }
          })
      }

      function syncGhostHint(prefs, box, boxVisible, now, dark) {
        if (!prefs.enabled || prefs.ghostSuggest === false || !boxVisible) {
          cancelGhostFetch()
          hideGhostHint()
          return
        }
        const input = findComposerInput()
        if (!input || !input.isConnected) {
          hideGhostHint()
          return
        }
        const streaming = isComposerStreaming(box)
        const snap = readLastTurnSnapshot(box)
        if (snap !== lastTurnText) {
          lastTurnText = snap
          lastTurnChangedAt = now
          ghostDismissedFor = ''
          ghostIdx = 0
          cancelGhostFetch()
        }
        if (streaming) {
          wasStreaming = true
          cancelGhostFetch()
          hideGhostHint()
          return
        }
        if (wasStreaming) {
          wasStreaming = false
          ghostDismissedFor = ''
          ghostIdx = 0
        }
        // 等最后一轮输出稳定 ~700ms 且有回复内容、输入框为空、未被手动 Esc 隐藏时显示
        if (!lastTurnText || (lastTurnChangedAt > 0 && now - lastTurnChangedAt < 700)) {
          hideGhostHint()
          return
        }
        if (!isInputEmpty(input) || ghostDismissedFor === lastTurnText) {
          cancelGhostFetch()
          hideGhostHint()
          return
        }
        const aiEnabled = prefs.ghostAi !== false
        const cachedAi = aiEnabled ? ghostAiCache.get(lastTurnText) : null
        if (aiEnabled && !ghostAiCache.has(lastTurnText) && ghostInflightKey !== lastTurnText) {
          requestAiGhostSuggestions(lastTurnText, box, prefs)
        }
        const hasAi = Array.isArray(cachedAi) && cachedAi.length > 0
        ghostSuggestions = hasAi ? cachedAi : buildGhostSuggestions(lastTurnText)
        const isWaitingAi = aiEnabled && ghostLoading && !hasAi
        const currentText = isWaitingAi
          ? '✨ 正在结合上下文生成下一步提示…'
          : (ghostSuggestions[ghostIdx % ghostSuggestions.length] || '继续')
        const ir = input.getBoundingClientRect()
        if (ir.width < 120 || ir.height < 16) {
          hideGhostHint()
          return
        }
        const st = getComputedStyle(input)
        const padL = parseFloat(st.paddingLeft) || 0
        const padT = parseFloat(st.paddingTop) || 0
        ghostEl.style.left = `${(ir.left + padL).toFixed(1)}px`
        ghostEl.style.top = `${(ir.top + padT).toFixed(1)}px`
        ghostEl.style.maxWidth = `${Math.max(80, ir.width - padL - 12).toFixed(1)}px`
        if (st.fontSize) ghostEl.style.fontSize = st.fontSize
        if (st.lineHeight && st.lineHeight !== 'normal') ghostEl.style.lineHeight = st.lineHeight
        if (st.fontFamily) ghostEl.style.fontFamily = st.fontFamily
        ghostEl.style.setProperty('--dsh-ghost-color', dark ? 'rgba(220, 232, 248, 0.44)' : 'rgba(30, 42, 62, 0.42)')
        if (ghostTextEl.textContent !== currentText) ghostTextEl.textContent = currentText
        ghostKeysEl.style.display = isWaitingAi ? 'none' : 'inline-flex'
        if (!isWaitingAi) {
          ghostKeysEl.innerHTML = ghostSuggestions.length > 1
            ? '<kbd>Tab</kbd> 补全 · <kbd>Enter</kbd> 发送 · <kbd>→</kbd> 换一条'
            : '<kbd>Tab</kbd> 补全 · <kbd>Enter</kbd> 发送'
        }
        if (ghostInputEl && ghostInputEl !== input) ghostInputEl.classList?.remove('dsh-ghost-active')
        ghostInputEl = input
        input.classList?.add('dsh-ghost-active')
        ghostEl.style.display = 'inline-flex'
        ghostVisible = true
      }

      const onGhostKeyDown = e => {
        if (!ghostVisible || !ghostInputEl) return
        if (e.isComposing || e.keyCode === 229) return
        const active = document.activeElement
        if (active !== ghostInputEl && !(typeof ghostInputEl.contains === 'function' && ghostInputEl.contains(active))) return
        if (!isInputEmpty(ghostInputEl)) {
          hideGhostHint()
          return
        }
        const suggestion = ghostSuggestions[ghostIdx % Math.max(1, ghostSuggestions.length)] || ''
        if (!suggestion) return
        if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.preventDefault()
          e.stopPropagation?.()
          const targetInput = ghostInputEl
          cancelGhostFetch()
          hideGhostHint()
          fillComposerInput(targetInput, suggestion)
        } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.preventDefault()
          e.stopPropagation?.()
          cancelGhostFetch()
          hideGhostHint()
          sendQuickPrompt(suggestion, cachedBoxEl)
        } else if (e.key === 'ArrowRight' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && ghostSuggestions.length > 1) {
          e.preventDefault()
          ghostIdx = (ghostIdx + 1) % ghostSuggestions.length
          ghostTextEl.textContent = ghostSuggestions[ghostIdx]
        } else if (e.key === 'Escape') {
          ghostDismissedFor = lastTurnText
          cancelGhostFetch()
          hideGhostHint()
        }
      }
      const onGhostInput = () => {
        if (ghostVisible && ghostInputEl && !isInputEmpty(ghostInputEl)) hideGhostHint()
      }
      window.addEventListener('keydown', onGhostKeyDown, true)
      window.addEventListener('input', onGhostInput, true)
      let lastTime = performance.now()
      const snowCtx = snowCanvas.getContext('2d')

      function syncVisibility(prefs, effectiveTheme) {
        const meta = THEME_MAP[effectiveTheme] || THEMES[1]
        const label = prefs.enabled ? `${meta.icon} 隐藏特效` : `${meta.icon} ${meta.name}`
        if (toggleBtn.textContent !== label) toggleBtn.textContent = label
        snowCanvas.style.display = prefs.enabled ? 'block' : 'none'
        if (!prefs.enabled) {
          frostCanvas.style.display = 'none'
          driftCanvas.style.display = 'none'
          quickActionsEl.style.display = 'none'
          hideGhostHint()
        } else {
          if (!prefs.frost) frostCanvas.style.display = 'none'
          if (!prefs.drift) driftCanvas.style.display = 'none'
          if (prefs.quickActions === false) quickActionsEl.style.display = 'none'
          if (prefs.ghostSuggest === false) hideGhostHint()
        }
      }

      // ── 全界面主题化：强调色、推理强度控件、启动欢迎层 ──────────────
      const GREETINGS = {
        winter: ['❄️', '冬日安好', '愿灵感如雪花般轻盈落下'],
        christmas: ['🎄', '圣诞快乐', '愿你的代码如灯串般明亮'],
        halloween: ['🎃', '万圣节快乐', '今夜的 Bug，只会是糖果'],
        sakura: ['🌸', '春日如意', '愿你的灵感如花瓣般绽放'],
        summer: ['🌟', '夏夜晚安', '愿萤火为你点亮思路'],
        autumn: ['🍁', '秋日安好', '愿收获如落叶般铺满成果'],
        lunar: ['🏮', '新春快乐', '万事顺意，代码无 Bug'],
        newyear: ['🎆', '新年快乐', '愿新的一年一切顺利'],
        valentine: ['💖', '情人节快乐', '愿温柔与好运同行'],
        midautumn: ['🌕', '中秋快乐', '愿月圆人安，灵感满盈'],
        qixi: ['🌉', '七夕快乐', '愿星河为桥，灵感相逢'],
        aurora: ['🌠', '极光之夜', '愿绿光如潮，思路开阔'],
        plumrain: ['🌧️', '梅雨时节', '听雨写码，慢一点也很好'],
      }
      const THEMING_CSS = `
        html[data-dsh-tint="1"] { scrollbar-color: var(--dsh-accent-soft) transparent; }
        html[data-dsh-tint="1"] ::selection { background: var(--dsh-accent-soft); }
        html[data-dsh-tint="1"] textarea, html[data-dsh-tint="1"] input { caret-color: var(--dsh-accent); }
        html[data-dsh-tint="1"] input[type="range"], html[data-dsh-tint="1"] input[type="checkbox"],
        html[data-dsh-tint="1"] input[type="radio"], html[data-dsh-tint="1"] progress { accent-color: var(--dsh-accent); }
        html[data-dsh-tint="1"] :focus-visible { outline-color: var(--dsh-accent); }
        .dsh-ghost-hint {
          position: fixed; z-index: 2147483643; pointer-events: none; user-select: none;
          display: inline-flex; align-items: baseline; gap: 10px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          color: var(--dsh-ghost-color, rgba(200, 214, 232, 0.44));
          font-family: system-ui, -apple-system, "Microsoft YaHei", sans-serif;
          transition: opacity 160ms ease;
        }
        .dsh-ghost-text { opacity: 0.95; }
        .dsh-ghost-keys {
          font-size: 10.5px; opacity: 0.72; letter-spacing: 0.01em;
          display: inline-flex; align-items: center; gap: 3px;
        }
        .dsh-ghost-keys kbd {
          font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
          font-size: 10px; padding: 1px 4px; border-radius: 4px;
          border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.34));
          background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.14));
          color: var(--dsh-accent, #60a5fa);
        }
        .dsh-ghost-active::placeholder { color: transparent !important; opacity: 0 !important; }
        .dsh-quick-actions {
          position: fixed; z-index: 2147483643; display: flex; flex-direction: column; gap: 6px;
          pointer-events: auto; user-select: none;
          font-family: system-ui, -apple-system, "Microsoft YaHei", sans-serif;
        }
        .dsh-quick-actions[data-dock="top"] { flex-direction: row; }
        .dsh-quick-btn {
          appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
          height: 28px; padding: 0 11px; border-radius: 999px; cursor: pointer;
          font-size: 12px; font-weight: 600; letter-spacing: 0.02em; white-space: nowrap;
          color: var(--dsh-accent, #60a5fa);
          background: var(--dsh-quick-bg, rgba(18, 24, 36, 0.80));
          border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.34));
          box-shadow: 0 4px 14px -6px rgba(0, 0, 0, 0.45), 0 0 12px -4px var(--dsh-accent-soft, rgba(96, 165, 250, 0.25));
          backdrop-filter: blur(10px);
          transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease, border-color 160ms ease, box-shadow 180ms ease;
        }
        .dsh-quick-btn:hover {
          transform: translateY(-1px) scale(1.03);
          border-color: var(--dsh-accent, #60a5fa);
          background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.20));
          box-shadow: 0 6px 18px -6px var(--dsh-accent-glow, rgba(96, 165, 250, 0.4));
        }
        .dsh-quick-btn:active, .dsh-quick-btn[data-fired="1"] {
          transform: scale(0.94);
          box-shadow: 0 0 20px 0 var(--dsh-accent-glow, rgba(96, 165, 250, 0.55));
        }
        html[data-dsh-tint="1"] .dsh-season-composer {
          border-color: var(--dsh-accent-border, var(--dsh-accent-soft)) !important;
          box-shadow: inset 0 0 22px -12px var(--dsh-accent-glow, var(--dsh-accent-soft)), 0 0 18px -8px var(--dsh-accent-soft) !important;
          transition: border-color 240ms ease, box-shadow 260ms ease !important;
        }
        html[data-dsh-tint="1"] .dsh-season-composer:focus-within {
          border-color: var(--dsh-accent, #60a5fa) !important;
          box-shadow: inset 0 0 26px -10px var(--dsh-accent-glow, var(--dsh-accent-soft)), 0 0 24px -6px var(--dsh-accent-glow, var(--dsh-accent-soft)) !important;
        }
        html[data-dsh-effort="1"] .dsh-season-effort [aria-checked="true"],
        html[data-dsh-effort="1"] .dsh-season-effort [aria-selected="true"],
        html[data-dsh-effort="1"] .dsh-season-effort [aria-pressed="true"],
        html[data-dsh-effort="1"] .dsh-season-effort [data-state="checked"],
        html[data-dsh-effort="1"] .dsh-season-effort [data-state="active"] {
          background: var(--dsh-accent-soft) !important;
          color: var(--dsh-accent) !important;
          transition: background 220ms ease, color 220ms ease;
        }
        html[data-dsh-effort-slider="1"] .dsh-effort-enhanced {
          position: relative;
          box-shadow: 0 0 0 1px var(--dsh-accent-border, var(--dsh-accent-soft)), 0 0 16px -3px var(--dsh-accent-glow, var(--dsh-accent-soft)) !important;
          transition: box-shadow 220ms ease;
        }
        .dsh-startup-veil {
          position: fixed; inset: 0; z-index: 2147483646;
          display: grid; place-items: center; overflow: hidden; cursor: pointer;
          opacity: 0; backdrop-filter: blur(0px);
          transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 520ms ease;
        }
        .dsh-startup-veil[data-stage="in"] {
          opacity: 1; backdrop-filter: blur(10px);
        }
        .dsh-startup-veil[data-stage="out"] {
          opacity: 0; backdrop-filter: blur(0px); pointer-events: none;
          transition: opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 680ms ease;
        }
        .dsh-startup-aurora {
          position: absolute; inset: -18%; pointer-events: none;
          background:
            radial-gradient(52% 42% at 32% 38%, var(--su-a1), transparent 72%),
            radial-gradient(48% 44% at 68% 58%, var(--su-a2), transparent 72%),
            radial-gradient(36% 36% at 50% 50%, var(--su-a3), transparent 70%);
          filter: blur(26px);
          transform: scale(0.92) rotate(-3deg);
          transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 680ms ease;
        }
        .dsh-startup-veil[data-stage="in"] .dsh-startup-aurora {
          transform: scale(1.04) rotate(0deg);
        }
        .dsh-startup-veil[data-stage="out"] .dsh-startup-aurora {
          transform: scale(1.24) rotate(3deg); opacity: 0;
        }
        .dsh-startup-emblem {
          position: relative; width: 76px; height: 76px; border-radius: 50%;
          display: grid; place-items: center; font-size: 34px; line-height: 1;
          background: radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22), var(--su-orb) 72%);
          border: 1px solid var(--su-ring);
          box-shadow: 0 0 36px 4px var(--su-glow), inset 0 1px 0 rgba(255,255,255,0.28);
          transform: scale(0.68); opacity: 0;
          transition: transform 480ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 360ms ease;
          user-select: none;
        }
        .dsh-startup-veil[data-stage="in"] .dsh-startup-emblem {
          transform: scale(1); opacity: 1;
        }
        .dsh-startup-veil[data-stage="out"] .dsh-startup-emblem {
          transform: scale(1.36); opacity: 0;
          transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease;
        }
        .dsh-startup-emblem::before, .dsh-startup-emblem::after {
          content: ''; position: absolute; inset: -12px; border-radius: 50%;
          border: 1.5px solid var(--su-ring); pointer-events: none;
          opacity: 0; transform: scale(0.75);
        }
        .dsh-startup-veil[data-stage="in"] .dsh-startup-emblem::before {
          animation: dsh-su-halo 1100ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .dsh-startup-veil[data-stage="in"] .dsh-startup-emblem::after {
          animation: dsh-su-halo 1100ms cubic-bezier(0.16, 1, 0.3, 1) 140ms forwards;
        }
        @keyframes dsh-su-halo {
          0% { opacity: 0.85; transform: scale(0.75); }
          100% { opacity: 0; transform: scale(2.3); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dsh-startup-emblem::before, .dsh-startup-emblem::after { animation: none; }
        }
      `
      const themingStyle = document.createElement('style')
      themingStyle.id = 'dsh-season-theming'
      themingStyle.textContent = THEMING_CSS
      document.head.appendChild(themingStyle)

      const nativeSkinStyle = document.createElement('style')
      nativeSkinStyle.id = 'dsh-season-native-skin'
      document.head.appendChild(nativeSkinStyle)
      let disposeNativeTokens = null

      const EFFORT_LABEL = /(推理|思考|思维)(等级|强度|程度|深度|力度|模式|档位)|reasoning\s*(effort|level)|thinking\s*(effort|level|budget)|^effort$/i
      const EFFORT_LEVELS = /^(off|none|minimal|min|low|medium|med|mid|normal|standard|balanced|high|xhigh|max|ultra|auto|default|关闭|关闭推理|关闭思考|不思考|无|极低|低|较弱|弱|轻|中|中等|均衡|标准|默认|模型默认|自动|高|较强|强|超高|极高|最高|深度|深度思考|极致)$/i
      const markedEffort = new Set()
      function cleanLevelText(el) {
        if (!el) return ''
        const raw = (el.getAttribute?.('aria-label') || el.textContent || '')
          .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF•·|]/gu, ' ')
          .trim()
        if (!raw || raw.length > 20) return ''
        const norm = raw.replace(/\s+/g, ' ')
        if (EFFORT_LEVELS.test(norm)) return norm
        const first = norm.split(/\s+/)[0]
        return EFFORT_LEVELS.test(first) ? first : ''
      }
      function markEffort(el) {
        if (!el || el === document.body || el === document.documentElement || markedEffort.has(el)) return
        if (el.classList?.contains('dsh-effort-slider')) return
        markedEffort.add(el)
        el.classList.add('dsh-season-effort')
      }
      function unmarkEffort() {
        for (const el of markedEffort) el.classList.remove('dsh-season-effort')
        markedEffort.clear()
      }
      function readEffortButtons(container) {
        if (!container || !container.querySelectorAll) return []
        return Array.from(container.querySelectorAll('button, [role="radio"], [role="menuitemradio"], [role="menuitem"], [role="option"], [role="tab"]'))
          .filter(el => !el.classList?.contains('dsh-effort-slider') && !el.classList?.contains('dsh-quick-btn') && !!cleanLevelText(el))
      }
      // 启发式识别「推理/思考等级/强度」控件：支持分段按钮组（含嵌套包裹）、弹出菜单(menuitemradio)、<select>、<input type="range"> 与自定义 [role="slider"]
      function scanEffort() {
        for (const el of Array.from(markedEffort)) {
          if (!el || !el.isConnected) markedEffort.delete(el)
        }
        // 1. 通过按钮/菜单项文案匹配（向上查找 1~3 层以兼容 Tooltip/Span/div[role=none] 包裹）
        for (const el of document.querySelectorAll('button, [role="radio"], [role="menuitemradio"], [role="menuitem"], [role="option"], [role="tab"]')) {
          if (el.classList?.contains('dsh-effort-slider') || el.classList?.contains('dsh-quick-btn') || !cleanLevelText(el)) continue
          let cur = el.parentElement
          for (let depth = 0; depth < 4 && cur && cur !== document.body && cur !== document.documentElement; depth++) {
            const btns = readEffortButtons(cur)
            if (btns.length >= 2 && btns.length <= 10 && (cur.textContent || '').length < 180) {
              markEffort(cur)
              break
            }
            cur = cur.parentElement
          }
        }
        // 2. 通过标签文字匹配（支持「推理等级」「推理强度」「思考深度」等），优先标记精准控件而非整个工具栏
        for (const el of document.querySelectorAll('label, legend, span, div, [aria-label]')) {
          if (el.classList?.contains('dsh-effort-slider')) continue
          const aria = (el.getAttribute?.('aria-label') || '').trim()
          const ownText = el.children && el.children.length > 0 ? '' : (el.textContent || '').trim()
          const t = aria || ownText
          if (!t || t.length > 32 || !EFFORT_LABEL.test(t)) continue
          // 如果元素本身就是控件容器（如 role="radiogroup" / select / range / slider）
          const tag = el.tagName
          if (tag === 'SELECT' || (tag === 'INPUT' && el.type === 'range') || el.getAttribute?.('role') === 'slider') {
            markEffort(el)
            continue
          }
          if (readEffortButtons(el).length >= 2) {
            markEffort(el)
            continue
          }
          const p = el.parentElement
          if (!p || p === document.body || (p.textContent || '').length >= 160) continue
          const tightCtrl =
            p.querySelector?.('select, input[type="range"], [role="slider"]:not(.dsh-effort-slider), [role="radiogroup"]')
          if (tightCtrl) {
            markEffort(tightCtrl)
          } else {
            // 在同级中寻找按钮组子容器
            let subGroup = null
            for (const ch of p.children || []) {
              if (ch !== el && !ch.classList?.contains('dsh-effort-slider') && readEffortButtons(ch).length >= 2) {
                subGroup = ch
                break
              }
            }
            markEffort(subGroup || p)
          }
        }
        // 3. 独立 <select>（其 <option> 文本匹配推理等级）
        for (const sel of document.querySelectorAll('select')) {
          const opts = Array.from(sel.options || sel.children || [])
          let hits = 0
          for (const o of opts) if (cleanLevelText(o)) hits++
          if (hits >= 2) markEffort(sel)
        }
      }

      // ── 思考/推理等级滑杆（仿 Claude / Codex 极简风：无多余外框 + 全宽细轨 + 逐档可点刻度 + 丝滑能量拖尾） ──
      const EFFORT_SLIDER_CSS = `
        .dsh-effort-slider {
          position: relative; display: inline-flex; align-items: center;
          width: 196px; height: 26px; margin: 0 4px; padding: 0 8px;
          border-radius: 999px; cursor: grab; touch-action: none; user-select: none;
          background: transparent; border: none; outline: none;
        }
        .dsh-effort-slider[data-dragging="1"] { cursor: grabbing; }
        .dsh-effort-slider:focus-visible .dsh-effort-thumb {
          box-shadow: 0 0 0 3px var(--dsh-accent-soft, rgba(96,165,250,0.28)), 0 0 14px 1px var(--effort-c);
        }
        .dsh-effort-track {
          position: absolute; left: 8px; right: 8px; top: 50%; height: 4px; margin-top: -2px;
          border-radius: 999px; overflow: hidden;
          background: rgba(128, 150, 180, 0.24);
        }
        .dsh-effort-fill {
          position: absolute; inset: 0 auto 0 0; width: var(--effort-p, 50%);
          border-radius: 999px;
          background: linear-gradient(90deg, var(--dsh-accent, #60a5fa), var(--effort-c));
          box-shadow: 0 0 8px 0 var(--effort-c);
          transition: width 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .dsh-effort-slider[data-dragging="1"] .dsh-effort-fill { transition: none; }
        .dsh-effort-trail {
          position: absolute; top: 0; bottom: 0; left: var(--effort-p, 50%);
          width: var(--effort-trail-w, 0px);
          transform: translateX(var(--effort-trail-tx, -100%));
          border-radius: 999px; pointer-events: none; opacity: 0;
          background: linear-gradient(var(--effort-trail-dir, 90deg), transparent, rgba(255,255,255,0.88) 68%, var(--effort-c));
          transition: opacity 180ms ease;
        }
        .dsh-effort-slider[data-sliding="1"] .dsh-effort-trail { opacity: 0.9; }
        .dsh-effort-shimmer {
          position: absolute; top: 0; bottom: 0; width: 44px; left: -48px;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,0.48), transparent);
          animation: dsh-effort-sheen 3.6s linear infinite;
          opacity: 0.45; pointer-events: none;
        }
        .dsh-effort-slider[data-dragging="1"] .dsh-effort-shimmer { animation-duration: 1.0s; opacity: 0.85; }
        @keyframes dsh-effort-sheen {
          0% { transform: translateX(0); }
          100% { transform: translateX(240px); }
        }
        .dsh-effort-tick {
          position: absolute; top: 50%; width: 4px; height: 4px; margin: -2px 0 0 -2px;
          border-radius: 50%; background: rgba(200, 214, 232, 0.42); pointer-events: none;
          transition: background 160ms ease, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .dsh-effort-tick[data-on="1"] { background: #fff; transform: scale(1.25); }
        .dsh-effort-tick[data-hit="1"] { transform: scale(1.85); box-shadow: 0 0 8px 1px var(--effort-c); }
        .dsh-effort-thumb {
          position: absolute; top: 50%; left: var(--effort-p, 50%); width: 14px; height: 14px;
          margin: -7px 0 0 -7px; border-radius: 50%; pointer-events: none;
          background: #fff; border: 2px solid var(--effort-c);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35), 0 0 10px 0 var(--effort-c);
          transform: scale(1);
          transition: left 240ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease, transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 140ms ease;
        }
        .dsh-effort-slider[data-hover="1"] .dsh-effort-thumb { transform: scale(1.1); }
        .dsh-effort-slider[data-dragging="1"] .dsh-effort-thumb {
          transition: box-shadow 160ms ease, transform 120ms ease;
          transform: scale(1.18);
          box-shadow: 0 0 0 3px var(--dsh-accent-soft, rgba(96,165,250,0.22)), 0 0 18px 2px var(--effort-c);
        }
        .dsh-effort-thumb::after {
          content: ''; position: absolute; inset: -5px; border-radius: 50%;
          border: 1.5px solid var(--effort-c); opacity: 0;
        }
        .dsh-effort-slider[data-pulse="1"] .dsh-effort-thumb::after { animation: dsh-effort-ring 560ms ease-out; }
        @keyframes dsh-effort-ring {
          0% { opacity: 0.85; transform: scale(0.6); }
          100% { opacity: 0; transform: scale(1.95); }
        }
        .dsh-effort-bubble { display: none; }
        .dsh-effort-spark {
          position: absolute; top: 50%; left: var(--sx, var(--effort-p, 50%)); width: 3px; height: 3px;
          margin: -1.5px 0 0 -1.5px; border-radius: 50%; pointer-events: none;
          background: var(--sc, var(--effort-c)); box-shadow: 0 0 6px 1px var(--sc, var(--effort-c));
          animation: dsh-effort-spark 520ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .dsh-effort-spark[data-trail="1"] {
          width: 2.5px; height: 2.5px; margin: -1.25px 0 0 -1.25px;
          animation: dsh-effort-trail-spark 400ms ease-out forwards;
        }
        @keyframes dsh-effort-spark {
          0% { opacity: 1; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.2); }
        }
        @keyframes dsh-effort-trail-spark {
          0% { opacity: 0.9; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.15); }
        }
        .dsh-effort-float-spark {
          position: fixed; width: 3.5px; height: 3.5px; margin: -1.75px 0 0 -1.75px;
          border-radius: 50%; pointer-events: none; z-index: 2147483644;
          background: var(--sc, var(--dsh-accent, #60a5fa));
          box-shadow: 0 0 7px 1.5px var(--sc, var(--dsh-accent, #60a5fa));
          animation: dsh-effort-spark 500ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .dsh-effort-popup-card {
          display: flex; flex-direction: column; gap: 6px;
          padding: 10px 12px 8px; min-width: 248px; box-sizing: border-box;
          font-family: system-ui, -apple-system, "Microsoft YaHei", sans-serif;
        }
        .dsh-effort-popup-head {
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          font-size: 12px; line-height: 1.2;
        }
        .dsh-effort-popup-title { opacity: 0.62; font-weight: 500; }
        .dsh-effort-popup-val {
          font-weight: 600; font-size: 12px;
          color: var(--effort-c, var(--dsh-accent, #60a5fa));
          transition: color 140ms ease;
        }
        .dsh-effort-popup-ticks {
          display: flex; align-items: center; justify-content: space-between; gap: 2px;
          margin-top: -2px;
        }
        .dsh-effort-tick-btn {
          appearance: none; border: none; background: transparent; color: inherit;
          font: inherit; font-size: 11px; line-height: 1.2; padding: 3px 4px;
          border-radius: 5px; cursor: pointer; opacity: 0.52; white-space: nowrap;
          transition: opacity 150ms ease, color 150ms ease, background 150ms ease;
        }
        .dsh-effort-tick-btn:hover { opacity: 0.92; background: rgba(128, 150, 180, 0.12); }
        .dsh-effort-tick-btn[data-active="1"] {
          opacity: 1; font-weight: 600; color: var(--effort-c, var(--dsh-accent, #60a5fa));
        }
        .dsh-effort-slider[data-in-popup="1"] {
          display: flex; width: 100%; min-width: 210px;
          margin: 0; padding: 0 8px; box-sizing: border-box;
        }
        html[data-dsh-effort-slider="1"] [data-dsh-popup-replaced="1"] > :not(.dsh-effort-popup-card) {
          position: absolute !important; width: 1px !important; height: 1px !important;
          opacity: 0 !important; pointer-events: none !important; overflow: hidden !important;
          clip-path: inset(50%) !important; margin: 0 !important; padding: 0 !important;
        }
        html[data-dsh-effort-slider="1"] [data-dsh-effort-source="1"] {
          position: absolute !important; width: 1px !important; height: 1px !important;
          opacity: 0 !important; pointer-events: none !important; overflow: hidden !important;
          clip-path: inset(50%) !important; margin: 0 !important; padding: 0 !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .dsh-effort-shimmer { animation: none; }
          .dsh-effort-spark, .dsh-effort-float-spark { animation-duration: 1ms; }
        }
      `
      const effortStyle = document.createElement('style')
      effortStyle.id = 'dsh-season-effort-slider'
      effortStyle.textContent = EFFORT_SLIDER_CSS
      document.head.appendChild(effortStyle)

      // 等级 → 颜色：连续插值（从冷蓝到暖红），拖动过程丝滑渐变
      const EFFORT_COLOR_STOPS = [
        [56, 189, 248],  // #38bdf8
        [34, 211, 238],  // #22d3ee
        [163, 230, 53],  // #a3e635
        [251, 191, 36],  // #fbbf24
        [251, 146, 60],  // #fb923c
        [251, 113, 133], // #fb7185
      ]
      function effortColorAt(tNorm) {
        const t = Math.max(0, Math.min(1, Number.isFinite(tNorm) ? tNorm : 0.5)) * (EFFORT_COLOR_STOPS.length - 1)
        const i0 = Math.floor(t)
        const i1 = Math.min(EFFORT_COLOR_STOPS.length - 1, i0 + 1)
        const f = t - i0
        const c0 = EFFORT_COLOR_STOPS[i0]
        const c1 = EFFORT_COLOR_STOPS[i1]
        const r = Math.round(c0[0] + (c1[0] - c0[0]) * f)
        const g = Math.round(c0[1] + (c1[1] - c0[1]) * f)
        const b = Math.round(c0[2] + (c1[2] - c0[2]) * f)
        return `rgb(${r}, ${g}, ${b})`
      }
      function effortLevelColor(i, n) {
        return effortColorAt(n <= 1 ? 0.5 : i / (n - 1))
      }

      function readActiveIndex(buttons) {
        const isActive = el =>
          el.getAttribute('aria-checked') === 'true' ||
          el.getAttribute('aria-selected') === 'true' ||
          el.getAttribute('aria-pressed') === 'true' ||
          el.getAttribute('data-state') === 'checked' ||
          el.getAttribute('data-state') === 'active' ||
          el.getAttribute('data-active') != null ||
          /(^|\s)(active|selected|checked|current)(\s|$)/i.test(el.className || '')
        for (let i = 0; i < buttons.length; i++) if (isActive(buttons[i])) return i
        return -1
      }

      function setNativeValue(el, proto, val) {
        try {
          const desc = proto && Object.getOwnPropertyDescriptor(proto, 'value')
          if (desc && desc.set) desc.set.call(el, val)
          else el.value = val
        } catch {
          el.value = val
        }
        try {
          el.dispatchEvent(new Event('input', { bubbles: true }))
          el.dispatchEvent(new Event('change', { bubbles: true }))
        } catch {}
      }

      function isInsidePopup(el) {
        let cur = el
        for (let i = 0; i < 8 && cur && cur !== document.body && cur !== document.documentElement; i++) {
          const role = (cur.getAttribute?.('role') || '').toLowerCase()
          if (role === 'menu' || role === 'listbox' || role === 'dialog' || role === 'tooltip') return true
          if (
            cur.getAttribute?.('data-radix-popper-content-wrapper') != null ||
            cur.getAttribute?.('data-radix-menu-content') != null ||
            cur.getAttribute?.('data-floating-ui-portal') != null
          ) return true
          try {
            const st = getComputedStyle(cur)
            if ((st.position === 'fixed' || st.position === 'absolute') && (parseInt(st.zIndex, 10) || 0) >= 10) return true
          } catch {}
          cur = cur.parentElement
        }
        return false
      }

      function triggerRealClick(btn) {
        if (!btn || !btn.isConnected) return
        try {
          if (typeof PointerEvent !== 'undefined') {
            btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, isPrimary: true, button: 0 }))
          }
          if (typeof MouseEvent !== 'undefined') {
            btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))
          }
          if (typeof PointerEvent !== 'undefined') {
            btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, isPrimary: true, button: 0 }))
          }
          if (typeof MouseEvent !== 'undefined') {
            btn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }))
          }
        } catch {}
        if (typeof btn.click === 'function') btn.click()
      }

      function makeEffortAdapter(el) {
        if (!el || !el.isConnected) return null
        if (el.tagName === 'SELECT') {
          const opts = Array.from(el.options || el.children || [])
          if (opts.length < 2) return null
          return {
            kind: 'select',
            el,
            count: opts.length,
            labelOf: i => {
              const live = Array.from(el.options || el.children || [])
              return live[i] ? (live[i].textContent || '').trim() : ''
            },
            getIndex: () => {
              const live = Array.from(el.options || el.children || [])
              return Math.max(0, Math.min(live.length - 1, el.selectedIndex >= 0 ? el.selectedIndex : 0))
            },
            setIndex: i => {
              const live = Array.from(el.options || el.children || [])
              const opt = live[i]
              if (!opt) return
              setNativeValue(el, typeof HTMLSelectElement !== 'undefined' ? HTMLSelectElement.prototype : null, opt.value)
            },
          }
        }
        if (el.tagName === 'INPUT' && el.type === 'range') {
          const min = Number(el.min) || 0
          const max = el.max === '' || el.max == null ? 3 : Number(el.max)
          const step = Number(el.step) > 0 ? Number(el.step) : 1
          const count = Math.round((max - min) / step) + 1
          if (count < 2 || count > 12) return null
          const defaultNames = count === 3 ? ['低', '中', '高'] : count === 4 ? ['关闭', '低', '中', '高'] : count === 5 ? ['极低', '低', '中', '高', '极高'] : null
          return {
            kind: 'range',
            el,
            count,
            labelOf: i => (defaultNames && defaultNames[i]) || String(min + i * step),
            getIndex: () => Math.max(0, Math.min(count - 1, Math.round(((Number(el.value) || min) - min) / step))),
            setIndex: i => setNativeValue(el, typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null, String(min + i * step)),
          }
        }
        if (el.getAttribute?.('role') === 'slider' && !el.classList?.contains('dsh-effort-slider')) {
          return { kind: 'role-slider', el, count: 0 }
        }
        const buttons = readEffortButtons(el)
        if (buttons.length >= 2) {
          if (isInsidePopup(el)) {
            return { kind: 'popup-menu', el, count: buttons.length }
          }
          return {
            kind: 'buttons',
            el,
            count: buttons.length,
            labelOf: i => {
              const live = readEffortButtons(el)
              return live[i] ? (live[i].textContent || '').trim() : ''
            },
            getIndex: () => Math.max(0, readActiveIndex(readEffortButtons(el))),
            setIndex: i => {
              const live = readEffortButtons(el)
              triggerRealClick(live[i])
            },
          }
        }
        return null
      }

      function shortEffortTick(label) {
        const s = String(label || '').trim()
        const map = {
          '模型默认': '默认', '关闭推理': '关', '关闭思考': '关', '不思考': '关', '关闭': '关',
          '深度思考': '深度', 'minimal': 'Min', 'medium': 'Med', 'default': 'Auto',
        }
        return map[s] || map[s.toLowerCase()] || (s.length > 4 ? s.slice(0, 4) : s)
      }

      // 弹出式菜单（Popover/Dropdown）内的思考/推理等级（仿 Claude / Codex 极简风）：
      // 保留原生菜单外壳，内部替换为无边框细轨滑杆 + 逐档可点击刻度短标签，拖动丝滑、松手直调原生 click() 100% 生效。
      function attachPopupSlidingHighlight(menuEl, readPrefs) {
        const card = document.createElement('div')
        card.className = 'dsh-effort-popup-card'
        const stopProp = e => { e.stopPropagation?.() }
        card.addEventListener('pointerdown', stopProp)
        card.addEventListener('mousedown', stopProp)
        card.addEventListener('mouseup', stopProp)
        card.addEventListener('click', stopProp)

        const head = document.createElement('div')
        head.className = 'dsh-effort-popup-head'
        const titleEl = document.createElement('span')
        titleEl.className = 'dsh-effort-popup-title'
        titleEl.textContent = '思考等级'
        const valEl = document.createElement('span')
        valEl.className = 'dsh-effort-popup-val'
        head.append(titleEl, valEl)

        const popupAdapter = {
          kind: 'popup-menu',
          el: menuEl,
          count: readEffortButtons(menuEl).length,
          labelOf: i => {
            const live = readEffortButtons(menuEl)
            return live[i] ? (cleanLevelText(live[i]) || (live[i].textContent || '').trim()) : ''
          },
          getIndex: () => Math.max(0, readActiveIndex(readEffortButtons(menuEl))),
          setIndex: i => {
            const live = readEffortButtons(menuEl)
            const btn = live[i]
            if (btn && btn.isConnected && typeof btn.click === 'function') btn.click()
          },
        }
        const slider = buildEffortSlider(popupAdapter, readPrefs)
        slider.el.setAttribute('data-in-popup', '1')

        const ticksRow = document.createElement('div')
        ticksRow.className = 'dsh-effort-popup-ticks'
        const tickBtns = []
        for (let i = 0; i < popupAdapter.count; i++) {
          const tb = document.createElement('button')
          tb.type = 'button'
          tb.className = 'dsh-effort-tick-btn'
          tb.textContent = shortEffortTick(popupAdapter.labelOf(i))
          tb.title = popupAdapter.labelOf(i)
          tb.addEventListener('click', e => {
            e.preventDefault()
            e.stopPropagation?.()
            slider.select(i)
            syncHead()
          })
          ticksRow.appendChild(tb)
          tickBtns.push(tb)
        }

        card.append(head, slider.el, ticksRow)
        try { menuEl.insertBefore(card, menuEl.firstChild) } catch { menuEl.appendChild(card) }

        const syncHead = () => {
          const curIdx = Number(slider.el.getAttribute('aria-valuenow'))
          const safeIdx = Number.isFinite(curIdx) ? curIdx : popupAdapter.getIndex()
          const curText = slider.el.getAttribute('aria-valuetext') || popupAdapter.labelOf(safeIdx)
          valEl.textContent = curText
          const c = slider.el.style.getPropertyValue('--effort-c')
          if (c) card.style.setProperty('--effort-c', c)
          tickBtns.forEach((tb, k) => tb.setAttribute('data-active', k === safeIdx ? '1' : '0'))
          if (readPrefs().effortHideOriginal !== false) menuEl.setAttribute('data-dsh-popup-replaced', '1')
          else menuEl.removeAttribute('data-dsh-popup-replaced')
        }
        slider.el.addEventListener('pointermove', syncHead)
        slider.el.addEventListener('pointerdown', syncHead)
        slider.el.addEventListener('pointerup', syncHead)
        syncHead()

        return {
          el: card,
          update() {
            slider.update()
            syncHead()
          },
          destroy() {
            menuEl.removeAttribute('data-dsh-popup-replaced')
            card.removeEventListener('pointerdown', stopProp)
            card.removeEventListener('mousedown', stopProp)
            card.removeEventListener('mouseup', stopProp)
            card.removeEventListener('click', stopProp)
            slider.el.removeEventListener('pointermove', syncHead)
            slider.el.removeEventListener('pointerdown', syncHead)
            slider.el.removeEventListener('pointerup', syncHead)
            slider.destroy()
            card.remove()
          },
        }
      }

      // 为应用自带的 [role="slider"] 无侵入注入滑动星屑与光晕脉冲特效
      function attachRoleSliderEffects(sliderEl, readPrefs) {
        sliderEl.classList.add('dsh-effort-enhanced')
        let dragging = false
        let lastX = 0
        let lastEmit = 0
        const spawnFloat = (x, y, count, color) => {
          const p = readPrefs()
          if (p.effortParticles === false) return
          for (let i = 0; i < count; i++) {
            const a = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.7
            const dist = 10 + Math.random() * 18
            const s = document.createElement('span')
            s.className = 'dsh-effort-float-spark'
            s.style.left = `${x}px`
            s.style.top = `${y}px`
            if (color) s.style.setProperty('--sc', color)
            s.style.setProperty('--dx', `${(Math.cos(a) * dist).toFixed(1)}px`)
            s.style.setProperty('--dy', `${(Math.sin(a) * dist).toFixed(1)}px`)
            document.body.appendChild(s)
            setTimeout(() => s.remove(), 560)
          }
        }
        const currentColor = () => {
          const min = Number(sliderEl.getAttribute('aria-valuemin')) || 0
          const max = Number(sliderEl.getAttribute('aria-valuemax')) || 100
          const nowVal = Number(sliderEl.getAttribute('aria-valuenow'))
          if (max > min && Number.isFinite(nowVal)) return effortColorAt((nowVal - min) / (max - min))
          return ''
        }
        const onDown = e => {
          dragging = true
          lastX = e.clientX
          spawnFloat(e.clientX, e.clientY, 5, currentColor())
        }
        const onMove = e => {
          if (!dragging) return
          const t = performance.now()
          if (Math.abs(e.clientX - lastX) < 7 && t - lastEmit < 36) return
          lastX = e.clientX
          lastEmit = t
          spawnFloat(e.clientX, e.clientY, 2, currentColor())
        }
        const onUp = e => {
          if (!dragging) return
          dragging = false
          spawnFloat(e.clientX, e.clientY, 8, currentColor())
        }
        sliderEl.addEventListener('pointerdown', onDown, { passive: true })
        window.addEventListener('pointermove', onMove, { passive: true })
        window.addEventListener('pointerup', onUp, { passive: true })
        let mo = null
        if (typeof MutationObserver !== 'undefined') {
          mo = new MutationObserver(() => {
            if (dragging) return
            const r = sliderEl.getBoundingClientRect()
            if (r.width > 0 && r.height > 0) {
              spawnFloat(r.left + r.width / 2, r.top + r.height / 2, 7, currentColor())
            }
          })
          try { mo.observe(sliderEl, { attributes: true, attributeFilter: ['aria-valuenow'] }) } catch {}
        }
        return {
          el: sliderEl,
          update() {},
          destroy() {
            sliderEl.classList.remove('dsh-effort-enhanced')
            sliderEl.removeEventListener('pointerdown', onDown)
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', onUp)
            if (mo) mo.disconnect()
          },
        }
      }

      function buildEffortSlider(adapter, readPrefs) {
        const n = adapter.count
        const wrap = document.createElement('div')
        wrap.className = 'dsh-effort-slider'
        wrap.tabIndex = 0
        wrap.setAttribute('role', 'slider')
        wrap.setAttribute('aria-valuemin', '0')
        wrap.setAttribute('aria-valuemax', String(n - 1))
        wrap.title = '滑动或滚轮调节推理等级（← → 微调）'

        const track = document.createElement('div')
        track.className = 'dsh-effort-track'
        const fill = document.createElement('div')
        fill.className = 'dsh-effort-fill'
        const trail = document.createElement('div')
        trail.className = 'dsh-effort-trail'
        const shimmer = document.createElement('div')
        shimmer.className = 'dsh-effort-shimmer'
        track.append(fill, trail, shimmer)

        const thumb = document.createElement('div')
        thumb.className = 'dsh-effort-thumb'
        const bubble = document.createElement('div')
        bubble.className = 'dsh-effort-bubble'

        wrap.append(track, thumb, bubble)

        // 刻度：贴在轨道上，对应当前等级数量
        const ticks = []
        for (let i = 0; i < n; i++) {
          const tick = document.createElement('i')
          tick.className = 'dsh-effort-tick'
          tick.style.left = `${(n === 1 ? 50 : (i / (n - 1)) * 100).toFixed(2)}%`
          wrap.appendChild(tick)
          ticks.push(tick)
        }

        let index = Math.max(0, adapter.getIndex())
        let committed = index
        let dragging = false
        let currentPct = n === 1 ? 50 : (index / (n - 1)) * 100
        let lastTrailPct = currentPct
        let lastTrailAt = 0
        let pulseTimer = 0
        let slideTimer = 0
        let popTimer = 0

        function spawnTrailSpark(pct, dir, color) {
          if (readPrefs().effortParticles === false) return
          const s = document.createElement('span')
          s.className = 'dsh-effort-spark'
          s.setAttribute('data-trail', '1')
          s.style.setProperty('--sx', `${pct.toFixed(2)}%`)
          s.style.setProperty('--sc', color)
          const dx = (-dir * (8 + Math.random() * 14)) + (Math.random() - 0.5) * 4
          const dy = (Math.random() - 0.5) * 18
          s.style.setProperty('--dx', `${dx.toFixed(1)}px`)
          s.style.setProperty('--dy', `${dy.toFixed(1)}px`)
          wrap.appendChild(s)
          setTimeout(() => s.remove(), 480)
        }

        function spawnBurst(pct, count, color) {
          if (readPrefs().effortParticles === false) return
          for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2 + Math.random() * 0.45
            const dist = 11 + Math.random() * 17
            const s = document.createElement('span')
            s.className = 'dsh-effort-spark'
            s.style.setProperty('--sx', `${pct.toFixed(2)}%`)
            s.style.setProperty('--sc', color)
            s.style.setProperty('--dx', `${(Math.cos(a) * dist).toFixed(1)}px`)
            s.style.setProperty('--dy', `${(Math.sin(a) * dist).toFixed(1)}px`)
            wrap.appendChild(s)
            setTimeout(() => s.remove(), 620)
          }
          wrap.setAttribute('data-pulse', '1')
          clearTimeout(pulseTimer)
          pulseTimer = setTimeout(() => wrap.removeAttribute('data-pulse'), 640)
        }

        function showTrail(dir, speedPx) {
          const w = Math.max(12, Math.min(54, speedPx * 2.2))
          wrap.style.setProperty('--effort-trail-w', `${w.toFixed(1)}px`)
          wrap.style.setProperty('--effort-trail-tx', dir >= 0 ? '-100%' : '0%')
          wrap.style.setProperty('--effort-trail-dir', dir >= 0 ? '90deg' : '270deg')
          wrap.setAttribute('data-sliding', '1')
          clearTimeout(slideTimer)
          slideTimer = setTimeout(() => wrap.removeAttribute('data-sliding'), 160)
        }

        function popBubble() {
          bubble.setAttribute('data-pop', '1')
          clearTimeout(popTimer)
          popTimer = setTimeout(() => bubble.removeAttribute('data-pop'), 180)
        }

        function applyContinuous(pct, snappedIdx) {
          const clampedPct = Math.max(0, Math.min(100, pct))
          const clampedIdx = Math.max(0, Math.min(n - 1, snappedIdx))
          const color = effortColorAt(clampedPct / 100)
          wrap.style.setProperty('--effort-p', `${clampedPct.toFixed(2)}%`)
          wrap.style.setProperty('--effort-px', `${clampedPct.toFixed(2)}%`)
          wrap.style.setProperty('--effort-c', color)
          wrap.setAttribute('aria-valuenow', String(clampedIdx))
          wrap.setAttribute('aria-valuetext', adapter.labelOf(clampedIdx))
          bubble.textContent = adapter.labelOf(clampedIdx)
          ticks.forEach((t, k) => {
            const tp = n === 1 ? 50 : (k / (n - 1)) * 100
            t.setAttribute('data-on', tp <= clampedPct + 1.5 ? '1' : '0')
            t.setAttribute('data-hit', dragging && k === clampedIdx ? '1' : '0')
          })
          currentPct = clampedPct
          index = clampedIdx
          return color
        }

        function apply(i) {
          const clamped = Math.max(0, Math.min(n - 1, i))
          const p = n === 1 ? 50 : (clamped / (n - 1)) * 100
          return applyContinuous(p, clamped)
        }

        function ratioFromEvent(e) {
          const r = wrap.getBoundingClientRect()
          const inset = 10
          const usable = Math.max(1, r.width - inset * 2)
          const x = Math.max(0, Math.min(usable, e.clientX - r.left - inset))
          return x / usable
        }

        function commit(i, fromPct) {
          const clamped = Math.max(0, Math.min(n - 1, i))
          const targetPct = n === 1 ? 50 : (clamped / (n - 1)) * 100
          const prevPct = fromPct != null ? fromPct : currentPct
          const color = apply(clamped)
          if (Math.abs(targetPct - prevPct) > 4) {
            const dir = targetPct >= prevPct ? 1 : -1
            showTrail(dir, Math.abs(targetPct - prevPct) * 0.45)
            // 沿滑动轨迹撒一串流光粒子
            const steps = Math.min(5, Math.max(2, Math.round(Math.abs(targetPct - prevPct) / 14)))
            for (let k = 1; k <= steps; k++) {
              const sp = prevPct + ((targetPct - prevPct) * k) / (steps + 1)
              spawnTrailSpark(sp, dir, effortColorAt(sp / 100))
            }
          }
          if (clamped === committed) return
          committed = clamped
          popBubble()
          spawnBurst(targetPct, 10, color)
          adapter.setIndex(clamped)
        }

        const onPointerDown = e => {
          if (e.button != null && e.button !== 0) return
          e.preventDefault()
          e.stopPropagation?.()
          dragging = true
          wrap.setAttribute('data-dragging', '1')
          wrap.style.setProperty('--effort-boost', '1')
          try { wrap.setPointerCapture(e.pointerId) } catch {}
          const prevIdx = index
          const ratio = ratioFromEvent(e)
          const pct = ratio * 100
          const nextIdx = Math.round(ratio * (n - 1))
          const dir = pct >= currentPct ? 1 : -1
          if (Math.abs(pct - currentPct) > 3) showTrail(dir, Math.abs(pct - currentPct) * 0.5)
          const color = applyContinuous(pct, nextIdx)
          lastTrailPct = pct
          lastTrailAt = performance.now()
          if (nextIdx !== prevIdx) {
            popBubble()
            spawnBurst(pct, 5, color)
          }
        }
        const onPointerMove = e => {
          if (!dragging) return
          const prevIdx = index
          const prevPct = currentPct
          const ratio = ratioFromEvent(e)
          const pct = ratio * 100
          const nextIdx = Math.round(ratio * (n - 1))
          const delta = pct - prevPct
          const dir = delta >= 0 ? 1 : -1
          const color = applyContinuous(pct, nextIdx)
          if (Math.abs(delta) > 0.4) {
            showTrail(dir, Math.abs(delta) * 2.4)
          }
          const nowMs = performance.now()
          if (Math.abs(pct - lastTrailPct) >= 3.5 || (Math.abs(delta) > 0.6 && nowMs - lastTrailAt >= 32)) {
            lastTrailPct = pct
            lastTrailAt = nowMs
            spawnTrailSpark(pct, dir, color)
          }
          if (nextIdx !== prevIdx) {
            popBubble()
            spawnBurst(pct, 5, color)
          }
        }
        const onPointerUp = e => {
          if (!dragging) return
          e.stopPropagation?.()
          const releasePct = currentPct
          dragging = false
          wrap.removeAttribute('data-dragging')
          wrap.style.setProperty('--effort-boost', '0')
          const nextIdx = Math.round(ratioFromEvent(e) * (n - 1))
          commit(nextIdx, releasePct)
          try { wrap.releasePointerCapture(e.pointerId) } catch {}
        }
        const onWheel = e => {
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
          if (!delta) return
          e.preventDefault()
          commit(index + (delta > 0 ? 1 : -1))
        }
        const onKey = e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault()
            commit(index - 1)
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault()
            commit(index + 1)
          } else if (e.key === 'Home') {
            e.preventDefault()
            commit(0)
          } else if (e.key === 'End') {
            e.preventDefault()
            commit(n - 1)
          }
        }
        const onEnter = () => wrap.setAttribute('data-hover', '1')
        const onLeave = () => wrap.removeAttribute('data-hover')

        const onStopClick = e => { e.stopPropagation?.() }
        wrap.addEventListener('pointerdown', onPointerDown)
        wrap.addEventListener('mousedown', onStopClick)
        wrap.addEventListener('mouseup', onStopClick)
        wrap.addEventListener('click', onStopClick)
        wrap.addEventListener('pointermove', onPointerMove)
        wrap.addEventListener('pointerup', onPointerUp)
        wrap.addEventListener('pointercancel', onPointerUp)
        wrap.addEventListener('wheel', onWheel, { passive: false })
        wrap.addEventListener('keydown', onKey)
        wrap.addEventListener('mouseenter', onEnter)
        wrap.addEventListener('mouseleave', onLeave)

        apply(index)

        return {
          el: wrap,
          select(i) {
            commit(i)
          },
          update() {
            if (dragging) return
            const active = adapter.getIndex()
            if (active >= 0 && active !== index) {
              apply(active)
              committed = active
            }
          },
          destroy() {
            clearTimeout(pulseTimer)
            clearTimeout(slideTimer)
            clearTimeout(popTimer)
            wrap.removeEventListener('pointerdown', onPointerDown)
            wrap.removeEventListener('mousedown', onStopClick)
            wrap.removeEventListener('mouseup', onStopClick)
            wrap.removeEventListener('click', onStopClick)
            wrap.removeEventListener('pointermove', onPointerMove)
            wrap.removeEventListener('pointerup', onPointerUp)
            wrap.removeEventListener('pointercancel', onPointerUp)
            wrap.removeEventListener('wheel', onWheel)
            wrap.removeEventListener('keydown', onKey)
            wrap.removeEventListener('mouseenter', onEnter)
            wrap.removeEventListener('mouseleave', onLeave)
            wrap.remove()
          },
        }
      }

      let splashEl = null
      let splashTimers = []
      const startupFx = { active: false, t: 0, dur: 1.35, themeId: 'winter', rgb: '96, 165, 250', particles: [] }

      // 把滑杆工厂交给官方插槽（conversation.input.right）使用
      engineSliderFactory = adapter => buildEffortSlider(adapter, getPrefs)
      engineSliderFactoryReady = true

      function hexToRgbStr(hex) {
        const clean = (hex || '#60a5fa').replace('#', '')
        return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`
      }

      function spawnStartupBurst(themeId) {
        const accent = (THEME_MAP[themeId] || THEMES[1]).accent
        const rgb = hexToRgbStr(accent)
        const dark = isDarkMode()
        const pal = PARTICLE_PALETTES[themeId]
        const palList = pal ? (dark ? pal.dark : pal.light) : [rgb]
        const reduce = !!(reduceMotionMQ && reduceMotionMQ.matches)
        const count = reduce ? 14 : 44
        const cx = viewW * 0.5
        const cy = viewH * 0.5
        const maxSpeed = Math.min(viewW, viewH) * 0.62
        const list = []
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.24
          const spd = maxSpeed * (0.28 + Math.random() * 0.72)
          list.push({
            x: cx + Math.cos(ang) * (8 + Math.random() * 14),
            y: cy + Math.sin(ang) * (8 + Math.random() * 14),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 2.2 + Math.random() * 3.2,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 4.2,
            swirl: (Math.random() < 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.7),
            rgb: palList[i % palList.length] || rgb,
            alpha: 0.7 + Math.random() * 0.3,
            variant: i % 5,
          })
        }
        startupFx.active = true
        startupFx.t = 0
        startupFx.dur = reduce ? 0.55 : 1.35
        startupFx.themeId = themeId
        startupFx.rgb = rgb
        startupFx.particles = list
      }

      function clearSplash() {
        for (const id of splashTimers) clearTimeout(id)
        splashTimers = []
        if (splashEl) { splashEl.remove(); splashEl = null }
      }

      // 极光幕布揭幕 + 中心主题粒子迸发（纯视觉仪式感，无问候语）
      function showSplash(themeId) {
        clearSplash()
        const meta = THEME_MAP[themeId] || THEMES[1]
        const accentRgb = hexToRgbStr(meta.accent)
        const amb = AMBIENT[themeId] || AMBIENT.winter
        const dark = isDarkMode()
        const reduce = !!(reduceMotionMQ && reduceMotionMQ.matches)

        const el = document.createElement('div')
        el.className = 'dsh-startup-veil'
        el.style.background = dark
          ? `radial-gradient(circle at 50% 50%, rgba(${accentRgb}, 0.14), rgba(8, 12, 20, 0.74) 72%)`
          : `radial-gradient(circle at 50% 50%, rgba(${accentRgb}, 0.16), rgba(246, 249, 255, 0.72) 72%)`
        el.style.setProperty('--su-a1', `rgba(${amb.top}, ${dark ? 0.38 : 0.28})`)
        el.style.setProperty('--su-a2', `rgba(${amb.bot}, ${dark ? 0.32 : 0.22})`)
        el.style.setProperty('--su-a3', `rgba(${accentRgb}, ${dark ? 0.28 : 0.22})`)
        el.style.setProperty('--su-orb', `rgba(${accentRgb}, ${dark ? 0.22 : 0.18})`)
        el.style.setProperty('--su-ring', `rgba(${accentRgb}, ${dark ? 0.62 : 0.52})`)
        el.style.setProperty('--su-glow', `rgba(${accentRgb}, ${dark ? 0.38 : 0.26})`)

        const aurora = document.createElement('div')
        aurora.className = 'dsh-startup-aurora'
        const emblem = document.createElement('div')
        emblem.className = 'dsh-startup-emblem'
        emblem.textContent = meta.icon
        el.append(aurora, emblem)
        document.body.appendChild(el)
        splashEl = el

        let closed = false
        const close = () => {
          if (closed || splashEl !== el) return
          closed = true
          el.setAttribute('data-stage', 'out')
          splashTimers.push(setTimeout(() => {
            if (splashEl === el) splashEl = null
            el.remove()
          }, 720))
        }
        el.addEventListener('click', close)

        requestAnimationFrame(() => {
          if (splashEl !== el) return
          el.setAttribute('data-stage', 'in')
        })
        // 幕布浮现后在中心触发主题粒子迸发，随后平滑揭幕
        splashTimers.push(setTimeout(() => {
          if (!disposed) spawnStartupBurst(themeId)
        }, reduce ? 60 : 240))
        splashTimers.push(setTimeout(close, reduce ? 340 : 620))
      }
      triggerActiveSplash = () => {
        if (disposed) return
        showSplash(resolveEffectiveTheme(getPrefs().theme))
      }

      let themingKey = ''
      let splashDecided = false
      let effortTimer = 0
      let effortClickScanTimer = 0
      let effortSlider = null
      let effortSliderContainer = null
      let effortSliderCount = 0
      let effortSliderKind = ''
      const onWindowClickScanEffort = () => {
        if (disposed) return
        clearTimeout(effortClickScanTimer)
        effortClickScanTimer = setTimeout(() => {
          if (disposed || document.hidden) return
          const p = getPrefs()
          if (!p.enabled || (p.effortTheme === false && p.effortSlider === false)) return
          scanEffort()
          syncEffortSlider(p)
        }, 45)
      }
      window.addEventListener('click', onWindowClickScanEffort, true)

      // 把识别到的推理等级控件（分段按钮 / 下拉框 / 原生滑块 / role=slider）升级为带滑动特效的滑杆
      function syncEffortSlider(prefs) {
        const root = document.documentElement
        const on = !!prefs.enabled && prefs.effortSlider !== false
        const teardown = () => {
          if (effortSlider) { effortSlider.destroy(); effortSlider = null }
          if (effortSliderContainer) effortSliderContainer.removeAttribute('data-dsh-effort-source')
          effortSliderContainer = null
          effortSliderCount = 0
          effortSliderKind = ''
          diag.effortFound = false
          diag.effortKind = 'none'
          root.removeAttribute('data-dsh-effort-slider')
        }
        if (!on) { teardown(); return }
        // 官方插槽已经挂上滑杆时不再做 DOM 猜测，避免出现两个滑杆
        if (effortSeatState.mounted > 0) {
          teardown()
          diag.effortSeat = 'slot'
          return
        }
        diag.effortSeat = 'dom'
        let best = null
        let bestScore = Infinity
        for (const el of markedEffort) {
          if (!el || !el.isConnected) continue
          const adapter = makeEffortAdapter(el)
          if (!adapter) continue
          // 优先选最紧凑的控件容器（避免误选外层工具栏）
          const score = (el.textContent || '').length + (adapter.kind === 'role-slider' ? 10 : 0)
          if (score < bestScore) {
            best = adapter
            bestScore = score
          }
        }
        if (!best) { teardown(); return }
        diag.effortFound = true
        diag.effortKind = best.kind
        if (
          effortSlider &&
          effortSliderContainer === best.el &&
          effortSlider.el.isConnected &&
          effortSliderCount === best.count &&
          effortSliderKind === best.kind
        ) {
          effortSlider.update()
        } else {
          if (effortSlider) { effortSlider.destroy(); effortSlider = null }
          if (effortSliderContainer && effortSliderContainer !== best.el) {
            effortSliderContainer.removeAttribute('data-dsh-effort-source')
          }
          effortSliderCount = best.count
          effortSliderKind = best.kind
          effortSliderContainer = best.el
          if (best.kind === 'role-slider') {
            effortSlider = attachRoleSliderEffects(best.el, getPrefs)
          } else if (best.kind === 'popup-menu') {
            effortSlider = attachPopupSlidingHighlight(best.el, getPrefs)
          } else {
            effortSlider = buildEffortSlider(best, getPrefs)
            const host = best.el.parentElement || document.body
            try { host.insertBefore(effortSlider.el, best.el) } catch { host.appendChild(effortSlider.el) }
          }
        }
        root.setAttribute('data-dsh-effort-slider', '1')
        if (best.kind === 'role-slider' || best.kind === 'popup-menu' || prefs.effortHideOriginal === false) {
          best.el.removeAttribute('data-dsh-effort-source')
        } else {
          best.el.setAttribute('data-dsh-effort-source', '1')
        }
      }

      function applyNativeSkin(themeId, dark, enabled, glass, prefs) {
        if (typeof disposeNativeTokens === 'function') {
          try { disposeNativeTokens() } catch {}
          disposeNativeTokens = null
        }
        const uiFontObj = UI_FONT_PRESETS.find(f => f.id === (prefs && prefs.uiFont))
        const codeFontObj = CODE_FONT_PRESETS.find(f => f.id === (prefs && prefs.codeFont))
        const fontSize = Number(prefs && prefs.fontSize) || 0
        const typoCss = [
          uiFontObj && uiFontObj.stack ? `body { font-family: ${uiFontObj.stack} !important; }` : '',
          codeFontObj && codeFontObj.stack ? `pre, code, kbd, samp { font-family: ${codeFontObj.stack} !important; }` : '',
          fontSize >= 12 && fontSize <= 20 ? `body { font-size: ${fontSize}px; }` : '',
        ].filter(Boolean).join('\n')

        const wpUrl = isSafeWallpaperUrl(prefs && prefs.wallpaperUrl)
        const wpDim = Math.max(0, Math.min(0.85, Number(prefs && prefs.wallpaperDim != null ? prefs.wallpaperDim : 0.45)))
        const wpBlur = Math.max(0, Math.min(20, Number(prefs && prefs.wallpaperBlur != null ? prefs.wallpaperBlur : 0)))
        const wpInset = wpBlur > 0 ? -(wpBlur + 8) : 0
        const wpVeil = dark ? `rgba(6, 10, 18, ${wpDim.toFixed(2)})` : `rgba(250, 252, 255, ${wpDim.toFixed(2)})`
        const wallpaperCss = wpUrl
          ? `
html[data-dsh-wp="1"] body {
  background-color: transparent !important;
  position: relative;
  z-index: 0;
}
html[data-dsh-wp="1"] body::before {
  content: '';
  position: fixed;
  inset: ${wpInset}px;
  z-index: -2;
  pointer-events: none;
  background-image: url("${wpUrl}");
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  ${wpBlur > 0 ? `filter: blur(${wpBlur}px);` : ''}
}
html[data-dsh-wp="1"] body::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: ${wpVeil};
}`
          : ''

        if (!enabled) {
          nativeSkinStyle.textContent = [wallpaperCss, typoCss].filter(Boolean).join('\n')
          return
        }
        const { skin, tokens } = buildNativeTokenOverrides(themeId, dark, glass, prefs)
        // 1. 优先调用 DSH 官方主题服务扩展点 ctx.theme.overrideTokens（如可用）
        const themeSvc = hostCtx && hostCtx.theme
        if (themeSvc && typeof themeSvc.overrideTokens === 'function') {
          try {
            const ret = themeSvc.overrideTokens('dsh-seasonal-themes', tokens)
            if (typeof ret === 'function') disposeNativeTokens = ret
            else if (ret && typeof ret.dispose === 'function') disposeNativeTokens = () => ret.dispose()
          } catch {}
        }
        // 2. 通过高优先级作用域 CSS 覆盖 --dsw-alias-* 语义 Token、代码块/引用块/链接/表格、毛玻璃与排版
        const decls = Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n')
        const blurPx = Math.max(0, Math.min(24, Number(prefs && prefs.glassBlur != null ? prefs.glassBlur : 14)))
        const glassCss = glass && blurPx > 0
          ? `
html[data-dsh-skin="1"] .dsh-season-composer {
  background: ${skin.glassElevated} !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.18) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.18) !important;
}`
          : glass
            ? `html[data-dsh-skin="1"] .dsh-season-composer { background: ${skin.glassElevated} !important; }`
            : ''
        nativeSkinStyle.textContent = `
:root[data-dsh-skin="1"],
:root[data-dsh-skin="1"] body,
:root[data-dsh-skin="1"] body[data-ds-dark-theme] {
${decls}
  --border-subtle: ${skin.border};
}
:root[data-dsh-skin="1"] body {
  background-color: ${wpUrl ? 'transparent' : skin.bgBase} !important;
  color: ${skin.fg};
  transition: background-color 360ms ease, color 260ms ease;
}
:root[data-dsh-skin="1"] pre {
  background-color: ${skin.codeBg} !important;
  border: 1px solid ${skin.border} !important;
  border-radius: 10px;
}
:root[data-dsh-skin="1"] :not(pre) > code {
  background-color: ${skin.accentSoft} !important;
  border: 1px solid ${skin.border};
  border-radius: 5px;
  padding: 0.1em 0.35em;
}
:root[data-dsh-skin="1"] blockquote {
  border-left: 3px solid ${skin.accent} !important;
  background-color: ${skin.accentSoft};
  border-radius: 0 8px 8px 0;
}
:root[data-dsh-skin="1"] a:not([class]) {
  color: ${skin.accent};
}
:root[data-dsh-skin="1"] hr,
:root[data-dsh-skin="1"] table th,
:root[data-dsh-skin="1"] table td {
  border-color: ${skin.border} !important;
}
${glassCss}
${wallpaperCss}
${typoCss}
`
      }

      function applyTheming(prefs, themeId, dark) {
        const root = document.documentElement
        const on = !!prefs.enabled
        const tint = on && prefs.tint !== false
        const nativeSkinOn = on && prefs.nativeSkin !== false
        const glassOn = nativeSkinOn && prefs.glass !== false
        const wpActive = on && !!isSafeWallpaperUrl(prefs.wallpaperUrl)
        const effortThemeOn = on && prefs.effortTheme !== false
        const effortSliderOn = on && prefs.effortSlider !== false
        const effortAny = effortThemeOn || effortSliderOn
        const key = `${themeId}|${dark ? 1 : 0}|${tint}|${nativeSkinOn}|${glassOn}|${prefs.glassBlur}|${prefs.surfaceOpacity}|${prefs.customAccent || ''}|${prefs.uiFont || ''}|${prefs.codeFont || ''}|${prefs.fontSize || 0}|${wpActive ? (prefs.wallpaperUrl.length + ':' + prefs.wallpaperDim + ':' + prefs.wallpaperBlur) : ''}|${effortThemeOn}|${effortSliderOn}|${prefs.effortHideOriginal !== false}|${prefs.effortParticles !== false}`
        if (key !== themingKey) {
          themingKey = key
          const skinEntry = THEME_SKINS[themeId] || THEME_SKINS.winter
          const skinPal = dark ? skinEntry.dark : skinEntry.light
          const custom = /^#[0-9a-f]{6}$/i.test(String(prefs.customAccent || '').trim()) ? String(prefs.customAccent).trim() : ''
          const accent = custom || skinPal.accent || (THEME_MAP[themeId] || THEMES[1]).accent
          const hex = accent.replace('#', '')
          const rgb = `${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}`
          root.style.setProperty('--dsh-accent', accent)
          root.style.setProperty('--dsh-accent-soft', `rgba(${rgb}, 0.18)`)
          root.style.setProperty('--dsh-accent-border', `rgba(${rgb}, 0.30)`)
          root.style.setProperty('--dsh-accent-glow', `rgba(${rgb}, 0.38)`)
          // 同步到官方主题 token 管线（不可用时静默回落）
          syncAccentTokens(accent, dark, tint)
          root.style.setProperty('--dsh-quick-bg', hexWithAlpha(skinPal.bgElevated, Math.max(0.55, Math.min(0.96, Number(prefs.surfaceOpacity) || 0.82))))
          root.setAttribute('data-dsh-season', themeId)
          root.setAttribute('data-dsh-tint', tint ? '1' : '0')
          root.setAttribute('data-dsh-skin', nativeSkinOn ? '1' : '0')
          root.setAttribute('data-dsh-wp', wpActive ? '1' : '0')
          root.setAttribute('data-dsh-effort', effortThemeOn ? '1' : '0')
          applyNativeSkin(themeId, dark, nativeSkinOn, glassOn, prefs)
          toggleBtn.style.borderColor = `rgba(${rgb}, 0.36)`
          toggleBtn.style.background = `rgba(${rgb}, 0.12)`
          toggleBtn.style.color = accent
          if (effortAny) {
            scanEffort()
            syncEffortSlider(prefs)
            if (!effortTimer) {
              effortTimer = setInterval(() => {
                if (document.hidden) return
                scanEffort()
                syncEffortSlider(getPrefs())
              }, 1000)
            }
          } else {
            if (effortTimer) { clearInterval(effortTimer); effortTimer = 0 }
            unmarkEffort()
            syncEffortSlider({ ...prefs, enabled: false })
          }
        }
        if (!splashDecided) {
          splashDecided = true
          if (on && prefs.splash !== false) showSplash(themeId)
        }
      }
      function disposeTheming() {
        if (effortTimer) { clearInterval(effortTimer); effortTimer = 0 }
        clearTimeout(effortClickScanTimer)
        window.removeEventListener('click', onWindowClickScanEffort, true)
        unmarkEffort()
        if (effortSlider) { effortSlider.destroy(); effortSlider = null }
        if (effortSliderContainer) effortSliderContainer.removeAttribute('data-dsh-effort-source')
        effortSliderContainer = null
        if (typeof disposeNativeTokens === 'function') {
          try { disposeNativeTokens() } catch {}
          disposeNativeTokens = null
        }
        themingStyle.remove()
        nativeSkinStyle.remove()
        effortStyle.remove()
        clearSplash()
        startupFx.active = false
        startupFx.particles = []
        triggerActiveSplash = null
        const root = document.documentElement
        root.style.removeProperty('--dsh-accent')
        root.style.removeProperty('--dsh-accent-soft')
        root.style.removeProperty('--dsh-accent-border')
        root.style.removeProperty('--dsh-accent-glow')
        root.style.removeProperty('--dsh-quick-bg')
        root.removeAttribute('data-dsh-season')
        root.removeAttribute('data-dsh-tint')
        root.removeAttribute('data-dsh-skin')
        root.removeAttribute('data-dsh-wp')
        root.removeAttribute('data-dsh-effort')
        root.removeAttribute('data-dsh-effort-slider')
      }

      let lastDateCheck = 0
      let cachedDark = false
      let lastDarkCheck = -1e9
      const reduceMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
      let cachedAutoTheme = resolveAutoTheme()

      // 自适应画质：连续掉帧时按比例降低同屏粒子数，恢复流畅后缓慢回升
      let perfQuality = 1
      let perfAccum = 0
      let perfFrames = 0

      function tick(now) {
        if (disposed) return
        rafId = requestAnimationFrame(tick)
        // 单帧异常不应让整个特效永久停摆：捕获并只提示一次，下一帧继续
        try {
          frame(now)
        } catch (err) {
          frameErrors++
          if (frameErrors === 1) console.warn('[seasonal-themes] 渲染帧异常（已忽略，特效继续）：', err)
          if (frameErrors > 240) { disposed = true; cancelAnimationFrame(rafId) }
        }
      }

      let frameErrors = 0

      function frame(now) {
        diag.frames++
        diag.now = now
        lastFrameNow = now
        if (getPrefs().lowPower && now - lastTime < 32) return // 低功耗：限制到约 30 FPS
        const rawDt = now - lastTime
        const dt = Math.min(0.05, Math.max(0.001, rawDt / 1000))
        lastTime = now
        // 页面隐藏时暂停渲染，节省 CPU/电量
        if (document.hidden) return

        if (now - lastDateCheck > 60000) {
          lastDateCheck = now
          cachedAutoTheme = resolveAutoTheme()
        }

        const prefs = getPrefs()
        const baseOp = Math.max(0.2, Math.min(1, Number(prefs.opacity) || 1))
        if (themeFade < 1) themeFade = Math.min(1, themeFade + dt * 2.4)
        const opStr = String(Number((baseOp * (0.25 + 0.75 * themeFade)).toFixed(3)))
        if (snowCanvas.style.opacity !== opStr) snowCanvas.style.opacity = opStr
        const themeId = prefs.theme === 'auto' || !THEME_MAP[prefs.theme] ? cachedAutoTheme : prefs.theme
        if (now - lastDarkCheck > 600) {
          lastDarkCheck = now
          cachedDark = isDarkMode()
        }
        const dark = cachedDark
        syncVisibility(prefs, themeId)
        applyTheming(prefs, themeId, dark)
        if (!prefs.enabled) return

        if (prefs.adaptive !== false) {
          perfAccum += rawDt
          perfFrames++
          if (perfFrames >= 90) {
            const avg = perfAccum / perfFrames
            perfAccum = 0
            perfFrames = 0
            if (avg > 26) perfQuality = Math.max(0.45, perfQuality - 0.12)
            else if (avg < 18) perfQuality = Math.min(1, perfQuality + 0.06)
          }
        } else if (perfQuality !== 1) {
          perfQuality = 1
        }

        // ── 突发：定时（或手动）来一波雪崩 / 风暴 ─────────────────
        const surgeOn = prefs.surge !== false
        if (!surgeOn && surge.kind) {
          surge.kind = ''
          surge.motes = []
        }
        if (surgeOn) {
          if (!surge.nextAt) surge.nextAt = now + 24000 + Math.random() * 30000
          if (now >= surge.nextAt && !surge.kind) {
            beginSurge(surge, themeId, viewW, viewH, now)
            surge.nextAt = now + surge.dur + 22000 + Math.random() * 26000
          }
          // 切主题时立刻收尾，避免雪崩残留在樱花主题上
          if (surge.kind && (SURGE[themeId] || SURGE.winter).kind !== surge.kind) {
            surge.kind = ''
            surge.motes = []
          }
        }
        const surgeI = surgeOn ? surgeIntensity(surge, now) : 0
        const surgeCfg = surgeI > 0 ? (SURGE[themeId] || SURGE.winter) : null
        const gustDir = surgeCfg ? surgeCfg.dir : 1
        diag.surge = Math.round(surgeI * 100)
        diag.surgeKind = surge.kind || ''
        diag.surgeForced = forcedSurge
        driftCap = surgeI > 0.15 ? 13 : 7.5

        const baseTarget = Math.max(10, Math.min(140, Math.round(prefs.density || 58)))
        const surgeTarget = surgeI > 0 ? Math.round(baseTarget * (1 + 0.75 * surgeI)) : baseTarget
        syncParticles(Math.max(10, Math.round(surgeTarget * perfQuality)), themeId)
        const reduced = reduceMotionMQ && reduceMotionMQ.matches ? 0.35 : 1 // 尊重系统「减少动态效果」
        const speedMul = Math.max(0.3, Math.min(2.5, Number(prefs.speed) || 1.0)) * reduced * (1 + 1.7 * surgeI)
        const tSec = now / 1000

        if (now - lastBoxScan > 120) {
          lastBoxScan = now
          const box = findComposerBox()
          diag.scans++
          diag.last = box ? `${Math.round(box.getBoundingClientRect().width)}x${Math.round(box.getBoundingClientRect().height)}` : 'null'
          if (box) diag.found++
          const rect = box ? box.getBoundingClientRect() : null
          const visible = box && rect && isComposerVisible(box, rect)
          if (cachedBoxEl && cachedBoxEl !== box) {
            cachedBoxEl.classList?.remove('dsh-season-composer')
            cachedBoxEl = null
          }
          if (visible && (prefs.frost || prefs.drift || prefs.quickActions !== false)) {
            if (cachedBoxEl !== box) {
              cachedBoxEl = box
              box.classList?.add('dsh-season-composer')
            }
            const st = getComputedStyle(box)
            const radii = parseCornerRadii(st, rect.width, rect.height)
            cachedBoxRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height, radius: radii }
            const padTop = 14
            if (prefs.frost) {
              frostCanvas.style.left = `${rect.left}px`
              frostCanvas.style.top = `${rect.top - padTop}px`
              frostCanvas.style.display = 'block'
              const key = `${Math.ceil(rect.width * dpr)}x${Math.ceil(rect.height * dpr)}:${radii.map(n => Math.round(n)).join(',')}:${dark}:${themeId}`
              if (key !== cachedFrostKey) {
                cachedFrostKey = key
                renderCornerOverlay(frostCanvas, rect.width, rect.height, radii, dark, themeId)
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
            if (prefs.quickActions !== false) {
              const rightRoom = viewW - (rect.left + rect.width)
              if (rightRoom >= 86) {
                quickActionsEl.removeAttribute('data-dock')
                quickActionsEl.style.left = `${Math.round(rect.left + rect.width + 10)}px`
                quickActionsEl.style.top = `${Math.round(rect.top + Math.max(0, (rect.height - 62) / 2))}px`
              } else {
                quickActionsEl.setAttribute('data-dock', 'top')
                quickActionsEl.style.left = `${Math.max(8, Math.round(rect.left + rect.width - 142))}px`
                quickActionsEl.style.top = `${Math.max(8, Math.round(rect.top - 34))}px`
              }
              quickActionsEl.style.display = 'flex'
            } else {
              quickActionsEl.style.display = 'none'
            }
          } else {
            if (cachedBoxEl) {
              cachedBoxEl.classList?.remove('dsh-season-composer')
              cachedBoxEl = null
            }
            cachedBoxRect = null
            frostCanvas.style.display = 'none'
            driftCanvas.style.display = 'none'
            quickActionsEl.style.display = 'none'
          }
          syncGhostHint(prefs, box, visible, now, dark)
        }

        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        snowCtx.clearRect(0, 0, viewW, viewH)

        // 雪崩 / 骤雨时轻微镜头震动
        if (surgeCfg && surgeCfg.shake > 0 && surgeI > 0.05) {
          const amp = surgeCfg.shake * surgeI * (dark ? 3.2 : 2.2)
          snowCtx.translate(
            Math.sin(tSec * 41.3) * amp + Math.sin(tSec * 67.7) * amp * 0.4,
            Math.cos(tSec * 53.1) * amp * 0.55,
          )
        }

        const windMul = prefs.wind == null ? 1 : Number(prefs.wind)
        const breeze = Math.sin(tSec * 0.35) * 10 * windMul
        const surgeGust = surgeCfg ? gustDir * (180 + 420 * surgeI) * windMul : 0
        const canAccumulate = themeId === 'winter' || themeId === 'christmas' || themeId === 'sakura' || themeId === 'autumn'

        // 背景氛围：先铺底色光雾，再叠加主题化的动态背景层
        if (prefs.ambient !== false) {
          const aKey = `${Math.round(viewW)}x${Math.round(viewH)}:${themeId}`
          if (!ambient || ambient.key !== aKey) ambient = createAmbientState(viewW, viewH, themeId)
          const bKey = `${aKey}:${dark}`
          if (ambient.dark !== dark) {
            ambient.dark = dark
            ambient.base = null
          }
          drawAmbient(snowCtx, prefs, viewW, viewH, dark, themeId, tSec, now, speedMul, ambient)
        }

        // 极光光幕：先画背景层，再叠加粒子，形成空间纵深
        if (themeId === 'aurora') drawAuroraCurtain(snowCtx, viewW, viewH, dark, tSec)
        if (themeId === 'qixi') drawMilkyWay(snowCtx, viewW, viewH, dark, tSec)
        if (themeId === 'lunar') {
          // 新春：底部升起一层暖红金光，像灯笼与烟花映在空气里
          const warm = snowCtx.createLinearGradient(0, viewH, 0, viewH * 0.35)
          warm.addColorStop(0, `rgba(248, 113, 60, ${dark ? 0.13 : 0.09})`)
          warm.addColorStop(0.45, `rgba(251, 191, 36, ${dark ? 0.05 : 0.035})`)
          warm.addColorStop(1, 'rgba(251, 191, 36, 0)')
          snowCtx.fillStyle = warm
          snowCtx.fillRect(0, viewH * 0.35, viewW, viewH * 0.65)
        }

        // 星空层（按尺寸与主题缓存，仅做一次 drawImage）
        if (STARFIELD_DENSITY[themeId]) {
          const sfKey = `${Math.round(viewW)}x${Math.round(viewH)}:${dark}:${themeId}`
          if (!starField || starField.key !== sfKey) starField = { key: sfKey, canvas: buildStarField(viewW, viewH, dark, themeId) }
          snowCtx.save()
          snowCtx.globalAlpha = 0.82 + 0.18 * Math.sin(tSec * 0.55)
          snowCtx.drawImage(starField.canvas, 0, 0, viewW, viewH)
          snowCtx.restore()
        }

        const palette = PARTICLE_PALETTES[themeId]
        const palList = palette ? (dark ? palette.dark : palette.light) : null

        for (let idx = 0; idx < particles.length; idx++) {
          const f = particles[idx]
          const prevY = f.y
          f.y += f.vy * speedMul * dt
          f.x += (f.vx + breeze * 0.35 + surgeGust + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp) * dt
          f.rot += f.vrot * dt * (1 + surgeI * 2.4)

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
            // 雪崩时积雪堆得更快、更高
            depositDrift(normX, (0.30 + 0.55 * surgeI) * Math.min(1.4, f.r / 2.2))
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

          // 指针柔光与微气流：靠近指针的粒子额外提亮，并随指针轻柔拨动
          let near = 0
          if (pointer.active && prefs.interact !== false) {
            const dxp = f.x - pointer.x
            const dyp = f.y - pointer.y
            const d2 = dxp * dxp + dyp * dyp
            if (d2 < 16900) {
              near = 1 - d2 / 16900
              if (d2 > 16 && themeId !== 'plumrain') {
                const invD = 1 / Math.sqrt(d2)
                const push = near * near * (14 + f.layer * 8) * dt
                f.x += (dxp * invD - dyp * invD * 0.28) * push
                f.y += (dyp * invD + dxp * invD * 0.28) * push
              }
            }
          }
          const aEff = near > 0 ? Math.min(1, a * (1 + near * 1.45)) : a

          // 突发时的运动拖影：让花瓣/叶子/爱心也像被风卷起来
          if (surgeI > 0.15 && palList && (themeId === 'sakura' || themeId === 'autumn' || themeId === 'valentine' || themeId === 'halloween')) {
            const tl = 10 + 30 * surgeI
            snowCtx.strokeStyle = `rgba(${palList[f.variant]}, ${aEff * 0.5 * surgeI})`
            snowCtx.lineWidth = Math.max(0.8, f.r * 0.42)
            snowCtx.lineCap = 'round'
            snowCtx.beginPath()
            snowCtx.moveTo(f.x, f.y)
            snowCtx.lineTo(f.x - gustDir * tl, f.y - tl * 0.36)
            snowCtx.stroke()
          }

          if (themeId === 'winter') {
            const snowRgb = dark ? '238, 246, 255' : '148, 180, 214'
            if (f.layer >= 1 && f.variant >= 2) {
              drawSnowflake(snowCtx, f.x, f.y, f.r * 1.35, f.rot, snowRgb, aEff * 0.92, f.variant % 2)
            } else {
              drawGlowingDot(snowCtx, f.x, f.y, f.r * 0.95, snowRgb, aEff * 0.85)
            }
          } else if (themeId === 'christmas') {
            const snowRgb = dark ? '242, 248, 255' : '152, 182, 214'
            if (f.variant <= 2) {
              if (f.layer >= 1 && f.variant === 2) {
                drawSnowflake(snowCtx, f.x, f.y, f.r * 1.3, f.rot, snowRgb, aEff * 0.88, 0)
              } else {
                drawGlowingDot(snowCtx, f.x, f.y, f.r * 0.92, snowRgb, aEff * 0.82)
              }
            } else {
              const warm = dark ? PARTICLE_PALETTES.christmasWarm.dark : PARTICLE_PALETTES.christmasWarm.light
              drawGlowingDot(snowCtx, f.x, f.y, f.r * 0.9, warm[f.variant - 3], aEff * 0.72)
            }
          } else if (themeId === 'halloween') {
            if (f.vy < 0 && f.r > 4.2) {
              drawTinyBat(snowCtx, f.x, f.y, f.r, tSec * 7 + f.phase, dark, aEff * 0.85)
            } else {
              drawGlowingDot(snowCtx, f.x, f.y, f.r * 0.9, palList[f.variant], aEff * 0.78)
            }
          } else if (themeId === 'sakura') {
            drawCachedShape(snowCtx, 'sakura', f.x, f.y, f.r, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(tSec * 1.2 + f.phase)), palList[f.variant], aEff * 0.88)
          } else if (themeId === 'summer') {
            const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 1.5 + f.phase * 2))
            drawGlowingDot(snowCtx, f.x, f.y, f.r * (0.85 + pulse * 0.35), palList[f.variant], (aEff + near * 0.3) * pulse * 0.85)
          } else if (themeId === 'autumn') {
            drawCachedShape(snowCtx, 'leaf', f.x, f.y, f.r, f.rot, 0.46 + 0.54 * Math.abs(Math.cos(tSec * 1.1 + f.phase)), palList[f.variant], aEff * 0.88)
          } else if (themeId === 'newyear') {
            if (f.variant % 2 === 0) {
              drawCachedShape(snowCtx, 'confetti', f.x, f.y, f.r, f.rot, 0.25 + 0.75 * Math.abs(Math.cos(tSec * 1.6 + f.phase)), palList[f.variant], aEff * 0.95)
            } else {
              const tw = 0.5 + 0.5 * Math.sin(tSec * 2.0 + f.phase * 2)
              drawCachedShape(snowCtx, 'sparkle', f.x, f.y, f.r * (0.8 + tw * 0.45), 0, 1, palList[f.variant], aEff * (0.55 + tw * 0.5))
            }
          } else if (themeId === 'valentine') {
            if (f.variant <= 2) {
              drawCachedShape(snowCtx, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(tSec * 1.0 + f.phase)), palList[f.variant], aEff * 0.82)
            } else {
              const pulse = 0.86 + 0.14 * Math.sin(tSec * 1.4 + f.phase * 2)
              drawCachedShape(snowCtx, 'heart', f.x, f.y, f.r * 0.82 * pulse, Math.sin(tSec * 0.9 + f.phase) * 0.35, 1, palList[f.variant], aEff * 0.78)
            }
          } else if (themeId === 'midautumn') {
            if (f.layer >= 1) {
              drawCachedShape(snowCtx, 'osmanthus', f.x, f.y, f.r * 1.1, f.rot, 1, palList[f.variant], aEff * 0.86)
            } else {
              const pulse = 0.55 + 0.45 * Math.sin(tSec * 1.2 + f.phase * 2)
              drawGlowingDot(snowCtx, f.x, f.y, f.r * 0.9, palList[f.variant], aEff * pulse * 0.75)
            }
          } else if (themeId === 'lunar') {
            const tw = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(tSec * 1.4 + f.phase * 2))
            drawGlowingDot(snowCtx, f.x, f.y, f.r * (0.9 + tw * 0.35), palList[f.variant], aEff * (0.7 + tw * 0.35))
          } else if (themeId === 'qixi') {
            const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 1.1 + f.phase * 2.6))
            if (f.layer === 2 && f.variant >= 3) {
              drawCachedShape(snowCtx, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, palList[f.variant], aEff * tw * 0.85)
            } else {
              drawGlowingDot(snowCtx, f.x, f.y, f.r * (0.8 + tw * 0.45), palList[f.variant], aEff * tw * 0.8)
            }
            if (f.layer === 2) drawSkyBridge(snowCtx, f.x, f.y + f.r * 3.2, f.r * 0.8, palList[0], aEff * 0.22)
          } else if (themeId === 'aurora') {
            const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(tSec * 0.9 + f.phase * 2.2))
            drawGlowingDot(snowCtx, f.x, f.y, f.r * (0.9 + tw * 0.5), palList[f.variant], (aEff * tw + near * 0.35) * 0.85)
          } else if (themeId === 'plumrain') {
            drawRainStreak(snowCtx, f.x, f.y, f.r, palList[f.variant], aEff * 0.9, 10 + f.layer * 6)
          }
        }

        // 突发特效：雪崩/骤雨的粒子墙，以及其它主题的主题色风暴
        if (surgeCfg && surgeI > 0.01) {
          const elapsed = (now - surge.startedAt) / 1000
          if (surgeCfg.kind === 'snow' || surgeCfg.kind === 'rain') {
            drawSurgeFront(snowCtx, surge, surgeCfg, surgeI, viewW, viewH, elapsed, dark)
            drawSurgeGust(snowCtx, surgeCfg, surgeI * 0.8, viewW, viewH, tSec, dark)
            // 起势瞬间的一记白闪，像雪墙拍下来
            if (elapsed < 0.22) {
              const flash = 1 - elapsed / 0.22
              snowCtx.save()
              snowCtx.globalCompositeOperation = 'lighter'
              snowCtx.fillStyle = `rgba(${surgeCfg.rgb}, ${flash * (dark ? 0.10 : 0.14)})`
              snowCtx.fillRect(0, 0, viewW, viewH)
              snowCtx.restore()
            }
          } else {
            drawSurgeGust(snowCtx, surgeCfg, surgeI, viewW, viewH, tSec, dark)
            if (surgeCfg.kind === 'ember' || surgeCfg.kind === 'spark') {
              // 上升气流：底部一层被抬起的暖光
              snowCtx.save()
              snowCtx.globalCompositeOperation = 'lighter'
              const col = snowCtx.createLinearGradient(0, viewH, 0, viewH * 0.55)
              col.addColorStop(0, `rgba(${surgeCfg.rgb}, ${0.16 * surgeI})`)
              col.addColorStop(1, `rgba(${surgeCfg.rgb}, 0)`)
              snowCtx.fillStyle = col
              snowCtx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45)
              snowCtx.restore()
            }
          }
        }

        // 流星：极光/七夕/跨年/中秋等主题按概率划过
        const meteorRate = METEOR_THEMES[themeId]
        if (meteorRate && now > nextMeteorAt) {
          nextMeteorAt = now + 2600 + Math.random() * (9000 / meteorRate)
          if (meteors.length < 4) meteors.push(makeMeteor(viewW, viewH, Math.random))
        }
        for (let mi = meteors.length - 1; mi >= 0; mi--) {
          const m = meteors[mi]
          m.x += m.vx * dt * speedMul
          m.y += m.vy * dt * speedMul
          m.life -= m.decay * dt * speedMul
          if (m.life <= 0 || m.x > viewW + 260 || m.y > viewH + 260) {
            meteors.splice(mi, 1)
            continue
          }
          const alpha = Math.sin(Math.min(1, m.life) * Math.PI) * 0.9
          if (alpha <= 0.02) continue
          const tx = m.x - m.vx * (m.len / 700)
          const ty = m.y - m.vy * (m.len / 700)
          const grad = snowCtx.createLinearGradient(m.x, m.y, tx, ty)
          const headRgb = themeId === 'aurora' ? '209, 250, 229' : themeId === 'qixi' ? '253, 230, 138' : '255, 246, 214'
          grad.addColorStop(0, `rgba(${headRgb}, ${alpha})`)
          grad.addColorStop(0.45, `rgba(${headRgb}, ${alpha * 0.32})`)
          grad.addColorStop(1, `rgba(${headRgb}, 0)`)
          snowCtx.save()
          snowCtx.strokeStyle = grad
          snowCtx.lineWidth = m.w
          snowCtx.lineCap = 'round'
          snowCtx.beginPath()
          snowCtx.moveTo(m.x, m.y)
          snowCtx.lineTo(tx, ty)
          snowCtx.stroke()
          snowCtx.restore()
          snowCtx.globalAlpha = alpha
          drawGlowingDot(snowCtx, m.x, m.y, 1.9, headRgb, alpha * 0.95)
          snowCtx.globalAlpha = 1
        }

        // 指针柔光与点击迸散
        if (prefs.interact !== false) {
          const accentRgb = (() => {
            const hex = ((THEME_MAP[themeId] || THEMES[1]).accent || '#60a5fa').replace('#', '')
            return `${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}`
          })()
          if (pointer.active) {
            pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 14)
            pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 14)
            const glowR = 62 + Math.sin(tSec * 2.2) * 6
            const g = snowCtx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, glowR)
            g.addColorStop(0, `rgba(${accentRgb}, ${dark ? 0.16 : 0.11})`)
            g.addColorStop(0.55, `rgba(${accentRgb}, ${dark ? 0.06 : 0.045})`)
            g.addColorStop(1, `rgba(${accentRgb}, 0)`)
            snowCtx.fillStyle = g
            snowCtx.beginPath()
            snowCtx.arc(pointer.x, pointer.y, glowR, 0, Math.PI * 2)
            snowCtx.fill()
          }
          for (let bi = bursts.length - 1; bi >= 0; bi--) {
            const b = bursts[bi]
            b.t += dt
            const p = b.t / b.life
            if (p >= 1) {
              bursts.splice(bi, 1)
              continue
            }
            const fade = (1 - p) * (1 - p)
            const ringR = 6 + p * 48
            snowCtx.save()
            snowCtx.strokeStyle = `rgba(${accentRgb}, ${fade * 0.58})`
            snowCtx.lineWidth = 1.6 * (1 - p) + 0.35
            snowCtx.beginPath()
            snowCtx.arc(b.x, b.y, ringR, 0, Math.PI * 2)
            snowCtx.stroke()
            if (p > 0.12) {
              const p2 = (p - 0.12) / 0.88
              snowCtx.strokeStyle = `rgba(${accentRgb}, ${(1 - p2) * (1 - p2) * 0.32})`
              snowCtx.lineWidth = 1.0 * (1 - p2) + 0.2
              snowCtx.beginPath()
              snowCtx.arc(b.x, b.y, 4 + p2 * 30, 0, Math.PI * 2)
              snowCtx.stroke()
            }
            snowCtx.restore()
            const burstShape = {
              sakura: 'sakura',
              autumn: 'leaf',
              valentine: 'heart',
              newyear: 'sparkle',
              qixi: 'sparkle',
              aurora: 'sparkle',
              midautumn: 'osmanthus',
            }[themeId]
            const spokes = themeId === 'plumrain' ? 0 : 8
            for (let k = 0; k < spokes; k++) {
              const ang = (k / spokes) * Math.PI * 2 + b.t * 0.9
              const d = 8 + p * 38
              const bx = b.x + Math.cos(ang) * d
              const by = b.y + Math.sin(ang) * d
              if (themeId === 'winter' || themeId === 'christmas') {
                drawSnowflake(snowCtx, bx, by, 2.6 * (1 - p * 0.45), ang + p * 2, accentRgb, fade * 0.9, k % 2)
              } else if (burstShape) {
                drawCachedShape(snowCtx, burstShape, bx, by, 3.0 * (1 - p * 0.4), ang + p * 1.6, 1, accentRgb, fade * 0.9)
              } else {
                drawGlowingDot(snowCtx, bx, by, 1.6 * (1 - p) + 0.65, accentRgb, fade * 0.88)
              }
            }
          }
        }

        // 启动揭幕粒子迸发与中心双光环（方案 A：无问候语）
        if (startupFx.active) {
          startupFx.t += dt
          const p = startupFx.t / startupFx.dur
          if (p >= 1) {
            startupFx.active = false
            startupFx.particles = []
          } else {
            const cx = viewW * 0.5
            const cy = viewH * 0.5
            const maxR = Math.hypot(viewW, viewH) * 0.48
            const fade = Math.pow(1 - p, 1.55)
            snowCtx.save()
            snowCtx.globalCompositeOperation = 'lighter'
            // 双层扩散光环
            const r1 = 24 + Math.pow(p, 0.72) * maxR
            snowCtx.strokeStyle = `rgba(${startupFx.rgb}, ${fade * (dark ? 0.52 : 0.36)})`
            snowCtx.lineWidth = 2.4 * (1 - p) + 0.5
            snowCtx.beginPath()
            snowCtx.arc(cx, cy, r1, 0, Math.PI * 2)
            snowCtx.stroke()
            if (p > 0.08) {
              const p2 = (p - 0.08) / 0.92
              const r2 = 16 + Math.pow(p2, 0.78) * maxR * 0.74
              const fade2 = Math.pow(1 - p2, 1.65)
              snowCtx.strokeStyle = `rgba(${startupFx.rgb}, ${fade2 * (dark ? 0.34 : 0.24)})`
              snowCtx.lineWidth = 1.4 * (1 - p2) + 0.3
              snowCtx.beginPath()
              snowCtx.arc(cx, cy, r2, 0, Math.PI * 2)
              snowCtx.stroke()
            }
            // 迸发粒子（按主题使用缓存形状/雪花/光点）
            const drag = Math.exp(-2.1 * dt)
            const suShape = {
              sakura: 'sakura',
              autumn: 'leaf',
              valentine: 'heart',
              newyear: 'sparkle',
              qixi: 'sparkle',
              aurora: 'sparkle',
              midautumn: 'osmanthus',
            }[startupFx.themeId]
            for (let si = 0; si < startupFx.particles.length; si++) {
              const sp = startupFx.particles[si]
              sp.vx *= drag
              sp.vy *= drag
              const curl = sp.swirl * 18 * dt
              sp.x += sp.vx * dt - sp.vy * 0.04 * curl
              sp.y += sp.vy * dt + sp.vx * 0.04 * curl
              sp.rot += sp.vrot * dt
              const a = sp.alpha * fade
              if (a <= 0.02) continue
              if (startupFx.themeId === 'winter' || startupFx.themeId === 'christmas') {
                drawSnowflake(snowCtx, sp.x, sp.y, sp.r * 1.15, sp.rot, sp.rgb, a, sp.variant % 2)
              } else if (suShape) {
                drawCachedShape(snowCtx, suShape, sp.x, sp.y, sp.r * 1.15, sp.rot, 1, sp.rgb, a)
              } else {
                drawGlowingDot(snowCtx, sp.x, sp.y, sp.r * 0.95, sp.rgb, a)
              }
            }
            snowCtx.restore()
          }
        }

        const animatedTop = themeId === 'christmas' || themeId === 'halloween' || themeId === 'lunar' || themeId === 'summer' || themeId === 'newyear' || themeId === 'valentine' || themeId === 'midautumn' || themeId === 'qixi' || themeId === 'aurora' || themeId === 'plumrain'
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
        window.removeEventListener('keydown', onGhostKeyDown, true)
        window.removeEventListener('input', onGhostInput, true)
        cancelGhostFetch()
        hideGhostHint()
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerleave', onPointerLeave)
        window.removeEventListener('pointerdown', onPointerDown)
        if (cachedBoxEl) {
          cachedBoxEl.classList?.remove('dsh-season-composer')
          cachedBoxEl = null
        }
        disposeTheming()
        toggleBtn.removeEventListener('mouseenter', onEnter)
        toggleBtn.removeEventListener('mouseleave', onLeave)
        toggleBtn.removeEventListener('click', onToggleClick)
        toggleBtn.removeEventListener('contextmenu', onContextMenu)
        if (triggerActiveSurge === triggerSurge) triggerActiveSurge = null
        snowCanvas.remove()
        frostCanvas.remove()
        driftCanvas.remove()
        quickActionsEl.remove()
        ghostEl.remove()
        toggleBtn.remove()
      }
    }

    let currentPrefs = loadPrefs()
    let triggerActiveSurge = null
    let triggerActiveSplash = null
    const listeners = new Set()
    function updatePrefs(next) {
      currentPrefs = { ...DEFAULT_PREFS, ...next }
      savePrefs(currentPrefs)
      for (const fn of listeners) fn(currentPrefs)
    }

    function SettingsPage() {
      const [prefs, setPrefs] = useState(currentPrefs)
      const [upd, setUpd] = useState(lastUpdate)
      const runCheck = async () => {
        setUpd({ state: 'checking' })
        const r = await checkUpdate(currentPrefs.updateUrl)
        lastUpdate = r
        setUpd(r)
        if (r.state !== 'error') updatePrefs({ ...currentPrefs, lastCheckAt: Date.now() })
      }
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
      const darkNow = isDarkMode()
      const selectRow = (key, title, desc, options) =>
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, title),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, desc),
          ),
          h('select', {
            value: prefs[key] || 'default',
            onChange: e => updatePrefs({ ...prefs, [key]: e.target.value }),
            style: {
              padding: '5px 8px', borderRadius: '8px', fontSize: '12.5px', cursor: 'pointer',
              border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))',
              background: 'transparent', color: 'inherit', maxWidth: '190px',
            },
          }, options.map(o => h('option', { key: o.id, value: o.id, style: { background: darkNow ? '#181c26' : '#ffffff', color: darkNow ? '#eef2f8' : '#18202c' } }, o.name))),
        )
      const slider = (key, title, desc, min, max, step, fmt) =>
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `${title}：${fmt(prefs[key])}`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, desc),
          ),
          h('input', {
            type: 'range', min, max, step, value: prefs[key],
            onChange: e => updatePrefs({ ...prefs, [key]: Number(e.target.value) }),
            style: { width: '140px' },
          }),
        )

      return h('div', { style: { padding: '20px', maxWidth: '660px' } },
        h('h2', { style: { fontSize: '18px', fontWeight: 600, marginBottom: '6px' } }, '✨ 季节与节日特效'),
        h('p', { style: { fontSize: '13px', opacity: 0.72, marginBottom: '16px' } },
          `DeepSeek Harness 独立季节与节日氛围主题插件（默认按季节/节日自动切换，当前自动匹配：${autoResolved.icon} ${autoResolved.name}；快捷键 Ctrl+Shift+S 开关）。`,
        ),
        THEME_GROUPS.map(group => {
          const items = THEMES.filter(t => t.group === group)
          if (!items.length) return null
          return h('div', { key: `g-${group}`, style: { marginBottom: '14px' } },
            h('div', { style: { fontSize: '12px', letterSpacing: '0.06em', opacity: 0.55, margin: '0 0 8px 2px' } }, group),
            h('div', {
              style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                gap: '10px',
              },
            },
              items.map(theme => {
                const active = prefs.theme === theme.id
                const isAuto = theme.id === 'auto'
                const shownName = isAuto ? `${autoResolved.icon} ${theme.name}` : `${theme.icon} ${theme.name}`
                const skinRef = THEME_SKINS[isAuto ? autoResolved.id : theme.id] || THEME_SKINS.winter
                const pal = darkNow ? skinRef.dark : skinRef.light
                const swatches = [pal.bgBase, pal.bgSurface, pal.bgElevated, pal.accent]
                return h('button', {
                  key: theme.id,
                  type: 'button',
                  title: theme.desc,
                  onClick: () => updatePrefs({ ...prefs, enabled: true, theme: theme.id }),
                  style: {
                    position: 'relative',
                    overflow: 'hidden',
                    textAlign: 'left',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    border: active ? `1.5px solid ${theme.accent}` : '1px solid var(--border-subtle, rgba(128,128,128,0.22))',
                    background: active
                      ? `linear-gradient(135deg, ${theme.accent}22, transparent 70%)`
                      : 'transparent',
                    color: 'inherit',
                    boxShadow: active ? `0 0 0 3px ${theme.accent}18, 0 6px 18px -10px ${theme.accent}` : 'none',
                    transition: 'border-color 140ms ease, background 140ms ease, box-shadow 140ms ease, transform 140ms ease',
                  },
                },
                  h('span', {
                    style: {
                      position: 'absolute', right: '-14px', top: '-14px', width: '52px', height: '52px',
                      borderRadius: '50%', background: theme.accent, opacity: active ? '0.26' : '0.12', filter: 'blur(9px)',
                      pointerEvents: 'none',
                    },
                  }),
                  h('div', { style: { fontWeight: 600, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' } },
                    h('span', { style: { width: '7px', height: '7px', borderRadius: '50%', background: theme.accent, boxShadow: `0 0 8px ${theme.accent}`, flex: '0 0 auto' } }),
                    h('span', null, shownName),
                    active ? h('span', { style: { marginLeft: 'auto', fontSize: '11px', opacity: 0.85, color: theme.accent } }, '使用中') : null,
                  ),
                  h('div', {
                    style: {
                      display: 'flex', height: '7px', borderRadius: '999px', overflow: 'hidden',
                      marginTop: '7px', border: '1px solid rgba(128,128,128,0.22)',
                    },
                  }, swatches.map((c, si) => h('span', { key: si, style: { flex: si === 3 ? '0.65' : '1', background: c } }))),
                  h('div', { style: { fontSize: '11.5px', opacity: 0.68, marginTop: '5px', lineHeight: 1.45 } },
                    isAuto ? `当前：${autoResolved.name}（${autoResolved.icon}）` : theme.desc,
                  ),
                )
              }),
            ),
          )
        }),
        toggle('enabled', '开启特效', '全窗口 60 FPS 动态粒子特效'),
        toggle('nativeSkin', '原生全界面换肤', '接入 DSH 官方 --dsw-alias-* 语义 Token，让背景、侧边栏、卡片、输入框、强调色与滚动条真正随季节主题整体换肤（支持深浅色）'),
        toggle('glass', '毛玻璃通透质感', '输入框与悬浮层叠加轻柔毛玻璃模糊，让主题背景光雾自然透出'),
        slider('glassBlur', '毛玻璃模糊度', '调节输入框与浮层的毛玻璃模糊半径（0 为关闭模糊）', 0, 24, 1, v => `${Math.round(Number(v))}px`),
        slider('surfaceOpacity', '面板不透明度', '调节侧边栏、卡片与输入框的半透明通透度', 0.55, 1.0, 0.03, v => `${Math.round(Number(v) * 100)}%`),
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `自定义强调色：${prefs.customAccent || '跟随主题'}`),
            h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '2px' } }, '覆盖当前主题的品牌主色、按钮高亮、引用条与链接色'),
          ),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            h('input', {
              type: 'color',
              value: /^#[0-9a-f]{6}$/i.test(prefs.customAccent || '') ? prefs.customAccent : ((THEME_MAP[resolveEffectiveTheme(prefs.theme)] || THEMES[1]).accent),
              onChange: e => updatePrefs({ ...prefs, customAccent: e.target.value }),
              style: { width: '32px', height: '26px', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 },
            }),
            prefs.customAccent ? h('button', {
              type: 'button',
              onClick: () => updatePrefs({ ...prefs, customAccent: '' }),
              style: { padding: '4px 9px', borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '11.5px' },
            }, '跟随主题') : null,
          ),
        ),
        selectRow('uiFont', '界面正文字体', '切换对话与界面正文字体栈', UI_FONT_PRESETS),
        selectRow('codeFont', '代码等宽字体', '切换代码块与行内代码的等宽字体栈', CODE_FONT_PRESETS),
        slider('fontSize', '基础阅读字号', '微调正文字号（0 为跟随客户端默认）', 0, 18, 1, v => (Number(v) >= 12 ? `${Math.round(Number(v))}px` : '默认')),
        h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
          h('div', { style: { fontWeight: 500, fontSize: '14px' } }, '自定义背景壁纸'),
          h('div', { style: { fontSize: '12px', opacity: 0.7 } }, '粘贴 https 图片链接或选择本地图片（自动压缩保存），铺在毛玻璃界面与季节粒子之下。'),
          h('input', {
            type: 'text',
            value: /^data:/i.test(prefs.wallpaperUrl || '') ? '' : (prefs.wallpaperUrl || ''),
            placeholder: /^data:/i.test(prefs.wallpaperUrl || '') ? '已使用本地图片壁纸（可粘贴 https:// 链接覆盖或点击清除）' : 'https://example.com/wallpaper.jpg',
            onChange: e => updatePrefs({ ...prefs, wallpaperUrl: e.target.value.trim() }),
            style: { width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px', boxSizing: 'border-box' },
          }),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            h('label', {
              style: {
                padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12.5px',
                border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))',
                background: 'var(--dsh-accent-soft, rgba(128,168,224,0.12))',
              },
            },
              '🖼️ 选择本地图片',
              h('input', {
                type: 'file',
                accept: 'image/*',
                style: { display: 'none' },
                onChange: async e => {
                  const file = e.target && e.target.files && e.target.files[0]
                  if (!file) return
                  try {
                    const dataUrl = await compressWallpaperFile(file)
                    updatePrefs({ ...prefs, wallpaperUrl: dataUrl })
                  } catch (err) {
                    console.warn('[seasonal-themes] 加载本地壁纸失败：', err)
                  }
                },
              }),
            ),
            prefs.wallpaperUrl ? h('button', {
              type: 'button',
              onClick: () => updatePrefs({ ...prefs, wallpaperUrl: '' }),
              style: { padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px' },
            }, '清除壁纸') : null,
          ),
        ),
        slider('wallpaperDim', '壁纸暗化遮罩', '调节壁纸上的柔暗/柔白遮罩浓度，保证对话文字清晰可读', 0, 0.85, 0.05, v => `${Math.round(Number(v) * 100)}%`),
        slider('wallpaperBlur', '壁纸模糊度', '给自定义壁纸增加轻微景深虚化（0 为原图清晰）', 0, 20, 1, v => `${Math.round(Number(v))}px`),
        toggle('quickActions', '快捷推进按钮（开始 / 继续）', '在输入框旁边显示「开始」「继续」按钮，点击一键填入并发送，推进任务无需反复打字'),
        toggle('ghostSuggest', '任务结束后幽灵提示词（OMP 风格）', '每轮回答结束后在空输入框内显示半透明辅助提示词：按 Tab 完整填入、按 Enter 直接发送、按 → 切换建议、按 Esc 隐藏'),
        toggle('ghostAi', 'AI 上下文智能生成提示词', '调用 DSH 当前/轻量模型结合最近几轮真实对话动态生成提示词（消耗极少量 Token，离线或失败时自动回退本地建议）'),
        h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '6px' } },
          h('div', { style: { fontWeight: 500, fontSize: '14px' } }, '幽灵提示词指定模型（可选）'),
          h('div', { style: { fontSize: '12px', opacity: 0.7 } }, '留空则自动使用 DSH 默认或最快的可用模型；也可填写 provider/model（例如 openai-codex/gpt-5.4-mini）。'),
          h('input', {
            type: 'text',
            value: prefs.ghostModel || '',
            placeholder: '留空自动选择（推荐）',
            onChange: e => updatePrefs({ ...prefs, ghostModel: e.target.value.trim() }),
            style: { width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px', boxSizing: 'border-box' },
          }),
        ),
        toggle('frost', '输入框四角装饰', '冰晶霜花 / 圣诞松枝 / 万圣蛛网 / 樱花枝 / 宫灯 / 鹊桥 / 极光 / 雨丝'),
        toggle('drift', '输入框顶边装饰与堆积', '顶部积雪、圣诞彩灯、幽光、流金边线或挂雨滴'),
        toggle('interact', '鼠标交互', '柔和跟随光晕 + 点击迸散光环（不拦截任何点击）'),
        toggle('ambient', '背景氛围', '主题光雾与暗角、漂浮光斑、月光云雾、斜射光束、烟花与远雷'),
        toggle('scenic', '主题意境剪影画卷', '为 13 套主题叠加专属远景剪影（雪岭松林、樱枝远山、飞檐宫灯、江南黛瓦、极夜雪峰、城市天际线等，离屏缓存零损耗）'),
        toggle('surge', '突发特效（雪崩等）', '每隔 20~50 秒来一波：雪崩/花瓣暴风/骤雨/荧火升腾… Ctrl+Shift+A 手动触发'),
        toggle('tint', '界面主题着色', '选区、光标、滚动条、滑块与焦点框跟随节日主题色'),
        toggle('effortTheme', '推理强度控件主题化', '为「推理/思考强度」选择器加上主题色光晕与高亮（启发式识别）'),
        toggle('effortSlider', '推理等级滑杆', '把「推理/思考强度」的分段按钮换成可拖动滑杆：拖动或 ← → 微调，等级切换有粒子与光晕'),
        toggle('effortParticles', '滑杆切换特效', '切换等级时迸散粒子并让滑块光环脉冲（关闭则只保留渐变与微光）'),
        toggle('effortHideOriginal', '隐藏原始分段按钮', '滑杆接管后隐藏原来的「低/中/高」按钮组'),
        toggle('splash', '启动揭幕特效', '启动时播放极光幕布揭幕与主题粒子迸发动画（无问候语，点击可跳过）'),
        toggle('lowPower', '低功耗模式', '将动画帧率限制到约 30 FPS，笔记本省电'),
        toggle('adaptive', '自适应画质', '连续掉帧时自动减少同屏粒子，恢复流畅后缓慢回升'),
        slider('opacity', '特效透明度', '调节全屏粒子的整体透明度', 0.2, 1, 0.05, v => `${Math.round(Number(v) * 100)}%`),
        slider('wind', '风力', '调节横向飘移强度（0 为无风）', 0, 2, 0.1, v => `${Number(v).toFixed(1)}x`),
        h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
          h('div', { style: { fontWeight: 500, fontSize: '14px' } }, `在线更新（当前 v${PLUGIN_VERSION}）`),
          h('div', { style: { fontSize: '12px', opacity: 0.7 } }, '填写更新清单（JSON）的 https 地址。仅检查版本并提示，不会自动下载或运行任何远程代码。'),
          h('input', {
            type: 'text',
            value: prefs.updateUrl || '',
            placeholder: 'https://raw.githubusercontent.com/r0si/dshharness-plugin/main/deepseek-harness/update.json',
            onChange: e => updatePrefs({ ...prefs, updateUrl: e.target.value.trim() }),
            style: { width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px', boxSizing: 'border-box' },
          }),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } },
            h('button', {
              type: 'button',
              disabled: upd.state === 'checking',
              onClick: runCheck,
              style: { padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px' },
            }, upd.state === 'checking' ? '检查中…' : '检查更新'),
            h('label', { style: { fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' } },
              h('input', { type: 'checkbox', checked: !!prefs.autoCheck, onChange: e => updatePrefs({ ...prefs, autoCheck: e.target.checked }) }),
              '每天启动时自动检查',
            ),
          ),
          upd.state === 'latest' ? h('div', { style: { fontSize: '12.5px', color: '#4ade80' } }, `✅ 已是最新版本（v${upd.version}）`) : null,
          upd.state === 'error' ? h('div', { style: { fontSize: '12.5px', color: '#f87171' } }, `⚠️ 检查失败：${upd.message}`) : null,
          upd.state === 'available' ? h('div', { style: { fontSize: '12.5px', lineHeight: 1.5 } },
            h('div', { style: { color: '#fbbf24', fontWeight: 600 } }, `🆕 发现新版本 v${upd.version}`),
            upd.notes ? h('div', { style: { opacity: 0.8, whiteSpace: 'pre-wrap' } }, upd.notes) : null,
            upd.page ? h('a', { href: upd.page, target: '_blank', rel: 'noopener noreferrer', style: { color: '#60a5fa' } }, '打开下载页面，按安装脚本覆盖安装') : null,
          ) : null,
        ),
        h('div', { style: { margin: '4px 0 12px', display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            onClick: () => updatePrefs({ ...DEFAULT_PREFS }),
            style: { padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12.5px' },
          }, '恢复默认设置'),
          h('button', {
            type: 'button',
            onClick: () => {
              if (!prefs.enabled) updatePrefs({ ...prefs, enabled: true })
              if (typeof triggerActiveSurge === 'function') triggerActiveSurge()
            },
            style: { padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))', background: 'var(--dsh-accent-soft, rgba(128,168,224,0.12))', color: 'inherit', fontSize: '12.5px' },
          }, '⚡ 立即触发一波突发特效'),
          h('button', {
            type: 'button',
            onClick: () => {
              if (!prefs.enabled) updatePrefs({ ...prefs, enabled: true })
              if (typeof triggerActiveSplash === 'function') triggerActiveSplash()
            },
            style: { padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))', background: 'transparent', color: 'inherit', fontSize: '12.5px' },
          }, '✨ 预览启动特效'),
        ),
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

    // ── 推理等级「座位」：走官方 slot + modelDirectories 服务 ──────────────
    // DOM 启发式在真实 DSH 里经常找不到控件（模型选择是个弹出菜单），
    // 这里直接用 model selection 服务读档位、写档位，并渲染到输入栏右侧插槽。
    let engineSliderFactory = null
    let engineSliderFactoryReady = false
    const effortSeatState = { mounted: 0, lastError: '', lastWrite: '' }

    function findModelEntry(snap, cur) {
      if (!snap || !cur) return null
      const groups = Array.isArray(snap.groups) ? snap.groups : []
      for (const g of groups) {
        if (!g || g.id !== cur.provider) continue
        const models = Array.isArray(g.models) ? g.models : []
        for (const m of models) if (m && m.id === cur.model) return m
      }
      return null
    }

    function readSeatEfforts(snap) {
      const cur = snap && snap.current ? snap.current : null
      const model = findModelEntry(snap, cur)
      const reasoning = model && model.reasoning ? model.reasoning : null
      const efforts = reasoning && Array.isArray(reasoning.efforts) ? reasoning.efforts.filter(Boolean) : []
      const activeId = (cur && cur.reasoningEffort) || (reasoning && reasoning.defaultEffort) || ''
      let index = efforts.findIndex(e => e && e.id === activeId)
      if (index < 0) index = 0
      return { cur, efforts, index, activeId }
    }

    function EffortSeat(props) {
      const store = props && props.store
      const hostRef = useRef(null)
      const ctlRef = useRef(null)
      const snapRef = useRef(null)
      const [version, setVersion] = useState(0)

      useEffect(() => {
        if (!store || typeof store.subscribe !== 'function') return undefined
        try { if (typeof props.load === 'function') props.load() } catch {}
        const bump = () => setVersion(v => v + 1)
        let unsub = null
        try { unsub = store.subscribe(bump) } catch {}
        bump()
        return () => { if (typeof unsub === 'function') { try { unsub() } catch {} } }
      }, [store])

      let snap = null
      try { snap = store ? store.getSnapshot() : null } catch { snap = null }
      snapRef.current = snap
      const seat = readSeatEfforts(snap)
      const efforts = seat.efforts
      const levelsKey = efforts.map(e => (e && (e.id || e.name)) || '').join('|')
      const provider = seat.cur ? seat.cur.provider : ''
      const modelId = seat.cur ? seat.cur.model : ''

      useEffect(() => {
        const host = hostRef.current
        if (!host || !engineSliderFactory || efforts.length < 2) return undefined
        const levels = efforts
        const adapter = {
          kind: 'service',
          el: host,
          count: levels.length,
          getIndex() {
            const s = snapRef.current
            const cur = s && s.current ? s.current : null
            const m = findModelEntry(s, cur)
            const r = m && m.reasoning ? m.reasoning : null
            const list = r && Array.isArray(r.efforts) ? r.efforts : []
            const id = (cur && cur.reasoningEffort) || (r && r.defaultEffort) || ''
            const i = list.findIndex(x => x && x.id === id)
            return i < 0 ? 0 : i
          },
          labelOf(i) {
            const l = levels[i]
            if (!l) return ''
            return String(l.name || l.id || '')
          },
          setIndex(i) {
            const level = levels[i]
            const s = snapRef.current
            const cur = s && s.current ? s.current : null
            if (!level || !cur || typeof props.select !== 'function') return
            const selection = { provider: cur.provider, model: cur.model, reasoningEffort: level.id }
            effortSeatState.lastWrite = `${cur.provider}/${cur.model}:${level.id}`
            try {
              const res = props.select(selection)
              if (res && typeof res.catch === 'function') {
                res.catch(err => { effortSeatState.lastError = String((err && err.message) || err) })
              }
            } catch (err) {
              effortSeatState.lastError = String((err && err.message) || err)
            }
          },
        }
        let ctl = null
        try { ctl = engineSliderFactory(adapter) } catch (err) { effortSeatState.lastError = String((err && err.message) || err) }
        if (!ctl) return undefined
        ctlRef.current = ctl
        host.appendChild(ctl.el)
        effortSeatState.mounted++
        return () => {
          effortSeatState.mounted = Math.max(0, effortSeatState.mounted - 1)
          ctlRef.current = null
          try { ctl.destroy() } catch {}
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [levelsKey, provider, modelId])

      useEffect(() => {
        if (ctlRef.current) { try { ctlRef.current.update() } catch {} }
      }, [version, seat.index])

      if (!seat.cur || efforts.length < 2) return null
      return h('div', { className: 'dsh-effort-seat', ref: hostRef })
    }

    function apply(ctx) {
      ctx.effect(() => {
        let disposed = false
        let toastEl = null
        let toastTimer = 0
        let bootTimer = 0
        let pollTimer = 0

        const removeToast = () => {
          clearTimeout(toastTimer)
          if (toastEl) {
            toastEl.remove()
            toastEl = null
          }
        }

        const showUpdateToast = info => {
          if (disposed || !document.body) return
          removeToast()
          const dark = isDarkMode()
          const themeMeta = THEME_MAP[resolveEffectiveTheme(currentPrefs.theme)] || THEMES[1]
          const accent = themeMeta.accent || '#60a5fa'
          const el = document.createElement('div')
          el.className = 'dsh-update-toast'
          Object.assign(el.style, {
            position: 'fixed', top: '16px', right: '18px', zIndex: '2147483645',
            maxWidth: '340px', padding: '11px 14px', borderRadius: '12px',
            color: dark ? 'rgba(244, 247, 252, 0.94)' : 'rgba(24, 32, 46, 0.92)',
            background: dark ? 'rgba(18, 22, 32, 0.90)' : 'rgba(255, 255, 255, 0.94)',
            border: `1px solid ${accent}66`,
            boxShadow: dark ? `0 12px 30px rgba(0, 0, 0, 0.42), 0 0 18px -6px ${accent}` : `0 10px 26px rgba(15, 23, 42, 0.14)`,
            backdropFilter: 'blur(12px)',
            fontFamily: 'system-ui, -apple-system, "Microsoft YaHei", sans-serif',
            fontSize: '12.5px', lineHeight: '1.5',
            opacity: '0', transform: 'translateY(-8px)',
            transition: 'opacity 260ms ease, transform 260ms ease',
          })

          const head = document.createElement('div')
          Object.assign(head.style, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', fontWeight: '600' })
          const title = document.createElement('span')
          title.textContent = `🆕 季节特效发现新版本 v${info.version}`
          title.style.color = accent
          const closeBtn = document.createElement('button')
          closeBtn.type = 'button'
          closeBtn.textContent = '×'
          Object.assign(closeBtn.style, {
            border: 'none', background: 'transparent', color: 'inherit', opacity: '0.65',
            cursor: 'pointer', fontSize: '16px', lineHeight: '1', padding: '0 2px',
          })
          closeBtn.addEventListener('click', removeToast)
          head.append(title, closeBtn)
          el.appendChild(head)

          if (info.notes) {
            const note = document.createElement('div')
            note.textContent = info.notes.length > 90 ? info.notes.slice(0, 90) + '…' : info.notes
            Object.assign(note.style, { marginTop: '4px', opacity: '0.78', fontSize: '11.5px' })
            el.appendChild(note)
          }

          const actions = document.createElement('div')
          Object.assign(actions.style, { marginTop: '7px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11.5px' })
          if (info.page) {
            const link = document.createElement('a')
            link.href = info.page
            link.target = '_blank'
            link.rel = 'noopener noreferrer'
            link.textContent = '前往 GitHub 查看更新 →'
            Object.assign(link.style, { color: accent, textDecoration: 'none', fontWeight: '500' })
            actions.appendChild(link)
          }
          const hint = document.createElement('span')
          hint.textContent = '可在「设置 → 季节特效」关闭自动检查'
          hint.style.opacity = '0.55'
          actions.appendChild(hint)
          el.appendChild(actions)

          document.body.appendChild(el)
          toastEl = el
          requestAnimationFrame(() => {
            if (toastEl !== el) return
            el.style.opacity = '1'
            el.style.transform = 'translateY(0)'
          })
          toastTimer = setTimeout(removeToast, 12000)
        }

        const runAutoCheck = () => {
          if (disposed) return
          const p = currentPrefs
          if (!p.autoCheck || !p.updateUrl) return
          if (Date.now() - (p.lastCheckAt || 0) <= DAY_MS) return
          checkUpdate(p.updateUrl).then(r => {
            if (disposed) return
            lastUpdate = r
            if (r.state !== 'error') updatePrefs({ ...currentPrefs, lastCheckAt: Date.now() })
            if (r.state === 'available') {
              console.info(`[seasonal-themes] 发现新版本 v${r.version}，请到「设置 → 季节特效」查看`)
              showUpdateToast(r)
            }
          })
        }

        bootTimer = setTimeout(runAutoCheck, 2500)
        pollTimer = setInterval(runAutoCheck, 6 * 3600 * 1000)

        return () => {
          disposed = true
          clearTimeout(bootTimer)
          clearInterval(pollTimer)
          removeToast()
        }
      }, 'seasonal-themes: auto update check')

      ctx.effect(() => {
        if (!document.body) return () => {}
        return startEngine(() => currentPrefs, updatePrefs, ctx)
      }, 'seasonal-themes: seasonal canvas overlay')

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'seasonal-themes',
        order: 85,
        label: () => '✨ 季节特效',
      }, () => h(SettingsPage)))

      // 官方主题服务：拿到后把季节色接进 --dsw-alias-* token
      ctx.effect(() => {
        let inner = null
        try {
          if (typeof ctx.inject === 'function') {
            inner = ctx.inject(['theme'], scope => {
              themeService = scope.theme || null
              tokenKey = ''
              const themeId = resolveEffectiveTheme(currentPrefs.theme)
              const skin = THEME_SKINS[themeId] || THEME_SKINS.winter
              const dark = isDarkMode()
              const custom = /^#[0-9a-f]{6}$/i.test(String(currentPrefs.customAccent || '').trim())
                ? String(currentPrefs.customAccent).trim() : ''
              const accent = custom || (dark ? skin.dark.accent : skin.light.accent) || (THEME_MAP[themeId] || THEMES[1]).accent
              syncAccentTokens(accent, dark, currentPrefs.enabled !== false && currentPrefs.tint !== false)
              // 用户切换亮/暗或换官方主题后，下一帧 applyTheming 会按新 key 重算
              if (typeof scope.on === 'function') {
                try { scope.on('theme/change', () => { tokenKey = '' }) } catch {}
              }
            })
          }
        } catch (err) {
          console.info('[seasonal-themes] 未拿到 ctx.theme，主题 token 回落为自有变量：', err && err.message)
        }
        return () => {
          try { if (inner && typeof inner.dispose === 'function') inner.dispose() } catch {}
          inner = null
          themeService = null
          tokenKey = ''
          if (tokenDisposer) { try { tokenDisposer() } catch {} tokenDisposer = null }
          markTokenState('off')
        }
      }, 'seasonal-themes: official theme tokens')

      // 推理等级滑杆：优先挂到官方输入栏插槽（读 modelDirectories 的真实档位）
      ctx.effect(() => {
        let inner = null
        const mount = () => {
          try {
            if (!ctx.slots || typeof ctx.inject !== 'function') return
            inner = ctx.inject(['slots', 'modelDirectories'], scope => {
              try {
                scope.slots.inject('conversation.input.right', () => scope.slots.register({
                  name: 'conversation.input.right',
                  id: 'seasonal-effort-slider',
                  order: 40,
                  inject: sessionId => {
                    const dir = scope.modelDirectories.directoryFor(sessionId)
                    return {
                      store: dir.store,
                      load: () => { try { return dir.load() } catch { return undefined } },
                      select: selection => dir.select(selection),
                    }
                  },
                }, () => EffortSeat))
              } catch (err) {
                console.info('[seasonal-themes] 推理滑杆插槽不可用，回落到 DOM 识别：', err && err.message)
              }
            })
          } catch (err) {
            console.info('[seasonal-themes] 未拿到 modelDirectories，回落到 DOM 识别：', err && err.message)
          }
        }
        mount()
        return () => {
          try { if (inner && typeof inner.dispose === 'function') inner.dispose() } catch {}
          inner = null
        }
      }, 'seasonal-themes: effort slider slot')
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'seasonal-themes'
    return module.exports
  },
})
