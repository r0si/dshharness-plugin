/**
 * dsh-beautify — browser half (DeepSeek Harness Cordis client plugin).
 *
 * Independent seasonal & holiday ambient themes plugin for DeepSeek Harness
 * (Winter Snow, Christmas, Halloween, Spring Sakura, Summer Fireflies, Autumn Leaves,
 * Lunar New Year, New Year, Valentine's Day, Mid-Autumn, Carnival, Easter,
 * St Patrick's Day, Independence Day, Oktoberfest, Thanksgiving, Super Bowl,
 * April Fools, Mother's Day, Father's Day, Graduation, Day of the Dead,
 * Lantern Festival, Qingming, Dragon Boat, Ghost Festival, Double Ninth,
 * Winter Solstice) with bespoke Canvas 2D particles, composer corner &
 * top-edge effects, UI theming, startup greeting, and a native Settings
 * section (`settings.section` id `beautify`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-beautify',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect, useRef } = React

    const STORAGE_KEY = 'dsh_seasonal_themes_prefs_v1'
const PLUGIN_VERSION = '2.25.0'
    let activeSessionId = ''
    const THEMES = [
      { id: 'auto', icon: '✨', name: '自动匹配', desc: '根据当前季节与节日自动切换（春节/中秋/七夕/梅雨 与 情人节/超级碗/狂欢节/复活节/愚人节/圣帕特里克/母亲节/父亲节/毕业季/独立日/啤酒节/万圣/亡灵节/感恩/圣诞/跨年/四季）', accent: '#60a5fa', group: '智能' },
      // 四季
      { id: 'sakura', icon: '🌸', name: '春日樱花', desc: '轻盈旋转飘落的樱花花瓣与柔粉角饰', accent: '#f472b6', group: '四季' },
      { id: 'summer', icon: '🌟', name: '夏夜萤火', desc: '夏夜微光萤火虫与柔和青金微光角饰', accent: '#4ade80', group: '四季' },
      { id: 'autumn', icon: '🍁', name: '秋日落叶', desc: '暖金枫叶随风飘落与秋日暖光边框', accent: '#ea580c', group: '四季' },
      { id: 'winter', icon: '❄️', name: '冬季飘雪', desc: '轻盈视差柔雪、枝状冰晶与顶部积雪', accent: '#7ab8f5', group: '四季' },
      // 节日（东亚传统，按农历年顺序）
      { id: 'lunar', icon: '🏮', name: '新春佳节', desc: '流金星火、暖红金光晕与迷你宫灯角饰', accent: '#ef4444', group: '节日' },
      { id: 'lanternfest', icon: '🪔', name: '元宵灯会', desc: '花灯漂浮、暖金灯河与糖圆角饰', accent: '#f59e0b', group: '节日' },
      { id: 'qingming', icon: '🌿', name: '清明时节', desc: '柳丝细雨、青团绿意与纸鸢角饰', accent: '#2dd4bf', group: '节日' },
      { id: 'dragonboat', icon: '🐉', name: '端午龙舟', desc: '龙舟鼓点、粽叶清香与艾草角饰', accent: '#22d3ee', group: '节日' },
      { id: 'qixi', icon: '🌉', name: '七夕星河', desc: '银河星尘、鹊桥微光与双星相望角饰', accent: '#c084fc', group: '节日' },
      { id: 'ghostfest', icon: '🕯️', name: '中元河灯', desc: '河灯漂远、幽蓝夜雾与烛光角饰', accent: '#7f9cf5', group: '节日' },
      { id: 'midautumn', icon: '🌕', name: '中秋佳节', desc: '皎月清辉、桂金微尘与宫灯角饰', accent: '#fde047', group: '节日' },
      { id: 'chongyang', icon: '🌼', name: '重阳登高', desc: '菊花金蕊、远山层云与茱萸角饰', accent: '#eab308', group: '节日' },
      { id: 'dongzhi', icon: '🥟', name: '冬至夜', desc: '长夜寒星、汤圆热气与窗棂灯影', accent: '#818cf8', group: '节日' },
      { id: 'newyear', icon: '🎆', name: '元旦跨年', desc: '香槟金彩纸、星芒闪烁与跨年流光边线', accent: '#fbbf24', group: '节日' },
      // 西方节日
      { id: 'valentine', icon: '💖', name: '情人节', desc: '缓缓升腾的爱心、柔粉光晕与角落心形装饰', accent: '#f472b6', group: '西方节日' },
      { id: 'superbowl', icon: '🏈', name: '超级碗', desc: '橄榄球与彩纸翻飞、球场草皮与看台灯海', accent: '#22c55e', group: '西方节日' },
      { id: 'carnival', icon: '🎭', name: '狂欢节', desc: '金紫绿纸屑翻飞、羽毛面具与彩旗角饰', accent: '#e879f9', group: '西方节日' },
      { id: 'easter', icon: '🐣', name: '复活节', desc: '彩蛋轻旋下落、晨光花枝与粉彩角饰', accent: '#c4a4f0', group: '西方节日' },
      { id: 'aprilfools', icon: '🃏', name: '愚人节', desc: '红黄蓝纸屑与小丑铃铛、彩带角饰', accent: '#fb7185', group: '西方节日' },
      { id: 'stpatricks', icon: '🍀', name: '圣帕特里克节', desc: '四叶草与金币微光、翠绿丘陵与彩虹拱', accent: '#3ddc84', group: '西方节日' },
      { id: 'mothersday', icon: '🌷', name: '母亲节', desc: '康乃馨花瓣轻落、柔粉暖光与花束角饰', accent: '#fb7185', group: '西方节日' },
      { id: 'fathersday', icon: '👔', name: '父亲节', desc: '深蓝领带与星芒、格纹与暖光角饰', accent: '#4f7cff', group: '西方节日' },
      { id: 'graduation', icon: '🎓', name: '毕业季', desc: '抛向空中的学士帽、金蓝缎带与校园钟楼', accent: '#0ea5e9', group: '西方节日' },
      { id: 'independence', icon: '🗽', name: '独立日', desc: '红白蓝星屑与夜空烟花、条纹星角饰', accent: '#5b8def', group: '西方节日' },
      { id: 'oktoberfest', icon: '🍻', name: '啤酒节', desc: '蓝白菱格、上升啤酒沫与麦穗角饰', accent: '#e0b155', group: '西方节日' },
      { id: 'halloween', icon: '🎃', name: '万圣节', desc: '幽紫暖橙浮尘、微光蝙蝠与角落精致蛛网', accent: '#f59e0b', group: '西方节日' },
      { id: 'dayofdead', icon: '💀', name: '亡灵节', desc: '万寿菊瓣飘落、烛光糖骷髅与祭坛暖灯', accent: '#f59e0b', group: '西方节日' },
      { id: 'thanksgiving', icon: '🦃', name: '感恩节', desc: '橡叶与麦穗飘落、谷仓南瓜与暖棕角饰', accent: '#e0a458', group: '西方节日' },
      { id: 'christmas', icon: '🎄', name: '圣诞节', desc: '飘雪 + 暖金星光、松枝浆果与顶部圣诞彩灯', accent: '#e56b6f', group: '西方节日' },
      // 氛围
      { id: 'aurora', icon: '🌠', name: '极光之夜', desc: '流动的极光光带、碎冰星尘与偶尔划过的流星', accent: '#34d399', group: '氛围' },
      { id: 'plumrain', icon: '🌧️', name: '梅雨听雨', desc: '斜斜细雨、水面涟漪与青灰雾色角饰', accent: '#38bdf8', group: '氛围' },
      // 护眼编程（日常低干扰）
      { id: 'tokyonight', icon: '🌃', name: 'Tokyo Night', desc: '经典霓虹午夜蓝紫、低干扰微光星尘与终端极简角标', accent: '#7aa2f7', group: '护眼编程' },
      { id: 'catppuccin', icon: '☕', name: 'Catppuccin', desc: '柔和摩卡紫粉、温润护眼微尘与柔和绒光边框', accent: '#cba6f7', group: '护眼编程' },
      { id: 'oled', icon: '🖤', name: 'OLED 极黑流光', desc: '纯黑省电基底、极细流光边线与微弱呼吸星屑', accent: '#38bdf8', group: '护眼编程' },
      { id: 'inkwash', icon: '🏔️', name: '墨韵水墨', desc: '宣纸淡墨云气、三层水墨远山与竹枝朱印角饰', accent: '#94a3b8', group: '护眼编程' },
      // 二次元
      { id: 'rem', icon: '💙', name: '雷姆女仆', desc: '水蓝短发与大长腿女仆全身立绘、白丝蕾丝、冰晶花瓣与流星锤角饰', accent: '#56b8ff', group: '二次元' },
      { id: 'ram', icon: '❤️', name: '拉姆女仆', desc: '樱粉短发与大长腿女仆立绘、白丝蕾丝、青风樱瓣与晚霞拱窗', accent: '#fb7185', group: '二次元' },
      { id: 'remram', icon: '💖', name: '雷姆 & 拉姆', desc: '双子左右对称守望大长腿全身立绘、冰蓝樱粉双色花雨与双星角饰', accent: '#a78bfa', group: '二次元' },
      { id: 'miku', icon: '💚', name: '初音未来', desc: '葱绿超长双马尾、过膝发光黑丝大长腿、赛博声波舞台与音符粒子', accent: '#2dd4bf', group: '二次元' },
      { id: 'raiden', icon: '⚡', name: '雷电将军', desc: '紫发麻花辫、紫金和风过膝丝袜大长腿、雷光太刀与稻妻神樱鸟居', accent: '#a855f7', group: '二次元' },
      { id: 'frieren', icon: '❄️', name: '芙莉莲', desc: '银白双马尾、镶金白法袍黑丝大长腿、赤红法杖与苍月草星夜花海', accent: '#93c5fd', group: '二次元' },
      { id: 'nier2b', icon: '🖤', name: '2B · 尼尔', desc: '银发黑眼罩、哥特开叉裙黑丝长靴大长腿、悬浮白刀与月之泪废墟', accent: '#cbd5e1', group: '二次元' },
      { id: 'elysia', icon: '🌸', name: '爱莉希雅', desc: '粉白长发精灵耳、水晶轻纱礼服白丝大长腿、水晶长弓与浪漫花瓣雨', accent: '#f472b6', group: '二次元' },
    ]
    const THEME_GROUPS = ['智能', '二次元', '护眼编程', '四季', '节日', '西方节日', '氛围']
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

    // 西方节日日期推算：复活节用 Anonymous Gregorian algorithm（Meeus/Jones/Butcher），
    // 狂欢节 = 复活节前 47 天，感恩节 = 11 月第 4 个周四，其余是固定日期区间。
    function easterMonthDay(year) {
      const a = year % 19
      const b = Math.floor(year / 100)
      const c = year % 100
      const d = Math.floor(b / 4)
      const e = b % 4
      const f = Math.floor((b + 8) / 25)
      const g = Math.floor((b - f + 1) / 3)
      const h = (19 * a + b - d - g + 15) % 30
      const i = Math.floor(c / 4)
      const k = c % 4
      const l = (32 + 2 * e + 2 * i - h - k) % 7
      const mm = Math.floor((a + 11 * h + 22 * l) / 451)
      const month = Math.floor((h + l - 7 * mm + 114) / 31)
      return { month, day: ((h + l - 7 * mm + 114) % 31) + 1 }
    }

    // 距今年复活节的天数（节前为负）；元旦等远离节日的日期只会得到大负数，不会误命中窗口
    function daysFromEaster(date) {
      const year = date.getFullYear()
      const { month, day } = easterMonthDay(year)
      const easter = new Date(year, month - 1, day)
      const today = new Date(year, date.getMonth(), date.getDate())
      return Math.round((today - easter) / DAY_MS)
    }

    function nthWeekdayOfMonth(year, month, weekday, n) {
      const first = new Date(year, month - 1, 1).getDay()
      return 1 + ((weekday - first + 7) % 7) + (n - 1) * 7
    }

    // 距「某月第 n 个星期 w」还有多少天（当天为 0，节后为正）
    function daysFromNthWeekday(date, month, weekday, n) {
      const year = date.getFullYear()
      const target = new Date(year, month - 1, nthWeekdayOfMonth(year, month, weekday, n))
      const today = new Date(year, date.getMonth(), date.getDate())
      return Math.round((today - target) / DAY_MS)
    }

    function resolveAutoTheme(date = new Date()) {
      const m = date.getMonth() + 1
      const d = date.getDate()

      // 1. 东亚传统节日（农历优先，逐条就近命中）
      const lunar = getLunarMonthDay(date)
      // 元宵灯会：正月十三 ~ 十五（会从春节窗口里切走最后三天）
      if (lunar && lunar.month === 1 && lunar.day >= 13 && lunar.day <= 15) return 'lanternfest'
      // 春节：腊月廿三 ~ 正月十二
      if (lunar && ((lunar.month === 12 && lunar.day >= 23) || (lunar.month === 1 && lunar.day <= 15))) {
        return 'lunar'
      }
      // 端午：农历五月初四 ~ 初六
      if (lunar && lunar.month === 5 && lunar.day >= 4 && lunar.day <= 6) return 'dragonboat'
      // 中元：农历七月十四 ~ 十六
      if (lunar && lunar.month === 7 && lunar.day >= 14 && lunar.day <= 16) return 'ghostfest'
      // 中秋（含韩式秋夕）: 农历八月十三 ~ 十六
      if (lunar && lunar.month === 8 && lunar.day >= 13 && lunar.day <= 16) return 'midautumn'
      // 七夕: 农历七月初六 ~ 初八
      if (lunar && lunar.month === 7 && lunar.day >= 6 && lunar.day <= 8) return 'qixi'
      // 重阳：农历九月初八 ~ 初十
      if (lunar && lunar.month === 9 && lunar.day >= 8 && lunar.day <= 10) return 'chongyang'
      // 清明：4/4 – 4/6（阳历，优先于复活节受难周）
      if (m === 4 && d >= 4 && d <= 6) return 'qingming'
      // 冬至：12/21 – 12/22（阳历，优先于圣诞）
      if (m === 12 && d >= 21 && d <= 22) return 'dongzhi'
      // 情人节: Feb 12 ~ 14
      if (m === 2 && d >= 12 && d <= 14) return 'valentine'
      // 跨年: Dec 30 ~ Jan 2
      if ((m === 12 && d >= 30) || (m === 1 && d <= 2)) return 'newyear'
      if (m === 12 && d >= 18 && d <= 26) return 'christmas'
      // 3. Halloween: Oct 24 – Nov 2
      // 亡灵节先占住 11/1–11/2，万圣节收在 10/24–10/31
      if (m === 11 && d <= 2) return 'dayofdead'
      if (m === 10 && d >= 24) return 'halloween'

      // 4. 西方节日（日期就近命中，优先于季节兜底）
      // 愚人节：4/1（固定日期，优先于复活节受难周）
      if (m === 4 && d === 1) return 'aprilfools'
      const fromEaster = daysFromEaster(date)
      // 复活节：耶稣受难日 ~ 复活节次日
      if (fromEaster >= -3 && fromEaster <= 1) return 'easter'
      // 狂欢节：圣灰星期三前后（复活节前 47 天）
      if (fromEaster >= -50 && fromEaster <= -45) return 'carnival'
      // 超级碗：2 月第一个周日前后一天
      const fromSuperBowl = daysFromNthWeekday(date, 2, 0, 1)
      if (fromSuperBowl >= -1 && fromSuperBowl <= 1) return 'superbowl'
      // 圣帕特里克节：3/14 – 3/18
      if (m === 3 && d >= 14 && d <= 18) return 'stpatricks'
      // 母亲节：5 月第 2 个周日前后两天
      const fromMothersDay = daysFromNthWeekday(date, 5, 0, 2)
      if (fromMothersDay >= -2 && fromMothersDay <= 2) return 'mothersday'
      // 父亲节：6 月第 3 个周日前后两天（比毕业季更具体，先判）
      const fromFathersDay = daysFromNthWeekday(date, 6, 0, 3)
      if (fromFathersDay >= -2 && fromFathersDay <= 2) return 'fathersday'
      // 毕业季：6/1 – 6/25
      if (m === 6 && d >= 1 && d <= 25) return 'graduation'
      // 美国独立日：6/28 – 7/6
      if ((m === 6 && d >= 28) || (m === 7 && d <= 6)) return 'independence'
      // 慕尼黑啤酒节：9/16 – 10/5
      if ((m === 9 && d >= 16) || (m === 10 && d <= 5)) return 'oktoberfest'
      // 感恩节：11 月第 4 个周四前后三天
      const thanksgiving = nthWeekdayOfMonth(date.getFullYear(), 11, 4, 4)
      if (m === 11 && Math.abs(d - thanksgiving) <= 3) return 'thanksgiving'

      // 5. 梅雨季（江淮流域 6 月中旬 ~ 7 月中旬）
      if ((m === 6 && d >= 12) || (m === 7 && d <= 12)) return 'plumrain'

      // 6. Seasons fallback
      if (m >= 3 && m <= 5) return 'sakura'
      if (m >= 6 && m <= 8) return 'summer'
      if (m >= 9 && m <= 11) return 'autumn'
      return 'winter'
    }

    function resolveEffectiveTheme(themeId, date = new Date()) {
      if (themeId === 'auto' || !THEME_MAP[themeId]) return resolveAutoTheme(date)
      return themeId
    }

    // 粒子整体不透明度增益：减少"太透"的观感，让主题元素更实在
    const PARTICLE_ALPHA_GAIN = 1.32

    const DEFAULT_PREFS = {
      enabled: true,
      safeMode: false,
      theme: 'auto',
      nativeSkin: true,
      glass: true,
      glassBlur: 14,
      surfaceOpacity: 0.9,
      customAccent: '',
      uiFont: 'default',
      codeFont: 'default',
      fontSize: 0,
      wallpaperUrl: '',
      wallpaperDim: 0.45,
      wallpaperBlur: 0,
      frost: true,
      drift: true,
      density: 58,
      speed: 0.85,
      opacity: 0.96,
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
      favorites: [],
    }

    // 31 套季节/节日原生全界面配色（深色 + 浅色）：覆盖 DSH 官方 --dsw-alias-* 语义 Token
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
      // ── 西方节日 ────────────────────────────────────────────────────────
      carnival: {
        dark:  { bgBase: '#14101d', bgSurface: '#1d1729', bgElevated: '#271f37', bgHover: '#332947', border: 'rgba(232,121,249,0.16)', borderStrong: 'rgba(232,121,249,0.32)', fg: '#f9f0fb', fg2: '#bba6c9', accent: '#e879f9', accentHover: '#f0abfc', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdf7ff', bgSurface: '#f7ebfe', bgElevated: '#ffffff', bgHover: '#eed9fb', border: 'rgba(162,28,175,0.13)', borderStrong: 'rgba(162,28,175,0.26)', fg: '#2a1230', fg2: '#77547f', accent: '#a21caf', accentHover: '#86198f', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      easter: {
        dark:  { bgBase: '#141221', bgSurface: '#1c1a2b', bgElevated: '#252235', bgHover: '#2f2b43', border: 'rgba(196,164,240,0.15)', borderStrong: 'rgba(196,164,240,0.30)', fg: '#f7f2fc', fg2: '#b4a8c8', accent: '#c4a4f0', accentHover: '#ddc8fb', accentSoft: 0.17, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fffafe', bgSurface: '#f6eefd', bgElevated: '#ffffff', bgHover: '#ece0fa', border: 'rgba(139,92,246,0.12)', borderStrong: 'rgba(139,92,246,0.26)', fg: '#241833', fg2: '#6d5a83', accent: '#8b5cf6', accentHover: '#7c3aed', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      stpatricks: {
        dark:  { bgBase: '#08150f', bgSurface: '#0f2218', bgElevated: '#152c20', bgHover: '#1c3a2a', border: 'rgba(74,222,128,0.15)', borderStrong: 'rgba(74,222,128,0.30)', fg: '#ecf9f1', fg2: '#9dbfae', accent: '#3ddc84', accentHover: '#7cf3a8', accentSoft: 0.17, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f3fdf7', bgSurface: '#e6f8ee', bgElevated: '#ffffff', bgHover: '#d3f0e0', border: 'rgba(22,163,74,0.13)', borderStrong: 'rgba(22,163,74,0.26)', fg: '#0f2618', fg2: '#486b58', accent: '#15803d', accentHover: '#166534', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      independence: {
        dark:  { bgBase: '#0c1120', bgSurface: '#131a2e', bgElevated: '#1a233b', bgHover: '#222e4c', border: 'rgba(96,165,250,0.16)', borderStrong: 'rgba(239,68,68,0.32)', fg: '#eef3fc', fg2: '#a3b2cc', accent: '#5b8def', accentHover: '#7aa7f5', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f6f9ff', bgSurface: '#e9f0fd', bgElevated: '#ffffff', bgHover: '#dae5fa', border: 'rgba(29,78,216,0.13)', borderStrong: 'rgba(185,28,28,0.24)', fg: '#111c33', fg2: '#4b5c7d', accent: '#1d4ed8', accentHover: '#1e40af', accentSoft: 0.11, glassSurface: 0.82, glassElevated: 0.88 },
      },
      oktoberfest: {
        dark:  { bgBase: '#0b1420', bgSurface: '#121d2c', bgElevated: '#192638', bgHover: '#213147', border: 'rgba(226,180,90,0.16)', borderStrong: 'rgba(226,180,90,0.32)', fg: '#f4f7fb', fg2: '#a9b6c8', accent: '#e0b155', accentHover: '#f2ca7a', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f7fafd', bgSurface: '#eaf1f8', bgElevated: '#ffffff', bgHover: '#dbe7f2', border: 'rgba(29,78,216,0.12)', borderStrong: 'rgba(180,83,9,0.26)', fg: '#111e2e', fg2: '#4e627a', accent: '#b7791f', accentHover: '#96600f', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      thanksgiving: {
        dark:  { bgBase: '#16110c', bgSurface: '#201810', bgElevated: '#2b2016', bgHover: '#392a1d', border: 'rgba(230,161,92,0.16)', borderStrong: 'rgba(230,161,92,0.32)', fg: '#f8f0e6', fg2: '#c0aa95', accent: '#e0a458', accentHover: '#f0bd7d', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdf9f2', bgSurface: '#f7eddd', bgElevated: '#ffffff', bgHover: '#efdfc8', border: 'rgba(180,83,9,0.13)', borderStrong: 'rgba(180,83,9,0.26)', fg: '#2a1c0f', fg2: '#7a6046', accent: '#b45309', accentHover: '#92400e', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      superbowl: {
        dark:  { bgBase: '#0a1512', bgSurface: '#102019', bgElevated: '#162b22', bgHover: '#1d372b', border: 'rgba(74,222,128,0.15)', borderStrong: 'rgba(74,222,128,0.30)', fg: '#eafaf1', fg2: '#98bfa8', accent: '#22c55e', accentHover: '#4ade80', accentSoft: 0.17, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f4fdf7', bgSurface: '#e7f7ed', bgElevated: '#ffffff', bgHover: '#d5efdf', border: 'rgba(21,128,61,0.13)', borderStrong: 'rgba(21,128,61,0.26)', fg: '#0d2417', fg2: '#446a54', accent: '#15803d', accentHover: '#166534', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      aprilfools: {
        dark:  { bgBase: '#17111a', bgSurface: '#211a26', bgElevated: '#2c2233', bgHover: '#392c42', border: 'rgba(244,63,94,0.16)', borderStrong: 'rgba(244,63,94,0.32)', fg: '#fdf2f6', fg2: '#c2a6b4', accent: '#f43f5e', accentHover: '#fb7185', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff8fa', bgSurface: '#fdeef2', bgElevated: '#ffffff', bgHover: '#f9dce4', border: 'rgba(190,18,60,0.13)', borderStrong: 'rgba(190,18,60,0.26)', fg: '#2c1219', fg2: '#7c4b58', accent: '#be123c', accentHover: '#9f1239', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      mothersday: {
        dark:  { bgBase: '#181014', bgSurface: '#231720', bgElevated: '#2e1f2a', bgHover: '#3b2836', border: 'rgba(255,179,193,0.16)', borderStrong: 'rgba(255,179,193,0.32)', fg: '#fdf0f3', fg2: '#c8a8b2', accent: '#ffb3c1', accentHover: '#ffd0d8', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff8f9', bgSurface: '#fdeef1', bgElevated: '#ffffff', bgHover: '#f9dde4', border: 'rgba(194,24,91,0.13)', borderStrong: 'rgba(194,24,91,0.26)', fg: '#2d141b', fg2: '#7d4d5b', accent: '#c2185b', accentHover: '#ad1457', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      fathersday: {
        dark:  { bgBase: '#0b1220', bgSurface: '#121b2c', bgElevated: '#19243a', bgHover: '#213049', border: 'rgba(95,127,168,0.16)', borderStrong: 'rgba(95,127,168,0.32)', fg: '#eef3fc', fg2: '#a3b2cc', accent: '#5f7fa8', accentHover: '#8aa9cf', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f6f9fc', bgSurface: '#e9eff7', bgElevated: '#ffffff', bgHover: '#dae3ef', border: 'rgba(47,75,110,0.13)', borderStrong: 'rgba(47,75,110,0.26)', fg: '#111d2e', fg2: '#4b5c72', accent: '#2f4b6e', accentHover: '#243b57', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      graduation: {
        dark:  { bgBase: '#0b1521', bgSurface: '#122132', bgElevated: '#192b40', bgHover: '#213851', border: 'rgba(56,189,248,0.16)', borderStrong: 'rgba(250,204,21,0.32)', fg: '#eef7fd', fg2: '#a2b8cb', accent: '#38bdf8', accentHover: '#7dd3fc', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f4fbff', bgSurface: '#e6f4fd', bgElevated: '#ffffff', bgHover: '#d3ebfa', border: 'rgba(2,132,199,0.13)', borderStrong: 'rgba(202,138,4,0.26)', fg: '#0f2433', fg2: '#48657a', accent: '#0284c7', accentHover: '#0369a1', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      dayofdead: {
        dark:  { bgBase: '#16101c', bgSurface: '#20172a', bgElevated: '#2a1f37', bgHover: '#362946', border: 'rgba(245,158,11,0.16)', borderStrong: 'rgba(167,139,250,0.30)', fg: '#f9f1fb', fg2: '#bda7c4', accent: '#f59e0b', accentHover: '#fbbf24', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdf8f3', bgSurface: '#f7efe4', bgElevated: '#ffffff', bgHover: '#efe2d1', border: 'rgba(180,83,9,0.13)', borderStrong: 'rgba(109,40,217,0.24)', fg: '#26160e', fg2: '#6f5647', accent: '#c2410c', accentHover: '#9a3412', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      // ── 东亚传统节日 ────────────────────────────────────────────────────
      lanternfest: {
        dark:  { bgBase: '#1a0f0b', bgSurface: '#241611', bgElevated: '#2f1d16', bgHover: '#3d261c', border: 'rgba(251,191,36,0.16)', borderStrong: 'rgba(251,191,36,0.32)', fg: '#fdf3e6', fg2: '#c9ae93', accent: '#f59e0b', accentHover: '#fbbf24', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fff9f0', bgSurface: '#fdf0dc', bgElevated: '#ffffff', bgHover: '#f8e3c6', border: 'rgba(180,83,9,0.13)', borderStrong: 'rgba(180,83,9,0.26)', fg: '#2b1a0c', fg2: '#7a5c3c', accent: '#d97706', accentHover: '#b45309', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      qingming: {
        dark:  { bgBase: '#0a1512', bgSurface: '#102020', bgElevated: '#162b29', bgHover: '#1d3834', border: 'rgba(45,212,191,0.15)', borderStrong: 'rgba(45,212,191,0.30)', fg: '#eefaf7', fg2: '#94bdb6', accent: '#2dd4bf', accentHover: '#5eead4', accentSoft: 0.17, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f4fbf8', bgSurface: '#e6f4ef', bgElevated: '#ffffff', bgHover: '#d3ebe3', border: 'rgba(13,148,136,0.13)', borderStrong: 'rgba(13,148,136,0.26)', fg: '#102520', fg2: '#456b62', accent: '#0d9488', accentHover: '#0f766e', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      dragonboat: {
        dark:  { bgBase: '#08161b', bgSurface: '#0e2129', bgElevated: '#152d36', bgHover: '#1c3a45', border: 'rgba(34,211,238,0.16)', borderStrong: 'rgba(239,68,68,0.30)', fg: '#eefaff', fg2: '#96b6c4', accent: '#22d3ee', accentHover: '#67e8f9', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f4fdfe', bgSurface: '#e6f7fa', bgElevated: '#ffffff', bgHover: '#d3eff5', border: 'rgba(14,116,144,0.13)', borderStrong: 'rgba(185,28,28,0.24)', fg: '#0d2530', fg2: '#426b7a', accent: '#0e7490', accentHover: '#155e75', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      ghostfest: {
        dark:  { bgBase: '#0b0f1e', bgSurface: '#121834', bgElevated: '#1a2142', bgHover: '#232c54', border: 'rgba(127,156,245,0.16)', borderStrong: 'rgba(127,156,245,0.32)', fg: '#eef1fd', fg2: '#a3acd0', accent: '#7f9cf5', accentHover: '#a5b8ff', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f6f8ff', bgSurface: '#eaeefc', bgElevated: '#ffffff', bgHover: '#dae0f8', border: 'rgba(55,48,163,0.13)', borderStrong: 'rgba(55,48,163,0.26)', fg: '#141830', fg2: '#4e567f', accent: '#3730a3', accentHover: '#312e81', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      chongyang: {
        dark:  { bgBase: '#15110a', bgSurface: '#1f1910', bgElevated: '#2a2216', bgHover: '#372d1e', border: 'rgba(234,179,8,0.16)', borderStrong: 'rgba(234,179,8,0.32)', fg: '#fbf6e6', fg2: '#c2b18d', accent: '#eab308', accentHover: '#facc15', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#fdfaf0', bgSurface: '#f7f0d9', bgElevated: '#ffffff', bgHover: '#efe4c2', border: 'rgba(161,98,7,0.13)', borderStrong: 'rgba(161,98,7,0.26)', fg: '#2a200c', fg2: '#7a663c', accent: '#a16207', accentHover: '#854d0e', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      dongzhi: {
        dark:  { bgBase: '#0a0d1c', bgSurface: '#111633', bgElevated: '#181f45', bgHover: '#202a58', border: 'rgba(129,140,248,0.16)', borderStrong: 'rgba(129,140,248,0.32)', fg: '#eef0fd', fg2: '#a2a8cd', accent: '#818cf8', accentHover: '#a5b4fc', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.82 },
        light: { bgBase: '#f7f7ff', bgSurface: '#ebecfd', bgElevated: '#ffffff', bgHover: '#dcdffe', border: 'rgba(67,56,202,0.13)', borderStrong: 'rgba(67,56,202,0.26)', fg: '#141434', fg2: '#4f5285', accent: '#4338ca', accentHover: '#312e81', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      tokyonight: {
        dark:  { bgBase: '#16161e', bgSurface: '#1a1b26', bgElevated: '#24283b', bgHover: '#2f3549', border: 'rgba(122,162,247,0.16)', borderStrong: 'rgba(122,162,247,0.32)', fg: '#c0caf5', fg2: '#9aa5ce', accent: '#7aa2f7', accentHover: '#9ece6a', accentSoft: 0.17, glassSurface: 0.82, glassElevated: 0.86 },
        light: { bgBase: '#e1e2e7', bgSurface: '#d5d6db', bgElevated: '#eef0f5', bgHover: '#c4c8da', border: 'rgba(52,84,138,0.16)', borderStrong: 'rgba(52,84,138,0.30)', fg: '#343b58', fg2: '#565a6e', accent: '#34548a', accentHover: '#2959aa', accentSoft: 0.12, glassSurface: 0.84, glassElevated: 0.90 },
      },
      catppuccin: {
        dark:  { bgBase: '#181825', bgSurface: '#1e1e2e', bgElevated: '#28283d', bgHover: '#313244', border: 'rgba(203,166,247,0.16)', borderStrong: 'rgba(203,166,247,0.32)', fg: '#cdd6f4', fg2: '#a6adc8', accent: '#cba6f7', accentHover: '#f5c2e7', accentSoft: 0.17, glassSurface: 0.82, glassElevated: 0.86 },
        light: { bgBase: '#eff1f5', bgSurface: '#e6e9ef', bgElevated: '#ffffff', bgHover: '#dce0e8', border: 'rgba(136,57,239,0.14)', borderStrong: 'rgba(136,57,239,0.28)', fg: '#4c4f69', fg2: '#6c6f85', accent: '#8839ef', accentHover: '#7287fd', accentSoft: 0.12, glassSurface: 0.84, glassElevated: 0.90 },
      },
      oled: {
        dark:  { bgBase: '#000000', bgSurface: '#07080c', bgElevated: '#0f1218', bgHover: '#171b24', border: 'rgba(56,189,248,0.15)', borderStrong: 'rgba(56,189,248,0.34)', fg: '#f1f5f9', fg2: '#94a3b8', accent: '#38bdf8', accentHover: '#7dd3fc', accentSoft: 0.16, glassSurface: 0.88, glassElevated: 0.92 },
        light: { bgBase: '#f8fafc', bgSurface: '#f1f5f9', bgElevated: '#ffffff', bgHover: '#e2e8f0', border: 'rgba(15,23,42,0.12)', borderStrong: 'rgba(15,23,42,0.24)', fg: '#0f172a', fg2: '#475569', accent: '#0284c7', accentHover: '#0369a1', accentSoft: 0.11, glassSurface: 0.86, glassElevated: 0.92 },
      },
      inkwash: {
        dark:  { bgBase: '#121417', bgSurface: '#181b20', bgElevated: '#21252b', bgHover: '#2b3038', border: 'rgba(148,163,184,0.16)', borderStrong: 'rgba(148,163,184,0.30)', fg: '#e2e8f0', fg2: '#9aa5b4', accent: '#94a3b8', accentHover: '#cbd5e1', accentSoft: 0.16, glassSurface: 0.82, glassElevated: 0.86 },
        light: { bgBase: '#f5f3ee', bgSurface: '#ece8df', bgElevated: '#faf8f4', bgHover: '#e2ddd2', border: 'rgba(71,85,105,0.14)', borderStrong: 'rgba(71,85,105,0.28)', fg: '#1e242b', fg2: '#55606e', accent: '#475569', accentHover: '#334155', accentSoft: 0.12, glassSurface: 0.84, glassElevated: 0.90 },
      },
      rem: {
        dark:  { bgBase: '#0b1120', bgSurface: '#101a30', bgElevated: '#162442', bgHover: '#1d2f54', border: 'rgba(86,184,255,0.20)', borderStrong: 'rgba(125,211,252,0.38)', fg: '#eef6ff', fg2: '#9bc4e8', accent: '#56b8ff', accentHover: '#93d5ff', accentSoft: 0.19, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#f0f7ff', bgSurface: '#e3f0fd', bgElevated: '#ffffff', bgHover: '#d3e7fb', border: 'rgba(2,132,199,0.16)', borderStrong: 'rgba(2,132,199,0.30)', fg: '#0f233a', fg2: '#466789', accent: '#0284c7', accentHover: '#0369a1', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
      },
      ram: {
        dark:  { bgBase: '#1b0d15', bgSurface: '#26121d', bgElevated: '#331928', bgHover: '#422234', border: 'rgba(251,113,133,0.20)', borderStrong: 'rgba(253,164,175,0.38)', fg: '#fff1f5', fg2: '#e8a8b8', accent: '#fb7185', accentHover: '#fda4af', accentSoft: 0.19, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#fff1f5', bgSurface: '#ffe4ec', bgElevated: '#ffffff', bgHover: '#fecdd8', border: 'rgba(225,29,72,0.16)', borderStrong: 'rgba(225,29,72,0.30)', fg: '#3b0f1e', fg2: '#884359', accent: '#e11d48', accentHover: '#be123c', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
      },
      remram: {
        dark:  { bgBase: '#121022', bgSurface: '#191730', bgElevated: '#232042', bgHover: '#2e2a54', border: 'rgba(167,139,250,0.22)', borderStrong: 'rgba(196,181,253,0.40)', fg: '#f4f2ff', fg2: '#b8b2e2', accent: '#a78bfa', accentHover: '#c4b5fd', accentSoft: 0.19, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#f5f3ff', bgSurface: '#ede9fe', bgElevated: '#ffffff', bgHover: '#ddd6fe', border: 'rgba(124,58,237,0.16)', borderStrong: 'rgba(124,58,237,0.30)', fg: '#1e163b', fg2: '#5c4f8a', accent: '#7c3aed', accentHover: '#6d28d9', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
      },
      miku: {
        dark:  { bgBase: '#071418', bgSurface: '#0c1f24', bgElevated: '#122c33', bgHover: '#193b44', border: 'rgba(45,212,191,0.22)', borderStrong: 'rgba(94,234,212,0.40)', fg: '#ecfeff', fg2: '#8ad4cf', accent: '#2dd4bf', accentHover: '#5eead4', accentSoft: 0.19, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#ecfeff', bgSurface: '#dafaf7', bgElevated: '#ffffff', bgHover: '#c2f4ef', border: 'rgba(13,148,136,0.16)', borderStrong: 'rgba(13,148,136,0.30)', fg: '#0d2b2e', fg2: '#3c6e71', accent: '#0d9488', accentHover: '#0f766e', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
      },
      raiden: {
        dark:  { bgBase: '#120a21', bgSurface: '#1b0f30', bgElevated: '#261742', bgHover: '#332056', border: 'rgba(168,85,247,0.22)', borderStrong: 'rgba(216,180,254,0.40)', fg: '#f8f2ff', fg2: '#c4a8e8', accent: '#a855f7', accentHover: '#c084fc', accentSoft: 0.20, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#faf5ff', bgSurface: '#f3e8ff', bgElevated: '#ffffff', bgHover: '#e9d5ff', border: 'rgba(147,51,234,0.16)', borderStrong: 'rgba(147,51,234,0.30)', fg: '#2b1245', fg2: '#6b4894', accent: '#9333ea', accentHover: '#7e22ce', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
      },
      frieren: {
        dark:  { bgBase: '#0c1322', bgSurface: '#131d32', bgElevated: '#1b2844', bgHover: '#243558', border: 'rgba(147,197,253,0.20)', borderStrong: 'rgba(253,224,71,0.34)', fg: '#f1f5ff', fg2: '#a8bbd8', accent: '#93c5fd', accentHover: '#bfdbfe', accentSoft: 0.18, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#f4f8ff', bgSurface: '#e8f0fe', bgElevated: '#ffffff', bgHover: '#dbe7fc', border: 'rgba(37,99,235,0.15)', borderStrong: 'rgba(202,138,4,0.28)', fg: '#16233d', fg2: '#506488', accent: '#2563eb', accentHover: '#1d4ed8', accentSoft: 0.12, glassSurface: 0.82, glassElevated: 0.88 },
      },
      nier2b: {
        dark:  { bgBase: '#0b0c0f', bgSurface: '#13151a', bgElevated: '#1c1f26', bgHover: '#272b34', border: 'rgba(203,213,225,0.16)', borderStrong: 'rgba(226,232,240,0.32)', fg: '#f1f5f9', fg2: '#94a3b8', accent: '#cbd5e1', accentHover: '#f8fafc', accentSoft: 0.15, glassSurface: 0.82, glassElevated: 0.86 },
        light: { bgBase: '#f4f5f7', bgSurface: '#e8eaee', bgElevated: '#ffffff', bgHover: '#dce0e6', border: 'rgba(30,41,59,0.14)', borderStrong: 'rgba(30,41,59,0.28)', fg: '#111827', fg2: '#4b5563', accent: '#334155', accentHover: '#1e293b', accentSoft: 0.12, glassSurface: 0.84, glassElevated: 0.90 },
      },
      elysia: {
        dark:  { bgBase: '#1c0f1b', bgSurface: '#271526', bgElevated: '#351e34', bgHover: '#452844', border: 'rgba(244,114,182,0.22)', borderStrong: 'rgba(249,168,212,0.40)', fg: '#fff2fa', fg2: '#e6b2d2', accent: '#f472b6', accentHover: '#f9a8d4', accentSoft: 0.20, glassSurface: 0.78, glassElevated: 0.84 },
        light: { bgBase: '#fff4fb', bgSurface: '#fce7f5', bgElevated: '#ffffff', bgHover: '#fad2ec', border: 'rgba(219,39,119,0.15)', borderStrong: 'rgba(219,39,119,0.28)', fg: '#3b122b', fg2: '#85466d', accent: '#db2777', accentHover: '#be185d', accentSoft: 0.13, glassSurface: 0.80, glassElevated: 0.88 },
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

      // 2.22.0：主题整体更实（减少半透明），从未动过滑块的用户直接升到新默认
      if (Math.abs(out.opacity - 0.78) < 1e-6) out.opacity = DEFAULT_PREFS.opacity
      if (Math.abs(out.surfaceOpacity - 0.82) < 1e-6) out.surfaceOpacity = DEFAULT_PREFS.surfaceOpacity
      if (out.density === 42) out.density = DEFAULT_PREFS.density

      // 枚举白名单：主题 / 字体 / 尺寸档位，已删除的旧值一律回落默认
      out.theme = THEME_MAP[src.theme] ? src.theme : DEFAULT_PREFS.theme
      out.uiFont = UI_FONT_PRESETS.some(f => f.id === src.uiFont) ? src.uiFont : DEFAULT_PREFS.uiFont
      out.codeFont = CODE_FONT_PRESETS.some(f => f.id === src.codeFont) ? src.codeFont : DEFAULT_PREFS.codeFont
      if (!/^#[0-9a-f]{6}$/i.test(out.customAccent)) out.customAccent = DEFAULT_PREFS.customAccent
      if (!/^https:\/\//i.test(out.updateUrl)) out.updateUrl = DEFAULT_PREFS.updateUrl
      if (!/^(https?:|data:|file:|blob:)/i.test(out.wallpaperUrl)) out.wallpaperUrl = ''

      // 收藏主题白名单（去重，最多 12 个）
      if (Array.isArray(src.favorites)) {
        const seen = new Set()
        out.favorites = src.favorites.filter(id => typeof id === 'string' && THEME_MAP[id] && id !== 'auto' && !seen.has(id) && (seen.add(id), true)).slice(0, 12)
      }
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
        carnival: { mist: dark ? '236, 140, 250' : '200, 80, 224', rim: dark ? 'rgba(232, 121, 249, 0.30)' : 'rgba(162, 28, 175, 0.32)' },
        easter: { mist: dark ? '214, 180, 246' : '176, 132, 240', rim: dark ? 'rgba(196, 164, 240, 0.30)' : 'rgba(139, 92, 246, 0.34)' },
        stpatricks: { mist: dark ? '80, 220, 150' : '34, 164, 108', rim: dark ? 'rgba(74, 222, 128, 0.30)' : 'rgba(22, 163, 74, 0.32)' },
        independence: { mist: dark ? '120, 164, 240' : '80, 120, 220', rim: dark ? 'rgba(239, 68, 68, 0.34)' : 'rgba(185, 28, 28, 0.32)' },
        oktoberfest: { mist: dark ? '232, 190, 120' : '196, 144, 72', rim: dark ? 'rgba(226, 180, 90, 0.30)' : 'rgba(29, 78, 216, 0.28)' },
        thanksgiving: { mist: dark ? '232, 168, 96' : '200, 124, 52', rim: dark ? 'rgba(230, 161, 92, 0.30)' : 'rgba(180, 83, 9, 0.34)' },
        superbowl: { mist: dark ? '96, 224, 156' : '34, 164, 96', rim: dark ? 'rgba(74, 222, 128, 0.30)' : 'rgba(21, 128, 61, 0.32)' },
        aprilfools: { mist: dark ? '255, 148, 172' : '214, 62, 96', rim: dark ? 'rgba(244, 63, 94, 0.32)' : 'rgba(190, 18, 60, 0.34)' },
        mothersday: { mist: dark ? '255, 186, 202' : '226, 122, 158', rim: dark ? 'rgba(255, 179, 193, 0.30)' : 'rgba(194, 24, 91, 0.32)' },
        fathersday: { mist: dark ? '132, 168, 214' : '88, 118, 158', rim: dark ? 'rgba(95, 127, 168, 0.32)' : 'rgba(47, 75, 110, 0.32)' },
        graduation: { mist: dark ? '130, 204, 250' : '62, 152, 208', rim: dark ? 'rgba(250, 204, 21, 0.30)' : 'rgba(202, 138, 4, 0.32)' },
        dayofdead: { mist: dark ? '250, 184, 92' : '214, 122, 40', rim: dark ? 'rgba(167, 139, 250, 0.32)' : 'rgba(109, 40, 217, 0.28)' },
        lanternfest: { mist: dark ? '255, 196, 110' : '226, 150, 40', rim: dark ? 'rgba(251, 191, 36, 0.32)' : 'rgba(217, 119, 6, 0.34)' },
        qingming: { mist: dark ? '150, 222, 210' : '62, 158, 146', rim: dark ? 'rgba(45, 212, 191, 0.28)' : 'rgba(13, 148, 136, 0.30)' },
        dragonboat: { mist: dark ? '130, 214, 236' : '56, 156, 178', rim: dark ? 'rgba(34, 211, 238, 0.30)' : 'rgba(185, 28, 28, 0.26)' },
        ghostfest: { mist: dark ? '150, 172, 246' : '92, 110, 196', rim: dark ? 'rgba(127, 156, 245, 0.30)' : 'rgba(55, 48, 163, 0.28)' },
        chongyang: { mist: dark ? '250, 214, 128' : '202, 150, 40', rim: dark ? 'rgba(234, 179, 8, 0.30)' : 'rgba(161, 98, 7, 0.32)' },
        dongzhi: { mist: dark ? '156, 172, 250' : '108, 124, 208', rim: dark ? 'rgba(129, 140, 248, 0.30)' : 'rgba(67, 56, 202, 0.28)' },
        tokyonight: { mist: dark ? '122, 162, 247' : '52, 84, 138', rim: dark ? 'rgba(122, 162, 247, 0.26)' : 'rgba(52, 84, 138, 0.20)' },
        catppuccin: { mist: dark ? '203, 166, 247' : '136, 57, 239', rim: dark ? 'rgba(203, 166, 247, 0.26)' : 'rgba(136, 57, 239, 0.20)' },
        oled: { mist: dark ? '56, 189, 248' : '2, 132, 199', rim: dark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(2, 132, 199, 0.18)' },
        inkwash: { mist: dark ? '148, 163, 184' : '100, 116, 139', rim: dark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(71, 85, 105, 0.20)' },
        rem: { mist: dark ? '86, 184, 255' : '14, 165, 233', rim: dark ? 'rgba(125, 211, 252, 0.34)' : 'rgba(2, 132, 199, 0.28)' },
        ram: { mist: dark ? '251, 113, 133' : '225, 29, 72', rim: dark ? 'rgba(253, 164, 175, 0.34)' : 'rgba(225, 29, 72, 0.28)' },
        remram: { mist: dark ? '167, 139, 250' : '124, 58, 237', rim: dark ? 'rgba(196, 181, 253, 0.34)' : 'rgba(124, 58, 237, 0.28)' },
        miku: { mist: dark ? '45, 212, 191' : '13, 148, 136', rim: dark ? 'rgba(94, 234, 212, 0.36)' : 'rgba(13, 148, 136, 0.28)' },
        raiden: { mist: dark ? '168, 85, 247' : '147, 51, 234', rim: dark ? 'rgba(216, 180, 254, 0.36)' : 'rgba(147, 51, 234, 0.28)' },
        frieren: { mist: dark ? '147, 197, 253' : '37, 99, 235', rim: dark ? 'rgba(253, 224, 71, 0.30)' : 'rgba(37, 99, 235, 0.24)' },
        nier2b: { mist: dark ? '203, 213, 225' : '71, 85, 105', rim: dark ? 'rgba(226, 232, 240, 0.26)' : 'rgba(51, 65, 85, 0.22)' },
        elysia: { mist: dark ? '244, 114, 182' : '219, 39, 119', rim: dark ? 'rgba(249, 168, 212, 0.36)' : 'rgba(219, 39, 119, 0.28)' },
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
        // 垂下的冰锥
        ctx.fillStyle = dark ? 'rgba(198, 232, 255, 0.5)' : 'rgba(120, 172, 226, 0.42)'
        for (const [ix, il, iw] of [[width - 62, 12, 3.4], [width - 72, 8, 2.6], [width - 55, 6, 2.2]]) {
          ctx.beginPath()
          ctx.moveTo(ix - iw / 2, padTop)
          ctx.lineTo(ix + iw / 2, padTop)
          ctx.lineTo(ix, padTop + il)
          ctx.closePath()
          ctx.fill()
        }
        // 积雪小丘
        ctx.strokeStyle = dark ? 'rgba(232, 244, 255, 0.4)' : 'rgba(255, 255, 255, 0.6)'
        ctx.lineWidth = 1.4
        for (const [sx, sw] of [[54, 18], [76, 11]]) {
          ctx.beginPath()
          ctx.moveTo(sx - sw, padTop + height - 2)
          ctx.quadraticCurveTo(sx, padTop + height - 9, sx + sw, padTop + height - 2)
          ctx.stroke()
        }
        // 两枚小雪花
        const flRgb2 = dark ? '219, 240, 255' : '116, 170, 224'
        for (const [fx9, fy9, fr9] of [[width - 88, padTop + 16, 4.2], [40, padTop + 12, 3.2]]) {
          ctx.strokeStyle = `rgba(${flRgb2}, ${dark ? 0.6 : 0.48})`
          ctx.lineWidth = 0.9
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2
            ctx.beginPath()
            ctx.moveTo(fx9, fy9)
            ctx.lineTo(fx9 + Math.cos(ang) * fr9, fy9 + Math.sin(ang) * fr9)
            ctx.stroke()
          }
        }
      } else if (themeId === 'christmas') {
        drawPineSprig(ctx, width - 4, padTop + 4, Math.PI * 0.82, 46, dark)
        drawPineSprig(ctx, width - 10, padTop + 2, Math.PI * 0.62, 32, dark)
        drawPineSprig(ctx, 4, padTop + height - 4, -Math.PI * 0.18, 36, dark)
        // 拐杖糖
        ctx.strokeStyle = dark ? 'rgba(248, 240, 232, 0.85)' : 'rgba(160, 60, 60, 0.75)'
        ctx.lineWidth = 2.6
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(26, padTop + height - 4)
        ctx.lineTo(26, padTop + height - 15)
        ctx.arc(30, padTop + height - 15, 4, Math.PI, 0, false)
        ctx.stroke()
        ctx.strokeStyle = dark ? 'rgba(239, 68, 68, 0.8)' : 'rgba(190, 32, 40, 0.7)'
        ctx.lineWidth = 1
        for (let i = 0; i < 4; i++) {
          ctx.beginPath()
          ctx.moveTo(24.8, padTop + height - 5 - i * 2.6)
          ctx.lineTo(27.2, padTop + height - 6.4 - i * 2.6)
          ctx.stroke()
        }
        // 礼物盒
        ctx.fillStyle = dark ? 'rgba(239, 68, 68, 0.75)' : 'rgba(190, 32, 48, 0.62)'
        ctx.fillRect(56, padTop + height - 12, 14, 10)
        ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.8)' : 'rgba(202, 138, 4, 0.7)'
        ctx.fillRect(61.6, padTop + height - 12, 2.8, 10)
        ctx.fillRect(56, padTop + height - 9, 14, 2.2)
        drawStarShape(ctx, width - 44, padTop + 26, 4.6, 0.2, dark ? '253, 224, 71' : '202, 138, 4', dark ? 0.75 : 0.6)
      } else if (themeId === 'halloween') {
        const webCol = dark ? 'rgba(216, 180, 254, 0.32)' : 'rgba(126, 86, 178, 0.28)'
        drawSpiderWeb(ctx, width, padTop, Math.PI * 0.5, Math.PI, 62, 5, 4, webCol)
        drawSpiderWeb(ctx, 0, padTop + height, -Math.PI * 0.5, 0, 44, 4, 3, webCol)
        // 南瓜灯
        const pumpX = 42
        const pumpY = padTop + height - 13
        ctx.fillStyle = dark ? 'rgba(245, 158, 11, 0.82)' : 'rgba(200, 100, 12, 0.68)'
        ctx.beginPath()
        ctx.ellipse(pumpX, pumpY, 9, 7.4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(120, 60, 10, 0.6)' : 'rgba(140, 66, 10, 0.5)'
        ctx.lineWidth = 0.8
        for (const ox of [-0.4, 0, 0.4]) {
          ctx.beginPath()
          ctx.ellipse(pumpX + 9 * ox * 0.6, pumpY, 8, 7, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.fillStyle = dark ? 'rgba(40, 16, 6, 0.92)' : 'rgba(70, 30, 8, 0.82)'
        ctx.beginPath()
        ctx.moveTo(pumpX - 5, pumpY - 2)
        ctx.lineTo(pumpX - 1.6, pumpY - 2)
        ctx.lineTo(pumpX - 3.4, pumpY + 1)
        ctx.closePath()
        ctx.moveTo(pumpX + 1.6, pumpY - 2)
        ctx.lineTo(pumpX + 5, pumpY - 2)
        ctx.lineTo(pumpX + 3.4, pumpY + 1)
        ctx.closePath()
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(pumpX - 4.4, pumpY + 2.4)
        ctx.quadraticCurveTo(pumpX, pumpY + 5.6, pumpX + 4.4, pumpY + 2.4)
        ctx.quadraticCurveTo(pumpX, pumpY + 3.6, pumpX - 4.4, pumpY + 2.4)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(74, 120, 52, 0.9)' : 'rgba(90, 110, 50, 0.7)'
        ctx.fillRect(pumpX - 1.2, pumpY - 9.6, 2.4, 3)
        drawTinyBat(ctx, width - 40, padTop + 30, 5.2, 1.2, dark, dark ? 0.6 : 0.45)
        // 糖果
        ctx.fillStyle = dark ? 'rgba(244, 114, 182, 0.72)' : 'rgba(190, 24, 93, 0.55)'
        ctx.beginPath()
        ctx.ellipse(66, padTop + height - 8, 3, 2.2, 0.3, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(69, padTop + height - 8)
        ctx.lineTo(73, padTop + height - 10)
        ctx.lineTo(73, padTop + height - 6)
        ctx.closePath()
        ctx.fill()
      } else if (themeId === 'sakura') {
        drawSakuraTwig(ctx, width - 2, padTop + 4, Math.PI * 0.82, 52, dark)
        drawSakuraTwig(ctx, 2, padTop + height - 4, -Math.PI * 0.16, 40, dark)
        // 枝头三朵完整樱花
        const sakRgb = dark ? '255, 208, 228' : '226, 122, 160'
        for (const [sx9, sy9, sr9, sa9] of [[width - 30, padTop + 12, 4.6, 0.72], [width - 46, padTop + 22, 3.6, 0.6], [18, padTop + height - 18, 4.0, 0.62]]) {
          for (let k = 0; k < 5; k++) {
            const ang = (k / 5) * Math.PI * 2 - Math.PI / 2
            ctx.fillStyle = `rgba(${sakRgb}, ${dark ? sa9 * 0.7 : sa9 * 0.62})`
            ctx.beginPath()
            ctx.ellipse(sx9 + Math.cos(ang) * sr9 * 0.52, sy9 + Math.sin(ang) * sr9 * 0.52, sr9 * 0.42, sr9 * 0.34, ang, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = dark ? 'rgba(255, 244, 210, 0.8)' : 'rgba(255, 240, 180, 0.85)'
          ctx.beginPath()
          ctx.arc(sx9, sy9, sr9 * 0.2, 0, Math.PI * 2)
          ctx.fill()
        }
        // 飘落的花瓣
        for (const [px9, py9, pr9, pa9] of [[width - 64, padTop + 8, 2.6, 0.5], [34, padTop + 10, 2.2, 0.42], [width - 96, padTop + 26, 1.9, 0.36]]) {
          ctx.fillStyle = `rgba(${sakRgb}, ${dark ? pa9 : pa9 * 0.8})`
          ctx.beginPath()
          ctx.ellipse(px9, py9, pr9, pr9 * 0.6, 0.7, 0, Math.PI * 2)
          ctx.fill()
        }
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
        // 两只萤火虫
        for (const [fxx, fyy, fss] of [[width - 44, padTop + 26, 1], [64, padTop + 20, 0.85]]) {
          drawGlowingDot(ctx, fxx, fyy, 2.6 * fss, '255, 250, 190', dark ? 0.7 : 0.5)
          ctx.fillStyle = dark ? 'rgba(255, 250, 200, 0.35)' : 'rgba(120, 160, 60, 0.3)'
          ctx.beginPath()
          ctx.ellipse(fxx - 1.6 * fss, fyy - 2.2 * fss, 1.6, 0.8, -0.5, 0, Math.PI * 2)
          ctx.ellipse(fxx + 1.6 * fss, fyy - 2.2 * fss, 1.6, 0.8, 0.5, 0, Math.PI * 2)
          ctx.fill()
        }
        // 草叶与露珠
        ctx.strokeStyle = dark ? 'rgba(150, 226, 160, 0.35)' : 'rgba(34, 130, 74, 0.28)'
        ctx.lineWidth = 1.1
        for (const [gx9, gh9, lean9] of [[26, 14, -3], [34, 18, 2], [42, 11, 5]]) {
          ctx.beginPath()
          ctx.moveTo(gx9, padTop + height - 1)
          ctx.quadraticCurveTo(gx9 + lean9, padTop + height - gh9 * 0.6, gx9 + lean9 * 1.6, padTop + height - gh9)
          ctx.stroke()
        }
        drawGlowingDot(ctx, 34 + 3, padTop + height - 18, 1.4, '220, 255, 220', dark ? 0.5 : 0.4)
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
        // 银杏扇叶 + 稻穗 + 蘑菇
        const ginkRgb = dark ? '255, 226, 138' : '196, 148, 28'
        for (const [gx8, gy8, gr8, ga8] of [[width - 42, padTop + 9, 4.2, 0.6], [width - 54, padTop + 15, 3.0, 0.46]]) {
          ctx.fillStyle = `rgba(${ginkRgb}, ${dark ? ga8 : ga8 * 0.8})`
          ctx.beginPath()
          ctx.moveTo(gx8, gy8 + gr8 * 0.7)
          ctx.quadraticCurveTo(gx8 - gr8, gy8 - gr8 * 0.5, gx8, gy8 - gr8 * 0.9)
          ctx.quadraticCurveTo(gx8 + gr8, gy8 - gr8 * 0.5, gx8, gy8 + gr8 * 0.7)
          ctx.fill()
          ctx.strokeStyle = `rgba(${ginkRgb}, ${dark ? ga8 * 0.5 : ga8 * 0.4})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(gx8, gy8 + gr8 * 0.6)
          ctx.lineTo(gx8, gy8 - gr8 * 0.7)
          ctx.stroke()
        }
        drawWheat(ctx, 44, padTop + 14, 4.6, -0.24, dark ? '240, 208, 138' : '176, 124, 32', dark ? 0.6 : 0.5)
        drawWheat(ctx, 56, padTop + 9, 3.4, 0.3, dark ? '240, 208, 138' : '176, 124, 32', dark ? 0.48 : 0.4)
        // 蘑菇
        ctx.fillStyle = dark ? 'rgba(255, 220, 200, 0.5)' : 'rgba(168, 96, 70, 0.42)'
        ctx.beginPath()
        ctx.moveTo(22, padTop + height - 10)
        ctx.quadraticCurveTo(22, padTop + height - 17, 28, padTop + height - 12)
        ctx.quadraticCurveTo(24, padTop + height - 9, 22, padTop + height - 10)
        ctx.fill()
      } else if (themeId === 'lunar') {
        drawMiniLantern(ctx, width - 16, padTop + 10, dark)
        // 左下角放置灯笼：避开首行文字，只作角落点缀
        drawMiniLantern(ctx, 20, padTop + height - 16, dark)
        // 一串鞭炮
        const fireRgb = dark ? '239, 86, 78' : '176, 32, 32'
        for (let i = 0; i < 5; i++) {
          const bx9 = width - 40 - i * 7
          const by9 = padTop + 8 + i * 2.2
          ctx.fillStyle = `rgba(${fireRgb}, ${dark ? 0.8 : 0.66})`
          ctx.fillRect(bx9 - 2.2, by9, 4.4, 8)
          ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.7)' : 'rgba(217, 119, 6, 0.6)'
          ctx.fillRect(bx9 - 2.2, by9, 4.4, 1.6)
        }
        ctx.strokeStyle = dark ? 'rgba(253, 224, 71, 0.5)' : 'rgba(180, 120, 20, 0.45)'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(width - 40, padTop + 7)
        ctx.lineTo(width - 68, padTop + 18)
        ctx.stroke()
        // 红包
        ctx.fillStyle = dark ? 'rgba(248, 72, 72, 0.78)' : 'rgba(196, 34, 40, 0.66)'
        ctx.fillRect(44, padTop + height - 17, 13, 9)
        ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.85)' : 'rgba(214, 158, 40, 0.75)'
        ctx.beginPath()
        ctx.arc(50.5, padTop + height - 11, 2.2, 0, Math.PI * 2)
        ctx.fill()
        drawSparkle(ctx, 64, padTop + height - 8, 3.2, '255, 226, 150', dark ? 0.5 : 0.4)
      } else if (themeId === 'newyear') {
        const rgb = dark ? '253, 224, 71' : '202, 138, 4'
        drawSparkle(ctx, width - 16, padTop + 14, 7, rgb, dark ? 0.8 : 0.7)
        drawSparkle(ctx, width - 34, padTop + 8, 4, rgb, dark ? 0.6 : 0.5)
        drawSparkle(ctx, 18, padTop + height - 12, 5.5, rgb, dark ? 0.7 : 0.6)
        drawGlowingDot(ctx, width - 10, padTop + 30, 2.4, rgb, 0.55)
        drawGlowingDot(ctx, 34, padTop + height - 8, 2, rgb, 0.5)
        // 香槟杯
        const glassRgb = dark ? '226, 236, 250' : '92, 104, 130'
        ctx.strokeStyle = `rgba(${glassRgb}, ${dark ? 0.55 : 0.45})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(26, padTop + height - 20)
        ctx.lineTo(24, padTop + height - 12)
        ctx.lineTo(32, padTop + height - 12)
        ctx.lineTo(30, padTop + height - 20)
        ctx.moveTo(28, padTop + height - 12)
        ctx.lineTo(28, padTop + height - 5)
        ctx.moveTo(24.5, padTop + height - 5)
        ctx.lineTo(31.5, padTop + height - 5)
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.5)' : 'rgba(202, 138, 4, 0.4)'
        ctx.fillRect(24.6, padTop + height - 17, 6.6, 3)
        // 卷曲彩带
        const beltRgb = ['255, 148, 172', '253, 224, 71', '150, 200, 246']
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = `rgba(${beltRgb[i]}, ${dark ? 0.6 : 0.46})`
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.moveTo(width - 56 - i * 9, padTop + 6)
          ctx.quadraticCurveTo(width - 50 - i * 9, padTop + 14, width - 58 - i * 9, padTop + 20 + i * 3)
          ctx.stroke()
        }
      } else if (themeId === 'valentine') {
        const rgb = dark ? '251, 113, 133' : '225, 29, 72'
        drawHeart(ctx, width - 16, padTop + 14, 6.5, 0.4, rgb, dark ? 0.7 : 0.6)
        drawHeart(ctx, width - 32, padTop + 8, 4, -0.5, rgb, dark ? 0.5 : 0.45)
        drawHeart(ctx, 16, padTop + height - 12, 5.5, -0.3, rgb, dark ? 0.6 : 0.5)
        drawHeart(ctx, 30, padTop + height - 6, 3.2, 0.5, rgb, dark ? 0.45 : 0.4)
        // 丝带蝴蝶结
        ctx.strokeStyle = dark ? 'rgba(251, 113, 133, 0.7)' : 'rgba(190, 24, 93, 0.6)'
        ctx.lineWidth = 1.4
        for (const s of [-1, 1]) {
          ctx.beginPath()
          ctx.moveTo(46, padTop + height - 12)
          ctx.quadraticCurveTo(46 + s * 7, padTop + height - 20, 46 + s * 9, padTop + height - 12)
          ctx.quadraticCurveTo(46 + s * 6, padTop + height - 8, 46, padTop + height - 12)
          ctx.stroke()
        }
        // 巧克力盒
        ctx.fillStyle = dark ? 'rgba(120, 52, 66, 0.85)' : 'rgba(140, 70, 88, 0.7)'
        ctx.fillRect(58, padTop + height - 14, 16, 11)
        ctx.fillStyle = dark ? 'rgba(251, 191, 36, 0.6)' : 'rgba(190, 140, 30, 0.55)'
        ctx.fillRect(58, padTop + height - 14, 16, 2)
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.arc(62 + i * 4.6, padTop + height - 8, 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
        // 情书
        ctx.fillStyle = dark ? 'rgba(255, 240, 244, 0.8)' : 'rgba(250, 236, 240, 0.9)'
        ctx.fillRect(width - 52, padTop + height - 16, 14, 10)
        ctx.strokeStyle = dark ? 'rgba(190, 24, 93, 0.6)' : 'rgba(190, 24, 93, 0.5)'
        ctx.lineWidth = 0.7
        ctx.beginPath()
        ctx.moveTo(width - 52, padTop + height - 16)
        ctx.lineTo(width - 45, padTop + height - 10)
        ctx.lineTo(width - 38, padTop + height - 16)
        ctx.stroke()
      } else if (themeId === 'midautumn') {
        drawCrescent(ctx, width - 22, padTop + 18, 9, dark)
        drawMiniLantern(ctx, 20, padTop + height - 16, dark)
        // 月饼：圆饼 + 花边 + 中心纹
        const cakeX = 44
        const cakeY = padTop + height - 12
        ctx.fillStyle = dark ? 'rgba(226, 176, 96, 0.82)' : 'rgba(176, 118, 40, 0.7)'
        ctx.beginPath()
        ctx.arc(cakeX, cakeY, 8, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(120, 78, 26, 0.65)' : 'rgba(120, 78, 26, 0.55)'
        ctx.lineWidth = 0.9
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2
          ctx.beginPath()
          ctx.arc(cakeX + Math.cos(ang) * 6.2, cakeY + Math.sin(ang) * 6.2, 1.1, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(cakeX, cakeY, 3.4, 0, Math.PI * 2)
        ctx.stroke()
        // 桂花枝
        ctx.strokeStyle = dark ? 'rgba(140, 210, 176, 0.4)' : 'rgba(24, 116, 84, 0.34)'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(58, padTop + height - 4)
        ctx.quadraticCurveTo(64, padTop + height - 12, 74, padTop + height - 14)
        ctx.stroke()
        const osmanRgb = dark ? '253, 224, 120' : '186, 138, 26'
        for (let i = 0; i < 6; i++) {
          drawGlowingDot(ctx, 60 + i * 2.6, padTop + height - 7 - i * 1.5, 1.3, osmanRgb, dark ? 0.6 : 0.5)
        }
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
        // 冰晶与雪坡
        ctx.strokeStyle = dark ? 'rgba(190, 236, 255, 0.45)' : 'rgba(40, 130, 150, 0.34)'
        ctx.lineWidth = 0.9
        for (const [cx9, cy9, cr9] of [[width - 78, padTop + 14, 3.6], [width - 92, padTop + 26, 2.4]]) {
          ctx.beginPath()
          ctx.moveTo(cx9 - cr9, cy9)
          ctx.lineTo(cx9 + cr9, cy9)
          ctx.moveTo(cx9, cy9 - cr9)
          ctx.lineTo(cx9, cy9 + cr9)
          ctx.stroke()
        }
        ctx.strokeStyle = dark ? 'rgba(226, 246, 255, 0.34)' : 'rgba(255, 255, 255, 0.5)'
        ctx.lineWidth = 1.3
        ctx.beginPath()
        ctx.moveTo(46, padTop + height - 2)
        ctx.quadraticCurveTo(62, padTop + height - 10, 78, padTop + height - 2)
        ctx.stroke()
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
        // 一把撑开的油纸伞
        const umbX = 26
        const umbY = padTop + 18
        const umbR = 11
        ctx.fillStyle = dark ? 'rgba(248, 214, 236, 0.42)' : 'rgba(198, 96, 132, 0.34)'
        ctx.beginPath()
        ctx.arc(umbX, umbY, umbR, Math.PI, 0)
        ctx.quadraticCurveTo(umbX + umbR, umbY + 2.4, umbX + umbR * 0.66, umbY + 2.2)
        ctx.quadraticCurveTo(umbX + umbR * 0.33, umbY + 2.4, umbX, umbY + 2.2)
        ctx.quadraticCurveTo(umbX - umbR * 0.33, umbY + 2.4, umbX - umbR * 0.66, umbY + 2.2)
        ctx.quadraticCurveTo(umbX - umbR, umbY + 2.4, umbX - umbR, umbY)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(255, 236, 248, 0.5)' : 'rgba(150, 60, 96, 0.4)'
        ctx.lineWidth = 0.8
        for (let k = 0; k <= 4; k++) {
          const ang = Math.PI + (k / 4) * Math.PI
          ctx.beginPath()
          ctx.moveTo(umbX, umbY)
          ctx.lineTo(umbX + Math.cos(ang) * umbR, umbY + Math.sin(ang) * umbR)
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.moveTo(umbX, umbY)
        ctx.lineTo(umbX, umbY + umbR * 1.1)
        ctx.stroke()
        // 伞尖与滴落的水珠
        ctx.fillStyle = dark ? 'rgba(255, 240, 250, 0.6)' : 'rgba(140, 60, 90, 0.5)'
        ctx.beginPath()
        ctx.arc(umbX, umbY - umbR - 1.2, 1.2, 0, Math.PI * 2)
        ctx.fill()
        for (const [dx9, dy9] of [[umbX - umbR + 2, umbY + 8], [umbX + umbR - 3, umbY + 11]]) {
          ctx.fillStyle = dark ? 'rgba(190, 230, 253, 0.55)' : 'rgba(90, 120, 145, 0.45)'
          ctx.beginPath()
          ctx.ellipse(dx9, dy9, 1.1, 1.8, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (themeId === 'easter') {
        // 复活节：三枚彩蛋 + 小白花 + 晨光
        const eggCols = dark
          ? ['247, 168, 196', '168, 230, 201', '208, 184, 240']
          : ['214, 96, 140', '72, 168, 124', '148, 116, 204']
        drawEasterEgg(ctx, width - 14, padTop + 16, 6.4, -0.18, eggCols[0], dark ? 0.78 : 0.66)
        drawEasterEgg(ctx, width - 30, padTop + 11, 4.6, 0.24, eggCols[1], dark ? 0.66 : 0.56)
        drawEasterEgg(ctx, 15, padTop + height - 14, 5.4, 0.12, eggCols[2], dark ? 0.7 : 0.58)
        const petalRgb = dark ? '255, 236, 246' : '196, 132, 168'
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 - Math.PI / 2
          ctx.fillStyle = `rgba(${petalRgb}, ${dark ? 0.5 : 0.42})`
          ctx.beginPath()
          ctx.ellipse(width - 44 + Math.cos(ang) * 4.2, padTop + 24 + Math.sin(ang) * 4.2, 2.6, 2.1, ang, 0, Math.PI * 2)
          ctx.fill()
        }
        drawGlowingDot(ctx, width - 44, padTop + 24, 1.6, '253, 224, 160', dark ? 0.62 : 0.5)
        drawGlowingDot(ctx, 30, padTop + height - 8, 1.8, '255, 226, 240', dark ? 0.4 : 0.34)
        // 兔子剪影 + 草丛 + 蝴蝶
        const bunRgb = dark ? '246, 240, 255' : '120, 106, 140'
        ctx.fillStyle = `rgba(${bunRgb}, ${dark ? 0.6 : 0.46})`
        ctx.beginPath()
        ctx.ellipse(50, padTop + height - 8, 5.6, 3.6, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(54.6, padTop + height - 11, 2.6, 0, Math.PI * 2)
        ctx.fill()
        for (const [ex, ey, er] of [[53.6, padTop + height - 16, 2.4], [55.8, padTop + height - 16.4, 2.2]]) {
          ctx.beginPath()
          ctx.ellipse(ex, ey, 1.1, er, 0.1, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.strokeStyle = dark ? 'rgba(150, 226, 180, 0.42)' : 'rgba(30, 120, 70, 0.34)'
        ctx.lineWidth = 1
        for (const [gx7, gh7] of [[64, 8], [70, 11], [76, 7]]) {
          ctx.beginPath()
          ctx.moveTo(gx7, padTop + height - 1)
          ctx.quadraticCurveTo(gx7 - 2, padTop + height - gh7 * 0.6, gx7 - 3.5, padTop + height - gh7)
          ctx.stroke()
        }
        ctx.fillStyle = dark ? 'rgba(255, 220, 150, 0.7)' : 'rgba(200, 150, 40, 0.6)'
        ctx.beginPath()
        ctx.ellipse(38, padTop + 14, 3.4, 2.4, -0.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.ellipse(34.4, padTop + 11.4, 2.2, 1.6, 0.5, 0, Math.PI * 2)
        ctx.fill()
      } else if (themeId === 'stpatricks') {
        // 圣帕特里克：四叶草 + 金币 + 一道小彩虹
        const cloverRgb = dark ? '110, 234, 158' : '24, 138, 80'
        drawClover(ctx, width - 16, padTop + 15, 7.6, 0.22, cloverRgb, dark ? 0.8 : 0.7)
        drawClover(ctx, width - 34, padTop + 8, 4.6, -0.35, cloverRgb, dark ? 0.58 : 0.5)
        drawClover(ctx, 17, padTop + height - 14, 5.2, 0.5, cloverRgb, dark ? 0.62 : 0.52)
        const coinRgb = dark ? '253, 224, 71' : '202, 138, 4'
        drawGlowingDot(ctx, width - 24, padTop + 27, 2.2, coinRgb, dark ? 0.7 : 0.58)
        drawGlowingDot(ctx, width - 40, padTop + 22, 1.5, coinRgb, dark ? 0.55 : 0.45)
        ctx.save()
        ctx.lineCap = 'round'
        const bands = ['255, 138, 138', '252, 224, 140', '150, 226, 168', '150, 200, 246']
        for (let i = 0; i < bands.length; i++) {
          ctx.strokeStyle = `rgba(${bands[i]}, ${dark ? 0.26 : 0.2})`
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(width - 6, padTop + 30, 18 - i * 2.4, Math.PI * 0.92, Math.PI * 1.46)
          ctx.stroke()
        }
        ctx.restore()
        // 金锅与散落的金币
        const potX = 46
        const potY = padTop + height - 10
        ctx.fillStyle = dark ? 'rgba(60, 64, 72, 0.85)' : 'rgba(70, 74, 84, 0.7)'
        ctx.beginPath()
        ctx.moveTo(potX - 7, potY - 4)
        ctx.lineTo(potX + 7, potY - 4)
        ctx.quadraticCurveTo(potX + 5, potY + 4, potX, potY + 4)
        ctx.quadraticCurveTo(potX - 5, potY + 4, potX - 7, potY - 4)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.85)' : 'rgba(196, 148, 30, 0.75)'
        ctx.beginPath()
        ctx.ellipse(potX, potY - 4, 7, 2.2, 0, 0, Math.PI * 2)
        ctx.fill()
        for (const [cx6, cy6, cr6] of [[potX - 3, potY - 6.4, 1.8], [potX + 2, potY - 7, 1.6], [potX + 5, potY - 5.6, 1.2]]) {
          ctx.beginPath()
          ctx.arc(cx6, cy6, cr6, 0, Math.PI * 2)
          ctx.fill()
        }
        // 马蹄铁
        ctx.strokeStyle = dark ? 'rgba(110, 234, 158, 0.55)' : 'rgba(24, 120, 74, 0.45)'
        ctx.lineWidth = 2.2
        ctx.beginPath()
        ctx.arc(width - 58, padTop + 22, 5.4, Math.PI * 0.15, Math.PI * 0.85, false)
        ctx.stroke()
      } else if (themeId === 'independence') {
        // 独立日：三颗星 + 红白蓝条纹 + 星尘
        const starRgb = dark ? '226, 236, 255' : '58, 84, 148'
        drawStarShape(ctx, width - 16, padTop + 14, 6.4, -0.1, starRgb, dark ? 0.78 : 0.66)
        drawStarShape(ctx, width - 33, padTop + 8, 3.8, 0.4, starRgb, dark ? 0.58 : 0.48)
        drawStarShape(ctx, 15, padTop + height - 13, 4.6, 0.2, starRgb, dark ? 0.62 : 0.52)
        ctx.save()
        ctx.lineCap = 'round'
        const stripes = ['214, 62, 72', '246, 248, 252', '58, 88, 168']
        for (let i = 0; i < stripes.length; i++) {
          ctx.strokeStyle = `rgba(${stripes[i]}, ${dark ? 0.42 : 0.34})`
          ctx.lineWidth = 2.1
          ctx.beginPath()
          ctx.moveTo(width - 52 + i * 5, padTop + height - 2)
          ctx.lineTo(width - 22 + i * 5, padTop + height - 22)
          ctx.stroke()
        }
        ctx.restore()
        drawGlowingDot(ctx, width - 48, padTop + 16, 1.8, '255, 226, 226', dark ? 0.5 : 0.4)
        drawGlowingDot(ctx, 28, padTop + 26, 1.4, '190, 214, 255', dark ? 0.45 : 0.36)
        // 小旗与烟花余烬
        ctx.strokeStyle = dark ? 'rgba(226, 236, 255, 0.5)' : 'rgba(60, 78, 120, 0.4)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(44, padTop + height - 2)
        ctx.lineTo(44, padTop + height - 16)
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(214, 62, 72, 0.6)' : 'rgba(185, 28, 28, 0.5)'
        ctx.beginPath()
        ctx.moveTo(44, padTop + height - 16)
        ctx.lineTo(56, padTop + height - 13)
        ctx.lineTo(44, padTop + height - 10)
        ctx.closePath()
        ctx.fill()
        for (const [ex8, ey8, er8] of [[62, padTop + 10, 1.6], [68, padTop + 16, 1.2], [58, padTop + 20, 1.0]]) {
          drawGlowingDot(ctx, ex8, ey8, er8, '255, 226, 200', dark ? 0.5 : 0.4)
        }
      } else if (themeId === 'oktoberfest') {
        // 啤酒节：蓝白菱格 + 麦穗 + 上升酒沫
        ctx.save()
        ctx.globalAlpha = dark ? 0.4 : 0.32
        for (let i = 0; i < 7; i++) {
          const dx = width - 8 - i * 9
          ctx.fillStyle = i % 2 === 0 ? 'rgba(216, 234, 250, 0.95)' : 'rgba(96, 136, 188, 0.95)'
          ctx.beginPath()
          ctx.moveTo(dx, padTop + 6)
          ctx.lineTo(dx + 5, padTop + 10)
          ctx.lineTo(dx, padTop + 14)
          ctx.lineTo(dx - 5, padTop + 10)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
        drawWheat(ctx, width - 22, padTop + 26, 5.2, 0.22, dark ? '240, 208, 138' : '176, 124, 32', dark ? 0.72 : 0.6)
        drawWheat(ctx, 16, padTop + height - 14, 4.4, -0.3, dark ? '240, 208, 138' : '176, 124, 32', dark ? 0.6 : 0.5)
        for (const [bx, by, br] of [[width - 42, padTop + 20, 2.2], [width - 48, padTop + 27, 1.5], [30, padTop + height - 6, 1.6]]) {
          ctx.strokeStyle = dark ? 'rgba(255, 244, 214, 0.55)' : 'rgba(180, 148, 88, 0.45)'
          ctx.lineWidth = 0.9
          ctx.beginPath()
          ctx.arc(bx, by, br, 0, Math.PI * 2)
          ctx.stroke()
        }
        // 啤酒杯：杯身 + 泡沫
        const mugX = 40
        const mugY = padTop + height - 10
        ctx.fillStyle = dark ? 'rgba(255, 232, 168, 0.55)' : 'rgba(196, 148, 40, 0.45)'
        ctx.fillRect(mugX - 5, mugY - 12, 10, 12)
        ctx.strokeStyle = dark ? 'rgba(255, 244, 214, 0.6)' : 'rgba(150, 110, 30, 0.5)'
        ctx.lineWidth = 1
        ctx.strokeRect(mugX - 5, mugY - 12, 10, 12)
        ctx.beginPath()
        ctx.arc(mugX + 6.4, mugY - 8, 3.4, -Math.PI * 0.5, Math.PI * 0.5)
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(255, 252, 240, 0.85)' : 'rgba(255, 255, 250, 0.9)'
        for (const [fx8, fy8, fr8] of [[mugX - 2.6, mugY - 13, 2.6], [mugX + 1.4, mugY - 14, 2.2], [mugX + 3.6, mugY - 12, 1.6]]) {
          ctx.beginPath()
          ctx.arc(fx8, fy8, fr8, 0, Math.PI * 2)
          ctx.fill()
        }
        // 椒盐卷饼
        ctx.strokeStyle = dark ? 'rgba(214, 150, 78, 0.75)' : 'rgba(150, 90, 30, 0.62)'
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.arc(64, padTop + height - 8, 4.6, Math.PI * 0.9, Math.PI * 2.1)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(60, padTop + height - 5)
        ctx.quadraticCurveTo(64, padTop + height - 10, 68, padTop + height - 5)
        ctx.stroke()
      } else if (themeId === 'carnival') {
        // 狂欢节：羽毛面具 + 飘带 + 彩纸微光
        ctx.save()
        ctx.translate(width - 27, padTop + 16)
        ctx.rotate(-0.12)
        ctx.fillStyle = dark ? 'rgba(232, 121, 249, 0.55)' : 'rgba(162, 28, 175, 0.40)'
        ctx.beginPath()
        ctx.moveTo(-16, 0)
        ctx.quadraticCurveTo(-8, -7, 0, -1)
        ctx.quadraticCurveTo(8, -7, 16, 0)
        ctx.quadraticCurveTo(10, 9, 0, 6)
        ctx.quadraticCurveTo(-10, 9, -16, 0)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(20, 12, 28, 0.85)' : 'rgba(255, 255, 255, 0.55)'
        ctx.beginPath()
        ctx.ellipse(-6.5, 0.5, 3.4, 2.2, 0.2, 0, Math.PI * 2)
        ctx.ellipse(6.5, 0.5, 3.4, 2.2, -0.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        drawFeather(ctx, width - 10, padTop + 30, 6.2, 0.34, dark ? '253, 224, 71' : '158, 118, 10', dark ? 0.6 : 0.5)
        drawFeather(ctx, width - 20, padTop + 33, 5.0, 0.16, dark ? '134, 239, 172' : '22, 132, 74', dark ? 0.5 : 0.42)
        const confettiRgb = ['247, 168, 196', '253, 224, 71', '134, 239, 172', '190, 200, 255']
        for (let i = 0; i < 6; i++) {
          const cx2 = 14 + ((i * 13) % 34)
          const cy2 = padTop + height - 6 - ((i * 9) % 18)
          ctx.fillStyle = `rgba(${confettiRgb[i % confettiRgb.length]}, ${dark ? 0.6 : 0.48})`
          ctx.save()
          ctx.translate(cx2, cy2)
          ctx.rotate((i * 0.7) % Math.PI)
          ctx.fillRect(-2.1, -0.8, 4.2, 1.6)
          ctx.restore()
        }
        // 小鼓与鼓槌
        const cdX = 62
        const cdY = padTop + height - 10
        ctx.fillStyle = dark ? 'rgba(196, 86, 220, 0.7)' : 'rgba(150, 40, 170, 0.55)'
        ctx.beginPath()
        ctx.ellipse(cdX, cdY, 7, 5, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(253, 224, 140, 0.75)' : 'rgba(200, 160, 50, 0.6)'
        ctx.beginPath()
        ctx.ellipse(cdX, cdY - 1, 5.4, 3.6, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(255, 226, 160, 0.6)' : 'rgba(170, 130, 40, 0.5)'
        ctx.lineWidth = 1.1
        for (const s of [-1, 1]) {
          ctx.beginPath()
          ctx.moveTo(cdX + s * 7.6, cdY - 9)
          ctx.lineTo(cdX + s * 2.2, cdY - 1)
          ctx.stroke()
        }
      } else if (themeId === 'thanksgiving') {
        // 感恩节：小南瓜 + 麦穗 + 暖光
        const px = width - 18
        const py = padTop + 18
        const pr = 7.2
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.6)
        pg.addColorStop(0, dark ? 'rgba(251, 146, 60, 0.34)' : 'rgba(234, 88, 12, 0.22)')
        pg.addColorStop(1, 'rgba(251, 146, 60, 0)')
        ctx.fillStyle = pg
        ctx.beginPath()
        ctx.arc(px, py, pr * 2.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(234, 122, 42, 0.82)' : 'rgba(196, 104, 26, 0.68)'
        ctx.beginPath()
        ctx.ellipse(px, py, pr, pr * 0.82, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(120, 52, 18, 0.6)' : 'rgba(140, 66, 22, 0.45)'
        ctx.lineWidth = 0.9
        for (const ox of [-0.45, 0, 0.45]) {
          ctx.beginPath()
          ctx.ellipse(px + pr * ox * 0.6, py, pr * 0.92, pr * 0.8, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.fillStyle = dark ? 'rgba(74, 104, 52, 0.85)' : 'rgba(96, 118, 58, 0.6)'
        ctx.fillRect(px - 1.2, py - pr * 1.16, 2.4, pr * 0.4)
        drawWheat(ctx, width - 40, padTop + 26, 4.8, 0.32, dark ? '236, 200, 132' : '176, 124, 32', dark ? 0.66 : 0.54)
        drawWheat(ctx, 16, padTop + height - 13, 4.2, -0.28, dark ? '236, 200, 132' : '176, 124, 32', dark ? 0.56 : 0.46)
        drawGlowingDot(ctx, px - pr * 1.6, py - pr * 0.4, 1.7, '255, 214, 150', dark ? 0.5 : 0.4)
        // 玉米
        const cornX = 48
        const cornY = padTop + height - 10
        ctx.fillStyle = dark ? 'rgba(253, 210, 110, 0.8)' : 'rgba(200, 160, 40, 0.7)'
        ctx.beginPath()
        ctx.ellipse(cornX, cornY, 3.4, 6.2, 0.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(180, 130, 20, 0.5)' : 'rgba(150, 110, 20, 0.45)'
        ctx.lineWidth = 0.6
        for (let i = 0; i < 4; i++) {
          ctx.beginPath()
          ctx.moveTo(cornX - 3, cornY - 4 + i * 2.6)
          ctx.lineTo(cornX + 3, cornY - 4.6 + i * 2.6)
          ctx.stroke()
        }
        // 玉米叶
        ctx.strokeStyle = dark ? 'rgba(150, 200, 120, 0.55)' : 'rgba(70, 120, 50, 0.45)'
        ctx.lineWidth = 1.2
        for (const s of [-1, 1]) {
          ctx.beginPath()
          ctx.moveTo(cornX, cornY + 5)
          ctx.quadraticCurveTo(cornX + s * 5, cornY + 1, cornX + s * 6.4, cornY - 5)
          ctx.stroke()
        }
        // 南瓜派
        ctx.fillStyle = dark ? 'rgba(214, 150, 78, 0.8)' : 'rgba(160, 96, 40, 0.68)'
        ctx.beginPath()
        ctx.ellipse(66, padTop + height - 9, 7, 4.4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(255, 196, 110, 0.7)' : 'rgba(214, 140, 50, 0.6)'
        ctx.beginPath()
        ctx.ellipse(66, padTop + height - 10.4, 5, 2.8, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(150, 90, 30, 0.5)' : 'rgba(120, 70, 24, 0.45)'
        ctx.lineWidth = 0.6
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(66 - 3.4 + i * 3.4, padTop + height - 12.6)
          ctx.lineTo(66 - 2.4 + i * 3.4, padTop + height - 8.4)
          ctx.stroke()
        }
      } else if (themeId === 'superbowl') {
        // 超级碗：橄榄球 + 草皮条纹 + 记分灯光
        drawFootball(ctx, width - 16, padTop + 16, 7.4, 0.5, dark ? '196, 108, 58' : '150, 78, 36', dark ? 0.86 : 0.7)
        drawFootball(ctx, 16, padTop + height - 14, 5.0, -0.7, dark ? '196, 108, 58' : '150, 78, 36', dark ? 0.66 : 0.54)
        const turfRgb = dark ? '110, 234, 158' : '22, 128, 61'
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = `rgba(${turfRgb}, ${(dark ? 0.3 : 0.22) * (1 - i * 0.12)})`
          ctx.fillRect(0, padTop + height - 4 - i * 4, width, 2)
        }
        drawGlowingDot(ctx, width - 36, padTop + 9, 2.2, dark ? '255, 246, 200' : '176, 132, 32', dark ? 0.68 : 0.55)
        drawGlowingDot(ctx, width - 48, padTop + 15, 1.5, '151, 240, 186', dark ? 0.55 : 0.45)
        // 裁判罚旗
        ctx.strokeStyle = dark ? 'rgba(226, 236, 255, 0.5)' : 'rgba(40, 70, 120, 0.4)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(48, padTop + height - 2)
        ctx.lineTo(48, padTop + height - 16)
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(250, 232, 132, 0.8)' : 'rgba(190, 160, 30, 0.68)'
        ctx.beginPath()
        ctx.moveTo(48, padTop + height - 16)
        ctx.lineTo(58, padTop + height - 13)
        ctx.lineTo(48, padTop + height - 10)
        ctx.closePath()
        ctx.fill()
        // 记分牌
        ctx.fillStyle = dark ? 'rgba(24, 34, 30, 0.85)' : 'rgba(40, 60, 52, 0.7)'
        ctx.fillRect(66, padTop + height - 16, 20, 12)
        ctx.fillStyle = dark ? 'rgba(151, 240, 186, 0.8)' : 'rgba(40, 150, 96, 0.7)'
        ctx.fillRect(68, padTop + height - 14, 7, 8)
        ctx.fillRect(77, padTop + height - 14, 7, 8)
      } else if (themeId === 'aprilfools') {
        // 愚人节：小丑铃铛 + 红黄蓝彩纸 + 问号星芒
        const bellRgb = dark ? '253, 224, 71' : '202, 138, 4'
        for (const [bx, by, br] of [[width - 16, padTop + 14, 4.2], [width - 28, padTop + 9, 2.8]]) {
          ctx.fillStyle = `rgba(${bellRgb}, ${dark ? 0.72 : 0.6})`
          ctx.beginPath()
          ctx.arc(bx, by, br, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillRect(bx - br * 0.9, by + br * 0.7, br * 1.8, br * 0.32)
        }
        drawSparkle(ctx, width - 40, padTop + 20, 5.4, dark ? '255, 148, 172' : '190, 18, 60', dark ? 0.7 : 0.58)
        const foolRgb = ['247, 168, 196', '253, 224, 71', '150, 200, 246', '134, 239, 172']
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = `rgba(${foolRgb[i % foolRgb.length]}, ${dark ? 0.62 : 0.5})`
          ctx.save()
          ctx.translate(14 + ((i * 15) % 40), padTop + height - 5 - ((i * 11) % 16))
          ctx.rotate((i * 0.9) % Math.PI)
          ctx.fillRect(-2.2, -0.9, 4.4, 1.8)
          ctx.restore()
        }
        // 弹簧蛇
        ctx.strokeStyle = dark ? 'rgba(134, 239, 172, 0.8)' : 'rgba(22, 132, 74, 0.65)'
        ctx.lineWidth = 1.6
        ctx.lineCap = 'round'
        ctx.beginPath()
        for (let i = 0; i < 14; i++) {
          const sx10 = 58 + i * 2.2
          const sy10 = padTop + height - 6 - Math.abs(Math.sin(i * 0.9)) * 6
          if (i === 0) ctx.moveTo(sx10, sy10)
          else ctx.lineTo(sx10, sy10)
        }
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(134, 239, 172, 0.9)' : 'rgba(22, 132, 74, 0.75)'
        ctx.beginPath()
        ctx.arc(88, padTop + height - 10, 1.8, 0, Math.PI * 2)
        ctx.fill()
        // 滑稽眼镜
        const gRgb = dark ? '255, 148, 172' : '190, 18, 60'
        ctx.strokeStyle = `rgba(${gRgb}, ${dark ? 0.8 : 0.7})`
        ctx.lineWidth = 1.2
        for (const ox of [-4.4, 4.4]) {
          ctx.beginPath()
          ctx.arc(40 + ox, padTop + 12, 3.6, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.moveTo(36, padTop + 12)
        ctx.lineTo(43, padTop + 12)
        ctx.stroke()
      } else if (themeId === 'mothersday') {
        // 母亲节：康乃馨 + 缎带 + 柔光
        const carRgb = dark ? '255, 170, 190' : '214, 62, 110'
        drawCarnation(ctx, width - 17, padTop + 15, 7.2, 0.2, carRgb, dark ? 0.82 : 0.7)
        drawCarnation(ctx, width - 36, padTop + 9, 4.6, -0.4, carRgb, dark ? 0.6 : 0.5)
        drawCarnation(ctx, 16, padTop + height - 14, 5.4, 0.6, carRgb, dark ? 0.64 : 0.52)
        const glow = ctx.createRadialGradient(width - 17, padTop + 15, 0, width - 17, padTop + 15, 22)
        glow.addColorStop(0, dark ? 'rgba(255, 179, 193, 0.24)' : 'rgba(194, 24, 91, 0.16)')
        glow.addColorStop(1, 'rgba(255, 179, 193, 0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(width - 17, padTop + 15, 22, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(255, 214, 222, 0.5)' : 'rgba(194, 24, 91, 0.34)'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(width - 46, padTop + 22)
        ctx.quadraticCurveTo(width - 34, padTop + 14, width - 24, padTop + 20)
        ctx.stroke()
        // 贺卡
        ctx.fillStyle = dark ? 'rgba(255, 244, 248, 0.85)' : 'rgba(252, 240, 246, 0.92)'
        ctx.fillRect(44, padTop + height - 16, 18, 12)
        ctx.strokeStyle = dark ? 'rgba(194, 24, 91, 0.5)' : 'rgba(194, 24, 91, 0.42)'
        ctx.lineWidth = 0.7
        ctx.strokeRect(44, padTop + height - 16, 18, 12)
        ctx.beginPath()
        ctx.moveTo(44, padTop + height - 16)
        ctx.lineTo(53, padTop + height - 10)
        ctx.lineTo(62, padTop + height - 16)
        ctx.stroke()
        // 小蜜蜂
        ctx.fillStyle = dark ? 'rgba(253, 224, 120, 0.85)' : 'rgba(196, 148, 30, 0.7)'
        ctx.beginPath()
        ctx.ellipse(70, padTop + height - 8, 3.2, 2.2, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = dark ? 'rgba(40, 30, 10, 0.75)' : 'rgba(60, 40, 10, 0.65)'
        ctx.fillRect(69, padTop + height - 10.2, 1.1, 4.4)
        ctx.fillRect(71, padTop + height - 10.2, 1.1, 4.4)
        ctx.strokeStyle = dark ? 'rgba(255, 248, 220, 0.6)' : 'rgba(200, 180, 140, 0.6)'
        ctx.lineWidth = 0.7
        ctx.beginPath()
        ctx.ellipse(70, padTop + height - 11.4, 3.2, 1.4, -0.3, 0, Math.PI * 2)
        ctx.stroke()
      } else if (themeId === 'fathersday') {
        // 父亲节：两条领带 + 细格纹
        const tieRgb = dark ? '138, 168, 210' : '47, 75, 110'
        drawTie(ctx, width - 17, padTop + 16, 6.6, 0.16, tieRgb, dark ? 0.8 : 0.68)
        drawTie(ctx, width - 32, padTop + 10, 4.4, -0.3, tieRgb, dark ? 0.58 : 0.48)
        drawTie(ctx, 16, padTop + height - 14, 5.2, 0.34, tieRgb, dark ? 0.62 : 0.5)
        ctx.strokeStyle = dark ? 'rgba(160, 186, 220, 0.22)' : 'rgba(47, 75, 110, 0.18)'
        ctx.lineWidth = 0.8
        for (let i = 0; i < 6; i++) {
          ctx.beginPath()
          ctx.moveTo(width - 60 + i * 9, padTop + height)
          ctx.lineTo(width - 60 + i * 9, padTop + height - 12)
          ctx.stroke()
        }
        drawGlowingDot(ctx, width - 44, padTop + 20, 1.8, dark ? '255, 224, 168' : '176, 124, 32', dark ? 0.6 : 0.48)
        // 咖啡杯
        ctx.fillStyle = dark ? 'rgba(226, 236, 250, 0.6)' : 'rgba(88, 118, 158, 0.5)'
        ctx.fillRect(44, padTop + height - 14, 11, 10)
        ctx.strokeStyle = dark ? 'rgba(226, 236, 250, 0.6)' : 'rgba(88, 118, 158, 0.5)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.arc(56.4, padTop + height - 9, 3.2, -Math.PI * 0.5, Math.PI * 0.5)
        ctx.stroke()
        ctx.strokeStyle = dark ? 'rgba(255, 244, 226, 0.4)' : 'rgba(200, 190, 170, 0.5)'
        ctx.lineWidth = 0.9
        for (const ox of [-2, 2]) {
          ctx.beginPath()
          ctx.moveTo(49.5 + ox, padTop + height - 16)
          ctx.quadraticCurveTo(51 + ox, padTop + height - 19, 49.5 + ox, padTop + height - 22)
          ctx.stroke()
        }
        // 怀表
        ctx.strokeStyle = dark ? 'rgba(255, 226, 168, 0.7)' : 'rgba(176, 124, 32, 0.6)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.arc(72, padTop + height - 10, 5, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(72, padTop + height - 10)
        ctx.lineTo(72, padTop + height - 13)
        ctx.moveTo(72, padTop + height - 10)
        ctx.lineTo(74.4, padTop + height - 8.6)
        ctx.stroke()
      } else if (themeId === 'graduation') {
        // 毕业季：抛起的学士帽 + 金蓝缎带 + 星芒
        const capRgb = dark ? '126, 200, 250' : '2, 132, 199'
        drawCap(ctx, width - 18, padTop + 15, 7.6, -0.22, capRgb, dark ? 0.82 : 0.7)
        drawCap(ctx, width - 38, padTop + 9, 4.8, 0.36, capRgb, dark ? 0.6 : 0.5)
        drawCap(ctx, 16, padTop + height - 14, 5.6, 0.18, capRgb, dark ? 0.64 : 0.52)
        const goldRgb = dark ? '253, 224, 71' : '202, 138, 4'
        drawSparkle(ctx, width - 46, padTop + 24, 5.0, goldRgb, dark ? 0.72 : 0.6)
        drawSparkle(ctx, 30, padTop + height - 22, 3.4, goldRgb, dark ? 0.58 : 0.48)
        ctx.strokeStyle = dark ? 'rgba(253, 224, 71, 0.42)' : 'rgba(202, 138, 4, 0.32)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(width - 52, padTop + 8)
        ctx.quadraticCurveTo(width - 40, padTop + 2, width - 30, padTop + 10)
        ctx.stroke()
        // 文凭卷
        ctx.fillStyle = dark ? 'rgba(250, 244, 232, 0.9)' : 'rgba(246, 240, 226, 0.95)'
        ctx.fillRect(44, padTop + height - 13, 17, 8)
        ctx.strokeStyle = dark ? 'rgba(160, 120, 50, 0.6)' : 'rgba(150, 110, 40, 0.55)'
        ctx.lineWidth = 0.8
        ctx.strokeRect(44, padTop + height - 13, 17, 8)
        ctx.fillStyle = dark ? 'rgba(202, 138, 4, 0.8)' : 'rgba(160, 110, 20, 0.7)'
        ctx.fillRect(51.4, padTop + height - 13, 2.4, 8)
        ctx.beginPath()
        ctx.arc(53.4, padTop + height - 13, 1.4, 0, Math.PI * 2)
        ctx.fill()
        // 帽穗
        ctx.strokeStyle = dark ? 'rgba(253, 224, 71, 0.75)' : 'rgba(180, 130, 20, 0.65)'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(68, padTop + height - 15)
        ctx.quadraticCurveTo(72, padTop + height - 12, 70, padTop + height - 7)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(70, padTop + height - 6, 1.2, 0, Math.PI * 2)
        ctx.fillStyle = dark ? 'rgba(253, 224, 71, 0.8)' : 'rgba(180, 130, 20, 0.7)'
        ctx.fill()
      } else if (themeId === 'dayofdead') {
        // 亡灵节：小糖骷髅 + 万寿菊 + 烛光
        const boneRgb = dark ? '246, 240, 255' : '120, 100, 150'
        ctx.fillStyle = `rgba(${boneRgb}, ${dark ? 0.82 : 0.66})`
        ctx.beginPath()
        ctx.ellipse(width - 17, padTop + 15, 6.4, 5.8, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillRect(width - 20.6, padTop + 18, 7.2, 5.4)
        ctx.fillStyle = dark ? 'rgba(40, 20, 52, 0.9)' : 'rgba(255, 255, 255, 0.75)'
        for (const ex of [-2.6, 2.6]) {
          ctx.beginPath()
          ctx.ellipse(width - 17 + ex, padTop + 14, 1.7, 2.1, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.beginPath()
        ctx.moveTo(width - 19.4, padTop + 18.6)
        ctx.lineTo(width - 17, padTop + 20.4)
        ctx.lineTo(width - 14.6, padTop + 18.6)
        ctx.closePath()
        ctx.fill()
        drawMarigold(ctx, width - 38, padTop + 9, 5.0, 0.3, dark ? '250, 178, 74' : '196, 112, 26', dark ? 0.78 : 0.66)
        drawMarigold(ctx, 16, padTop + height - 14, 5.6, -0.2, dark ? '250, 178, 74' : '196, 112, 26', dark ? 0.64 : 0.54)
        // 两支蜡烛
        for (const [cx, cy, ch2] of [[30, padTop + height - 16, 9], [40, padTop + height - 13, 6.5]]) {
          ctx.fillStyle = dark ? 'rgba(226, 206, 246, 0.6)' : 'rgba(140, 118, 168, 0.5)'
          ctx.fillRect(cx - 1.4, cy - ch2, 2.8, ch2)
          const fl = ctx.createRadialGradient(cx, cy - ch2 - 2, 0, cx, cy - ch2 - 2, 7)
          fl.addColorStop(0, 'rgba(255, 224, 150, 0.75)')
          fl.addColorStop(1, 'rgba(255, 200, 120, 0)')
          ctx.fillStyle = fl
          ctx.beginPath()
          ctx.arc(cx, cy - ch2 - 2, 7, 0, Math.PI * 2)
          ctx.fill()
        }
        // 剪纸旗（papel picado）
        ctx.strokeStyle = dark ? 'rgba(246, 240, 255, 0.4)' : 'rgba(120, 100, 150, 0.34)'
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.moveTo(52, padTop + 8)
        ctx.quadraticCurveTo(width * 0.5, padTop + 14, width - 76, padTop + 9)
        ctx.stroke()
        const papelRgb = ['250, 178, 74', '226, 120, 190', '198, 168, 246']
        for (let i = 0; i < 3; i++) {
          const px10 = 58 + i * 12
          ctx.fillStyle = `rgba(${papelRgb[i]}, ${dark ? 0.55 : 0.42})`
          ctx.beginPath()
          ctx.moveTo(px10 - 5, padTop + 10 + i * 0.6)
          ctx.lineTo(px10 + 5, padTop + 10 + i * 0.6)
          ctx.lineTo(px10 + 5, padTop + 19 + i * 0.6)
          ctx.lineTo(px10, padTop + 22 + i * 0.6)
          ctx.lineTo(px10 - 5, padTop + 19 + i * 0.6)
          ctx.closePath()
          ctx.fill()
          ctx.fillStyle = dark ? 'rgba(40, 20, 52, 0.55)' : 'rgba(255, 255, 255, 0.5)'
          ctx.beginPath()
          ctx.arc(px10, padTop + 14 + i * 0.6, 1.3, 0, Math.PI * 2)
          ctx.fill()
        }
        // 亡灵面包
        ctx.fillStyle = dark ? 'rgba(246, 214, 160, 0.8)' : 'rgba(190, 150, 80, 0.68)'
        ctx.beginPath()
        ctx.ellipse(66, padTop + height - 7, 7.4, 4.4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = dark ? 'rgba(180, 130, 70, 0.6)' : 'rgba(150, 100, 50, 0.5)'
        ctx.lineWidth = 0.7
        for (let i = 0; i < 4; i++) {
          ctx.beginPath()
          ctx.moveTo(61 + i * 3.2, padTop + height - 10)
          ctx.lineTo(61 + i * 3.2, padTop + height - 4)
          ctx.stroke()
        }
      } else if (themeId === 'lanternfest') {
        // 元宵：宫灯 + 垂下的灯谜纸签 + 一碗汤圆 + 金粉
        drawMiniLantern(ctx, width - 16, padTop + 10, dark)
        drawMiniLantern(ctx, 18, padTop + height - 16, dark)
        // 灯谜：一红一金两张纸签，微微歪着垂下来
        drawRiddleSlip(ctx, width - 33, padTop + 5, 11, 13, 0.1, dark ? '236, 72, 72' : '198, 40, 46', dark ? 0.8 : 0.66)
        drawRiddleSlip(ctx, width - 47, padTop + 2, 9, 11, -0.16, dark ? '253, 224, 150' : '214, 158, 44', dark ? 0.76 : 0.62)
        // 汤圆碗
        drawTangyuanBowl(ctx, 32, padTop + height - 12, 8.4, dark ? '238, 216, 190' : '162, 120, 92', dark ? '255, 248, 236' : '150, 128, 104', dark ? 0.6 : 0.48)
        // 金粉与灯芯
        for (const [gx, gy, gr, ga] of [[width - 58, padTop + 24, 2.4, 0.6], [width - 8, padTop + 34, 1.8, 0.5], [56, padTop + height - 22, 2.0, 0.45], [12, padTop + 13, 1.5, 0.4]]) {
          drawGlowingDot(ctx, gx, gy, gr, '255, 224, 160', dark ? ga : ga * 0.8)
        }
        drawSparkle(ctx, width - 51, padTop + 34, 4.2, '255, 238, 190', dark ? 0.55 : 0.44)
        drawSparkle(ctx, 44, padTop + 9, 3.2, '255, 244, 210', dark ? 0.42 : 0.34)
      } else if (themeId === 'qingming') {
        // 清明：柳枝 + 斜雨丝 + 归燕 + 青团 + 一只纸鸢
        const willowRgb = dark ? '150, 226, 190' : '24, 122, 88'
        ctx.strokeStyle = `rgba(${willowRgb}, ${dark ? 0.55 : 0.45})`
        ctx.lineWidth = 1.1
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(width - 2, padTop + 2)
        ctx.quadraticCurveTo(width - 26, padTop + 10, width - 40, padTop + 30)
        ctx.stroke()
        for (let i = 0; i < 7; i++) {
          const t = 0.15 + i * 0.12
          const lx = width - 2 - 40 * t
          const ly = padTop + 2 + 30 * t
          ctx.beginPath()
          ctx.ellipse(lx, ly + 2.6, 1.6, 3.4, 0.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${willowRgb}, ${dark ? 0.45 : 0.36})`
          ctx.fill()
        }
        // 柳条末端再垂几缕细丝
        ctx.strokeStyle = `rgba(${willowRgb}, ${dark ? 0.3 : 0.22})`
        ctx.lineWidth = 0.7
        for (let i = 0; i < 4; i++) {
          const sx = width - 10 - i * 9
          ctx.beginPath()
          ctx.moveTo(sx, padTop + 4 + i * 5)
          ctx.quadraticCurveTo(sx - 3, padTop + 16 + i * 5, sx - 1, padTop + 27 + i * 5)
          ctx.stroke()
        }
        // 归燕两只
        const swallowRgb = dark ? '200, 240, 226' : '26, 96, 82'
        drawSwallow(ctx, width - 62, padTop + 12, 4.0, 0.12, swallowRgb, dark ? 0.68 : 0.54)
        drawSwallow(ctx, width - 76, padTop + 21, 3.0, 0.28, swallowRgb, dark ? 0.54 : 0.42)
        const rainCol = dark ? 'rgba(190, 232, 220, 0.42)' : 'rgba(70, 110, 100, 0.32)'
        ctx.strokeStyle = rainCol
        ctx.lineWidth = 0.9
        for (let k = 0; k < 9; k++) {
          const rx = width - 12 - ((k * 41) % 120)
          const ry = padTop + 6 + ((k * 27) % Math.max(18, height - 12))
          ctx.beginPath()
          ctx.moveTo(rx, ry)
          ctx.lineTo(rx - 2.6, ry + 10)
          ctx.stroke()
        }
        // 青团：一只带艾叶的糯米团子
        const qingRgb = dark ? '132, 214, 176' : '34, 130, 96'
        ctx.fillStyle = `rgba(${qingRgb}, ${dark ? 0.78 : 0.62})`
        ctx.beginPath()
        ctx.arc(26, padTop + height - 10, 4.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(${willowRgb}, ${dark ? 0.5 : 0.4})`
        ctx.beginPath()
        ctx.ellipse(30, padTop + height - 15, 3.2, 1.6, -0.5, 0, Math.PI * 2)
        ctx.fill()
        // 水面涟漪
        ctx.strokeStyle = dark ? 'rgba(170, 226, 214, 0.3)' : 'rgba(60, 120, 108, 0.22)'
        ctx.lineWidth = 0.8
        for (const [cx5, cr5] of [[52, 7], [52, 4]]) {
          ctx.beginPath()
          ctx.ellipse(cx5, padTop + height - 2, cr5, cr5 * 0.3, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
        drawKite(ctx, 20, padTop + height - 18, 5.4, -0.2, dark ? '190, 240, 220' : '32, 138, 124', dark ? 0.7 : 0.58)
      } else if (themeId === 'dragonboat') {
        // 端午：粽子 + 香囊 + 五彩绳 + 龙舟鼓 + 江水
        drawZongzi(ctx, width - 17, padTop + 16, 6.8, 0.16, dark ? '150, 226, 172' : '22, 120, 84', dark ? 0.82 : 0.7)
        drawZongzi(ctx, width - 34, padTop + 9, 4.4, -0.3, dark ? '150, 226, 172' : '22, 120, 84', dark ? 0.6 : 0.5)
        drawDrum(ctx, width - 52, padTop + 20, 5.0, dark ? '186, 66, 48' : '144, 44, 32', dark ? '255, 226, 168' : '230, 190, 120', dark ? 0.68 : 0.56)
        ctx.strokeStyle = dark ? 'rgba(130, 224, 244, 0.5)' : 'rgba(14, 116, 144, 0.4)'
        ctx.lineWidth = 1
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(width - 54, padTop + height - 4 - i * 3.4)
          ctx.quadraticCurveTo(width - 40, padTop + height - 7 - i * 3.4, width - 26, padTop + height - 4 - i * 3.4)
          ctx.stroke()
        }
        // 香囊
        drawSachet(ctx, 30, padTop + height - 17, 6.2, 0.04, dark ? '226, 92, 104' : '162, 44, 58', dark ? '253, 224, 120' : '196, 148, 30', dark ? 0.72 : 0.58)
        // 五彩绳：五色线段编成一条辫子（分段换色），而不是一道彩虹
        const five = ['226, 92, 104', '253, 210, 120', '110, 220, 160', '120, 200, 240', '196, 168, 250']
        const cordX = 56
        const cordY = padTop + height - 11
        const segN = 12
        const segW = 3.6
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        for (let s = 0; s < segN; s++) {
          ctx.strokeStyle = `rgba(${five[s % 5]}, ${dark ? 0.68 : 0.54})`
          ctx.beginPath()
          ctx.moveTo(cordX + s * segW, cordY + Math.sin(s * 1.1) * 1.6)
          ctx.lineTo(cordX + (s + 1) * segW, cordY + Math.sin((s + 1) * 1.1) * 1.6)
          ctx.stroke()
        }
        // 两端散开的线头
        ctx.lineWidth = 0.8
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = `rgba(${five[i]}, ${dark ? 0.5 : 0.4})`
          ctx.beginPath()
          ctx.moveTo(cordX + segN * segW, cordY + Math.sin(segN * 1.1) * 1.6)
          ctx.lineTo(cordX + segN * segW + 4, cordY + 4 + i * 0.9)
          ctx.stroke()
        }
        const moxaRgb = dark ? '120, 220, 160' : '30, 132, 88'
        for (let i = 0; i < 5; i++) {
          const mx = 16 + i * 4.6
          const my = padTop + height - 16
          ctx.beginPath()
          ctx.ellipse(mx, my + i * 2.2, 1.4, 4.2, 0.4 + i * 0.1, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${moxaRgb}, ${dark ? 0.5 : 0.42})`
          ctx.fill()
        }
        // 水花溅点
        for (const [sx2, sy2, sr2] of [[width - 70, padTop + height - 12, 1.5], [width - 76, padTop + height - 18, 1.0], [width - 64, padTop + height - 20, 0.8]]) {
          drawGlowingDot(ctx, sx2, sy2, sr2, '196, 240, 250', dark ? 0.5 : 0.4)
        }
      } else if (themeId === 'ghostfest') {
        // 中元：河灯 + 莲灯 + 岸边芦苇 + 幽蓝雾气 + 星点
        drawRiverLantern(ctx, width - 18, padTop + 16, 6.6, 0.1, dark ? '168, 190, 255' : '70, 62, 180', dark ? 0.8 : 0.66)
        drawRiverLantern(ctx, width - 36, padTop + 10, 4.2, -0.16, dark ? '168, 190, 255' : '70, 62, 180', dark ? 0.58 : 0.48)
        drawLotusLantern(ctx, width - 30, padTop + 26, 5.2, 0, dark ? '196, 214, 255' : '92, 96, 200', dark ? 0.72 : 0.6)
        // 芦苇丛
        drawReedTuft(ctx, 14, padTop + height - 1, Math.min(30, height * 0.72), dark ? '150, 170, 236' : '90, 100, 160', dark ? 0.42 : 0.34, 1)
        drawReedTuft(ctx, 44, padTop + height - 1, Math.min(20, height * 0.5), dark ? '150, 170, 236' : '90, 100, 160', dark ? 0.3 : 0.24, 2)
        ctx.save()
        ctx.globalAlpha = dark ? 0.22 : 0.14
        const mist = ctx.createRadialGradient(width - 30, padTop + 20, 0, width - 30, padTop + 20, 46)
        mist.addColorStop(0, 'rgba(150, 172, 246, 1)')
        mist.addColorStop(1, 'rgba(150, 172, 246, 0)')
        ctx.fillStyle = mist
        ctx.beginPath()
        ctx.arc(width - 30, padTop + 20, 46, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        // 水面反光带
        ctx.fillStyle = dark ? 'rgba(255, 226, 168, 0.12)' : 'rgba(186, 148, 40, 0.1)'
        for (const [rx5, ry5, rw5] of [[width - 46, padTop + height - 4, 26], [width - 34, padTop + height - 8, 16]]) {
          ctx.beginPath()
          ctx.ellipse(rx5, ry5, rw5 * 0.5, 1.6, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        for (const [sx, sy, sr] of [[width - 52, padTop + 8, 1.6], [width - 62, padTop + 16, 1.2], [24, padTop + 20, 1.4], [36, padTop + 12, 1.1], [64, padTop + 24, 0.9]]) {
          drawGlowingDot(ctx, sx, sy, sr, '198, 212, 255', dark ? 0.55 : 0.42)
        }
      } else if (themeId === 'chongyang') {
        // 重阳：菊花 + 茱萸红果 + 山间小亭 + 云纹 + 归雁
        const chrRgb = dark ? '255, 228, 140' : '168, 122, 18'
        drawChrysanthemum(ctx, width - 17, padTop + 15, 6.6, 0.2, chrRgb, dark ? 0.84 : 0.7)
        drawChrysanthemum(ctx, width - 34, padTop + 9, 4.2, -0.4, chrRgb, dark ? 0.6 : 0.5)
        drawChrysanthemum(ctx, 17, padTop + height - 15, 5.0, 0.5, chrRgb, dark ? 0.64 : 0.52)
        // 亭子立在右下角的“山头”上
        const hillRgb = dark ? '120, 100, 56' : '150, 130, 90'
        drawPavilion(ctx, width - 54, padTop + height - 8, 17, hillRgb, dark ? 0.5 : 0.4)
        const berryRgb = dark ? '248, 113, 113' : '176, 40, 44'
        for (const [bx, by, br] of [[width - 46, padTop + 22, 2.2], [width - 52, padTop + 28, 1.6], [34, padTop + height - 8, 1.8]]) {
          ctx.fillStyle = `rgba(${berryRgb}, ${dark ? 0.7 : 0.56})`
          ctx.beginPath()
          ctx.arc(bx, by, br, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.strokeStyle = dark ? 'rgba(255, 240, 190, 0.3)' : 'rgba(161, 98, 7, 0.24)'
        ctx.lineWidth = 0.9
        for (const cy6 of [padTop + 5, padTop + 11]) {
          ctx.beginPath()
          ctx.moveTo(width - 62, cy6)
          ctx.quadraticCurveTo(width - 54, cy6 - 4, width - 46, cy6)
          ctx.quadraticCurveTo(width - 40, cy6 + 3, width - 34, cy6 - 1)
          ctx.stroke()
        }
        // 归雁两只
        const gooseRgb = dark ? '255, 236, 176' : '140, 104, 24'
        drawGoose(ctx, 44, padTop + 10, 3.4, -0.06, gooseRgb, dark ? 0.6 : 0.48)
        drawGoose(ctx, 60, padTop + 16, 2.6, -0.02, gooseRgb, dark ? 0.5 : 0.4)
      } else if (themeId === 'dongzhi') {
        // 冬至：窗棂 + 窗花 + 汤圆碗 + 梅花 + 饺子 + 暖灯
        ctx.strokeStyle = dark ? 'rgba(190, 202, 255, 0.34)' : 'rgba(67, 56, 202, 0.26)'
        ctx.lineWidth = 1.1
        ctx.strokeRect(width - 34, padTop + 4, 30, 26)
        ctx.beginPath()
        ctx.moveTo(width - 19, padTop + 4)
        ctx.lineTo(width - 19, padTop + 30)
        ctx.moveTo(width - 34, padTop + 17)
        ctx.lineTo(width - 4, padTop + 17)
        ctx.stroke()
        // 窗花贴在窗心
        drawPaperCut(ctx, width - 19, padTop + 17, 9.6, 0, dark ? '255, 214, 210' : '186, 56, 74', dark ? 0.42 : 0.34)
        const warm = ctx.createRadialGradient(width - 19, padTop + 17, 0, width - 19, padTop + 17, 22)
        warm.addColorStop(0, dark ? 'rgba(255, 226, 176, 0.22)' : 'rgba(214, 168, 92, 0.16)')
        warm.addColorStop(1, 'rgba(255, 226, 176, 0)')
        ctx.fillStyle = warm
        ctx.beginPath()
        ctx.arc(width - 19, padTop + 17, 22, 0, Math.PI * 2)
        ctx.fill()
        // 梅花：一截梅枝 + 三朵花
        const branchRgb = dark ? 'rgba(160, 170, 220, 0.4)' : 'rgba(84, 92, 140, 0.34)'
        ctx.strokeStyle = branchRgb
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(width - 46, padTop + 30)
        ctx.quadraticCurveTo(width - 56, padTop + 24, width - 62, padTop + 12)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(width - 53, padTop + 22)
        ctx.quadraticCurveTo(width - 47, padTop + 18, width - 43, padTop + 21)
        ctx.stroke()
        const plumRgb = dark ? '255, 190, 210' : '200, 84, 124'
        drawPlumFlower(ctx, width - 62, padTop + 10, 3.6, 0.2, plumRgb, dark ? 0.68 : 0.56)
        drawPlumFlower(ctx, width - 45, padTop + 20, 3.0, -0.3, plumRgb, dark ? 0.6 : 0.5)
        drawPlumFlower(ctx, width - 55, padTop + 25, 2.4, 0.5, plumRgb, dark ? 0.5 : 0.4)
        // 汤圆碗与饺子
        drawTangyuanBowl(ctx, 34, padTop + height - 12, 9, dark ? '228, 224, 250' : '142, 138, 196', dark ? '255, 250, 240' : '236, 230, 244', dark ? 0.6 : 0.48)
        drawDumpling(ctx, 68, padTop + height - 13, 5, 0.12, dark ? '232, 238, 255' : '120, 112, 190', dark ? 0.64 : 0.52)
        drawDumpling(ctx, 82, padTop + height - 8, 3.6, -0.22, dark ? '232, 238, 255' : '120, 112, 190', dark ? 0.5 : 0.4)
        // 雪堆
        ctx.strokeStyle = dark ? 'rgba(226, 234, 255, 0.3)' : 'rgba(255, 255, 255, 0.55)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(6, padTop + height - 2)
        ctx.quadraticCurveTo(14, padTop + height - 7, 22, padTop + height - 2)
        ctx.stroke()
      } else if (themeId === 'tokyonight') {
        // Tokyo Night：右上终端极简 L 型霓虹角标 + 三点状态灯，左下代码折线
        const c1 = dark ? 'rgba(122, 162, 247, 0.48)' : 'rgba(52, 84, 138, 0.34)'
        const c2 = dark ? 'rgba(187, 154, 247, 0.42)' : 'rgba(90, 74, 120, 0.28)'
        ctx.strokeStyle = c1
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(width - 28, padTop + 4)
        ctx.lineTo(width - 6, padTop + 4)
        ctx.lineTo(width - 6, padTop + 22)
        ctx.stroke()
        const dots = ['#f7768e', '#e0af68', '#9ece6a']
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = dots[i]
          ctx.globalAlpha = dark ? 0.62 : 0.55
          ctx.beginPath()
          ctx.arc(width - 36 - i * 7, padTop + 8, 2.1, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
        ctx.strokeStyle = c2
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(8, padTop + height - 18)
        ctx.lineTo(8, padTop + height - 6)
        ctx.lineTo(26, padTop + height - 6)
        ctx.stroke()
      } else if (themeId === 'catppuccin') {
        // Catppuccin：右上柔和摩卡星尘与迷你弯月，左下柔粉暖弧
        const p1 = dark ? 'rgba(203, 166, 247, 0.44)' : 'rgba(136, 57, 239, 0.30)'
        const p2 = dark ? 'rgba(245, 194, 231, 0.42)' : 'rgba(234, 118, 203, 0.32)'
        ctx.strokeStyle = p1
        ctx.lineWidth = 1.3
        ctx.beginPath()
        ctx.arc(width - 18, padTop + 14, 7, 0.35, Math.PI * 1.45)
        ctx.stroke()
        drawSparkle(ctx, width - 32, padTop + 11, 3.2, dark ? '245, 194, 231' : '136, 57, 239', dark ? 0.56 : 0.42)
        drawSparkle(ctx, width - 12, padTop + 26, 2.2, dark ? '148, 226, 213' : '23, 146, 153', dark ? 0.5 : 0.38)
        ctx.strokeStyle = p2
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.moveTo(10, padTop + height - 12)
        ctx.quadraticCurveTo(18, padTop + height - 4, 30, padTop + height - 8)
        ctx.stroke()
      } else if (themeId === 'oled') {
        // OLED 极黑流光：极细高对比直角流光边线
        const g1 = ctx.createLinearGradient(width - 54, padTop + 3, width - 3, padTop + 3)
        g1.addColorStop(0, 'rgba(56, 189, 248, 0)')
        g1.addColorStop(1, dark ? 'rgba(56, 189, 248, 0.65)' : 'rgba(2, 132, 199, 0.42)')
        ctx.strokeStyle = g1
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(width - 54, padTop + 3.5)
        ctx.lineTo(width - 4, padTop + 3.5)
        ctx.lineTo(width - 4, padTop + 26)
        ctx.stroke()
        ctx.fillStyle = dark ? 'rgba(125, 211, 252, 0.72)' : 'rgba(2, 132, 199, 0.48)'
        ctx.beginPath()
        ctx.arc(width - 4, padTop + 3.5, 1.8, 0, Math.PI * 2)
        ctx.fill()
      } else if (themeId === 'inkwash') {
        // 墨韵水墨：右上淡墨竹枝，左下朱红小方印
        const ink = dark ? 'rgba(190, 202, 216, 0.34)' : 'rgba(51, 65, 85, 0.34)'
        ctx.strokeStyle = ink
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(width - 6, padTop + 30)
        ctx.quadraticCurveTo(width - 14, padTop + 16, width - 26, padTop + 5)
        ctx.stroke()
        ctx.fillStyle = ink
        for (const [lx, ly, ang] of [[width - 18, padTop + 12, -0.5], [width - 13, padTop + 19, -0.95], [width - 24, padTop + 10, -0.15]]) {
          ctx.save()
          ctx.translate(lx, ly)
          ctx.rotate(ang)
          ctx.beginPath()
          ctx.ellipse(0, 0, 7, 1.8, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        // 左下朱红小篆印章
        ctx.fillStyle = dark ? 'rgba(220, 82, 72, 0.56)' : 'rgba(185, 48, 42, 0.52)'
        ctx.fillRect(10, padTop + height - 18, 9, 9)
        ctx.strokeStyle = dark ? 'rgba(255, 232, 224, 0.65)' : 'rgba(250, 248, 244, 0.85)'
        ctx.lineWidth = 0.8
        ctx.strokeRect(12, padTop + height - 16, 5, 5)
      } else if (themeId === 'rem') {
        // 雷姆女仆：右上迷你银色流星锤吊坠，左下白蕾丝发箍 + 粉色 X 发卡与小玫瑰
        const blue = dark ? 'rgba(125, 211, 252, 0.58)' : 'rgba(2, 132, 199, 0.48)'
        const pink = dark ? 'rgba(244, 114, 182, 0.68)' : 'rgba(219, 39, 119, 0.58)'
        const lace = dark ? 'rgba(241, 248, 255, 0.52)' : 'rgba(255, 255, 255, 0.82)'
        const silver = dark ? 'rgba(203, 218, 238, 0.62)' : 'rgba(71, 95, 125, 0.52)'
        // 右上流星锤银链与尖刺球
        const mx = width - 16, my = padTop + 21
        ctx.strokeStyle = silver
        ctx.lineWidth = 1.0
        for (let k = 0; k < 4; k++) {
          ctx.beginPath()
          ctx.ellipse(width - 10 - k * 1.5, padTop + 3 + k * 3.8, 1.5, 2.2, 0.35, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.fillStyle = silver
        ctx.beginPath()
        ctx.arc(mx, my, 4.6, 0, Math.PI * 2)
        ctx.fill()
        for (let s = 0; s < 6; s++) {
          const ang = s * (Math.PI / 3) + 0.3
          ctx.beginPath()
          ctx.moveTo(mx + Math.cos(ang - 0.24) * 4.2, my + Math.sin(ang - 0.24) * 4.2)
          ctx.lineTo(mx + Math.cos(ang) * 7.6, my + Math.sin(ang) * 7.6)
          ctx.lineTo(mx + Math.cos(ang + 0.24) * 4.2, my + Math.sin(ang + 0.24) * 4.2)
          ctx.closePath()
          ctx.fill()
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
        ctx.beginPath()
        ctx.arc(mx - 1.4, my - 1.4, 1.3, 0, Math.PI * 2)
        ctx.fill()
        // 左下白蕾丝弧线 + 粉色小花 + X 发卡
        const lx = 13, ly = padTop + height - 11
        ctx.strokeStyle = lace
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(lx + 4, ly + 8, 14, -Math.PI * 0.82, -Math.PI * 0.25)
        ctx.stroke()
        ctx.fillStyle = pink
        ctx.beginPath()
        ctx.arc(lx + 2, ly - 2, 2.7, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = pink
        ctx.lineWidth = 1.35
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(lx + 8, ly - 5)
        ctx.lineTo(lx + 14, ly + 1)
        ctx.moveTo(lx + 14, ly - 5)
        ctx.lineTo(lx + 8, ly + 1)
        ctx.stroke()
        ctx.fillStyle = blue
        ctx.beginPath()
        ctx.arc(lx + 19, ly - 1, 1.6, 0, Math.PI * 2)
        ctx.fill()
      } else if (themeId === 'ram') {
        // 拉姆女仆：右上青翠风魔法旋涡，左下白蕾丝发箍 + 水蓝玫瑰与 X 发卡
        const pink = dark ? 'rgba(251, 113, 133, 0.65)' : 'rgba(225, 29, 72, 0.54)'
        const blue = dark ? 'rgba(125, 211, 252, 0.70)' : 'rgba(2, 132, 199, 0.58)'
        const wind = dark ? 'rgba(110, 231, 183, 0.58)' : 'rgba(16, 185, 129, 0.50)'
        ctx.strokeStyle = wind
        ctx.lineWidth = 1.4
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.arc(width - 17, padTop + 16, 8, 0.3, Math.PI * 1.55)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(width - 17, padTop + 16, 4.2, -0.5, Math.PI * 1.1)
        ctx.stroke()
        const lx = 13, ly = padTop + height - 11
        ctx.fillStyle = blue
        ctx.beginPath()
        ctx.arc(lx + 2, ly - 2, 2.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = blue
        ctx.lineWidth = 1.35
        ctx.beginPath()
        ctx.moveTo(lx + 8, ly - 5); ctx.lineTo(lx + 14, ly + 1)
        ctx.moveTo(lx + 14, ly - 5); ctx.lineTo(lx + 8, ly + 1)
        ctx.stroke()
        ctx.fillStyle = pink
        ctx.beginPath()
        ctx.arc(lx + 19, ly - 1, 1.7, 0, Math.PI * 2)
        ctx.fill()
      } else if (themeId === 'remram') {
        // 雷姆 & 拉姆双子：右上冰蓝×樱粉双星，左下双色蝴蝶结
        const blue = dark ? 'rgba(125, 211, 252, 0.72)' : 'rgba(2, 132, 199, 0.62)'
        const pink = dark ? 'rgba(251, 113, 133, 0.72)' : 'rgba(225, 29, 72, 0.62)'
        for (const [sx, sy, sr, col] of [[width - 14, padTop + 13, 5.5, blue], [width - 25, padTop + 21, 4.6, pink]]) {
          ctx.fillStyle = col
          ctx.beginPath()
          ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy)
          ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy)
          ctx.quadraticCurveTo(sx, sy, sx, sy - sr); ctx.fill()
        }
        const lx = 15, ly = padTop + height - 12
        ctx.fillStyle = pink
        ctx.beginPath(); ctx.ellipse(lx - 4, ly, 4.5, 2.5, -0.3, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = blue
        ctx.beginPath(); ctx.ellipse(lx + 4, ly, 4.5, 2.5, 0.3, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath(); ctx.arc(lx, ly, 1.8, 0, Math.PI * 2); ctx.fill()
      } else if (themeId === 'miku') {
        // 初音未来：右上葱绿八分音符与声波条，左下 01 荧光方块与红黑发圈
        const teal = dark ? 'rgba(45, 212, 191, 0.72)' : 'rgba(13, 148, 136, 0.62)'
        const magenta = dark ? 'rgba(244, 63, 94, 0.68)' : 'rgba(225, 29, 72, 0.56)'
        ctx.fillStyle = teal
        ctx.strokeStyle = teal
        ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.ellipse(width - 20, padTop + 22, 3.2, 2.3, -0.35, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.moveTo(width - 17.4, padTop + 21); ctx.lineTo(width - 17.4, padTop + 9); ctx.lineTo(width - 10, padTop + 12); ctx.stroke()
        // 左下红黑发圈方块 + 迷你声波
        ctx.strokeStyle = magenta
        ctx.lineWidth = 1.4
        ctx.strokeRect(10, padTop + height - 18, 8, 8)
        ctx.fillStyle = teal
        for (let b = 0; b < 4; b++) {
          const bh = [4, 8, 6, 3][b]
          ctx.fillRect(22 + b * 3.5, padTop + height - 10 - bh, 2, bh)
        }
      } else if (themeId === 'raiden') {
        // 雷电将军：右上诸愿百眼之轮迷你雷环，左下紫色闪电弧
        const purp = dark ? 'rgba(192, 132, 252, 0.72)' : 'rgba(147, 51, 234, 0.60)'
        const gold = dark ? 'rgba(250, 204, 21, 0.56)' : 'rgba(180, 130, 16, 0.50)'
        ctx.strokeStyle = purp
        ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.arc(width - 17, padTop + 16, 7.5, 0, Math.PI * 2); ctx.stroke()
        ctx.fillStyle = gold
        for (let k = 0; k < 3; k++) {
          const ang = k * (Math.PI * 2 / 3) - Math.PI / 2
          ctx.beginPath(); ctx.arc(width - 17 + Math.cos(ang) * 7.5, padTop + 16 + Math.sin(ang) * 7.5, 1.5, 0, Math.PI * 2); ctx.fill()
        }
        ctx.strokeStyle = purp
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(11, padTop + height - 8)
        ctx.lineTo(17, padTop + height - 15)
        ctx.lineTo(15, padTop + height - 15)
        ctx.lineTo(22, padTop + height - 22)
        ctx.stroke()
      } else if (themeId === 'frieren') {
        // 芙莉莲：右上赤红宝石法杖端，左下荧光蓝白苍月草花
        const gold = dark ? 'rgba(253, 224, 71, 0.65)' : 'rgba(180, 130, 16, 0.55)'
        const ruby = dark ? 'rgba(248, 113, 113, 0.76)' : 'rgba(220, 38, 38, 0.66)'
        const blue = dark ? 'rgba(147, 197, 253, 0.72)' : 'rgba(37, 99, 235, 0.60)'
        ctx.strokeStyle = gold
        ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.arc(width - 16, padTop + 14, 6.2, -Math.PI * 0.2, Math.PI * 1.25); ctx.stroke()
        ctx.fillStyle = ruby
        ctx.beginPath(); ctx.arc(width - 16, padTop + 14, 2.7, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = blue
        for (let p = 0; p < 5; p++) {
          const ang = p * (Math.PI * 2 / 5)
          ctx.beginPath()
          ctx.ellipse(16 + Math.cos(ang) * 3.8, padTop + height - 13 + Math.sin(ang) * 3.8, 2.8, 1.4, ang, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (themeId === 'nier2b') {
        // 2B：右上纯白契约斜剑锋，左下月之泪极简六瓣白花
        const silver = dark ? 'rgba(226, 232, 240, 0.62)' : 'rgba(51, 65, 85, 0.56)'
        ctx.strokeStyle = silver
        ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.moveTo(width - 26, padTop + 25); ctx.lineTo(width - 9, padTop + 8); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(width - 24, padTop + 19); ctx.lineTo(width - 19, padTop + 24); ctx.stroke()
        ctx.fillStyle = silver
        for (let p = 0; p < 6; p++) {
          const ang = p * (Math.PI / 3)
          ctx.beginPath()
          ctx.ellipse(16 + Math.cos(ang) * 3.5, padTop + height - 13 + Math.sin(ang) * 3.5, 2.6, 1.1, ang, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (themeId === 'elysia') {
        // 爱莉希雅：右上粉晶菱钻，左下水晶花瓣弧
        const pink = dark ? 'rgba(249, 168, 212, 0.76)' : 'rgba(219, 39, 119, 0.62)'
        const ice = dark ? 'rgba(240, 249, 255, 0.68)' : 'rgba(244, 114, 182, 0.45)'
        const mx = width - 16, my = padTop + 15
        ctx.fillStyle = pink
        ctx.beginPath(); ctx.moveTo(mx, my - 7); ctx.lineTo(mx + 5, my); ctx.lineTo(mx, my + 7); ctx.lineTo(mx - 5, my); ctx.closePath(); ctx.fill()
        ctx.strokeStyle = ice
        ctx.lineWidth = 1.1
        ctx.stroke()
        ctx.fillStyle = pink
        for (let p = 0; p < 4; p++) {
          const ang = p * (Math.PI / 2) + 0.4
          ctx.beginPath()
          ctx.ellipse(16 + Math.cos(ang) * 3.6, padTop + height - 13 + Math.sin(ang) * 3.6, 3.0, 1.5, ang, 0, Math.PI * 2)
          ctx.fill()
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
      if (themeId === 'winter') {
        // 六角雪 / 雪雾微尘 / 急雪斜线 / 冰晶闪点
        const pick = i % 6
        if (pick === 0) {
          base.k = 'crystal'
          base.r = 1.6 + Math.random() * 1.2
          base.vy = 6 + Math.random() * 8
          base.vx = (Math.random() - 0.5) * 6
          base.vrot = (Math.random() - 0.5) * 0.6
          base.alpha = 0.3 + Math.random() * 0.2
        } else if (pick === 1) {
          base.k = 'dust'
          base.r = 0.9 + Math.random() * 0.8
          base.vy = 9 + Math.random() * 10
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 10 + Math.random() * 8
          base.alpha = 0.16 + Math.random() * 0.14
        } else if (pick === 2) {
          base.k = 'flurry'
          base.r = 1.2 + Math.random() * 0.8
          base.vy = 42 + Math.random() * 30
          base.vx = 14 + Math.random() * 12
          base.swayAmp = 3 + Math.random() * 3
          base.alpha = 0.24 + Math.random() * 0.16
        } else {
          base.k = 'flake'
          base.r = layer === 0 ? 1.6 + Math.random() * 0.8 : layer === 1 ? 2.4 + Math.random() * 1.0 : 3.4 + Math.random() * 1.2
          base.vy *= 0.9
        }
      } else if (themeId === 'sakura') {
        // 花瓣 / 整朵小樱 / 上升花粉 / 被风卷起的碎瓣
        const pick = i % 7
        base.alpha *= 0.85
        if (pick === 0) {
          base.k = 'bloom'
          base.r = 2.8 + Math.random() * 1.2
          base.vy *= 0.52
          base.vx = 5 + Math.random() * 8
          base.swayAmp = 12 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 1.8
        } else if (pick === 1 || pick === 5) {
          base.k = 'pollen'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = -(2 + Math.random() * 4)
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 8 + Math.random() * 8
          base.alpha = 0.24 + Math.random() * 0.16
        } else if (pick === 2) {
          base.k = 'wisp'
          base.r = 2.0 + Math.random() * 1.4
          base.vy *= 0.4
          base.vx = 26 + Math.random() * 18
          base.swayAmp = 6 + Math.random() * 6
          base.vrot = (Math.random() - 0.5) * 3.4
        } else {
          base.k = 'petal'
          base.r = layer === 0 ? 3.4 + Math.random() * 1.0 : layer === 1 ? 4.6 + Math.random() * 1.2 : 6.0 + Math.random() * 1.6
          base.vy *= 0.68
          base.vx = 6 + Math.random() * 10
        }
      } else if (themeId === 'newyear') {
        // 彩纸 / 星芒 / 长彩带 / 金粉
        const pick = i % 8
        base.alpha *= 0.8
        if (pick === 0 || pick === 1 || pick === 5) {
          base.k = 'confetti'
          base.r = layer === 0 ? 1.8 + Math.random() * 0.7 : layer === 1 ? 2.5 + Math.random() * 0.9 : 3.2 + Math.random() * 1.1
          base.vy *= 0.75
          base.vx = (Math.random() - 0.5) * 14
          base.vrot = (Math.random() - 0.5) * 2.8
        } else if (pick === 2 || pick === 6) {
          base.k = 'spark'
          base.r = 1.4 + Math.random() * 0.9
          base.vy = -(2 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.34 + Math.random() * 0.22
        } else if (pick === 3) {
          base.k = 'streamer'
          base.r = 1.2 + Math.random() * 0.8
          base.vy = 6 + Math.random() * 10
          base.vx = (Math.random() - 0.5) * 18
          base.vrot = (Math.random() - 0.5) * 5.2
          base.alpha = 0.3 + Math.random() * 0.16
        } else {
          base.k = 'gold'
          base.r = 0.9 + Math.random() * 0.7
          base.vy = 5 + Math.random() * 8
          base.vx = (Math.random() - 0.5) * 10
          base.alpha = 0.26 + Math.random() * 0.18
        }
      } else if (themeId === 'christmas') {
        // 雪花 / 悬挂彩球 / 星芒 / 暖金灯光
        const pick = i % 9
        if (pick <= 3) {
          base.k = 'flake'
          base.r = layer === 0 ? 1.4 + Math.random() * 0.8 : layer === 1 ? 2.2 + Math.random() * 1.0 : 3.2 + Math.random() * 1.3
          base.vy *= 0.9
          base.alpha *= 0.95
        } else if (pick === 4 || pick === 5) {
          base.k = 'ornament'
          base.r = 2.2 + Math.random() * 1.4
          base.vy *= 0.55
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 8 + Math.random() * 8
          base.alpha = 0.6 + Math.random() * 0.2
        } else if (pick === 6) {
          base.k = 'star'
          base.r = 1.2 + Math.random() * 0.9
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.34 + Math.random() * 0.2
        } else {
          base.k = 'warm'
          base.r = 1.1 + Math.random() * 0.9
          base.vy = -(1 + Math.random() * 4)
          base.vx = (Math.random() - 0.5) * 7
          base.alpha = 0.3 + Math.random() * 0.18
        }
      } else if (themeId === 'valentine') {
        // 爱心 / 花瓣 / 星芒 / 暖粉光点
        const pick = i % 8
        base.alpha *= 0.78
        if (pick === 0 || pick === 1) {
          base.k = 'heart'
          base.r = layer === 0 ? 2.8 + Math.random() * 0.9 : layer === 1 ? 3.8 + Math.random() * 1.2 : 5.0 + Math.random() * 1.5
          base.vy = -(layer === 0 ? 8 + Math.random() * 6 : layer === 1 ? 13 + Math.random() * 8 : 19 + Math.random() * 9)
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 10 + Math.random() * 8
        } else if (pick === 2 || pick === 3) {
          base.k = 'petal'
          base.r = 2.4 + Math.random() * 1.6
          base.vy = -(3 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 10
          base.swayAmp = 12 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 2.4
        } else if (pick === 4) {
          base.k = 'spark'
          base.r = 1.2 + Math.random() * 0.9
          base.vy = -(2 + Math.random() * 4)
          base.vx = (Math.random() - 0.5) * 7
          base.alpha = 0.34 + Math.random() * 0.2
        } else {
          base.k = 'glow'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = -(2 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.26 + Math.random() * 0.16
        }
      } else if (themeId === 'midautumn') {
        // 桂花 / 清辉微尘 / 月华光点 / 整簇桂瓣
        const pick = i % 7
        base.alpha *= 0.82
        if (pick === 0 || pick === 3) {
          base.k = 'osmanthus'
          base.r = layer === 0 ? 1.5 + Math.random() * 0.7 : layer === 1 ? 2.4 + Math.random() * 1.0 : 3.4 + Math.random() * 1.2
          base.vy = layer === 0 ? -(4 + Math.random() * 5) : 9 + Math.random() * 9
          base.vx = (Math.random() - 0.3) * 10
          base.swayAmp = 9 + Math.random() * 10
        } else if (pick === 1) {
          base.k = 'moonlit'
          base.r = 3.0 + Math.random() * 2.2
          base.vy = -(0.6 + Math.random() * 1.6)
          base.vx = (Math.random() - 0.5) * 4
          base.alpha *= 0.5
        } else {
          base.k = 'dust'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = -(1.5 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.24 + Math.random() * 0.16
        }
      } else if (themeId === 'autumn') {
        // 枫叶 / 飞絮种子 / 被风卷起的叶 / 远处叶影
        const pick = i % 7
        base.alpha *= 0.86
        if (pick === 0) {
          base.k = 'seed'
          base.r = 1.2 + Math.random() * 0.9
          base.vy *= 0.45
          base.vx = 10 + Math.random() * 12
          base.swayAmp = 14 + Math.random() * 10
          base.alpha = 0.3 + Math.random() * 0.18
        } else if (pick === 1) {
          base.k = 'gust'
          base.r = 2.4 + Math.random() * 1.4
          base.vy *= 0.5
          base.vx = 34 + Math.random() * 22
          base.swayAmp = 8 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 3.6
        } else {
          base.k = 'leaf'
          base.r = layer === 0 ? 3.0 + Math.random() * 1.2 : layer === 1 ? 4.4 + Math.random() * 1.6 : 6.0 + Math.random() * 2.0
          base.vy *= 0.75
          base.vx = 8 + Math.random() * 12
        }
      } else if (themeId === 'summer') {
        // 萤火 / 暖雾光团 / 草尖露光 / 花粉光尘
        const pick = i % 8
        base.alpha *= 0.85
        if (pick === 0 || pick === 4) {
          base.k = 'firefly'
          base.r = 1.6 + Math.random() * 1.0
          base.vy = -(1 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 14
          base.swayAmp = 16 + Math.random() * 14
          base.alpha = 0.5 + Math.random() * 0.2
        } else if (pick === 1) {
          base.k = 'haze'
          base.r = 9 + Math.random() * 10
          base.vy = -(0.4 + Math.random() * 1.2)
          base.vx = (Math.random() - 0.5) * 4
          base.swayAmp = 10 + Math.random() * 6
          base.alpha = 0.08 + Math.random() * 0.06
        } else if (pick === 2) {
          base.k = 'dew'
          base.r = 1.0 + Math.random() * 0.7
          base.vy = 2 + Math.random() * 4
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.3 + Math.random() * 0.2
        } else {
          base.k = 'pollen'
          base.r = layer === 0 ? 1.3 + Math.random() * 0.6 : layer === 1 ? 1.9 + Math.random() * 0.8 : 2.5 + Math.random() * 0.9
          base.vy = -(3.5 + Math.random() * 6)
          base.vx = (Math.random() - 0.5) * 10
          base.swayAmp = 14 + Math.random() * 12
        }
      } else if (themeId === 'lunar') {
        // 火星 / 金红纸屑 / 梅花瓣 / 金粉
        const pick = i % 8
        base.alpha *= 0.82
        if (pick === 0 || pick === 1) {
          base.k = 'ember'
          base.r = 1.1 + Math.random() * 0.9
          base.vy = -(14 + Math.random() * 14)
          base.vx = (Math.random() - 0.5) * 10
          base.alpha = 0.36 + Math.random() * 0.22
        } else if (pick === 2 || pick === 3) {
          base.k = 'confetti'
          base.r = layer === 0 ? 1.6 + Math.random() * 0.6 : layer === 1 ? 2.2 + Math.random() * 0.8 : 3.0 + Math.random() * 1.1
          base.vy *= 0.8
          base.vx = (Math.random() - 0.5) * 16
          base.vrot = (Math.random() - 0.5) * 3.4
        } else if (pick === 4) {
          base.k = 'plum'
          base.r = 1.8 + Math.random() * 1.2
          base.vy *= 0.75
          base.vx = 5 + Math.random() * 9
          base.swayAmp = 10 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 1.6
        } else {
          base.k = 'gold'
          base.r = 0.9 + Math.random() * 0.7
          base.vy = -(3 + Math.random() * 6)
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.28 + Math.random() * 0.18
        }
      } else if (themeId === 'halloween') {
        // 蝙蝠 / 紫雾 / 南瓜灯火星 / 幽紫尘
        const pick = i % 8
        base.alpha *= 0.78
        if (pick === 0 || pick === 1) {
          base.k = 'bat'
          base.vy = -(4 + Math.random() * 7)
          base.vx = (Math.random() < 0.5 ? 1 : -1) * (20 + Math.random() * 14)
          base.r = 4.6 + Math.random() * 2.0
          base.alpha = 0.5 + Math.random() * 0.2
        } else if (pick === 2) {
          base.k = 'mist'
          base.r = 8 + Math.random() * 10
          base.vy = -(0.4 + Math.random() * 1.4)
          base.vx = (Math.random() - 0.5) * 5
          base.alpha = 0.07 + Math.random() * 0.06
        } else if (pick === 3 || pick === 4) {
          base.k = 'ember'
          base.r = 1.0 + Math.random() * 0.9
          base.vy = -(5 + Math.random() * 8)
          base.vx = (Math.random() - 0.5) * 9
          base.alpha = 0.3 + Math.random() * 0.2
        } else {
          base.k = 'dust'
          base.vy *= 0.52
          base.alpha = 0.24 + Math.random() * 0.18
        }
      } else if (themeId === 'qixi') {
        // 星点 / 星芒 / 上升星尘 / 银河微粒
        const pick = i % 9
        base.alpha *= 0.8
        if (pick === 0 || pick === 4) {
          base.k = 'spark'
          base.r = 1.3 + Math.random() * 0.9
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 5
          base.alpha = 0.34 + Math.random() * 0.22
        } else if (pick === 1) {
          base.k = 'veil'
          base.r = 5 + Math.random() * 7
          base.vy = -(0.3 + Math.random() * 1.2)
          base.vx = 4 + Math.random() * 6
          base.alpha = 0.05 + Math.random() * 0.05
        } else if (pick === 2 || pick === 3) {
          base.k = 'dust'
          base.r = 1.0 + Math.random() * 0.7
          base.vy = -(3 + Math.random() * 6)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.28 + Math.random() * 0.18
        } else {
          base.k = 'star'
          base.r = layer === 0 ? 1.1 + Math.random() * 0.7 : layer === 1 ? 1.7 + Math.random() * 0.9 : 2.4 + Math.random() * 1.1
          base.vy = -(2 + Math.random() * 7)
          base.vx = (Math.random() - 0.5) * 6
          base.swayAmp = 6 + Math.random() * 8
        }
      } else if (themeId === 'aurora') {
        // 碎冰星尘 / 极细雪 / 极光微粒 / 冰面反光闪点
        const pick = i % 8
        base.alpha *= 0.72
        if (pick === 0 || pick === 5) {
          base.k = 'glint'
          base.r = 1.2 + Math.random() * 0.9
          base.vy = 1 + Math.random() * 3
          base.vx = (Math.random() - 0.5) * 5
          base.alpha = 0.34 + Math.random() * 0.2
        } else if (pick === 1) {
          base.k = 'snow'
          base.r = 1.0 + Math.random() * 0.7
          base.vy = 16 + Math.random() * 16
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 8 + Math.random() * 8
        } else if (pick === 2 || pick === 3) {
          base.k = 'veil'
          base.r = 6 + Math.random() * 8
          base.vy = -(0.5 + Math.random() * 1.5)
          base.vx = 12 + Math.random() * 14
          base.alpha = 0.06 + Math.random() * 0.06
        } else {
          base.k = 'star'
          base.r = layer === 0 ? 1.0 + Math.random() * 0.6 : layer === 1 ? 1.5 + Math.random() * 0.8 : 2.1 + Math.random() * 0.9
          base.vy = 2.5 + Math.random() * 6
          base.vx = (Math.random() - 0.5) * 5
          base.swayAmp = 8 + Math.random() * 10
          base.swayFreq *= 0.6
        }
      } else if (themeId === 'plumrain') {
        // 斜雨 / 被打落的花瓣 / 近处粗雨滴 / 潮湿雾光
        const pick = i % 10
        base.alpha *= 0.62
        if (pick === 0) {
          base.k = 'mist'
          base.r = 10 + Math.random() * 10
          base.vy = 6 + Math.random() * 8
          base.vx = 10 + Math.random() * 8
          base.swayAmp = 4 + Math.random() * 3
          base.alpha = 0.07 + Math.random() * 0.05
        } else if (pick === 1 || pick === 2) {
          base.k = 'petal'
          base.r = 1.6 + Math.random() * 1.1
          base.vy = 30 + Math.random() * 24
          base.vx = 20 + Math.random() * 16
          base.swayAmp = 8 + Math.random() * 6
          base.alpha = 0.3 + Math.random() * 0.16
        } else if (pick === 3) {
          base.k = 'drop'
          base.r = 1.8 + Math.random() * 1.2
          base.vy = 420 + Math.random() * 160
          base.vx = 40 + Math.random() * 30
          base.swayAmp = 1
        } else {
          base.k = 'rain'
          base.r = layer === 0 ? 1.0 + Math.random() * 0.5 : layer === 1 ? 1.4 + Math.random() * 0.6 : 1.9 + Math.random() * 0.8
          base.vy = layer === 0 ? 190 + Math.random() * 70 : layer === 1 ? 260 + Math.random() * 90 : 330 + Math.random() * 110
          base.vx = 34 + Math.random() * 26
          base.swayAmp = 1.5 + Math.random() * 1.5
          base.swayFreq *= 0.35
        }
      } else if (themeId === 'easter') {
        // 彩蛋 / 春花 / 星芒 / 晨光微尘
        const pick = i % 8
        base.alpha *= 0.82
        if (pick < 3) {
          base.k = 'egg'
          base.r = layer === 0 ? 2.4 + Math.random() * 0.8 : layer === 1 ? 4.0 + Math.random() * 1.2 : 5.6 + Math.random() * 1.8
          base.vy *= 0.62
          base.vx = 5 + Math.random() * 9
          base.swayAmp = 8 + Math.random() * 8
          base.vrot *= 0.75
        } else if (pick === 3 || pick === 6) {
          base.k = 'petal'
          base.r = 2.0 + Math.random() * 1.4
          base.vy *= 0.55
          base.vx = 4 + Math.random() * 8
          base.swayAmp = 10 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 2.2
        } else if (pick === 4) {
          base.k = 'spark'
          base.r = 1.2 + Math.random() * 0.9
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.32 + Math.random() * 0.2
        } else {
          base.k = 'glow'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = 3 + Math.random() * 6
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.24 + Math.random() * 0.16
        }
      } else if (themeId === 'stpatricks') {
        // 四叶草 / 金币光点 / 星芒 / 绿尘
        const pick = i % 8
        base.alpha *= 0.8
        if (pick < 3) {
          base.k = 'clover'
          base.r = layer === 0 ? 1.8 + Math.random() * 0.7 : layer === 1 ? 2.9 + Math.random() * 1.0 : 4.0 + Math.random() * 1.3
          base.vy *= 0.7
          base.vx = 6 + Math.random() * 10
          base.swayAmp = 10 + Math.random() * 9
        } else if (pick === 3 || pick === 4) {
          base.k = 'coin'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = -(2 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 7
          base.alpha = 0.32 + Math.random() * 0.2
        } else if (pick === 5) {
          base.k = 'spark'
          base.r = 1.2 + Math.random() * 0.8
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.3 + Math.random() * 0.18
        } else {
          base.k = 'dust'
          base.r = 0.9 + Math.random() * 0.7
          base.vy = 6 + Math.random() * 8
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.22 + Math.random() * 0.14
        }
      } else if (themeId === 'independence') {
        // 三分之一上升（烟花余烬），其余下落（星屑彩纸）
        const rising = i % 3 === 0
        base.r = layer === 0 ? 1.6 + Math.random() * 0.7 : layer === 1 ? 2.5 + Math.random() * 1.0 : 3.6 + Math.random() * 1.3
        if (rising) {
          base.vy = -(6 + Math.random() * 10)
          base.vx = (Math.random() - 0.5) * 12
        } else {
          base.vy *= 0.8
          base.vx = (Math.random() - 0.5) * 14
        }
        base.vrot = (Math.random() - 0.5) * 2.4
        base.alpha *= 0.84
      } else if (themeId === 'oktoberfest') {
        // 酒沫气泡 / 麦粒 / 星芒 / 泡沫细尘
        const pick = i % 9
        base.alpha *= 0.8
        if (pick < 4) {
          base.k = 'foam'
          base.r = layer === 0 ? 1.4 + Math.random() * 0.6 : layer === 1 ? 2.2 + Math.random() * 0.9 : 3.2 + Math.random() * 1.1
          base.vy = -(4 + Math.random() * 9)
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 9 + Math.random() * 8
        } else if (pick === 4 || pick === 5) {
          base.k = 'wheat'
          base.r = 1.8 + Math.random() * 1.2
          base.vy *= 0.62
          base.vx = 6 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 1.6
        } else if (pick === 6) {
          base.k = 'spark'
          base.r = 1.1 + Math.random() * 0.8
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 7
          base.alpha = 0.3 + Math.random() * 0.18
        } else {
          base.k = 'dust'
          base.r = 0.9 + Math.random() * 0.7
          base.vy = -(2 + Math.random() * 5)
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.2 + Math.random() * 0.14
        }
      } else if (themeId === 'thanksgiving') {
        // 橡叶 / 麦穗 / 星芒 / 暖尘
        const pick = i % 8
        base.alpha *= 0.84
        if (pick < 3) {
          base.k = 'leaf'
          base.r = layer === 0 ? 2.9 + Math.random() * 1.1 : layer === 1 ? 4.2 + Math.random() * 1.4 : 5.8 + Math.random() * 1.8
          base.vy *= 0.7
          base.vx = 7 + Math.random() * 11
        } else if (pick === 3 || pick === 4) {
          base.k = 'wheat'
          base.r = 1.8 + Math.random() * 1.2
          base.vy *= 0.6
          base.vx = 5 + Math.random() * 9
          base.swayAmp = 10 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 1.4
        } else if (pick === 5) {
          base.k = 'spark'
          base.r = 1.1 + Math.random() * 0.8
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.3 + Math.random() * 0.18
        } else {
          base.k = 'dust'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = 8 + Math.random() * 10
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.22 + Math.random() * 0.14
        }
      } else if (themeId === 'carnival') {
        // 彩纸 / 羽毛 / 飘带 / 星芒：横向风更大、翻滚更快
        const pick = i % 9
        base.alpha *= 0.86
        base.swayFreq *= 1.3
        if (pick < 4) {
          base.k = 'confetti'
          base.r = layer === 0 ? 1.9 + Math.random() * 0.8 : layer === 1 ? 2.9 + Math.random() * 1.1 : 3.9 + Math.random() * 1.3
          base.vy *= 0.72
          base.vx = (Math.random() - 0.5) * 22
          base.vrot = (Math.random() - 0.5) * 4.2
        } else if (pick < 6) {
          base.k = 'feather'
          base.r = 2.4 + Math.random() * 1.6
          base.vy *= 0.55
          base.vx = (Math.random() - 0.5) * 18
          base.vrot = (Math.random() - 0.5) * 2.2
        } else if (pick === 6 || pick === 7) {
          base.k = 'streamer'
          base.r = 1.2 + Math.random() * 0.8
          base.vy = 8 + Math.random() * 12
          base.vx = (Math.random() - 0.5) * 26
          base.vrot = (Math.random() - 0.5) * 5.4
          base.alpha = 0.32 + Math.random() * 0.18
        } else {
          base.k = 'spark'
          base.r = 1.1 + Math.random() * 0.8
          base.vy = -(1 + Math.random() * 4)
          base.vx = (Math.random() - 0.5) * 12
          base.alpha = 0.3 + Math.random() * 0.18
        }
      } else if (themeId === 'superbowl') {
        // 橄榄球慢速下坠，其余是夺冠时喷起的彩纸
        const ball = i % 5 === 0
        base.r = layer === 0 ? 1.6 + Math.random() * 0.7 : layer === 1 ? 2.6 + Math.random() * 1.0 : 3.8 + Math.random() * 1.4
        if (ball) {
          base.r *= 1.5
          base.vy *= 0.55
          base.vx = (Math.random() - 0.5) * 8
          base.vrot = (Math.random() - 0.5) * 1.6
        } else if (i % 3 === 0) {
          base.vy = -(5 + Math.random() * 9)
          base.vx = (Math.random() - 0.5) * 14
          base.vrot = (Math.random() - 0.5) * 3.2
        } else {
          base.vy *= 0.78
          base.vx = (Math.random() - 0.5) * 16
          base.vrot = (Math.random() - 0.5) * 3.6
        }
        base.alpha *= 0.84
      } else if (themeId === 'aprilfools') {
        // 彩纸 / 星芒 / 飘带 / 小丑铃声光点
        const pick = i % 8
        base.vx = (Math.random() - 0.5) * 24
        base.vrot = (Math.random() - 0.5) * 4.4
        base.swayFreq *= 1.25
        base.alpha *= 0.88
        if (pick < 4) {
          base.k = 'confetti'
          base.r = layer === 0 ? 1.8 + Math.random() * 0.7 : layer === 1 ? 2.7 + Math.random() * 1.0 : 3.7 + Math.random() * 1.3
          base.vy *= 0.78
        } else if (pick === 4 || pick === 5) {
          base.k = 'spark'
          base.r = 1.2 + Math.random() * 0.9
          base.vy = -(2 + Math.random() * 5)
        } else if (pick === 6) {
          base.k = 'streamer'
          base.r = 1.2 + Math.random() * 0.8
          base.vy = 8 + Math.random() * 12
          base.vrot = (Math.random() - 0.5) * 5.6
        } else {
          base.k = 'glow'
          base.r = 1.0 + Math.random() * 0.8
          base.vy = -(1 + Math.random() * 4)
          base.alpha = 0.3 + Math.random() * 0.18
        }
      } else if (themeId === 'mothersday') {
        // 康乃馨 / 花瓣 / 暖光 / 柔尘
        const pick = i % 8
        base.alpha *= 0.8
        base.swayFreq *= 0.85
        if (pick < 3) {
          base.k = 'carnation'
          base.r = layer === 0 ? 2.2 + Math.random() * 0.8 : layer === 1 ? 3.6 + Math.random() * 1.1 : 4.8 + Math.random() * 1.5
          base.vy *= 0.55
          base.vx = 3 + Math.random() * 7
          base.swayAmp = 12 + Math.random() * 10
        } else if (pick === 3 || pick === 4 || pick === 5) {
          base.k = 'petal'
          base.r = 1.6 + Math.random() * 1.0
          base.vy *= 0.5
          base.vx = 3 + Math.random() * 6
          base.swayAmp = 12 + Math.random() * 9
          base.vrot = (Math.random() - 0.5) * 1.8
        } else if (pick === 6) {
          base.k = 'glow'
          base.r = 1.0 + Math.random() * 0.7
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 5
          base.alpha = 0.28 + Math.random() * 0.16
        } else {
          base.k = 'dust'
          base.r = 0.9 + Math.random() * 0.6
          base.vy = 4 + Math.random() * 7
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.2 + Math.random() * 0.14
        }
      } else if (themeId === 'fathersday') {
        // 领带沉稳下落、几乎不旋转，夹着细碎星点
        const tie = i % 4 !== 0
        base.r = layer === 0 ? 1.8 + Math.random() * 0.8 : layer === 1 ? 3.0 + Math.random() * 1.1 : 4.4 + Math.random() * 1.4
        if (tie) {
          base.vy *= 0.62
          base.vx = 4 + Math.random() * 6
          base.vrot = (Math.random() - 0.5) * 0.5
        } else {
          base.vy *= 0.4
          base.vx = (Math.random() - 0.5) * 6
        }
        base.alpha *= 0.8
      } else if (themeId === 'graduation') {
        // 抛起的学士帽上升，缎带与金粉飘落
        const thrown = i % 5 === 0
        base.r = layer === 0 ? 1.8 + Math.random() * 0.7 : layer === 1 ? 2.8 + Math.random() * 1.0 : 4.0 + Math.random() * 1.4
        if (thrown) {
          base.vy = -(14 + Math.random() * 16)
          base.vx = (Math.random() - 0.5) * 12
          base.vrot = (Math.random() - 0.5) * 1.2
        } else {
          base.vy *= 0.7
          base.vx = (Math.random() - 0.5) * 16
          base.vrot = (Math.random() - 0.5) * 2.6
        }
        base.alpha *= 0.86
      } else if (themeId === 'dayofdead') {
        // 万寿菊瓣缓落 + 烛火星点上升
        const ember = i % 6 === 0
        base.r = layer === 0 ? 1.5 + Math.random() * 0.7 : layer === 1 ? 2.6 + Math.random() * 1.0 : 3.8 + Math.random() * 1.3
        if (ember) {
          base.vy = -(5 + Math.random() * 8)
          base.vx = (Math.random() - 0.5) * 8
        } else {
          base.vy *= 0.6
          base.vx = 4 + Math.random() * 8
          base.swayAmp = 10 + Math.random() * 9
        }
        base.alpha *= 0.82
      } else if (themeId === 'lanternfest') {
        // 四类混飞：孔明灯（大） / 小提灯（中） / 金粉（落） / 灯芯火星（急升）
        const pick = i % 9
        base.vrot = (Math.random() - 0.5) * 0.5
        if (pick < 2) {
          base.k = 'sky'
          base.r = 4.0 + Math.random() * 2.4
          base.vy = -(7 + Math.random() * 6)
          base.vx = (Math.random() - 0.5) * 6
          base.swayAmp = 9 + Math.random() * 9
          base.alpha = 0.56 + Math.random() * 0.2
        } else if (pick < 5) {
          base.k = 'lamp'
          base.r = 2.2 + Math.random() * 1.4
          base.vy = -(9 + Math.random() * 8)
          base.vx = (Math.random() - 0.5) * 9
          base.swayAmp = 12 + Math.random() * 10
          base.swayFreq *= 1.15
          base.alpha = 0.48 + Math.random() * 0.2
        } else if (pick < 7) {
          base.k = 'gold'
          base.r = 1.0 + Math.random() * 1.1
          base.vy = 9 + Math.random() * 11
          base.vx = (Math.random() - 0.5) * 11
          base.swayAmp = 6 + Math.random() * 7
          base.alpha = 0.3 + Math.random() * 0.2
        } else {
          base.k = 'ember'
          base.r = 1.1 + Math.random() * 0.9
          base.vy = -(15 + Math.random() * 15)
          base.vx = (Math.random() - 0.5) * 13
          base.alpha = 0.36 + Math.random() * 0.24
        }
      } else if (themeId === 'qingming') {
        // 斜雨为主，夹纸鸢（高） / 低飞燕子（快） / 杏花瓣（飘）
        const pick = i % 10
        base.alpha *= 0.72
        if (pick === 0) {
          base.k = 'kite'
          base.r = 5.0 + Math.random() * 2.6
          base.y = Math.random() * viewH * 0.52
          base.vy = -(4 + Math.random() * 6)
          base.vx = (Math.random() - 0.3) * 9
          base.swayAmp = 10 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 0.4
          base.alpha = 0.48 + Math.random() * 0.2
        } else if (pick === 1 || pick === 6) {
          base.k = 'swallow'
          base.r = 2.6 + Math.random() * 1.4
          base.y = Math.random() * viewH * 0.7
          base.vy = -(2 + Math.random() * 3)
          base.vx = 22 + Math.random() * 16
          base.swayAmp = 4 + Math.random() * 4
          base.swayFreq *= 0.7
          base.alpha = 0.34 + Math.random() * 0.18
        } else if (pick === 2 || pick === 7) {
          base.k = 'petal'
          base.r = 1.6 + Math.random() * 1.2
          base.vy = 13 + Math.random() * 12
          base.vx = 8 + Math.random() * 10
          base.swayAmp = 9 + Math.random() * 7
          base.alpha = 0.3 + Math.random() * 0.2
        } else {
          base.k = 'rain'
          base.r = 1.0 + Math.random() * 0.9
          base.vy = layer === 0 ? 92 + Math.random() * 40 : layer === 1 ? 132 + Math.random() * 50 : 176 + Math.random() * 60
          base.vx = 26 + Math.random() * 20
          base.swayAmp = 2 + Math.random() * 2
          base.swayFreq *= 0.4
          base.alpha = 0.34 + Math.random() * 0.2
        }
      } else if (themeId === 'dragonboat') {
        // 粽子（缓落转身） / 艾叶（飘） / 水花（急升） / 江面碎光（闪）
        const pick = i % 8
        if (pick < 2) {
          base.k = 'zongzi'
          base.r = 3.6 + Math.random() * 2.2
          base.vy *= 0.7
          base.vx = (Math.random() - 0.5) * 13
          base.vrot = (Math.random() - 0.5) * 1.4
          base.alpha = 0.44 + Math.random() * 0.18
        } else if (pick < 4) {
          base.k = 'leaf'
          base.r = 2.4 + Math.random() * 1.6
          base.vy *= 0.62
          base.vx = 6 + Math.random() * 10
          base.swayAmp = 10 + Math.random() * 9
          base.vrot = (Math.random() - 0.5) * 2.2
          base.alpha = 0.36 + Math.random() * 0.18
        } else if (pick === 4 || pick === 6) {
          base.k = 'spray'
          base.r = 1.2 + Math.random() * 1.0
          base.vy = -(9 + Math.random() * 13)
          base.vx = (Math.random() - 0.5) * 12
          base.alpha = 0.4 + Math.random() * 0.22
        } else {
          base.k = 'glint'
          base.r = 1.0 + Math.random() * 0.9
          base.vy = -(1 + Math.random() * 3)
          base.vx = (Math.random() - 0.5) * 8
          base.alpha = 0.26 + Math.random() * 0.2
        }
      } else if (themeId === 'ghostfest') {
        // 河灯（顺流缓漂） / 莲灯（大，慢） / 幽蓝萤点（闪） / 夜雾光团（极大极淡）
        const pick = i % 11
        base.swayAmp = 8 + Math.random() * 8
        if (pick === 0) {
          base.k = 'lotus'
          base.r = 5.6 + Math.random() * 2.4
          base.vy = -(0.6 + Math.random() * 1.6)
          base.vx = 5 + Math.random() * 7
          base.swayAmp = 5 + Math.random() * 5
          base.vrot = (Math.random() - 0.5) * 0.14
          base.alpha = 0.44 + Math.random() * 0.16
        } else if (pick <= 3) {
          base.k = 'river'
          base.r = 3.0 + Math.random() * 2.0
          base.vy = -(1.2 + Math.random() * 2.6)
          base.vx = 9 + Math.random() * 12
          base.vrot = (Math.random() - 0.5) * 0.22
          base.alpha = 0.4 + Math.random() * 0.18
        } else if (pick === 4) {
          base.k = 'mist'
          base.r = 14 + Math.random() * 16
          base.vy = -(0.4 + Math.random() * 1.4)
          base.vx = (Math.random() - 0.5) * 3
          base.swayAmp = 12 + Math.random() * 12
          base.swayFreq *= 0.5
          base.alpha = 0.1 + Math.random() * 0.08
        } else {
          base.k = 'firefly'
          base.r = 1.1 + Math.random() * 1.0
          base.vy = -(3 + Math.random() * 6)
          base.vx = (Math.random() - 0.5) * 6
          base.swayAmp = 10 + Math.random() * 10
          base.alpha = 0.3 + Math.random() * 0.22
        }
      } else if (themeId === 'chongyang') {
        // 菊瓣（细） / 整朵小菊（大） / 红叶（飘） / 大雁（高、快）
        const pick = i % 9
        if (pick === 0) {
          base.k = 'goose'
          base.r = 2.4 + Math.random() * 1.2
          base.y = Math.random() * viewH * 0.34
          base.vy = -(1 + Math.random() * 2)
          base.vx = 18 + Math.random() * 14
          base.swayAmp = 3 + Math.random() * 3
          base.swayFreq *= 0.6
          base.alpha = 0.34 + Math.random() * 0.16
        } else if (pick === 1 || pick === 5) {
          base.k = 'bloom'
          base.r = 3.4 + Math.random() * 2.0
          base.vy *= 0.56
          base.vx = 4 + Math.random() * 8
          base.swayAmp = 9 + Math.random() * 8
          base.vrot = (Math.random() - 0.5) * 0.7
          base.alpha = 0.42 + Math.random() * 0.16
        } else if (pick === 2 || pick === 6) {
          base.k = 'redleaf'
          base.r = 2.2 + Math.random() * 1.5
          base.vy *= 0.66
          base.vx = 7 + Math.random() * 10
          base.swayAmp = 11 + Math.random() * 9
          base.vrot = (Math.random() - 0.5) * 2.4
          base.alpha = 0.38 + Math.random() * 0.18
        } else {
          base.k = 'petal'
          base.r = 1.4 + Math.random() * 1.1
          base.vy *= 0.6
          base.vx = 5 + Math.random() * 9
          base.swayAmp = 10 + Math.random() * 9
          base.alpha = 0.3 + Math.random() * 0.18
        }
      } else if (themeId === 'dongzhi') {
        // 寒星（近静止闪烁） / 汤圆热气（上升） / 细雪（六角） / 饺子（极少数）
        const pick = i % 12
        if (pick === 0 || pick === 5) {
          base.k = 'steam'
          base.r = 2.0 + Math.random() * 1.6
          base.vy = -(5 + Math.random() * 8)
          base.vx = (Math.random() - 0.5) * 7
          base.swayAmp = 10 + Math.random() * 8
          base.alpha = 0.16 + Math.random() * 0.12
        } else if (pick === 1) {
          base.k = 'dumpling'
          base.r = 3.0 + Math.random() * 1.6
          base.vy *= 0.5
          base.vx = (Math.random() - 0.5) * 8
          base.swayAmp = 8 + Math.random() * 7
          base.alpha = 0.44 + Math.random() * 0.16
        } else if (pick < 6) {
          base.k = 'flake'
          base.r = 1.8 + Math.random() * 1.2
          base.vy = 12 + Math.random() * 14
          base.vx = (Math.random() - 0.5) * 7
          base.swayAmp = 7 + Math.random() * 6
          base.vrot = (Math.random() - 0.5) * 1.2
          base.alpha = 0.34 + Math.random() * 0.2
        } else {
          base.k = 'star'
          base.r = 0.9 + Math.random() * 0.9
          base.vy = 3 + Math.random() * 7
          base.vx = (Math.random() - 0.5) * 6
          base.alpha = 0.26 + Math.random() * 0.2
        }
      } else if (themeId === 'tokyonight' || themeId === 'catppuccin') {
        // 护眼低干扰微尘：缓慢漂浮、小半径、低透明度
        base.k = i % 5 === 0 ? 'spark' : 'mote'
        base.r = base.k === 'spark' ? (1.1 + Math.random() * 0.9) : (0.9 + Math.random() * 1.1)
        base.vy = (i % 3 === 0 ? -1 : 1) * (3 + Math.random() * 6)
        base.vx = (Math.random() - 0.5) * 5
        base.swayAmp = 4 + Math.random() * 5
        base.alpha = 0.16 + Math.random() * 0.16
      } else if (themeId === 'oled') {
        // OLED 极简：极稀疏呼吸星屑，省电且不抢眼
        base.k = 'mote'
        base.r = 0.7 + Math.random() * 0.9
        base.vy = -(2 + Math.random() * 4)
        base.vx = (Math.random() - 0.5) * 3
        base.swayAmp = 3 + Math.random() * 3
        base.alpha = i % 2 === 0 ? (0.14 + Math.random() * 0.14) : 0.06
      } else if (themeId === 'inkwash') {
        // 墨韵水墨：淡墨浮尘与极缓慢飘过的宣纸云絮
        base.k = i % 6 === 0 ? 'wisp' : 'ink'
        base.r = base.k === 'wisp' ? (2.2 + Math.random() * 1.6) : (1.0 + Math.random() * 1.1)
        base.vy = 3 + Math.random() * 6
        base.vx = 4 + Math.random() * 7
        base.swayAmp = 6 + Math.random() * 6
        base.alpha = 0.14 + Math.random() * 0.14
      } else if (themeId === 'rem') {
        // 雷姆女仆：水蓝与樱粉花瓣、闪烁冰晶星芒、柔和月光尘
        base.k = i % 5 === 0 ? 'crystal' : i % 3 === 0 ? 'orb' : 'petal'
        base.r = base.k === 'petal' ? (2.6 + Math.random() * 2.2) : base.k === 'crystal' ? (2.4 + Math.random() * 2.0) : (1.4 + Math.random() * 1.4)
        base.vy = base.k === 'orb' ? -(4 + Math.random() * 7) : (11 + Math.random() * 12)
        base.vx = base.k === 'petal' ? (6 + Math.random() * 10) : ((Math.random() - 0.5) * 6)
        base.swayAmp = base.k === 'petal' ? (10 + Math.random() * 12) : (4 + Math.random() * 5)
        base.alpha = base.k === 'orb' ? (0.18 + Math.random() * 0.18) : (0.28 + Math.random() * 0.24)
      } else if (themeId === 'ram' || themeId === 'remram') {
        base.k = i % 5 === 0 ? 'crystal' : i % 3 === 0 ? 'orb' : 'petal'
        base.r = base.k === 'petal' ? (2.6 + Math.random() * 2.2) : base.k === 'crystal' ? (2.4 + Math.random() * 2.0) : (1.4 + Math.random() * 1.4)
        base.vy = base.k === 'orb' ? -(4 + Math.random() * 7) : (11 + Math.random() * 12)
        base.vx = base.k === 'petal' ? (themeId === 'ram' ? -(7 + Math.random() * 11) : (Math.random() - 0.5) * 14) : ((Math.random() - 0.5) * 6)
        base.swayAmp = base.k === 'petal' ? (10 + Math.random() * 12) : (4 + Math.random() * 5)
        base.alpha = base.k === 'orb' ? (0.18 + Math.random() * 0.18) : (0.28 + Math.random() * 0.24)
      } else if (themeId === 'miku') {
        // 初音未来：上升霓虹音符光尘 + 赛博星芒
        base.k = i % 4 === 0 ? 'note' : i % 3 === 0 ? 'spark' : 'orb'
        base.r = base.k === 'note' ? (2.8 + Math.random() * 1.8) : (1.5 + Math.random() * 1.8)
        base.vy = -(9 + Math.random() * 13)
        base.vx = (Math.random() - 0.5) * 8
        base.swayAmp = 6 + Math.random() * 8
        base.alpha = 0.26 + Math.random() * 0.26
      } else if (themeId === 'raiden') {
        // 雷电将军：稻妻雷樱落瓣 + 淡紫电光微尘
        base.k = i % 5 === 0 ? 'spark' : i % 3 === 0 ? 'orb' : 'petal'
        base.r = base.k === 'petal' ? (2.8 + Math.random() * 2.2) : (1.6 + Math.random() * 1.8)
        base.vy = base.k === 'orb' ? -(5 + Math.random() * 8) : (12 + Math.random() * 13)
        base.vx = base.k === 'petal' ? -(8 + Math.random() * 11) : ((Math.random() - 0.5) * 6)
        base.swayAmp = 10 + Math.random() * 10
        base.alpha = 0.26 + Math.random() * 0.26
      } else if (themeId === 'frieren') {
        // 芙莉莲：苍月草荧光花瓣缓缓上升 + 金白魔法星尘
        base.k = i % 4 === 0 ? 'spark' : i % 2 === 0 ? 'petal' : 'orb'
        base.r = base.k === 'petal' ? (2.4 + Math.random() * 2.0) : (1.4 + Math.random() * 1.6)
        base.vy = base.k === 'petal' ? -(6 + Math.random() * 9) : -(3 + Math.random() * 6)
        base.vx = (Math.random() - 0.5) * 6
        base.swayAmp = 8 + Math.random() * 9
        base.alpha = 0.24 + Math.random() * 0.24
      } else if (themeId === 'nier2b') {
        // 2B：极简缓慢飘落的白羽花瓣与废墟银尘
        base.k = i % 4 === 0 ? 'petal' : 'dust'
        base.r = base.k === 'petal' ? (2.6 + Math.random() * 2.0) : (1.0 + Math.random() * 1.2)
        base.vy = 6 + Math.random() * 9
        base.vx = 3 + Math.random() * 6
        base.swayAmp = 6 + Math.random() * 8
        base.alpha = base.k === 'petal' ? (0.24 + Math.random() * 0.20) : (0.14 + Math.random() * 0.14)
      } else if (themeId === 'elysia') {
        // 爱莉希雅：浪漫粉白花瓣雨 + 闪烁水晶碎光
        base.k = i % 4 === 0 ? 'crystal' : i % 3 === 0 ? 'orb' : 'petal'
        base.r = base.k === 'petal' ? (2.8 + Math.random() * 2.4) : (1.8 + Math.random() * 1.8)
        base.vy = base.k === 'orb' ? -(5 + Math.random() * 7) : (10 + Math.random() * 11)
        base.vx = base.k === 'petal' ? (7 + Math.random() * 10) : ((Math.random() - 0.5) * 6)
        base.swayAmp = 11 + Math.random() * 12
        base.alpha = 0.28 + Math.random() * 0.24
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

    // ── 西方节日形状：彩蛋 / 三叶草 / 五角星 / 羽毛 / 麦穗 ──────────────────
    // 统一签名 (ctx, x, y, r, rot, rgb, a)：既喂给精灵缓存，也能直接画在角饰与画布上。

    function drawEasterEgg(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.12)
      ctx.bezierCurveTo(r * 0.58, -r * 1.04, r * 0.72, -r * 0.22, r * 0.7, r * 0.32)
      ctx.bezierCurveTo(r * 0.68, r * 0.94, r * 0.36, r * 1.14, 0, r * 1.14)
      ctx.bezierCurveTo(-r * 0.36, r * 1.14, -r * 0.68, r * 0.94, -r * 0.7, r * 0.32)
      ctx.bezierCurveTo(-r * 0.72, -r * 0.22, -r * 0.58, -r * 1.04, 0, -r * 1.12)
      ctx.fill()
      // 手绘波浪条纹 + 顶部高光：4px 大的彩蛋也能看出是蛋
      const prevAlpha = ctx.globalAlpha
      ctx.globalAlpha = prevAlpha * 0.26
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
      ctx.lineWidth = Math.max(0.7, r * 0.17)
      ctx.beginPath()
      ctx.moveTo(-r * 0.6, -r * 0.06)
      ctx.quadraticCurveTo(0, r * 0.28, r * 0.6, -r * 0.06)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-r * 0.44, r * 0.64)
      ctx.quadraticCurveTo(0, r * 0.9, r * 0.44, r * 0.64)
      ctx.stroke()
      ctx.globalAlpha = prevAlpha * 0.5
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.beginPath()
      ctx.ellipse(-r * 0.26, -r * 0.5, r * 0.16, r * 0.3, -0.42, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prevAlpha
      ctx.restore()
    }

    function drawClover(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let k = 0; k < 3; k++) {
        const ang = -Math.PI / 2 + (k * Math.PI * 2) / 3
        ctx.save()
        ctx.translate(Math.cos(ang) * r * 0.4, Math.sin(ang) * r * 0.4)
        ctx.rotate(ang + Math.PI / 2)
        ctx.beginPath()
        ctx.moveTo(0, r * 0.12)
        ctx.bezierCurveTo(-r * 0.66, -r * 0.16, -r * 0.34, -r * 0.64, 0, -r * 0.44)
        ctx.bezierCurveTo(r * 0.34, -r * 0.64, r * 0.66, -r * 0.16, 0, r * 0.12)
        ctx.fill()
        ctx.restore()
      }
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = Math.max(0.7, r * 0.16)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, r * 0.16)
      ctx.quadraticCurveTo(r * 0.18, r * 0.78, r * 0.02, r * 1.1)
      ctx.stroke()
      ctx.restore()
    }

    function drawStarShape(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      drawStar5(ctx, 0, 0, r * 1.05, r * 0.46)
      ctx.restore()
    }

    function drawFeather(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.15)
      ctx.bezierCurveTo(r * 0.74, -r * 0.5, r * 0.5, r * 0.5, 0, r * 1.1)
      ctx.bezierCurveTo(-r * 0.5, r * 0.5, -r * 0.74, -r * 0.5, 0, -r * 1.15)
      ctx.fill()
      const prevAlpha = ctx.globalAlpha
      ctx.globalAlpha = prevAlpha * 0.5
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.lineWidth = Math.max(0.6, r * 0.12)
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.02)
      ctx.quadraticCurveTo(r * 0.08, 0, 0, r * 1.02)
      ctx.stroke()
      ctx.globalAlpha = prevAlpha
      ctx.restore()
    }

    function drawWheat(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = Math.max(0.7, r * 0.1)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, r * 1.15)
      ctx.quadraticCurveTo(r * 0.08, 0, 0, -r * 1.02)
      ctx.stroke()
      for (let i = 0; i < 4; i++) {
        const gy = -r * 0.92 + i * r * 0.4
        for (const side of [-1, 1]) {
          ctx.beginPath()
          ctx.ellipse(side * r * 0.23, gy, r * 0.16, r * 0.28, side * 0.62, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }

    // 学士帽：菱形帽板 + 帽体 + 流苏
    function drawCap(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.55)
      ctx.lineTo(r * 1.02, r * 0.02)
      ctx.lineTo(0, r * 0.6)
      ctx.lineTo(-r * 1.02, r * 0.02)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-r * 0.42, r * 0.3)
      ctx.lineTo(r * 0.42, r * 0.3)
      ctx.lineTo(r * 0.32, r * 0.98)
      ctx.lineTo(-r * 0.32, r * 0.98)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = Math.max(0.6, r * 0.12)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(r * 0.76, r * 0.16)
      ctx.quadraticCurveTo(r * 0.9, r * 0.68, r * 0.68, r * 1.02)
      ctx.stroke()
      ctx.restore()
    }

    // 万寿菊：两圈花瓣 + 浅色花心（亡灵节）
    function drawMarigold(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let ring = 0; ring < 2; ring++) {
        const pr = ring === 0 ? r * 0.62 : r * 0.4
        const dist = ring === 0 ? r * 0.5 : r * 0.26
        const count = ring === 0 ? 8 : 6
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2 + ring * 0.4
          ctx.beginPath()
          ctx.ellipse(Math.cos(ang) * dist, Math.sin(ang) * dist, pr * 0.54, pr * 0.3, ang, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.85
      ctx.fillStyle = 'rgba(255, 244, 200, 0.9)'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    // 康乃馨：一圈皱边花瓣 + 浅色花心（母亲节）
    function drawCarnation(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let k = 0; k < 7; k++) {
        const ang = (k / 7) * Math.PI * 2
        ctx.beginPath()
        ctx.ellipse(Math.cos(ang) * r * 0.42, Math.sin(ang) * r * 0.42, r * 0.5, r * 0.26, ang, 0, Math.PI * 2)
        ctx.fill()
      }
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.85
      ctx.fillStyle = 'rgba(255, 240, 244, 0.92)'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    // 领带：领结 + 领带身（父亲节）
    function drawTie(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.95)
      ctx.lineTo(r * 0.42, -r * 0.5)
      ctx.lineTo(0, -r * 0.24)
      ctx.lineTo(-r * 0.42, -r * 0.5)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-r * 0.38, -r * 0.26)
      ctx.lineTo(r * 0.38, -r * 0.26)
      ctx.lineTo(r * 0.3, r * 0.7)
      ctx.lineTo(0, r * 1.04)
      ctx.lineTo(-r * 0.3, r * 0.7)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // 橄榄球：竖椭圆 + 白色缝线（超级碗）
    function drawFootball(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.ellipse(0, 0, r * 0.66, r * 1.02, 0, 0, Math.PI * 2)
      ctx.fill()
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.8
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.lineWidth = Math.max(0.5, r * 0.11)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.55)
      ctx.lineTo(0, r * 0.55)
      ctx.stroke()
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath()
        ctx.moveTo(-r * 0.2, i * r * 0.3)
        ctx.lineTo(r * 0.2, i * r * 0.3)
        ctx.stroke()
      }
      ctx.globalAlpha = prev
      ctx.restore()
    }

    // ── 东亚节日形状：花灯 / 纸鸢 / 粽子 / 菊花 / 饺子 / 河灯 ────────────────

    function drawSkyLantern(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.9)
      ctx.bezierCurveTo(r * 0.92, -r * 0.74, r * 0.92, r * 0.8, 0, r * 0.94)
      ctx.bezierCurveTo(-r * 0.92, r * 0.8, -r * 0.92, -r * 0.74, 0, -r * 0.9)
      ctx.fill()
      // 灯口最亮的一层暖光（孔明灯的火口）
      const prevA = ctx.globalAlpha
      ctx.globalAlpha = prevA * 0.55
      ctx.fillStyle = 'rgba(255, 250, 222, 0.95)'
      ctx.beginPath()
      ctx.ellipse(0, r * 0.46, r * 0.46, r * 0.26, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prevA
      // 亮边：给灯身勾一圈浅金边，小尺寸下也能读出“灯”的轮廓
      ctx.strokeStyle = 'rgba(255, 238, 194, 0.8)'
      ctx.lineWidth = Math.max(0.45, r * 0.09)
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.9)
      ctx.bezierCurveTo(r * 0.92, -r * 0.74, r * 0.92, r * 0.8, 0, r * 0.94)
      ctx.bezierCurveTo(-r * 0.92, r * 0.8, -r * 0.92, -r * 0.74, 0, -r * 0.9)
      ctx.stroke()
      // 顶盖
      ctx.fillRect(-r * 0.34, -r * 1.04, r * 0.68, r * 0.18)
      // 灯口暗面：压一条深色椭圆，形体立刻从“火苗”变成“灯”
      ctx.fillStyle = 'rgba(40, 16, 6, 0.32)'
      ctx.beginPath()
      ctx.ellipse(0, r * 0.9, r * 0.74, r * 0.12, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = Math.max(0.5, r * 0.1)
      ctx.beginPath()
      ctx.moveTo(0, r * 1.0)
      ctx.lineTo(0, r * 1.16)
      ctx.stroke()
      ctx.restore()
    }

    function drawKite(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.1)
      ctx.lineTo(r * 0.8, 0)
      ctx.lineTo(0, r * 1.02)
      ctx.lineTo(-r * 0.8, 0)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
      ctx.lineWidth = Math.max(0.4, r * 0.09)
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.98)
      ctx.lineTo(0, r * 0.9)
      ctx.moveTo(-r * 0.68, 0)
      ctx.lineTo(r * 0.68, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, r * 0.98)
      ctx.quadraticCurveTo(r * 0.34, r * 1.16, 0, r * 1.26)
      ctx.stroke()
      ctx.restore()
    }

    function drawZongzi(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(0, -r * 1.02)
      ctx.lineTo(r * 0.96, r * 0.7)
      ctx.lineTo(-r * 0.96, r * 0.7)
      ctx.closePath()
      ctx.fill()
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.5
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.lineWidth = Math.max(0.4, r * 0.1)
      ctx.beginPath()
      ctx.moveTo(-r * 0.46, r * 0.18)
      ctx.lineTo(r * 0.46, r * 0.18)
      ctx.moveTo(0, -r * 0.86)
      ctx.lineTo(0, r * 0.6)
      ctx.stroke()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    function drawChrysanthemum(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let ring = 0; ring < 2; ring++) {
        const petalLen = ring === 0 ? r * 0.95 : r * 0.6
        const petalW = ring === 0 ? r * 0.17 : r * 0.15
        const count = ring === 0 ? 10 : 7
        for (let k = 0; k < count; k++) {
          ctx.save()
          ctx.rotate((k / count) * Math.PI * 2 + ring * 0.35)
          ctx.beginPath()
          ctx.ellipse(0, -petalLen * 0.55, petalW, petalLen * 0.5, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.85
      ctx.fillStyle = 'rgba(255, 246, 200, 0.95)'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    function drawDumpling(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.arc(0, r * 0.12, r * 0.94, Math.PI, 0)
      ctx.quadraticCurveTo(r * 0.5, r * 0.94, 0, r * 0.96)
      ctx.quadraticCurveTo(-r * 0.5, r * 0.94, -r * 0.94, r * 0.12)
      ctx.fill()
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.55
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.lineWidth = Math.max(0.4, r * 0.1)
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath()
        ctx.moveTo(i * r * 0.3, r * 0.16)
        ctx.lineTo(i * r * 0.26, r * 0.6)
        ctx.stroke()
      }
      ctx.globalAlpha = prev
      ctx.restore()
    }

    function drawRiverLantern(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(-r * 0.78, -r * 0.22)
      ctx.lineTo(r * 0.78, -r * 0.22)
      ctx.lineTo(r * 0.58, r * 0.78)
      ctx.lineTo(-r * 0.58, r * 0.78)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(-r * 0.9, r * 0.78, r * 1.8, r * 0.16)
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.9
      ctx.fillStyle = 'rgba(255, 236, 168, 0.95)'
      ctx.beginPath()
      ctx.ellipse(0, -r * 0.52, r * 0.22, r * 0.4, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    // ── 东亚节日细节件：燕子 / 大雁 / 莲灯 / 梅花 / 香囊 / 汤圆碗 / 灯谜签 / 窗花 / 亭 / 芦苇 / 舟鼓 ──

    // 燕子：剪尾 + 后掠双翼，清明低飞时的轮廓
    function drawSwallow(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      // 身体
      ctx.beginPath()
      ctx.ellipse(0, 0, r * 0.4, r * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
      // 双翼后掠
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(s * r * 0.2, -r * 0.12)
        ctx.quadraticCurveTo(s * r * 1.14, -r * 0.76, s * r * 1.34, -r * 0.1)
        ctx.quadraticCurveTo(s * r * 0.86, r * 0.14, s * r * 0.22, r * 0.24)
        ctx.closePath()
        ctx.fill()
      }
      // 剪刀尾
      ctx.beginPath()
      ctx.moveTo(-r * 0.18, r * 0.44)
      ctx.lineTo(-r * 0.66, r * 1.06)
      ctx.lineTo(0, r * 0.76)
      ctx.lineTo(r * 0.66, r * 1.06)
      ctx.lineTo(r * 0.18, r * 0.44)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // 大雁：长颈 + 展开的双翼，重阳南飞雁阵里的单体
    function drawGoose(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      // 身体
      ctx.beginPath()
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.32, 0, 0, Math.PI * 2)
      ctx.fill()
      // 颈与头
      ctx.beginPath()
      ctx.moveTo(r * 0.56, -r * 0.08)
      ctx.quadraticCurveTo(r * 1.06, -r * 0.24, r * 1.2, -r * 0.54)
      ctx.lineTo(r * 1.4, -r * 0.5)
      ctx.quadraticCurveTo(r * 1.18, -r * 0.08, r * 0.6, r * 0.12)
      ctx.closePath()
      ctx.fill()
      // 双翼（上下扇动）
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(-r * 0.16, s * r * 0.08)
        ctx.quadraticCurveTo(-r * 0.44, s * r * 0.78, -r * 0.96, s * r * 0.4)
        ctx.quadraticCurveTo(-r * 0.5, s * r * 0.26, -r * 0.1, -s * r * 0.02)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    }

    // 莲灯：外圈八瓣 + 灯芯 + 浮水座，中元放河灯的主灯
    function drawLotusLantern(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a * 0.86})`
      // 外层花瓣：宽一点、短一点，才不会读成星芒
      for (let k = 0; k < 10; k++) {
        ctx.save()
        ctx.rotate((k / 10) * Math.PI * 2)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.44, r * 0.29, r * 0.42, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      // 内层花瓣
      ctx.fillStyle = `rgba(${rgb}, ${a * 0.6})`
      for (let k = 0; k < 6; k++) {
        ctx.save()
        ctx.rotate((k / 6) * Math.PI * 2 + 0.3)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.2, r * 0.19, r * 0.26, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.9
      ctx.fillStyle = 'rgba(255, 226, 160, 0.95)'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = prev
      // 浮水座
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.ellipse(0, r * 0.86, r * 0.82, r * 0.16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // 梅花：五瓣 + 细蕊，冬至夜里贴在枝头
    function drawPlumFlower(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      for (let k = 0; k < 5; k++) {
        ctx.save()
        ctx.rotate((k / 5) * Math.PI * 2)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.5, r * 0.4, r * 0.46, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = 'rgba(255, 248, 214, 0.92)'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 246, 208, 0.72)'
      ctx.lineWidth = Math.max(0.4, r * 0.07)
      ctx.lineCap = 'round'
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + 0.35
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(ang) * r * 0.34, Math.sin(ang) * r * 0.34)
        ctx.stroke()
      }
      ctx.restore()
    }

    // 香囊：袋身 + 抽绳 + 挂绳 + 流苏 + 菱纹，端午角饰
    function drawSachet(ctx, x, y, r, rot, bodyRgb, cordRgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = `rgba(${bodyRgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(-r * 0.5, -r * 0.44)
      ctx.quadraticCurveTo(-r * 1.04, r * 0.5, 0, r * 0.92)
      ctx.quadraticCurveTo(r * 1.04, r * 0.5, r * 0.5, -r * 0.44)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = `rgba(${cordRgb}, ${a})`
      ctx.lineWidth = Math.max(0.6, r * 0.11)
      ctx.lineCap = 'round'
      // 抽绳
      ctx.beginPath()
      ctx.moveTo(-r * 0.56, -r * 0.44)
      ctx.lineTo(r * 0.56, -r * 0.44)
      ctx.stroke()
      // 袋口弧 + 挂绳
      ctx.beginPath()
      ctx.moveTo(-r * 0.42, -r * 0.44)
      ctx.quadraticCurveTo(0, -r * 0.84, r * 0.42, -r * 0.44)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.72)
      ctx.lineTo(0, -r * 1.14)
      ctx.stroke()
      // 流苏
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath()
        ctx.moveTo(k * r * 0.18, r * 0.86)
        ctx.lineTo(k * r * 0.26, r * 1.32)
        ctx.stroke()
      }
      // 菱纹
      const prev = ctx.globalAlpha
      ctx.globalAlpha = prev * 0.6
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.12)
      ctx.lineTo(r * 0.3, r * 0.22)
      ctx.lineTo(0, r * 0.56)
      ctx.lineTo(-r * 0.3, r * 0.22)
      ctx.closePath()
      ctx.stroke()
      ctx.globalAlpha = prev
      ctx.restore()
    }

    // 汤圆碗：三颗汤圆 + 碗身 + 热气，元宵与冬至共用
    function drawTangyuanBowl(ctx, x, y, r, bowlRgb, ballRgb, a) {
      ctx.save()
      ctx.translate(x, y)
      // 热气
      ctx.strokeStyle = `rgba(255, 250, 240, ${a * 0.34})`
      ctx.lineWidth = Math.max(0.5, r * 0.09)
      ctx.lineCap = 'round'
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath()
        ctx.moveTo(k * r * 0.34, -r * 0.72)
        ctx.quadraticCurveTo(k * r * 0.34 + r * 0.22, -r * 1.06, k * r * 0.34, -r * 1.4)
        ctx.stroke()
      }
      // 汤圆
      ctx.fillStyle = `rgba(${ballRgb}, ${a})`
      for (const [bx, by, br] of [[-r * 0.3, -r * 0.5, r * 0.26], [r * 0.04, -r * 0.62, r * 0.3], [r * 0.36, -r * 0.46, r * 0.24]]) {
        ctx.beginPath()
        ctx.arc(bx, by, br, 0, Math.PI * 2)
        ctx.fill()
      }
      // 碗身
      ctx.fillStyle = `rgba(${bowlRgb}, ${a})`
      ctx.beginPath()
      ctx.moveTo(-r * 0.8, -r * 0.34)
      ctx.quadraticCurveTo(-r * 0.66, r * 0.5, 0, r * 0.56)
      ctx.quadraticCurveTo(r * 0.66, r * 0.5, r * 0.8, -r * 0.34)
      ctx.closePath()
      ctx.fill()
      // 碗口
      ctx.strokeStyle = `rgba(${ballRgb}, ${a * 0.7})`
      ctx.lineWidth = Math.max(0.6, r * 0.1)
      ctx.beginPath()
      ctx.moveTo(-r * 0.82, -r * 0.34)
      ctx.lineTo(r * 0.82, -r * 0.34)
      ctx.stroke()
      ctx.restore()
    }

    // 灯谜纸签：卷边小纸条 + 三行谜面 + 系绳
    function drawRiddleSlip(ctx, x, y, w, h, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      // 系绳
      ctx.strokeStyle = `rgba(170, 100, 40, ${a * 0.75})`
      ctx.lineWidth = Math.max(0.5, w * 0.09)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -h * 0.28)
      ctx.stroke()
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.beginPath()
      ctx.roundRect(-w / 2, 0, w, h, Math.min(2, w * 0.2))
      ctx.fill()
      // 谜面字迹
      ctx.strokeStyle = `rgba(118, 60, 24, ${a * 0.72})`
      ctx.lineWidth = Math.max(0.45, w * 0.08)
      for (let i = 0; i < 3; i++) {
        const yy = h * (0.26 + i * 0.24)
        ctx.beginPath()
        ctx.moveTo(-w * 0.28, yy)
        ctx.lineTo(w * 0.28, yy)
        ctx.stroke()
      }
      ctx.restore()
    }

    // 窗花：四折对称团花，贴在冬至窗棂上
    function drawPaperCut(ctx, x, y, r, rot, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = Math.max(0.55, r * 0.1)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2)
      ctx.stroke()
      for (let k = 0; k < 4; k++) {
        ctx.save()
        ctx.rotate((k / 4) * Math.PI * 2 + Math.PI / 4)
        ctx.beginPath()
        ctx.moveTo(0, -r * 0.18)
        ctx.quadraticCurveTo(r * 0.44, -r * 0.5, 0, -r * 0.86)
        ctx.quadraticCurveTo(-r * 0.44, -r * 0.5, 0, -r * 0.18)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(0, -r * 0.5, r * 0.11, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    // 山顶亭：台基 + 立柱 + 栏板 + 双层飞檐 + 宝顶，重阳画卷用
    function drawPavilion(ctx, x, y, s, rgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.fillStyle = `rgba(${rgb}, ${a})`
      ctx.fillRect(-s * 0.52, -s * 0.1, s * 1.04, s * 0.1)
      for (const px of [-0.34, -0.1, 0.1, 0.34]) ctx.fillRect(s * px - s * 0.02, -s * 0.62, s * 0.04, s * 0.52)
      ctx.fillRect(-s * 0.44, -s * 0.28, s * 0.88, s * 0.05)
      ctx.beginPath()
      ctx.moveTo(-s * 0.68, -s * 0.62)
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.8, 0, -s * 0.96)
      ctx.quadraticCurveTo(s * 0.2, -s * 0.8, s * 0.68, -s * 0.62)
      ctx.quadraticCurveTo(s * 0.3, -s * 0.58, 0, -s * 0.58)
      ctx.quadraticCurveTo(-s * 0.3, -s * 0.58, -s * 0.68, -s * 0.62)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-s * 0.56, -s * 0.74)
      ctx.quadraticCurveTo(-s * 0.18, -s * 0.9, 0, -s * 1.06)
      ctx.quadraticCurveTo(s * 0.18, -s * 0.9, s * 0.56, -s * 0.74)
      ctx.quadraticCurveTo(0, -s * 0.84, -s * 0.56, -s * 0.74)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(0, -s * 1.06)
      ctx.lineTo(-s * 0.05, -s * 1.2)
      ctx.lineTo(s * 0.05, -s * 1.2)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // 芦苇丛：斜茎 + 穗 + 一两片叶，中元岸边
    function drawReedTuft(ctx, x, y, h, rgb, a, seed) {
      ctx.save()
      ctx.strokeStyle = `rgba(${rgb}, ${a})`
      ctx.lineWidth = 1
      ctx.lineCap = 'round'
      for (let k = 0; k < 5; k++) {
        const lean = (k - 2) * 0.26 + (seed || 0) * 0.05
        const hh = h * (0.6 + ((k * 37) % 40) / 100)
        const tipX = x + lean * hh * 0.44
        const tipY = y - hh
        ctx.beginPath()
        ctx.moveTo(x + (k - 2) * 1.7, y)
        ctx.quadraticCurveTo(x + lean * hh * 0.12, y - hh * 0.62, tipX, tipY)
        ctx.stroke()
        // 穗
        ctx.beginPath()
        ctx.moveTo(tipX, tipY)
        ctx.lineTo(tipX + lean * 5.4, tipY - hh * 0.14)
        ctx.stroke()
        // 叶
        ctx.beginPath()
        ctx.moveTo(x + lean * hh * 0.1, y - hh * 0.46)
        ctx.quadraticCurveTo(x + lean * hh * 0.24 + 5, y - hh * 0.54, x + lean * hh * 0.3 + 9, y - hh * 0.44)
        ctx.stroke()
      }
      ctx.restore()
    }

    // 龙舟鼓：鼓身 + 鼓皮 + 交叉鼓槌
    function drawDrum(ctx, x, y, r, bodyRgb, skinRgb, a) {
      ctx.save()
      ctx.translate(x, y)
      ctx.strokeStyle = `rgba(${skinRgb}, ${a * 0.9})`
      ctx.lineWidth = Math.max(0.5, r * 0.1)
      ctx.lineCap = 'round'
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(s * r * 1.1, -r * 0.86)
        ctx.lineTo(s * r * 0.28, r * 0.34)
        ctx.stroke()
      }
      ctx.fillStyle = `rgba(${bodyRgb}, ${a})`
      ctx.beginPath()
      ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(${skinRgb}, ${a * 0.86})`
      ctx.beginPath()
      ctx.ellipse(0, 0, r * 0.72, r * 0.5, 0, 0, Math.PI * 2)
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
      sakuraBloom: (g, rgb, r) => {
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2
          drawSakuraPetal(g, Math.cos(ang) * r * 0.44, Math.sin(ang) * r * 0.44, r * 0.68, ang + 0.6, 0, rgb, 0.82)
        }
        g.fillStyle = 'rgba(255, 232, 244, 0.85)'
        g.beginPath(); g.arc(0, 0, r * 0.22, 0, Math.PI * 2); g.fill()
      },
      leaf: (g, rgb, r) => drawAutumnLeaf(g, 0, 0, r, 0, 0, rgb, 1),
      heart: (g, rgb, r) => drawHeart(g, 0, 0, r, 0, rgb, 1),
      confetti: (g, rgb, r) => drawConfetti(g, 0, 0, r, 0, 0, rgb, 1),
      sparkle: (g, rgb, r) => drawSparkle(g, 0, 0, r, rgb, 1),
      osmanthus: (g, rgb, r) => drawOsmanthus(g, 0, 0, r, 0, rgb, 1),
      egg: (g, rgb, r) => drawEasterEgg(g, 0, 0, r, 0, rgb, 1),
      clover: (g, rgb, r) => drawClover(g, 0, 0, r, 0, rgb, 1),
      star: (g, rgb, r) => drawStarShape(g, 0, 0, r, 0, rgb, 1),
      feather: (g, rgb, r) => drawFeather(g, 0, 0, r, 0, rgb, 1),
      wheat: (g, rgb, r) => drawWheat(g, 0, 0, r, 0, rgb, 1),
      cap: (g, rgb, r) => drawCap(g, 0, 0, r, 0, rgb, 1),
      marigold: (g, rgb, r) => drawMarigold(g, 0, 0, r, 0, rgb, 1),
      carnation: (g, rgb, r) => drawCarnation(g, 0, 0, r, 0, rgb, 1),
      tie: (g, rgb, r) => drawTie(g, 0, 0, r, 0, rgb, 1),
      football: (g, rgb, r) => drawFootball(g, 0, 0, r, 0, rgb, 1),
      lantern: (g, rgb, r) => drawSkyLantern(g, 0, 0, r, 0, rgb, 1),
      kite: (g, rgb, r) => drawKite(g, 0, 0, r, 0, rgb, 1),
      zongzi: (g, rgb, r) => drawZongzi(g, 0, 0, r, 0, rgb, 1),
      chrysanthemum: (g, rgb, r) => drawChrysanthemum(g, 0, 0, r, 0, rgb, 1),
      dumpling: (g, rgb, r) => drawDumpling(g, 0, 0, r, 0, rgb, 1),
      riverLantern: (g, rgb, r) => drawRiverLantern(g, 0, 0, r, 0, rgb, 1),
      swallow: (g, rgb, r) => drawSwallow(g, 0, 0, r, 0, rgb, 1),
      goose: (g, rgb, r) => drawGoose(g, 0, 0, r, 0, rgb, 1),
      lotusLantern: (g, rgb, r) => drawLotusLantern(g, 0, 0, r, 0, rgb, 1),
      plum: (g, rgb, r) => drawPlumFlower(g, 0, 0, r, 0, rgb, 1),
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
      carnival: { top: '198, 128, 240', topA: 0.16, bot: '240, 168, 96', botA: 0.12, bokeh: ['226, 176, 255', '255, 216, 152'], bokehA: 0.082, bokehN: 9, moon: 0, clouds: 0.3, rays: 0, fire: 0, bolt: 0 },
      easter: { top: '255, 226, 240', topA: 0.16, bot: '190, 232, 206', botA: 0.11, bokeh: ['255, 226, 240', '206, 240, 214'], bokehA: 0.074, bokehN: 8, moon: 0, clouds: 0.22, rays: 1, fire: 0, bolt: 0 },
      stpatricks: { top: '96, 214, 150', topA: 0.15, bot: '34, 116, 84', botA: 0.12, bokeh: ['150, 240, 190', '255, 226, 140'], bokehA: 0.074, bokehN: 8, moon: 0, clouds: 0.3, rays: 1, fire: 0, bolt: 0 },
      independence: { top: '88, 132, 220', topA: 0.16, bot: '198, 72, 84', botA: 0.12, bokeh: ['180, 206, 255', '255, 176, 176'], bokehA: 0.082, bokehN: 9, moon: 0, clouds: 0.2, rays: 0, fire: 1, bolt: 0 },
      oktoberfest: { top: '120, 170, 226', topA: 0.14, bot: '196, 152, 72', botA: 0.12, bokeh: ['255, 226, 170', '198, 224, 248'], bokehA: 0.074, bokehN: 8, moon: 0, clouds: 0.25, rays: 0, fire: 0, bolt: 0 },
      thanksgiving: { top: '255, 190, 120', topA: 0.15, bot: '150, 78, 36', botA: 0.15, bokeh: ['255, 202, 142', '228, 158, 92'], bokehA: 0.078, bokehN: 8, moon: 0, clouds: 0.3, rays: 0, fire: 0, bolt: 0 },
      superbowl: { top: '96, 214, 150', topA: 0.14, bot: '24, 96, 64', botA: 0.12, bokeh: ['170, 244, 198', '255, 236, 170'], bokehA: 0.074, bokehN: 8, moon: 0, clouds: 0.2, rays: 0, fire: 0.5, bolt: 0 },
      aprilfools: { top: '255, 168, 190', topA: 0.16, bot: '150, 178, 255', botA: 0.11, bokeh: ['255, 188, 206', '255, 232, 150'], bokehA: 0.078, bokehN: 9, moon: 0, clouds: 0.2, rays: 0, fire: 0, bolt: 0 },
      mothersday: { top: '255, 196, 208', topA: 0.16, bot: '228, 150, 170', botA: 0.11, bokeh: ['255, 208, 220', '255, 232, 236'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.2, rays: 1, fire: 0, bolt: 0 },
      fathersday: { top: '110, 148, 196', topA: 0.15, bot: '44, 66, 100', botA: 0.13, bokeh: ['176, 200, 236', '255, 224, 168'], bokehA: 0.070, bokehN: 7, moon: 0, clouds: 0.3, rays: 0, fire: 0, bolt: 0 },
      graduation: { top: '130, 196, 246', topA: 0.15, bot: '198, 158, 60', botA: 0.11, bokeh: ['182, 220, 255', '255, 226, 150'], bokehA: 0.076, bokehN: 8, moon: 0, clouds: 0.25, rays: 1, fire: 0.55, bolt: 0 },
      dayofdead: { top: '250, 176, 74', topA: 0.16, bot: '128, 74, 180', botA: 0.13, bokeh: ['255, 202, 122', '198, 168, 246'], bokehA: 0.080, bokehN: 9, moon: 0, clouds: 0.35, rays: 0, fire: 0, bolt: 0 },
      lanternfest: { top: '255, 186, 92', topA: 0.16, bot: '216, 96, 64', botA: 0.12, bokeh: ['255, 214, 140', '255, 172, 122'], bokehA: 0.084, bokehN: 9, moon: 1, clouds: 0.3, rays: 0, fire: 0.5, bolt: 0 },
      qingming: { top: '150, 214, 200', topA: 0.14, bot: '52, 96, 92', botA: 0.11, bokeh: ['190, 232, 220', '150, 196, 190'], bokehA: 0.058, bokehN: 6, moon: 0, clouds: 0.75, rays: 0, fire: 0, bolt: 1 },
      dragonboat: { top: '120, 210, 232', topA: 0.15, bot: '24, 88, 108', botA: 0.12, bokeh: ['170, 232, 246', '255, 196, 150'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.4, rays: 0, fire: 0, bolt: 0 },
      ghostfest: { top: '120, 148, 232', topA: 0.16, bot: '40, 48, 108', botA: 0.13, bokeh: ['168, 190, 255', '255, 214, 150'], bokehA: 0.078, bokehN: 9, moon: 0, clouds: 0.6, rays: 0, fire: 0, bolt: 0 },
      chongyang: { top: '250, 206, 110', topA: 0.15, bot: '150, 108, 44', botA: 0.11, bokeh: ['255, 226, 150', '236, 192, 110'], bokehA: 0.072, bokehN: 8, moon: 0, clouds: 0.55, rays: 1, fire: 0, bolt: 0 },
      dongzhi: { top: '130, 148, 226', topA: 0.14, bot: '52, 62, 132', botA: 0.12, bokeh: ['176, 190, 255', '255, 226, 168'], bokehA: 0.066, bokehN: 7, moon: 0, clouds: 0.35, rays: 0, fire: 0, bolt: 0 },
      tokyonight: { top: '122, 162, 247', topA: 0.09, bot: '187, 154, 247', botA: 0.07, bokeh: ['122, 162, 247', '187, 154, 247'], bokehA: 0.042, bokehN: 5, moon: 0, clouds: 0.12, rays: 0, fire: 0, bolt: 0 },
      catppuccin: { top: '203, 166, 247', topA: 0.09, bot: '245, 194, 231', botA: 0.065, bokeh: ['203, 166, 247', '148, 226, 213'], bokehA: 0.042, bokehN: 5, moon: 0, clouds: 0.15, rays: 0, fire: 0, bolt: 0 },
      oled: { top: '56, 189, 248', topA: 0.045, bot: '14, 165, 233', botA: 0.035, bokeh: ['56, 189, 248', '125, 211, 252'], bokehA: 0.025, bokehN: 3, moon: 0, clouds: 0, rays: 0, fire: 0, bolt: 0 },
      inkwash: { top: '148, 163, 184', topA: 0.085, bot: '100, 116, 139', botA: 0.075, bokeh: ['203, 213, 225', '148, 163, 184'], bokehA: 0.038, bokehN: 4, moon: 0, clouds: 0.45, rays: 0, fire: 0, bolt: 0 },
      rem: { top: '86, 184, 255', topA: 0.15, bot: '30, 58, 122', botA: 0.13, bokeh: ['125, 211, 252', '244, 114, 182', '224, 242, 254'], bokehA: 0.068, bokehN: 8, moon: 0.72, clouds: 0.28, rays: 0, fire: 0, bolt: 0 },
      ram: { top: '251, 113, 133', topA: 0.15, bot: '96, 26, 54', botA: 0.13, bokeh: ['253, 164, 175', '110, 231, 183', '255, 228, 236'], bokehA: 0.068, bokehN: 8, moon: 0.65, clouds: 0.30, rays: 0, fire: 0, bolt: 0 },
      remram: { top: '167, 139, 250', topA: 0.15, bot: '48, 36, 108', botA: 0.13, bokeh: ['125, 211, 252', '251, 113, 133', '196, 181, 253'], bokehA: 0.072, bokehN: 9, moon: 0.75, clouds: 0.26, rays: 0, fire: 0, bolt: 0 },
      miku: { top: '45, 212, 191', topA: 0.15, bot: '14, 68, 86', botA: 0.14, bokeh: ['45, 212, 191', '94, 234, 212', '244, 63, 94'], bokehA: 0.070, bokehN: 8, moon: 0, clouds: 0.15, rays: 0.5, fire: 0, bolt: 0 },
      raiden: { top: '168, 85, 247', topA: 0.16, bot: '56, 20, 96', botA: 0.14, bokeh: ['192, 132, 252', '244, 114, 182', '250, 204, 21'], bokehA: 0.068, bokehN: 8, moon: 0.70, clouds: 0.45, rays: 0, fire: 0, bolt: 0.65 },
      frieren: { top: '147, 197, 253', topA: 0.14, bot: '24, 48, 96', botA: 0.13, bokeh: ['147, 197, 253', '253, 224, 71', '224, 242, 254'], bokehA: 0.066, bokehN: 8, moon: 0.80, clouds: 0.22, rays: 0, fire: 0, bolt: 0 },
      nier2b: { top: '203, 213, 225', topA: 0.09, bot: '30, 36, 48', botA: 0.10, bokeh: ['226, 232, 240', '148, 163, 184'], bokehA: 0.042, bokehN: 5, moon: 0.68, clouds: 0.35, rays: 0, fire: 0, bolt: 0 },
      elysia: { top: '244, 114, 182', topA: 0.16, bot: '92, 32, 82', botA: 0.13, bokeh: ['249, 168, 212', '224, 242, 254', '192, 132, 252'], bokehA: 0.075, bokehN: 9, moon: 0.55, clouds: 0.25, rays: 0.4, fire: 0, bolt: 0 },
    }

    // 烟花配色：新春暖金红、跨年金蓝紫、独立日红白蓝、狂欢节金紫绿
    const FIREWORK_PALETTES = {
      lunar: ['255, 178, 96', '255, 118, 108', '255, 236, 168'],
      newyear: ['255, 224, 150', '160, 214, 255', '246, 190, 255'],
      independence: ['255, 138, 138', '176, 214, 255', '246, 246, 255'],
      carnival: ['244, 176, 255', '255, 224, 138', '150, 240, 190'],
      superbowl: ['190, 248, 214', '255, 244, 214', '150, 200, 246'],
      graduation: ['126, 200, 250', '255, 226, 150', '236, 246, 255'],
      aprilfools: ['255, 148, 172', '253, 224, 71', '150, 200, 246'],
      dayofdead: ['250, 178, 74', '198, 168, 246', '255, 214, 140'],
      lanternfest: ['255, 206, 122', '255, 168, 120', '255, 232, 176'],
      ghostfest: ['168, 190, 255', '255, 226, 168', '226, 232, 255'],
      chongyang: ['255, 228, 140', '255, 240, 190', '236, 186, 96'],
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

    // ── 31 套主题专属「远景剪影 + 流动光影画卷」（离屏缓存一次，每帧仅一次 drawImage） ──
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
        // 鹊桥两侧的双星与银河尘埃
        const starX = [w * 0.22, w * 0.78]
        for (let si = 0; si < 2; si++) {
          const sx = starX[si]
          const sy = h * 0.72 - (si === 0 ? 6 : 3)
          drawGlowingDot(g, sx, sy, 2.6, '253, 230, 138', (dark ? 0.5 : 0.36) * a)
          g.strokeStyle = dark ? `rgba(253, 230, 138, ${0.22 * a})` : `rgba(202, 138, 4, ${0.16 * a})`
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(sx - 5, sy)
          g.lineTo(sx + 5, sy)
          g.moveTo(sx, sy - 5)
          g.lineTo(sx, sy + 5)
          g.stroke()
        }
        for (let di = 0; di < 7; di++) {
          const dx = w * (0.28 + di * 0.072)
          const dy = h * 0.735 - Math.sin((di / 6) * Math.PI) * h * 0.085
          drawGlowingDot(g, dx, dy, 0.9 + (di % 3) * 0.35, di % 3 === 0 ? '253, 230, 138' : '216, 190, 255', (dark ? 0.3 : 0.22) * a)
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
      } else if (themeId === 'easter') {
        // 缓丘花田 + 草地彩蛋 + 兔子剪影
        drawRidge(g, w, h, h * 0.86, h * 0.075, 1.6, 0.7, dark ? `rgba(30, 44, 40, ${0.34 * a})` : `rgba(158, 200, 172, ${0.20 * a})`, null)
        drawRidge(g, w, h, h * 0.93, h * 0.05, 2.1, 2.4, dark ? `rgba(22, 34, 32, ${0.46 * a})` : `rgba(128, 178, 150, ${0.24 * a})`, null)
        const eggCols = dark
          ? ['rgba(247,168,196,0.55)', 'rgba(168,230,201,0.5)', 'rgba(208,184,240,0.5)']
          : ['rgba(226,120,158,0.34)', 'rgba(90,168,132,0.32)', 'rgba(150,120,206,0.30)']
        const eggs = [[0.14, 0.955, 5.5], [0.19, 0.972, 4.2], [0.72, 0.96, 5], [0.79, 0.978, 3.6], [0.34, 0.985, 4.6]]
        for (let i = 0; i < eggs.length; i++) {
          const [ex, ey, er] = eggs[i]
          const ecx = w * ex, ecy = h * ey
          g.fillStyle = eggCols[i % eggCols.length]
          g.beginPath()
          g.ellipse(ecx, ecy, er, er * 1.28, 0, 0, Math.PI * 2)
          g.fill()
          // 彩蛋装饰横带
          g.strokeStyle = dark ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.72)'
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(ecx - er * 0.85, ecy)
          g.lineTo(ecx + er * 0.85, ecy)
          g.stroke()
        }
        // 春日木栅栏 + 雏菊花点
        g.strokeStyle = dark ? 'rgba(216, 206, 186, 0.22)' : 'rgba(128, 112, 92, 0.24)'
        g.lineWidth = 1.1
        for (let i = 0; i < 6; i++) {
          const fx = w * (0.04 + i * 0.022)
          g.beginPath(); g.moveTo(fx, h * 0.99); g.lineTo(fx, h * 0.945); g.stroke()
        }
        g.beginPath(); g.moveTo(w * 0.035, h * 0.96); g.lineTo(w * 0.16, h * 0.96); g.stroke()
        // 兔子剪影：身体 + 头 + 双长耳 + 蓬松小尾
        const bx2 = w * 0.88
        const by2 = h * 0.985
        const bs = Math.min(1, h / 820)
        g.fillStyle = dark ? 'rgba(16, 26, 30, 0.55)' : 'rgba(96, 124, 118, 0.28)'
        g.beginPath()
        g.ellipse(bx2, by2 - 6 * bs, 13 * bs, 9 * bs, 0, 0, Math.PI * 2)
        g.arc(bx2 + 9 * bs, by2 - 15 * bs, 6 * bs, 0, Math.PI * 2)
        g.arc(bx2 - 13 * bs, by2 - 6 * bs, 3.2 * bs, 0, Math.PI * 2)
        g.fill()
        g.beginPath()
        g.ellipse(bx2 + 7 * bs, by2 - 24 * bs, 2.1 * bs, 7 * bs, 0.16, 0, Math.PI * 2)
        g.ellipse(bx2 + 11 * bs, by2 - 24 * bs, 2.1 * bs, 7 * bs, -0.1, 0, Math.PI * 2)
        g.fill()
      } else if (themeId === 'stpatricks') {
        // 翠绿丘陵 + 彩虹拱 + 金罐
        drawRidge(g, w, h, h * 0.84, h * 0.08, 1.7, 0.4, dark ? `rgba(14, 46, 30, ${0.40 * a})` : `rgba(126, 190, 154, ${0.20 * a})`, null)
        drawRidge(g, w, h, h * 0.92, h * 0.055, 2.3, 2.9, dark ? `rgba(9, 34, 22, ${0.50 * a})` : `rgba(98, 164, 130, ${0.24 * a})`, null)
        const rainbow = ['255, 138, 138', '255, 204, 128', '252, 236, 140', '150, 226, 168', '150, 200, 246', '190, 170, 246']
        g.save()
        g.lineCap = 'round'
        for (let i = 0; i < rainbow.length; i++) {
          g.strokeStyle = `rgba(${rainbow[i]}, ${(dark ? 0.19 : 0.14) * a})`
          g.lineWidth = Math.max(2, h * 0.006)
          g.beginPath()
          g.arc(w * 0.78, h * 1.02, Math.min(w * 0.19, h * 0.19) - i * Math.max(2.5, h * 0.0065), Math.PI * 1.02, Math.PI * 1.98)
          g.stroke()
        }
        g.restore()
        // 金罐 + 溢出的小金币 + 金色光晕 + 左侧爱尔兰古石塔
        const px = w * 0.9
        const py = h * 0.955
        const potGlow = g.createRadialGradient(px, py - 5, 0, px, py - 5, 24)
        potGlow.addColorStop(0, dark ? 'rgba(250, 214, 110, 0.34)' : 'rgba(202, 152, 30, 0.22)')
        potGlow.addColorStop(1, 'rgba(250, 214, 110, 0)')
        g.fillStyle = potGlow
        g.beginPath(); g.arc(px, py - 5, 24, 0, Math.PI * 2); g.fill()
        g.fillStyle = dark ? 'rgba(36, 28, 12, 0.65)' : 'rgba(120, 92, 40, 0.32)'
        g.beginPath()
        g.ellipse(px, py, 11, 8, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = dark ? 'rgba(250, 214, 120, 0.78)' : 'rgba(186, 140, 32, 0.56)'
        for (const [jx, jy] of [[-4, -5], [3, -7], [0, -2], [6, -3], [-7, -1], [-1, -8], [4, -5]]) {
          g.beginPath()
          g.arc(px + jx, py + jy, 1.7, 0, Math.PI * 2)
          g.fill()
        }
        // 远丘爱尔兰圆石塔剪影
        const tx = w * 0.14, ty = h * 0.93
        g.fillStyle = dark ? 'rgba(10, 34, 22, 0.66)' : 'rgba(72, 120, 94, 0.28)'
        g.beginPath()
        g.moveTo(tx - 6, ty); g.lineTo(tx - 4.5, ty - 28); g.lineTo(tx, ty - 37); g.lineTo(tx + 4.5, ty - 28); g.lineTo(tx + 6, ty); g.closePath(); g.fill()
      } else if (themeId === 'independence') {
        // 城市天际线 + 窗光 + 星条旗
        const skyline = [[0, 0.82], [0.05, 0.78], [0.09, 0.85], [0.13, 0.80], [0.18, 0.87], [0.22, 0.83], [0.27, 0.88], [0.82, 0.90], [0.86, 0.84], [0.90, 0.88], [0.95, 0.82], [1, 0.86]]
        g.fillStyle = dark ? 'rgba(10, 16, 32, 0.62)' : 'rgba(92, 112, 148, 0.24)'
        g.beginPath()
        g.moveTo(0, h)
        for (const [sx, sy] of skyline) g.lineTo(w * sx, h * sy)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        g.fillStyle = dark ? 'rgba(255, 232, 168, 0.66)' : 'rgba(196, 148, 40, 0.42)'
        for (let i = 0; i < 34; i++) {
          g.fillRect(w * (0.02 + ((i * 37) % 96) / 100), h * (0.845 + ((i * 13) % 9) / 100), 2.1, 3.2)
        }
        // 旗杆 + 条纹旗 + 蓝色星区
        const fx = w * 0.16
        const fy = h * 0.985
        const fTop = fy - h * 0.2
        const fw = Math.min(46, w * 0.05)
        const fh = fw * 0.62
        g.strokeStyle = dark ? 'rgba(180, 198, 226, 0.42)' : 'rgba(96, 118, 152, 0.32)'
        g.lineWidth = 1.6
        g.beginPath()
        g.moveTo(fx, fy)
        g.lineTo(fx, fTop)
        g.stroke()
        for (let i = 0; i < 7; i++) {
          g.fillStyle = i % 2 === 0
            ? `rgba(214, 62, 72, ${dark ? 0.62 : 0.42})`
            : `rgba(246, 248, 252, ${dark ? 0.50 : 0.62})`
          g.fillRect(fx, fTop + (i * fh) / 7, fw, fh / 7)
        }
        g.fillStyle = `rgba(46, 78, 168, ${dark ? 0.66 : 0.46})`
        g.fillRect(fx, fTop, fw * 0.42, fh * 0.54)
        // 星区小白星点 + 右侧自由女神火炬剪影
        g.fillStyle = 'rgba(255,255,255,0.75)'
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            g.fillRect(fx + 2.5 + c * (fw * 0.095), fTop + 2 + r * (fh * 0.16), 1.2, 1.2)
          }
        }
        const lx = w * 0.88, ly = h * 0.98
        g.fillStyle = dark ? 'rgba(18, 36, 52, 0.66)' : 'rgba(72, 108, 124, 0.30)'
        g.fillRect(lx - 8, ly - 18, 16, 18)
        g.beginPath(); g.moveTo(lx - 5, ly - 18); g.lineTo(lx - 2.5, ly - 44); g.lineTo(lx + 2.5, ly - 44); g.lineTo(lx + 5, ly - 18); g.closePath(); g.fill()
        g.strokeStyle = dark ? 'rgba(255, 224, 140, 0.72)' : 'rgba(202, 138, 4, 0.52)'
        g.lineWidth = 1.6
        g.beginPath(); g.moveTo(lx + 2, ly - 40); g.lineTo(lx + 7, ly - 54); g.stroke()
        const torchG = g.createRadialGradient(lx + 7, ly - 56, 0, lx + 7, ly - 56, 13)
        torchG.addColorStop(0, 'rgba(255, 228, 150, 0.62)')
        torchG.addColorStop(1, 'rgba(255, 200, 100, 0)')
        g.fillStyle = torchG
        g.beginPath(); g.arc(lx + 7, ly - 56, 13, 0, Math.PI * 2); g.fill()
      } else if (themeId === 'oktoberfest') {
        // 阿尔卑斯山脊 + 两顶蓝白条纹帐篷
        const peaks = [[0, 0.90], [0.08, 0.78], [0.17, 0.88], [0.30, 0.74], [0.44, 0.86], [0.58, 0.76], [0.72, 0.88], [0.86, 0.79], [1, 0.90]]
        g.fillStyle = dark ? 'rgba(10, 22, 36, 0.55)' : 'rgba(96, 128, 164, 0.20)'
        g.beginPath()
        g.moveTo(0, h)
        for (const [px2, py2] of peaks) g.lineTo(w * px2, h * py2)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        for (const [tx, tw] of [[0.18, 0.10], [0.32, 0.075]]) {
          const cx2 = w * tx
          const baseY2 = h * 0.965
          const tw2 = w * tw
          const th2 = tw2 * 0.66
          g.save()
          g.beginPath()
          g.moveTo(cx2 - tw2 / 2, baseY2)
          g.lineTo(cx2, baseY2 - th2)
          g.lineTo(cx2 + tw2 / 2, baseY2)
          g.closePath()
          g.clip()
          for (let i = 0; i < 6; i++) {
            g.fillStyle = i % 2 === 0
              ? `rgba(216, 234, 250, ${dark ? 0.30 : 0.26})`
              : `rgba(96, 136, 188, ${dark ? 0.30 : 0.22})`
            g.fillRect(cx2 - tw2 / 2 + (tw2 / 6) * i, baseY2 - th2, tw2 / 6, th2)
          }
          g.restore()
        }
        // 右侧慕尼黑摩天轮剪影 + 暖金座舱灯
        const wx = w * 0.84, wy = h * 0.87, wr = Math.min(34, h * 0.05)
        g.strokeStyle = dark ? 'rgba(216, 234, 250, 0.28)' : 'rgba(76, 106, 148, 0.28)'
        g.lineWidth = 1.1
        g.beginPath(); g.arc(wx, wy, wr, 0, Math.PI * 2); g.stroke()
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx - wr * 0.55, h * 0.98); g.moveTo(wx, wy); g.lineTo(wx + wr * 0.55, h * 0.98); g.stroke()
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2
          const cx3 = wx + Math.cos(ang) * wr, cy3 = wy + Math.sin(ang) * wr
          g.beginPath(); g.moveTo(wx, wy); g.lineTo(cx3, cy3); g.stroke()
          g.fillStyle = dark ? 'rgba(255, 226, 148, 0.62)' : 'rgba(196, 148, 40, 0.48)'
          g.beginPath(); g.arc(cx3, cy3, 1.8, 0, Math.PI * 2); g.fill()
        }
      } else if (themeId === 'thanksgiving') {
        // 谷仓 + 干草卷 + 南瓜堆
        drawRidge(g, w, h, h * 0.85, h * 0.06, 1.4, 1.1, dark ? `rgba(40, 26, 16, ${0.38 * a})` : `rgba(198, 168, 132, ${0.20 * a})`, null)
        const bx3 = w * 0.16
        const by3 = h * 0.985
        const bw = Math.min(74, w * 0.062)
        const bh = bw * 0.56
        g.fillStyle = dark ? 'rgba(58, 30, 18, 0.66)' : 'rgba(150, 96, 62, 0.32)'
        g.fillRect(bx3 - bw / 2, by3 - bh, bw, bh)
        g.beginPath()
        g.moveTo(bx3 - bw * 0.62, by3 - bh)
        g.lineTo(bx3, by3 - bh - bh * 0.52)
        g.lineTo(bx3 + bw * 0.62, by3 - bh)
        g.closePath()
        g.fill()
        g.fillStyle = dark ? 'rgba(255, 206, 128, 0.55)' : 'rgba(206, 148, 62, 0.40)'
        g.fillRect(bx3 - bw * 0.2, by3 - bh * 0.72, bw * 0.4, bh * 0.3)
        // 谷仓 X 型木门框 + 屋顶风向标
        g.strokeStyle = dark ? 'rgba(255, 232, 188, 0.34)' : 'rgba(255, 248, 236, 0.55)'
        g.lineWidth = 1
        g.strokeRect(bx3 - bw * 0.2, by3 - bh * 0.36, bw * 0.4, bh * 0.36)
        g.beginPath()
        g.moveTo(bx3 - bw * 0.2, by3 - bh * 0.36); g.lineTo(bx3 + bw * 0.2, by3)
        g.moveTo(bx3 + bw * 0.2, by3 - bh * 0.36); g.lineTo(bx3 - bw * 0.2, by3)
        g.stroke()
        g.strokeStyle = dark ? 'rgba(226, 186, 122, 0.44)' : 'rgba(140, 96, 52, 0.38)'
        g.beginPath()
        g.moveTo(bx3, by3 - bh * 1.52); g.lineTo(bx3, by3 - bh * 1.72)
        g.moveTo(bx3 - 6, by3 - bh * 1.66); g.lineTo(bx3 + 6, by3 - bh * 1.66)
        g.stroke()
        g.strokeStyle = dark ? 'rgba(214, 176, 112, 0.34)' : 'rgba(176, 132, 66, 0.30)'
        g.lineWidth = 1.1
        for (const [hx, hy, hr] of [[0.62, 0.972, 7], [0.69, 0.982, 5]]) {
          g.beginPath()
          g.arc(w * hx, h * hy, hr, 0, Math.PI * 2)
          g.stroke()
          g.beginPath()
          g.arc(w * hx, h * hy, hr * 0.55, 0, Math.PI * 2)
          g.stroke()
        }
        for (const [pxx, pyy, prr] of [[0.86, 0.978, 8], [0.91, 0.990, 6]]) {
          g.fillStyle = dark ? 'rgba(226, 122, 40, 0.62)' : 'rgba(196, 104, 26, 0.42)'
          g.beginPath()
          g.ellipse(w * pxx, h * pyy, prr, prr * 0.78, 0, 0, Math.PI * 2)
          g.fill()
        }
      } else if (themeId === 'carnival') {
        // 拱廊建筑剪影 + 悬挂三角彩旗
        const cols = [[0, 0.90], [0.06, 0.86], [0.12, 0.90], [0.18, 0.87], [0.24, 0.91], [0.76, 0.91], [0.82, 0.87], [0.88, 0.90], [0.94, 0.86], [1, 0.90]]
        g.fillStyle = dark ? 'rgba(26, 16, 40, 0.60)' : 'rgba(126, 100, 152, 0.22)'
        g.beginPath()
        g.moveTo(0, h)
        for (const [sx, sy] of cols) g.lineTo(w * sx, h * sy)
        g.lineTo(w, h)
        g.closePath()
        g.fill()
        // 彩旗挂在建筑上方（贴着底部，不压正文）
        const flagCols = ['rgba(232,121,249,0.52)', 'rgba(253,224,71,0.52)', 'rgba(134,239,172,0.52)', 'rgba(244,164,96,0.52)']
        const top2 = h * 0.858
        g.strokeStyle = dark ? 'rgba(226, 206, 246, 0.22)' : 'rgba(120, 96, 148, 0.20)'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(0, top2)
        g.quadraticCurveTo(w * 0.5, top2 + h * 0.045, w, top2 - h * 0.004)
        g.stroke()
        const flags = 16
        for (let i = 0; i < flags; i++) {
          const t2 = (i + 0.5) / flags
          const fxp = w * t2
          const fyp = top2 + Math.sin(t2 * Math.PI) * h * 0.034 - h * 0.004 * t2
          g.fillStyle = flagCols[i % flagCols.length]
          g.beginPath()
          g.moveTo(fxp - 6, fyp)
          g.lineTo(fxp + 6, fyp)
          g.lineTo(fxp, fyp + 11)
          g.closePath()
          g.fill()
        }
      } else if (themeId === 'superbowl') {
        // 球场草皮 + 白色码线 + 门柱 + 看台灯海
        g.fillStyle = dark ? 'rgba(12, 40, 26, 0.66)' : 'rgba(118, 186, 140, 0.26)'
        g.fillRect(0, h * 0.88, w, h * 0.12)
        for (let i = 0; i < 14; i++) {
          if (i % 2 === 1) continue
          g.fillStyle = dark ? 'rgba(24, 62, 38, 0.42)' : 'rgba(96, 168, 118, 0.18)'
          g.fillRect(w * (i / 14), h * 0.88, w / 14, h * 0.12)
        }
        g.strokeStyle = dark ? 'rgba(226, 244, 232, 0.20)' : 'rgba(255, 255, 255, 0.50)'
        g.lineWidth = 1
        for (let i = 1; i < 7; i++) {
          const lx = w * (0.08 + i * 0.13)
          g.beginPath()
          g.moveTo(lx, h * 0.90)
          g.lineTo(lx, h * 0.99)
          g.stroke()
        }
        const gy2 = h * 0.965
        g.strokeStyle = dark ? 'rgba(238, 246, 255, 0.45)' : 'rgba(90, 110, 140, 0.40)'
        g.lineWidth = 1.8
        g.beginPath()
        g.moveTo(w * 0.90, gy2)
        g.lineTo(w * 0.90, gy2 - h * 0.075)
        g.lineTo(w * 0.945, gy2 - h * 0.060)
        g.moveTo(w * 0.90, gy2 - h * 0.075)
        g.lineTo(w * 0.855, gy2 - h * 0.060)
        g.stroke()
        for (let i = 0; i < 22; i++) {
          g.fillStyle = dark ? 'rgba(255, 246, 206, 0.50)' : 'rgba(196, 168, 90, 0.40)'
          g.beginPath()
          g.arc(w * (0.03 + ((i * 29) % 94) / 100), h * (0.83 + ((i * 7) % 6) / 100), 1.5, 0, Math.PI * 2)
          g.fill()
        }
        // 两侧球场聚光灯柔和光束
        for (const [sx2, dir] of [[0.06, 1], [0.94, -1]]) {
          const beam = g.createLinearGradient(w * sx2, h * 0.80, w * (sx2 + dir * 0.16), h * 0.99)
          beam.addColorStop(0, dark ? 'rgba(255, 248, 214, 0.18)' : 'rgba(255, 244, 200, 0.14)')
          beam.addColorStop(1, 'rgba(255, 248, 214, 0)')
          g.fillStyle = beam
          g.beginPath()
          g.moveTo(w * sx2, h * 0.80)
          g.lineTo(w * (sx2 + dir * 0.20), h * 0.99)
          g.lineTo(w * (sx2 + dir * 0.08), h * 0.99)
          g.closePath()
          g.fill()
        }
      } else if (themeId === 'aprilfools') {
        // 红白条纹马戏团帐篷 + 顶旗 + 笑脸气球
        const tx2 = w * 0.16
        const ty2 = h * 0.985
        const tw4 = Math.min(150, w * 0.13)
        const th4 = tw4 * 0.62
        g.save()
        g.beginPath()
        g.moveTo(tx2 - tw4 / 2, ty2)
        g.lineTo(tx2, ty2 - th4)
        g.lineTo(tx2 + tw4 / 2, ty2)
        g.closePath()
        g.clip()
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 === 0
            ? `rgba(244, 63, 94, ${dark ? 0.42 : 0.30})`
            : `rgba(250, 248, 244, ${dark ? 0.34 : 0.46})`
          g.fillRect(tx2 - tw4 / 2 + (tw4 / 8) * i, ty2 - th4, tw4 / 8, th4)
        }
        g.restore()
        g.strokeStyle = dark ? 'rgba(226, 206, 236, 0.40)' : 'rgba(120, 100, 140, 0.34)'
        g.lineWidth = 1.2
        g.beginPath()
        g.moveTo(tx2, ty2 - th4)
        g.lineTo(tx2, ty2 - th4 - 12)
        g.stroke()
        g.fillStyle = `rgba(253, 224, 71, ${dark ? 0.70 : 0.60})`
        g.beginPath()
        g.moveTo(tx2, ty2 - th4 - 12)
        g.lineTo(tx2 + 12, ty2 - th4 - 8)
        g.lineTo(tx2, ty2 - th4 - 4)
        g.closePath()
        g.fill()
        const bx3 = w * 0.90
        const by4 = h * 0.93
        g.fillStyle = `rgba(253, 224, 71, ${dark ? 0.50 : 0.42})`
        g.beginPath()
        g.ellipse(bx3, by4, 11, 12, 0, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = dark ? 'rgba(226, 206, 236, 0.34)' : 'rgba(120, 100, 140, 0.30)'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(bx3, by4 + 12)
        g.quadraticCurveTo(bx3 + 6, by4 + 30, bx3 - 2, by4 + 46)
        g.stroke()
      } else if (themeId === 'mothersday') {
        // 康乃馨花丛 + 窗边暖光
        drawRidge(g, w, h, h * 0.90, h * 0.04, 1.6, 1.2, dark ? `rgba(48, 24, 32, ${0.30 * a})` : `rgba(226, 186, 196, ${0.20 * a})`, null)
        for (let i = 0; i < 16; i++) {
          const fx = w * (0.05 + ((i * 17) % 90) / 100)
          const fy = h * (0.95 + ((i * 11) % 4) / 100)
          const fr = 3.4 + ((i * 7) % 4)
          g.fillStyle = dark ? 'rgba(255, 170, 190, 0.42)' : 'rgba(206, 74, 116, 0.30)'
          g.beginPath()
          g.arc(fx, fy, fr, 0, Math.PI * 2)
          g.fill()
          g.strokeStyle = dark ? 'rgba(96, 168, 120, 0.34)' : 'rgba(76, 132, 90, 0.28)'
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(fx, fy + fr)
          g.lineTo(fx + 1.5, fy + fr + 7)
          g.stroke()
        }
        const wx3 = w * 0.78
        const wy3 = h * 0.86
        const wg3 = g.createRadialGradient(wx3, wy3, 0, wx3, wy3, 60)
        wg3.addColorStop(0, dark ? 'rgba(255, 214, 200, 0.24)' : 'rgba(214, 122, 140, 0.16)')
        wg3.addColorStop(1, 'rgba(255, 214, 200, 0)')
        g.fillStyle = wg3
        g.beginPath()
        g.arc(wx3, wy3, 60, 0, Math.PI * 2)
        g.fill()
      } else if (themeId === 'fathersday') {
        // 书桌平面 + 台灯暖光 + 远城灯点
        drawRidge(g, w, h, h * 0.90, h * 0.045, 1.4, 0.6, dark ? `rgba(16, 26, 44, ${0.42 * a})` : `rgba(126, 148, 178, ${0.20 * a})`, null)
        g.fillStyle = dark ? 'rgba(12, 20, 34, 0.66)' : 'rgba(108, 126, 152, 0.26)'
        g.fillRect(0, h * 0.94, w, h * 0.06)
        const lx3 = w * 0.13
        const ly3 = h * 0.94
        const lg3 = g.createRadialGradient(lx3, ly3 - 14, 0, lx3, ly3 - 14, 54)
        lg3.addColorStop(0, dark ? 'rgba(255, 226, 168, 0.34)' : 'rgba(214, 168, 92, 0.20)')
        lg3.addColorStop(1, 'rgba(255, 226, 168, 0)')
        g.fillStyle = lg3
        g.beginPath()
        g.arc(lx3, ly3 - 14, 54, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = dark ? 'rgba(190, 208, 232, 0.44)' : 'rgba(76, 96, 124, 0.38)'
        g.lineWidth = 1.4
        g.beginPath()
        g.moveTo(lx3, ly3)
        g.lineTo(lx3, ly3 - 20)
        g.stroke()
        g.fillStyle = dark ? 'rgba(255, 226, 168, 0.62)' : 'rgba(214, 168, 92, 0.46)'
        g.beginPath()
        g.moveTo(lx3 - 11, ly3 - 26)
        g.lineTo(lx3 + 11, ly3 - 26)
        g.lineTo(lx3 + 7, ly3 - 18)
        g.lineTo(lx3 - 7, ly3 - 18)
        g.closePath()
        g.fill()
        g.fillStyle = dark ? 'rgba(255, 232, 168, 0.42)' : 'rgba(196, 148, 40, 0.32)'
        for (let i = 0; i < 18; i++) {
          g.fillRect(w * (0.62 + ((i * 23) % 34) / 100), h * (0.885 + ((i * 7) % 4) / 100), 1.6, 2.4)
        }
      } else if (themeId === 'graduation') {
        // 校园主楼 + 钟楼尖顶 + 台阶 + 飘起的气球
        drawRidge(g, w, h, h * 0.88, h * 0.04, 1.5, 0.8, dark ? `rgba(14, 30, 48, ${0.40 * a})` : `rgba(140, 172, 198, ${0.20 * a})`, null)
        const bx4 = w * 0.20
        const by5 = h * 0.985
        const bw2 = Math.min(120, w * 0.10)
        const bh2 = bw2 * 0.34
        g.fillStyle = dark ? 'rgba(12, 26, 44, 0.60)' : 'rgba(112, 140, 168, 0.28)'
        g.fillRect(bx4 - bw2 / 2, by5 - bh2, bw2, bh2)
        g.fillRect(bx4 - bw2 * 0.10, by5 - bh2 * 2.1, bw2 * 0.20, bh2 * 1.1)
        g.beginPath()
        g.moveTo(bx4 - bw2 * 0.13, by5 - bh2 * 2.1)
        g.lineTo(bx4, by5 - bh2 * 2.7)
        g.lineTo(bx4 + bw2 * 0.13, by5 - bh2 * 2.1)
        g.closePath()
        g.fill()
        g.strokeStyle = dark ? 'rgba(255, 226, 150, 0.70)' : 'rgba(176, 132, 32, 0.60)'
        g.lineWidth = 1.1
        g.beginPath()
        g.arc(bx4, by5 - bh2 * 1.72, bw2 * 0.062, 0, Math.PI * 2)
        g.stroke()
        g.fillStyle = dark ? 'rgba(255, 226, 150, 0.50)' : 'rgba(196, 148, 40, 0.40)'
        for (let i = 0; i < 5; i++) {
          g.fillRect(bx4 - bw2 * 0.36 + i * bw2 * 0.16, by5 - bh2 * 0.72, bw2 * 0.07, bh2 * 0.28)
        }
        for (const [gx, gy, gr] of [[0.78, 0.80, 6], [0.84, 0.74, 4.6], [0.90, 0.84, 5.2]]) {
          g.fillStyle = dark ? 'rgba(126, 200, 250, 0.50)' : 'rgba(2, 132, 199, 0.34)'
          g.beginPath()
          g.ellipse(w * gx, h * gy, gr, gr * 1.2, 0, 0, Math.PI * 2)
          g.fill()
          g.strokeStyle = dark ? 'rgba(226, 240, 255, 0.32)' : 'rgba(80, 110, 140, 0.26)'
          g.lineWidth = 0.8
          g.beginPath()
          g.moveTo(w * gx, h * gy + gr * 1.2)
          g.quadraticCurveTo(w * gx + 4, h * (gy + 0.06), w * gx, h * (gy + 0.10))
          g.stroke()
        }
      } else if (themeId === 'dayofdead') {
        // 祭坛台阶 + 一排骨烛 + 万寿菊花环 + 纸雕彩旗
        const by6 = h * 0.985
        g.fillStyle = dark ? 'rgba(30, 18, 42, 0.66)' : 'rgba(150, 118, 158, 0.24)'
        for (let i = 0; i < 3; i++) {
          const sw2 = w * (0.26 - i * 0.06)
          const sh2 = h * 0.034
          g.fillRect(w * 0.5 - sw2 / 2, by6 - sh2 * (i + 1) - i * 2, sw2, sh2)
        }
        for (const [cx5, ch5] of [[0.40, 12], [0.44, 16], [0.50, 20], [0.56, 16], [0.60, 12]]) {
          const cxp = w * cx5
          const cyp = by6 - h * 0.102
          g.fillStyle = dark ? 'rgba(226, 206, 246, 0.55)' : 'rgba(140, 118, 168, 0.42)'
          g.fillRect(cxp - 1.6, cyp - ch5, 3.2, ch5)
          const fg3 = g.createRadialGradient(cxp, cyp - ch5 - 2, 0, cxp, cyp - ch5 - 2, 10)
          fg3.addColorStop(0, 'rgba(255, 224, 150, 0.60)')
          fg3.addColorStop(1, 'rgba(255, 200, 120, 0)')
          g.fillStyle = fg3
          g.beginPath()
          g.arc(cxp, cyp - ch5 - 2, 10, 0, Math.PI * 2)
          g.fill()
        }
        for (let i = 0; i <= 18; i++) {
          const tt = i / 18
          const px3 = w * (0.32 + tt * 0.36)
          const py3 = by6 - h * 0.135 - Math.sin(tt * Math.PI) * h * 0.055
          g.fillStyle = dark ? 'rgba(250, 178, 74, 0.55)' : 'rgba(196, 112, 26, 0.40)'
          g.beginPath()
          g.arc(px3, py3, 2.6, 0, Math.PI * 2)
          g.fill()
        }
        // 祭坛中央发光糖骷髅剪影 + 两侧对称纸雕彩旗
        const skx = w * 0.5, sky = by6 - h * 0.125
        g.fillStyle = dark ? 'rgba(255, 244, 224, 0.72)' : 'rgba(120, 74, 150, 0.46)'
        g.beginPath(); g.arc(skx, sky, 7, 0, Math.PI * 2); g.fill()
        g.fillRect(skx - 4.2, sky + 4, 8.4, 4.2)
        g.fillStyle = dark ? 'rgba(30, 18, 42, 0.88)' : 'rgba(255, 248, 240, 0.92)'
        g.beginPath(); g.arc(skx - 2.6, sky - 0.5, 1.5, 0, Math.PI * 2); g.arc(skx + 2.6, sky - 0.5, 1.5, 0, Math.PI * 2); g.fill()
        g.strokeStyle = dark ? 'rgba(216, 196, 246, 0.34)' : 'rgba(120, 96, 150, 0.28)'
        g.lineWidth = 0.9
        for (const baseStart of [0.06, 0.70]) {
          for (let i = 0; i < 8; i++) {
            const fx2 = w * (baseStart + i * 0.03)
            g.beginPath()
            g.moveTo(fx2, h * 0.90)
            g.lineTo(fx2 + 9, h * 0.90)
            g.lineTo(fx2 + 9, h * 0.905)
            g.lineTo(fx2 + 4.5, h * 0.917)
            g.lineTo(fx2, h * 0.905)
            g.closePath()
            g.stroke()
          }
        }
      } else if (themeId === 'lanternfest') {
        // 灯会：拱桥剪影 + 一串暖色花灯 + 水面倒影
        g.fillStyle = dark ? 'rgba(48, 22, 14, 0.62)' : 'rgba(140, 96, 66, 0.26)'
        g.beginPath()
        g.moveTo(w * 0.06, h)
        g.quadraticCurveTo(w * 0.2, h * 0.86, w * 0.34, h)
        g.closePath()
        g.fill()
        const lampX = [0.42, 0.5, 0.58, 0.66, 0.74, 0.82]
        g.strokeStyle = dark ? 'rgba(226, 176, 110, 0.34)' : 'rgba(150, 104, 62, 0.3)'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(w * 0.38, h * 0.9)
        g.quadraticCurveTo(w * 0.62, h * 0.84, w * 0.86, h * 0.9)
        g.stroke()
        for (let i = 0; i < lampX.length; i++) {
          const lx = w * lampX[i]
          const ly = h * (0.895 - Math.sin((lampX[i] - 0.38) * 4.2) * 0.02)
          g.fillStyle = dark ? 'rgba(255, 206, 122, 0.72)' : 'rgba(214, 132, 32, 0.5)'
          g.beginPath()
          g.ellipse(lx, ly, 4.6, 6, 0, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = dark ? 0.3 : 0.2
          g.fillStyle = 'rgba(255, 214, 140, 1)'
          g.beginPath()
          g.arc(lx, ly, 13, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
          g.fillStyle = dark ? 'rgba(255, 196, 120, 0.16)' : 'rgba(226, 150, 60, 0.12)'
          g.beginPath()
          g.ellipse(lx, h * 0.975, 5.4, 2.2, 0, 0, Math.PI * 2)
          g.fill()
        }
        // 拱桥：桥洞剪影 + 桥面石阶
        g.fillStyle = dark ? 'rgba(44, 20, 12, 0.66)' : 'rgba(132, 90, 60, 0.28)'
        g.beginPath()
        g.moveTo(w * 0.02, h)
        g.quadraticCurveTo(w * 0.17, h * 0.8, w * 0.32, h)
        g.lineTo(w * 0.28, h)
        g.quadraticCurveTo(w * 0.17, h * 0.87, w * 0.07, h)
        g.closePath()
        g.fill()
        g.strokeStyle = dark ? 'rgba(226, 176, 110, 0.18)' : 'rgba(150, 104, 62, 0.16)'
        g.lineWidth = 0.9
        for (let i = 0; i < 5; i++) {
          const tt = 0.18 + i * 0.16
          const sx2 = w * (0.03 + tt * 0.26)
          const sy2 = h * (0.995 - Math.sin(tt * Math.PI) * 0.19)
          g.beginPath()
          g.moveTo(sx2, sy2)
          g.lineTo(sx2 + w * 0.022, sy2 - h * 0.012)
          g.stroke()
        }
        // 水面横向反光条
        g.strokeStyle = dark ? 'rgba(255, 206, 130, 0.16)' : 'rgba(214, 132, 32, 0.12)'
        g.lineWidth = 1
        for (let i = 0; i < 7; i++) {
          const yy = h * (0.906 + i * 0.013)
          const x0 = w * (0.3 + ((i * 17) % 40) / 100)
          g.beginPath()
          g.moveTo(x0, yy)
          g.lineTo(x0 + w * (0.1 + (i % 3) * 0.05), yy)
          g.stroke()
        }
        // 右岸柳枝挂灯
        g.strokeStyle = dark ? 'rgba(226, 176, 110, 0.26)' : 'rgba(150, 104, 62, 0.22)'
        g.lineWidth = 1.1
        g.beginPath()
        g.moveTo(w * 0.998, h * 0.9)
        g.quadraticCurveTo(w * 0.94, h * 0.868, w * 0.898, h * 0.9)
        g.stroke()
        for (let i = 0; i < 3; i++) {
          const lx2 = w * (0.902 + i * 0.03)
          const ly2 = h * 0.9 + i * h * 0.002
          g.fillStyle = dark ? 'rgba(255, 206, 122, 0.8)' : 'rgba(214, 132, 32, 0.58)'
          g.beginPath()
          g.ellipse(lx2, ly2 + 5, 3.4, 4.4, 0, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = dark ? 0.22 : 0.13
          g.fillStyle = 'rgba(255, 214, 140, 1)'
          g.beginPath()
          g.arc(lx2, ly2 + 5, 10, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
        }
        // 天上升起的孔明灯（越远越小）
        for (const [sx3, sy3, sr3, sa3] of [[0.2, 0.62, 4.6, 0.5], [0.28, 0.5, 3.6, 0.4], [0.36, 0.4, 2.8, 0.3], [0.88, 0.66, 3.2, 0.36]]) {
          g.globalAlpha = dark ? sa3 : sa3 * 0.7
          g.fillStyle = 'rgba(255, 214, 150, 1)'
          g.beginPath()
          g.ellipse(w * sx3, h * sy3, sr3 * 0.72, sr3, 0, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = dark ? sa3 * 0.36 : sa3 * 0.22
          g.beginPath()
          g.arc(w * sx3, h * sy3, sr3 * 3, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
        }
      } else if (themeId === 'qingming') {
        // 清明：三层远山薄雾 + 田埂 + 岸边垂柳 + 雨中茅屋 + 池塘 + 天上纸鸢与归燕
        drawRidge(g, w, h, h * 0.74, h * 0.105, 1.15, 3.6, dark ? `rgba(28, 62, 54, ${0.2 * a})` : `rgba(176, 212, 196, ${0.13 * a})`, null)
        drawRidge(g, w, h, h * 0.84, h * 0.08, 1.6, 0.9, dark ? `rgba(20, 44, 38, ${0.36 * a})` : `rgba(150, 200, 178, ${0.20 * a})`, null)
        drawRidge(g, w, h, h * 0.92, h * 0.05, 2.2, 2.4, dark ? `rgba(14, 34, 30, ${0.46 * a})` : `rgba(120, 176, 152, ${0.24 * a})`, null)
        const willowRgb = dark ? 'rgba(140, 210, 176, 0.44)' : 'rgba(24, 116, 84, 0.34)'
        g.strokeStyle = willowRgb
        g.lineWidth = 1.4
        g.lineCap = 'round'
        // 垂柳：树干 + 一片冠影 + 从冠缘垂下的柳条（柳条挂叶）
        const trunkX = w * 0.115
        const crownY = h * 0.838
        const crownRX = w * 0.072
        const crownRY = h * 0.036
        g.beginPath()
        g.moveTo(trunkX, h * 0.99)
        g.quadraticCurveTo(trunkX + 4, h * 0.92, trunkX - 2, crownY + crownRY * 0.6)
        g.stroke()
        // 冠影：五团低透明椭圆叠成树冠，叠出中间的浓度、边缘自然散开
        const crownBlobs = [[0, 0, 1, 1], [-0.55, 0.22, 0.78, 0.85], [0.55, 0.26, 0.74, 0.82], [-0.34, -0.3, 0.68, 0.72], [0.36, -0.26, 0.64, 0.7]]
        for (const [ox, oy, rx, ry] of crownBlobs) {
          g.fillStyle = dark ? 'rgba(140, 210, 176, 0.085)' : 'rgba(24, 116, 84, 0.07)'
          g.beginPath()
          g.ellipse(trunkX + crownRX * ox, crownY + crownRY * oy, crownRX * rx, crownRY * ry, 0, 0, Math.PI * 2)
          g.fill()
        }
        // 冠内碎叶：几笔短线，避免树冠只是一团雾
        g.strokeStyle = dark ? 'rgba(150, 216, 182, 0.26)' : 'rgba(24, 116, 84, 0.2)'
        g.lineWidth = 1
        for (let i = 0; i < 10; i++) {
          const fx7 = trunkX + ((i % 5) - 2) * crownRX * 0.32 + (i % 2) * 6
          const fy7 = crownY + (((i * 7) % 3) - 1) * crownRY * 0.55
          g.beginPath()
          g.moveTo(fx7 - 4, fy7 + 2)
          g.quadraticCurveTo(fx7, fy7 - 3, fx7 + 4, fy7 + 1)
          g.stroke()
        }
        // 柳条
        const leafFill = dark ? 'rgba(140, 210, 176, 0.32)' : 'rgba(24, 116, 84, 0.26)'
        for (let i = 0; i < 13; i++) {
          const sx = trunkX + (i - 6) * (crownRX * 0.15)
          const edge = Math.abs(i - 6) / 6
          const sy = crownY + crownRY * (0.15 + edge * 0.7)
          const len = h * (0.062 + ((i * 17) % 6) * 0.011)
          const swing = (i % 2 === 0 ? 1 : -1) * (3 + (i % 3))
          g.beginPath()
          g.moveTo(sx, sy)
          g.quadraticCurveTo(sx + swing, sy + len * 0.5, sx - swing * 0.6, sy + len)
          g.stroke()
          g.fillStyle = leafFill
          for (let k = 1; k <= 3; k++) {
            const tt2 = k / 3.6
            const pxx = sx + swing * (tt2 * 1.4 - tt2 * tt2 * 1.6)
            const pyy = sy + len * tt2
            g.beginPath()
            g.ellipse(pxx, pyy, 1.1, 2.2, 0.5, 0, Math.PI * 2)
            g.fill()
          }
        }
        // 天上纸鸢
        drawKite(g, w * 0.76, h * 0.2, 7.5, 0.2, dark ? '190, 240, 220' : '32, 138, 124', dark ? 0.42 : 0.3)
        g.strokeStyle = dark ? 'rgba(190, 232, 220, 0.22)' : 'rgba(70, 110, 100, 0.18)'
        g.lineWidth = 0.7
        g.beginPath()
        g.moveTo(w * 0.76, h * 0.235)
        g.quadraticCurveTo(w * 0.6, h * 0.42, w * 0.46, h * 0.62)
        g.stroke()
        // 雨中茅屋两间（杏花村里的人家）
        for (const [hx6, hw6, hh6, ha6] of [[0.70, 0.062, 0.05, 0.62], [0.785, 0.044, 0.038, 0.5]]) {
          const bx6 = w * hx6
          const by6 = h * 0.958
          const bwd = w * hw6
          const bht = h * hh6
          g.fillStyle = dark ? `rgba(54, 86, 74, ${0.5 * a + 0.36 * ha6})` : `rgba(112, 148, 132, ${0.3 * a + 0.2 * ha6})`
          g.fillRect(bx6 - bwd / 2, by6 - bht, bwd, bht)
          g.beginPath()
          g.moveTo(bx6 - bwd * 0.68, by6 - bht)
          g.lineTo(bx6, by6 - bht * 1.62)
          g.lineTo(bx6 + bwd * 0.68, by6 - bht)
          g.closePath()
          g.fill()
          // 檐口一道亮线，把屋顶从底色里拉出来
          g.strokeStyle = dark ? 'rgba(196, 222, 206, 0.28)' : 'rgba(255, 255, 255, 0.42)'
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(bx6 - bwd * 0.66, by6 - bht + 0.5)
          g.lineTo(bx6, by6 - bht * 1.6)
          g.lineTo(bx6 + bwd * 0.66, by6 - bht + 0.5)
          g.stroke()
          g.fillStyle = dark ? 'rgba(255, 226, 170, 0.26)' : 'rgba(255, 248, 214, 0.42)'
          g.fillRect(bx6 - bwd * 0.16, by6 - bht * 0.74, bwd * 0.32, bht * 0.3)
        }
        // 池塘与涟漪
        const pond = g.createLinearGradient(0, h * 0.93, 0, h)
        pond.addColorStop(0, dark ? 'rgba(60, 120, 112, 0.2)' : 'rgba(126, 182, 162, 0.16)')
        pond.addColorStop(1, 'rgba(60, 120, 112, 0)')
        g.fillStyle = pond
        g.beginPath()
        g.ellipse(w * 0.27, h * 0.966, w * 0.105, h * 0.032, 0, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = dark ? 'rgba(180, 232, 216, 0.22)' : 'rgba(80, 140, 126, 0.18)'
        g.lineWidth = 0.8
        for (const [qx, qr] of [[0.225, 0.05], [0.225, 0.032], [0.315, 0.036]]) {
          g.beginPath()
          g.ellipse(w * qx, h * 0.963, w * qr, h * 0.011, 0, 0, Math.PI * 2)
          g.stroke()
        }
        // 田埂斜线
        g.strokeStyle = dark ? 'rgba(120, 170, 146, 0.18)' : 'rgba(110, 150, 130, 0.16)'
        for (let i = 0; i < 3; i++) {
          g.beginPath()
          g.moveTo(w * (0.38 + i * 0.1), h * 0.992)
          g.lineTo(w * (0.46 + i * 0.1), h * 0.948)
          g.stroke()
        }
        // 归燕三只
        const swRgb = dark ? '196, 240, 224' : '26, 96, 82'
        drawSwallow(g, w * 0.6, h * 0.16, 5, 0.1, swRgb, dark ? 0.34 : 0.24)
        drawSwallow(g, w * 0.655, h * 0.22, 4, 0.2, swRgb, dark ? 0.3 : 0.2)
        drawSwallow(g, w * 0.545, h * 0.25, 3.4, 0.05, swRgb, dark ? 0.26 : 0.17)
      } else if (themeId === 'dragonboat') {
        // 端午：江面波光 + 龙舟剪影 + 招魂旗
        const river = g.createLinearGradient(0, h * 0.86, 0, h)
        river.addColorStop(0, dark ? 'rgba(34, 211, 238, 0.10)' : 'rgba(14, 116, 144, 0.08)')
        river.addColorStop(1, 'rgba(14, 116, 144, 0)')
        g.fillStyle = river
        g.fillRect(0, h * 0.86, w, h * 0.14)
        // 远处的石桥与第二条龙舟（雾里更小更淡）
        g.strokeStyle = dark ? 'rgba(140, 210, 230, 0.2)' : 'rgba(60, 140, 166, 0.16)'
        g.lineWidth = 1.6
        g.beginPath()
        g.moveTo(w * 0.02, h * 0.9)
        g.quadraticCurveTo(w * 0.14, h * 0.855, w * 0.26, h * 0.9)
        g.stroke()
        for (let i = 0; i < 4; i++) {
          const bx8 = w * (0.05 + i * 0.05)
          g.beginPath()
          g.moveTo(bx8, h * 0.9)
          g.lineTo(bx8, h * 0.915)
          g.stroke()
        }
        g.fillStyle = dark ? 'rgba(226, 96, 72, 0.34)' : 'rgba(178, 62, 40, 0.22)'
        g.beginPath()
        g.ellipse(w * 0.72, h * 0.905, w * 0.036, h * 0.008, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = dark ? 'rgba(226, 96, 72, 0.4)' : 'rgba(178, 62, 40, 0.26)'
        g.beginPath()
        g.moveTo(w * 0.684, h * 0.905)
        g.lineTo(w * 0.664, h * 0.892)
        g.lineTo(w * 0.69, h * 0.897)
        g.closePath()
        g.fill()
        // 远处旗杆上的两面招魂旗
        for (const [fx4, fh4] of [[0.34, 0.05], [0.4, 0.042]]) {
          g.strokeStyle = dark ? 'rgba(226, 196, 150, 0.26)' : 'rgba(140, 100, 70, 0.22)'
          g.beginPath()
          g.moveTo(w * fx4, h * 0.9)
          g.lineTo(w * fx4, h * (0.9 - fh4))
          g.stroke()
          g.fillStyle = dark ? 'rgba(232, 92, 76, 0.4)' : 'rgba(186, 58, 44, 0.28)'
          g.beginPath()
          g.moveTo(w * fx4, h * (0.9 - fh4))
          g.lineTo(w * (fx4 + 0.026), h * (0.907 - fh4))
          g.lineTo(w * fx4, h * (0.913 - fh4))
          g.closePath()
          g.fill()
        }
        g.strokeStyle = dark ? 'rgba(150, 226, 246, 0.20)' : 'rgba(60, 140, 166, 0.18)'
        g.lineWidth = 1
        for (let i = 0; i < 5; i++) {
          g.beginPath()
          g.moveTo(0, h * (0.9 + i * 0.022))
          g.quadraticCurveTo(w * 0.3, h * (0.895 + i * 0.022), w * 0.6, h * (0.9 + i * 0.022))
          g.quadraticCurveTo(w * 0.85, h * (0.905 + i * 0.022), w, h * (0.9 + i * 0.022))
          g.stroke()
        }
        // 龙舟：梭形船身 + 龙头（颈/下颌/角/须/眼） + 六个划手 + 鼓 + 船尾旗 + 入水桨
        const bx5 = w * 0.6
        const by7 = h * 0.94
        const bw3 = Math.min(132, w * 0.115)
        const boatRgb = dark ? 'rgba(232, 104, 76, 0.8)' : 'rgba(178, 62, 40, 0.56)'
        g.fillStyle = boatRgb
        g.beginPath()
        g.moveTo(bx5 - bw3 * 0.5, by7 - bw3 * 0.1)
        g.quadraticCurveTo(bx5, by7 + bw3 * 0.3, bx5 + bw3 * 0.5, by7 - bw3 * 0.1)
        g.quadraticCurveTo(bx5, by7 - bw3 * 0.02, bx5 - bw3 * 0.5, by7 - bw3 * 0.1)
        g.closePath()
        g.fill()
        // 船舷亮线
        g.strokeStyle = dark ? 'rgba(255, 200, 170, 0.34)' : 'rgba(255, 226, 210, 0.4)'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(bx5 - bw3 * 0.46, by7 - bw3 * 0.08)
        g.quadraticCurveTo(bx5, by7 + bw3 * 0.02, bx5 + bw3 * 0.46, by7 - bw3 * 0.08)
        g.stroke()
        // 龙头：侧面剪影
        g.fillStyle = boatRgb
        g.beginPath()
        g.moveTo(bx5 - bw3 * 0.48, by7 - bw3 * 0.06)
        g.quadraticCurveTo(bx5 - bw3 * 0.6, by7 - bw3 * 0.24, bx5 - bw3 * 0.64, by7 - bw3 * 0.34)
        g.lineTo(bx5 - bw3 * 0.78, by7 - bw3 * 0.33)
        g.lineTo(bx5 - bw3 * 0.8, by7 - bw3 * 0.26)
        g.lineTo(bx5 - bw3 * 0.66, by7 - bw3 * 0.22)
        g.quadraticCurveTo(bx5 - bw3 * 0.58, by7 - bw3 * 0.16, bx5 - bw3 * 0.52, by7 - bw3 * 0.02)
        g.closePath()
        g.fill()
        // 龙角
        g.beginPath()
        g.moveTo(bx5 - bw3 * 0.66, by7 - bw3 * 0.33)
        g.lineTo(bx5 - bw3 * 0.56, by7 - bw3 * 0.5)
        g.lineTo(bx5 - bw3 * 0.54, by7 - bw3 * 0.31)
        g.closePath()
        g.fill()
        // 龙须
        g.strokeStyle = boatRgb
        g.lineWidth = 1.2
        g.beginPath()
        g.moveTo(bx5 - bw3 * 0.8, by7 - bw3 * 0.27)
        g.quadraticCurveTo(bx5 - bw3 * 0.92, by7 - bw3 * 0.18, bx5 - bw3 * 0.86, by7 - bw3 * 0.08)
        g.stroke()
        // 龙眼
        g.fillStyle = dark ? 'rgba(255, 236, 168, 0.95)' : 'rgba(250, 224, 150, 0.85)'
        g.beginPath()
        g.arc(bx5 - bw3 * 0.7, by7 - bw3 * 0.28, bw3 * 0.018, 0, Math.PI * 2)
        g.fill()
        // 划手：六个小半身坐在舷内
        const crewRgb = dark ? 'rgba(255, 214, 150, 0.55)' : 'rgba(150, 96, 60, 0.42)'
        for (let i = 0; i < 6; i++) {
          const rx6 = bx5 - bw3 * 0.26 + i * bw3 * 0.088
          g.fillStyle = crewRgb
          g.beginPath()
          g.arc(rx6, by7 - bw3 * 0.14, bw3 * 0.021, 0, Math.PI * 2)
          g.fill()
          g.beginPath()
          g.moveTo(rx6 - bw3 * 0.02, by7 - bw3 * 0.11)
          g.lineTo(rx6 + bw3 * 0.02, by7 - bw3 * 0.11)
          g.lineTo(rx6 + bw3 * 0.016, by7 - bw3 * 0.03)
          g.lineTo(rx6 - bw3 * 0.016, by7 - bw3 * 0.03)
          g.closePath()
          g.fill()
        }
        // 鼓
        g.fillStyle = dark ? 'rgba(255, 214, 140, 0.7)' : 'rgba(196, 148, 40, 0.5)'
        g.beginPath()
        g.ellipse(bx5 + bw3 * 0.05, by7 - bw3 * 0.18, bw3 * 0.05, bw3 * 0.04, 0, 0, Math.PI * 2)
        g.fill()
        // 船尾旗
        g.strokeStyle = dark ? 'rgba(226, 196, 150, 0.5)' : 'rgba(140, 100, 70, 0.4)'
        g.lineWidth = 1.2
        g.beginPath()
        g.moveTo(bx5 + bw3 * 0.5, by7 - bw3 * 0.1)
        g.lineTo(bx5 + bw3 * 0.5, by7 - bw3 * 0.48)
        g.stroke()
        g.fillStyle = dark ? 'rgba(253, 224, 120, 0.62)' : 'rgba(206, 158, 40, 0.48)'
        g.beginPath()
        g.moveTo(bx5 + bw3 * 0.5, by7 - bw3 * 0.48)
        g.lineTo(bx5 + bw3 * 0.64, by7 - bw3 * 0.41)
        g.lineTo(bx5 + bw3 * 0.5, by7 - bw3 * 0.34)
        g.closePath()
        g.fill()
        // 桨：从舷边斜插入水
        g.strokeStyle = dark ? 'rgba(240, 214, 176, 0.48)' : 'rgba(140, 100, 70, 0.4)'
        g.lineWidth = 1.3
        for (let i = 0; i < 6; i++) {
          const px2 = bx5 - bw3 * 0.3 + i * bw3 * 0.095
          g.beginPath()
          g.moveTo(px2, by7 - bw3 * 0.04)
          g.lineTo(px2 - bw3 * 0.07, by7 + bw3 * 0.16)
          g.stroke()
        }
        // 鼓点扩散的弧线
        g.strokeStyle = dark ? 'rgba(255, 226, 168, 0.26)' : 'rgba(196, 148, 40, 0.2)'
        for (let i = 0; i < 3; i++) {
          g.beginPath()
          g.arc(bx5 + bw3 * 0.05, by7 - bw3 * 0.18, bw3 * (0.08 + i * 0.055), Math.PI * 1.15, Math.PI * 1.85)
          g.stroke()
        }
        // 船尾翻起的浪花
        g.lineWidth = 1
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          g.moveTo(bx5 + bw3 * 0.44, by7 + bw3 * 0.02)
          g.quadraticCurveTo(bx5 + bw3 * (0.6 + i * 0.06), by7 - bw3 * (0.02 + i * 0.02), bx5 + bw3 * (0.74 + i * 0.07), by7 + bw3 * 0.06)
          g.stroke()
        }
        // 岸上的人影与彩旗
        const crowdRgb = dark ? 'rgba(24, 44, 56, 0.6)' : 'rgba(108, 138, 150, 0.34)'
        g.fillStyle = crowdRgb
        for (let i = 0; i < 8; i++) {
          const cx7 = w * (0.06 + i * 0.021)
          const cyy = h * 0.962 - (i % 3) * h * 0.004
          g.beginPath()
          g.arc(cx7, cyy - h * 0.014, w * 0.0026, 0, Math.PI * 2)
          g.fill()
          g.fillRect(cx7 - w * 0.0024, cyy - h * 0.011, w * 0.0048, h * 0.014)
        }
        // 彩旗
        for (let i = 0; i < 5; i++) {
          const fx5 = w * (0.05 + i * 0.045)
          const tops = ['226, 92, 104', '253, 210, 120', '110, 220, 160', '120, 200, 240', '196, 168, 250']
          g.strokeStyle = dark ? 'rgba(226, 196, 150, 0.3)' : 'rgba(140, 100, 70, 0.24)'
          g.beginPath()
          g.moveTo(fx5, h * 0.968)
          g.lineTo(fx5, h * 0.93)
          g.stroke()
          g.fillStyle = `rgba(${tops[i]}, ${dark ? 0.4 : 0.3})`
          g.beginPath()
          g.moveTo(fx5, h * 0.932)
          g.lineTo(fx5 + w * 0.016, h * 0.94)
          g.lineTo(fx5, h * 0.948)
          g.closePath()
          g.fill()
        }
      } else if (themeId === 'ghostfest') {
        // 中元：暗色河面 + 顺流漂远的河灯 + 岸边芦苇
        const river2 = g.createLinearGradient(0, h * 0.88, 0, h)
        river2.addColorStop(0, dark ? 'rgba(60, 74, 150, 0.16)' : 'rgba(90, 104, 180, 0.10)')
        river2.addColorStop(1, 'rgba(30, 36, 80, 0)')
        g.fillStyle = river2
        g.fillRect(0, h * 0.88, w, h * 0.12)
        // 河灯分两排、大小错落，像一群漂远的灯而不是一排路灯
        for (let i = 0; i < 8; i++) {
          const lx2 = w * (0.16 + i * 0.096)
          const ly2 = h * (0.95 - (i % 3) * 0.019 + ((i * 37) % 5 - 2) * 0.0035)
          const sc2 = 0.78 + (i % 4) * 0.12
          const tilt2 = ((i * 53) % 7 - 3) * 0.022
          // 灯芯光
          g.globalAlpha = dark ? 0.3 : 0.18
          g.fillStyle = 'rgba(255, 226, 168, 1)'
          g.beginPath()
          g.arc(lx2, ly2 - 1, 9 * sc2, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
          // 灯身：真正的小河灯造型，而不是一个发光方块
          drawRiverLantern(g, lx2, ly2, 3.2 * sc2, tilt2, '255, 226, 168', dark ? 0.72 : 0.54)
          // 水面散开的一圈暖光
          g.fillStyle = dark ? 'rgba(255, 226, 168, 0.16)' : 'rgba(196, 156, 52, 0.13)'
          g.beginPath()
          g.ellipse(lx2, ly2 + 2.2 * sc2, 7.4 * sc2, 1.6 * sc2, 0, 0, Math.PI * 2)
          g.fill()
        }
        // 岸边芦苇只留在两侧，避免和灯串叠成一排“路灯杆”
        g.strokeStyle = dark ? 'rgba(150, 170, 236, 0.26)' : 'rgba(90, 100, 160, 0.22)'
        g.lineWidth = 1
        for (let i = 0; i < 7; i++) {
          const rx2 = w * (0.012 + i * 0.013)
          g.beginPath()
          g.moveTo(rx2, h * 0.94)
          g.quadraticCurveTo(rx2 - 2, h * 0.9, rx2 + 2, h * 0.86)
          g.stroke()
        }
        // 一轮朦胧的月：光晕为渐变，避免出现硬边圆盘
        const mx9 = w * 0.84
        const my9 = h * 0.16
        const mr9 = Math.min(34, h * 0.06)
        const mglow = g.createRadialGradient(mx9, my9, 0, mx9, my9, mr9 * 2.6)
        mglow.addColorStop(0, dark ? 'rgba(226, 232, 255, 0.3)' : 'rgba(226, 232, 255, 0.2)')
        mglow.addColorStop(0.34, dark ? 'rgba(210, 220, 255, 0.12)' : 'rgba(210, 220, 255, 0.09)')
        mglow.addColorStop(1, 'rgba(210, 220, 255, 0)')
        g.fillStyle = mglow
        g.beginPath()
        g.arc(mx9, my9, mr9 * 2.6, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = dark ? 'rgba(246, 249, 255, 0.82)' : 'rgba(250, 252, 255, 0.88)'
        g.beginPath()
        g.arc(mx9, my9, mr9 * 0.5, 0, Math.PI * 2)
        g.fill()
        // 两处淡淡的月海，避免圆盘读成“洞”
        g.fillStyle = dark ? 'rgba(176, 190, 236, 0.3)' : 'rgba(198, 210, 240, 0.34)'
        g.beginPath()
        g.arc(mx9 - mr9 * 0.14, my9 - mr9 * 0.1, mr9 * 0.14, 0, Math.PI * 2)
        g.fill()
        g.beginPath()
        g.arc(mx9 + mr9 * 0.12, my9 + mr9 * 0.14, mr9 * 0.1, 0, Math.PI * 2)
        g.fill()
        // 对岸灯火
        for (let i = 0; i < 11; i++) {
          const dx9 = w * (0.04 + i * 0.088)
          const dy9 = h * (0.9 + ((i * 7) % 3) * 0.006)
          g.globalAlpha = dark ? 0.24 : 0.16
          g.fillStyle = 'rgba(255, 214, 150, 1)'
          g.beginPath()
          g.arc(dx9, dy9, 5.2, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = dark ? 0.62 : 0.44
          g.beginPath()
          g.arc(dx9, dy9, 1.5, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
        }
        // 河灯的水面倒影：只用几段逐段变宽变淡的短横光，不做长竖条
        for (let i = 0; i < 8; i++) {
          const lx3 = w * (0.16 + i * 0.096)
          const ly3 = h * (0.956 - (i % 3) * 0.017)
          for (let k = 0; k < 4; k++) {
            const t3 = k / 4
            g.globalAlpha = (dark ? 0.24 : 0.16) * (1 - t3 * 0.75)
            g.fillStyle = 'rgba(255, 226, 168, 1)'
            g.beginPath()
            g.ellipse(lx3, ly3 + h * (0.006 + t3 * 0.013), 2.2 + t3 * 3.6, 0.9, 0, 0, Math.PI * 2)
            g.fill()
          }
          g.globalAlpha = 1
        }
        // 水面波纹
        g.strokeStyle = dark ? 'rgba(150, 170, 236, 0.16)' : 'rgba(90, 100, 160, 0.13)'
        g.lineWidth = 0.9
        for (let i = 0; i < 6; i++) {
          const yy2 = h * (0.952 + i * 0.008)
          const x1 = w * (((i * 23) % 60) / 100)
          g.beginPath()
          g.moveTo(x1, yy2)
          g.lineTo(x1 + w * 0.16, yy2)
          g.stroke()
        }
        // 岸边成簇的芦苇与柳影
        drawReedTuft(g, w * 0.985, h * 0.975, Math.min(54, h * 0.095), dark ? '150, 170, 236' : '90, 100, 160', dark ? 0.5 : 0.4, 3)
        drawReedTuft(g, w * 0.945, h * 0.975, Math.min(38, h * 0.07), dark ? '150, 170, 236' : '90, 100, 160', dark ? 0.4 : 0.32, 1)
        // 两盏升起的孔明灯
        for (const [sx4, sy4, sr4, sa4] of [[0.2, 0.44, 4.4, 0.36], [0.27, 0.32, 3.2, 0.26]]) {
          g.globalAlpha = dark ? sa4 : sa4 * 0.7
          g.fillStyle = 'rgba(255, 214, 150, 1)'
          g.beginPath()
          g.ellipse(w * sx4, h * sy4, sr4 * 0.7, sr4, 0, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = dark ? sa4 * 0.34 : sa4 * 0.2
          g.beginPath()
          g.arc(w * sx4, h * sy4, sr4 * 2.8, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
        }
      } else if (themeId === 'chongyang') {
        // 重阳：三重远山 + 云海 + 山顶小亭 + 登山石阶 + 雁阵 + 山脚菊丛
        drawRidge(g, w, h, h * 0.71, h * 0.125, 1.05, 2.7, dark ? `rgba(62, 52, 26, ${0.3 * a})` : `rgba(224, 208, 172, ${0.16 * a})`, null)
        // 云海：两层柔和横向光带
        for (const [cy8, ch8, ca8] of [[0.78, 0.03, 0.6], [0.855, 0.02, 0.42]]) {
          const band = g.createLinearGradient(0, h * cy8, 0, h * (cy8 + ch8))
          band.addColorStop(0, dark ? 'rgba(255, 240, 200, 0)' : 'rgba(255, 252, 240, 0)')
          band.addColorStop(0.5, dark ? `rgba(255, 240, 200, ${0.16 * ca8})` : `rgba(255, 255, 250, ${0.34 * ca8})`)
          band.addColorStop(1, dark ? 'rgba(255, 240, 200, 0)' : 'rgba(255, 252, 240, 0)')
          g.fillStyle = band
          g.fillRect(0, h * cy8, w, h * ch8)
        }
        drawRidge(g, w, h, h * 0.8, h * 0.10, 1.3, 0.4, dark ? `rgba(52, 42, 18, ${0.46 * a})` : `rgba(206, 186, 146, ${0.24 * a})`, dark ? `rgba(255, 236, 180, ${0.14 * a})` : `rgba(255, 250, 232, ${0.3 * a})`)
        drawRidge(g, w, h, h * 0.89, h * 0.07, 1.9, 2.0, dark ? `rgba(30, 24, 10, ${0.62 * a})` : `rgba(178, 158, 118, ${0.28 * a})`, null)
        g.fillStyle = dark ? 'rgba(44, 34, 16, 0.6)' : 'rgba(188, 168, 128, 0.30)'
        g.strokeStyle = dark ? 'rgba(255, 232, 176, 0.2)' : 'rgba(255, 250, 232, 0.34)'
        g.lineWidth = 0.9
        for (let i = 0; i < 5; i++) {
          const stx = w * (0.152 + i * 0.014)
          const sty = h * (0.948 - i * 0.021)
          g.fillRect(stx, sty, w * 0.052, h * 0.021)
          g.beginPath()
          g.moveTo(stx, sty)
          g.lineTo(stx + w * 0.052, sty)
          g.stroke()
        }
        const chrRgb2 = dark ? 'rgba(255, 228, 140, 0.55)' : 'rgba(168, 122, 18, 0.42)'
        for (let i = 0; i < 9; i++) {
          const fx3 = w * (0.06 + i * 0.05)
          const fy3 = h * (0.965 + (i % 3) * 0.008)
          g.fillStyle = chrRgb2
          for (let k = 0; k < 6; k++) {
            const ang2 = (k / 6) * Math.PI * 2
            g.beginPath()
            g.ellipse(fx3 + Math.cos(ang2) * 2.6, fy3 + Math.sin(ang2) * 2.6, 2.2, 1.2, ang2, 0, Math.PI * 2)
            g.fill()
          }
          g.fillStyle = dark ? 'rgba(255, 246, 200, 0.7)' : 'rgba(206, 168, 60, 0.6)'
          g.beginPath()
          g.arc(fx3, fy3, 1.4, 0, Math.PI * 2)
          g.fill()
        }
        // 山脊上的小亭
        drawPavilion(g, w * 0.47, h * 0.792, Math.min(26, w * 0.026), dark ? '72, 56, 26' : '168, 146, 106', dark ? 0.72 : 0.5)
        // 登山的人影：两人一前一后
        const climberRgb = dark ? 'rgba(24, 18, 8, 0.72)' : 'rgba(140, 120, 84, 0.5)'
        for (const [cx8, cy9, cs8] of [[0.212, 0.9, 1.15], [0.232, 0.884, 1.0]]) {
          const bx8 = w * cx8
          const by8 = h * cy9
          g.fillStyle = climberRgb
          g.beginPath()
          g.arc(bx8, by8 - 8 * cs8, 2.2 * cs8, 0, Math.PI * 2)
          g.fill()
          g.fillRect(bx8 - 1.7 * cs8, by8 - 5.6 * cs8, 3.4 * cs8, 7 * cs8)
          g.strokeStyle = climberRgb
          g.lineWidth = 1.1
          g.beginPath()
          g.moveTo(bx8, by8 + 1.4)
          g.lineTo(bx8 - 2.6 * cs8, by8 + 5.6)
          g.moveTo(bx8, by8 + 1.4)
          g.lineTo(bx8 + 2.6 * cs8, by8 + 5.6)
          // 登山杖
          g.moveTo(bx8 + 3.4 * cs8, by8 - 2)
          g.lineTo(bx8 + 4.8 * cs8, by8 + 6)
          g.stroke()
        }
        // 雁阵：五只排成斜一
        const gooseRgb2 = dark ? '228, 200, 132' : '150, 116, 44'
        for (let i = 0; i < 5; i++) {
          const col = i % 2 === 0 ? 3.6 : 3.0
          drawGoose(g, w * (0.6 + (i % 3) * 0.028), h * (0.17 + Math.floor(i / 3) * 0.045), col, -0.04, gooseRgb2, dark ? 0.4 : 0.28)
        }
        // 山脚的红枫丛
        for (const [mx8, my8, mr8] of [[0.9, 0.945, 5.2], [0.94, 0.958, 4.0], [0.86, 0.958, 3.2]]) {
          g.fillStyle = dark ? 'rgba(220, 110, 70, 0.4)' : 'rgba(186, 88, 52, 0.28)'
          for (let k = 0; k < 5; k++) {
            const ang3 = (k / 5) * Math.PI * 2
            g.beginPath()
            g.ellipse(w * mx8 + Math.cos(ang3) * mr8, h * my8 + Math.sin(ang3) * mr8, mr8 * 0.9, mr8 * 0.55, ang3, 0, Math.PI * 2)
            g.fill()
          }
        }
      } else if (themeId === 'dongzhi') {
        // 冬至：雪岭 + 雪夜村舍 + 炊烟 + 篱笆 + 窗灯 + 梅枝
        drawRidge(g, w, h, h * 0.79, h * 0.078, 0.95, 1.1, dark ? `rgba(30, 38, 70, ${0.5 * a})` : `rgba(186, 196, 226, ${0.2 * a})`, dark ? `rgba(190, 206, 255, ${0.1 * a})` : `rgba(255, 255, 255, ${0.26 * a})`)
        drawRidge(g, w, h, h * 0.86, h * 0.05, 1.5, 1.4, dark ? `rgba(16, 22, 44, ${0.46 * a})` : `rgba(160, 172, 210, ${0.22 * a})`, null)
        const hx2 = w * 0.18
        const hy2 = h * 0.97
        const hw2 = Math.min(78, w * 0.066)
        const hh2 = hw2 * 0.5
        g.fillStyle = dark ? 'rgba(58, 66, 112, 0.85)' : 'rgba(96, 106, 146, 0.36)'
        g.fillRect(hx2 - hw2 / 2, hy2 - hh2, hw2, hh2)
        g.beginPath()
        g.moveTo(hx2 - hw2 * 0.62, hy2 - hh2)
        g.lineTo(hx2, hy2 - hh2 - hh2 * 0.56)
        g.lineTo(hx2 + hw2 * 0.62, hy2 - hh2)
        g.closePath()
        g.fill()
        // 雪顶
        g.strokeStyle = dark ? 'rgba(226, 234, 255, 0.55)' : 'rgba(255, 255, 255, 0.7)'
        g.lineWidth = 2.2
        g.beginPath()
        g.moveTo(hx2 - hw2 * 0.6, hy2 - hh2 + 1)
        g.lineTo(hx2, hy2 - hh2 - hh2 * 0.56)
        g.lineTo(hx2 + hw2 * 0.6, hy2 - hh2 + 1)
        g.stroke()
        // 暖窗
        const wg4 = g.createRadialGradient(hx2, hy2 - hh2 * 0.5, 0, hx2, hy2 - hh2 * 0.5, 26)
        wg4.addColorStop(0, 'rgba(255, 226, 176, 0.62)')
        wg4.addColorStop(1, 'rgba(255, 226, 176, 0)')
        g.fillStyle = wg4
        g.beginPath()
        g.arc(hx2, hy2 - hh2 * 0.5, 26, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = 'rgba(255, 232, 168, 0.86)'
        g.fillRect(hx2 - 6, hy2 - hh2 * 0.72, 12, 11)
        // 梅枝
        g.strokeStyle = dark ? 'rgba(150, 160, 210, 0.42)' : 'rgba(80, 90, 140, 0.34)'
        g.lineWidth = 1.3
        g.beginPath()
        g.moveTo(w * 0.86, h * 0.98)
        g.quadraticCurveTo(w * 0.9, h * 0.9, w * 0.97, h * 0.86)
        g.stroke()
        for (let i = 0; i < 6; i++) {
          const t2 = i / 6
          g.fillStyle = dark ? 'rgba(255, 190, 210, 0.6)' : 'rgba(206, 96, 132, 0.5)'
          g.beginPath()
          g.arc(w * (0.87 + t2 * 0.1), h * (0.97 - t2 * 0.11), 2.2, 0, Math.PI * 2)
          g.fill()
        }
        // 远处的第二间屋 + 烟囱炊烟
        const hx3 = w * 0.34
        const hy3 = h * 0.972
        const hw3 = Math.min(52, w * 0.044)
        const hh3 = hw3 * 0.46
        g.fillStyle = dark ? 'rgba(48, 56, 98, 0.8)' : 'rgba(96, 106, 146, 0.3)'
        g.fillRect(hx3 - hw3 / 2, hy3 - hh3, hw3, hh3)
        g.beginPath()
        g.moveTo(hx3 - hw3 * 0.62, hy3 - hh3)
        g.lineTo(hx3, hy3 - hh3 - hh3 * 0.54)
        g.lineTo(hx3 + hw3 * 0.62, hy3 - hh3)
        g.closePath()
        g.fill()
        g.strokeStyle = dark ? 'rgba(226, 234, 255, 0.4)' : 'rgba(255, 255, 255, 0.6)'
        g.lineWidth = 1.6
        g.beginPath()
        g.moveTo(hx3 - hw3 * 0.6, hy3 - hh3 + 1)
        g.lineTo(hx3, hy3 - hh3 - hh3 * 0.54)
        g.lineTo(hx3 + hw3 * 0.6, hy3 - hh3 + 1)
        g.stroke()
        g.fillStyle = dark ? 'rgba(255, 232, 168, 0.6)' : 'rgba(255, 240, 196, 0.7)'
        g.fillRect(hx3 - hw3 * 0.12, hy3 - hh3 * 0.66, hw3 * 0.24, hh3 * 0.34)
        // 炊烟：两缕向上渐隐的曲线，越往上越淡
        g.lineWidth = 1.2
        g.lineCap = 'round'
        for (let k = 0; k < 2; k++) {
          const sx9 = hx3 + hw3 * (0.24 + k * 0.12)
          const y0 = hy3 - hh3 * 1.48
          const y1 = hy3 - hh3 * 3.0
          const sm = g.createLinearGradient(0, y0, 0, y1)
          sm.addColorStop(0, dark ? 'rgba(206, 216, 250, 0.26)' : 'rgba(168, 178, 214, 0.24)')
          sm.addColorStop(0.55, dark ? 'rgba(206, 216, 250, 0.11)' : 'rgba(168, 178, 214, 0.1)')
          sm.addColorStop(1, 'rgba(206, 216, 250, 0)')
          g.strokeStyle = sm
          g.beginPath()
          g.moveTo(sx9, y0)
          g.bezierCurveTo(sx9 + 7, y0 - (y0 - y1) * 0.35, sx9 - 7, y0 - (y0 - y1) * 0.7, sx9 + 2, y1)
          g.stroke()
        }
        // 门口的红灯笼
        const dlx = hx3 + hw3 * 0.36
        const dly = hy3 - hh3 * 0.92
        g.globalAlpha = dark ? 0.24 : 0.16
        g.fillStyle = 'rgba(255, 150, 120, 1)'
        g.beginPath()
        g.arc(dlx, dly, 9, 0, Math.PI * 2)
        g.fill()
        g.globalAlpha = 1
        g.fillStyle = dark ? 'rgba(239, 92, 78, 0.78)' : 'rgba(200, 62, 52, 0.6)'
        g.beginPath()
        g.ellipse(dlx, dly, 2.4, 3.0, 0, 0, Math.PI * 2)
        g.fill()
        // 篱笆
        g.strokeStyle = dark ? 'rgba(120, 132, 176, 0.34)' : 'rgba(120, 128, 164, 0.26)'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(w * 0.42, h * 0.958)
        g.lineTo(w * 0.66, h * 0.958)
        g.moveTo(w * 0.42, h * 0.968)
        g.lineTo(w * 0.66, h * 0.968)
        g.stroke()
        for (let i = 0; i < 9; i++) {
          const fx6 = w * (0.425 + i * 0.028)
          g.beginPath()
          g.moveTo(fx6, h * 0.952)
          g.lineTo(fx6, h * 0.974)
          g.stroke()
        }
        // 雪地脚印：一串斜向的小凹点
        g.fillStyle = dark ? 'rgba(190, 202, 250, 0.3)' : 'rgba(120, 130, 168, 0.24)'
        for (let i = 0; i < 10; i++) {
          const px9 = w * (0.6 + i * 0.021)
          const py9 = h * (0.985 - i * 0.0032)
          g.beginPath()
          g.ellipse(px9, py9, 1.5, 0.8, 0.3, 0, Math.PI * 2)
          g.fill()
        }
        // 长夜寒星
        for (const [sx10, sy10, sr10, sa10] of [[0.08, 0.12, 1.5, 0.36], [0.14, 0.2, 1.1, 0.3], [0.72, 0.1, 1.3, 0.32], [0.62, 0.22, 0.9, 0.24], [0.3, 0.16, 1.0, 0.22]]) {
          g.globalAlpha = dark ? sa10 : sa10 * 0.6
          g.fillStyle = 'rgba(224, 234, 255, 1)'
          g.beginPath()
          g.arc(w * sx10, h * sy10, sr10, 0, Math.PI * 2)
          g.fill()
          g.globalAlpha = 1
        }
      } else if (themeId === 'tokyonight') {
        // Tokyo Night：极简低饱和午夜城市剪影 + 稀疏柔和霓虹窗灯
        const buildings = [
          [0.04, 0.055, 0.11], [0.10, 0.048, 0.16], [0.16, 0.062, 0.09],
          [0.74, 0.052, 0.14], [0.80, 0.068, 0.19], [0.88, 0.050, 0.12], [0.94, 0.045, 0.08],
        ]
        g.fillStyle = dark ? `rgba(26, 30, 48, ${0.58 * a})` : `rgba(116, 130, 166, ${0.18 * a})`
        for (const [bx, bw, bh] of buildings) {
          g.fillRect(w * bx, h * (1 - bh), w * bw, h * bh)
        }
        const winCols = ['rgba(122,162,247,0.45)', 'rgba(187,154,247,0.38)', 'rgba(125,207,255,0.42)', 'rgba(158,206,106,0.35)']
        for (let i = 0; i < buildings.length; i++) {
          const [bx, bw, bh] = buildings[i]
          g.fillStyle = winCols[i % winCols.length]
          for (let r = 0; r < 3; r++) {
            const wy = h * (1 - bh + 0.025 + r * 0.026)
            if (wy < h - 8) g.fillRect(w * (bx + bw * 0.28), wy, Math.max(3, w * bw * 0.16), 2.5)
          }
        }
      } else if (themeId === 'catppuccin') {
        // Catppuccin：两层柔雾山脊 + 微光摩卡星云
        drawRidge(g, w, h, h * 0.84, h * 0.055, 1.1, 0.8, dark ? `rgba(49, 50, 68, ${0.42 * a})` : `rgba(180, 174, 210, ${0.16 * a})`, dark ? `rgba(203, 166, 247, ${0.09 * a})` : null)
        drawRidge(g, w, h, h * 0.90, h * 0.04, 1.7, 2.1, dark ? `rgba(30, 30, 46, ${0.46 * a})` : `rgba(166, 173, 200, ${0.18 * a})`, null)
      } else if (themeId === 'oled') {
        // OLED 极黑：极细底部流光地平线，其余保持纯粹深黑
        const lineG = g.createLinearGradient(0, h - 2, w, h - 2)
        lineG.addColorStop(0, 'rgba(56, 189, 248, 0)')
        lineG.addColorStop(0.5, dark ? `rgba(56, 189, 248, ${0.28 * a})` : `rgba(2, 132, 199, ${0.18 * a})`)
        lineG.addColorStop(1, 'rgba(56, 189, 248, 0)')
        g.fillStyle = lineG
        g.fillRect(0, h - 2, w, 2)
      } else if (themeId === 'inkwash') {
        // 墨韵水墨：三层淡墨远山 + 留白云带 + 远岸孤舟
        drawRidge(g, w, h, h * 0.74, h * 0.095, 0.85, 0.4, dark ? `rgba(72, 82, 96, ${0.26 * a})` : `rgba(120, 132, 148, ${0.15 * a})`, null)
        drawRidge(g, w, h, h * 0.82, h * 0.072, 1.35, 1.7, dark ? `rgba(48, 56, 68, ${0.38 * a})` : `rgba(88, 98, 114, ${0.20 * a})`, null)
        drawRidge(g, w, h, h * 0.89, h * 0.046, 1.9, 2.8, dark ? `rgba(28, 34, 42, ${0.48 * a})` : `rgba(58, 66, 78, ${0.24 * a})`, null)
        // 水面孤舟剪影
        const bx = w * 0.76, by = h * 0.94
        g.fillStyle = dark ? `rgba(180, 192, 206, ${0.32 * a})` : `rgba(45, 55, 72, ${0.36 * a})`
        g.beginPath()
        g.moveTo(bx - 16, by)
        g.quadraticCurveTo(bx, by + 5, bx + 18, by - 1)
        g.lineTo(bx + 12, by + 3)
        g.lineTo(bx - 11, by + 3)
        g.closePath()
        g.fill()
      } else if (themeId === 'rem') {
        // 雷姆女仆：左侧罗兹瓦尔宅邸哥特拱窗月光 + 右侧九头身大长腿白丝女仆全身立绘
        // 1. 左侧哥特式尖拱高窗与斜射月光
        const wx = w * 0.11, wy = h * 0.14, ww = Math.min(130, w * 0.14), wh = Math.min(h * 0.62, 380)
        const beam = g.createLinearGradient(wx, wy, wx + ww * 2.4, wy + wh * 1.15)
        beam.addColorStop(0, dark ? `rgba(125, 211, 252, ${0.11 * a})` : `rgba(14, 165, 233, ${0.08 * a})`)
        beam.addColorStop(1, 'rgba(125, 211, 252, 0)')
        g.fillStyle = beam
        g.beginPath()
        g.moveTo(wx, wy + wh * 0.18)
        g.lineTo(wx + ww, wy + wh * 0.18)
        g.lineTo(wx + ww * 2.7, h)
        g.lineTo(wx + ww * 0.55, h)
        g.closePath()
        g.fill()
        g.strokeStyle = dark ? `rgba(125, 211, 252, ${0.18 * a})` : `rgba(2, 132, 199, ${0.14 * a})`
        g.lineWidth = 1.4
        g.beginPath()
        g.moveTo(wx, wy + wh)
        g.lineTo(wx, wy + wh * 0.28)
        g.quadraticCurveTo(wx, wy + wh * 0.06, wx + ww * 0.5, wy)
        g.quadraticCurveTo(wx + ww, wy + wh * 0.06, wx + ww, wy + wh * 0.28)
        g.lineTo(wx + ww, wy + wh)
        g.stroke()
        g.beginPath()
        g.moveTo(wx + ww * 0.5, wy)
        g.lineTo(wx + ww * 0.5, wy + wh)
        g.moveTo(wx, wy + wh * 0.42)
        g.lineTo(wx + ww, wy + wh * 0.42)
        g.moveTo(wx, wy + wh * 0.68)
        g.lineTo(wx + ww, wy + wh * 0.68)
        g.stroke()
        // 拱窗顶部玫瑰花窗圆环
        g.beginPath()
        g.arc(wx + ww * 0.5, wy + wh * 0.2, ww * 0.19, 0, Math.PI * 2)
        g.stroke()

        // 2. 右侧全身立绘：雷姆（水蓝短发 + 黑白蕾丝女仆装 + 绝对领域 + 白色过膝长筒袜大长腿）
        const H = Math.min(h * 0.84, w * 0.54)
        const u = H / 460
        const cx = w * 0.84
        const by = h * 0.992
        const figA = dark ? 0.62 * a : 0.48 * a

        // 人物背后冰蓝月光光环与地影
        const halo = g.createRadialGradient(cx, by - H * 0.56, H * 0.04, cx, by - H * 0.52, H * 0.56)
        halo.addColorStop(0, dark ? `rgba(125, 211, 252, ${0.22 * a})` : `rgba(56, 189, 248, ${0.14 * a})`)
        halo.addColorStop(0.55, dark ? `rgba(244, 114, 182, ${0.07 * a})` : `rgba(244, 114, 182, ${0.05 * a})`)
        halo.addColorStop(1, 'rgba(86, 184, 255, 0)')
        g.fillStyle = halo
        g.fillRect(cx - H * 0.6, by - H * 1.08, H * 1.2, H * 1.12)

        g.save()
        g.translate(cx, by)
        g.scale(u, u)
        g.globalAlpha = clamp01(figA)

        // 脚底柔影
        g.fillStyle = dark ? 'rgba(6, 14, 30, 0.55)' : 'rgba(15, 45, 85, 0.18)'
        g.beginPath()
        g.ellipse(4, -1, 56, 7.5, 0, 0, Math.PI * 2)
        g.fill()

        // 背后飘逸的大白蝴蝶结双飘带（位于裙摆后层）
        const ribbonGrad = g.createLinearGradient(-46, -260, 58, -150)
        ribbonGrad.addColorStop(0, '#f4f9ff')
        ribbonGrad.addColorStop(1, '#bae6fd')
        g.fillStyle = ribbonGrad
        g.beginPath()
        g.moveTo(-18, -266)
        g.bezierCurveTo(-56, -250, -68, -212, -52, -162)
        g.lineTo(-34, -172)
        g.bezierCurveTo(-44, -208, -36, -238, -10, -254)
        g.closePath()
        g.fill()
        g.beginPath()
        g.moveTo(18, -264)
        g.bezierCurveTo(60, -242, 74, -198, 58, -148)
        g.lineTo(40, -158)
        g.bezierCurveTo(50, -196, 40, -230, 12, -250)
        g.closePath()
        g.fill()

        // ── 大长腿绘制（腰线 -278 至脚底 0，腿部修长占全身 ~58%）──
        const traceLeftLeg = () => {
          g.beginPath()
          g.moveTo(-28, -216)
          g.bezierCurveTo(-31, -182, -26, -146, -22, -114) // 左大腿外侧优雅弧线
          g.bezierCurveTo(-24, -84, -22, -46, -17, -14)   // 修长小腿外侧至脚踝
          g.lineTo(-9, -14)
          g.bezierCurveTo(-9, -46, -8, -82, -10, -114)    // 纤细小腿内侧
          g.bezierCurveTo(-5, -148, -3, -184, -3, -216)   // 大腿内侧
          g.closePath()
        }
        const traceRightLeg = () => {
          g.beginPath()
          g.moveTo(2, -216)
          g.bezierCurveTo(3, -182, 4, -146, 3, -116)      // 右大腿内侧微交叉
          g.bezierCurveTo(5, -84, 10, -48, 16, -16)       // 优雅斜伸小腿内侧
          g.lineTo(24, -16)
          g.bezierCurveTo(24, -48, 22, -84, 17, -118)     // 小腿肚弧度
          g.bezierCurveTo(22, -150, 26, -184, 24, -216)   // 右大腿外侧弧线
          g.closePath()
        }

        // 肌肤底色（绝对领域）
        const skinGrad = g.createLinearGradient(-32, -216, 28, -150)
        skinGrad.addColorStop(0, '#f7d8ce')
        skinGrad.addColorStop(0.45, '#ffece5')
        skinGrad.addColorStop(1, '#f0c7bc')
        g.fillStyle = skinGrad
        traceLeftLeg()
        g.fill()
        traceRightLeg()
        g.fill()

        // 裙摆下缘投射到大腿上的柔和阴影
        g.fillStyle = 'rgba(130, 92, 118, 0.22)'
        g.fillRect(-30, -218, 56, 13)

        // 白色过膝长筒袜（裁剪在腿部轮廓内，从 y = -168 延伸至脚踝）
        const drawStocking = (traceFn, hlX) => {
          g.save()
          traceFn()
          g.clip()
          const sockGrad = g.createLinearGradient(hlX - 14, -170, hlX + 14, -16)
          sockGrad.addColorStop(0, '#c8e3f9')
          sockGrad.addColorStop(0.38, '#f8fcff')
          sockGrad.addColorStop(0.62, '#ffffff')
          sockGrad.addColorStop(1, '#b8dbf7')
          g.fillStyle = sockGrad
          g.fillRect(-40, -168, 84, 160)
          // 丝袜纵向柔光高光带
          g.strokeStyle = 'rgba(255, 255, 255, 0.65)'
          g.lineWidth = 3.2
          g.beginPath()
          g.moveTo(hlX, -164)
          g.quadraticCurveTo(hlX + 1.5, -96, hlX + 1, -20)
          g.stroke()
          // 膝盖微妙立体阴影
          g.fillStyle = 'rgba(125, 175, 224, 0.18)'
          g.beginPath()
          g.ellipse(hlX, -114, 7, 4, 0, 0, Math.PI * 2)
          g.fill()
          g.restore()
        }
        drawStocking(traceLeftLeg, -16)
        drawStocking(traceRightLeg, 13)

        // 过膝袜顶部精致白蕾丝花边 + 粉色小蝴蝶结
        const drawSockTop = (x1, x2, y, bowSide) => {
          g.strokeStyle = '#ffffff'
          g.lineWidth = 2.4
          g.beginPath()
          const steps = 5
          for (let s = 0; s < steps; s++) {
            const sx = x1 + ((x2 - x1) * s) / steps
            const ex = x1 + ((x2 - x1) * (s + 1)) / steps
            g.moveTo(sx, y)
            g.quadraticCurveTo((sx + ex) * 0.5, y - 3.6, ex, y)
          }
          g.stroke()
          // 细水蓝滚边
          g.strokeStyle = '#56b8ff'
          g.lineWidth = 1.1
          g.beginPath()
          g.moveTo(x1, y + 1.4)
          g.lineTo(x2, y + 1.4)
          g.stroke()
          // 外侧樱粉迷你蝴蝶结
          const bx = bowSide < 0 ? x1 + 1.5 : x2 - 1.5
          g.fillStyle = '#f472b6'
          g.beginPath()
          g.ellipse(bx - 2.6, y + 1, 2.8, 1.5, -0.3, 0, Math.PI * 2)
          g.ellipse(bx + 2.6, y + 1, 2.8, 1.5, 0.3, 0, Math.PI * 2)
          g.fill()
        }
        drawSockTop(-28.5, -3.5, -168, -1)
        drawSockTop(3.5, 24.5, -168, 1)

        // 黑色女仆玛丽珍鞋 + 白色踝带
        g.fillStyle = '#141c2f'
        // 左鞋（平踏）
        g.beginPath()
        g.moveTo(-18, -15)
        g.lineTo(-9, -15)
        g.quadraticCurveTo(-7, -6, -9, -1)
        g.lineTo(-26, -1)
        g.quadraticCurveTo(-29, -5, -23, -10)
        g.closePath()
        g.fill()
        // 右鞋（轻踮优雅脚背）
        g.beginPath()
        g.moveTo(15, -16)
        g.lineTo(24, -16)
        g.quadraticCurveTo(30, -8, 33, -2)
        g.quadraticCurveTo(28, 0, 17, -2)
        g.quadraticCurveTo(14, -8, 15, -16)
        g.closePath()
        g.fill()
        // 鞋子高光与白色脚背系带
        g.strokeStyle = '#e8f4ff'
        g.lineWidth = 1.6
        g.beginPath()
        g.moveTo(-19, -11)
        g.lineTo(-9, -11)
        g.moveTo(15.5, -12)
        g.lineTo(25.5, -10.5)
        g.stroke()

        // ── 右手轻垂 + 银色流星锤链条彩蛋 ──
        g.strokeStyle = 'rgba(203, 224, 246, 0.72)'
        g.lineWidth = 1.3
        for (let k = 0; k < 10; k++) {
          g.beginPath()
          g.ellipse(38 + k * 2.2, -252 + k * 14.5, 2.2, 3.6, 0.25, 0, Math.PI * 2)
          g.stroke()
        }
        // 链尾精致小流星锤
        const mbx = 61, mby = -104
        const ballG = g.createRadialGradient(mbx - 3, mby - 3, 1, mbx, mby, 11)
        ballG.addColorStop(0, '#f1f7ff')
        ballG.addColorStop(0.55, '#94a3b8')
        ballG.addColorStop(1, '#334155')
        g.fillStyle = ballG
        g.beginPath()
        g.arc(mbx, mby, 9.5, 0, Math.PI * 2)
        g.fill()
        for (let s = 0; s < 8; s++) {
          const ang = s * (Math.PI / 4)
          g.beginPath()
          g.moveTo(mbx + Math.cos(ang - 0.22) * 8.5, mby + Math.sin(ang - 0.22) * 8.5)
          g.lineTo(mbx + Math.cos(ang) * 14.5, mby + Math.sin(ang) * 14.5)
          g.lineTo(mbx + Math.cos(ang + 0.22) * 8.5, mby + Math.sin(ang + 0.22) * 8.5)
          g.closePath()
          g.fill()
        }

        // ── 蓬松黑白蕾丝女仆短裙（y = -278 至 -206）──
        // 底层洁白多层荷叶波浪裙衬
        g.fillStyle = '#f2f9ff'
        g.beginPath()
        g.moveTo(-61, -210)
        for (let i = 0; i < 12; i++) {
          const sx = -61 + (122 * i) / 12
          const ex = -61 + (122 * (i + 1)) / 12
          g.quadraticCurveTo((sx + ex) * 0.5, -198, ex, -210)
        }
        g.lineTo(48, -230)
        g.lineTo(-48, -230)
        g.closePath()
        g.fill()

        // 黑色百褶女仆裙主身
        const skirtGrad = g.createLinearGradient(-56, -278, 56, -208)
        skirtGrad.addColorStop(0, '#111a2e')
        skirtGrad.addColorStop(0.5, '#1e2c4a')
        skirtGrad.addColorStop(1, '#0d1424')
        g.fillStyle = skirtGrad
        g.beginPath()
        g.moveTo(-17, -278)
        g.bezierCurveTo(-36, -264, -54, -238, -60, -210)
        g.quadraticCurveTo(0, -200, 60, -210)
        g.bezierCurveTo(54, -238, 36, -264, 17, -278)
        g.closePath()
        g.fill()
        // 百褶高光线
        g.strokeStyle = 'rgba(125, 211, 252, 0.22)'
        g.lineWidth = 1.2
        for (const px of [-36, -18, 0, 18, 36]) {
          g.beginPath()
          g.moveTo(px * 0.36, -274)
          g.quadraticCurveTo(px * 0.85, -242, px, -208)
          g.stroke()
        }

        // 正面洁白荷叶边围裙
        const apronGrad = g.createLinearGradient(-32, -276, 32, -214)
        apronGrad.addColorStop(0, '#e6f3ff')
        apronGrad.addColorStop(0.5, '#ffffff')
        apronGrad.addColorStop(1, '#d4ebff')
        g.fillStyle = apronGrad
        g.beginPath()
        g.moveTo(-16, -276)
        g.bezierCurveTo(-28, -256, -34, -232, -32, -214)
        g.quadraticCurveTo(0, -205, 32, -214)
        g.bezierCurveTo(34, -232, 28, -256, 16, -276)
        g.closePath()
        g.fill()
        // 围裙白色波浪蕾丝底边
        g.strokeStyle = '#ffffff'
        g.lineWidth = 2.0
        g.beginPath()
        for (let i = 0; i < 8; i++) {
          const sx = -32 + (64 * i) / 8
          const ex = -32 + (64 * (i + 1)) / 8
          g.moveTo(sx, -214)
          g.quadraticCurveTo((sx + ex) * 0.5, -207, ex, -214)
        }
        g.stroke()

        // ── 收腰黑色女仆上衣 + 双臂 + 灯笼短袖 ──
        // 双臂肌肤
        g.strokeStyle = '#fce5dc'
        g.lineWidth = 8.5
        g.lineCap = 'round'
        // 左臂优雅轻提裙侧
        g.beginPath()
        g.moveTo(-24, -334)
        g.quadraticCurveTo(-40, -304, -33, -270)
        g.stroke()
        // 右臂自然垂落牵链
        g.beginPath()
        g.moveTo(24, -334)
        g.quadraticCurveTo(40, -298, 37, -256)
        g.stroke()
        // 白色蓬松袖口护腕
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.ellipse(-34, -278, 6.2, 3.2, 0.25, 0, Math.PI * 2)
        g.ellipse(37, -264, 6.2, 3.2, -0.2, 0, Math.PI * 2)
        g.fill()

        // 黑色收腰胸衣
        g.fillStyle = skirtGrad
        g.beginPath()
        g.moveTo(-21, -344)
        g.bezierCurveTo(-24, -322, -20, -298, -16, -276)
        g.lineTo(16, -276)
        g.bezierCurveTo(20, -298, 24, -322, 21, -344)
        g.quadraticCurveTo(0, -352, -21, -344)
        g.closePath()
        g.fill()

        // 白色洁净胸襟 + 蕾丝领口
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.moveTo(-14, -344)
        g.lineTo(-10, -276)
        g.lineTo(10, -276)
        g.lineTo(14, -344)
        g.quadraticCurveTo(0, -334, -14, -344)
        g.closePath()
        g.fill()

        // 两侧白色蓬松灯笼短袖
        g.fillStyle = '#f4faff'
        g.beginPath()
        g.ellipse(-25, -335, 11, 13, 0.3, 0, Math.PI * 2)
        g.ellipse(25, -335, 11, 13, -0.3, 0, Math.PI * 2)
        g.fill()
        // 白色束腰带
        g.fillStyle = '#ffffff'
        g.fillRect(-17, -281, 34, 6)
        // 胸口标志性樱粉色蝴蝶结
        g.fillStyle = '#f472b6'
        g.beginPath()
        g.ellipse(-5.5, -336, 6, 3.5, -0.25, 0, Math.PI * 2)
        g.ellipse(5.5, -336, 6, 3.5, 0.25, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#fb7185'
        g.beginPath()
        g.arc(0, -336, 2.3, 0, Math.PI * 2)
        g.fill()

        // ── 脖颈、黑蕾丝颈带与头部 ──
        g.fillStyle = '#fbe4db'
        g.fillRect(-5.5, -365, 11, 22)
        // 黑色蕾丝颈带 choker
        g.fillStyle = '#141c2f'
        g.fillRect(-6.5, -355, 13, 4.2)

        // 后层水蓝短发（波波头内扣轮廓）
        const hairBack = g.createLinearGradient(0, -446, 0, -352)
        hairBack.addColorStop(0, '#7dd3fc')
        hairBack.addColorStop(0.55, '#38bdf8')
        hairBack.addColorStop(1, '#0284c7')
        g.fillStyle = hairBack
        g.beginPath()
        g.moveTo(-29, -412)
        g.bezierCurveTo(-36, -384, -33, -362, -20, -354)
        g.lineTo(22, -354)
        g.bezierCurveTo(35, -364, 37, -386, 30, -414)
        g.bezierCurveTo(26, -442, -26, -442, -29, -412)
        g.closePath()
        g.fill()

        // 精致瓜子脸
        g.fillStyle = '#fff0ea'
        g.beginPath()
        g.moveTo(-20, -408)
        g.bezierCurveTo(-21, -384, -15, -368, 0, -364)
        g.bezierCurveTo(15, -368, 21, -384, 20, -408)
        g.bezierCurveTo(18, -428, -18, -428, -20, -408)
        g.closePath()
        g.fill()

        // 左眼（雷姆标志性水蓝大眼睛，右眼由斜刘海遮住）
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.ellipse(-8.5, -391, 5.2, 5.8, 0, 0, Math.PI * 2)
        g.fill()
        const eyeGrad = g.createLinearGradient(-8.5, -396, -8.5, -386)
        eyeGrad.addColorStop(0, '#0369a1')
        eyeGrad.addColorStop(0.55, '#38bdf8')
        eyeGrad.addColorStop(1, '#bae6fd')
        g.fillStyle = eyeGrad
        g.beginPath()
        g.ellipse(-8.5, -390.5, 4.1, 4.8, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#0c2747'
        g.beginPath()
        g.ellipse(-8.5, -391, 1.8, 2.2, 0, 0, Math.PI * 2)
        g.fill()
        // 眼部双星高光
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.arc(-10.1, -393.2, 1.5, 0, Math.PI * 2)
        g.arc(-6.8, -388.4, 0.85, 0, Math.PI * 2)
        g.fill()
        // 纤长上睫毛
        g.strokeStyle = '#0f294a'
        g.lineWidth = 1.9
        g.beginPath()
        g.moveTo(-14.2, -393.5)
        g.quadraticCurveTo(-8.5, -398.2, -3.2, -393.5)
        g.stroke()
        // 淡淡樱粉腮红与温柔浅笑
        g.fillStyle = 'rgba(244, 114, 182, 0.26)'
        g.beginPath()
        g.ellipse(-12, -382, 4.2, 2.0, 0, 0, Math.PI * 2)
        g.ellipse(10, -382, 3.8, 1.8, 0, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = 'rgba(196, 108, 118, 0.78)'
        g.lineWidth = 1.2
        g.beginPath()
        g.arc(0, -375.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI)
        g.stroke()

        // 前层水蓝短发 + 经典右侧斜刘海遮住右眼
        const hairFront = g.createLinearGradient(-26, -446, 26, -356)
        hairFront.addColorStop(0, '#bae6fd')
        hairFront.addColorStop(0.42, '#56b8ff')
        hairFront.addColorStop(1, '#0ea5e9')
        g.fillStyle = hairFront
        // 左侧耳边垂发
        g.beginPath()
        g.moveTo(-25, -424)
        g.bezierCurveTo(-34, -400, -31, -372, -19, -356)
        g.quadraticCurveTo(-22, -378, -17, -406)
        g.closePath()
        g.fill()
        // 标志性斜刘海：从左额斜扫向右眼与右颊
        g.beginPath()
        g.moveTo(-23, -428)
        g.bezierCurveTo(-6, -446, 24, -442, 31, -412)
        g.bezierCurveTo(34, -386, 30, -366, 20, -355)
        g.bezierCurveTo(21, -372, 16, -386, 4, -378)   // 斜刘海盖住右眼
        g.bezierCurveTo(0, -390, -2, -400, -9, -404)
        g.quadraticCurveTo(-16, -408, -23, -400)
        g.closePath()
        g.fill()
        // 水蓝发丝天使环高光弧
        g.strokeStyle = 'rgba(255, 255, 255, 0.58)'
        g.lineWidth = 2.4
        g.lineCap = 'round'
        g.beginPath()
        g.arc(0, -412, 21, -Math.PI * 0.78, -Math.PI * 0.24)
        g.stroke()

        // 头顶白色波浪蕾丝女仆发箍
        g.strokeStyle = '#ffffff'
        g.lineWidth = 4.2
        g.beginPath()
        g.arc(0, -406, 30, -Math.PI * 0.84, -Math.PI * 0.16)
        g.stroke()
        g.fillStyle = '#ffffff'
        for (let s = 0; s < 9; s++) {
          const ang = -Math.PI * 0.82 + (Math.PI * 0.64 * s) / 8
          g.beginPath()
          g.arc(Math.cos(ang) * 32.5, -406 + Math.sin(ang) * 32.5, 3.2, 0, Math.PI * 2)
          g.fill()
        }
        // 标志性左侧粉红玫瑰发饰 + 粉色 X 发卡
        g.fillStyle = '#f472b6'
        g.beginPath()
        g.arc(-23, -424, 5.2, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#fbcfe8'
        g.beginPath()
        g.arc(-23.6, -424.6, 2.2, 0, Math.PI * 2)
        g.fill()
        // 粉色 X 形发卡
        g.strokeStyle = '#fb7185'
        g.lineWidth = 2.0
        g.beginPath()
        g.moveTo(-25, -410)
        g.lineTo(-17, -403)
        g.moveTo(-17, -410)
        g.lineTo(-25, -403)
        g.stroke()

        // 人物周边漂浮的微光冰晶星芒
        const starPts = [[-64, -368, 7], [58, -396, 8], [-58, -144, 6], [66, -242, 6.5], [-46, -440, 5]]
        for (const [sx, sy, sr] of starPts) {
          g.fillStyle = sx < 0 ? 'rgba(186, 230, 253, 0.78)' : 'rgba(251, 207, 232, 0.76)'
          g.beginPath()
          g.moveTo(sx, sy - sr)
          g.quadraticCurveTo(sx, sy, sx + sr, sy)
          g.quadraticCurveTo(sx, sy, sx, sy + sr)
          g.quadraticCurveTo(sx, sy, sx - sr, sy)
          g.quadraticCurveTo(sx, sy, sx, sy - sr)
          g.closePath()
          g.fill()
        }

        g.restore()
      } else if (themeId === 'ram' || themeId === 'remram') {
        // 拉姆女仆 & 雷姆拉姆双子同框：复用九头身大长腿女仆结构，镜像对称 + 专属发色/发饰/风刃或流星锤
        const drawMaidTwin = (cxPos, scaleH, opts) => {
          const u = scaleH / 460
          const by = h * 0.992
          const figA = dark ? 0.60 * a : 0.46 * a
          const halo = g.createRadialGradient(cxPos, by - scaleH * 0.56, scaleH * 0.04, cxPos, by - scaleH * 0.52, scaleH * 0.54)
          halo.addColorStop(0, dark ? `rgba(${opts.haloRgb}, ${0.21 * a})` : `rgba(${opts.haloRgb}, ${0.13 * a})`)
          halo.addColorStop(1, `rgba(${opts.haloRgb}, 0)`)
          g.fillStyle = halo
          g.fillRect(cxPos - scaleH * 0.58, by - scaleH * 1.06, scaleH * 1.16, scaleH * 1.10)

          g.save()
          g.translate(cxPos, by)
          g.scale(opts.mirror ? -u : u, u)
          g.globalAlpha = clamp01(figA)

          // 脚底柔影
          g.fillStyle = dark ? 'rgba(10, 8, 22, 0.52)' : 'rgba(30, 20, 50, 0.18)'
          g.beginPath(); g.ellipse(4, -1, 56, 7.5, 0, 0, Math.PI * 2); g.fill()

          // 背后大白蝴蝶结双飘带
          const ribG = g.createLinearGradient(-46, -260, 58, -150)
          ribG.addColorStop(0, '#fff7fa'); ribG.addColorStop(1, opts.ribEnd)
          g.fillStyle = ribG
          g.beginPath(); g.moveTo(-18, -266); g.bezierCurveTo(-56, -250, -68, -212, -52, -162); g.lineTo(-34, -172); g.bezierCurveTo(-44, -208, -36, -238, -10, -254); g.closePath(); g.fill()
          g.beginPath(); g.moveTo(18, -264); g.bezierCurveTo(60, -242, 74, -198, 58, -148); g.lineTo(40, -158); g.bezierCurveTo(50, -196, 40, -230, 12, -250); g.closePath(); g.fill()

          // 九头身修长大长腿
          const trL = () => {
            g.beginPath()
            g.moveTo(-28, -216); g.bezierCurveTo(-31, -182, -26, -146, -22, -114)
            g.bezierCurveTo(-24, -84, -22, -46, -17, -14); g.lineTo(-9, -14)
            g.bezierCurveTo(-9, -46, -8, -82, -10, -114); g.bezierCurveTo(-5, -148, -3, -184, -3, -216); g.closePath()
          }
          const trR = () => {
            g.beginPath()
            g.moveTo(2, -216); g.bezierCurveTo(3, -182, 4, -146, 3, -116)
            g.bezierCurveTo(5, -84, 10, -48, 16, -16); g.lineTo(24, -16)
            g.bezierCurveTo(24, -48, 22, -84, 17, -118); g.bezierCurveTo(22, -150, 26, -184, 24, -216); g.closePath()
          }
          const skG = g.createLinearGradient(-32, -216, 28, -150)
          skG.addColorStop(0, '#f7d8ce'); skG.addColorStop(0.45, '#ffece5'); skG.addColorStop(1, '#f0c7bc')
          g.fillStyle = skG; trL(); g.fill(); trR(); g.fill()
          g.fillStyle = 'rgba(130, 92, 118, 0.22)'; g.fillRect(-30, -218, 56, 13)

          // 白色过膝长筒袜
          for (const [trFn, hlX] of [[trL, -16], [trR, 13]]) {
            g.save(); trFn(); g.clip()
            const sG = g.createLinearGradient(hlX - 14, -170, hlX + 14, -16)
            sG.addColorStop(0, opts.sockShade); sG.addColorStop(0.4, '#fbfdff'); sG.addColorStop(0.65, '#ffffff'); sG.addColorStop(1, opts.sockShade)
            g.fillStyle = sG; g.fillRect(-40, -168, 84, 160)
            g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 3.2
            g.beginPath(); g.moveTo(hlX, -164); g.quadraticCurveTo(hlX + 1.5, -96, hlX + 1, -20); g.stroke()
            g.restore()
          }
          // 袜口白蕾丝 + 丝带滚边 + 蝴蝶结
          for (const [x1, x2, side] of [[-28.5, -3.5, -1], [3.5, 24.5, 1]]) {
            g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath()
            for (let s = 0; s < 5; s++) {
              const sx = x1 + ((x2 - x1) * s) / 5, ex = x1 + ((x2 - x1) * (s + 1)) / 5
              g.moveTo(sx, -168); g.quadraticCurveTo((sx + ex) * 0.5, -171.6, ex, -168)
            }
            g.stroke()
            g.strokeStyle = opts.trim; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x1, -166.6); g.lineTo(x2, -166.6); g.stroke()
            const bx = side < 0 ? x1 + 1.5 : x2 - 1.5
            g.fillStyle = opts.bow; g.beginPath()
            g.ellipse(bx - 2.6, -167, 2.8, 1.5, -0.3, 0, Math.PI * 2); g.ellipse(bx + 2.6, -167, 2.8, 1.5, 0.3, 0, Math.PI * 2); g.fill()
          }
          // 玛丽珍女仆鞋
          g.fillStyle = '#141826'
          g.beginPath(); g.moveTo(-18, -15); g.lineTo(-9, -15); g.quadraticCurveTo(-7, -6, -9, -1); g.lineTo(-26, -1); g.quadraticCurveTo(-29, -5, -23, -10); g.closePath(); g.fill()
          g.beginPath(); g.moveTo(15, -16); g.lineTo(24, -16); g.quadraticCurveTo(30, -8, 33, -2); g.quadraticCurveTo(28, 0, 17, -2); g.quadraticCurveTo(14, -8, 15, -16); g.closePath(); g.fill()
          g.strokeStyle = '#f1f5f9'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-19, -11); g.lineTo(-9, -11); g.moveTo(15.5, -12); g.lineTo(25.5, -10.5); g.stroke()

          // 专属手持道具：拉姆青翠风魔法旋涡 / 雷姆流星锤链条
          if (opts.prop === 'wind') {
            g.strokeStyle = 'rgba(110, 231, 183, 0.78)'; g.lineWidth = 2.2; g.lineCap = 'round'
            g.beginPath(); g.arc(46, -240, 24, 0.2, Math.PI * 1.45); g.stroke()
            g.strokeStyle = 'rgba(167, 243, 208, 0.62)'; g.lineWidth = 1.5
            g.beginPath(); g.arc(46, -240, 14, -0.6, Math.PI * 1.15); g.stroke()
          } else {
            g.strokeStyle = 'rgba(203, 224, 246, 0.72)'; g.lineWidth = 1.3
            for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(38 + k * 2.1, -252 + k * 14.5, 2.2, 3.6, 0.25, 0, Math.PI * 2); g.stroke() }
            g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(59, -114, 8.5, 0, Math.PI * 2); g.fill()
          }

          // 蓬松黑白蕾丝女仆短裙
          g.fillStyle = '#f8fbff'; g.beginPath(); g.moveTo(-61, -210)
          for (let i = 0; i < 12; i++) { const sx = -61 + (122 * i) / 12, ex = -61 + (122 * (i + 1)) / 12; g.quadraticCurveTo((sx + ex) * 0.5, -198, ex, -210) }
          g.lineTo(48, -230); g.lineTo(-48, -230); g.closePath(); g.fill()
          const sGrad = g.createLinearGradient(-56, -278, 56, -208)
          sGrad.addColorStop(0, '#141320'); sGrad.addColorStop(0.5, '#251e34'); sGrad.addColorStop(1, '#100e1a')
          g.fillStyle = sGrad
          g.beginPath(); g.moveTo(-17, -278); g.bezierCurveTo(-36, -264, -54, -238, -60, -210); g.quadraticCurveTo(0, -200, 60, -210); g.bezierCurveTo(54, -238, 36, -264, 17, -278); g.closePath(); g.fill()
          g.fillStyle = '#ffffff'
          g.beginPath(); g.moveTo(-16, -276); g.bezierCurveTo(-28, -256, -34, -232, -32, -214); g.quadraticCurveTo(0, -205, 32, -214); g.bezierCurveTo(34, -232, 28, -256, 16, -276); g.closePath(); g.fill()

          // 双臂 + 上衣 + 灯笼袖
          g.strokeStyle = '#fce5dc'; g.lineWidth = 8.5; g.lineCap = 'round'
          g.beginPath(); g.moveTo(-24, -334); g.quadraticCurveTo(-40, -304, -33, -270); g.stroke()
          g.beginPath(); g.moveTo(24, -334); g.quadraticCurveTo(40, -298, 37, -256); g.stroke()
          g.fillStyle = sGrad
          g.beginPath(); g.moveTo(-21, -344); g.bezierCurveTo(-24, -322, -20, -298, -16, -276); g.lineTo(16, -276); g.bezierCurveTo(20, -298, 24, -322, 21, -344); g.quadraticCurveTo(0, -352, -21, -344); g.closePath(); g.fill()
          g.fillStyle = '#ffffff'
          g.beginPath(); g.moveTo(-14, -344); g.lineTo(-10, -276); g.lineTo(10, -276); g.lineTo(14, -344); g.quadraticCurveTo(0, -334, -14, -344); g.closePath(); g.fill()
          g.beginPath(); g.ellipse(-25, -335, 11, 13, 0.3, 0, Math.PI * 2); g.ellipse(25, -335, 11, 13, -0.3, 0, Math.PI * 2); g.fill()
          g.fillRect(-17, -281, 34, 6)
          g.fillStyle = opts.bow
          g.beginPath(); g.ellipse(-5.5, -336, 6, 3.5, -0.25, 0, Math.PI * 2); g.ellipse(5.5, -336, 6, 3.5, 0.25, 0, Math.PI * 2); g.fill()

          // 脖颈、脸、眼睛、发色与发饰
          g.fillStyle = '#fbe4db'; g.fillRect(-5.5, -365, 11, 22)
          g.fillStyle = '#141826'; g.fillRect(-6.5, -355, 13, 4.2)
          const hBack = g.createLinearGradient(0, -446, 0, -352)
          hBack.addColorStop(0, opts.hair0); hBack.addColorStop(0.55, opts.hair1); hBack.addColorStop(1, opts.hair2)
          g.fillStyle = hBack
          g.beginPath(); g.moveTo(-29, -412); g.bezierCurveTo(-36, -384, -33, -362, -20, -354); g.lineTo(22, -354); g.bezierCurveTo(35, -364, 37, -386, 30, -414); g.bezierCurveTo(26, -442, -26, -442, -29, -412); g.closePath(); g.fill()
          g.fillStyle = '#fff0ea'
          g.beginPath(); g.moveTo(-20, -408); g.bezierCurveTo(-21, -384, -15, -368, 0, -364); g.bezierCurveTo(15, -368, 21, -384, 20, -408); g.bezierCurveTo(18, -428, -18, -428, -20, -408); g.closePath(); g.fill()
          // 露出的一侧大眼
          g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-8.5, -391, 5.2, 5.8, 0, 0, Math.PI * 2); g.fill()
          const eG = g.createLinearGradient(-8.5, -396, -8.5, -386)
          eG.addColorStop(0, opts.eye0); eG.addColorStop(0.55, opts.eye1); eG.addColorStop(1, opts.eye2)
          g.fillStyle = eG; g.beginPath(); g.ellipse(-8.5, -390.5, 4.1, 4.8, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#1b1128'; g.beginPath(); g.ellipse(-8.5, -391, 1.8, 2.2, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-10.1, -393.2, 1.5, 0, Math.PI * 2); g.arc(-6.8, -388.4, 0.85, 0, Math.PI * 2); g.fill()
          g.strokeStyle = '#241432'; g.lineWidth = 1.9; g.beginPath(); g.moveTo(-14.2, -393.5); g.quadraticCurveTo(-8.5, -398.2, -3.2, -393.5); g.stroke()
          g.fillStyle = 'rgba(244, 114, 182, 0.24)'; g.beginPath(); g.ellipse(-12, -382, 4.2, 2.0, 0, 0, Math.PI * 2); g.fill()
          g.strokeStyle = 'rgba(196, 108, 118, 0.78)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -375.5, 3.0, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke()

          // 前发与经典斜刘海
          const hFront = g.createLinearGradient(-26, -446, 26, -356)
          hFront.addColorStop(0, opts.hair0); hFront.addColorStop(0.45, opts.hair1); hFront.addColorStop(1, opts.hair2)
          g.fillStyle = hFront
          g.beginPath(); g.moveTo(-25, -424); g.bezierCurveTo(-34, -400, -31, -372, -19, -356); g.quadraticCurveTo(-22, -378, -17, -406); g.closePath(); g.fill()
          g.beginPath(); g.moveTo(-23, -428); g.bezierCurveTo(-6, -446, 24, -442, 31, -412); g.bezierCurveTo(34, -386, 30, -366, 20, -355); g.bezierCurveTo(21, -372, 16, -386, 4, -378); g.bezierCurveTo(0, -390, -2, -400, -9, -404); g.quadraticCurveTo(-16, -408, -23, -400); g.closePath(); g.fill()
          g.strokeStyle = 'rgba(255,255,255,0.56)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, -412, 21, -Math.PI * 0.78, -Math.PI * 0.24); g.stroke()

          // 女仆发箍 + 玫瑰 + X 发卡
          g.strokeStyle = '#ffffff'; g.lineWidth = 4.2; g.beginPath(); g.arc(0, -406, 30, -Math.PI * 0.84, -Math.PI * 0.16); g.stroke()
          g.fillStyle = '#ffffff'
          for (let s = 0; s < 9; s++) { const ang = -Math.PI * 0.82 + (Math.PI * 0.64 * s) / 8; g.beginPath(); g.arc(Math.cos(ang) * 32.5, -406 + Math.sin(ang) * 32.5, 3.2, 0, Math.PI * 2); g.fill() }
          g.fillStyle = opts.flower; g.beginPath(); g.arc(-23, -424, 5.2, 0, Math.PI * 2); g.fill()
          g.strokeStyle = opts.flower; g.lineWidth = 2.0; g.beginPath(); g.moveTo(-25, -410); g.lineTo(-17, -403); g.moveTo(-17, -410); g.lineTo(-25, -403); g.stroke()
          g.restore()
        }

        const ramOpts = { mirror: true, haloRgb: '251, 113, 133', ribEnd: '#fecdd3', sockShade: '#f5d0dc', trim: '#fb7185', bow: '#56b8ff', prop: 'wind', hair0: '#fecdd3', hair1: '#fb7185', hair2: '#e11d48', eye0: '#9f1239', eye1: '#fb7185', eye2: '#ffe4e6', flower: '#56b8ff' }
        const remOpts = { mirror: false, haloRgb: '86, 184, 255', ribEnd: '#bae6fd', sockShade: '#c8e3f9', trim: '#56b8ff', bow: '#f472b6', prop: 'flail', hair0: '#bae6fd', hair1: '#56b8ff', hair2: '#0284c7', eye0: '#0369a1', eye1: '#38bdf8', eye2: '#bae6fd', flower: '#f472b6' }

        if (themeId === 'ram') {
          // 右侧晚霞哥特拱窗 + 左侧/右侧拉姆（放在右侧保持和雷姆一致的阅读舒适构图，镜像露出右眼）
          const wx = w * 0.11, wy = h * 0.14, ww = Math.min(130, w * 0.14), wh = Math.min(h * 0.62, 380)
          const beam = g.createLinearGradient(wx, wy, wx + ww * 2.4, wy + wh * 1.15)
          beam.addColorStop(0, dark ? `rgba(251, 113, 133, ${0.11 * a})` : `rgba(225, 29, 72, ${0.07 * a})`)
          beam.addColorStop(1, 'rgba(251, 113, 133, 0)')
          g.fillStyle = beam
          g.beginPath(); g.moveTo(wx, wy + wh * 0.18); g.lineTo(wx + ww, wy + wh * 0.18); g.lineTo(wx + ww * 2.7, h); g.lineTo(wx + ww * 0.55, h); g.closePath(); g.fill()
          g.strokeStyle = dark ? `rgba(253, 164, 175, ${0.18 * a})` : `rgba(225, 29, 72, ${0.14 * a})`; g.lineWidth = 1.4
          g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + wh * 0.28); g.quadraticCurveTo(wx, wy + wh * 0.06, wx + ww * 0.5, wy); g.quadraticCurveTo(wx + ww, wy + wh * 0.06, wx + ww, wy + wh * 0.28); g.lineTo(wx + ww, wy + wh); g.stroke()
          drawMaidTwin(w * 0.84, Math.min(h * 0.84, w * 0.54), ramOpts)
        } else {
          // 双子同框：左拉姆 + 右雷姆，对称守望中央对话框！
          const twinH = Math.min(h * 0.78, w * 0.42)
          drawMaidTwin(w * 0.14, twinH, ramOpts)
          drawMaidTwin(w * 0.86, twinH, remOpts)
        }
      } else if (themeId === 'miku') {
        // 初音未来：赛博舞台声波环 + 右侧超长葱绿双马尾、过膝发光黑丝大长腿全身立绘
        const H = Math.min(h * 0.84, w * 0.54), u = H / 460, cx = w * 0.84, by = h * 0.992
        // 左侧赛博光束与声波圆环
        for (let k = 0; k < 3; k++) {
          g.strokeStyle = dark ? `rgba(45, 212, 191, ${(0.16 - k * 0.04) * a})` : `rgba(13, 148, 136, ${(0.12 - k * 0.03) * a})`
          g.lineWidth = 1.4
          g.beginPath(); g.arc(w * 0.14, h * 0.46, 52 + k * 34, 0, Math.PI * 2); g.stroke()
        }
        // 底部迷你赛博均衡器律动条
        g.fillStyle = dark ? `rgba(45, 212, 191, ${0.14 * a})` : `rgba(13, 148, 136, ${0.10 * a})`
        for (let b = 0; b < 18; b++) {
          const bh = (12 + ((b * 29) % 38)) * (h / 800)
          g.fillRect(w * 0.04 + b * 11, h - bh, 6, bh)
        }
        const halo = g.createRadialGradient(cx, by - H * 0.55, H * 0.04, cx, by - H * 0.52, H * 0.58)
        halo.addColorStop(0, dark ? `rgba(45, 212, 191, ${0.24 * a})` : `rgba(13, 148, 136, ${0.14 * a})`)
        halo.addColorStop(1, 'rgba(45, 212, 191, 0)')
        g.fillStyle = halo; g.fillRect(cx - H * 0.65, by - H * 1.08, H * 1.3, H * 1.12)

        g.save(); g.translate(cx, by); g.scale(u, u); g.globalAlpha = clamp01(dark ? 0.64 * a : 0.50 * a)
        // 标志性超长飘逸葱绿双马尾（一直垂到小腿位置！）
        const twinG = g.createLinearGradient(-95, -420, 95, -50)
        twinG.addColorStop(0, '#5eead4'); twinG.addColorStop(0.5, '#2dd4bf'); twinG.addColorStop(1, '#0d9488')
        g.fillStyle = twinG
        g.beginPath(); g.moveTo(-26, -412); g.bezierCurveTo(-86, -388, -108, -260, -82, -74); g.bezierCurveTo(-72, -138, -62, -238, -32, -386); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(26, -412); g.bezierCurveTo(88, -386, 114, -252, 86, -68); g.bezierCurveTo(74, -136, 64, -236, 32, -386); g.closePath(); g.fill()

        // 脚底赛博光环
        g.strokeStyle = 'rgba(45, 212, 191, 0.55)'; g.lineWidth = 2.0
        g.beginPath(); g.ellipse(4, -2, 60, 8, 0, 0, Math.PI * 2); g.stroke()

        // 大长腿（过膝黑色赛博发光长筒袜）
        const trL = () => {
          g.beginPath(); g.moveTo(-26, -214); g.bezierCurveTo(-29, -180, -25, -146, -21, -114)
          g.bezierCurveTo(-23, -82, -21, -46, -16, -12); g.lineTo(-8, -12)
          g.bezierCurveTo(-8, -46, -7, -82, -9, -114); g.bezierCurveTo(-5, -148, -3, -184, -3, -214); g.closePath()
        }
        const trR = () => {
          g.beginPath(); g.moveTo(3, -214); g.bezierCurveTo(4, -180, 5, -146, 5, -116)
          g.bezierCurveTo(8, -84, 14, -48, 22, -14); g.lineTo(30, -14)
          g.bezierCurveTo(28, -48, 24, -84, 19, -118); g.bezierCurveTo(23, -150, 26, -184, 24, -214); g.closePath()
        }
        g.fillStyle = '#ffe9e0'; trL(); g.fill(); trR(); g.fill()
        // 过膝黑色赛博高光长筒袜 + 葱绿霓虹袜口环
        for (const [trFn, hlX] of [[trL, -15], [trR, 16]]) {
          g.save(); trFn(); g.clip()
          const bG = g.createLinearGradient(hlX - 12, -165, hlX + 12, -12)
          bG.addColorStop(0, '#090e14'); bG.addColorStop(0.45, '#1e293b'); bG.addColorStop(0.6, '#334155'); bG.addColorStop(1, '#090e14')
          g.fillStyle = bG; g.fillRect(-38, -162, 82, 156)
          g.strokeStyle = 'rgba(94, 234, 212, 0.35)'; g.lineWidth = 2.4
          g.beginPath(); g.moveTo(hlX, -158); g.lineTo(hlX + 2, -16); g.stroke()
          g.restore()
        }
        g.strokeStyle = '#2dd4bf'; g.lineWidth = 2.4
        g.beginPath(); g.moveTo(-27.5, -162); g.lineTo(-3.5, -162); g.moveTo(4, -162); g.lineTo(24.5, -162); g.stroke()
        // 赛博黑靴
        g.fillStyle = '#0f172a'
        g.beginPath(); g.moveTo(-17, -13); g.lineTo(-8, -13); g.lineTo(-7, -1); g.lineTo(-25, -1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(21, -14); g.lineTo(30, -14); g.lineTo(36, -2); g.lineTo(20, -2); g.closePath(); g.fill()

        // 黑色迷你百褶裙（带葱绿发光裙边）
        g.fillStyle = '#131b26'
        g.beginPath(); g.moveTo(-17, -274); g.lineTo(-50, -208); g.quadraticCurveTo(0, -199, 50, -208); g.lineTo(17, -274); g.closePath(); g.fill()
        g.strokeStyle = '#2dd4bf'; g.lineWidth = 2.2
        g.beginPath(); g.moveTo(-50, -208); g.quadraticCurveTo(0, -199, 50, -208); g.stroke()

        // 银灰无袖学院上衣 + 标志性葱绿长领带 + 黑色赛博护袖
        g.strokeStyle = '#ffe9e0'; g.lineWidth = 8; g.lineCap = 'round'
        g.beginPath(); g.moveTo(-22, -338); g.quadraticCurveTo(-40, -304, -34, -264); g.stroke()
        g.beginPath(); g.moveTo(22, -338); g.quadraticCurveTo(44, -306, 52, -336); g.stroke() // 俏皮举手
        // 黑色长袖套带葱绿发光边
        g.strokeStyle = '#111827'; g.lineWidth = 10.5
        g.beginPath(); g.moveTo(-36, -296); g.lineTo(-34, -262); g.stroke()
        g.beginPath(); g.moveTo(41, -312); g.lineTo(52, -336); g.stroke()
        g.fillStyle = '#cbd5e1'
        g.beginPath(); g.moveTo(-20, -344); g.lineTo(-16, -274); g.lineTo(16, -274); g.lineTo(20, -344); g.closePath(); g.fill()
        // 标志性葱绿领带
        g.fillStyle = '#2dd4bf'
        g.beginPath(); g.moveTo(-4, -342); g.lineTo(4, -342); g.lineTo(7, -280); g.lineTo(0, -272); g.lineTo(-7, -280); g.closePath(); g.fill()

        // 头部 + 葱绿刘海 + 红黑方形发圈 + 耳机
        g.fillStyle = '#ffe9e0'; g.fillRect(-5, -365, 10, 22)
        g.beginPath(); g.moveTo(-19, -408); g.bezierCurveTo(-20, -384, -14, -368, 0, -364); g.bezierCurveTo(14, -368, 20, -384, 19, -408); g.bezierCurveTo(17, -428, -17, -428, -19, -408); g.closePath(); g.fill()
        // 双葱绿大眼
        for (const ex of [-8, 8]) {
          g.fillStyle = '#0d9488'; g.beginPath(); g.ellipse(ex, -390, 3.8, 4.5, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - 1.2, -392, 1.4, 0, Math.PI * 2); g.fill()
        }
        // 葱绿前刘海
        g.fillStyle = twinG
        g.beginPath(); g.moveTo(-25, -412); g.bezierCurveTo(-22, -444, 22, -444, 25, -412); g.lineTo(21, -386); g.lineTo(13, -402); g.lineTo(4, -388); g.lineTo(-4, -402); g.lineTo(-14, -388); g.lineTo(-21, -402); g.closePath(); g.fill()
        // 标志性黑红方形发圈
        g.strokeStyle = '#f43f5e'; g.lineWidth = 2.4
        g.strokeRect(-35, -422, 11, 11); g.strokeRect(24, -422, 11, 11)
        g.restore()
      } else if (themeId === 'raiden') {
        // 雷电将军：左侧稻妻神樱鸟居 + 右侧紫发麻花辫、紫金和风过膝丝袜大长腿 + 诸愿百眼之轮与雷光太刀
        const H = Math.min(h * 0.84, w * 0.54), u = H / 460, cx = w * 0.84, by = h * 0.992
        // 左侧稻妻鸟居剪影
        const tx = w * 0.12, ty = h * 0.62, tw = Math.min(130, w * 0.14)
        g.fillStyle = dark ? `rgba(126, 34, 206, ${0.22 * a})` : `rgba(88, 28, 135, ${0.14 * a})`
        g.fillRect(tx - tw * 0.34, ty, 7, h - ty); g.fillRect(tx + tw * 0.34 - 7, ty, 7, h - ty)
        g.beginPath(); g.moveTo(tx - tw * 0.58, ty + 2); g.quadraticCurveTo(tx, ty + 14, tx + tw * 0.58, ty + 2); g.lineTo(tx + tw * 0.52, ty + 15); g.quadraticCurveTo(tx, ty + 23, tx - tw * 0.52, ty + 15); g.closePath(); g.fill()
        g.fillRect(tx - tw * 0.44, ty + 32, tw * 0.88, 7)

        const halo = g.createRadialGradient(cx, by - H * 0.58, H * 0.04, cx, by - H * 0.54, H * 0.58)
        halo.addColorStop(0, dark ? `rgba(168, 85, 247, ${0.26 * a})` : `rgba(147, 51, 234, ${0.15 * a})`)
        halo.addColorStop(1, 'rgba(168, 85, 247, 0)')
        g.fillStyle = halo; g.fillRect(cx - H * 0.65, by - H * 1.1, H * 1.3, H * 1.15)

        g.save(); g.translate(cx, by); g.scale(u, u); g.globalAlpha = clamp01(dark ? 0.64 * a : 0.50 * a)
        // 背后「诸愿百眼之轮」紫雷光环
        g.strokeStyle = 'rgba(216, 180, 254, 0.72)'; g.lineWidth = 3.2
        g.beginPath(); g.arc(0, -345, 72, 0, Math.PI * 2); g.stroke()
        g.fillStyle = '#facc15'
        for (let k = 0; k < 6; k++) {
          const ang = k * (Math.PI / 3) - Math.PI / 2
          g.beginPath(); g.arc(Math.cos(ang) * 72, -345 + Math.sin(ang) * 72, 3.6, 0, Math.PI * 2); g.fill()
        }
        // 悬空紫雷「梦想一心」太刀
        const katG = g.createLinearGradient(-86, -240, 82, -410)
        katG.addColorStop(0, '#a855f7'); katG.addColorStop(0.5, '#f5d0fe'); katG.addColorStop(1, '#c084fc')
        g.strokeStyle = katG; g.lineWidth = 3.8; g.lineCap = 'round'
        g.beginPath(); g.moveTo(-78, -224); g.quadraticCurveTo(0, -304, 78, -396); g.stroke()

        // 背后超长紫罗兰麻花辫
        const pHair = g.createLinearGradient(0, -445, 20, -100)
        pHair.addColorStop(0, '#c084fc'); pHair.addColorStop(0.55, '#7e22ce'); pHair.addColorStop(1, '#3b0764')
        g.fillStyle = pHair
        g.beginPath(); g.moveTo(8, -380); g.bezierCurveTo(38, -310, 44, -200, 24, -104); g.bezierCurveTo(10, -170, 8, -280, -4, -370); g.closePath(); g.fill()

        // 修长大长腿（紫色过膝丝袜）
        const trL = () => {
          g.beginPath(); g.moveTo(-25, -216); g.bezierCurveTo(-28, -180, -24, -144, -20, -112)
          g.bezierCurveTo(-22, -80, -20, -44, -15, -12); g.lineTo(-7, -12)
          g.bezierCurveTo(-7, -44, -6, -80, -8, -112); g.bezierCurveTo(-4, -146, -2, -184, -2, -216); g.closePath()
        }
        const trR = () => {
          g.beginPath(); g.moveTo(3, -216); g.bezierCurveTo(4, -180, 5, -146, 5, -114)
          g.bezierCurveTo(8, -82, 13, -46, 20, -14); g.lineTo(28, -14)
          g.bezierCurveTo(26, -46, 22, -82, 18, -116); g.bezierCurveTo(22, -148, 25, -182, 23, -216); g.closePath()
        }
        g.fillStyle = '#fbe5df'; trL(); g.fill(); trR(); g.fill()
        for (const [trFn, hlX] of [[trL, -14], [trR, 15]]) {
          g.save(); trFn(); g.clip()
          const sG = g.createLinearGradient(hlX - 12, -160, hlX + 12, -12)
          sG.addColorStop(0, '#2e1065'); sG.addColorStop(0.45, '#581c87'); sG.addColorStop(0.65, '#7e22ce'); sG.addColorStop(1, '#1e0842')
          g.fillStyle = sG; g.fillRect(-38, -158, 80, 152)
          g.strokeStyle = 'rgba(233, 213, 255, 0.36)'; g.lineWidth = 2.2
          g.beginPath(); g.moveTo(hlX, -154); g.lineTo(hlX + 1, -16); g.stroke()
          g.restore()
        }
        // 金边高跟凉鞋
        g.fillStyle = '#1e1035'
        g.beginPath(); g.moveTo(-16, -12); g.lineTo(-7, -12); g.lineTo(-6, -1); g.lineTo(-24, -1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(19, -14); g.lineTo(28, -14); g.lineTo(34, -2); g.lineTo(18, -2); g.closePath(); g.fill()

        // 紫金和风短裙与长振袖
        const kimG = g.createLinearGradient(-44, -344, 44, -206)
        kimG.addColorStop(0, '#6b21a8'); kimG.addColorStop(0.5, '#9333ea'); kimG.addColorStop(1, '#3b0764')
        g.fillStyle = kimG
        // 长振袖（左飘逸）
        g.beginPath(); g.moveTo(-22, -338); g.lineTo(-56, -264); g.lineTo(-32, -252); g.lineTo(-16, -310); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(22, -338); g.lineTo(54, -266); g.lineTo(32, -254); g.lineTo(16, -310); g.closePath(); g.fill()
        // 收腰和服主身 + 高开叉短裙摆
        g.beginPath(); g.moveTo(-20, -344); g.lineTo(-16, -276); g.lineTo(-42, -210); g.lineTo(-6, -220); g.lineTo(6, -204); g.lineTo(42, -214); g.lineTo(16, -276); g.lineTo(20, -344); g.closePath(); g.fill()
        // 绯红金色腰封 Obi
        g.fillStyle = '#9f1239'; g.fillRect(-17, -290, 34, 18)
        g.strokeStyle = '#facc15'; g.lineWidth = 1.8; g.strokeRect(-17, -290, 34, 18)

        // 头部与紫发齐刘海 + 樱花扇发饰
        g.fillStyle = '#fbe5df'; g.fillRect(-5, -365, 10, 22)
        g.beginPath(); g.moveTo(-19, -408); g.bezierCurveTo(-20, -384, -14, -368, 0, -364); g.bezierCurveTo(14, -368, 20, -384, 19, -408); g.bezierCurveTo(17, -428, -17, -428, -19, -408); g.closePath(); g.fill()
        for (const ex of [-8, 8]) {
          g.fillStyle = '#9333ea'; g.beginPath(); g.ellipse(ex, -390, 3.6, 4.2, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - 1.1, -392, 1.3, 0, Math.PI * 2); g.fill()
        }
        g.fillStyle = pHair
        g.beginPath(); g.moveTo(-26, -412); g.bezierCurveTo(-22, -445, 22, -445, 26, -412); g.lineTo(24, -356); g.lineTo(18, -396); g.lineTo(0, -398); g.lineTo(-18, -396); g.lineTo(-24, -356); g.closePath(); g.fill()
        // 右侧樱花与金色发簪
        g.fillStyle = '#f472b6'; g.beginPath(); g.arc(22, -420, 6.2, 0, Math.PI * 2); g.fill()
        g.fillStyle = '#facc15'; g.beginPath(); g.arc(22, -420, 2.2, 0, Math.PI * 2); g.fill()
        g.restore()
      } else if (themeId === 'frieren') {
        // 芙莉莲：底部荧光苍月草花海 + 背后金色魔法阵 + 右侧银白双马尾、白法袍黑丝大长腿与赤红法杖
        const H = Math.min(h * 0.82, w * 0.52), u = H / 460, cx = w * 0.84, by = h * 0.992
        // 底部荧光蓝白苍月草剪影
        for (let i = 0; i < 16; i++) {
          const fx = w * (0.04 + i * 0.058), fy = h - 14 - ((i * 19) % 28)
          g.fillStyle = dark ? `rgba(147, 197, 253, ${0.34 * a})` : `rgba(37, 99, 235, ${0.22 * a})`
          for (let p = 0; p < 5; p++) {
            const ang = p * (Math.PI * 2 / 5)
            g.beginPath(); g.ellipse(fx + Math.cos(ang) * 4.5, fy + Math.sin(ang) * 4.5, 3.2, 1.5, ang, 0, Math.PI * 2); g.fill()
          }
        }
        const halo = g.createRadialGradient(cx, by - H * 0.56, H * 0.04, cx, by - H * 0.52, H * 0.56)
        halo.addColorStop(0, dark ? `rgba(147, 197, 253, ${0.22 * a})` : `rgba(59, 130, 246, ${0.13 * a})`)
        halo.addColorStop(1, 'rgba(147, 197, 253, 0)')
        g.fillStyle = halo; g.fillRect(cx - H * 0.62, by - H * 1.08, H * 1.24, H * 1.12)

        g.save(); g.translate(cx, by); g.scale(u, u); g.globalAlpha = clamp01(dark ? 0.64 * a : 0.50 * a)
        // 背后金色星轨魔法阵
        g.strokeStyle = 'rgba(253, 224, 71, 0.42)'; g.lineWidth = 1.6
        g.beginPath(); g.arc(0, -320, 86, 0, Math.PI * 2); g.stroke()
        g.beginPath(); g.arc(0, -320, 74, 0, Math.PI * 2); g.stroke()
        for (let k = 0; k < 6; k++) {
          const a1 = k * (Math.PI / 3), a2 = (k + 2) * (Math.PI / 3)
          g.beginPath(); g.moveTo(Math.cos(a1) * 74, -320 + Math.sin(a1) * 74); g.lineTo(Math.cos(a2) * 74, -320 + Math.sin(a2) * 74); g.stroke()
        }

        // 银白双马尾
        const silG = g.createLinearGradient(-70, -430, 70, -240)
        silG.addColorStop(0, '#ffffff'); silG.addColorStop(0.55, '#e2e8f0'); silG.addColorStop(1, '#94a3b8')
        g.fillStyle = silG
        g.beginPath(); g.moveTo(-22, -412); g.bezierCurveTo(-64, -392, -74, -310, -54, -242); g.bezierCurveTo(-44, -296, -42, -352, -22, -396); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(22, -412); g.bezierCurveTo(66, -390, 76, -306, 56, -238); g.bezierCurveTo(46, -294, 44, -350, 22, -396); g.closePath(); g.fill()

        // 修长黑丝大长腿（芙莉莲标志性修长黑色连裤袜 + 棕色短靴）
        const trL = () => {
          g.beginPath(); g.moveTo(-22, -214); g.bezierCurveTo(-25, -176, -22, -142, -19, -112)
          g.bezierCurveTo(-20, -80, -18, -46, -14, -18); g.lineTo(-7, -18)
          g.bezierCurveTo(-7, -46, -6, -80, -8, -112); g.bezierCurveTo(-4, -146, -2, -180, -2, -214); g.closePath()
        }
        const trR = () => {
          g.beginPath(); g.moveTo(2, -214); g.bezierCurveTo(3, -178, 4, -144, 4, -114)
          g.bezierCurveTo(7, -82, 12, -48, 18, -18); g.lineTo(25, -18)
          g.bezierCurveTo(24, -48, 20, -82, 16, -116); g.bezierCurveTo(20, -148, 22, -180, 20, -214); g.closePath()
        }
        const bSock = g.createLinearGradient(-24, -214, 24, -18)
        bSock.addColorStop(0, '#0f172a'); bSock.addColorStop(0.5, '#1e293b'); bSock.addColorStop(1, '#090d16')
        g.fillStyle = bSock; trL(); g.fill(); trR(); g.fill()
        // 丝袜细高光
        g.strokeStyle = 'rgba(226, 232, 240, 0.24)'; g.lineWidth = 2.0
        g.beginPath(); g.moveTo(-14, -206); g.lineTo(-11, -24); g.moveTo(13, -206); g.lineTo(20, -24); g.stroke()
        // 棕黑短靴
        g.fillStyle = '#3f2a1d'
        g.beginPath(); g.moveTo(-15, -26); g.lineTo(-6, -26); g.lineTo(-5, -1); g.lineTo(-23, -1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(17, -26); g.lineTo(26, -26); g.lineTo(32, -2); g.lineTo(16, -2); g.closePath(); g.fill()

        // 标志性赤红宝石魔法杖（斜立在右侧）
        g.strokeStyle = '#991b1b'; g.lineWidth = 4.2; g.lineCap = 'round'
        g.beginPath(); g.moveTo(46, -2); g.lineTo(58, -424); g.stroke()
        g.strokeStyle = '#facc15'; g.lineWidth = 3.2
        g.beginPath(); g.arc(58, -432, 14, -Math.PI * 0.25, Math.PI * 1.25); g.stroke()
        g.fillStyle = '#ef4444'; g.beginPath(); g.arc(58, -432, 6.2, 0, Math.PI * 2); g.fill()

        // 镶金洁白魔法短袍 + 披肩
        g.fillStyle = '#f8fafc'
        g.beginPath(); g.moveTo(-18, -342); g.lineTo(-44, -206); g.quadraticCurveTo(0, -198, 44, -206); g.lineTo(18, -342); g.closePath(); g.fill()
        // 金色滚边
        g.strokeStyle = '#eab308'; g.lineWidth = 2.2
        g.beginPath(); g.moveTo(-44, -206); g.quadraticCurveTo(0, -198, 44, -206); g.stroke()
        // 洁白斗篷小披肩
        g.fillStyle = '#ffffff'
        g.beginPath(); g.moveTo(-26, -342); g.quadraticCurveTo(0, -352, 26, -342); g.lineTo(36, -300); g.quadraticCurveTo(0, -290, -36, -300); g.closePath(); g.fill()
        g.strokeStyle = '#eab308'; g.lineWidth = 1.6
        g.beginPath(); g.moveTo(-36, -300); g.quadraticCurveTo(0, -290, 36, -300); g.stroke()

        // 头部 + 精灵尖耳 + 碧绿双眸 + 银白齐刘海
        g.fillStyle = '#fff0ea'; g.fillRect(-5, -365, 10, 22)
        // 标志性精灵尖耳
        g.beginPath(); g.moveTo(-18, -396); g.lineTo(-34, -392); g.lineTo(-18, -384); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(18, -396); g.lineTo(34, -392); g.lineTo(18, -384); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(-18, -408); g.bezierCurveTo(-19, -384, -14, -368, 0, -364); g.bezierCurveTo(14, -368, 19, -384, 18, -408); g.bezierCurveTo(16, -428, -16, -428, -18, -408); g.closePath(); g.fill()
        for (const ex of [-7.5, 7.5]) {
          g.fillStyle = '#10b981'; g.beginPath(); g.ellipse(ex, -390, 3.5, 4.0, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - 1, -391.5, 1.2, 0, Math.PI * 2); g.fill()
        }
        g.fillStyle = silG
        g.beginPath(); g.moveTo(-24, -410); g.bezierCurveTo(-20, -442, 20, -442, 24, -410); g.lineTo(18, -394); g.lineTo(0, -398); g.lineTo(-18, -394); g.closePath(); g.fill()
        g.restore()
      } else if (themeId === 'nier2b') {
        // 2B：冷冽月光废墟 + 右侧银发黑眼罩、哥特暗黑高开叉裙与过膝黑丝高跟长靴大长腿 + 悬浮纯白契约太刀
        const H = Math.min(h * 0.84, w * 0.54), u = H / 460, cx = w * 0.84, by = h * 0.992
        // 左侧远景废墟剪影与月之泪白花
        g.fillStyle = dark ? `rgba(30, 36, 48, ${0.42 * a})` : `rgba(71, 85, 105, ${0.18 * a})`
        g.fillRect(w * 0.05, h * 0.62, 28, h * 0.38); g.fillRect(w * 0.09, h * 0.72, 42, h * 0.28)
        const halo = g.createRadialGradient(cx, by - H * 0.56, H * 0.04, cx, by - H * 0.52, H * 0.54)
        halo.addColorStop(0, dark ? `rgba(226, 232, 240, ${0.18 * a})` : `rgba(100, 116, 139, ${0.12 * a})`)
        halo.addColorStop(1, 'rgba(226, 232, 240, 0)')
        g.fillStyle = halo; g.fillRect(cx - H * 0.6, by - H * 1.06, H * 1.2, H * 1.1)

        g.save(); g.translate(cx, by); g.scale(u, u); g.globalAlpha = clamp01(dark ? 0.62 * a : 0.48 * a)
        // 背后悬浮纯白契约武士刀
        g.strokeStyle = '#f8fafc'; g.lineWidth = 3.4; g.lineCap = 'round'
        g.beginPath(); g.moveTo(-66, -210); g.lineTo(68, -408); g.stroke()
        g.strokeStyle = '#94a3b8'; g.lineWidth = 5.5
        g.beginPath(); g.moveTo(-54, -228); g.lineTo(-42, -246); g.stroke()

        // 修长大长腿（高开叉露大腿 + 过膝黑丝高跟长靴）
        const trL = () => {
          g.beginPath(); g.moveTo(-25, -226); g.bezierCurveTo(-28, -186, -24, -148, -20, -114)
          g.bezierCurveTo(-22, -80, -19, -44, -14, -12); g.lineTo(-6, -12)
          g.bezierCurveTo(-6, -44, -6, -80, -8, -114); g.bezierCurveTo(-4, -150, -2, -186, -2, -226); g.closePath()
        }
        const trR = () => {
          g.beginPath(); g.moveTo(3, -226); g.bezierCurveTo(4, -186, 5, -148, 5, -114)
          g.bezierCurveTo(8, -82, 13, -46, 19, -14); g.lineTo(27, -14)
          g.bezierCurveTo(25, -46, 21, -82, 18, -116); g.bezierCurveTo(22, -150, 25, -186, 23, -226); g.closePath()
        }
        g.fillStyle = '#f8ebe7'; trL(); g.fill(); trR(); g.fill()
        // 过膝黑色哑光长靴（至大腿下段 y = -152）
        for (const [trFn, hlX] of [[trL, -14], [trR, 15]]) {
          g.save(); trFn(); g.clip()
          const bootG = g.createLinearGradient(hlX - 12, -152, hlX + 12, -12)
          bootG.addColorStop(0, '#090b10'); bootG.addColorStop(0.45, '#1e2430'); bootG.addColorStop(0.62, '#333d4f'); bootG.addColorStop(1, '#090b10')
          g.fillStyle = bootG; g.fillRect(-38, -152, 80, 148)
          g.strokeStyle = 'rgba(241, 245, 249, 0.34)'; g.lineWidth = 2.0
          g.beginPath(); g.moveTo(hlX, -148); g.lineTo(hlX + 1, -16); g.stroke()
          g.restore()
        }
        // 高跟鞋尖与细高跟
        g.fillStyle = '#0b0e14'
        g.beginPath(); g.moveTo(-15, -14); g.lineTo(-6, -14); g.lineTo(-5, -1); g.lineTo(-9, -1); g.lineTo(-10, -7); g.lineTo(-24, -1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(18, -14); g.lineTo(27, -14); g.lineTo(35, -1); g.lineTo(22, -6); g.lineTo(20, -1); g.lineTo(17, -1); g.closePath(); g.fill()

        // 哥特暗黑高开叉裙与白色蕾丝内衬
        g.fillStyle = '#0e1118'
        g.beginPath(); g.moveTo(-18, -344); g.lineTo(-15, -278); g.lineTo(-52, -172); g.lineTo(-22, -190); g.lineTo(-4, -222); g.lineTo(18, -198); g.lineTo(52, -176); g.lineTo(15, -278); g.lineTo(18, -344); g.closePath(); g.fill()
        g.strokeStyle = 'rgba(226, 232, 240, 0.35)'; g.lineWidth = 1.4
        g.beginPath(); g.moveTo(-52, -172); g.lineTo(-22, -190); g.moveTo(18, -198); g.lineTo(52, -176); g.stroke()
        // 胸口镂空与白色蕾丝立领
        g.fillStyle = '#f8ebe7'; g.beginPath(); g.ellipse(0, -330, 8.5, 5.2, 0, 0, Math.PI * 2); g.fill()
        g.fillStyle = '#e2e8f0'; g.fillRect(-6, -352, 12, 6)

        // 头部 + 银白波波短发 + 标志性黑色眼罩 + 黑色发箍
        g.fillStyle = '#f8ebe7'; g.fillRect(-5, -365, 10, 18)
        g.beginPath(); g.moveTo(-18, -408); g.bezierCurveTo(-19, -384, -14, -368, 0, -364); g.bezierCurveTo(14, -368, 19, -384, 18, -408); g.bezierCurveTo(16, -428, -16, -428, -18, -408); g.closePath(); g.fill()
        // 标志性黑色眼罩
        g.fillStyle = '#0b0d12'; g.fillRect(-20, -398, 40, 11)
        // 嘴角小痣 + 淡红唇
        g.fillStyle = '#334155'; g.beginPath(); g.arc(-5, -372, 1.1, 0, Math.PI * 2); g.fill()
        // 银白波波短发
        const h2b = g.createLinearGradient(0, -444, 0, -358)
        h2b.addColorStop(0, '#ffffff'); h2b.addColorStop(0.55, '#cbd5e1'); h2b.addColorStop(1, '#64748b')
        g.fillStyle = h2b
        g.beginPath(); g.moveTo(-28, -410); g.bezierCurveTo(-32, -382, -26, -364, -16, -358); g.lineTo(-18, -398); g.lineTo(18, -398); g.lineTo(16, -358); g.bezierCurveTo(26, -364, 32, -382, 28, -410); g.bezierCurveTo(24, -444, -24, -444, -28, -410); g.closePath(); g.fill()
        // 黑色发箍
        g.strokeStyle = '#0f172a'; g.lineWidth = 3.5
        g.beginPath(); g.arc(0, -406, 26, -Math.PI * 0.85, -Math.PI * 0.15); g.stroke()
        g.restore()
      } else if (themeId === 'elysia') {
        // 爱莉希雅：粉白水晶穹顶 + 右侧粉白长发精灵耳、水晶轻纱礼服白丝大长腿 + 水晶长弓
        const H = Math.min(h * 0.84, w * 0.54), u = H / 460, cx = w * 0.84, by = h * 0.992
        // 左侧梦幻菱形水晶花穹顶
        for (let k = 0; k < 5; k++) {
          const dx = w * (0.06 + k * 0.045), dy = h * (0.22 + (k % 2) * 0.14), dr = 14 + (k % 3) * 7
          g.fillStyle = dark ? `rgba(249, 168, 212, ${(0.16 - k * 0.02) * a})` : `rgba(219, 39, 119, ${(0.10 - k * 0.012) * a})`
          g.beginPath(); g.moveTo(dx, dy - dr * 1.4); g.lineTo(dx + dr, dy); g.lineTo(dx, dy + dr * 1.4); g.lineTo(dx - dr, dy); g.closePath(); g.fill()
        }
        const halo = g.createRadialGradient(cx, by - H * 0.56, H * 0.04, cx, by - H * 0.52, H * 0.58)
        halo.addColorStop(0, dark ? `rgba(249, 168, 212, ${0.26 * a})` : `rgba(244, 114, 182, ${0.15 * a})`)
        halo.addColorStop(0.6, dark ? `rgba(224, 242, 254, ${0.10 * a})` : 'rgba(249, 168, 212, 0.06)')
        halo.addColorStop(1, 'rgba(244, 114, 182, 0)')
        g.fillStyle = halo; g.fillRect(cx - H * 0.65, by - H * 1.08, H * 1.3, H * 1.12)

        g.save(); g.translate(cx, by); g.scale(u, u); g.globalAlpha = clamp01(dark ? 0.65 * a : 0.50 * a)
        // 飘逸粉白长波浪卷发（后层）
        const eHair = g.createLinearGradient(-50, -445, 50, -140)
        eHair.addColorStop(0, '#fff1f8'); eHair.addColorStop(0.45, '#f9a8d4'); eHair.addColorStop(1, '#ec4899')
        g.fillStyle = eHair
        g.beginPath(); g.moveTo(-28, -412); g.bezierCurveTo(-56, -340, -64, -240, -42, -158); g.quadraticCurveTo(0, -142, 46, -154); g.bezierCurveTo(68, -236, 58, -338, 28, -412); g.closePath(); g.fill()

        // 标志性水晶长弓（右侧斜弧）
        g.strokeStyle = 'rgba(249, 168, 212, 0.82)'; g.lineWidth = 3.4
        g.beginPath(); g.arc(24, -270, 74, -Math.PI * 0.42, Math.PI * 0.42); g.stroke()
        g.strokeStyle = 'rgba(255, 255, 255, 0.55)'; g.lineWidth = 1.1
        g.beginPath(); g.moveTo(42, -342); g.lineTo(42, -198); g.stroke()

        // 轻盈粉白不对称轻纱后裙摆
        const veilG = g.createLinearGradient(-70, -276, 70, -70)
        veilG.addColorStop(0, 'rgba(255, 241, 248, 0.72)'); veilG.addColorStop(1, 'rgba(244, 114, 182, 0.28)')
        g.fillStyle = veilG
        g.beginPath(); g.moveTo(-18, -276); g.bezierCurveTo(-68, -220, -84, -140, -62, -62); g.quadraticCurveTo(-30, -88, -14, -172); g.lineTo(18, -172); g.quadraticCurveTo(42, -96, 68, -72); g.bezierCurveTo(80, -146, 62, -222, 18, -276); g.closePath(); g.fill()

        // 九头身白丝大长腿
        const trL = () => {
          g.beginPath(); g.moveTo(-25, -216); g.bezierCurveTo(-28, -180, -24, -144, -20, -112)
          g.bezierCurveTo(-22, -80, -19, -44, -14, -12); g.lineTo(-6, -12)
          g.bezierCurveTo(-6, -44, -6, -80, -8, -112); g.bezierCurveTo(-4, -146, -2, -182, -2, -216); g.closePath()
        }
        const trR = () => {
          g.beginPath(); g.moveTo(3, -216); g.bezierCurveTo(4, -180, 5, -146, 5, -114)
          g.bezierCurveTo(8, -82, 14, -46, 21, -14); g.lineTo(29, -14)
          g.bezierCurveTo(27, -46, 22, -82, 18, -116); g.bezierCurveTo(22, -148, 25, -182, 23, -216); g.closePath()
        }
        const wsG = g.createLinearGradient(-26, -216, 26, -12)
        wsG.addColorStop(0, '#fce7f3'); wsG.addColorStop(0.45, '#ffffff'); wsG.addColorStop(1, '#fbcfe8')
        g.fillStyle = wsG; trL(); g.fill(); trR(); g.fill()
        // 粉白水晶高跟鞋
        g.fillStyle = '#f472b6'
        g.beginPath(); g.moveTo(-15, -13); g.lineTo(-6, -13); g.lineTo(-5, -1); g.lineTo(-24, -1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(20, -14); g.lineTo(29, -14); g.lineTo(35, -2); g.lineTo(19, -2); g.closePath(); g.fill()

        // 粉白妖精短礼服主身
        const dressG = g.createLinearGradient(-34, -342, 34, -206)
        dressG.addColorStop(0, '#ffffff'); dressG.addColorStop(0.5, '#fbcfe8'); dressG.addColorStop(1, '#f472b6')
        g.fillStyle = dressG
        g.beginPath(); g.moveTo(-18, -342); g.lineTo(-15, -276); g.lineTo(-42, -210); g.quadraticCurveTo(0, -198, 42, -210); g.lineTo(15, -276); g.lineTo(18, -342); g.closePath(); g.fill()
        // 胸口水晶菱钻
        g.fillStyle = '#e0f2fe'
        g.beginPath(); g.moveTo(0, -338); g.lineTo(5, -330); g.lineTo(0, -322); g.lineTo(-5, -330); g.closePath(); g.fill()

        // 头部 + 精灵尖耳 + 粉紫星眸 + 粉白刘海
        g.fillStyle = '#fff0ea'; g.fillRect(-5, -365, 10, 22)
        g.beginPath(); g.moveTo(-18, -396); g.lineTo(-32, -392); g.lineTo(-18, -384); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(18, -396); g.lineTo(32, -392); g.lineTo(18, -384); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(-19, -408); g.bezierCurveTo(-20, -384, -14, -368, 0, -364); g.bezierCurveTo(14, -368, 20, -384, 19, -408); g.bezierCurveTo(17, -428, -17, -428, -19, -408); g.closePath(); g.fill()
        for (const ex of [-8, 8]) {
          g.fillStyle = '#c084fc'; g.beginPath(); g.ellipse(ex, -390, 3.8, 4.5, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - 1.1, -392, 1.4, 0, Math.PI * 2); g.fill()
        }
        g.fillStyle = eHair
        g.beginPath(); g.moveTo(-25, -412); g.bezierCurveTo(-22, -445, 22, -445, 25, -412); g.lineTo(18, -395); g.lineTo(0, -400); g.lineTo(-18, -395); g.closePath(); g.fill()
        // 头顶粉白水晶发冠
        g.fillStyle = '#ffffff'
        g.beginPath(); g.moveTo(0, -448); g.lineTo(6, -434); g.lineTo(0, -426); g.lineTo(-6, -434); g.closePath(); g.fill()
        g.restore()
      }
      g.restore()
    }

    // 静态底色：顶部/底部光雾 + 31 套主题专属意境剪影画卷 + 四角暗角，尺寸/主题/明暗不变时直接复用
    function buildAmbientBase(viewW, viewH, dark, themeId, scenic) {
      const cfg = AMBIENT[themeId] || AMBIENT.winter
      // 底色光雾整体加重，让主题色更实、不再只是"透出来一层"
      const k = (dark ? 1 : 0.62) * 1.5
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
        // 升空尾迹（两段短线替代每帧线性渐变，零渐变对象分配）
        const p = age / riseT
        const y = cy + (1 - p) * 120
        const aTop = 0.78 * (1 - p * 0.4)
        ctx.lineWidth = 1.6
        ctx.strokeStyle = `rgba(255, 244, 214, ${aTop.toFixed(3)})`
        ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + 20); ctx.stroke()
        ctx.strokeStyle = `rgba(255, 224, 170, ${(aTop * 0.35).toFixed(3)})`
        ctx.beginPath(); ctx.moveTo(cx, y + 20); ctx.lineTo(cx, y + 44); ctx.stroke()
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
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = dark ? 0.38 : 0.24
        ctx.drawImage(getBlobSprite(moonHalo), mx - mr * 5, my - mr * 5, mr * 10, mr * 10)
        ctx.restore()
        // 月盘 + 月海 + 中秋玉兔离屏缓存，避免每帧新建径向渐变与 6 次路径绘制
        const mrBucket = Math.max(8, Math.round(mr))
        const moonKey = `${themeId}|${dark ? 1 : 0}|${mrBucket}`
        if (!state.moonCache || state.moonCache.key !== moonKey) {
          const pad = 4
          const size = mrBucket * 2 + pad * 2
          const mc = document.createElement('canvas')
          mc.width = mc.height = size
          const mg = mc.getContext('2d')
          const cxm = size / 2, cym = size / 2
          const moonDisc0 = themeId === 'halloween' ? 'rgba(246, 242, 255, 0.95)' : themeId === 'summer' ? 'rgba(238, 248, 255, 0.95)' : 'rgba(255, 250, 226, 0.95)'
          const moonDisc1 = themeId === 'halloween' ? 'rgba(206, 196, 240, 0.86)' : themeId === 'summer' ? 'rgba(196, 222, 245, 0.86)' : 'rgba(248, 232, 176, 0.88)'
          const disc = mg.createRadialGradient(cxm - mrBucket * 0.3, cym - mrBucket * 0.35, mrBucket * 0.1, cxm, cym, mrBucket)
          disc.addColorStop(0, moonDisc0)
          disc.addColorStop(1, moonDisc1)
          mg.fillStyle = disc
          mg.beginPath(); mg.arc(cxm, cym, mrBucket, 0, Math.PI * 2); mg.fill()
          const maria = [[-0.34, -0.22, 0.30], [0.18, -0.36, 0.18], [0.32, 0.16, 0.24], [-0.1, 0.34, 0.14]]
          mg.globalAlpha = dark ? 0.10 : 0.06
          mg.fillStyle = themeId === 'halloween' ? '#6b5aa0' : '#b9a05a'
          for (const [dx, dy, rr] of maria) {
            mg.beginPath(); mg.arc(cxm + dx * mrBucket, cym + dy * mrBucket, rr * mrBucket, 0, Math.PI * 2); mg.fill()
          }
          if (themeId === 'midautumn') {
            mg.globalAlpha = dark ? 0.20 : 0.13
            mg.fillStyle = '#8b6d28'
            mg.beginPath()
            mg.ellipse(cxm - mrBucket * 0.12, cym + mrBucket * 0.12, mrBucket * 0.19, mrBucket * 0.14, -0.3, 0, Math.PI * 2)
            mg.arc(cxm + mrBucket * 0.06, cym - mrBucket * 0.02, mrBucket * 0.11, 0, Math.PI * 2)
            mg.ellipse(cxm + mrBucket * 0.02, cym - mrBucket * 0.24, mrBucket * 0.04, mrBucket * 0.15, -0.22, 0, Math.PI * 2)
            mg.ellipse(cxm + mrBucket * 0.12, cym - mrBucket * 0.22, mrBucket * 0.04, mrBucket * 0.14, 0.18, 0, Math.PI * 2)
            mg.fill()
          }
          state.moonCache = { key: moonKey, canvas: mc, half: size / 2 }
        }
        ctx.drawImage(state.moonCache.canvas, mx - state.moonCache.half, my - state.moonCache.half)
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
            const palette = FIREWORK_PALETTES[themeId] || FIREWORK_PALETTES.newyear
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
    const STARFIELD_DENSITY = {
      qixi: 1, aurora: 0.85, midautumn: 0.45, winter: 0.25, independence: 0.55, carnival: 0.35,
      graduation: 0.3, dayofdead: 0.4, fathersday: 0.3, superbowl: 0.25,
      ghostfest: 0.5, dongzhi: 0.45, qingming: 0.15, lanternfest: 0.3, chongyang: 0.25,
    }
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
      easter: {
        dark: ['247, 168, 196', '168, 230, 201', '168, 200, 240', '245, 226, 160', '208, 184, 240'],
        light: ['206, 88, 132', '60, 158, 116', '78, 124, 196', '188, 146, 44', '140, 108, 196'],
      },
      stpatricks: {
        dark: ['134, 239, 172', '74, 222, 128', '255, 226, 140', '190, 246, 206', '160, 230, 180'],
        light: ['22, 132, 74', '21, 128, 61', '176, 120, 20', '30, 140, 86', '36, 120, 68'],
      },
      independence: {
        dark: ['255, 180, 180', '190, 214, 255', '248, 246, 255', '255, 222, 222', '176, 206, 255'],
        light: ['186, 40, 52', '40, 80, 186', '34, 58, 120', '192, 116, 116', '78, 108, 196'],
      },
      oktoberfest: {
        dark: ['255, 238, 196', '226, 180, 90', '198, 224, 248', '246, 214, 150', '210, 232, 255'],
        light: ['172, 118, 26', '148, 94, 20', '58, 108, 168', '182, 136, 48', '78, 118, 178'],
      },
      thanksgiving: {
        dark: ['230, 161, 92', '214, 124, 72', '246, 198, 132', '196, 104, 60', '232, 176, 104'],
        light: ['168, 88, 24', '148, 68, 24', '182, 122, 42', '130, 62, 24', '192, 138, 58'],
      },
      carnival: {
        dark: ['232, 121, 249', '253, 224, 71', '134, 239, 172', '244, 164, 96', '190, 200, 255'],
        light: ['162, 28, 175', '158, 118, 10', '22, 132, 74', '184, 82, 24', '68, 88, 188'],
      },
      superbowl: {
        dark: ['150, 240, 190', '255, 236, 170', '236, 246, 255', '214, 120, 74', '176, 232, 205'],
        light: ['22, 128, 61', '176, 124, 32', '30, 64, 110', '150, 78, 36', '36, 120, 80'],
      },
      aprilfools: {
        dark: ['255, 148, 172', '253, 224, 71', '150, 200, 246', '134, 239, 172', '255, 196, 150'],
        light: ['190, 18, 60', '176, 124, 32', '40, 90, 170', '22, 128, 61', '186, 84, 26'],
      },
      mothersday: {
        dark: ['255, 186, 202', '255, 208, 220', '255, 170, 190', '255, 228, 236', '250, 196, 214'],
        light: ['194, 24, 91', '214, 62, 110', '178, 30, 86', '226, 110, 140', '160, 24, 78'],
      },
      fathersday: {
        dark: ['150, 178, 214', '186, 206, 236', '255, 224, 168', '132, 158, 196', '210, 224, 244'],
        light: ['47, 75, 110', '62, 92, 132', '176, 124, 32', '84, 110, 146', '38, 62, 96'],
      },
      graduation: {
        dark: ['126, 200, 250', '253, 224, 71', '186, 220, 250', '255, 226, 150', '150, 196, 240'],
        light: ['2, 132, 199', '202, 138, 4', '14, 116, 176', '176, 124, 32', '40, 150, 190'],
      },
      dayofdead: {
        dark: ['250, 178, 74', '255, 214, 140', '198, 168, 246', '246, 240, 255', '226, 150, 96'],
        light: ['196, 112, 26', '176, 84, 20', '109, 40, 217', '120, 100, 150', '160, 90, 24'],
      },
      lanternfest: {
        dark: ['255, 206, 122', '255, 168, 120', '255, 232, 176', '246, 138, 96', '252, 216, 150'],
        light: ['196, 108, 20', '192, 84, 40', '206, 138, 40', '176, 62, 32', '210, 156, 60'],
      },
      qingming: {
        dark: ['150, 226, 208', '190, 232, 216', '128, 208, 190', '222, 240, 230', '110, 190, 176'],
        light: ['24, 122, 110', '46, 118, 102', '32, 138, 124', '70, 108, 96', '28, 104, 94'],
      },
      dragonboat: {
        dark: ['130, 224, 244', '255, 186, 142', '198, 240, 250', '150, 226, 172', '255, 214, 180'],
        light: ['14, 116, 144', '176, 84, 32', '30, 108, 132', '22, 120, 84', '150, 78, 30'],
      },
      ghostfest: {
        dark: ['168, 190, 255', '255, 226, 168', '132, 156, 240', '226, 232, 255', '255, 200, 140'],
        light: ['55, 48, 163', '176, 124, 32', '70, 62, 180', '96, 104, 176', '150, 108, 30'],
      },
      chongyang: {
        dark: ['255, 228, 140', '250, 206, 110', '255, 240, 190', '236, 186, 96', '214, 160, 80'],
        light: ['168, 122, 18', '150, 104, 14', '186, 142, 40', '132, 92, 16', '196, 156, 62'],
      },
      dongzhi: {
        dark: ['190, 202, 255', '150, 166, 246', '232, 238, 255', '255, 226, 176', '172, 186, 250'],
        light: ['67, 56, 202', '58, 50, 170', '80, 70, 210', '176, 124, 32', '96, 88, 196'],
      },
      tokyonight: {
        dark: ['122, 162, 247', '187, 154, 247', '125, 207, 255', '158, 206, 106', '192, 202, 245'],
        light: ['52, 84, 138', '90, 74, 120', '22, 103, 117', '72, 94, 48', '86, 90, 110'],
      },
      catppuccin: {
        dark: ['203, 166, 247', '245, 194, 231', '148, 226, 213', '137, 180, 250', '250, 179, 135'],
        light: ['136, 57, 239', '234, 118, 203', '23, 146, 153', '30, 102, 245', '254, 100, 11'],
      },
      oled: {
        dark: ['56, 189, 248', '125, 211, 252', '186, 230, 253', '148, 163, 184', '56, 189, 248'],
        light: ['2, 132, 199', '3, 105, 161', '14, 165, 233', '71, 85, 105', '2, 132, 199'],
      },
      inkwash: {
        dark: ['203, 213, 225', '148, 163, 184', '100, 116, 139', '226, 232, 240', '180, 192, 206'],
        light: ['51, 65, 85', '71, 85, 105', '100, 116, 139', '30, 41, 59', '120, 132, 148'],
      },
      rem: {
        dark: ['125, 211, 252', '86, 184, 255', '244, 114, 182', '224, 242, 254', '186, 230, 253'],
        light: ['2, 132, 199', '14, 165, 233', '219, 39, 119', '56, 189, 248', '244, 114, 182'],
      },
      ram: {
        dark: ['253, 164, 175', '251, 113, 133', '110, 231, 183', '255, 228, 236', '125, 211, 252'],
        light: ['225, 29, 72', '244, 63, 94', '16, 185, 129', '251, 113, 133', '2, 132, 199'],
      },
      remram: {
        dark: ['125, 211, 252', '251, 113, 133', '196, 181, 253', '255, 228, 236', '186, 230, 253'],
        light: ['2, 132, 199', '225, 29, 72', '124, 58, 237', '56, 189, 248', '244, 63, 94'],
      },
      miku: {
        dark: ['45, 212, 191', '94, 234, 212', '244, 63, 94', '204, 251, 241', '56, 189, 248'],
        light: ['13, 148, 136', '20, 184, 166', '225, 29, 72', '2, 132, 199', '15, 118, 110'],
      },
      raiden: {
        dark: ['192, 132, 252', '168, 85, 247', '244, 114, 182', '250, 204, 21', '233, 213, 255'],
        light: ['147, 51, 234', '126, 34, 206', '219, 39, 119', '180, 130, 16', '168, 85, 247'],
      },
      frieren: {
        dark: ['147, 197, 253', '191, 219, 254', '253, 224, 71', '241, 245, 249', '96, 165, 250'],
        light: ['37, 99, 235', '59, 130, 246', '202, 138, 4', '71, 85, 105', '29, 78, 216'],
      },
      nier2b: {
        dark: ['241, 245, 249', '203, 213, 225', '148, 163, 184', '248, 250, 252', '180, 192, 208'],
        light: ['51, 65, 85', '71, 85, 105', '100, 116, 139', '30, 41, 59', '120, 132, 148'],
      },
      elysia: {
        dark: ['249, 168, 212', '244, 114, 182', '224, 242, 254', '216, 180, 254', '255, 241, 248'],
        light: ['219, 39, 119', '236, 72, 153', '147, 51, 234', '244, 114, 182', '190, 24, 93'],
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
      easter: 'egg',
      stpatricks: 'clover',
      independence: 'star',
      thanksgiving: 'leaf',
      carnival: 'confetti',
      oktoberfest: 'wheat',
      superbowl: 'football',
      aprilfools: 'confetti',
      mothersday: 'carnation',
      fathersday: 'tie',
      graduation: 'cap',
      dayofdead: 'marigold',
      lanternfest: 'lantern',
      qingming: 'kite',
      dragonboat: 'zongzi',
      ghostfest: 'riverLantern',
      chongyang: 'chrysanthemum',
      dongzhi: 'dumpling',
    }
    // 顶边装饰需要动画的主题（其余只在积雪/尺寸变化时重绘）
    const ANIMATED_TOP = new Set([
      'christmas', 'halloween', 'lunar', 'summer', 'newyear', 'valentine', 'midautumn', 'qixi', 'aurora', 'plumrain',
      'easter', 'stpatricks', 'independence', 'oktoberfest', 'thanksgiving', 'carnival',
      'superbowl', 'aprilfools', 'mothersday', 'fathersday', 'graduation', 'dayofdead',
      'lanternfest', 'qingming', 'dragonboat', 'ghostfest', 'chongyang', 'dongzhi',
    ])
    // 顶边小彩灯配色（圣诞有自己的彩灯画法，这张表供其它节日复用）
    const TOP_BULBS = {
      easter: ['247, 168, 196', '168, 230, 201', '208, 184, 240', '245, 226, 160'],
      carnival: ['232, 121, 249', '253, 224, 71', '134, 239, 172', '244, 164, 96'],
      independence: ['255, 158, 158', '234, 242, 255', '120, 168, 240', '255, 214, 214'],
      stpatricks: ['134, 239, 172', '253, 224, 71', '110, 234, 158', '255, 226, 140'],
      thanksgiving: ['230, 161, 92', '255, 214, 150', '214, 124, 72', '246, 198, 132'],
      superbowl: ['170, 244, 198', '255, 244, 214', '150, 200, 246', '214, 120, 74'],
      aprilfools: ['255, 148, 172', '253, 224, 71', '150, 200, 246', '134, 239, 172'],
      mothersday: ['255, 186, 202', '255, 214, 224', '255, 170, 190', '255, 232, 238'],
      fathersday: ['150, 178, 214', '210, 224, 244', '255, 224, 168', '132, 158, 196'],
      graduation: ['126, 200, 250', '253, 224, 71', '186, 220, 250', '255, 226, 150'],
      dayofdead: ['250, 178, 74', '255, 214, 140', '198, 168, 246', '246, 240, 255'],
      lanternfest: ['255, 206, 122', '255, 168, 120', '255, 232, 176', '246, 138, 96'],
      qingming: ['150, 226, 208', '222, 240, 230', '128, 208, 190', '190, 232, 216'],
      dragonboat: ['130, 224, 244', '255, 186, 142', '198, 240, 250', '150, 226, 172'],
      ghostfest: ['168, 190, 255', '255, 226, 168', '132, 156, 240', '226, 232, 255'],
      chongyang: ['255, 228, 140', '250, 206, 110', '255, 240, 190', '236, 186, 96'],
      dongzhi: ['190, 202, 255', '150, 166, 246', '232, 238, 255', '255, 226, 176'],
    }

    // 粒子绘制器 (ctx, f, alpha, near, tSec, palette, dark, baseTransform)
    const PARTICLE_DRAWERS = {
      winter(g, f, a, near, t, pal, dark, base) {
        const rgb = dark ? '238, 246, 255' : '148, 180, 214'
        if (f.k === 'crystal') {
          const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + f.phase * 2)
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, '214, 232, 255', a * tw * 0.9, base)
        } else if (f.k === 'dust') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.1), f.x, f.y, a * 0.7, base)
        } else if (f.k === 'flurry') {
          // 急雪：细长斜线 + 尾端渐隐的第二段
          const len = 13 + f.r * 7
          g.strokeStyle = strokeColor(rgb)
          g.globalAlpha = clamp01(a * 0.6)
          g.lineWidth = Math.max(0.55, f.r * 0.34)
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.lineTo(f.x - len * 0.34, f.y + len)
          g.stroke()
          g.globalAlpha = clamp01(a * 0.3)
          g.lineWidth = Math.max(0.4, f.r * 0.22)
          g.beginPath()
          g.moveTo(f.x - len * 0.34, f.y + len)
          g.lineTo(f.x - len * 0.58, f.y + len * 1.68)
          g.stroke()
        } else if (f.layer >= 1 && f.variant >= 2) {
          drawFlakeAt(g, f.x, f.y, f.r * 1.35, f.rot, rgb, a * 0.92, f.variant % 2, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 0.95), f.x, f.y, a * 0.85, base)
        }
      },
      christmas(g, f, a, near, t, pal, dark, base) {
        const rgb = dark ? '242, 248, 255' : '152, 182, 214'
        if (f.k === 'ornament') {
          // 彩球：外圈柔光 + 球体 + 顶部小挂钩
          const ball = dark ? ['236, 96, 96', '250, 204, 120', '134, 209, 172'][f.variant % 3] : ['186, 40, 48', '182, 128, 26', '34, 120, 86'][f.variant % 3]
          drawGlowAt(g, getGlowSprite(ball, f.r * 2.0), f.x, f.y, a * 0.2, base)
          drawGlowAt(g, getGlowSprite(ball, f.r * 0.95), f.x, f.y, a * 0.95, base)
          g.globalAlpha = clamp01(a * 0.6)
          g.strokeStyle = 'rgba(226, 232, 244, 0.8)'
          g.lineWidth = Math.max(0.5, f.r * 0.1)
          g.beginPath()
          g.moveTo(f.x, f.y - f.r * 0.85)
          g.lineTo(f.x, f.y - f.r * 1.35)
          g.stroke()
        } else if (f.k === 'star') {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.0 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, '255, 244, 206', a * tw * 0.9, base)
        } else if (f.k === 'warm') {
          const warm = dark ? PARTICLE_PALETTES.christmasWarm.dark : PARTICLE_PALETTES.christmasWarm.light
          const tw = 0.6 + 0.4 * Math.sin(t * 1.4 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(warm[f.variant % warm.length], f.r * (0.9 + tw * 0.5)), f.x, f.y, a * tw * 0.8, base)
        } else if (f.k === 'flake' || (f.k === undefined && f.layer >= 1 && f.variant === 2)) {
          drawFlakeAt(g, f.x, f.y, f.r * 1.3, f.rot, rgb, a * 0.9, f.variant % 2, base)
        } else if (f.k === undefined) {
          if (f.variant <= 2) drawGlowAt(g, getGlowSprite(rgb, f.r * 0.92), f.x, f.y, a * 0.82, base)
          else {
            const warm = dark ? PARTICLE_PALETTES.christmasWarm.dark : PARTICLE_PALETTES.christmasWarm.light
            drawGlowAt(g, getGlowSprite(warm[(f.variant - 3) % warm.length], f.r * 0.9), f.x, f.y, a * 0.72, base)
          }
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 0.92), f.x, f.y, a * 0.82, base)
        }
      },
      halloween(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'bat' || (f.k === undefined && f.vy < 0 && f.r > 4.2)) {
          drawTinyBat(g, f.x, f.y, f.r, t * 7 + f.phase, dark, a * 0.85)
        } else if (f.k === 'mist') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 2.2), f.x, f.y, a * 0.42, base)
        } else if (f.k === 'ember') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 3))
          drawGlowAt(g, getGlowSprite('255, 190, 110', f.r * (1.0 + tw * 0.5)), f.x, f.y, a * tw, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 0.9), f.x, f.y, a * 0.78, base)
        }
      },
      sakura(g, f, a, near, t, pal, dark, base_) {
        const rgb = pal[f.variant]
        if (f.k === 'bloom') {
          // 整朵五瓣樱花走离屏精灵：从每帧 5 次 save/restore 降为 1 次
          drawShapeAt(g, 'sakuraBloom', f.x, f.y, f.r * 1.15, f.phase * 0.25 + f.rot * 0.25, 0.9, rgb, a * 0.72, base_)
        } else if (f.k === 'pollen') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.6 + f.phase * 2))
          drawGlowAt(g, getGlowSprite('255, 236, 244', f.r), f.x, f.y, a * tw, base_)
        } else if (f.k === 'wisp') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r, f.rot, 0.3 + 0.7 * Math.abs(Math.cos(t * 2.4 + f.phase)), rgb, a * 0.8, base_)
        } else {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(t * 1.2 + f.phase)), rgb, a * 0.88, base_)
        }
      },
      summer(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.5 + f.phase * 2))
        if (f.k === 'firefly') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 2.2), f.x, f.y, a * pulse * 0.22, base)
          drawGlowAt(g, getGlowSprite('255, 250, 200', f.r * 0.6), f.x, f.y, (a + near * 0.3) * pulse * 0.9, base)
        } else if (f.k === 'haze') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.6), f.x, f.y, a * 0.35, base)
        } else if (f.k === 'dew') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.6 + pulse * 0.5), 0, 1, '236, 255, 214', a * pulse * 0.8, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.85 + pulse * 0.35)), f.x, f.y, (a + near * 0.3) * pulse * 0.85, base)
        }
      },
      autumn(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'seed') {
          const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + f.phase * 2)
          drawGlowAt(g, getGlowSprite('255, 236, 200', f.r * 1.2), f.x, f.y, a * tw * 0.8, base)
        } else if (f.k === 'gust') {
          // 被风卷起的叶：拖一条短尾
          g.globalAlpha = clamp01(a * 0.4)
          g.strokeStyle = strokeColor(rgb)
          g.lineWidth = Math.max(0.8, f.r * 0.4)
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.lineTo(f.x - f.r * 3.2, f.y - f.r * 0.9)
          g.stroke()
          drawShapeAt(g, 'leaf', f.x, f.y, f.r, f.rot, 0.4 + 0.6 * Math.abs(Math.cos(t * 2.2 + f.phase)), rgb, a * 0.86, base)
        } else {
          drawShapeAt(g, 'leaf', f.x, f.y, f.r, f.rot, 0.46 + 0.54 * Math.abs(Math.cos(t * 1.1 + f.phase)), rgb, a * 0.88, base)
        }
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
        if (f.k === 'heart') {
          const pulse = 0.86 + 0.14 * Math.sin(t * 1.4 + f.phase * 2)
          drawShapeAt(g, 'heart', f.x, f.y, f.r * 0.82 * pulse, Math.sin(t * 0.9 + f.phase) * 0.35, 1, pal[f.variant], a * 0.82, base)
        } else if (f.k === 'petal') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(t * 1.0 + f.phase)), pal[f.variant], a * 0.78, base)
        } else if (f.k === 'spark') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.0 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        } else if (f.k === 'glow') {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r), f.x, f.y, a * 0.7, base)
        } else if (f.variant <= 2) {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.52 + 0.48 * Math.abs(Math.cos(t * 1.0 + f.phase)), pal[f.variant], a * 0.82, base)
        } else {
          const pulse = 0.86 + 0.14 * Math.sin(t * 1.4 + f.phase * 2)
          drawShapeAt(g, 'heart', f.x, f.y, f.r * 0.82 * pulse, Math.sin(t * 0.9 + f.phase) * 0.35, 1, pal[f.variant], a * 0.78, base)
        }
      },
      midautumn(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'osmanthus' || (f.k === undefined && f.layer >= 1)) {
          drawShapeAt(g, 'osmanthus', f.x, f.y, f.r * 1.1, f.rot, 1, pal[f.variant], a * 0.86, base)
        } else if (f.k === 'moonlit') {
          drawGlowAt(g, getGlowSprite('255, 248, 214', f.r * 1.8), f.x, f.y, a * 0.4, base)
        } else {
          const pulse = 0.55 + 0.45 * Math.sin(t * 1.2 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * pulse * 0.75, base)
        }
      },
      lunar(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'ember') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 3))
          drawGlowAt(g, getGlowSprite('255, 206, 140', f.r * (1.0 + tw * 0.5)), f.x, f.y, a * tw, base)
        } else if (f.k === 'confetti') {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r, f.rot, 0.25 + 0.75 * Math.abs(Math.cos(t * 2.2 + f.phase)), rgb, a * 0.92, base)
        } else if (f.k === 'plum') {
          drawShapeAt(g, 'plum', f.x, f.y, f.r, f.rot * 0.5, 0.75 + 0.25 * Math.abs(Math.cos(t * 1.1 + f.phase)), '255, 214, 232', a * 0.86, base)
        } else if (f.k === 'gold') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * 0.9, 0, 1, rgb, a * 0.8, base)
        } else {
          const tw = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + f.phase * 2))
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.9 + tw * 0.35)), f.x, f.y, a * (0.7 + tw * 0.35), base)
        }
      },
      qixi(g, f, a, near, t, pal, dark, base) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.1 + f.phase * 2.6))
        if (f.k === 'spark') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        } else if (f.k === 'veil') {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 2.2), f.x, f.y, a * 0.45, base)
        } else if (f.layer === 2 && f.variant >= 3 && f.k === undefined) {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.8 + tw * 0.45)), f.x, f.y, a * tw * 0.8, base)
        }
        if (f.layer === 2 && f.k === 'star') drawSkyBridge(g, f.x, f.y + f.r * 3.2, f.r * 0.8, pal[0], a * 0.22)
      },
      aurora(g, f, a, near, t, pal, dark, base) {
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.9 + f.phase * 2.2))
        const rgb = pal[f.variant]
        if (f.k === 'glint') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.6 + tw * 0.6), 0, 1, '214, 244, 255', a * tw * 0.85, base)
        } else if (f.k === 'snow') {
          drawFlakeAt(g, f.x, f.y, f.r * 1.1, f.rot, '226, 244, 255', a * 0.6, 0, base)
        } else if (f.k === 'veil') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 2.4), f.x, f.y, a * 0.5, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.9 + tw * 0.5)), f.x, f.y, (a * tw + near * 0.35) * 0.85, base)
        }
      },
      plumrain(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'mist') {
          drawGlowAt(g, getGlowSprite('186, 230, 253', f.r * 1.8), f.x, f.y, a * 0.42, base)
        } else if (f.k === 'petal') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r, f.rot, 0.45 + 0.55 * Math.abs(Math.cos(t * 1.3 + f.phase)), '226, 236, 224', a * 0.7, base)
        } else {
          // 雨丝是均匀色描边：用绝对 alpha + 缓存的颜色串，省掉 save/restore 与每粒子的 rgba 拼接
          g.globalAlpha = clamp01(a * 0.9)
          g.strokeStyle = strokeColor(rgb)
          g.lineWidth = Math.max(0.7, f.r * (f.k === 'drop' ? 0.62 : 0.42))
          const len = (f.k === 'drop' ? 16 : 10) + f.layer * 6
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.lineTo(f.x - len * 0.30, f.y + len)
          g.stroke()
        }
      },
      easter(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'egg' || (f.k === undefined && f.layer >= 1)) {
          drawShapeAt(g, 'egg', f.x, f.y, f.r * 1.05, f.rot, 0.74 + 0.26 * Math.abs(Math.cos(f.rot * 0.9 + t * 0.8)), pal[f.variant], a * 0.9, base)
        } else if (f.k === 'petal') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.95, f.rot, 0.5 + 0.5 * Math.abs(Math.cos(t * 1.2 + f.phase)), pal[f.variant], a * 0.78, base)
        } else if (f.k === 'spark') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.0 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, '255, 244, 214', a * tw * 0.85, base)
        } else {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.1 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.95), f.x, f.y, a * (0.5 + pulse * 0.45), base)
        }
      },
      stpatricks(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'clover' || (f.k === undefined && f.layer >= 1)) {
          drawShapeAt(g, 'clover', f.x, f.y, f.r, f.rot, 0.6 + 0.4 * Math.abs(Math.cos(t * 1.1 + f.phase)), pal[f.variant], a * 0.88, base)
        } else if (f.k === 'coin') {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 + f.phase * 2))
          drawGlowAt(g, getGlowSprite('253, 224, 120', f.r * (0.9 + tw * 0.4)), f.x, f.y, a * tw * 0.9, base)
        } else if (f.k === 'spark') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * 0.9, 0, 1, '255, 246, 200', a * 0.8, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.95), f.x, f.y, a * 0.8, base)
        }
      },
      independence(g, f, a, near, t, pal, dark, base) {
        if (f.vy < 0) {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        } else if (f.layer >= 1) {
          drawShapeAt(g, 'star', f.x, f.y, f.r * 0.9, f.rot * 0.5, 0.7 + 0.3 * Math.abs(Math.cos(f.rot + t)), pal[f.variant], a * 0.9, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.75, base)
        }
      },
      oktoberfest(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'foam' || (f.k === undefined && f.vy < 0)) {
          const pulse = 0.55 + 0.45 * Math.sin(t * 1.6 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * (0.9 + pulse * 0.35)), f.x, f.y, a * (0.55 + pulse * 0.4), base)
        } else if (f.k === 'spark') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * 0.9, 0, 1, '255, 246, 214', a * 0.8, base)
        } else if (f.k === 'dust') {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r), f.x, f.y, a * 0.7, base)
        } else {
          drawShapeAt(g, 'wheat', f.x, f.y, f.r * 1.1, f.rot * 0.6, 0.85 + 0.15 * Math.abs(Math.cos(t * 1.2 + f.phase)), pal[f.variant], a * 0.8, base)
        }
      },
      thanksgiving(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'leaf' || (f.k === undefined && f.layer >= 1)) {
          drawShapeAt(g, 'leaf', f.x, f.y, f.r, f.rot, 0.5 + 0.5 * Math.abs(Math.cos(t * 1.05 + f.phase)), pal[f.variant], a * 0.88, base)
        } else if (f.k === 'wheat') {
          drawShapeAt(g, 'wheat', f.x, f.y, f.r * 1.1, f.rot * 0.5, 0.85 + 0.15 * Math.abs(Math.cos(t * 1.2 + f.phase)), pal[f.variant], a * 0.85, base)
        } else if (f.k === 'spark') {
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * 0.9, 0, 1, '255, 238, 196', a * 0.8, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.7, base)
        }
      },
      carnival(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'confetti' || (f.k === undefined && f.variant % 2 === 0)) {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r * 1.1, f.rot, 0.3 + 0.7 * Math.abs(Math.cos(t * 2.4 + f.phase)), pal[f.variant], a * 0.92, base)
        } else if (f.k === 'feather' || f.k === undefined) {
          drawShapeAt(g, 'feather', f.x, f.y, f.r * 1.15, Math.sin(t * 0.9 + f.phase) * 0.6, 0.8 + 0.2 * Math.abs(Math.cos(t * 1.3 + f.phase)), pal[f.variant], a * 0.78, base)
        } else if (f.k === 'streamer') {
          g.globalAlpha = clamp01(a * 0.75)
          g.strokeStyle = strokeColor(pal[f.variant])
          g.lineWidth = Math.max(1, f.r * 0.6)
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.quadraticCurveTo(f.x + Math.cos(f.rot) * f.r * 2.4, f.y + Math.sin(f.rot) * f.r * 2.4, f.x + Math.cos(f.rot) * f.r * 4.2, f.y + Math.sin(f.rot) * f.r * 4.2)
          g.stroke()
        } else {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.2 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, pal[f.variant], a * tw * 0.85, base)
        }
      },
      superbowl(g, f, a, near, t, pal, dark, base) {
        if (f.vy > 0 && f.r > 5) {
          drawShapeAt(g, 'football', f.x, f.y, f.r, f.rot, 1, pal[3], a * 0.9, base)
        } else if (f.vy < 0) {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r * 1.1, f.rot, 0.3 + 0.7 * Math.abs(Math.cos(t * 2.2 + f.phase)), pal[f.variant], a * 0.92, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.8, base)
        }
      },
      aprilfools(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'confetti' || (f.k === undefined && f.variant % 2 === 0)) {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r * 1.1, f.rot, 0.25 + 0.75 * Math.abs(Math.cos(t * 2.8 + f.phase)), pal[f.variant], a * 0.92, base)
        } else if (f.k === 'streamer') {
          g.globalAlpha = clamp01(a * 0.75)
          g.strokeStyle = strokeColor(pal[f.variant])
          g.lineWidth = Math.max(1, f.r * 0.55)
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.quadraticCurveTo(f.x + Math.cos(f.rot) * f.r * 2.6, f.y + Math.sin(f.rot) * f.r * 2.6, f.x + Math.cos(f.rot) * f.r * 4.4, f.y + Math.sin(f.rot) * f.r * 4.4)
          g.stroke()
        } else if (f.k === 'glow') {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r), f.x, f.y, a * 0.72, base)
        } else {
          const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 2)
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.4), 0, 1, pal[f.variant], a * tw * 0.85, base)
        }
      },
      mothersday(g, f, a, near, t, pal, dark, base) {
        if (f.k === 'carnation' || (f.k === undefined && f.layer >= 1)) {
          drawShapeAt(g, 'carnation', f.x, f.y, f.r, f.rot * 0.6, 0.7 + 0.3 * Math.abs(Math.cos(t * 0.9 + f.phase)), pal[f.variant], a * 0.88, base)
        } else if (f.k === 'petal') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.5 + 0.5 * Math.abs(Math.cos(t * 1.2 + f.phase)), pal[f.variant], a * 0.74, base)
        } else if (f.k === 'glow' || f.k === 'dust') {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.0 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.95), f.x, f.y, a * (0.45 + pulse * 0.45), base)
        } else {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.0 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.95), f.x, f.y, a * (0.45 + pulse * 0.45), base)
        }
      },
      fathersday(g, f, a, near, t, pal, dark, base) {
        if (f.vy > 0 && f.r > 3.2 && f.variant !== 4) {
          drawShapeAt(g, 'tie', f.x, f.y, f.r * 1.05, f.rot, 1, pal[f.variant], a * 0.88, base)
        } else if (f.variant === 4) {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + f.phase * 2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.4), 0, 1, pal[2], a * tw * 0.8, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.72, base)
        }
      },
      graduation(g, f, a, near, t, pal, dark, base) {
        if (f.vy < 0) {
          drawShapeAt(g, 'cap', f.x, f.y, f.r * 1.1, Math.sin(t * 1.1 + f.phase) * 0.5, 0.8 + 0.2 * Math.abs(Math.cos(t * 1.4 + f.phase)), pal[f.variant], a * 0.92, base)
        } else if (f.layer >= 1) {
          drawShapeAt(g, 'confetti', f.x, f.y, f.r * 1.05, f.rot, 0.3 + 0.7 * Math.abs(Math.cos(t * 2.2 + f.phase)), pal[f.variant], a * 0.88, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.7, base)
        }
      },
      dayofdead(g, f, a, near, t, pal, dark, base) {
        if (f.vy < 0) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.5 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.95), f.x, f.y, a * (0.5 + pulse * 0.45), base)
        } else if (f.layer >= 1) {
          drawShapeAt(g, 'marigold', f.x, f.y, f.r, f.rot, 0.75 + 0.25 * Math.abs(Math.cos(t * 1.1 + f.phase)), pal[f.variant], a * 0.9, base)
        } else {
          drawGlowAt(g, getGlowSprite(pal[f.variant], f.r * 0.9), f.x, f.y, a * 0.72, base)
        }
      },
      lanternfest(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'sky' || f.k === 'lamp') {
          // 灯体外垫一层柔光晕；sky 保留灯口亮芯，lamp 省去额外微小光点绘制降低每帧开销
          const halo = f.k === 'sky' ? 2.4 : 1.85
          drawGlowAt(g, getGlowSprite('255, 214, 150', Math.round(f.r * halo)), f.x, f.y, a * 0.22, base)
          drawShapeAt(g, 'lantern', f.x, f.y, f.r, Math.sin(t * 0.7 + f.phase) * 0.22, 0.82 + 0.18 * Math.abs(Math.cos(t * 1.1 + f.phase)), rgb, a * 1.05, base)
          if (f.k === 'sky') {
            drawGlowAt(g, getGlowSprite('255, 246, 214', Math.max(1, Math.round(f.r * 0.35))), f.x, f.y - f.r * 1.08, a * 0.52, base)
          }
        } else if (f.k === 'ember') {
          const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.6 + f.phase * 3))
          drawGlowAt(g, getGlowSprite('255, 236, 190', f.r * (1.0 + tw * 0.5)), f.x, f.y, a * tw, base)
        } else {
          const tw = 0.5 + 0.5 * Math.sin(t * 1.8 + f.phase * 2)
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.45), 0, 1, rgb, a * (0.55 + tw * 0.45), base)
        }
      },
      qingming(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'kite') {
          // 风筝线：从纸鸢斜斜拉向地面，线细到几乎看不见
          g.globalAlpha = clamp01(a * 0.3)
          g.strokeStyle = strokeColor(rgb)
          g.lineWidth = 0.7
          g.beginPath()
          g.moveTo(f.x, f.y + f.r * 1.1)
          g.quadraticCurveTo(f.x - f.r * 8, f.y + f.r * 16, f.x - f.r * 15, f.y + f.r * 30)
          g.stroke()
          g.globalAlpha = 1
          drawShapeAt(g, 'kite', f.x, f.y, f.r * 1.1, Math.sin(t * 0.55 + f.phase) * 0.38, 0.9 + 0.1 * Math.abs(Math.cos(t * 0.8 + f.phase)), rgb, a * 0.95, base)
        } else if (f.k === 'swallow') {
          const flap = Math.sin(t * 7 + f.phase)
          drawShapeAt(g, 'swallow', f.x, f.y, f.r * 1.2, -0.1 + flap * 0.08, 0.72 + 0.28 * Math.abs(flap), rgb, a * 0.92, base)
        } else if (f.k === 'petal') {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 0.9, f.rot, 0.5 + 0.5 * Math.abs(Math.cos(t * 1.1 + f.phase)), rgb, a * 0.74, base)
        } else {
          // 细雨：与梅雨同款细条描边，省掉每粒子的路径与渐变
          g.globalAlpha = clamp01(a * 0.85)
          g.strokeStyle = strokeColor(rgb)
          g.lineWidth = Math.max(0.7, f.r * 0.4)
          const len = 9 + f.layer * 5
          g.beginPath()
          g.moveTo(f.x, f.y)
          g.lineTo(f.x - len * 0.26, f.y + len)
          g.stroke()
        }
      },
      dragonboat(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'spray') {
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.9 + pulse * 0.4)), f.x, f.y, a * (0.5 + pulse * 0.45), base)
        } else if (f.k === 'leaf') {
          drawShapeAt(g, 'leaf', f.x, f.y, f.r * 1.05, f.rot, 0.45 + 0.55 * Math.abs(Math.cos(t * 1.3 + f.phase)), rgb, a * 0.86, base)
        } else if (f.k === 'zongzi') {
          drawShapeAt(g, 'zongzi', f.x, f.y, f.r * 1.05, Math.sin(t * 0.8 + f.phase) * 0.3, 0.82 + 0.18 * Math.abs(Math.cos(t * 1.0 + f.phase)), rgb, a * 0.94, base)
        } else {
          const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + f.phase * 3)
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.35), 0, 1, rgb, a * tw * 0.8, base)
        }
      },
      ghostfest(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'lotus') {
          const flick = 0.72 + 0.28 * Math.sin(t * 1.7 + f.phase * 3)
          drawGlowAt(g, getGlowSprite('190, 210, 255', f.r * 2.4), f.x, f.y, a * 0.3, base)
          drawShapeAt(g, 'lotusLantern', f.x, f.y, f.r * 1.15, Math.sin(t * 0.6 + f.phase) * 0.16, 0.92, rgb, a * flick * 0.95, base)
          // 水面倒影：灯下一道竖向柔光
          drawGlowAt(g, getGlowSprite('255, 226, 168', f.r * 1.5), f.x, f.y + f.r * 1.9, a * 0.16, base)
        } else if (f.k === 'river') {
          const flick = 0.78 + 0.22 * Math.sin(t * 2.2 + f.phase * 3)
          drawShapeAt(g, 'riverLantern', f.x, f.y, f.r * 1.05, Math.sin(t * 0.7 + f.phase) * 0.14, 0.9, rgb, a * flick * 0.9, base)
        } else if (f.k === 'mist') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 3.2), f.x, f.y, a * 0.5, base)
        } else {
          const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.4 + f.phase * 2))
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.85 + tw * 0.4)), f.x, f.y, a * tw * 0.85, base)
        }
      },
      chongyang(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'goose') {
          const flap = Math.sin(t * 4.2 + f.phase)
          drawShapeAt(g, 'goose', f.x, f.y, f.r * 1.35, -0.05, 0.66 + 0.34 * Math.abs(flap), rgb, a * 0.82, base)
        } else if (f.k === 'bloom') {
          drawShapeAt(g, 'chrysanthemum', f.x, f.y, f.r, f.rot * 0.4, 0.78 + 0.22 * Math.abs(Math.cos(t * 0.8 + f.phase)), rgb, a * 0.94, base)
        } else if (f.k === 'redleaf') {
          drawShapeAt(g, 'leaf', f.x, f.y, f.r * 0.95, f.rot, 0.46 + 0.54 * Math.abs(Math.cos(t * 1.2 + f.phase)), rgb, a * 0.86, base)
        } else {
          drawShapeAt(g, 'sakura', f.x, f.y, f.r * 1.05, f.rot, 0.55 + 0.45 * Math.abs(Math.cos(t * 1.4 + f.phase)), rgb, a * 0.72, base)
        }
      },
      dongzhi(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.variant]
        if (f.k === 'steam') {
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.2 + f.phase * 2))
          drawGlowAt(g, getGlowSprite('236, 242, 255', f.r * (1.7 + pulse * 0.6)), f.x, f.y, a * pulse, base)
        } else if (f.k === 'flake') {
          drawFlakeAt(g, f.x, f.y, f.r * 1.2, f.rot, '226, 234, 255', a * 0.78, f.variant % 2, base)
        } else if (f.k === 'dumpling') {
          drawShapeAt(g, 'dumpling', f.x, f.y, f.r * 1.05, Math.sin(t * 0.8 + f.phase) * 0.35, 0.88 + 0.12 * Math.abs(Math.cos(t * 1.1 + f.phase)), rgb, a * 0.9, base)
        } else {
          const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.05 + f.phase * 2.4))
          drawGlowAt(g, getGlowSprite(rgb, f.r * (0.85 + tw * 0.5)), f.x, f.y, a * tw * 0.85, base)
        }
      },
      tokyonight(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.15 + f.phase * 2.1))
        drawGlowAt(g, getGlowSprite(rgb, f.r * (f.k === 'spark' ? 1.3 : 1.0)), f.x, f.y, a * tw * 0.72, base)
      },
      catppuccin(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        const tw = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.95 + f.phase * 1.9))
        drawGlowAt(g, getGlowSprite(rgb, f.r * 1.2), f.x, f.y, a * tw * 0.68, base)
      },
      oled(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.85 + f.phase * 2.3))
        drawGlowAt(g, getGlowSprite(rgb, f.r * 1.05), f.x, f.y, a * tw * 0.65, base)
      },
      inkwash(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'wisp') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.9), f.x, f.y, a * 0.32, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 0.95), f.x, f.y, a * 0.55, base)
        }
      },
      rem(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'crystal') {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + f.phase * 2.2))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, rgb, a * tw * 0.9, base)
        } else if (f.k === 'orb') {
          const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + f.phase * 2)
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.35), f.x, f.y, a * tw * 0.72, base)
        } else {
          const flip = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.5 + f.phase * 2.1))
          drawShapeAt(g, 'petal', f.x, f.y, f.r * 1.35, f.rot, flip, rgb, a * 0.86, base)
        }
      },
      ram(g, f, a, near, t, pal, dark, base) {
        PARTICLE_DRAWERS.rem(g, f, a, near, t, pal, dark, base)
      },
      remram(g, f, a, near, t, pal, dark, base) {
        PARTICLE_DRAWERS.rem(g, f, a, near, t, pal, dark, base)
      },
      miku(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'note') {
          // 轻量八分音符（极简 2 笔绘制，零渐变）
          g.fillStyle = fillColor(rgb)
          g.strokeStyle = strokeColor(rgb)
          g.globalAlpha = clamp01(a * 0.85)
          g.lineWidth = Math.max(0.8, f.r * 0.35)
          g.beginPath()
          g.arc(f.x, f.y, f.r * 0.62, 0, Math.PI * 2)
          g.fill()
          g.beginPath()
          g.moveTo(f.x + f.r * 0.5, f.y)
          g.lineTo(f.x + f.r * 0.5, f.y - f.r * 2.4)
          g.lineTo(f.x + f.r * 1.8, f.y - f.r * 1.9)
          g.stroke()
        } else if (f.k === 'spark') {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 2.5))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.5), 0, 1, rgb, a * tw * 0.9, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.25), f.x, f.y, a * 0.72, base)
        }
      },
      raiden(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'spark') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3.0 + f.phase * 2.8))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.75 + tw * 0.55), 0, 1, rgb, a * tw * 0.92, base)
        } else if (f.k === 'orb') {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.3), f.x, f.y, a * 0.68, base)
        } else {
          const flip = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + f.phase * 2.0))
          drawShapeAt(g, 'petal', f.x, f.y, f.r * 1.35, f.rot, flip, rgb, a * 0.85, base)
        }
      },
      frieren(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'spark') {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.8 + f.phase * 2.1))
          drawShapeAt(g, 'sparkle', f.x, f.y, f.r * (0.7 + tw * 0.5), 0, 1, rgb, a * tw * 0.88, base)
        } else if (f.k === 'petal') {
          const flip = 0.5 + 0.5 * Math.abs(Math.sin(t * 1.2 + f.phase * 1.8))
          drawShapeAt(g, 'petal', f.x, f.y, f.r * 1.25, f.rot, flip, rgb, a * 0.80, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.3), f.x, f.y, a * 0.68, base)
        }
      },
      nier2b(g, f, a, near, t, pal, dark, base) {
        const rgb = pal[f.colorIdx % pal.length]
        if (f.k === 'petal') {
          const flip = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.1 + f.phase * 1.7))
          drawShapeAt(g, 'petal', f.x, f.y, f.r * 1.3, f.rot, flip, rgb, a * 0.72, base)
        } else {
          drawGlowAt(g, getGlowSprite(rgb, f.r * 1.0), f.x, f.y, a * 0.55, base)
        }
      },
      elysia(g, f, a, near, t, pal, dark, base) {
        PARTICLE_DRAWERS.rem(g, f, a, near, t, pal, dark, base)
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
      easter: { kind: 'petal', dir: 1, gain: 0.8, rgb: '246, 204, 232', shake: 0.2 },
      stpatricks: { kind: 'leaf', dir: 1, gain: 0.85, rgb: '150, 236, 178', shake: 0.25 },
      independence: { kind: 'spark', dir: 1, gain: 0.9, rgb: '255, 214, 214', shake: 0.3 },
      oktoberfest: { kind: 'spark', dir: -1, gain: 0.75, rgb: '255, 238, 196', shake: 0.15 },
      thanksgiving: { kind: 'leaf', dir: 1, gain: 0.9, rgb: '236, 176, 108', shake: 0.3 },
      carnival: { kind: 'spark', dir: 1, gain: 0.9, rgb: '244, 190, 255', shake: 0.25 },
      superbowl: { kind: 'spark', dir: 1, gain: 0.9, rgb: '190, 248, 214', shake: 0.35 },
      aprilfools: { kind: 'spark', dir: 1, gain: 0.95, rgb: '255, 190, 206', shake: 0.3 },
      mothersday: { kind: 'petal', dir: 1, gain: 0.75, rgb: '255, 200, 214', shake: 0.15 },
      fathersday: { kind: 'leaf', dir: 1, gain: 0.7, rgb: '176, 198, 232', shake: 0.2 },
      graduation: { kind: 'spark', dir: -1, gain: 0.9, rgb: '190, 226, 252', shake: 0.3 },
      dayofdead: { kind: 'ember', dir: -1, gain: 0.85, rgb: '255, 198, 120', shake: 0.2 },
      lanternfest: { kind: 'ember', dir: -1, gain: 0.95, rgb: '255, 208, 132', shake: 0.2 },
      qingming: { kind: 'rain', dir: 1, gain: 0.9, rgb: '186, 230, 222', shake: 0.6 },
      dragonboat: { kind: 'spark', dir: 1, gain: 0.9, rgb: '180, 236, 248', shake: 0.45 },
      ghostfest: { kind: 'spark', dir: -1, gain: 0.8, rgb: '186, 204, 255', shake: 0.2 },
      chongyang: { kind: 'leaf', dir: 1, gain: 0.8, rgb: '246, 214, 130', shake: 0.2 },
      dongzhi: { kind: 'snow', dir: 1, gain: 0.7, rgb: '214, 222, 255', shake: 0.4 },
      tokyonight: { kind: 'spark', dir: 1, gain: 0.45, rgb: '122, 162, 247', shake: 0.08 },
      catppuccin: { kind: 'spark', dir: -1, gain: 0.45, rgb: '203, 166, 247', shake: 0.08 },
      oled: { kind: 'spark', dir: -1, gain: 0.35, rgb: '56, 189, 248', shake: 0.05 },
      inkwash: { kind: 'mist', dir: 1, gain: 0.5, rgb: '148, 163, 184', shake: 0.08 },
      rem: { kind: 'petal', dir: 1, gain: 0.82, rgb: '125, 211, 252', shake: 0.18 },
      ram: { kind: 'petal', dir: 1, gain: 0.82, rgb: '253, 164, 175', shake: 0.18 },
      remram: { kind: 'petal', dir: 1, gain: 0.85, rgb: '196, 181, 253', shake: 0.20 },
      miku: { kind: 'spark', dir: -1, gain: 0.85, rgb: '45, 212, 191', shake: 0.22 },
      raiden: { kind: 'petal', dir: 1, gain: 0.88, rgb: '192, 132, 252', shake: 0.28 },
      frieren: { kind: 'spark', dir: -1, gain: 0.72, rgb: '147, 197, 253', shake: 0.12 },
      nier2b: { kind: 'mist', dir: 1, gain: 0.55, rgb: '226, 232, 240', shake: 0.10 },
      elysia: { kind: 'petal', dir: 1, gain: 0.88, rgb: '249, 168, 212', shake: 0.18 },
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
      const METEOR_THEMES = {
        aurora: 0.9, qixi: 1.15, newyear: 0.75, midautumn: 0.5, winter: 0.35,
        independence: 1.0, carnival: 0.55, easter: 0.2, thanksgiving: 0.25,
        graduation: 0.65, dayofdead: 0.45, fathersday: 0.2, superbowl: 0.25,
        lanternfest: 0.4, ghostfest: 0.35, dongzhi: 0.3, chongyang: 0.25,
      }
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
          easter: ['214, 164, 246', '255, 226, 244'],
          stpatricks: ['74, 222, 128', '255, 226, 140'],
          independence: ['96, 165, 250', '255, 180, 180'],
          oktoberfest: ['226, 180, 90', '198, 224, 248'],
          thanksgiving: ['230, 161, 92', '255, 214, 150'],
          carnival: ['232, 121, 249', '255, 224, 138'],
          superbowl: ['74, 222, 128', '255, 244, 214'],
          aprilfools: ['255, 148, 172', '253, 224, 71'],
          mothersday: ['255, 186, 202', '255, 228, 236'],
          fathersday: ['120, 156, 204', '255, 224, 168'],
          graduation: ['126, 200, 250', '255, 226, 150'],
          dayofdead: ['250, 178, 74', '216, 196, 255'],
          lanternfest: ['255, 206, 122', '255, 232, 176'],
          qingming: ['150, 226, 208', '222, 240, 230'],
          dragonboat: ['130, 224, 244', '255, 186, 142'],
          ghostfest: ['168, 190, 255', '255, 226, 168'],
          chongyang: ['255, 228, 140', '255, 240, 190'],
          dongzhi: ['190, 202, 255', '255, 226, 176'],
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

        // 西方节日：顶边挂一串小彩灯
        const bulbCfg = TOP_BULBS[themeId]
        if (bulbCfg) {
          const bulbs = Math.max(7, Math.floor(span / 58))
          for (let i = 0; i < bulbs; i++) {
            const bx = inset + ((i + 0.5) / bulbs) * span
            const by = baseY + 1 + Math.sin(i * 1.4)
            const tw = 0.65 + 0.35 * Math.sin(tSec * 1.3 + i * 1.7)
            drawGlowingDot(ctx, bx, by, 1.9 + tw * 0.5, bulbCfg[i % bulbCfg.length], 0.38 + tw * 0.25)
          }
        }

        // 啤酒节：顶边一排蓝白菱形格（巴伐利亚旗）
        if (themeId === 'oktoberfest') {
          const cell = 16
          ctx.save()
          ctx.globalAlpha = dark ? 0.30 : 0.24
          for (let i = 0, x = inset; x < inset + span; i++, x += cell) {
            ctx.fillStyle = i % 2 === 0 ? 'rgba(216, 234, 250, 0.95)' : 'rgba(120, 158, 208, 0.95)'
            ctx.beginPath()
            ctx.moveTo(x, baseY)
            ctx.lineTo(x + cell * 0.5, baseY - 3.2)
            ctx.lineTo(x + cell, baseY)
            ctx.lineTo(x + cell * 0.5, baseY + 3.2)
            ctx.closePath()
            ctx.fill()
          }
          ctx.restore()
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
  height: 28px; padding: 0 12px; border-radius: 999px; cursor: pointer;
  font-size: 12px; font-weight: 600; letter-spacing: 0.02em; white-space: nowrap;
  color: var(--dsh-accent, #60a5fa);
  background: linear-gradient(135deg, var(--dsh-quick-bg, rgba(18, 24, 36, 0.80)), var(--dsh-accent-soft, rgba(96, 165, 250, 0.14)));
  border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.36));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 4px 14px -6px rgba(0, 0, 0, 0.42), 0 0 12px -4px var(--dsh-accent-soft, rgba(96, 165, 250, 0.28));
  backdrop-filter: blur(12px);
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease, border-color 160ms ease, box-shadow 180ms ease;
}
.dsh-quick-btn:hover {
  transform: translateY(-1.5px) scale(1.03);
  border-color: var(--dsh-accent, #60a5fa);
  background: linear-gradient(135deg, var(--dsh-accent-soft, rgba(96, 165, 250, 0.24)), var(--dsh-quick-bg, rgba(18, 24, 36, 0.72)));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 18px -6px var(--dsh-accent-glow, rgba(96, 165, 250, 0.48));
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
          const a = clamp01(f.alpha * topFade * bottomFade * PARTICLE_ALPHA_GAIN)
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
      const [activeGroup, setActiveGroup] = useState(() => {
        const curMeta = THEME_MAP[currentPrefs.theme]
        if (curMeta && curMeta.group && curMeta.group !== '智能') return curMeta.group
        return (currentPrefs.favorites && currentPrefs.favorites.length > 0) ? '收藏' : '护眼编程'
      })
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
      const intensityKey = prefs.density <= 46 ? 'soft' : prefs.density >= 82 ? 'rich' : 'standard'
      const intensityPresets = [
        { id: 'soft', label: '轻柔', density: 34, opacity: 0.82, speed: 0.85 },
        { id: 'standard', label: '标准', density: 58, opacity: 0.96, speed: 1.0 },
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
        // ── 分类标签栏 + 收藏置顶 + 随机惊喜 ──
        (() => {
          const favs = Array.isArray(prefs.favorites) ? prefs.favorites : []
          const toggleFav = (id, e) => {
            if (e && typeof e.stopPropagation === 'function') e.stopPropagation()
            const has = favs.includes(id)
            const nextFavs = has ? favs.filter(x => x !== id) : [id, ...favs].slice(0, 12)
            updatePrefs({ ...prefs, favorites: nextFavs })
          }
          const pickRandom = () => {
            const pool = THEMES.filter(t => t.id !== 'auto' && t.id !== prefs.theme)
            if (!pool.length) return
            const picked = pool[Math.floor(Math.random() * pool.length)]
            updatePrefs({ ...prefs, enabled: true, theme: picked.id })
            if (activeGroup !== '全部' && activeGroup !== picked.group) setActiveGroup(picked.group)
          }
          const tabs = [
            { id: '收藏', label: `⭐ 收藏${favs.length ? ` (${favs.length})` : ''}` },
            { id: '二次元', label: '🎀 二次元' },
            { id: '护眼编程', label: '护眼编程' },
            { id: '四季', label: '四季' },
            { id: '节日', label: '东亚节日' },
            { id: '西方节日', label: '西方节日' },
            { id: '氛围', label: '氛围' },
            { id: '全部', label: `全部 (${THEMES.length - 1})` },
          ]
          const autoCardTheme = THEMES[0]
          const visibleThemes = activeGroup === '全部'
            ? THEMES
            : activeGroup === '收藏'
              ? [autoCardTheme, ...favs.map(id => THEME_MAP[id]).filter(Boolean)]
              : [autoCardTheme, ...THEMES.filter(t => t.group === activeGroup)]

          return h('div', { style: { marginBottom: '14px' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' } },
              tabs.map(tab => {
                const isAct = activeGroup === tab.id
                return h('button', {
                  key: tab.id,
                  type: 'button',
                  onClick: () => setActiveGroup(tab.id),
                  style: {
                    padding: '4px 10px', borderRadius: '999px', cursor: 'pointer', fontSize: '12px', fontWeight: isAct ? 600 : 500,
                    border: isAct ? '1px solid var(--dsh-accent, #60a5fa)' : '1px solid var(--border-subtle, rgba(128,128,128,0.26))',
                    background: isAct ? 'var(--dsh-accent-soft, rgba(96,165,250,0.18))' : 'transparent',
                    color: isAct ? 'var(--dsh-accent, #60a5fa)' : 'inherit',
                    transition: 'all 140ms ease',
                  },
                }, tab.label)
              }),
              h('button', {
                type: 'button',
                onClick: pickRandom,
                title: '随机切换一套主题皮肤',
                style: {
                  marginLeft: 'auto', padding: '4px 10px', borderRadius: '999px', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
                  border: '1px dashed var(--dsh-accent-border, rgba(128,168,224,0.4))',
                  background: 'transparent', color: 'var(--dsh-accent, #60a5fa)',
                },
              }, '🎲 随机惊喜'),
            ),
            activeGroup === '收藏' && favs.length === 0 ? h('div', {
              style: { fontSize: '12px', opacity: 0.64, padding: '8px 10px', marginBottom: '8px', borderRadius: '8px', border: '1px dashed rgba(128,128,128,0.28)' },
            }, '还没有收藏主题——点击任意主题卡片右上角的 ☆ 即可收藏置顶。') : null,
            h('div', {
              style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: '8px',
              },
            },
              visibleThemes.map(theme => {
                const active = prefs.theme === theme.id
                const isAuto = theme.id === 'auto'
                const isFav = !isAuto && favs.includes(theme.id)
                const shownName = isAuto ? `${autoResolved.icon} ${theme.name}` : `${theme.icon} ${theme.name}`
                const skinRef = THEME_SKINS[isAuto ? autoResolved.id : theme.id] || THEME_SKINS.winter
                const pal = darkNow ? skinRef.dark : skinRef.light
                const swatches = [pal.bgBase, pal.bgSurface, pal.bgElevated, pal.accent]
                return h('div', { key: theme.id, style: { position: 'relative' } },
                  h('button', {
                    type: 'button',
                    title: theme.desc,
                    onClick: () => updatePrefs({ ...prefs, enabled: true, theme: theme.id }),
                    style: {
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'block',
                      width: '100%',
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
                    h('div', { style: { fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', paddingRight: isAuto ? '0' : '18px' } },
                      h('span', { style: { width: '7px', height: '7px', borderRadius: '50%', background: theme.accent, boxShadow: `0 0 8px ${theme.accent}`, flex: '0 0 auto' } }),
                      h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, shownName),
                      active ? h('span', { style: { marginLeft: 'auto', fontSize: '10.5px', opacity: 0.9, color: theme.accent, flex: '0 0 auto' } }, '使用中') : null,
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
                  ),
                  !isAuto ? h('button', {
                    type: 'button',
                    title: isFav ? '取消收藏' : '收藏主题',
                    onClick: e => toggleFav(theme.id, e),
                    style: {
                      position: 'absolute', top: '7px', right: '7px', zIndex: 2,
                      border: 'none', background: 'transparent', cursor: 'pointer',
                      padding: '2px 3px', fontSize: '13px', lineHeight: 1,
                      color: isFav ? '#fbbf24' : 'inherit', opacity: isFav ? 0.95 : 0.36,
                    },
                  }, isFav ? '★' : '☆') : null,
                )
              }),
            ),
          )
        })(),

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
            toggleGroup(['frost', 'drift', 'ambient', 'scenic', 'interact'], '装饰、意境画卷与鼠标交互', '输入框霜花/彩灯、31 套远景剪影及鼠标柔光涟漪'),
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
      const [flashOk, setFlashOk] = useState(false)
      const [themePrefs, setThemePrefs] = useState(currentPrefs)
      const flashTimerRef = useRef(0)
      const seenAutoRef = useRef(0)
      useEffect(() => {
        const onPrefs = next => setThemePrefs(next)
        listeners.add(onPrefs)
        return () => listeners.delete(onPrefs)
      }, [])
      const triggerFlash = () => {
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
        setFlashOk(true)
        flashTimerRef.current = setTimeout(() => { flashTimerRef.current = 0; setFlashOk(false) }, 1400)
      }
      useEffect(() => () => { if (flashTimerRef.current) clearTimeout(flashTimerRef.current) }, [])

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
          triggerFlash()
          setNote(`已自动压缩 ${compact.shadowed} 条 · 省 ${fmtTokens(compact.tokens)}`, 5500)
        }
      }, [row && row.lastCompact && row.lastCompact.at])

      if (!status && !live) return null
      if (config.showDock === false) return null

      const threshold = Math.max(0.3, Math.min(0.98, Number(config.threshold) || 0.75))
      const rowShown = row && Number.isFinite(row.used) && row.contextWindow > 0
        ? { used: row.used, cap: row.contextWindow, ratio: row.ratio || 0, percent: Math.min(100, Math.round((row.ratio || 0) * 100)) }
        : null
      // 压缩完成后原生 contextPressure 投影在下一次请求前仍停在旧值，此时优先采用后端 measure() 实测值
      const shown = (rowShown && (!live || (row && row.lastCompact && rowShown.used < live.used)))
        ? rowShown
        : (live || rowShown)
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
              if (result.compact) triggerFlash()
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

      const dark = isDarkMode()
      const effTheme = resolveEffectiveTheme(themePrefs && themePrefs.theme)
      const skinEntry = THEME_SKINS[effTheme] || THEME_SKINS.winter
      const skinPal = dark ? skinEntry.dark : skinEntry.light
      const customAcc = /^#[0-9a-f]{6}$/i.test(String(themePrefs && themePrefs.customAccent || '').trim())
        ? String(themePrefs.customAccent).trim()
        : ''
      const dockAccent = customAcc || skinPal.accent || (THEME_MAP[effTheme] || THEMES[1]).accent
      const dockAccentHover = customAcc || skinPal.accentHover || dockAccent
      const dockRgb = rgbTriplet(dockAccent)
      const dockStyle = {
        '--dsh-accent': dockAccent,
        '--dsh-accent-glow': dockAccentHover,
        '--dsh-accent-soft': `rgba(${dockRgb}, ${dark ? 0.18 : 0.12})`,
        '--dsh-accent-border': `rgba(${dockRgb}, ${dark ? 0.38 : 0.32})`,
        '--dsh-dock-track': dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)',
      }

      return h('div', { className: 'dsh-ctx-dock', 'data-tone': tone, 'data-flash': flashOk ? 'ok' : '', style: dockStyle },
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
              h('div', { className: 'dsh-ctx-desc' }, 'Host 侧监听每轮空闲瞬间 + 定时巡检，支持 /goal 持续目标自动压缩'),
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
@keyframes dsh-ctx-pulse { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.32); } }
@keyframes dsh-ctx-flash { 0% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.65); } 100% { box-shadow: 0 0 0 8px rgba(74, 222, 128, 0); } }
.dsh-ctx-dock { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; padding: 2px 2px; margin-bottom: 4px; background: transparent; border: none; box-shadow: none; font: 11.5px/1.4 system-ui, -apple-system, "Microsoft YaHei", sans-serif; color: var(--dsw-alias-fg-secondary, rgba(148, 163, 184, 0.92)); }
.dsh-ctx-dock[data-flash="ok"] .dsh-ctx-dock-fill { animation: dsh-ctx-flash 1.35s ease-out; }
.dsh-ctx-dock-title { opacity: 0.76; letter-spacing: 0.02em; font-weight: 500; }
.dsh-ctx-dock-track { position: relative; width: 118px; height: 5px; border-radius: 999px; background: var(--dsh-dock-track, rgba(148, 163, 184, 0.26)); overflow: visible; }
.dsh-ctx-dock-fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: linear-gradient(90deg, var(--dsh-accent, #60a5fa), var(--dsh-accent-glow, #93c5fd)); box-shadow: 0 0 8px -1px var(--dsh-accent-soft, rgba(96, 165, 250, 0.5)); transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1), background 220ms ease; }
.dsh-ctx-dock[data-tone="warn"] .dsh-ctx-dock-fill { background: linear-gradient(90deg, #f59e0b, #fde047); animation: dsh-ctx-pulse 2.2s ease-in-out infinite; }
.dsh-ctx-dock[data-tone="hot"] .dsh-ctx-dock-fill { background: linear-gradient(90deg, #ef4444, #fb923c); animation: dsh-ctx-pulse 1.1s ease-in-out infinite; }
.dsh-ctx-dock-mark { position: absolute; top: -2px; width: 1.5px; height: 9px; border-radius: 1px; background: currentColor; opacity: 0.72; }
.dsh-ctx-dock-num { min-width: 30px; font-variant-numeric: tabular-nums; font-weight: 700; color: var(--dsh-accent, inherit); }
.dsh-ctx-dock[data-tone="warn"] .dsh-ctx-dock-num { color: #fbbf24; }
.dsh-ctx-dock[data-tone="hot"] .dsh-ctx-dock-num { color: #f87171; }
.dsh-ctx-dock-figures { opacity: 0.72; font-variant-numeric: tabular-nums; }
.dsh-ctx-dock-chip { appearance: none; height: 20px; padding: 0 8px; border-radius: 999px; cursor: pointer; font-size: 11px; font-weight: 600; color: var(--dsh-accent, #60a5fa); background: var(--dsh-accent-soft, rgba(96, 165, 250, 0.14)); border: 1px solid var(--dsh-accent-border, rgba(128, 168, 224, 0.34)); transition: background 140ms ease, opacity 140ms ease, transform 120ms ease; }
.dsh-ctx-dock-chip:hover:not(:disabled) { transform: translateY(-0.5px); border-color: var(--dsh-accent, #60a5fa); }
.dsh-ctx-dock-chip.is-on { background: var(--dsh-accent, #60a5fa); color: #fff; border-color: transparent; box-shadow: 0 2px 8px -2px var(--dsh-accent-glow, rgba(96, 165, 250, 0.55)); }
.dsh-ctx-dock-chip:disabled { opacity: 0.5; cursor: default; }
.dsh-ctx-dock-note { opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px; color: var(--dsh-accent, #60a5fa); }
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
    // 自检：每个可选主题都必须在各张表里有画法，漏一条就是「选了主题但画面空着」。
    // 仅供测试/诊断读取，注册流程不依赖它。
    exports.__themeAudit = () => {
      const ids = THEMES.filter(t => t.id !== 'auto').map(t => t.id)
      const tables = {
        skin: id => Boolean(THEME_SKINS[id]),
        ambient: id => Boolean(AMBIENT[id]),
        palette: id => Boolean(PARTICLE_PALETTES[id] && PARTICLE_DRAWERS[id]),
        surge: id => Boolean(SURGE[id]),
      }
      const missing = []
      for (const id of ids) {
        for (const [name, has] of Object.entries(tables)) {
          if (!has(id)) missing.push(`${id}:${name}`)
        }
      }
      return { count: ids.length, ids, groups: THEME_GROUPS, missing }
    }
    return module.exports
  },
})
