/**
 * dsh-beautify — browser half (DeepSeek Harness Cordis client plugin).
 *
 * Independent seasonal & holiday ambient themes plugin for DeepSeek Harness
 * (Winter Snow, Christmas, Halloween, Spring Sakura, Summer Fireflies, Autumn Leaves,
 * Lunar New Year, New Year, Valentine's Day, Mid-Autumn) with bespoke Canvas 2D
 * particles, composer corner & top-edge effects, UI theming, startup greeting,
 * and a native Settings section (`settings.section` id `beautify`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-beautify',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect, useRef } = React

    const STORAGE_KEY = 'dsh_seasonal_themes_prefs_v1'
    const PLUGIN_VERSION = '2.16.4'
    let activeSessionId = ''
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
        tokenDisposer = themeService.overrideTokens('dsh-beautify', buildAccentTokens(safe, dark))
        markTokenState('applied', safe)
      } catch (err) {
        markTokenState('error', err && err.message)
        console.info('[dsh-beautify] 官方主题 token 覆盖失败，已回落到自有 CSS 变量：', err && err.message)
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
      safeMode: false,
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
      splash: true,
      interact: true,
      adaptive: true,
      ambient: true,
      scenic: true,
      surge: true,
      quickActions: true,
      quickPhrases: '开始, 继续',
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
        dark:  { bgBase: '#140f17', bgSurface: '#1c1521', bgElevated: '#251c2c', bgHover: '#30243a', border: 'rgba(249,168,212,0.14)', borderStrong: 'rgba(249,168,212,0.28)', fg: '#f7edf4', fg2: '#bfa9b9', accent: '#f472b6', accentHover: '#f9a8d4', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff7fa', bgSurface: '#fceef4', bgElevated: '#ffffff', bgHover: '#f7dfe9', border: 'rgba(219,39,119,0.12)', borderStrong: 'rgba(219,39,119,0.26)', fg: '#2b1822', fg2: '#755365', accent: '#db2777', accentHover: '#be185d', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      summer: {
        dark:  { bgBase: '#0b1517', bgSurface: '#111f23', bgElevated: '#172a2f', bgHover: '#1f373d', border: 'rgba(74,222,128,0.14)', borderStrong: 'rgba(74,222,128,0.28)', fg: '#e9f6f2', fg2: '#96b5ae', accent: '#4ade80', accentHover: '#86efac', accentSoft: 0.16, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f3fbf7', bgSurface: '#e7f5ee', bgElevated: '#ffffff', bgHover: '#d7eee2', border: 'rgba(22,163,74,0.13)', borderStrong: 'rgba(22,163,74,0.26)', fg: '#13261d', fg2: '#4c6d5d', accent: '#16a34a', accentHover: '#15803d', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      autumn: {
        dark:  { bgBase: '#17110d', bgSurface: '#211812', bgElevated: '#2c2018', bgHover: '#38291f', border: 'rgba(251,146,60,0.15)', borderStrong: 'rgba(251,146,60,0.30)', fg: '#f7efe8', fg2: '#bfa898', accent: '#fb923c', accentHover: '#fdba74', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdf8f3', bgSurface: '#f6ebe0', bgElevated: '#ffffff', bgHover: '#eedcc9', border: 'rgba(234,88,12,0.13)', borderStrong: 'rgba(234,88,12,0.26)', fg: '#2b1b11', fg2: '#755844', accent: '#ea580c', accentHover: '#c2410c', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      winter: {
        dark:  { bgBase: '#0c131d', bgSurface: '#121c2b', bgElevated: '#192639', bgHover: '#22334c', border: 'rgba(122,184,245,0.15)', borderStrong: 'rgba(122,184,245,0.30)', fg: '#ebf3fc', fg2: '#9ab0c9', accent: '#7ab8f5', accentHover: '#a5cff9', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f4f9ff', bgSurface: '#e8f1fc', bgElevated: '#ffffff', bgHover: '#d8e7f9', border: 'rgba(37,99,235,0.12)', borderStrong: 'rgba(37,99,235,0.24)', fg: '#122033', fg2: '#4e6480', accent: '#2563eb', accentHover: '#1d4ed8', accentSoft: 0.11, glassSurface: 0.82, glassElevated: 0.88 },
      },
      lunar: {
        dark:  { bgBase: '#180d10', bgSurface: '#231317', bgElevated: '#2f1a1f', bgHover: '#3d2228', border: 'rgba(251,191,36,0.16)', borderStrong: 'rgba(251,191,36,0.32)', fg: '#fbf0ec', fg2: '#c5a5a0', accent: '#f87171', accentHover: '#fbbf24', accentSoft: 'rgba(239,68,68,0.20)', glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff8f5', bgSurface: '#fcedea', bgElevated: '#ffffff', bgHover: '#f7dad5', border: 'rgba(220,38,38,0.13)', borderStrong: 'rgba(217,119,6,0.28)', fg: '#2d1414', fg2: '#7a5250', accent: '#dc2626', accentHover: '#b91c1c', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      midautumn: {
        dark:  { bgBase: '#0f1320', bgSurface: '#171c2e', bgElevated: '#20273e', bgHover: '#2a3350', border: 'rgba(253,224,71,0.15)', borderStrong: 'rgba(253,224,71,0.30)', fg: '#f6f3e8', fg2: '#b3b0a2', accent: '#fde047', accentHover: '#fef08a', accentSoft: 0.16, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdfbf2', bgSurface: '#f5f0dc', bgElevated: '#ffffff', bgHover: '#ece4c5', border: 'rgba(202,138,4,0.14)', borderStrong: 'rgba(202,138,4,0.28)', fg: '#262112', fg2: '#6d6448', accent: '#ca8a04', accentHover: '#a16207', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      qixi: {
        dark:  { bgBase: '#0f0d1e', bgSurface: '#18142e', bgElevated: '#211c3e', bgHover: '#2c2552', border: 'rgba(192,132,252,0.16)', borderStrong: 'rgba(192,132,252,0.32)', fg: '#f2edfc', fg2: '#afa5c9', accent: '#c084fc', accentHover: '#d8b4fe', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#faf7ff', bgSurface: '#f0e9fe', bgElevated: '#ffffff', bgHover: '#e4d8fd', border: 'rgba(147,51,234,0.13)', borderStrong: 'rgba(147,51,234,0.26)', fg: '#211533', fg2: '#645180', accent: '#9333ea', accentHover: '#7e22ce', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      valentine: {
        dark:  { bgBase: '#180e15', bgSurface: '#241520', bgElevated: '#301c2b', bgHover: '#3e2437', border: 'rgba(244,114,182,0.16)', borderStrong: 'rgba(244,114,182,0.32)', fg: '#fbedf4', fg2: '#c2a4b4', accent: '#f472b6', accentHover: '#fb7185', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff6f9', bgSurface: '#fceaf1', bgElevated: '#ffffff', bgHover: '#f7d8e5', border: 'rgba(225,29,72,0.13)', borderStrong: 'rgba(225,29,72,0.26)', fg: '#2d1420', fg2: '#7a4f62', accent: '#e11d48', accentHover: '#be123c', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      newyear: {
        dark:  { bgBase: '#10121b', bgSurface: '#181c29', bgElevated: '#212638', bgHover: '#2b3248', border: 'rgba(251,191,36,0.16)', borderStrong: 'rgba(251,191,36,0.32)', fg: '#f8f5ec', fg2: '#b6b1a3', accent: '#fbbf24', accentHover: '#fde047', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fefcf5', bgSurface: '#f6f0de', bgElevated: '#ffffff', bgHover: '#ece3c8', border: 'rgba(217,119,6,0.14)', borderStrong: 'rgba(217,119,6,0.28)', fg: '#251e10', fg2: '#6c5f45', accent: '#d97706', accentHover: '#b45309', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      christmas: {
        dark:  { bgBase: '#0d1613', bgSurface: '#14211c', bgElevated: '#1c2d27', bgHover: '#253b33', border: 'rgba(248,196,112,0.16)', borderStrong: 'rgba(229,107,111,0.32)', fg: '#eef6f2', fg2: '#9fb5aa', accent: '#e56b6f', accentHover: '#f4a261', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f6fbf8', bgSurface: '#e9f3ed', bgElevated: '#ffffff', bgHover: '#daeae0', border: 'rgba(22,163,74,0.14)', borderStrong: 'rgba(220,38,38,0.26)', fg: '#14261c', fg2: '#4d6b5a', accent: '#dc2626', accentHover: '#b91c1c', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      halloween: {
        dark:  { bgBase: '#140e1c', bgSurface: '#1e152a', bgElevated: '#281d38', bgHover: '#35264a', border: 'rgba(245,158,11,0.16)', borderStrong: 'rgba(245,158,11,0.32)', fg: '#f6effb', fg2: '#b6a4c6', accent: '#f59e0b', accentHover: '#fbbf24', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fbf8ff', bgSurface: '#f1eafc', bgElevated: '#ffffff', bgHover: '#e5daf9', border: 'rgba(217,119,6,0.14)', borderStrong: 'rgba(147,51,234,0.26)', fg: '#231630', fg2: '#66537a', accent: '#d97706', accentHover: '#b45309', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      aurora: {
        dark:  { bgBase: '#081317', bgSurface: '#0e1f26', bgElevated: '#152b34', bgHover: '#1d3945', border: 'rgba(52,211,153,0.16)', borderStrong: 'rgba(52,211,153,0.32)', fg: '#e8faf6', fg2: '#92b8b3', accent: '#34d399', accentHover: '#67e8f9', accentSoft: 0.18, glassSurface: 0.76, glassElevated: 0.80 },
        light: { bgBase: '#f2fcf9', bgSurface: '#e3f6f0', bgElevated: '#ffffff', bgHover: '#d1efe6', border: 'rgba(5,150,105,0.13)', borderStrong: 'rgba(5,150,105,0.26)', fg: '#0f2622', fg2: '#466c65', accent: '#059669', accentHover: '#047857', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      plumrain: {
        dark:  { bgBase: '#0e151d', bgSurface: '#15202b', bgElevated: '#1d2b39', bgHover: '#26384a', border: 'rgba(56,189,248,0.15)', borderStrong: 'rgba(56,189,248,0.28)', fg: '#eaf2f8', fg2: '#95adc2', accent: '#38bdf8', accentHover: '#7dd3fc', accentSoft: 0.17, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f3f8fb', bgSurface: '#e6eff6', bgElevated: '#ffffff', bgHover: '#d7e6f1', border: 'rgba(2,132,199,0.13)', borderStrong: 'rgba(2,132,199,0.25)', fg: '#142330', fg2: '#4d6578', accent: '#0284c7', accentHover: '#0369a1', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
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
      if (!s || s.length > 1500000 || /["'()\r\n]/.test(s)) return ''
      if (/^https:\/\//i.test(s) || /^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(s)) return s
      return ''
    }

    function shortStableHash(value) {
      const s = String(value || '')
      let h = 2166136261
      for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
      return (h >>> 0).toString(36)
    }

    function compressWallpaperFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('读取图片失败'))
        reader.onload = () => {
          const img = new Image()
          img.onerror = () => reject(new Error('无法解析该图片格式'))
          img.onload = () => {
            const maxDim = 1280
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

    // 设置项的字段级校验/夹取/迁移（借鉴 agy-beautify 的 sanitizeSettings）：
    // localStorage 可能被旧版本写坏、被手工改坏，或残留已删除的枚举值，
    // 这里逐字段兜底，避免 density="abc" 之类把渲染循环带崩。
    const PREF_BOOL_KEYS = [
      'enabled', 'safeMode', 'nativeSkin', 'glass', 'frost', 'drift', 'lowPower', 'tint',
      'splash', 'interact', 'adaptive', 'ambient', 'scenic', 'surge',
      'quickActions', 'ghostSuggest', 'ghostAi', 'autoCheck',
    ]
    const PREF_NUM_RANGES = [
      ['glassBlur', 0, 40],
      ['surfaceOpacity', 0.3, 1],
      ['wallpaperDim', 0, 0.85],
      ['wallpaperBlur', 0, 20],
      ['density', 10, 140],
      ['speed', 0.3, 2.5],
      ['opacity', 0.2, 1],
      ['wind', 0, 2],
      ['fontSize', 0, 20],
      ['lastCheckAt', 0, 4102444800000],
    ]
    const PREF_STR_KEYS = [
      ['customAccent', 32],
      // Data URL 会远大于普通 URL；压缩后的本地壁纸允许最多约 1.5 MB，避免被错误截断
      ['wallpaperUrl', 1500000],
      ['ghostModel', 120],
      ['quickPhrases', 160],
      ['updateUrl', 512],
    ]

    function sanitizePrefs(raw) {
      const src = raw && typeof raw === 'object' ? raw : {}
      const out = { ...DEFAULT_PREFS }

      for (const key of PREF_BOOL_KEYS) {
        if (typeof src[key] === 'boolean') out[key] = src[key]
      }
      for (const [key, min, max] of PREF_NUM_RANGES) {
        const v = Number(src[key])
        out[key] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : DEFAULT_PREFS[key]
      }
      for (const [key, maxLen] of PREF_STR_KEYS) {
        if (typeof src[key] === 'string') out[key] = src[key].slice(0, maxLen)
      }

      // 枚举白名单：主题 / 字体 / 尺寸档位，已删除的旧值一律回落默认
      out.theme = THEME_MAP[src.theme] ? src.theme : DEFAULT_PREFS.theme
      out.uiFont = UI_FONT_PRESETS.some(f => f.id === src.uiFont) ? src.uiFont : DEFAULT_PREFS.uiFont
      out.codeFont = CODE_FONT_PRESETS.some(f => f.id === src.codeFont) ? src.codeFont : DEFAULT_PREFS.codeFont
      if (!/^#[0-9a-f]{6}$/i.test(out.customAccent)) out.customAccent = DEFAULT_PREFS.customAccent
      if (!/^https:\/\//i.test(out.updateUrl)) out.updateUrl = DEFAULT_PREFS.updateUrl
      if (!/^(https?:|data:|file:|blob:)/i.test(out.wallpaperUrl)) out.wallpaperUrl = ''

      // 旧版本迁移：历史上 wallpaperGlass 是布尔，改成 glassStyle 枚举；主题曾用 green/blue 等别名
      if (typeof src.wallpaperGlass === 'boolean') out.glass = src.wallpaperGlass
      if (src.theme === 'green' || src.theme === 'blue' || src.theme === 'snow') out.theme = 'winter'
      if (src.theme === 'sakura-night') out.theme = 'sakura'
      return out
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dsh_antigravity_snow_prefs_v2') || localStorage.getItem('dsh_antigravity_snow_prefs_v1')
        if (!raw) return { ...DEFAULT_PREFS }
        return sanitizePrefs(JSON.parse(raw))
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

    // ── 主题细节辅助绘制（离屏缓存 + 极简动态主角） ────────────────────────
    function drawStar5(g, cx, cy, rOut, rIn) {
      g.beginPath()
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5
        const r = i % 2 === 0 ? rOut : rIn
        const x = cx + Math.cos(ang) * r
        const y = cy + Math.sin(ang) * r
        if (i === 0) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.closePath()
      g.fill()
    }

    function drawReindeerSilhouette(g, x, y, s, col, runningPhase) {
      g.save()
      g.translate(x, y)
      g.scale(s, s)
      g.fillStyle = col
      g.strokeStyle = col
      g.lineCap = 'round'
      // 躯干
      g.beginPath()
      g.ellipse(0, 0, 14, 6.2, -0.06, 0, Math.PI * 2)
      g.fill()
      // 颈部与头部
      g.beginPath()
      g.moveTo(9, -3)
      g.quadraticCurveTo(15, -11, 18, -14)
      g.lineTo(24, -13)
      g.quadraticCurveTo(25, -10, 20, -9)
      g.quadraticCurveTo(15, -5, 12, 2)
      g.closePath()
      g.fill()
      // 尾巴
      g.beginPath()
      g.moveTo(-13, -2)
      g.lineTo(-17, -6)
      g.lineTo(-12, 1)
      g.closePath()
      g.fill()
      // 分叉鹿角
      g.lineWidth = 1.4
      g.beginPath()
      g.moveTo(17, -14)
      g.lineTo(14, -22)
      g.moveTo(15.5, -18)
      g.lineTo(19, -21)
      g.moveTo(19, -14)
      g.lineTo(21, -22)
      g.moveTo(20, -18)
      g.lineTo(24, -20)
      g.stroke()
      // 四条腿（静止或奔跑摆动）
      const swing = runningPhase == null ? 0 : Math.sin(runningPhase) * 7
      g.lineWidth = 2.1
      g.beginPath()
      g.moveTo(8, 3)
      g.lineTo(11 + swing, 14)
      g.moveTo(4, 4)
      g.lineTo(6 - swing * 0.6, 14)
      g.moveTo(-8, 3)
      g.lineTo(-11 - swing, 14)
      g.moveTo(-11, 2)
      g.lineTo(-14 + swing * 0.6, 13)
      g.stroke()
      g.restore()
    }

    function drawDecoratedChristmasTree(g, cx, baseY, treeH, dark) {
      g.save()
      const treeW = treeH * 0.56
      const trunkW = Math.max(6, treeH * 0.08)
      const trunkH = treeH * 0.12
      // 树干
      g.fillStyle = dark ? 'rgba(42, 24, 16, 0.72)' : 'rgba(92, 62, 42, 0.42)'
      g.fillRect(cx - trunkW * 0.5, baseY - trunkH, trunkW, trunkH)
      // 5 层丰满松枝
      const leafCol = dark ? 'rgba(12, 44, 34, 0.78)' : 'rgba(26, 92, 66, 0.36)'
      const edgeCol = dark ? 'rgba(134, 239, 172, 0.18)' : 'rgba(255, 255, 255, 0.45)'
      const tiers = 5
      for (let i = 0; i < tiers; i++) {
        const t0 = i / tiers
        const topY = baseY - treeH + t0 * (treeH * 0.76)
        const botY = topY + treeH * 0.28
        const halfW = treeW * (0.19 + t0 * 0.35)
        g.fillStyle = leafCol
        g.beginPath()
        g.moveTo(cx, topY)
        g.quadraticCurveTo(cx - halfW * 0.52, (topY + botY) * 0.55, cx - halfW, botY)
        g.quadraticCurveTo(cx, botY + treeH * 0.03, cx + halfW, botY)
        g.quadraticCurveTo(cx + halfW * 0.52, (topY + botY) * 0.55, cx, topY)
        g.closePath()
        g.fill()
        // 雪边高光
        g.strokeStyle = edgeCol
        g.lineWidth = 1.1
        g.stroke()
      }
      // 彩灯装饰线与彩球
      const bulbs = [
        [-0.08, 0.24, '#f87171'], [0.09, 0.28, '#fde047'],
        [-0.17, 0.42, '#60a5fa'], [0.02, 0.45, '#f87171'], [0.16, 0.43, '#fde047'],
        [-0.24, 0.60, '#fde047'], [-0.07, 0.63, '#4ade80'], [0.10, 0.62, '#f87171'], [0.23, 0.59, '#60a5fa'],
        [-0.31, 0.78, '#f87171'], [-0.12, 0.81, '#fde047'], [0.08, 0.80, '#60a5fa'], [0.27, 0.77, '#4ade80'],
      ]
      for (const [bx, by, col] of bulbs) {
        g.fillStyle = col
        g.globalAlpha = dark ? 0.82 : 0.62
        g.beginPath()
        g.arc(cx + treeW * bx, baseY - treeH + treeH * by, Math.max(2, treeH * 0.018), 0, Math.PI * 2)
        g.fill()
      }
      // 树顶发光金色五角星
      const starY = baseY - treeH - 2
      const sg = g.createRadialGradient(cx, starY, 0, cx, starY, treeH * 0.14)
      sg.addColorStop(0, 'rgba(254, 240, 138, 0.88)')
      sg.addColorStop(0.5, 'rgba(250, 204, 21, 0.28)')
      sg.addColorStop(1, 'rgba(250, 204, 21, 0)')
      g.globalAlpha = 1
      g.fillStyle = sg
      g.beginPath()
      g.arc(cx, starY, treeH * 0.14, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = dark ? '#fef08a' : '#eab308'
      drawStar5(g, cx, starY, Math.max(6, treeH * 0.068), Math.max(2.6, treeH * 0.03))
      // 树下 3 个圣诞礼盒
      const gifts = [
        [-treeW * 0.30, 16, 13, dark ? 'rgba(220, 68, 78, 0.72)' : 'rgba(220, 38, 38, 0.42)', '#fde047'],
        [treeW * 0.16, 18, 15, dark ? 'rgba(52, 168, 118, 0.70)' : 'rgba(22, 163, 74, 0.38)', '#f87171'],
        [treeW * 0.34, 13, 11, dark ? 'rgba(234, 179, 8, 0.70)' : 'rgba(217, 119, 6, 0.38)', '#fff7ed'],
      ]
      for (const [gx, gw, gh, bodyCol, ribCol] of gifts) {
        const x0 = cx + gx - gw * 0.5
        const y0 = baseY - gh
        g.fillStyle = bodyCol
        g.fillRect(x0, y0, gw, gh)
        g.fillStyle = ribCol
        g.globalAlpha = dark ? 0.8 : 0.6
        g.fillRect(x0 + gw * 0.44, y0, gw * 0.12, gh)
        g.fillRect(x0, y0 + gh * 0.42, gw, gh * 0.14)
        g.globalAlpha = 1
      }
      g.restore()
    }

    function drawSnowman(g, cx, baseY, h, dark) {
      g.save()
      const snowCol = dark ? 'rgba(206, 228, 250, 0.34)' : 'rgba(255, 255, 255, 0.72)'
      const strokeCol = dark ? 'rgba(186, 224, 255, 0.25)' : 'rgba(120, 156, 194, 0.35)'
      const r1 = h * 0.28
      const r2 = h * 0.21
      const r3 = h * 0.15
      const y1 = baseY - r1 * 0.85
      const y2 = y1 - r1 - r2 * 0.72
      const y3 = y2 - r2 - r3 * 0.72
      g.fillStyle = snowCol
      g.strokeStyle = strokeCol
      g.lineWidth = 1
      for (const [yy, rr] of [[y1, r1], [y2, r2], [y3, r3]]) {
        g.beginPath()
        g.arc(cx, yy, rr, 0, Math.PI * 2)
        g.fill()
        g.stroke()
      }
      // 红围巾
      g.fillStyle = dark ? 'rgba(248, 113, 113, 0.65)' : 'rgba(220, 38, 38, 0.48)'
      g.fillRect(cx - r3 * 1.05, y3 + r3 * 0.68, r3 * 2.1, r3 * 0.42)
      g.beginPath()
      g.moveTo(cx + r3 * 0.4, y3 + r3 * 0.95)
      g.lineTo(cx + r3 * 1.25, y2 + r2 * 0.25)
      g.lineTo(cx + r3 * 0.82, y2 + r2 * 0.35)
      g.lineTo(cx + r3 * 0.15, y3 + r3 * 0.95)
      g.closePath()
      g.fill()
      // 礼帽
      g.fillStyle = dark ? 'rgba(24, 34, 52, 0.78)' : 'rgba(52, 68, 92, 0.48)'
      g.fillRect(cx - r3 * 1.25, y3 - r3 * 0.98, r3 * 2.5, r3 * 0.24)
      g.fillRect(cx - r3 * 0.78, y3 - r3 * 1.95, r3 * 1.56, r3 * 1.02)
      // 树枝手臂
      g.strokeStyle = dark ? 'rgba(120, 92, 74, 0.55)' : 'rgba(110, 82, 62, 0.38)'
      g.lineWidth = 1.4
      g.beginPath()
      g.moveTo(cx - r2 * 0.85, y2)
      g.lineTo(cx - r2 * 1.95, y2 - r2 * 0.65)
      g.moveTo(cx + r2 * 0.85, y2)
      g.lineTo(cx + r2 * 1.95, y2 - r2 * 0.55)
      g.stroke()
      g.restore()
    }

    function drawLantern(g, cx, topY, r, dark) {
      g.save()
      // 吊绳
      g.strokeStyle = dark ? 'rgba(253, 224, 71, 0.55)' : 'rgba(180, 83, 9, 0.42)'
      g.lineWidth = 1.4
      g.beginPath()
      g.moveTo(cx, 0)
      g.lineTo(cx, topY)
      g.stroke()
      // 暖光外晕
      const lg = g.createRadialGradient(cx, topY + r, 0, cx, topY + r, r * 3.8)
      lg.addColorStop(0, dark ? 'rgba(255, 136, 72, 0.34)' : 'rgba(239, 68, 68, 0.16)')
      lg.addColorStop(1, 'rgba(255, 136, 72, 0)')
      g.fillStyle = lg
      g.beginPath()
      g.arc(cx, topY + r, r * 3.8, 0, Math.PI * 2)
      g.fill()
      // 红灯身
      g.fillStyle = dark ? 'rgba(220, 48, 52, 0.80)' : 'rgba(220, 38, 38, 0.46)'
      g.beginPath()
      g.ellipse(cx, topY + r, r * 1.15, r * 0.92, 0, 0, Math.PI * 2)
      g.fill()
      // 金色筋线与上下灯帽
      g.strokeStyle = dark ? 'rgba(253, 224, 71, 0.55)' : 'rgba(217, 119, 6, 0.45)'
      g.lineWidth = 1
      g.beginPath()
      g.ellipse(cx, topY + r, r * 0.55, r * 0.90, 0, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = dark ? 'rgba(250, 204, 21, 0.85)' : 'rgba(202, 138, 4, 0.60)'
      g.fillRect(cx - r * 0.55, topY + r * 0.02, r * 1.1, r * 0.20)
      g.fillRect(cx - r * 0.48, topY + r * 1.82, r * 0.96, r * 0.18)
      // 垂坠流苏
      g.strokeStyle = dark ? 'rgba(250, 204, 21, 0.65)' : 'rgba(220, 38, 38, 0.45)'
      g.lineWidth = 1.2
      for (const dx of [-0.22, 0, 0.22]) {
        g.beginPath()
        g.moveTo(cx + r * dx, topY + r * 2.0)
        g.lineTo(cx + r * dx * 1.2, topY + r * 2.95)
        g.stroke()
      }
      g.restore()
    }

    function drawScenicBackdrop(g, w, h, dark, themeId) {
      const a = dark ? 1 : 0.72
      g.save()
      if (themeId === 'winter' || themeId === 'christmas') {
        // 雪岭远山 + 两侧松林剪影
        drawRidge(g, w, h, h * 0.84, h * 0.11, 1.8, 0.5, dark ? `rgba(18, 34, 58, ${0.32 * a})` : `rgba(130, 168, 210, ${0.18 * a})`, dark ? 'rgba(186, 224, 255, 0.14)' : 'rgba(255, 255, 255, 0.35)')
        drawRidge(g, w, h, h * 0.91, h * 0.075, 2.4, 2.1, dark ? `rgba(11, 22, 38, ${0.44 * a})` : `rgba(104, 146, 192, ${0.22 * a})`, dark ? 'rgba(160, 212, 255, 0.12)' : 'rgba(255, 255, 255, 0.28)')
        const pineCol = dark ? 'rgba(10, 22, 34, 0.52)' : 'rgba(72, 108, 140, 0.24)'
        for (const [px, ph] of [[0.04, 0.13], [0.09, 0.17], [0.14, 0.11], [0.83, 0.11], [0.96, 0.14]]) {
          drawPineTree(g, w * px, h, h * ph, pineCol)
        }
        if (themeId === 'winter') {
          // 冬季萌系礼帽雪人剪影 + 路灯微光
          drawSnowman(g, w * 0.89, h * 0.985, Math.min(82, h * 0.115), dark)
        }
        if (themeId === 'christmas') {
          // 1. 右下角华丽装饰圣诞树（彩球 + 金星 + 树下礼盒）
          drawDecoratedChristmasTree(g, w * 0.905, h * 0.99, Math.min(185, h * 0.24), dark)
          // 2. 左下角暖光圣诞木屋（雪顶 + 烟囱 + 四格暖窗）
          const hx = w * 0.115
          const hy = h * 0.99
          const hw = Math.min(72, w * 0.068)
          const hh = hw * 0.56
          g.fillStyle = dark ? 'rgba(34, 20, 18, 0.72)' : 'rgba(120, 74, 52, 0.34)'
          g.fillRect(hx - hw * 0.5, hy - hh, hw, hh)
          // 烟囱
          g.fillRect(hx + hw * 0.16, hy - hh - hh * 0.52, hw * 0.15, hh * 0.42)
          // 屋顶 + 厚雪边
          g.beginPath()
          g.moveTo(hx - hw * 0.64, hy - hh + 2)
          g.lineTo(hx, hy - hh - hh * 0.62)
          g.lineTo(hx + hw * 0.64, hy - hh + 2)
          g.closePath()
          g.fill()
          g.strokeStyle = dark ? 'rgba(226, 240, 255, 0.45)' : 'rgba(255, 255, 255, 0.78)'
          g.lineWidth = 2.6
          g.beginPath()
          g.moveTo(hx - hw * 0.62, hy - hh + 1)
          g.lineTo(hx, hy - hh - hh * 0.62)
          g.lineTo(hx + hw * 0.62, hy - hh + 1)
          g.stroke()
          // 木屋暖光四格窗
          const wx = hx - hw * 0.22
          const wy = hy - hh * 0.62
          const wGlow = g.createRadialGradient(wx + 8, wy + 7, 0, wx + 8, wy + 7, 26)
          wGlow.addColorStop(0, 'rgba(255, 214, 118, 0.78)')
          wGlow.addColorStop(1, 'rgba(255, 190, 90, 0)')
          g.fillStyle = wGlow
          g.beginPath()
          g.arc(wx + 8, wy + 7, 26, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = 'rgba(255, 232, 152, 0.92)'
          g.fillRect(wx, wy, 15, 13)
          g.strokeStyle = 'rgba(62, 34, 22, 0.7)'
          g.lineWidth = 1.2
          g.beginPath()
          g.moveTo(wx + 7.5, wy)
          g.lineTo(wx + 7.5, wy + 13)
          g.moveTo(wx, wy + 6.5)
          g.lineTo(wx + 15, wy + 6.5)
          g.stroke()
          // 3. 左侧雪坡上的驻足驯鹿剪影
          drawReindeerSilhouette(g, w * 0.205, h * 0.945, Math.min(1.05, h / 780), dark ? 'rgba(22, 34, 48, 0.68)' : 'rgba(84, 108, 134, 0.34)', null)
        }
      } else if (themeId === 'sakura') {
        // 远山薄雾 + 左下日式鸟居剪影 + 右上斜探樱花枝
        drawRidge(g, w, h, h * 0.88, h * 0.09, 1.5, 0.9, dark ? `rgba(48, 26, 52, ${0.30 * a})` : `rgba(232, 164, 194, ${0.16 * a})`, null)
        drawRidge(g, w, h, h * 0.94, h * 0.055, 2.2, 2.6, dark ? `rgba(34, 18, 38, ${0.38 * a})` : `rgba(218, 142, 178, ${0.18 * a})`, null)
        // 日式鸟居剪影
        const tx = w * 0.11
        const ty = h * 0.985
        const th = Math.min(68, h * 0.095)
        const tw = th * 0.92
        g.fillStyle = dark ? 'rgba(138, 42, 74, 0.44)' : 'rgba(190, 56, 98, 0.24)'
        g.fillRect(tx - tw * 0.34, ty - th * 0.82, tw * 0.09, th * 0.82)
        g.fillRect(tx + tw * 0.25, ty - th * 0.82, tw * 0.09, th * 0.82)
        g.fillRect(tx - tw * 0.46, ty - th * 0.66, tw * 0.92, th * 0.09)
        g.beginPath()
        g.moveTo(tx - tw * 0.56, ty - th * 0.88)
        g.quadraticCurveTo(tx, ty - th * 0.78, tx + tw * 0.56, ty - th * 0.88)
        g.lineTo(tx + tw * 0.52, ty - th * 0.77)
        g.quadraticCurveTo(tx, ty - th * 0.70, tx - tw * 0.52, ty - th * 0.77)
        g.closePath()
        g.fill()
        // 右上角精细樱花枝
        g.strokeStyle = dark ? 'rgba(128, 82, 106, 0.34)' : 'rgba(148, 92, 114, 0.26)'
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
          bg.addColorStop(0, dark ? 'rgba(255, 196, 222, 0.26)' : 'rgba(244, 143, 177, 0.24)')
          bg.addColorStop(1, 'rgba(255, 196, 222, 0)')
          g.fillStyle = bg
          g.beginPath()
          g.arc(w * bx, h * by, br, 0, Math.PI * 2)
          g.fill()
        }
      } else if (themeId === 'summer') {
        // 夏夜远丘 + 静谧湖面 + 荷叶荷花 + 小木舟 + 芦苇
        drawRidge(g, w, h, h * 0.84, h * 0.08, 1.6, 1.2, dark ? `rgba(14, 42, 46, ${0.38 * a})` : `rgba(88, 158, 132, ${0.16 * a})`, null)
        g.fillStyle = dark ? 'rgba(10, 28, 36, 0.34)' : 'rgba(72, 148, 128, 0.12)'
        g.fillRect(0, h * 0.87, w, h * 0.13)
        // 湖面荷叶与微绽荷花
        g.fillStyle = dark ? 'rgba(34, 118, 92, 0.44)' : 'rgba(34, 140, 96, 0.24)'
        for (const [lx, ly, lr] of [[0.18, 0.94, 18], [0.22, 0.96, 14], [0.78, 0.95, 16]]) {
          g.beginPath()
          g.ellipse(w * lx, h * ly, lr, lr * 0.34, 0, 0, Math.PI * 2)
          g.fill()
        }
        g.fillStyle = dark ? 'rgba(249, 168, 212, 0.42)' : 'rgba(236, 72, 153, 0.28)'
        g.beginPath()
        g.arc(w * 0.185, h * 0.932, 4.5, Math.PI, Math.PI * 2)
        g.fill()
        // 停靠的小木舟
        g.fillStyle = dark ? 'rgba(16, 36, 44, 0.65)' : 'rgba(64, 108, 98, 0.32)'
        g.beginPath()
        g.moveTo(w * 0.72, h * 0.925)
        g.quadraticCurveTo(w * 0.76, h * 0.955, w * 0.81, h * 0.922)
        g.lineTo(w * 0.795, h * 0.936)
        g.quadraticCurveTo(w * 0.76, h * 0.948, w * 0.73, h * 0.935)
        g.closePath()
        g.fill()
        // 芦苇
        g.strokeStyle = dark ? 'rgba(134, 239, 172, 0.24)' : 'rgba(34, 140, 84, 0.22)'
        g.lineWidth = 1.6
        for (const [rx, rh, lean] of [[0.06, 0.15, 0.02], [0.09, 0.19, -0.01], [0.12, 0.13, 0.025], [0.89, 0.16, -0.02], [0.93, 0.20, -0.015]]) {
          g.beginPath()
          g.moveTo(w * rx, h)
          g.quadraticCurveTo(w * (rx + lean), h * (1 - rh * 0.6), w * (rx + lean * 1.4), h * (1 - rh))
          g.stroke()
        }
      } else if (themeId === 'autumn') {
        // 层林秋山 + 右侧古亭与枫树剪影
        drawRidge(g, w, h, h * 0.84, h * 0.10, 1.7, 0.4, dark ? `rgba(62, 30, 16, ${0.34 * a})` : `rgba(210, 126, 68, ${0.18 * a})`, dark ? 'rgba(251, 146, 60, 0.14)' : null)
        drawRidge(g, w, h, h * 0.92, h * 0.065, 2.3, 1.9, dark ? `rgba(42, 20, 11, ${0.44 * a})` : `rgba(186, 98, 46, ${0.20 * a})`, null)
        // 右侧秋亭剪影
        const px = w * 0.86
        const py = h * 0.96
        const pw = Math.min(54, w * 0.05)
        g.fillStyle = dark ? 'rgba(54, 24, 14, 0.62)' : 'rgba(154, 72, 32, 0.28)'
        g.fillRect(px - pw * 0.34, py - 24, 3, 24)
        g.fillRect(px + pw * 0.31, py - 24, 3, 24)
        g.beginPath()
        g.moveTo(px - pw * 0.58, py - 22)
        g.quadraticCurveTo(px, py - 38, px + pw * 0.58, py - 22)
        g.closePath()
        g.fill()
      } else if (themeId === 'lunar') {
        // 宫阙飞檐剪影 + 顶部精细流苏红灯笼
        const roofCol = dark ? 'rgba(42, 14, 18, 0.58)' : 'rgba(176, 62, 52, 0.20)'
        g.fillStyle = roofCol
        g.beginPath()
        g.moveTo(w * 0.72, h)
        g.lineTo(w * 0.75, h * 0.87)
        g.quadraticCurveTo(w * 0.86, h * 0.84, w * 0.98, h * 0.78)
        g.quadraticCurveTo(w * 0.94, h * 0.86, w, h * 0.88)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        // 左右挂精细宫灯
        const lr = Math.min(17, w * 0.016)
        drawLantern(g, w * 0.11, h * 0.045, lr, dark)
        drawLantern(g, w * 0.89, h * 0.05, lr, dark)
      } else if (themeId === 'midautumn') {
        // 水墨远山云海 + 山顶赏月亭 + 右上精细桂枝
        drawRidge(g, w, h, h * 0.85, h * 0.095, 1.6, 0.8, dark ? `rgba(22, 28, 52, ${0.38 * a})` : `rgba(156, 142, 102, ${0.16 * a})`, dark ? 'rgba(253, 224, 71, 0.10)' : null)
        drawRidge(g, w, h, h * 0.92, h * 0.06, 2.5, 2.3, dark ? `rgba(14, 18, 36, ${0.46 * a})` : `rgba(132, 118, 82, ${0.18 * a})`, null)
        // 山脊赏月亭
        const px = w * 0.16
        const py = h * 0.92
        g.fillStyle = dark ? 'rgba(16, 22, 44, 0.65)' : 'rgba(116, 102, 68, 0.28)'
        g.fillRect(px - 14, py - 20, 2.5, 20)
        g.fillRect(px + 11.5, py - 20, 2.5, 20)
        g.beginPath()
        g.moveTo(px - 24, py - 19)
        g.quadraticCurveTo(px, py - 34, px + 24, py - 19)
        g.closePath()
        g.fill()
        // 右上桂枝与金桂点簇
        g.strokeStyle = dark ? 'rgba(253, 224, 71, 0.18)' : 'rgba(162, 124, 42, 0.20)'
        g.lineWidth = 2.4
        g.beginPath()
        g.moveTo(w, h * 0.24)
        g.quadraticCurveTo(w * 0.88, h * 0.20, w * 0.78, h * 0.27)
        g.stroke()
        g.fillStyle = dark ? 'rgba(253, 224, 71, 0.36)' : 'rgba(202, 138, 4, 0.30)'
        for (const [gx, gy] of [[0.92, 0.215], [0.87, 0.21], [0.83, 0.23], [0.79, 0.265]]) {
          g.beginPath()
          g.arc(w * gx, h * gy, 3.2, 0, Math.PI * 2)
          g.fill()
        }
      } else if (themeId === 'qixi') {
        // 星野远山 + 银河鹊桥 + 桥上双星与群鹊剪影
        drawRidge(g, w, h, h * 0.89, h * 0.075, 1.9, 1.1, dark ? `rgba(24, 18, 48, ${0.42 * a})` : `rgba(138, 102, 198, ${0.16 * a})`, null)
        const bridge = g.createLinearGradient(w * 0.18, h * 0.62, w * 0.82, h * 0.62)
        bridge.addColorStop(0, 'rgba(192, 132, 252, 0)')
        bridge.addColorStop(0.5, dark ? 'rgba(232, 188, 255, 0.24)' : 'rgba(147, 51, 234, 0.18)')
        bridge.addColorStop(1, 'rgba(253, 230, 138, 0)')
        g.strokeStyle = bridge
        g.lineWidth = 2.4
        g.beginPath()
        g.moveTo(w * 0.18, h * 0.78)
        g.quadraticCurveTo(w * 0.50, h * 0.52, w * 0.82, h * 0.76)
        g.stroke()
        // 环绕鹊桥的飞鹊剪影
        g.strokeStyle = dark ? 'rgba(232, 188, 255, 0.34)' : 'rgba(126, 34, 206, 0.24)'
        g.lineWidth = 1.4
        for (const [bx, by, bs] of [[0.34, 0.66, 6], [0.42, 0.62, 5.5], [0.58, 0.61, 5.5], [0.66, 0.65, 6], [0.50, 0.58, 5]]) {
          g.beginPath()
          g.moveTo(w * bx - bs, h * by + 2)
          g.quadraticCurveTo(w * bx - bs * 0.4, h * by - 3, w * bx, h * by)
          g.quadraticCurveTo(w * bx + bs * 0.4, h * by - 3, w * bx + bs, h * by + 2)
          g.stroke()
        }
      } else if (themeId === 'valentine') {
        // 暮色柔丘 + 浪漫花藤拱门
        drawRidge(g, w, h, h * 0.89, h * 0.07, 1.4, 0.6, dark ? `rgba(48, 20, 38, ${0.34 * a})` : `rgba(232, 148, 182, ${0.16 * a})`, null)
        g.strokeStyle = dark ? 'rgba(249, 168, 212, 0.15)' : 'rgba(225, 29, 72, 0.12)'
        g.lineWidth = 2.2
        g.beginPath()
        g.arc(w * 0.5, h * 0.92, Math.min(w, h) * 0.48, Math.PI * 1.12, Math.PI * 1.88)
        g.stroke()
      } else if (themeId === 'newyear') {
        // 午夜城市天际线剪影 + 地标观光高塔 + 香槟金窗光
        const skyCol = dark ? 'rgba(14, 18, 30, 0.55)' : 'rgba(128, 118, 96, 0.18)'
        const rand = seededRandom(20260101)
        let bx = 0
        g.fillStyle = skyCol
        while (bx < w) {
          const bw = 22 + Math.floor(rand() * 38)
          const bh = h * (0.045 + rand() * 0.11)
          g.fillRect(bx, h - bh, bw - 2, bh)
          g.fillStyle = dark ? 'rgba(253, 224, 128, 0.28)' : 'rgba(217, 119, 6, 0.22)'
          for (let wy = h - bh + 8; wy < h - 8; wy += 10) {
            for (let wx = bx + 5; wx < bx + bw - 8; wx += 8) {
              if (rand() < 0.26) g.fillRect(wx, wy, 2.5, 3.5)
            }
          }
          g.fillStyle = skyCol
          bx += bw
        }
        // 右侧地标观光高塔剪影
        const tx = w * 0.84
        const th = Math.min(175, h * 0.22)
        g.fillStyle = dark ? 'rgba(22, 26, 42, 0.72)' : 'rgba(110, 102, 82, 0.26)'
        g.beginPath()
        g.moveTo(tx - 11, h)
        g.lineTo(tx - 3, h - th)
        g.lineTo(tx + 3, h - th)
        g.lineTo(tx + 11, h)
        g.closePath()
        g.fill()
        g.fillRect(tx - 1, h - th - 26, 2, 26)
        g.beginPath()
        g.arc(tx, h - th * 0.68, 9, 0, Math.PI * 2)
        g.arc(tx, h - th * 0.36, 12, 0, Math.PI * 2)
        g.fill()
      } else if (themeId === 'halloween') {
        // 哥特双塔古堡 + 左下发光南瓜灯（Jack-o'-lantern）
        drawRidge(g, w, h, h * 0.87, h * 0.095, 2.2, 0.3, dark ? `rgba(26, 14, 42, ${0.46 * a})` : `rgba(116, 86, 152, ${0.18 * a})`, null)
        g.fillStyle = dark ? 'rgba(22, 10, 36, 0.64)' : 'rgba(98, 72, 132, 0.26)'
        const cx = w * 0.14
        const cy = h * 0.82
        g.fillRect(cx - 16, cy, 32, h * 0.18)
        g.fillRect(cx + 14, cy + 12, 18, h * 0.16)
        g.beginPath()
        g.moveTo(cx - 20, cy)
        g.lineTo(cx, cy - 38)
        g.lineTo(cx + 20, cy)
        g.moveTo(cx + 11, cy + 12)
        g.lineTo(cx + 23, cy - 16)
        g.lineTo(cx + 35, cy + 12)
        g.closePath()
        g.fill()
        // 古堡暖橙窗光
        g.fillStyle = 'rgba(251, 146, 60, 0.72)'
        g.fillRect(cx - 3, cy + 12, 6, 10)
        // 右下发光南瓜灯
        const px = w * 0.88
        const py = h * 0.955
        const pr = Math.min(20, h * 0.028)
        const pg = g.createRadialGradient(px, py, 0, px, py, pr * 2.6)
        pg.addColorStop(0, 'rgba(251, 146, 60, 0.42)')
        pg.addColorStop(1, 'rgba(251, 146, 60, 0)')
        g.fillStyle = pg
        g.beginPath()
        g.arc(px, py, pr * 2.6, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = dark ? 'rgba(234, 88, 12, 0.78)' : 'rgba(234, 88, 12, 0.48)'
        g.beginPath()
        g.ellipse(px, py, pr * 1.18, pr * 0.88, 0, 0, Math.PI * 2)
        g.fill()
        // 瓜蒂
        g.fillStyle = dark ? 'rgba(42, 68, 36, 0.8)' : 'rgba(62, 88, 48, 0.5)'
        g.fillRect(px - 2.2, py - pr * 1.15, 4.4, pr * 0.35)
        // 发光三角眼与咧嘴
        g.fillStyle = 'rgba(254, 240, 138, 0.92)'
        g.beginPath()
        g.moveTo(px - pr * 0.52, py - pr * 0.12)
        g.lineTo(px - pr * 0.30, py - pr * 0.42)
        g.lineTo(px - pr * 0.12, py - pr * 0.12)
        g.moveTo(px + pr * 0.12, py - pr * 0.12)
        g.lineTo(px + pr * 0.30, py - pr * 0.42)
        g.lineTo(px + pr * 0.52, py - pr * 0.12)
        g.closePath()
        g.fill()
        g.beginPath()
        g.arc(px, py + pr * 0.14, pr * 0.46, 0.15 * Math.PI, 0.85 * Math.PI)
        g.fill()
      } else if (themeId === 'aurora') {
        // 北欧峡湾尖峰 + 冰湖 + 极地暖光营地帐篷与驯鹿剪影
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
        // 暖光三角帐篷
        const tx = w * 0.15
        const ty = h * 0.94
        const tg = g.createRadialGradient(tx, ty - 8, 0, tx, ty - 8, 28)
        tg.addColorStop(0, 'rgba(253, 224, 128, 0.45)')
        tg.addColorStop(1, 'rgba(253, 224, 128, 0)')
        g.fillStyle = tg
        g.beginPath()
        g.arc(tx, ty - 8, 28, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = dark ? 'rgba(251, 191, 36, 0.62)' : 'rgba(217, 119, 6, 0.36)'
        g.beginPath()
        g.moveTo(tx - 15, ty)
        g.lineTo(tx, ty - 20)
        g.lineTo(tx + 15, ty)
        g.closePath()
        g.fill()
        drawReindeerSilhouette(g, w * 0.86, h * 0.92, 0.85, dark ? 'rgba(10, 28, 36, 0.72)' : 'rgba(56, 108, 104, 0.34)', null)
      } else if (themeId === 'plumrain') {
        // 江南远山 + 黛瓦马头墙 + 单孔石拱桥与乌篷船
        drawRidge(g, w, h, h * 0.84, h * 0.085, 1.5, 1.4, dark ? `rgba(18, 30, 44, ${0.38 * a})` : `rgba(104, 126, 148, ${0.18 * a})`, null)
        g.fillStyle = dark ? 'rgba(14, 24, 34, 0.52)' : 'rgba(78, 96, 116, 0.22)'
        const steps = [[0, 0.86, 0.06], [0.06, 0.89, 0.05], [0.11, 0.92, 0.06], [0.84, 0.92, 0.05], [0.89, 0.88, 0.06], [0.95, 0.85, 0.05]]
        for (const [sx, sy, sw] of steps) g.fillRect(w * sx, h * sy, w * sw + 1, h * (1 - sy))
        // 江南石拱桥
        const bx = w * 0.22
        const by = h * 0.98
        g.beginPath()
        g.moveTo(bx - 42, by)
        g.quadraticCurveTo(bx, by - 34, bx + 42, by)
        g.lineTo(bx + 22, by)
        g.arc(bx, by, 22, 0, Math.PI, true)
        g.closePath()
        g.fill()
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
        // 中秋满月内隐约的玉兔剪影
        if (themeId === 'midautumn') {
          ctx.globalAlpha = dark ? 0.20 : 0.13
          ctx.fillStyle = '#8b6d28'
          ctx.beginPath()
          ctx.ellipse(mx - mr * 0.12, my + mr * 0.12, mr * 0.19, mr * 0.14, -0.3, 0, Math.PI * 2)
          ctx.arc(mx + mr * 0.06, my - mr * 0.02, mr * 0.11, 0, Math.PI * 2)
          ctx.ellipse(mx + mr * 0.02, my - mr * 0.24, mr * 0.04, mr * 0.15, -0.22, 0, Math.PI * 2)
          ctx.ellipse(mx + mr * 0.12, my - mr * 0.22, mr * 0.04, mr * 0.14, 0.18, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // ── 主题动态主角（零渐变分配，极低帧开销） ────────────────────────────
      if (scenicOn) {
        if (themeId === 'christmas') {
          // 1. 圣诞老人驾驯鹿雪橇飞跃夜空（带鲁道夫红鼻头与暖金星尘尾迹）
          const cycle = 28
          const phase = ((tSec + 6) % cycle) / cycle
          if (phase < 0.72) {
            const p = phase / 0.72
            const sx = -150 + p * (viewW + 300)
            const sy = viewH * 0.155 + Math.sin(p * Math.PI * 2.2) * (viewH * 0.032)
            const sc = Math.min(1.0, Math.max(0.68, viewW / 1450))
            const silCol = dark ? 'rgba(226, 240, 255, 0.56)' : 'rgba(56, 78, 106, 0.42)'
            ctx.save()
            // 暖金星尘尾迹（使用已缓存的 blob sprite）
            const goldBlob = getBlobSprite('254, 224, 138')
            for (let i = 1; i <= 6; i++) {
              const tx = sx - 36 * sc - i * 18 * sc
              const ty = sy + Math.sin((tSec * 3.2 - i * 0.6)) * 5 * sc
              const sr = (9 - i) * 1.4 * sc
              ctx.globalAlpha = (dark ? 0.42 : 0.26) * (1 - i / 7)
              ctx.drawImage(goldBlob, tx - sr, ty - sr, sr * 2, sr * 2)
            }
            ctx.globalAlpha = 1
            // 前方两只奔跑驯鹿
            drawReindeerSilhouette(ctx, sx + 56 * sc, sy - 4 * sc, 0.74 * sc, silCol, tSec * 7.5)
            drawReindeerSilhouette(ctx, sx + 92 * sc, sy - 7 * sc, 0.78 * sc, silCol, tSec * 7.5 + 1.4)
            // 领头驯鹿鲁道夫的发光红鼻头
            const rx = sx + (92 + 19) * sc
            const ry = sy + (-7 - 9.5) * sc
            ctx.globalAlpha = dark ? 0.85 : 0.65
            ctx.drawImage(getBlobSprite('248, 113, 113'), rx - 8 * sc, ry - 8 * sc, 16 * sc, 16 * sc)
            ctx.fillStyle = '#f87171'
            ctx.beginPath()
            ctx.arc(rx, ry, 2.2 * sc, 0, Math.PI * 2)
            ctx.fill()
            // 金色缰绳
            ctx.strokeStyle = dark ? 'rgba(253, 224, 71, 0.48)' : 'rgba(180, 112, 24, 0.36)'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(sx + 10 * sc, sy - 2 * sc)
            ctx.quadraticCurveTo(sx + 48 * sc, sy + 5 * sc, sx + 96 * sc, sy - 10 * sc)
            ctx.stroke()
            // 雪橇 + 礼物袋 + 圣诞老人剪影
            ctx.translate(sx, sy)
            ctx.scale(sc, sc)
            ctx.fillStyle = silCol
            ctx.strokeStyle = silCol
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(-24, 10)
            ctx.lineTo(14, 10)
            ctx.quadraticCurveTo(22, 10, 24, 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(-22, 6)
            ctx.lineTo(10, 6)
            ctx.quadraticCurveTo(16, 4, 14, -4)
            ctx.lineTo(-18, -4)
            ctx.quadraticCurveTo(-24, -2, -22, 6)
            ctx.closePath()
            ctx.fill()
            // 鼓鼓的礼物袋
            ctx.beginPath()
            ctx.arc(-11, -9, 8.5, 0, Math.PI * 2)
            ctx.fill()
            // 圣诞老人身体 + 头 + 尖顶绒球帽
            ctx.beginPath()
            ctx.arc(3, -8, 6.2, 0, Math.PI * 2)
            ctx.arc(4, -16, 4.2, 0, Math.PI * 2)
            ctx.moveTo(0, -18)
            ctx.lineTo(6, -26)
            ctx.lineTo(9, -18)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = dark ? 'rgba(248, 113, 113, 0.85)' : 'rgba(220, 38, 38, 0.65)'
            ctx.beginPath()
            ctx.arc(6.5, -26, 2.2, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()
          }
          // 2. 右下主圣诞树彩灯呼吸闪烁
          const treeCx = viewW * 0.905
          const treeH = Math.min(185, viewH * 0.24)
          const treeW = treeH * 0.56
          const treeTop = viewH * 0.99 - treeH
          const twinkle = [
            [-0.08, 0.24, '248, 113, 113', 0], [0.09, 0.28, '253, 224, 71', 1.2],
            [-0.17, 0.42, '96, 165, 250', 2.4], [0.16, 0.43, '253, 224, 71', 3.5],
            [-0.07, 0.63, '74, 222, 128', 4.6], [0.10, 0.62, '248, 113, 113', 5.2],
            [-0.12, 0.81, '253, 224, 71', 1.8], [0.27, 0.77, '74, 222, 128', 2.9],
          ]
          ctx.save()
          for (const [bx, by, rgb, ph] of twinkle) {
            const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + ph))
            ctx.globalAlpha = (dark ? 0.55 : 0.36) * pulse
            const r = 9
            ctx.drawImage(getBlobSprite(rgb), treeCx + treeW * bx - r, treeTop + treeH * by - r, r * 2, r * 2)
          }
          // 3. 左下圣诞木屋烟囱袅袅炊烟
          const hw = Math.min(72, viewW * 0.068)
          const hh = hw * 0.56
          const chimX = viewW * 0.115 + hw * 0.23
          const chimY = viewH * 0.99 - hh * 1.54
          const smokeSprite = getBlobSprite(dark ? '210, 228, 248' : '255, 255, 255')
          for (let i = 0; i < 3; i++) {
            const sp = (tSec * 0.28 + i / 3) % 1
            const px = chimX + Math.sin(sp * 5 + i) * 8 + sp * 14
            const py = chimY - sp * 42
            const sr = 6 + sp * 12
            ctx.globalAlpha = (dark ? 0.22 : 0.30) * Math.sin(sp * Math.PI)
            ctx.drawImage(smokeSprite, px - sr, py - sr, sr * 2, sr * 2)
          }
          ctx.restore()
        } else if (themeId === 'halloween') {
          // 骑扫帚的女巫剪影周期性掠过夜空与满月
          const cycle = 24
          const phase = ((tSec + 4) % cycle) / cycle
          if (phase < 0.65) {
            const p = phase / 0.65
            const wx = viewW + 70 - p * (viewW + 140)
            const wy = viewH * 0.145 + Math.sin(p * Math.PI * 2.5) * (viewH * 0.025)
            ctx.save()
            ctx.translate(wx, wy)
            ctx.fillStyle = dark ? 'rgba(20, 10, 34, 0.82)' : 'rgba(64, 42, 92, 0.58)'
            ctx.strokeStyle = ctx.fillStyle
            ctx.lineWidth = 1.8
            // 扫帚柄与帚尾
            ctx.beginPath()
            ctx.moveTo(-22, 6)
            ctx.lineTo(18, 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(16, 2)
            ctx.lineTo(28, -3)
            ctx.lineTo(27, 6)
            ctx.closePath()
            ctx.fill()
            // 女巫剪影 + 尖顶帽
            ctx.beginPath()
            ctx.moveTo(-4, 4)
            ctx.lineTo(8, 3)
            ctx.lineTo(4, -7)
            ctx.lineTo(-2, -7)
            ctx.closePath()
            ctx.fill()
            ctx.beginPath()
            ctx.arc(-1, -10, 3.2, 0, Math.PI * 2)
            ctx.moveTo(-7, -11)
            ctx.lineTo(5, -11)
            ctx.lineTo(1, -21)
            ctx.closePath()
            ctx.fill()
            ctx.restore()
          }
        } else if (themeId === 'autumn') {
          // 秋日人字形南飞大雁群
          const cycle = 30
          const p = (tSec % cycle) / cycle
          const gx = -80 + p * (viewW + 160)
          const gy = viewH * 0.21 + Math.sin(p * Math.PI * 2) * 14
          ctx.save()
          ctx.strokeStyle = dark ? 'rgba(251, 191, 128, 0.36)' : 'rgba(138, 66, 28, 0.32)'
          ctx.lineWidth = 1.5
          const birds = [[0, 0], [-14, -7], [-28, -13], [-15, 8], [-30, 15]]
          for (let i = 0; i < birds.length; i++) {
            const [dx, dy] = birds[i]
            const flap = Math.sin(tSec * 5.2 + i * 0.9) * 3.2
            ctx.beginPath()
            ctx.moveTo(gx + dx - 6, gy + dy - flap)
            ctx.quadraticCurveTo(gx + dx - 2, gy + dy - 2, gx + dx, gy + dy)
            ctx.quadraticCurveTo(gx + dx + 2, gy + dy - 2, gx + dx + 6, gy + dy - flap)
            ctx.stroke()
          }
          ctx.restore()
        } else if (themeId === 'qixi' || themeId === 'lunar') {
          // 3 盏缓慢升空的暖金孔明灯
          const lanternGlow = getBlobSprite('255, 190, 108')
          ctx.save()
          for (let i = 0; i < 3; i++) {
            const p = (tSec * 0.032 + i * 0.33) % 1
            const lx = viewW * (0.24 + i * 0.26) + Math.sin(tSec * 0.5 + i * 2) * 18
            const ly = viewH * (0.92 - p * 0.78)
            const fade = Math.sin(p * Math.PI)
            ctx.globalAlpha = (dark ? 0.34 : 0.22) * fade
            ctx.drawImage(lanternGlow, lx - 16, ly - 16, 32, 32)
            ctx.globalAlpha = (dark ? 0.62 : 0.42) * fade
            ctx.fillStyle = '#fde68a'
            ctx.fillRect(lx - 4, ly - 5, 8, 10)
          }
          ctx.restore()
        }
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

    // ── 热路径工具：每帧只解析一次的东西 ────────────────────────────────
    // 色串缓存、合成变换、样式写入去重、主题绘制器，都在这层一次性备好。
    const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v)
    // 只在值真的变了才写内联样式：每帧重复写入同一个值是浏览器样式重算的常见来源
    const STYLE_CACHE = new WeakMap()
    function setCss(el, prop, value) {
      let m = STYLE_CACHE.get(el)
      if (m === undefined) {
        m = {}
        STYLE_CACHE.set(el, m)
      }
      if (m[prop] === value) return
      m[prop] = value
      el.style[prop] = value
    }
    const RGB_TRIPLETS = new Map()
    function rgbTriplet(hex) {
      let v = RGB_TRIPLETS.get(hex)
      if (v === undefined) {
        const h = String(hex || '').replace('#', '')
        v = `${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}`
        RGB_TRIPLETS.set(hex, v)
      }
      return v
    }
    const STROKE_COLORS = new Map()
    function strokeColor(rgb) {
      let v = STROKE_COLORS.get(rgb)
      if (v === undefined) {
        v = `rgba(${rgb}, 1)`
        STROKE_COLORS.set(rgb, v)
      }
      return v
    }
    const clampAlpha = a => (a > 1 ? 1 : a < 0 ? 0 : a)
    function drawSprite(ctx, sprite, x, y, rot, sx, sy, a, base) {
      const cos = Math.cos(rot), sin = Math.sin(rot)
      const d = base.scale
      // save/restore 把变换与 alpha 一起兜住，画完自然回到基准坐标系；
      // 中间只发一次 setTransform，替掉原来的 translate+rotate+scale 三次调用。
      ctx.save()
      ctx.setTransform(cos * sx * d, sin * sx * d, -sin * sy * d, cos * sy * d, (x + base.ox) * d, (y + base.oy) * d)
      ctx.globalAlpha = clampAlpha(a)
      ctx.drawImage(sprite.c, -sprite.R, -sprite.R, sprite.R * 2, sprite.R * 2)
      ctx.restore()
    }
    // 光点是纯平移：不进 save/restore、也不碰变换矩阵（基准矩阵本来就是它要的坐标系），
    // 只把 alpha 设成绝对值再画，画完立刻回到 1。
    function drawGlowAt(ctx, sprite, x, y, a) {
      ctx.globalAlpha = clampAlpha(a)
      ctx.drawImage(sprite.c, x - sprite.R, y - sprite.R, sprite.R * 2, sprite.R * 2)
      ctx.globalAlpha = 1
    }
    const drawShapeAt = (ctx, kind, x, y, r, rot, flatten, rgb, a, base) =>
      drawSprite(ctx, getShapeSprite(kind, rgb, r), x, y, rot, 1, flatten, clamp01(a), base)
    const drawFlakeAt = (ctx, x, y, r, rot, rgb, a, style, base) =>
      drawSprite(ctx, getFlakeSprite(rgb, r, style), x, y, rot, 1, 1, clamp01(a), base)

    // 皮肤表里 77 处 rgba(...) 与本主题基准色同源，只存透明度，这里一次补齐。
    for (const skin of Object.values(THEME_SKINS)) {
      for (const mode of ['dark', 'light']) {
        const p = skin[mode]
        if (typeof p.accentSoft === 'number') p.accentSoft = `rgba(${rgbTriplet(p.accent)}, ${p.accentSoft})`
        if (typeof p.glassSurface === 'number') p.glassSurface = `rgba(${rgbTriplet(p.bgSurface)}, ${p.glassSurface})`
        if (typeof p.glassElevated === 'number') p.glassElevated = `rgba(${rgbTriplet(p.bgElevated)}, ${p.glassElevated})`
      }
    }

    // 指针柔光：按强调色深浅缓存一张预渲染光斑，替换每帧新建的径向渐变
    const pointerGlowCache = new Map()
    function getPointerGlow(rgb, dark) {
      const key = `${rgb}|${dark ? 1 : 0}`
      let s = pointerGlowCache.get(key)
      if (s) return s
      const R = 62
      const scale = 2
      const size = R * 2 * scale
      const c = document.createElement('canvas')
      c.width = c.height = size
      const g = c.getContext('2d')
      const grad = g.createRadialGradient(R * scale, R * scale, 0, R * scale, R * scale, R * scale)
      grad.addColorStop(0, `rgba(${rgb}, ${dark ? 0.16 : 0.11})`)
      grad.addColorStop(0.55, `rgba(${rgb}, ${dark ? 0.06 : 0.045})`)
      grad.addColorStop(1, `rgba(${rgb}, 0)`)
      g.fillStyle = grad
      g.fillRect(0, 0, size, size)
      s = { c, R }
      pointerGlowCache.set(key, s)
      return s
    }

    // 点击迸散与启动揭幕共用的形状精灵
    const BURST_SHAPE = {
      sakura: 'sakura',
      autumn: 'leaf',
      valentine: 'heart',
      newyear: 'sparkle',
      qixi: 'sparkle',
      aurora: 'sparkle',
      midautumn: 'osmanthus',
    }
    // 顶边装饰需要动画的主题（其余只在积雪/尺寸变化时重绘）
    const ANIMATED_TOP = new Set(['christmas', 'halloween', 'lunar', 'summer', 'newyear', 'valentine', 'midautumn', 'qixi', 'aurora', 'plumrain'])

    // 粒子绘制器 (ctx, f, alpha, near, tSec, palette, dark, baseTransform)
    const PARTICLE_DRAWERS = {
      winter(g, f, a, near, t, pal, dark, base) {
        const rgb = dark ? '238, 246, 255' : '148, 180, 214'
        if (f.layer >= 1 && f.variant >= 2) drawFlakeAt(g, f.x, f.y, f.r * 1.35, f.rot, rgb, a * 0.92, f.variant % 2, base)
        else drawGlowAt(g, getGlowSprite(rgb, f.r * 0.95), f.x, f.y, a * 0.85, base)
      },
      christmas(g, f, a, near, t, pal, dark, base) {
        const rgb = dark ? '242, 248, 255' : '152, 182, 214'
        if (f.variant <= 2) {
          if (f.layer >= 1 && f.variant === 2) drawFlakeAt(g, f.x, f.y, f.r * 1.3, f.rot, rgb, a * 0.88, 0, base)
          else drawGlowAt(g, getGlowSprite(rgb, f.r * 0.92), f.x, f.y, a * 0.82, base)
        } else {
          const warm = dark ? PARTICLE_PALETTES.christmasWarm.dark : PARTICLE_PALETTES.christmasWarm.light
          drawGlowAt(g, getGlowSprite(warm[f.variant - 3], f.r * 0.9), f.x, f.y, a * 0.72, base)
        }
      },
      halloween(g, f, a, near, t, pal, dark, base) {
        if (f.vy < 0 && f.r > 4.2) drawTinyBat(g, f.x, f.y, f.r, t * 7 + f.phase, dark, a * 0.85)
        else drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.78, base)
      },
      sakura(g, f, a, near, t, pal, base_) {
        drawShapeAt(g, 'sakura', f.x, f.y, f.r, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(t * 1.2 + f.phase)), pal[f.variant], a * 0.88, base_)
      },
      summer(g, f, a, near, t, pal, dark, base) {
        const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.5 + f.phase * 2))
        drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.85 + pulse * 0.35)), f.x, f.y, (a + near * 0.3) * pulse * 0.85, base)
      },
      autumn(g, f, a, near, t, pal, dark, base) {
        drawShapeAt(g, 'leaf', f.x, f.y, f.r, f.rot, 0.46 + 0.54 * Math.abs(Math.cos(t * 1.1 + f.phase)), pal[f.variant], a * 0.88, base)
      },
      newyear(g, f, a, near, t, pal, dark, base) {
        if (f.variant % 2 === 0) {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r, f.rot, 0.25 + 0.75 * Math.abs(Math.cos(t * 1.6 + f.phase)), pal[f.variant], a * 0.95, base)
        } else {
          const tw = 0.5 + 0.5 * Math.sin(t * 2.0 + f.phase * 2)
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.8 + tw * 0.45), 0, 1, pal[f.variant], a * (0.55 + tw * 0.5), base)
        }
      },
      valentine(g, f, a, near, t, pal, dark, base) {
        if (f.variant <= 2) {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(t * 1.0 + f.phase)), pal[f.variant], a * 0.82, base)
        } else {
          const pulse = 0.86 + 0.14 * Math.sin(t * 1.4 + f.phase * 2)
          drawShapeAt(g, 'heart', f.x, f.y, f.r * 0.82 * pulse, Math.sin(t * 0.9 + f.phase) * 0.35, 1, pal[f.variant], a * 0.78, base)
        }
      },
      midautumn(g, f, a, near, t, pal, dark, base) {
        if (f.layer >= 1) {
          drawShapeAt(g, 'osmanthus', f.x, f.y, f.r * 1.1, f.rot, 1, pal[f.variant], a * 0.86, base)
        } else {
          const pulse = 0.55 + 0.45 * Math.sin(t * 1.2 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * pulse * 0.75, base)
        }
      },
      lunar(g, f, a, near, t, pal, dark, base) {
        const tw = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + f.phase * 2))
        drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.9 + tw * 0.35)), f.x, f.y, a * (0.7 + tw * 0.35), base)
      },
      qixi(g, f, a, near, t, pal, dark, base) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.1 + f.phase * 2.6))
        if (f.layer === 2 && f.variant >= 3) {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.8 + tw * 0.45)), f.x, f.y, a * tw * 0.8, base)
        }
        if (f.layer === 2) drawSkyBridge(g, f.x, f.y + f.r * 3.2, f.r * 0.8, pal[0], a * 0.22)
      },
      aurora(g, f, a, near, t, pal, dark, base) {
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.9 + f.phase * 2.2))
        drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.9 + tw * 0.5)), f.x, f.y, (a * tw + near * 0.35) * 0.85, base)
      },
      plumrain(g, f, a, near, t, pal, dark, base) {
        // 雨丝是均匀色描边：用绝对 alpha + 缓存的颜色串，省掉 save/restore 与每粒子的 rgba 拼接
        g.globalAlpha = clamp01(a * 0.9)
        g.strokeStyle = strokeColor(pal[f.variant])
        g.lineWidth = Math.max(0.7, f.r * 0.42)
        const len = 10 + f.layer * 6
        g.beginPath()
        g.moveTo(f.x, f.y)
        g.lineTo(f.x - len * 0.30, f.y + len)
        g.stroke()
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
      let idleTimer = 0

      // 先清掉上一次运行残留的同 id 节点/样式，避免热重载后出现两套画布或两个开关按钮
      const cleanedNodes = cleanupStaleInjections()
      if (typeof window !== 'undefined') {
        const d = window.__dshSeasonDiag || (window.__dshSeasonDiag = {})
        d.cleaned = cleanedNodes
      }

      // 三块覆盖画布共享同一套「固定定位 + 不吃指针事件」基线，只有尺寸与 z 序不同
      const makeOverlay = (id, zIndex, extra) => {
        const c = document.createElement('canvas')
        c.id = id
        Object.assign(c.style, { position: 'fixed', pointerEvents: 'none', zIndex, display: 'none' }, extra)
        return c
      }
      const snowCanvas = makeOverlay('dsh-seasonal-particle-canvas', '2147483640', { inset: '0', width: '100vw', height: '100vh' })
      const frostCanvas = makeOverlay('dsh-seasonal-corner-canvas', '2147483641')
      const driftCanvas = makeOverlay('dsh-seasonal-top-canvas', '2147483642')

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

      function parseQuickPhrases(raw) {
        const list = String(raw || '')
          .split(/[,，、;\n]+/)
          .map(s => s.trim())
          .filter(Boolean)
          .slice(0, 5)
        return list.length > 0 ? list : ['开始', '继续']
      }

      let renderedQuickKey = ''
      function syncQuickActionButtons(prefs) {
        const phrases = parseQuickPhrases(prefs.quickPhrases)
        const key = phrases.join('\u0001')
        if (key === renderedQuickKey) return
        renderedQuickKey = key
        quickActionsEl.textContent = ''
        phrases.forEach(text => {
          const icon = text === '开始' ? '▶' : text === '继续' ? '⏭' : '⚡'
          const b = document.createElement('button')
          b.type = 'button'
          b.className = 'dsh-quick-btn'
          b.title = `一键发送「${text}」`
          b.textContent = `${icon} ${text}`
          b.addEventListener('click', e => {
            e.preventDefault()
            e.stopPropagation?.()
            b.setAttribute('data-fired', '1')
            setTimeout(() => b.removeAttribute('data-fired'), 320)
            sendQuickPrompt(text, cachedBoxEl)
          })
          quickActionsEl.appendChild(b)
        })
      }
      syncQuickActionButtons(getPrefs())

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
      // 视口 key 只在尺寸变化时重算，供氛围层/星空层/渐变缓存做失效判断
      let viewKey = `${Math.round(viewW)}x${Math.round(viewH)}`
      // 内存优先：高分屏把画布像素比压到 1.5（4K@2x 全屏画布约 33MB → 18MB），低功耗再降到 1
      const dprCap = () => (getPrefs().lowPower ? 1 : 1.5)
      let dpr = Math.min(window.devicePixelRatio || 1, dprCap())
      // 跨帧复用的渐变：新春暖光、突发上升气流
      let lunarWarm = null
      let lunarWarmKey = ''
      let surgeGlow = null
      let surgeGlowKey = ''

      const resizeSnow = () => {
        viewW = window.innerWidth
        viewH = window.innerHeight
        viewKey = `${Math.round(viewW)}x${Math.round(viewH)}`
        dpr = Math.min(window.devicePixelRatio || 1, dprCap())
        snowCanvas.width = Math.ceil(viewW * dpr)
        snowCanvas.height = Math.ceil(viewH * dpr)
      }
      resizeSnow()
      window.addEventListener('resize', resizeSnow)

      // 暂停时把画布后备存储缩到 1×1 并丢弃重缓存，恢复时按需重建
      let canvasesReleased = false
      function releaseCanvases() {
        if (canvasesReleased) return
        canvasesReleased = true
        for (const c of [snowCanvas, frostCanvas, driftCanvas]) {
          c.width = 1
          c.height = 1
        }
        starField = null
        ambient = undefined
        cachedFrostKey = ''
        bursts.length = 0
        meteors.length = 0
        if (typeof snowCanvas.getContext === 'function') {
          const g = snowCanvas.getContext('2d')
          if (g) g.clearRect(0, 0, 1, 1)
        }
        diag.memReleased = (diag.memReleased || 0) + 1
      }
      function restoreCanvases() {
        if (!canvasesReleased) return
        canvasesReleased = false
        resizeSnow()
        cachedFrostKey = ''
        driftDirty = true
      }
      const onVisibilityChange = () => {
        if (document.hidden) releaseCanvases()
        else if (typeof requestAnimationFrame === 'function' && !disposed && !idleTimer) {
          rafId = requestAnimationFrame(tick)
        }
      }
      if (typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', onVisibilityChange)
      }

      let activeThemeId = resolveEffectiveTheme(getPrefs().theme)
      let themeFade = 1
      let particles = []
      // 轻量运行时诊断（帧数 / 输入框扫描命中），排查「特效没出现」时可直接在控制台查看
      const diag = (window.__dshSeasonDiag = { frames: 0, scans: 0, found: 0, last: null, now: 0 })
      const DRIFT_BINS = 72
      const drift = new Float32Array(DRIFT_BINS)
      let driftCap = 7.5
      let driftDirty = true
      // 顶边装饰条含逐帧闪烁：限制到 ~30 FPS 重绘，肉眼无差别，省一半绘制
      let lastTopAt = 0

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
      // 锚点健康检查：找不到输入框时提速重试，长时间找不到就降频省电，并记录到 diag
      const anchorHealth = { hits: 0, misses: 0, lastHit: 0, lost: false, gap: 200 }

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
        fetch('/api/beautify/suggest', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ turns, sessionId: activeSessionId || '', model: prefs.ghostModel || '' }),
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
        if (prefs.safeMode === true || prefs.ghostSuggest === false || !boxVisible) {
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
        const active = prefs.enabled && prefs.safeMode !== true
        const label = active ? `${meta.icon} 隐藏特效` : `${meta.icon} ${prefs.safeMode ? '安全模式' : meta.name}`
        if (toggleBtn.textContent !== label) toggleBtn.textContent = label
        setCss(snowCanvas, 'display', active ? 'block' : 'none')
        if (!active) {
          setCss(frostCanvas, 'display', 'none')
          setCss(driftCanvas, 'display', 'none')
        } else {
          if (!prefs.frost) setCss(frostCanvas, 'display', 'none')
          if (!prefs.drift) setCss(driftCanvas, 'display', 'none')
        }
        // 效率工具（快捷按钮 / 幽灵提示词）与粒子开关解耦，仅在安全模式或自身关闭时隐藏
        if (prefs.safeMode === true || prefs.quickActions === false) {
          setCss(quickActionsEl, 'display', 'none')
        }
        if (prefs.safeMode === true || prefs.ghostSuggest === false) {
          cancelGhostFetch()
          hideGhostHint()
        }
      }

      // ── 全界面主题化：强调色、原生 token、启动操作层 ──────────────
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
      const themingStyle = ensureStyleTag('dsh-season-theming', THEMING_CSS)

      const nativeSkinStyle = ensureStyleTag('dsh-season-native-skin', '')
      let disposeNativeTokens = null

      let splashEl = null
      let splashTimers = []
      const startupFx = { active: false, t: 0, dur: 1.35, themeId: 'winter', rgb: '96, 165, 250', particles: [] }

      // 把滑杆工厂交给官方插槽（conversation.input.right）使用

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
      // applyTheming 每帧都被调用：prefs 对象没换、主题与明暗没变时直接返回，
      // 省掉每帧拼一次的几百字符 key 串（含壁纸 shortStableHash）。
      let themingPrefs = null
      let themingTheme = ''
      let themingDark = null
      let splashDecided = false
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
            const ret = themeSvc.overrideTokens('dsh-beautify', tokens)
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
        if (splashDecided && prefs === themingPrefs && themeId === themingTheme && dark === themingDark) return
        themingPrefs = prefs
        themingTheme = themeId
        themingDark = dark
        const root = document.documentElement
        const on = !!prefs.enabled && prefs.safeMode !== true
        const tint = on && prefs.tint !== false
        const nativeSkinOn = on && prefs.nativeSkin !== false
        const glassOn = nativeSkinOn && prefs.glass !== false
        const wpActive = on && !!isSafeWallpaperUrl(prefs.wallpaperUrl)
        const key = `${themeId}|${dark ? 1 : 0}|${tint}|${nativeSkinOn}|${glassOn}|${prefs.glassBlur}|${prefs.surfaceOpacity}|${prefs.customAccent || ''}|${prefs.uiFont || ''}|${prefs.codeFont || ''}|${prefs.fontSize || 0}|${wpActive ? (shortStableHash(prefs.wallpaperUrl) + ':' + prefs.wallpaperUrl.length + ':' + prefs.wallpaperDim + ':' + prefs.wallpaperBlur) : ''}`
        if (key !== themingKey) {
          themingKey = key
          const skinEntry = THEME_SKINS[themeId] || THEME_SKINS.winter
          const skinPal = dark ? skinEntry.dark : skinEntry.light
          const custom = /^#[0-9a-f]{6}$/i.test(String(prefs.customAccent || '').trim()) ? String(prefs.customAccent).trim() : ''
          const accent = custom || skinPal.accent || (THEME_MAP[themeId] || THEMES[1]).accent
          const hex = accent.replace('#', '')
          const rgb = rgbTriplet(accent)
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
          applyNativeSkin(themeId, dark, nativeSkinOn, glassOn, prefs)
          toggleBtn.style.borderColor = `rgba(${rgb}, 0.36)`
          toggleBtn.style.background = `rgba(${rgb}, 0.12)`
          toggleBtn.style.color = accent
        }
        if (!splashDecided) {
          splashDecided = true
          if (on && prefs.splash !== false) showSplash(themeId)
        }
      }
      function disposeTheming() {
        if (typeof disposeNativeTokens === 'function') {
          try { disposeNativeTokens() } catch {}
          disposeNativeTokens = null
        }
        themingStyle.remove()
        nativeSkinStyle.remove()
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

      function syncQuickActionsDock(prefs, visible, rect) {
        syncQuickActionButtons(prefs)
        if (prefs.safeMode !== true && prefs.quickActions !== false && visible && rect) {
          const rightRoom = viewW - (rect.left + rect.width)
          const btnCount = quickActionsEl.children ? quickActionsEl.children.length : 2
          const stackH = Math.max(32, btnCount * 30)
          if (rightRoom >= 86) {
            quickActionsEl.removeAttribute('data-dock')
            setCss(quickActionsEl, 'left', `${Math.round(rect.left + rect.width + 10)}px`)
            setCss(quickActionsEl, 'top', `${Math.round(rect.top + Math.max(0, (rect.height - stackH) / 2))}px`)
          } else {
            quickActionsEl.setAttribute('data-dock', 'top')
            const estW = Math.min(rect.width, Math.max(142, btnCount * 76))
            setCss(quickActionsEl, 'left', `${Math.max(8, Math.round(rect.left + rect.width - estW))}px`)
            setCss(quickActionsEl, 'top', `${Math.max(8, Math.round(rect.top - 34))}px`)
          }
          setCss(quickActionsEl, 'display', 'flex')
        } else {
          setCss(quickActionsEl, 'display', 'none')
        }
      }

      function syncEfficiencyTools(prefs, now) {
        if (prefs.safeMode === true || (prefs.quickActions === false && prefs.ghostSuggest === false)) {
          setCss(quickActionsEl, 'display', 'none')
          cancelGhostFetch()
          hideGhostHint()
          return
        }
        if (now - lastBoxScan < 220) return
        lastBoxScan = now
        if (now - lastDarkCheck > 600) {
          lastDarkCheck = now
          cachedDark = isDarkMode()
        }
        const box = findComposerBox()
        const rect = box ? box.getBoundingClientRect() : null
        const visible = Boolean(box && rect && isComposerVisible(box, rect))
        if (visible) cachedBoxEl = box
        syncQuickActionsDock(prefs, visible, rect)
        syncGhostHint(prefs, box, visible, now, cachedDark)
      }

      function tick(now) {
        if (disposed) return
        try {
          const livePrefs = getPrefs()
          const paused = livePrefs.enabled === false || livePrefs.safeMode === true || document.hidden
          if (paused) {
            // 关闭 / 安全模式 / 后台页：不再维持 60 FPS，并释放画布显存与缓存
            releaseCanvases()
            const themeId = resolveEffectiveTheme(livePrefs.theme)
            syncVisibility(livePrefs, themeId)
            // 仅关闭粒子特效（非安全模式、非后台页）时，快捷按钮与幽灵提示词仍独立工作
            if (!document.hidden && livePrefs.safeMode !== true) {
              syncEfficiencyTools(livePrefs, now)
            }
            // 空转 rAF 不绘制、不算帧；后台页由 Chromium 自身暂停 rAF，恢复时立刻续上
            rafId = requestAnimationFrame(tick)
            diag.paused = true
            return
          }
          restoreCanvases()
          diag.paused = false
          rafId = requestAnimationFrame(tick)
          frame(now)
        } catch (err) {
          frameErrors++
          if (frameErrors === 1) console.warn('[dsh-beautify] 渲染帧异常（已忽略，特效继续）：', err)
          if (frameErrors > 240) {
            frameErrors = 0
            frameSuspendedUntil = performance.now() + 1200
            diag.renderRecovery = (diag.renderRecovery || 0) + 1
            console.warn('[dsh-beautify] 连续渲染异常，暂停 1.2 秒后自动恢复')
          }
        }
      }

      let frameErrors = 0
      let frameSuspendedUntil = 0

      function frame(now) {
        if (frameSuspendedUntil && now < frameSuspendedUntil) return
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

        // 帧率统计始终运行（状态面板要读），只有“自适应画质”开启时才据此调粒子数
        perfAccum += rawDt
        perfFrames++
        if (perfFrames >= 90) {
          const avg = perfAccum / perfFrames
          perfAccum = 0
          perfFrames = 0
          diag.avgFrameMs = Math.round(avg * 10) / 10
          diag.fps = Math.round(1000 / Math.max(1, avg))
          if (prefs.adaptive !== false) {
            if (avg > 26) perfQuality = Math.max(0.45, perfQuality - 0.12)
            else if (avg < 18) perfQuality = Math.min(1, perfQuality + 0.06)
          } else if (perfQuality !== 1) {
            perfQuality = 1
          }
          diag.perfQuality = Math.round(perfQuality * 100)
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

        // 低内存设备（navigator.deviceMemory ≤ 4GB）自动压低同屏粒子上限
        const memTight = (typeof navigator !== 'undefined' && Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4)
        const densityCap = memTight ? 30 : 140
        const baseTarget = Math.max(10, Math.min(densityCap, Math.round(prefs.density || 58)))
        if (memTight) diag.memTight = true
        const surgeTarget = surgeI > 0 ? Math.round(baseTarget * (1 + 0.75 * surgeI)) : baseTarget
        syncParticles(Math.max(10, Math.round(surgeTarget * perfQuality)), themeId)
        const reduced = reduceMotionMQ && reduceMotionMQ.matches ? 0.35 : 1 // 尊重系统「减少动态效果」
        const speedMul = Math.max(0.3, Math.min(2.5, Number(prefs.speed) || 1.0)) * reduced * (1 + 1.7 * surgeI)
        const tSec = now / 1000

        if (now - lastBoxScan > anchorHealth.gap) {
          lastBoxScan = now
          const box = findComposerBox()
          diag.scans++
          diag.last = box ? `${Math.round(box.getBoundingClientRect().width)}x${Math.round(box.getBoundingClientRect().height)}` : 'null'
          if (box) diag.found++
          const rect = box ? box.getBoundingClientRect() : null
          const visible = box && rect && isComposerVisible(box, rect)
          if (visible) {
            anchorHealth.hits++
            anchorHealth.lastHit = now
            anchorHealth.misses = 0
            anchorHealth.gap = 200
            if (anchorHealth.lost) {
              anchorHealth.lost = false
              console.info('[dsh-beautify] 已重新定位输入框，角饰与快捷按钮恢复')
            }
          } else {
            anchorHealth.misses++
            const lostFor = now - (anchorHealth.lastHit || 0)
            if (!anchorHealth.lost && anchorHealth.misses >= 6 && lostFor > 2400) {
              anchorHealth.lost = true
              console.info('[dsh-beautify] 暂未定位到输入框：角饰/快捷按钮先暂停，会自动重试')
            }
            anchorHealth.gap = anchorHealth.lost ? (lostFor < 20000 ? 150 : 700) : 200
          }
          diag.anchor = anchorHealth.lost ? 'lost' : visible ? 'ok' : 'searching'
          diag.anchorHits = anchorHealth.hits
          diag.anchorMisses = anchorHealth.misses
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
              setCss(frostCanvas, 'left', `${rect.left}px`)
              setCss(frostCanvas, 'top', `${rect.top - padTop}px`)
              setCss(frostCanvas, 'display', 'block')
              const key = `${Math.ceil(rect.width * dpr)}x${Math.ceil(rect.height * dpr)}:${radii.map(n => Math.round(n)).join(',')}:${dark}:${themeId}`
              if (key !== cachedFrostKey) {
                cachedFrostKey = key
                renderCornerOverlay(frostCanvas, rect.width, rect.height, radii, dark, themeId)
                driftDirty = true
              }
            } else {
              setCss(frostCanvas, 'display', 'none')
            }
            if (prefs.drift) {
              setCss(driftCanvas, 'left', `${rect.left}px`)
              setCss(driftCanvas, 'top', `${rect.top - padTop}px`)
              setCss(driftCanvas, 'display', 'block')
            } else {
              setCss(driftCanvas, 'display', 'none')
            }
            syncQuickActionsDock(prefs, true, rect)
          } else {
            if (cachedBoxEl) {
              cachedBoxEl.classList?.remove('dsh-season-composer')
              cachedBoxEl = null
            }
            cachedBoxRect = null
            setCss(frostCanvas, 'display', 'none')
            setCss(driftCanvas, 'display', 'none')
            setCss(quickActionsEl, 'display', 'none')
          }
          syncGhostHint(prefs, box, visible, now, dark)
        }

        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        snowCtx.clearRect(0, 0, viewW, viewH)

        // 雪崩 / 骤雨时轻微镜头震动
        let shakeX = 0
        let shakeY = 0
        if (surgeCfg && surgeCfg.shake > 0 && surgeI > 0.05) {
          const amp = surgeCfg.shake * surgeI * (dark ? 3.2 : 2.2)
          shakeX = Math.sin(tSec * 41.3) * amp + Math.sin(tSec * 67.7) * amp * 0.4
          shakeY = Math.cos(tSec * 53.1) * amp * 0.55
          snowCtx.translate(shakeX, shakeY)
        }
        // 精灵绘制走 setTransform，基准位移要一并带上；每帧只建一个对象
        const baseTf = { scale: dpr, ox: shakeX, oy: shakeY }

        const windMul = prefs.wind == null ? 1 : Number(prefs.wind)
        const breeze = Math.sin(tSec * 0.35) * 10 * windMul
        const surgeGust = surgeCfg ? gustDir * (180 + 420 * surgeI) * windMul : 0
        const canAccumulate = themeId === 'winter' || themeId === 'christmas' || themeId === 'sakura' || themeId === 'autumn'

        // 背景氛围：先铺底色光雾，再叠加主题化的动态背景层
        if (prefs.ambient !== false) {
          const aKey = `${viewKey}:${themeId}`
          if (!ambient || ambient.key !== aKey) ambient = createAmbientState(viewW, viewH, themeId)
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
          // 渐变只与视口高度/明暗有关：缓存复用，不再每帧新建
          const warmKey = `${viewKey}:${dark ? 1 : 0}`
          if (warmKey !== lunarWarmKey) {
            lunarWarmKey = warmKey
            lunarWarm = snowCtx.createLinearGradient(0, viewH, 0, viewH * 0.35)
            lunarWarm.addColorStop(0, `rgba(248, 113, 60, ${dark ? 0.13 : 0.09})`)
            lunarWarm.addColorStop(0.45, `rgba(251, 191, 36, ${dark ? 0.05 : 0.035})`)
            lunarWarm.addColorStop(1, 'rgba(251, 191, 36, 0)')
          }
          snowCtx.fillStyle = lunarWarm
          snowCtx.fillRect(0, viewH * 0.35, viewW, viewH * 0.65)
        }

        // 星空层（按尺寸与主题缓存，仅做一次 drawImage）
        if (STARFIELD_DENSITY[themeId]) {
          const sfKey = `${viewKey}:${dark}:${themeId}`
          if (!starField || starField.key !== sfKey) starField = { key: sfKey, canvas: buildStarField(viewW, viewH, dark, themeId) }
          snowCtx.save()
          snowCtx.globalAlpha = 0.82 + 0.18 * Math.sin(tSec * 0.55)
          snowCtx.drawImage(starField.canvas, 0, 0, viewW, viewH)
          snowCtx.restore()
        }

        const palette = PARTICLE_PALETTES[themeId]
        const palList = palette ? (dark ? palette.dark : palette.light) : null
        const drawP = PARTICLE_DRAWERS[themeId]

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
            snowCtx.strokeStyle = strokeColor(palList[f.variant])
            snowCtx.globalAlpha = clamp01(aEff * 0.5 * surgeI)
            snowCtx.lineWidth = Math.max(0.8, f.r * 0.42)
            snowCtx.lineCap = 'round'
            snowCtx.beginPath()
            snowCtx.moveTo(f.x, f.y)
            snowCtx.lineTo(f.x - gustDir * tl, f.y - tl * 0.36)
            snowCtx.stroke()
            snowCtx.globalAlpha = 1
          }

          if (drawP) drawP(snowCtx, f, aEff, near, tSec, palList, dark, baseTf)
        }

        // 精灵绘制改选了变换矩阵与绝对 alpha，画完必须复位，后面的层才按 dpr 基准坐标继续画
        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        if (shakeX || shakeY) snowCtx.translate(shakeX, shakeY)
        snowCtx.globalAlpha = 1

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
              // 渐变本身不随强度变化：缓存一次，用 globalAlpha 承载强度
              const gKey = `${viewKey}:${surgeCfg.rgb}`
              if (gKey !== surgeGlowKey) {
                surgeGlowKey = gKey
                surgeGlow = snowCtx.createLinearGradient(0, viewH, 0, viewH * 0.55)
                surgeGlow.addColorStop(0, `rgba(${surgeCfg.rgb}, 1)`)
                surgeGlow.addColorStop(1, `rgba(${surgeCfg.rgb}, 0)`)
              }
              snowCtx.save()
              snowCtx.globalCompositeOperation = 'lighter'
              snowCtx.globalAlpha = 0.16 * surgeI
              snowCtx.fillStyle = surgeGlow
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
          const headRgb = themeId === 'aurora' ? '209, 250, 229' : themeId === 'qixi' ? '253, 230, 138' : '255, 246, 214'
          const tailLen = Math.hypot(m.vx, m.vy) * (m.len / 700)
          // 流星方向固定：渐变建在局部坐标里缓存一次，之后只换变换矩阵与 alpha
          if (m.gradLen !== tailLen || m.gradHead !== headRgb) {
            m.gradLen = tailLen
            m.gradHead = headRgb
            m.grad = snowCtx.createLinearGradient(0, 0, -tailLen, 0)
            m.grad.addColorStop(0, `rgba(${headRgb}, 1)`)
            m.grad.addColorStop(0.45, `rgba(${headRgb}, 0.32)`)
            m.grad.addColorStop(1, `rgba(${headRgb}, 0)`)
          }
          const mAng = Math.atan2(m.vy, m.vx)
          const mCos = Math.cos(mAng), mSin = Math.sin(mAng)
          snowCtx.setTransform(mCos * dpr, mSin * dpr, -mSin * dpr, mCos * dpr, (m.x + shakeX) * dpr, (m.y + shakeY) * dpr)
          snowCtx.globalAlpha = alpha
          snowCtx.strokeStyle = m.grad
          snowCtx.lineWidth = m.w
          snowCtx.lineCap = 'round'
          snowCtx.beginPath()
          snowCtx.moveTo(0, 0)
          snowCtx.lineTo(-tailLen, 0)
          snowCtx.stroke()
          snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
          if (shakeX || shakeY) snowCtx.translate(shakeX, shakeY)
          snowCtx.globalAlpha = alpha
          drawGlowingDot(snowCtx, m.x, m.y, 1.9, headRgb, alpha * 0.95)
          snowCtx.globalAlpha = 1
        }

        // 指针柔光与点击迸散
        if (prefs.interact !== false) {
          const accentRgb = rgbTriplet((THEME_MAP[themeId] || THEMES[1]).accent || '#60a5fa')
          if (pointer.active) {
            pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 14)
            pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 14)
            const glowR = 62 + Math.sin(tSec * 2.2) * 6
            // 预渲染光斑按半径缩放，省掉每帧一次径向渐变 + 三段 rgba 拼接
            const spr = getPointerGlow(accentRgb, dark)
            snowCtx.globalAlpha = 1
            snowCtx.drawImage(spr.c, pointer.x - glowR, pointer.y - glowR, glowR * 2, glowR * 2)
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
            const burstShape = BURST_SHAPE[themeId]
            const spokes = themeId === 'plumrain' ? 0 : 8
            for (let k = 0; k < spokes; k++) {
              const ang = (k / spokes) * Math.PI * 2 + b.t * 0.9
              const d = 8 + p * 38
              const bx = b.x + Math.cos(ang) * d
              const by = b.y + Math.sin(ang) * d
              if (themeId === 'winter' || themeId === 'christmas') {
                drawFlakeAt(snowCtx, bx, by, 2.6 * (1 - p * 0.45), ang + p * 2, accentRgb, fade * 0.9, k % 2, baseTf)
              } else if (burstShape) {
                drawShapeAt(snowCtx, burstShape, bx, by, 3.0 * (1 - p * 0.4), ang + p * 1.6, 1, accentRgb, fade * 0.9, baseTf)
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
            const suShape = BURST_SHAPE[startupFx.themeId]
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
                drawFlakeAt(snowCtx, sp.x, sp.y, sp.r * 1.15, sp.rot, sp.rgb, a, sp.variant % 2, baseTf)
              } else if (suShape) {
                drawShapeAt(snowCtx, suShape, sp.x, sp.y, sp.r * 1.15, sp.rot, 1, sp.rgb, a, baseTf)
              } else {
                drawGlowingDot(snowCtx, sp.x, sp.y, sp.r * 0.95, sp.rgb, a)
              }
            }
            snowCtx.restore()
          }
        }

        const animatedTop = ANIMATED_TOP.has(themeId)
        if (prefs.drift && cachedBoxRect && (driftDirty || (animatedTop && now - lastTopAt >= 33))) {
          lastTopAt = now
          drawTopAccent(cachedBoxRect, cachedBoxRect.radius, dark, themeId, tSec)
        }
      }

      rafId = requestAnimationFrame(tick)

      return () => {
        disposed = true
        cancelAnimationFrame(rafId)
        clearTimeout(idleTimer)
        idleTimer = 0
        window.removeEventListener('resize', resizeSnow)
        if (typeof document.removeEventListener === 'function') {
          document.removeEventListener('visibilitychange', onVisibilityChange)
        }
        releaseCanvases()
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
      currentPrefs = sanitizePrefs(next)
      savePrefs(currentPrefs)
      for (const fn of listeners) fn(currentPrefs)
    }

    function SettingsPage() {
      const [prefs, setPrefs] = useState(currentPrefs)
      const [upd, setUpd] = useState(lastUpdate)
      const [status, setStatus] = useState(() => collectRuntimeStatus())
      const [uiPlugins, setUiPlugins] = useState(null)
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
      // 运行时体检：每秒刷新一次（锚点 / 画布 / 滑杆 / token / 其它插件叠加层）
      useEffect(() => {
        let alive = true
        const timer = setInterval(() => { if (alive) setStatus(collectRuntimeStatus()) }, 1200)
        return () => { alive = false; clearInterval(timer) }
      }, [])
      // 插件级冲突探测：服务端只读扫描 profile 里的其它 bundle（5 分钟缓存）
      useEffect(() => {
        let alive = true
        let failed = false
        const load = async () => {
          try {
            const res = await fetch('/api/beautify/diagnostics', { cache: 'no-store' })
            if (!res.ok) {
              if (alive && !failed) { failed = true; setUiPlugins('unavailable') }
              return
            }
            const data = await res.json()
            if (alive && data && data.ok) {
              failed = false
              setUiPlugins(Array.isArray(data.plugins) ? data.plugins : [])
            } else if (alive && !failed) {
              failed = true
              setUiPlugins('unavailable')
            }
          } catch {
            if (alive && !failed) { failed = true; setUiPlugins('unavailable') }
          }
        }
        load()
        const timer = setInterval(load, 60000)
        return () => { alive = false; clearInterval(timer) }
      }, [])

      const rowStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px 14px',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle, rgba(128,128,128,0.2))',
        marginBottom: '8px',
      }
      const detailsStyle = {
        borderRadius: '10px',
        border: '1px solid var(--border-subtle, rgba(128,128,128,0.2))',
        padding: '10px 14px',
        marginBottom: '10px',
      }
      const summaryStyle = {
        cursor: 'pointer',
        fontWeight: 500,
        fontSize: '13.5px',
        userSelect: 'none',
        listStyle: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }

      const toggle = (key, title, desc) =>
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, title),
            desc ? h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, desc) : null,
          ),
          h('input', {
            type: 'checkbox',
            checked: !!prefs[key],
            onChange: e => updatePrefs({ ...prefs, [key]: e.target.checked }),
            style: { width: '16px', height: '16px', cursor: 'pointer', flex: '0 0 auto' },
          }),
        )

      const toggleGroup = (keys, title, desc) => {
        const checked = keys.some(k => !!prefs[k])
        return h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, title),
            desc ? h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, desc) : null,
          ),
          h('input', {
            type: 'checkbox',
            checked,
            onChange: e => {
              const patch = {}
              for (const k of keys) patch[k] = e.target.checked
              updatePrefs({ ...prefs, ...patch })
            },
            style: { width: '16px', height: '16px', cursor: 'pointer', flex: '0 0 auto' },
          }),
        )
      }

      const autoResolved = THEME_MAP[resolveAutoTheme()] || THEMES[1]
      const darkNow = isDarkMode()
      const intensityKey = prefs.density <= 42 ? 'soft' : prefs.density >= 82 ? 'rich' : 'standard'
      const intensityPresets = [
        { id: 'soft', label: '轻柔', density: 34, opacity: 0.72, speed: 0.85 },
        { id: 'standard', label: '标准', density: 58, opacity: 0.9, speed: 1.0 },
        { id: 'rich', label: '浓郁', density: 92, opacity: 1.0, speed: 1.15 },
      ]
      const selectRow = (key, title, desc, options) =>
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, title),
            desc ? h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, desc) : null,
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
            h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, `${title}：${fmt(prefs[key])}`),
            desc ? h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, desc) : null,
          ),
          h('input', {
            type: 'range', min, max, step, value: prefs[key],
            onChange: e => updatePrefs({ ...prefs, [key]: Number(e.target.value) }),
            style: { width: '140px' },
          }),
        )

      // 运行状态胶囊（借鉴 agy-beautify 的「锚点健康 + 冲突检测」面板）
      const chip = (label, tone, detail) => h('span', {
        key: `st-${label}`,
        title: detail || '',
        style: {
          display: 'inline-flex', alignItems: 'center', gap: '5px',
          padding: '3px 9px', borderRadius: '999px', fontSize: '11.5px',
          border: `1px solid ${tone === 'ok' ? 'rgba(74,222,128,0.45)' : tone === 'warn' ? 'rgba(251,191,36,0.5)' : 'rgba(148,163,184,0.4)'}`,
          background: tone === 'ok' ? 'rgba(74,222,128,0.10)' : tone === 'warn' ? 'rgba(251,191,36,0.12)' : 'rgba(148,163,184,0.10)',
          color: tone === 'ok' ? '#4ade80' : tone === 'warn' ? '#fbbf24' : 'inherit',
          opacity: tone === 'idle' ? 0.7 : 1,
        },
      },
        h('span', {
          style: {
            width: '6px', height: '6px', borderRadius: '50%',
            background: tone === 'ok' ? '#4ade80' : tone === 'warn' ? '#fbbf24' : '#94a3b8',
          },
        }),
        label,
      )
      const anchorLabel = status.anchor === 'ok' ? '输入框锚点 · 正常' : status.anchor === 'lost' ? '输入框锚点 · 未找到' : '输入框锚点 · 搜索中'
      const tokenLabel = status.themeTokens === 'applied' ? '主题 token · 已接管' : status.themeTokens === 'error' ? '主题 token · 覆盖失败' : status.themeTokens === 'off' ? '主题 token · 已关闭' : '主题 token · 未接入'
      const statusCard = h('div', {
        key: 'runtime-status',
        style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px', marginBottom: '14px' },
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
          h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '运行状态自检'),
          h('div', { style: { fontSize: '11.5px', opacity: 0.55 } }, `已渲染 ${status.frames} 帧 · 清理残留 ${status.cleaned} 处`),
        ),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
          chip(anchorLabel, status.anchor === 'ok' ? 'ok' : status.anchor === 'lost' ? 'warn' : 'idle', '输入框找不到时角饰/快捷按钮会暂停并自动重试'),
          chip(status.canvasOk ? '粒子画布 · 正常' : '粒子画布 · 缺失', status.canvasOk ? 'ok' : 'warn', '#dsh-seasonal-particle-canvas'),
          chip(tokenLabel, status.themeTokens === 'applied' ? 'ok' : status.themeTokens === 'error' ? 'warn' : 'idle', '通过 ctx.theme.overrideTokens 接管 --dsw-alias-*'),
          status.fps ? chip(`${status.fps} FPS · 画质 ${status.perfQuality}%`, status.fps >= 50 ? 'ok' : status.fps >= 30 ? 'idle' : 'warn', `平均每帧 ${status.avgFrameMs} ms（自适应会按此降粒子）`) : null,
          status.foreignOverlays > 0 ? chip(`其它插件样式叠加 · ${status.foreignOverlays}`, 'warn', '检测到非本插件注入的全局主题样式，可能互相覆盖') : chip('无其它主题样式冲突', 'ok'),
          uiPlugins == null
            ? chip('界面类插件 · 检测中', 'idle')
            : uiPlugins === 'unavailable'
              ? chip('界面类插件 · 检测不可用', 'idle', '服务端诊断接口未就绪时（例如只加载了客户端半边）')
              : uiPlugins.length > 0
              ? chip(`界面类插件 · ${uiPlugins.length}`, 'warn', uiPlugins.map(p => `${p.name}${p.version ? '@' + p.version : ''}${p.profile ? '（' + p.profile + '）' : ''}：${p.tags.join(' / ')}${p.evidenceFile ? ' [' + p.evidenceFile + ']' : ''}`).join('\n'))
              : chip('界面类插件 · 仅本插件', 'ok', 'profile 里没有其它同时改界面的第三方插件'),
        ),
        h('div', { style: { fontSize: '11px', opacity: 0.45 } },
          '排查提示：控制台执行 window.__dshSeasonDiag 可看到锚点命中、滑杆来源与 token 状态。',
        ),
      )

      return h('div', { style: { padding: '20px', maxWidth: '660px' } },
        h('h2', { style: { fontSize: '18px', fontWeight: 600, marginBottom: '6px' } }, '✨ 季节与节日特效'),
        h('p', { style: { fontSize: '13px', opacity: 0.72, marginBottom: '14px' } },
          `当前自动匹配：${autoResolved.icon} ${autoResolved.name} · 快捷键 Ctrl+Shift+S 一键开关`,
        ),
        upd.state === 'available' ? h('div', {
          style: {
            ...rowStyle,
            borderColor: 'rgba(251, 191, 36, 0.5)',
            background: 'rgba(251, 191, 36, 0.08)',
            marginBottom: '12px',
          },
        },
          h('div', { style: { fontSize: '12.5px' } },
            h('span', { style: { color: '#fbbf24', fontWeight: 600 } }, `🆕 发现新版本 v${upd.version}`),
            upd.notes ? h('div', { style: { opacity: 0.8, marginTop: '2px' } }, upd.notes.length > 90 ? upd.notes.slice(0, 90) + '…' : upd.notes) : null,
          ),
          upd.page ? h('a', { href: upd.page, target: '_blank', rel: 'noopener noreferrer', style: { color: '#60a5fa', fontSize: '12.5px', flex: '0 0 auto' } }, '查看更新 →') : null,
        ) : null,
        THEME_GROUPS.map(group => {
          const items = THEMES.filter(t => t.group === group)
          if (!items.length) return null
          return h('div', { key: `g-${group}`, style: { marginBottom: '12px' } },
            h('div', { style: { fontSize: '12px', letterSpacing: '0.06em', opacity: 0.55, margin: '0 0 6px 2px' } }, group),
            h('div', {
              style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: '8px',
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
                    padding: '9px 11px',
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
                  h('div', { style: { fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' } },
                    h('span', { style: { width: '7px', height: '7px', borderRadius: '50%', background: theme.accent, boxShadow: `0 0 8px ${theme.accent}`, flex: '0 0 auto' } }),
                    h('span', null, shownName),
                    active ? h('span', { style: { marginLeft: 'auto', fontSize: '11px', opacity: 0.85, color: theme.accent } }, '使用中') : null,
                  ),
                  h('div', {
                    style: {
                      display: 'flex', height: '6px', borderRadius: '999px', overflow: 'hidden',
                      marginTop: '6px', border: '1px solid rgba(128,128,128,0.22)',
                    },
                  }, swatches.map((c, si) => h('span', { key: si, style: { flex: si === 3 ? '0.65' : '1', background: c } }))),
                  h('div', { style: { fontSize: '11px', opacity: 0.66, marginTop: '4px', lineHeight: 1.4 } },
                    isAuto ? `当前：${autoResolved.name}（${autoResolved.icon}）` : theme.desc,
                  ),
                )
              }),
            ),
          )
        }),

        // ── 核心高频项（精简主面板） ──
        toggle('enabled', '开启主题特效', '全窗口季节粒子、背景氛围与意境画卷'),
        toggleGroup(['nativeSkin', 'tint'], '全界面主题换肤', '背景、侧边栏、输入框、强调色与滚动条随所选主题自动配色'),
        h('div', { style: rowStyle },
          h('div', null,
            h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '特效强度'),
            h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, '一键切换粒子数量、透明度与飘动节奏'),
          ),
          h('div', { style: { display: 'flex', gap: '6px', flex: '0 0 auto' } },
            intensityPresets.map(p => h('button', {
              key: p.id,
              type: 'button',
              onClick: () => updatePrefs({ ...prefs, density: p.density, opacity: p.opacity, speed: p.speed }),
              style: {
                padding: '4px 11px', borderRadius: '999px', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
                border: intensityKey === p.id ? '1px solid var(--dsh-accent, #60a5fa)' : '1px solid var(--border-subtle, rgba(128,128,128,0.3))',
                background: intensityKey === p.id ? 'var(--dsh-accent-soft, rgba(96,165,250,0.16))' : 'transparent',
                color: intensityKey === p.id ? 'var(--dsh-accent, #60a5fa)' : 'inherit',
              },
            }, p.label)),
          ),
        ),
        h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
            h('div', null,
              h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '自定义壁纸'),
              h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, '支持本地图片或 https 链接，铺在毛玻璃界面之下'),
            ),
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
              h('label', {
                style: {
                  padding: '4px 11px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px',
                  border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))',
                  background: 'var(--dsh-accent-soft, rgba(128,168,224,0.12))',
                },
              },
                '🖼️ 本地图片',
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
                      console.warn('[dsh-beautify] 加载本地壁纸失败：', err)
                    }
                  },
                }),
              ),
              prefs.wallpaperUrl ? h('button', {
                type: 'button',
                onClick: () => updatePrefs({ ...prefs, wallpaperUrl: '' }),
                style: { padding: '4px 10px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px' },
              }, '清除') : null,
            ),
          ),
          h('input', {
            type: 'text',
            value: /^data:/i.test(prefs.wallpaperUrl || '') ? '' : (prefs.wallpaperUrl || ''),
            placeholder: /^data:/i.test(prefs.wallpaperUrl || '') ? '已使用本地图片壁纸（可粘贴 https:// 链接覆盖）' : '或粘贴 https:// 壁纸图片链接',
            onChange: e => updatePrefs({ ...prefs, wallpaperUrl: e.target.value.trim() }),
            style: { width: '100%', padding: '5px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px', boxSizing: 'border-box' },
          }),
          prefs.wallpaperUrl ? h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '2px' } },
            h('label', { style: { fontSize: '12px', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px' } },
              `暗化遮罩：${Math.round(Number(prefs.wallpaperDim) * 100)}%`,
              h('input', { type: 'range', min: 0, max: 0.85, step: 0.05, value: prefs.wallpaperDim, onChange: e => updatePrefs({ ...prefs, wallpaperDim: Number(e.target.value) }) }),
            ),
            h('label', { style: { fontSize: '12px', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px' } },
              `背景模糊：${Math.round(Number(prefs.wallpaperBlur))}px`,
              h('input', { type: 'range', min: 0, max: 20, step: 1, value: prefs.wallpaperBlur, onChange: e => updatePrefs({ ...prefs, wallpaperBlur: Number(e.target.value) }) }),
            ),
          ) : null,
        ),
        h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' } },
            h('div', null,
              h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '快捷推进按钮（关闭特效仍可用）'),
              h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, '输入框旁一键填入并发送，推进任务免打字'),
            ),
            h('input', {
              type: 'checkbox',
              checked: !!prefs.quickActions,
              onChange: e => updatePrefs({ ...prefs, quickActions: e.target.checked }),
              style: { width: '16px', height: '16px', cursor: 'pointer', flex: '0 0 auto' },
            }),
          ),
          prefs.quickActions ? h('input', {
            type: 'text',
            value: prefs.quickPhrases != null ? prefs.quickPhrases : '开始, 继续',
            placeholder: '用逗号分隔最多 5 条短语，例如：开始, 继续, 跑测试并提交',
            onChange: e => updatePrefs({ ...prefs, quickPhrases: e.target.value }),
            style: { width: '100%', padding: '5px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px', boxSizing: 'border-box' },
          }) : null,
        ),
        toggle('ghostSuggest', '任务结束后幽灵提示词（OMP 风格）', '空输入框显示半透明建议：Tab 补全 · Enter 发送 · → 切换 · Esc 隐藏（关闭特效仍可用）'),

        // ── 折叠：高级外观与特效微调（精简版） ──
        h('details', { style: detailsStyle },
          h('summary', { style: summaryStyle },
            h('span', null, '🎛️ 高级外观与特效微调'),
            h('span', { style: { fontSize: '11.5px', opacity: 0.55 } }, '毛玻璃 · 强调色 · 字体 · 省电'),
          ),
          h('div', { style: { marginTop: '10px' } },
            h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' } },
                h('div', null,
                  h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '毛玻璃与面板通透度'),
                  h('div', { style: { fontSize: '12px', opacity: 0.68, marginTop: '2px' } }, '输入框与悬浮层叠加毛玻璃模糊并透出背景'),
                ),
                h('input', {
                  type: 'checkbox',
                  checked: !!prefs.glass,
                  onChange: e => updatePrefs({ ...prefs, glass: e.target.checked }),
                  style: { width: '16px', height: '16px', cursor: 'pointer', flex: '0 0 auto' },
                }),
              ),
              prefs.glass ? h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } },
                h('label', { style: { fontSize: '12px', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px' } },
                  `模糊度：${Math.round(Number(prefs.glassBlur))}px`,
                  h('input', { type: 'range', min: 0, max: 24, step: 1, value: prefs.glassBlur, onChange: e => updatePrefs({ ...prefs, glassBlur: Number(e.target.value) }) }),
                ),
                h('label', { style: { fontSize: '12px', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '4px' } },
                  `不透明度：${Math.round(Number(prefs.surfaceOpacity) * 100)}%`,
                  h('input', { type: 'range', min: 0.55, max: 1.0, step: 0.03, value: prefs.surfaceOpacity, onChange: e => updatePrefs({ ...prefs, surfaceOpacity: Number(e.target.value) }) }),
                ),
              ) : null,
            ),
            h('div', { style: rowStyle },
              h('div', null,
                h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, `自定义强调色：${prefs.customAccent || '跟随主题'}`),
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                h('input', {
                  type: 'color',
                  value: /^#[0-9a-f]{6}$/i.test(prefs.customAccent || '') ? prefs.customAccent : ((THEME_MAP[resolveEffectiveTheme(prefs.theme)] || THEMES[1]).accent),
                  onChange: e => updatePrefs({ ...prefs, customAccent: e.target.value }),
                  style: { width: '30px', height: '24px', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 },
                }),
                prefs.customAccent ? h('button', {
                  type: 'button',
                  onClick: () => updatePrefs({ ...prefs, customAccent: '' }),
                  style: { padding: '3px 8px', borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '11.5px' },
                }, '重置') : null,
              ),
            ),
            h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '8px' } },
              h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '字体与字号'),
              h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '8px', alignItems: 'center' } },
                h('select', {
                  title: '界面正文字体',
                  value: prefs.uiFont || 'default',
                  onChange: e => updatePrefs({ ...prefs, uiFont: e.target.value }),
                  style: { padding: '5px 8px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit' },
                }, UI_FONT_PRESETS.map(o => h('option', { key: o.id, value: o.id, style: { background: darkNow ? '#181c26' : '#ffffff', color: darkNow ? '#eef2f8' : '#18202c' } }, o.name))),
                h('select', {
                  title: '代码等宽字体',
                  value: prefs.codeFont || 'default',
                  onChange: e => updatePrefs({ ...prefs, codeFont: e.target.value }),
                  style: { padding: '5px 8px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit' },
                }, CODE_FONT_PRESETS.map(o => h('option', { key: o.id, value: o.id, style: { background: darkNow ? '#181c26' : '#ffffff', color: darkNow ? '#eef2f8' : '#18202c' } }, o.name))),
                h('label', { style: { fontSize: '11.5px', opacity: 0.8, display: 'flex', flexDirection: 'column', gap: '2px' } },
                  `字号：${Number(prefs.fontSize) >= 12 ? `${Math.round(Number(prefs.fontSize))}px` : '默认'}`,
                  h('input', { type: 'range', min: 0, max: 18, step: 1, value: prefs.fontSize, onChange: e => updatePrefs({ ...prefs, fontSize: Number(e.target.value) }) }),
                ),
              ),
            ),
            toggleGroup(['frost', 'drift', 'ambient', 'scenic', 'interact'], '装饰、意境画卷与鼠标交互', '输入框霜花/彩灯、13 套远景剪影及鼠标柔光涟漪'),
            toggleGroup(['splash', 'surge'], '启动揭幕与突发特效', '启动极光幕布与定时雪崩/花瓣暴风（Ctrl+Shift+A 手动触发）'),
            prefs.ghostSuggest ? h('div', { style: { ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: '6px' } },
              h('div', { style: { fontWeight: 500, fontSize: '13.5px' } }, '幽灵提示词指定模型（可选）'),
              h('input', {
                type: 'text',
                value: prefs.ghostModel || '',
                placeholder: '留空自动选择默认/最快模型，或填 provider/model',
                onChange: e => updatePrefs({ ...prefs, ghostModel: e.target.value.trim() }),
                style: { width: '100%', padding: '5px 8px', borderRadius: '8px', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px', boxSizing: 'border-box' },
              }),
            ) : null,
            toggleGroup(['lowPower'], '省电模式（30 FPS + 自适应降粒子）', '笔记本省电，掉帧时自动减少粒子'),
            toggle('safeMode', '安全模式', '一键静默所有粒子、壁纸、换肤、快捷按钮与幽灵提示'),
            h('div', { style: { marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' } },
              h('button', {
                type: 'button',
                onClick: () => updatePrefs({ ...DEFAULT_PREFS }),
                style: { padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px' },
              }, '恢复默认'),
              h('button', {
                type: 'button',
                onClick: () => {
                  if (!prefs.enabled) updatePrefs({ ...prefs, enabled: true })
                  if (typeof triggerActiveSurge === 'function') triggerActiveSurge()
                },
                style: { padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))', background: 'var(--dsh-accent-soft, rgba(128,168,224,0.12))', color: 'inherit', fontSize: '12px' },
              }, '⚡ 突发特效'),
              h('button', {
                type: 'button',
                onClick: () => {
                  if (!prefs.enabled) updatePrefs({ ...prefs, enabled: true })
                  if (typeof triggerActiveSplash === 'function') triggerActiveSplash()
                },
                style: { padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--dsh-accent-border, rgba(128,168,224,0.35))', background: 'transparent', color: 'inherit', fontSize: '12px' },
              }, '✨ 预览启动'),
            ),
          ),
        ),

        // ── 折叠：运行诊断与在线更新 ──
        h('details', { style: detailsStyle },
          h('summary', { style: summaryStyle },
            h('span', null, `🩺 运行自检与在线更新（v${PLUGIN_VERSION}）`),
            h('span', { style: { fontSize: '11.5px', opacity: 0.55 } }, status.fps ? `${status.fps} FPS` : '点击展开'),
          ),
          h('div', { style: { marginTop: '10px' } },
            statusCard,
            h('div', { style: { ...rowStyle, marginBottom: 0, flexWrap: 'wrap' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } },
                h('button', {
                  type: 'button',
                  disabled: upd.state === 'checking',
                  onClick: runCheck,
                  style: { padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', border: '1px solid var(--border-subtle, rgba(128,128,128,0.3))', background: 'transparent', color: 'inherit', fontSize: '12px' },
                }, upd.state === 'checking' ? '检查中…' : '检查更新'),
                h('label', { style: { fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' } },
                  h('input', { type: 'checkbox', checked: !!prefs.autoCheck, onChange: e => updatePrefs({ ...prefs, autoCheck: e.target.checked }) }),
                  '每天启动时自动检查',
                ),
              ),
              upd.state === 'latest' ? h('span', { style: { fontSize: '12px', color: '#4ade80' } }, `✅ 已是最新（v${upd.version}）`) : null,
              upd.state === 'error' ? h('span', { style: { fontSize: '12px', color: '#f87171' } }, `⚠️ ${upd.message}`) : null,
            ),
          ),
        ),

        // 同一个插件的第二块功能：上下文自动压缩。与上面的季节特效共用这一个设置页。
        h(ContextCompactBlock),
      )
    }

    // ── 上下文自动压缩：作曲栏胶囊 + 本设置页里的压缩区块 ────────────────────
    // 数据全部来自 Host 半边（/api/beautify/context*）：阈值、冷却与调度都在那边，
    // 页面关掉也照样按阈值压缩；这里的 useProjection 只用来做零延迟的本行读数，
    // 拿不到时退回 Host 轮询值。
    const CONTEXT_API = '/api/beautify/context'
    const CONTEXT_STYLE_ID = 'dsh-beautify-context'

    function fmtTokens(value) {
      const n = Number(value)
      if (!Number.isFinite(n) || n <= 0) return '0'
      if (n < 1000) return String(Math.round(n))
      if (n < 1e6) return `${Math.round(n / 100) / 10}K`
      return `${Math.round(n / 10000) / 100}M`
    }

    function fmtContextError(code) {
      const raw = String(code || '').trim()
      if (!raw) return '未知错误'
      const map = {
        busy: '会话正在处理中，请稍后再试',
        'busy-inflight': '该会话正在压缩中',
        'session-not-live': '当前会话未激活',
        'compaction-unavailable': '压缩服务未就绪',
        'no-session': '未取到会话 ID',
        network: '无法连接 Host 服务',
        'bad-json': '服务返回格式异常',
        changed: '会话刚更新，请稍后重试',
        summary: '摘要生成失败',
        AbortError: '压缩超时已取消',
        'http-404': 'Host 服务未加载（请重启 DeepSeek Harness）',
        'http-409': '会话状态冲突',
      }
      return map[raw] || raw
    }

    function cwdLabel(cwd) {
      const s = String(cwd || '').replace(/[\\/]+$/, '')
      if (!s) return ''
      const parts = s.split(/[\\/]/)
      return parts[parts.length - 1] || s
    }

    async function contextFetch(path, body) {
      const init = body === undefined
        ? { cache: 'no-store' }
        : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
      let res = null
      try {
        res = await fetch(CONTEXT_API + path, init)
      } catch {
        return { ok: false, error: 'network' }
      }
      let data = null
      try { data = await res.json() } catch {}
      if (!res || !res.ok) {
        return { ok: false, error: (data && data.error) || `http-${res ? res.status : '?'}` }
      }
      return data || { ok: false, error: 'bad-json' }
    }

    const CONTEXT_FALLBACK_CONFIG = {
      enabled: false,
      threshold: 0.75,
      cooldownSec: 180,
      minTokens: 20000,
      skipSubagents: true,
      showDock: true,
    }

    // 共享上下文状态 store：胶囊与设置页共用一次轮询，任一端修改配置/触发压缩立即同步，
    // 且页面切到后台（document.hidden）时自动暂停轮询，回到前台立刻刷新。
    const contextStore = {
      data: null,
      error: '',
      subs: new Map(), // fn -> pollMs
      timer: 0,
      intervalMs: 0,
      inflight: null,
      reqSeq: 0,
      visBound: false,
    }

    function emitContextStore() {
      const snap = { data: contextStore.data, error: contextStore.error }
      for (const fn of contextStore.subs.keys()) {
        try { fn(snap) } catch {}
      }
    }

    function applyContextConfigPatch(nextConfig) {
      if (!nextConfig || typeof nextConfig !== 'object') return
      contextStore.reqSeq += 1
      contextStore.error = ''
      contextStore.data = {
        ...(contextStore.data || { ok: true, sessions: [], engine: {} }),
        ok: true,
        config: { ...CONTEXT_FALLBACK_CONFIG, ...(contextStore.data && contextStore.data.config), ...nextConfig },
      }
      emitContextStore()
    }

    function refreshContextStatus(force) {
      if (!force && typeof document !== 'undefined' && document.hidden) return Promise.resolve(contextStore.data)
      if (!force && contextStore.inflight) return contextStore.inflight
      const seq = ++contextStore.reqSeq
      const req = contextFetch('')
        .then(data => {
          if (seq !== contextStore.reqSeq) return contextStore.data
          if (data && data.ok) {
            contextStore.data = data
            contextStore.error = ''
            emitContextStore()
          } else {
            contextStore.error = (data && data.error) || 'network'
            emitContextStore()
          }
          return contextStore.data
        })
        .finally(() => {
          if (contextStore.inflight === req) contextStore.inflight = null
        })
      contextStore.inflight = req
      return req
    }

    function onContextVisibilityChange() {
      if (typeof document !== 'undefined' && !document.hidden && contextStore.subs.size > 0) {
        void refreshContextStatus(true)
      }
    }

    function syncContextStorePolling() {
      if (contextStore.subs.size === 0) {
        if (contextStore.timer) { clearInterval(contextStore.timer); contextStore.timer = 0 }
        contextStore.intervalMs = 0
        if (contextStore.visBound && typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onContextVisibilityChange)
          contextStore.visBound = false
        }
        return
      }
      let minMs = 8000
      for (const ms of contextStore.subs.values()) {
        if (ms > 0 && ms < minMs) minMs = ms
      }
      if (!contextStore.visBound && typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', onContextVisibilityChange)
        contextStore.visBound = true
      }
      if (contextStore.intervalMs !== minMs || !contextStore.timer) {
        if (contextStore.timer) clearInterval(contextStore.timer)
        contextStore.intervalMs = minMs
        contextStore.timer = setInterval(() => { void refreshContextStatus(false) }, minMs)
      }
    }

    /** Subscribe to the shared host snapshot; returns `[status, reload, error]`. */
    function useContextStatus(pollMs) {
      const [snap, setSnap] = useState(() => ({ data: contextStore.data, error: contextStore.error }))
      useEffect(() => {
        const listener = next => setSnap(next)
        contextStore.subs.set(listener, pollMs || 8000)
        syncContextStorePolling()
        void refreshContextStatus(true)
        return () => {
          contextStore.subs.delete(listener)
          syncContextStorePolling()
        }
      }, [pollMs])
      return [snap.data, () => { void refreshContextStatus(true) }, snap.error]
    }

    function useTimedNote(durationMs) {
      const [note, setNoteState] = useState('')
      const timerRef = useRef(0)
      const clear = () => {
        if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = 0 }
      }
      const setNote = (text, ms) => {
        clear()
        setNoteState(text || '')
        const ttl = ms == null ? (durationMs || 4500) : ms
        if (text && ttl > 0) {
          timerRef.current = setTimeout(() => {
            timerRef.current = 0
            setNoteState('')
          }, ttl)
        }
      }
      useEffect(() => clear, [])
      return [note, setNote]
    }

    function readPressure(pressure) {
      if (!pressure) return null
      const used = Number(pressure.projectedTokens != null ? pressure.projectedTokens : pressure.pressureTokens)
      const cap = Number(pressure.contextWindow)
      if (!Number.isFinite(used) || !Number.isFinite(cap) || cap <= 0) return null
      return { used, cap, ratio: used / cap, percent: Math.min(100, Math.round((used / cap) * 100)) }
    }

    /** Composer-dock pill: live occupancy, threshold marker, auto toggle, one-click compact. */
    function ContextDockPanel(props) {
      const sessionId = props && props.sessionId ? String(props.sessionId) : ''
      if (sessionId) activeSessionId = sessionId
      // 会话作用域插槽总会注入 useProjection，且该引用在挂载期内不变：
      // 这里的条件调用不会改变 hooks 顺序。
      const project = props && typeof props.useProjection === 'function' ? props.useProjection : null
      const live = project ? readPressure(project('contextPressure')) : null
      const [status, reload] = useContextStatus(8000)
      const [busy, setBusy] = useState(false)
      const [note, setNote] = useTimedNote(4500)
      const seenAutoRef = useRef(0)

      const config = (status && status.config) || { enabled: false, threshold: 0.75, showDock: true }
      const rows = status && Array.isArray(status.sessions) ? status.sessions : []
      const row = sessionId ? rows.find(item => item.id === sessionId) : null

      // 后台自动压缩完成后，在胶囊上短暂提示本次节省的条目与 token 数
      useEffect(() => {
        const compact = row && row.lastCompact
        if (!compact || compact.reason !== 'auto' || !compact.at) return
        if (seenAutoRef.current === 0) {
          seenAutoRef.current = compact.at
          return
        }
        if (compact.at > seenAutoRef.current) {
          seenAutoRef.current = compact.at
          setNote(`已自动压缩 ${compact.shadowed} 条 · 省 ${fmtTokens(compact.tokens)}`, 5500)
        }
      }, [row && row.lastCompact && row.lastCompact.at])

      if (!status && !live) return null
      if (config.showDock === false) return null

      const threshold = Math.max(0.3, Math.min(0.98, Number(config.threshold) || 0.75))
      const shown = live || (row && Number.isFinite(row.used)
        ? { used: row.used, cap: row.contextWindow, ratio: row.ratio || 0, percent: Math.min(100, Math.round((row.ratio || 0) * 100)) }
        : null)
      const percent = shown ? shown.percent : 0
      const ratio = shown ? shown.ratio : 0
      const tone = !shown ? 'idle' : ratio >= 0.92 ? 'hot' : ratio >= threshold ? 'warn' : 'ok'
      const isCompacting = busy || Boolean(row && row.inflight)
      const isGenerating = Boolean(row && row.idle === false)

      const toggleAuto = () => {
        const next = !config.enabled
        setBusy(true)
        contextFetch('/config', { enabled: next })
          .then(result => {
            if (result && result.ok) {
              if (result.config) applyContextConfigPatch(result.config)
              setNote(next ? '自动压缩已开启' : '自动压缩已关闭')
              reload()
            } else {
              setNote(`保存失败：${fmtContextError(result && result.error)}`, 5000)
            }
          })
          .finally(() => setBusy(false))
      }
      const compactHere = () => {
        if (!sessionId) {
          setNote('未取到会话 ID')
          return
        }
        setBusy(true)
        contextFetch('/compact', { sessionId })
          .then(result => {
            if (result && result.ok) {
              setNote(result.compact
                ? `已压缩 ${result.compact.shadowed} 条 · 约 ${fmtTokens(result.compact.tokens)} tokens`
                : '没有可压缩的历史', 5000)
            } else {
              setNote(fmtContextError(result && result.error), 5000)
            }
            reload()
          })
          .finally(() => setBusy(false))
      }

      return h('div', { className: 'dsh-ctx-dock', 'data-tone': tone },
        h('span', { className: 'dsh-ctx-dock-title' }, '上下文'),
        h('div', {
          className: 'dsh-ctx-dock-track',
          title: `自动阈值 ${Math.round(threshold * 100)}%`,
          role: 'img',
          'aria-label': `上下文占用 ${percent}%`,
        },
          h('i', { className: 'dsh-ctx-dock-fill', style: { width: `${percent}%` } }),
          h('b', { className: 'dsh-ctx-dock-mark', style: { left: `${Math.round(threshold * 100)}%` } }),
        ),
        h('span', { className: 'dsh-ctx-dock-num' }, shown ? `${percent}%` : '—'),
        shown ? h('span', { className: 'dsh-ctx-dock-figures' }, `${fmtTokens(shown.used)} / ${fmtTokens(shown.cap)}`) : null,
        h('button', {
          type: 'button',
          className: `dsh-ctx-dock-chip${config.enabled ? ' is-on' : ''}`,
          disabled: busy,
          onClick: toggleAuto,
          title: config.enabled
            ? `自动压缩已开启：占用超过 ${Math.round(threshold * 100)}% 且会话空闲时压缩`
            : '开启自动压缩（可在「设置 → ✨ 季节特效 · 上下文」里调整阈值）',
        }, config.enabled ? `自动 ${Math.round(threshold * 100)}%` : '自动关闭'),
        h('button', {
          type: 'button',
          className: 'dsh-ctx-dock-chip dsh-ctx-dock-compact',
          disabled: isCompacting || !sessionId || isGenerating,
          onClick: compactHere,
          title: isCompacting
            ? '正在压缩当前会话…'
            : isGenerating
              ? '会话正在生成中，空闲后可压缩'
              : '立即压缩当前会话',
        }, isCompacting ? '压缩中…' : isGenerating ? '生成中' : '压缩'),
        note ? h('span', { className: 'dsh-ctx-dock-note', title: note }, note) : null,
      )
    }

    /** Settings block inside ✨ 季节特效: threshold controls, engine state, live sessions. */
    function ContextCompactBlock() {
      const [status, reload, loadError] = useContextStatus(5000)
      const [thresholdDraft, setThresholdDraft] = useState(null)
      const [cooldownDraft, setCooldownDraft] = useState(null)
      const [minTokensDraft, setMinTokensDraft] = useState(null)
      const [busy, setBusy] = useState(false)
      const [note, setNote] = useTimedNote(4500)
      const sliderTimerRef = useRef(0)
      const config = (status && status.config) || CONTEXT_FALLBACK_CONFIG

      useEffect(() => () => {
        if (sliderTimerRef.current) clearTimeout(sliderTimerRef.current)
      }, [])

      const save = (patch, onDone) => {
        setBusy(true)
        setNote('保存中…', 0)
        contextFetch('/config', patch)
          .then(result => {
            if (result && result.ok) {
              if (result.config) applyContextConfigPatch(result.config)
              setNote(result.saved === false ? '已生效，但写入磁盘失败（重启后会丢失）' : '已保存', 3500)
              if (onDone) onDone()
              reload()
            } else {
              setNote(`保存失败：${fmtContextError(result && result.error)}`, 5000)
            }
          })
          .finally(() => setBusy(false))
      }

      const commitThreshold = value => {
        if (sliderTimerRef.current) { clearTimeout(sliderTimerRef.current); sliderTimerRef.current = 0 }
        if (value == null) return
        setThresholdDraft(null)
        save({ threshold: value })
      }

      const onThresholdChange = e => {
        const val = Number(e.target.value) / 100
        setThresholdDraft(val)
        if (sliderTimerRef.current) clearTimeout(sliderTimerRef.current)
        sliderTimerRef.current = setTimeout(() => commitThreshold(val), 320)
      }

      const commitCooldown = () => {
        if (cooldownDraft == null) return
        const n = Number(cooldownDraft)
        if (!Number.isFinite(n)) { setCooldownDraft(null); return }
        save({ cooldownSec: n }, () => setCooldownDraft(null))
      }

      const commitMinTokens = () => {
        if (minTokensDraft == null) return
        const n = Number(minTokensDraft)
        if (!Number.isFinite(n)) { setMinTokensDraft(null); return }
        save({ minTokens: n }, () => setMinTokensDraft(null))
      }

      const compactRow = sessionId => {
        setBusy(true)
        contextFetch('/compact', { sessionId })
          .then(result => {
            if (result && result.ok) {
              setNote(result.compact ? `已压缩 ${result.compact.shadowed} 条 · 约 ${fmtTokens(result.compact.tokens)} tokens` : '没有可压缩的历史', 5000)
            } else {
              setNote(`压缩失败：${fmtContextError(result && result.error)}`, 5000)
            }
            reload()
          })
          .finally(() => setBusy(false))
      }

      const enabled = Boolean(config && config.enabled)
      const showDock = !config || config.showDock !== false
      const thresholdVal = Math.max(0.3, Math.min(0.98, thresholdDraft != null ? thresholdDraft : (Number(config && config.threshold) || 0.75)))
      const thresholdPct = Math.round(thresholdVal * 100)
      const cooldownVal = cooldownDraft != null ? cooldownDraft : String(config && config.cooldownSec != null ? config.cooldownSec : 180)
      const minTokensVal = minTokensDraft != null ? minTokensDraft : String(config && config.minTokens != null ? config.minTokens : 20000)
      const engine = (status && status.engine) || {}
      const rows = (status && Array.isArray(status.sessions)) ? status.sessions : []
      const last = engine.lastTrigger

      return h('div', { className: 'dsh-ctx-block' },
        h('h3', { className: 'dsh-ctx-h3' }, '⚡ 上下文自动压缩'),
        h('p', { className: 'dsh-ctx-p' },
          '上下文占用达到阈值且会话空闲时，通过官方 ',
          h('code', null, '/compact'),
          ' 链路自动压缩较早历史，保留最近对话。',
        ),

        h('div', { className: 'dsh-ctx-card' },
          h('div', { className: 'dsh-ctx-rowline' },
            h('div', null,
              h('div', { className: 'dsh-ctx-label' }, '自动压缩'),
              h('div', { className: 'dsh-ctx-desc' }, 'Host 侧每 4 秒巡检，关掉页面也生效'),
            ),
            h('button', {
              type: 'button',
              className: `dsh-ctx-switch${enabled ? ' is-on' : ''}`,
              disabled: busy,
              onClick: () => save({ enabled: !enabled }),
            }, enabled ? '已开启' : '已关闭'),
          ),
          h('div', { className: 'dsh-ctx-rowline' },
            h('div', null,
              h('div', { className: 'dsh-ctx-label' }, `触发阈值：${thresholdPct}%`),
              h('div', { className: 'dsh-ctx-desc' }, '占用比例达到该阈值时提前压缩（最低 30%）'),
            ),
            h('input', {
              type: 'range', min: 30, max: 98, step: 1,
              value: thresholdPct,
              className: 'dsh-ctx-range',
              onChange: onThresholdChange,
              onPointerUp: () => { if (thresholdDraft != null) commitThreshold(thresholdDraft) },
              onPointerCancel: () => { if (thresholdDraft != null) commitThreshold(thresholdDraft) },
              onBlur: () => { if (thresholdDraft != null) commitThreshold(thresholdDraft) },
              onKeyUp: () => { if (thresholdDraft != null) commitThreshold(thresholdDraft) },
            }),
          ),
          h('div', { className: 'dsh-ctx-rowline' },
            h('div', null,
              h('div', { className: 'dsh-ctx-label' }, '输入框上方显示胶囊'),
              h('div', { className: 'dsh-ctx-desc' }, '展示实时占用条、阈值刻度与一键压缩按钮'),
            ),
            h('button', {
              type: 'button',
              className: `dsh-ctx-switch${showDock ? ' is-on' : ''}`,
              disabled: busy,
              onClick: () => save({ showDock: !showDock }),
            }, showDock ? '显示中' : '已隐藏'),
          ),
          !status && loadError ? h('div', { className: 'dsh-ctx-note', style: { display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24' } },
            h('span', null, `⚠️ ${fmtContextError(loadError)}`),
            h('button', { type: 'button', className: 'dsh-ctx-tbtn', onClick: reload }, '重试'),
          ) : null,
          note ? h('div', { className: 'dsh-ctx-note' }, note) : null,
        ),

        h('details', { className: 'dsh-ctx-more' },
          h('summary', { className: 'dsh-ctx-more-sum' },
            h('span', null, '更多压缩参数'),
            h('span', { style: { opacity: 0.55 } }, `冷却 ${Number(cooldownVal) || 0}s · 最小 ${fmtTokens(Number(minTokensVal) || 0)}`),
          ),
          h('div', { className: 'dsh-ctx-card', style: { marginTop: '8px' } },
            h('div', { className: 'dsh-ctx-rowline' },
              h('div', null,
                h('div', { className: 'dsh-ctx-label' }, `冷却间隔：${Number(cooldownVal) || 0} 秒`),
                h('div', { className: 'dsh-ctx-desc' }, '同一会话两次自动压缩的最小间隔（20–3600 秒）'),
              ),
              h('input', {
                type: 'number', min: 20, max: 3600, step: 10,
                className: 'dsh-ctx-input',
                value: cooldownVal,
                disabled: busy,
                onChange: e => setCooldownDraft(e.target.value),
                onBlur: commitCooldown,
                onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); commitCooldown() } },
              }),
            ),
            h('div', { className: 'dsh-ctx-rowline' },
              h('div', null,
                h('div', { className: 'dsh-ctx-label' }, `最小占用：${fmtTokens(Number(minTokensVal) || 0)} tokens`),
                h('div', { className: 'dsh-ctx-desc' }, '低于该占用不自动压缩，避免切碎短对话'),
              ),
              h('input', {
                type: 'number', min: 0, max: 2000000, step: 5000,
                className: 'dsh-ctx-input',
                value: minTokensVal,
                disabled: busy,
                onChange: e => setMinTokensDraft(e.target.value),
                onBlur: commitMinTokens,
                onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); commitMinTokens() } },
              }),
            ),
            h('div', { className: 'dsh-ctx-rowline' },
              h('div', null,
                h('div', { className: 'dsh-ctx-label' }, '跳过子智能体'),
                h('div', { className: 'dsh-ctx-desc' }, '子智能体 / 侧对话默认不参与自动压缩'),
              ),
              h('button', {
                type: 'button',
                className: `dsh-ctx-switch${config && config.skipSubagents !== false ? ' is-on' : ''}`,
                disabled: busy,
                onClick: () => save({ skipSubagents: !(config && config.skipSubagents !== false) }),
              }, config && config.skipSubagents !== false ? '已开启' : '已关闭'),
            ),
          ),
        ),

        h('div', { className: 'dsh-ctx-chips' },
          h('span', { className: `dsh-ctx-chip${engine.compactionAvailable ? '' : ' is-warn'}` },
            engine.compactionAvailable ? '压缩服务 · 就绪' : '压缩服务 · 缺失'),
          h('span', { className: 'dsh-ctx-chip' }, `会话 · ${rows.length}`),
          last ? h('span', { className: `dsh-ctx-chip${last.ok ? '' : ' is-warn'}` },
            `上次 · ${last.reason === 'auto' ? '自动' : '手动'}${last.ok ? '成功' : '失败：' + fmtContextError(last.error)}`) : null,
        ),

        rows.length > 0 ? h('div', { className: 'dsh-ctx-section-title' }, '实时会话') : null,
        rows.length === 0
          ? null
          : h('div', { className: 'dsh-ctx-table' }, rows.map(row => {
            const pct = row.ratio != null ? Math.min(100, Math.max(0, Math.round(row.ratio * 100))) : 0
            const dirName = cwdLabel(row.cwd)
            const idTip = row.cwd ? `${row.id}\n${row.cwd}` : row.id
            return h('div', { className: 'dsh-ctx-trow', key: row.id },
              h('div', { className: 'dsh-ctx-tname', title: idTip },
                dirName ? h('span', { className: 'dsh-ctx-tcwd' }, dirName) : null,
                h('code', { className: 'dsh-ctx-tid' }, row.id.slice(0, 8)),
              ),
              h('div', { className: 'dsh-ctx-tbar' },
                h('i', { style: { width: `${pct}%` } }),
                h('b', { style: { left: `${thresholdPct}%` } }),
              ),
              h('span', { className: 'dsh-ctx-tpct' }, row.ratio != null ? `${Math.round(row.ratio * 100)}%` : '—'),
              h('span', { className: 'dsh-ctx-tmeta' },
                row.origin ? `子会话 · ${row.origin}` : row.idle ? '空闲' : '生成中',
                row.lastCompact ? ` · 上次 ${row.lastCompact.shadowed} 条` : '',
                row.lastError ? ` · ${fmtContextError(row.lastError)}` : '',
              ),
              h('button', {
                type: 'button',
                className: 'dsh-ctx-tbtn',
                disabled: busy || row.inflight || !row.idle,
                onClick: () => compactRow(row.id),
                title: row.idle ? '立即压缩这个会话' : '会话正在生成，等它空闲',
              }, row.inflight ? '进行中' : '压缩'),
            )
          })),
      )
    }

    const CONTEXT_CSS = `
.dsh-ctx-dock { display: flex; align-items: center; gap: 8px; min-height: 24px; padding: 2px 4px 4px; font: 11.5px/1.4 system-ui, -apple-system, "Microsoft YaHei", sans-serif; color: var(--dsw-alias-fg-secondary, rgba(148, 163, 184, 0.92)); }
.dsh-ctx-dock-title { opacity: 0.72; letter-spacing: 0.02em; }
.dsh-ctx-dock-track { position: relative; width: 118px; height: 5px; border-radius: 999px; background: rgba(148, 163, 184, 0.22); overflow: visible; }
.dsh-ctx-dock-fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: var(--dsh-accent, #60a5fa); transition: width 220ms ease, background 220ms ease; }
.dsh-ctx-dock[data-tone="warn"] .dsh-ctx-dock-fill { background: #fbbf24; }
.dsh-ctx-dock[data-tone="hot"] .dsh-ctx-dock-fill { background: #f87171; }
.dsh-ctx-dock-mark { position: absolute; top: -2px; width: 1.5px; height: 9px; border-radius: 1px; background: currentColor; opacity: 0.6; }
.dsh-ctx-dock-num { min-width: 30px; font-variant-numeric: tabular-nums; font-weight: 600; color: inherit; }
.dsh-ctx-dock-figures { opacity: 0.62; font-variant-numeric: tabular-nums; }
.dsh-ctx-dock-chip { appearance: none; height: 20px; padding: 0 8px; border-radius: 999px; cursor: pointer; font-size: 11px; font-weight: 600; color: var(--dsh-accent, #60a5fa); background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.14)); border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.34)); transition: background 140ms ease, opacity 140ms ease; }
.dsh-ctx-dock-chip.is-on { background: var(--dsh-accent, #60a5fa); color: #fff; border-color: transparent; }
.dsh-ctx-dock-chip:disabled { opacity: 0.5; cursor: default; }
.dsh-ctx-dock-note { opacity: 0.72; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px; }
.dsh-ctx-block { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border-subtle, rgba(128, 128, 128, 0.22)); font-family: system-ui, -apple-system, "Microsoft YaHei", sans-serif; }
.dsh-ctx-h3 { font-size: 15.5px; font-weight: 600; margin: 0 0 6px; }
.dsh-ctx-p { font-size: 13px; opacity: 0.72; line-height: 1.7; margin: 0 0 16px; }
.dsh-ctx-p code, .dsh-ctx-foot code { font-family: ui-monospace, Consolas, monospace; font-size: 12px; padding: 1px 5px; border-radius: 5px; background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.14)); }
.dsh-ctx-card { border: 1px solid var(--border-subtle, rgba(128, 128, 128, 0.22)); border-radius: 12px; padding: 6px 14px; }
.dsh-ctx-rowline { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 0; border-bottom: 1px solid rgba(128, 128, 128, 0.14); }
.dsh-ctx-rowline:last-of-type { border-bottom: none; }
.dsh-ctx-label { font-size: 13.5px; font-weight: 500; }
.dsh-ctx-desc { font-size: 12px; opacity: 0.66; margin-top: 2px; }
.dsh-ctx-switch { appearance: none; min-width: 74px; height: 26px; padding: 0 12px; border-radius: 999px; cursor: pointer; font-size: 12px; font-weight: 600; color: inherit; background: rgba(148, 163, 184, 0.16); border: 1px solid rgba(148, 163, 184, 0.3); }
.dsh-ctx-switch.is-on { background: var(--dsh-accent, #60a5fa); color: #fff; border-color: transparent; }
.dsh-ctx-switch:disabled { opacity: 0.55; cursor: default; }
.dsh-ctx-range { width: 190px; accent-color: var(--dsh-accent, #60a5fa); }
.dsh-ctx-input { width: 108px; padding: 5px 8px; border-radius: 8px; font-size: 12.5px; color: inherit; background: transparent; border: 1px solid var(--border-subtle, rgba(128, 128, 128, 0.3)); }
.dsh-ctx-note { font-size: 12px; padding: 8px 0 12px; color: var(--dsh-accent, #60a5fa); }
.dsh-ctx-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 14px 0 4px; }
.dsh-ctx-chip { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; border: 1px solid rgba(148, 163, 184, 0.34); background: rgba(148, 163, 184, 0.1); }
.dsh-ctx-chip.is-warn { border-color: rgba(251, 191, 36, 0.5); background: rgba(251, 191, 36, 0.12); color: #fbbf24; }
.dsh-ctx-section-title { font-size: 12px; letter-spacing: 0.06em; opacity: 0.55; margin: 16px 0 8px 2px; }
.dsh-ctx-empty { font-size: 12.5px; opacity: 0.6; padding: 10px 2px; }
.dsh-ctx-table { display: flex; flex-direction: column; gap: 2px; }
.dsh-ctx-trow { display: grid; grid-template-columns: 128px 140px 44px 1fr auto; align-items: center; gap: 10px; padding: 7px 2px; }
.dsh-ctx-tname { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.dsh-ctx-tcwd { font-size: 12px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-ctx-tid { font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; opacity: 0.62; }
.dsh-ctx-tbar { position: relative; height: 5px; border-radius: 999px; background: rgba(148, 163, 184, 0.22); }
.dsh-ctx-tbar i { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: var(--dsh-accent, #60a5fa); }
.dsh-ctx-tbar b { position: absolute; top: -2px; width: 1.5px; height: 9px; background: currentColor; opacity: 0.5; }
.dsh-ctx-tpct { font-size: 11.5px; font-variant-numeric: tabular-nums; }
.dsh-ctx-tmeta { font-size: 11.5px; opacity: 0.62; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-ctx-tbtn { appearance: none; height: 22px; padding: 0 10px; border-radius: 999px; cursor: pointer; font-size: 11.5px; font-weight: 600; color: var(--dsh-accent, #60a5fa); background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.14)); border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.34)); }
.dsh-ctx-tbtn:disabled { opacity: 0.45; cursor: default; }
.dsh-ctx-more { margin-top: 10px; }
.dsh-ctx-more-sum { display: flex; align-items: center; justify-content: space-between; cursor: pointer; font-size: 12.5px; font-weight: 500; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--border-subtle, rgba(128, 128, 128, 0.2)); list-style: none; user-select: none; }
.dsh-ctx-foot { font-size: 12px; opacity: 0.6; line-height: 1.7; margin: 18px 0 0; }
`

    const inject = ['slots']


    // ── 注入物管理：样式去重 + 僵尸残留清理（借鉴 agy-beautify 的 hot-reload 去重/残留清理） ──
    const MANAGED_NODE_IDS = [
      'dsh-seasonal-particle-canvas',
      'dsh-seasonal-corner-canvas',
      'dsh-seasonal-top-canvas',
      'dsh-seasonal-quick-actions',
      'dsh-seasonal-ghost-hint',
      'dsh-season-toggle-btn',
    ]
    const MANAGED_STYLE_IDS = [
      'dsh-season-theming',
      'dsh-season-native-skin',
      // 上下文压缩面板样式：热重载后按 id 去重
      'dsh-beautify-context',
      // 已移除的推理滑杆样式表：保留 id 以便清理旧版本残留
      'dsh-season-effort-slider',
    ]

    function ensureStyleTag(id, css) {
      let el = document.getElementById(id)
      if (el && el.tagName !== 'STYLE') { el.remove(); el = null }
      if (!el) {
        el = document.createElement('style')
        el.id = id
        el.setAttribute('data-dsh-plugin', 'dsh-beautify')
        document.head.appendChild(el)
      }
      if (css != null && el.textContent !== css) el.textContent = css
      return el
    }

    // 插件热重载 / 上次异常退出后，可能留下重复的画布、按钮与样式；这里按 id 清一遍
    function cleanupStaleInjections() {
      let removed = 0
      for (const id of MANAGED_NODE_IDS) {
        const nodes = document.querySelectorAll('#' + id)
        for (let i = 0; i < nodes.length; i++) { nodes[i].remove(); removed++ }
      }
      for (const id of MANAGED_STYLE_IDS) {
        const nodes = document.querySelectorAll('#' + id)
        for (let i = 1; i < nodes.length; i++) { nodes[i].remove(); removed++ }
      }
      return removed
    }

    // 运行时体检：给设置面板与排查用（锚点 / 画布 / 滑杆 / token / 其它插件叠加层）
    function collectRuntimeStatus() {
      const host = typeof window !== 'undefined' ? window : null
      const d = (host && host.__dshSeasonDiag) || {}
      let foreignOverlays = 0
      try {
        for (const el of document.querySelectorAll('style')) {
          if (el.getAttribute('data-dsh-plugin') === 'dsh-beautify') continue
          const sid = el.id || ''
          if (MANAGED_STYLE_IDS.indexOf(sid) >= 0) continue
          const text = el.textContent || ''
          if (text.length < 400) continue
          // 只算“真正的主题级注入”：插件标记的 style，或确实定义了全局 token 的样式表。
          // 单纯读取 var(--background) 的组件样式不算冲突（否则误报满天飞）。
          const pluginTagged = el.hasAttribute('data-plugin') || el.hasAttribute('data-plugin-css') || /plugin/i.test(sid)
          const definesGlobalTokens = /(^|[;{])\s*--(?:dsw|dsh|background|foreground|accent)[a-z0-9-]*\s*:/i.test(text)
          if (pluginTagged || definesGlobalTokens) foreignOverlays++
        }
      } catch {}
      let canvasOk = false
      try { canvasOk = !!document.getElementById('dsh-seasonal-particle-canvas') } catch {}
      return {
        anchor: d.anchor || 'unknown',
        anchorHits: d.anchorHits || 0,
        anchorMisses: d.anchorMisses || 0,
        frames: d.frames || 0,
        canvasOk,
        themeTokens: d.themeTokens || 'unknown',
        foreignOverlays,
        cleaned: d.cleaned || 0,
        fps: d.fps || 0,
        avgFrameMs: d.avgFrameMs || 0,
        perfQuality: d.perfQuality == null ? 100 : d.perfQuality,
      }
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
              console.info(`[dsh-beautify] 发现新版本 v${r.version}，请到「设置 → 季节特效」查看`)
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
      }, 'beautify: auto update check')

      ctx.effect(() => {
        if (!document.body) return () => {}
        return startEngine(() => currentPrefs, updatePrefs, ctx)
      }, 'beautify: seasonal canvas overlay')

      // 一个插件 = 一个设置项：季节特效与上下文压缩共用这一页（压缩区块渲染在页面底部）
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'beautify',
        order: 85,
        label: () => '✨ 季节特效 · 上下文',
      }, () => h(SettingsPage)))

      // 上下文自动压缩：作曲栏胶囊（会话作用域），复用同一条样式表
      ctx.effect(() => {
        if (typeof document === 'undefined' || !document.head) return () => {}
        const el = ensureStyleTag(CONTEXT_STYLE_ID, CONTEXT_CSS)
        return () => { el.remove() }
      }, 'beautify: 上下文面板样式')

      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'beautify-context',
        order: 40,
      }, props => h(ContextDockPanel, props)))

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
          console.info('[dsh-beautify] 未拿到 ctx.theme，主题 token 回落为自有变量：', err && err.message)
        }
        return () => {
          try { if (inner && typeof inner.dispose === 'function') inner.dispose() } catch {}
          inner = null
          themeService = null
          tokenKey = ''
          if (tokenDisposer) { try { tokenDisposer() } catch {} tokenDisposer = null }
          markTokenState('off')
        }
      }, 'beautify: official theme tokens')

    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'beautify'
    return module.exports
  },
})
