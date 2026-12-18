/**
 * dsh-beautify — server half (DeepSeek Harness Cordis plugin).
 *
 * Registers authenticated routes bridged via `connection.fetch.register`:
 *   /api/beautify/suggest          — OMP-style ghost prompt suggestions (ctx.llm.stream)
 *   /api/beautify/diagnostics      — read-only scan of the other profile bundles that
 *                                    also touch the UI (theme/CSS/canvas/shortcuts),
 *                                    modelled on agy-beautify's plugin conflict detector
 *   /api/beautify/context          — context pressure per live session (ctx.tokenMeter)
 *   /api/beautify/context/config   — read/write the auto-compact threshold
 *   /api/beautify/context/compact  — condense one session now (ctx.compaction.compactNow)
 *
 * It also runs the auto-compact scheduler: when a live, idle session crosses the
 * user's threshold it condenses history *before* the built-in compaction backend
 * would, so long conversations keep their recent turns verbatim.
 */

import { mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'beautify'

const PLUGIN_DIR = dirname(fileURLToPath(import.meta.url))
const WALLPAPER_DIR = join(PLUGIN_DIR, 'assets', 'wallpapers')
const SPRITE_DIR = join(PLUGIN_DIR, 'assets', 'sprites')

const SUGGEST_SYSTEM = [
  '你是对话输入框的幽灵补全助手。根据最近几轮对话的实际内容，预测用户下一步最可能直接发送的 1 到 3 条简短指令。',
  '规则：',
  '1. 紧密结合当前对话的具体任务、文件、方案、报错或未完成事项，禁止空泛套话；',
  '2. 每条控制在 6~28 个中文字（若用户在用英文则用简短英文），像用户本人随手打出的自然指令；',
  '3. 只输出建议本身，每行一条，共 1~3 行；不要编号、不要项目符号、不要引号、不要任何解释。',
].join('\n')

function parsePreferredModel(spec) {
  const s = String(spec || '').trim()
  if (!s) return null
  const idx = s.indexOf('/')
  if (idx > 0 && idx < s.length - 1) {
    return { provider: s.slice(0, idx).trim(), model: s.slice(idx + 1).trim() }
  }
  return { provider: '', model: s }
}

function normalizeModelEntry(item, fallbackProvider = '') {
  if (!item || typeof item !== 'object') return null
  const provider = String(item.provider || item.providerId || fallbackProvider || '').trim()
  const model = String(item.model || item.id || '').trim()
  if (!provider || !model) return null
  return { provider, model }
}

async function resolveTargetModel(ctx, preferredSpec) {
  const pref = parsePreferredModel(preferredSpec)
  if (pref && pref.provider && pref.model) return pref

  // 1. 尝试读取 DSH 当前默认模型
  try {
    const defSvc = ctx.get?.('agentDefaultModel')
    const cur = defSvc?.get?.() ?? defSvc?.read?.() ?? defSvc?.current
    const norm = normalizeModelEntry(cur)
    if (norm && (!pref || !pref.model)) return norm
  } catch {}

  // 2. 从 ctx.llm.listModels() 发现可用模型，优先匹配用户指定的模型名，其次优先选轻快模型
  const candidates = []
  try {
    const listed = typeof ctx.llm?.listModels === 'function' ? await ctx.llm.listModels() : []
    if (Array.isArray(listed)) {
      for (const item of listed) {
        const norm = normalizeModelEntry(item)
        if (norm) candidates.push(norm)
      }
    } else if (listed && typeof listed === 'object') {
      for (const [prov, arr] of Object.entries(listed)) {
        if (!Array.isArray(arr)) continue
        for (const item of arr) {
          const norm = normalizeModelEntry(typeof item === 'string' ? { id: item } : item, prov)
          if (norm) candidates.push(norm)
        }
      }
    }
  } catch {}

  if (pref && pref.model) {
    const exact = candidates.find(c => c.model === pref.model)
    if (exact) return exact
  }
  const fast = candidates.find(c => /(flash|mini|haiku|lite|chat|fast)/i.test(c.model))
  return fast || candidates[0] || null
}

function parseSuggestions(raw) {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map(l => l.replace(/^\s*(?:[-*•\d]+[.、)\]]\s*)/, '').replace(/^["'「『`]+|["'」』`]+$/g, '').trim())
    .filter(l => l.length >= 2 && l.length <= 60)
  return [...new Set(lines)].slice(0, 3)
}

function extractTextContent(content) {
  if (typeof content === 'string') return content.trim()
  if (Array.isArray(content)) {
    const parts = []
    for (const block of content) {
      if (!block) continue
      if (typeof block === 'string') { parts.push(block); continue }
      if (block.type === 'text' && typeof block.text === 'string') { parts.push(block.text); continue }
      if (typeof block.content === 'string') parts.push(block.content)
    }
    return parts.join('\n').trim()
  }
  if (content && typeof content === 'object' && typeof content.text === 'string') {
    return content.text.trim()
  }
  return ''
}

function normalizeTurnEntry(entry) {
  if (!entry || typeof entry !== 'object') return null
  if (entry.shadowed || entry.deleted) return null
  const msg = entry.message && typeof entry.message === 'object' ? entry.message : entry
  const rawRole = String(msg.role || entry.role || entry.kind || entry.type || '').toLowerCase()
  const role = rawRole === 'user' || rawRole === 'human'
    ? 'user'
    : (rawRole === 'assistant' || rawRole === 'model' || rawRole === 'ai')
      ? 'assistant'
      : ''
  if (!role) return null
  const text = extractTextContent(msg.content ?? msg.text ?? entry.text ?? entry.payload?.content ?? entry.payload?.text)
  if (!text) return null
  return { role, text }
}

function readLiveSessionTurns(agentsSvc, sessionId) {
  if (!agentsSvc || typeof agentsSvc.list !== 'function') return null
  let agents = []
  try { agents = agentsSvc.list() || [] } catch { return null }
  if (!Array.isArray(agents) || agents.length === 0) return null

  let target = null
  if (sessionId) {
    target = agents.find(a => a?.session && String(a.session.id) === String(sessionId)) || null
  }
  if (!target) {
    target = agents.find(a => a?.session && !a.session.header?.origin) || agents[0]
  }
  if (!target) return null

  const session = target.session
  const sources = [
    () => typeof session?.getMessages === 'function' ? session.getMessages() : null,
    () => typeof session?.messages === 'function' ? session.messages() : session?.messages,
    () => typeof session?.getEntries === 'function' ? session.getEntries() : null,
    () => typeof session?.entries === 'function' ? session.entries() : session?.entries,
    () => session?.history,
    () => session?.events,
    () => target.messages,
    () => target.history,
  ]

  let rawList = null
  for (const getter of sources) {
    try {
      const val = getter()
      if (Array.isArray(val) && val.length > 0) { rawList = val; break }
    } catch {}
  }
  if (!rawList) return null

  const turns = []
  for (const item of rawList) {
    const norm = normalizeTurnEntry(item)
    if (norm) turns.push(norm)
  }
  if (turns.length === 0) return null
  const cwd = String(session?.header?.cwd || '').trim()
  return { turns: turns.slice(-6), cwd }
}

// ── 插件冲突探测（只读） ────────────────────────────────────────────────────
// 扫描 profile 里除本插件以外的 bundle，判断它们是否也在动界面：
// 画布/动效、Shadow DOM、主题 token、注入样式、全局快捷键。
const DIAG_CACHE_MS = 5 * 60 * 1000
const diagCache = { at: 0, value: null }

async function readJsonSafe(file) {
  try { return JSON.parse(await readFile(file, 'utf8')) } catch { return null }
}

async function readTextSafe(file, limit = 2_500_000) {
  try {
    const info = await stat(file)
    if (info.size > limit) return ''
    return await readFile(file, 'utf8')
  } catch { return '' }
}

function fingerprintUiPlugin(text) {
  if (!text) return []
  // 强信号：只有真的注入 DOM / 接管主题 token 才会命中
  const strong = []
  if (/attachShadow\s*\(/.test(text)) strong.push('Shadow DOM')
  if (/overrideTokens\s*\(/.test(text)) strong.push('主题 token 覆盖')
  if (/createElement\(\s*['"`]canvas/.test(text)) strong.push('画布叠加')
  // 弱信号：常见写法，单独命中不算冲突，需要两条以上
  const weak = []
  if (/document\.head\.appendChild\s*\(/.test(text)) weak.push('注入样式')
  if (/--dsw-[a-z0-9-]+\s*:/.test(text)) weak.push('定义 --dsw-* 变量')
  if (/addEventListener\(\s*['"`]keydown/.test(text)) weak.push('全局快捷键')
  if (/requestAnimationFrame\s*\(/.test(text)) weak.push('逐帧动画')
  if (strong.length >= 1 || weak.length >= 2) return strong.concat(weak)
  return []
}

async function scanUiPlugins() {
  if (diagCache.value && Date.now() - diagCache.at < DIAG_CACHE_MS) return diagCache.value
  const root = join(homedir(), '.dsh', 'profiles')
  let profiles = []
  try { profiles = await readdir(root) } catch { profiles = [] }
  const plugins = []
  const seen = new Set()
  for (const profile of profiles) {
    const manifest = await readJsonSafe(join(root, profile, 'package.json'))
    const bundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : []
    for (const name of bundles) {
      if (!name || seen.has(name)) continue
      if (name === 'dsh-beautify' || name.startsWith('@deepseek-ai/dsh-')) continue
      const dir = join(root, profile, 'node_modules', name)
      const pkg = await readJsonSafe(join(dir, 'package.json'))
      const clientSpec = pkg?.dsh?.client
      const candidates = []
      if (typeof clientSpec === 'string') candidates.push(clientSpec)
      if (clientSpec && typeof clientSpec === 'object' && typeof clientSpec.entry === 'string') candidates.push(clientSpec.entry)
      if (typeof pkg?.main === 'string') candidates.push(pkg.main)
      candidates.push('client.js', 'dist/client.js', 'index.js')
      let text = ''
      let evidenceFile = ''
      for (const candidate of candidates) {
        const rel = String(candidate).replace(/^\.\//, '')
        const full = join(dir, rel)
        const next = await readTextSafe(full)
        if (next) { text = next; evidenceFile = rel; break }
      }
      const tags = fingerprintUiPlugin(text)
      if (!tags.length) continue
      seen.add(name)
      plugins.push({
        name,
        version: String(pkg?.version || ''),
        profile,
        evidenceFile,
        tags,
      })
    }
  }
  const value = { scannedAt: Date.now(), plugins }
  diagCache.at = Date.now()
  diagCache.value = value
  return value
}


// ── 上下文自动压缩（阈值 / 面板 / 手动触发） ────────────────────────────────
// 设计取舍：
//   · 阈值存在 Host 侧（~/.dsh/dsh-beautify/context.json），页面关掉后调度照跑；
//   · 只碰"活着、空闲、根会话"的会话：子智能体/侧对话默认跳过，正在生成的轮次不动；
//   · 触发后走官方 ctx.compaction.compactNow()，与 /compact 命令同一条链路，
//     因此 busy / changed / summary 等失败码原样返回给面板；
//   · 四层防重：inflight 集合、每会话冷却、attempts 记录、busy 不推进冷却。

const CONTEXT_FILE = join(homedir(), '.dsh', 'dsh-beautify', 'context.json')
// 调度间隔：默认 4 秒；测试用环境变量压到毫秒级
const CONTEXT_TICK_MS = Math.max(10, Number(process.env.DSH_BEAUTIFY_CONTEXT_TICK_MS) || 4000)

const CONTEXT_DEFAULT = {
  enabled: false,      // 默认不自动动手，由用户在面板里显式开启
  threshold: 0.75,     // 上下文占用比例触发点
  cooldownSec: 180,    // 同一会话两次自动压缩的最小间隔
  minTokens: 20000,    // 低于该占用量不压，避免把刚开头的短对话切碎
  skipSubagents: true, // 子智能体 / 侧对话 / 分叉会话默认不碰
  showDock: true,      // 输入框上方显示上下文占用胶囊
}

const contextRuntime = {
  config: { ...CONTEXT_DEFAULT },
  state: new Map(),  // sessionId -> { lastAt, lastCompact, lastError, attempts }
  inflight: new Set(),
  compaction: null,  // 通过独立 ctx.inject(['compaction']) 延迟/动态接入（可能被 dsh-base isolate）
  commands: null,    // 通过独立 ctx.inject(['commands']) 接入，走官方 /compact 命令链路
  agents: null,      // 通过独立 ctx.inject(['agents']) 延迟/动态接入
  tokenMeter: null,  // 通过独立 ctx.inject(['tokenMeter']) 延迟/动态接入
  lastTickAt: 0,
  lastTrigger: null,
  scheduling: false,
}

function safeGetService(scope, key) {
  if (contextRuntime[key]) return contextRuntime[key]
  if (!scope) return null
  if (typeof scope.get === 'function') {
    try { return scope.get(key) || null } catch { return null }
  }
  try { return scope[key] || null } catch { return null }
}

function resolveCompaction(scope) {
  return safeGetService(scope, 'compaction')
}

function resolveCommands(scope) {
  return safeGetService(scope, 'commands')
}

function resolveAgents(scope) {
  return safeGetService(scope, 'agents')
}

function resolveTokenMeter(scope) {
  return safeGetService(scope, 'tokenMeter')
}

function isCompactionAvailable(scope, agents) {
  if (typeof resolveCompaction(scope)?.compactNow === 'function') return true
  const commands = resolveCommands(scope)
  if (typeof commands?.execute !== 'function') return false
  if (typeof commands.find === 'function' && Array.isArray(agents) && agents.length > 0) {
    return agents.some(agent => {
      try { return Boolean(commands.find(agent, 'compact')) } catch { return false }
    })
  }
  return true
}

function mapCompactCommandError(text) {
  const msg = String(text || '').trim()
  const lower = msg.toLowerCase()
  if (lower.includes('active compaction') || lower.includes('not idle')) return 'busy'
  if (lower.includes('cancelled') || lower.includes('canceled')) return 'cancelled'
  if (lower.includes('changed before')) return 'changed'
  if (lower.includes('useful summary')) return 'summary'
  if (lower.includes('did not finish cleanly')) return 'commit'
  if (lower.includes('could not be saved')) return 'persistence'
  return msg || 'error'
}

function parseCompactCommandSuccess(result, reason, pressureBefore, now) {
  const text = String(result?.text || '')
  if (/no compactable history/i.test(text)) return null
  const itemsMatch = text.match(/Compacted\s+(\d+)\s+history/i)
  const tokensMatch = text.match(/~?([\d,]+)\s+tokens/i)
  const shadowed = itemsMatch ? Number(itemsMatch[1]) : 0
  const tokens = tokensMatch ? Number(tokensMatch[1].replace(/,/g, '')) : 0
  return {
    shadowed: Number.isFinite(shadowed) ? shadowed : 0,
    tokens: Number.isFinite(tokens) ? tokens : 0,
    summarySeq: result?.sourceEventSeq != null ? Number(result.sourceEventSeq) : null,
    at: now,
    reason,
    ratioBefore: pressureBefore ? Math.round(pressureBefore.ratio * 1000) / 1000 : null,
  }
}

function pruneContextState(agents) {
  if (contextRuntime.state.size === 0) return
  const liveIds = new Set()
  for (const agent of agents) {
    if (agent?.session?.id != null) liveIds.add(String(agent.session.id))
  }
  for (const id of contextRuntime.state.keys()) {
    if (!liveIds.has(id) && !contextRuntime.inflight.has(id)) {
      contextRuntime.state.delete(id)
    }
  }
}

function sanitizeContextConfig(raw) {
  const clampNum = (value, min, max, fallback) => {
    const n = Number(value)
    if (!Number.isFinite(n)) return fallback
    return Math.min(max, Math.max(min, n))
  }
  return {
    enabled: raw?.enabled === true,
    threshold: Math.round(clampNum(raw?.threshold, 0.3, 0.98, CONTEXT_DEFAULT.threshold) * 100) / 100,
    cooldownSec: Math.round(clampNum(raw?.cooldownSec, 20, 3600, CONTEXT_DEFAULT.cooldownSec)),
    minTokens: Math.round(clampNum(raw?.minTokens, 0, 2_000_000, CONTEXT_DEFAULT.minTokens)),
    skipSubagents: raw?.skipSubagents !== false,
    showDock: raw?.showDock !== false,
  }
}

async function loadContextConfig() {
  const stored = await readJsonSafe(CONTEXT_FILE)
  // 用户已经通过面板改过配置时，迟到的磁盘读取不能把它覆盖回去
  if (contextConfigDirty) return contextRuntime.config
  contextRuntime.config = sanitizeContextConfig(stored || contextRuntime.config)
  return contextRuntime.config
}

let contextConfigDirty = false
let contextSaveChain = Promise.resolve()

/** Apply a partial config and persist it without blocking the request. */
function saveContextConfig(patch) {
  contextConfigDirty = true
  const next = sanitizeContextConfig({ ...contextRuntime.config, ...(patch || {}) })
  contextRuntime.config = next
  contextSaveChain = contextSaveChain.then(async () => {
    const payload = `${JSON.stringify(next, null, 2)}\n`
    const tmp = `${CONTEXT_FILE}.tmp.${process.pid}.${Date.now()}`
    try {
      await mkdir(dirname(CONTEXT_FILE), { recursive: true })
      await writeFile(tmp, payload, 'utf8')
      await rename(tmp, CONTEXT_FILE)
      return true
    } catch {
      try {
        await writeFile(CONTEXT_FILE, payload, 'utf8')
        return true
      } catch {
        return false
      }
    }
  })
  return contextSaveChain
}

/** Latest prompt size for one session, preferring real-time tokenMeter.measure() after compaction. */
function sessionPressure(scope, session) {
  try {
    const meter = resolveTokenMeter(scope)
    const value = meter?.contextPressure?.(session)
    const capacity = Number(value?.contextWindow)
    if (!Number.isFinite(capacity) || capacity <= 0) return null
    let measuredTotal = null
    let logRevision = null
    if (typeof meter?.measure === 'function') {
      try {
        const m = meter.measure(session)
        if (m && Number.isFinite(Number(m.totalTokens))) {
          measuredTotal = Number(m.totalTokens)
        }
        if (m && Number.isFinite(Number(m.logRevision))) {
          logRevision = Number(m.logRevision)
        }
      } catch {}
    }
    const rawUsed = Number(value?.pressureTokens)
    const used = measuredTotal !== null ? measuredTotal : rawUsed
    if (!Number.isFinite(used)) return null
    return {
      used,
      capacity,
      ratio: used / capacity,
      measured: measuredTotal !== null,
      logRevision,
    }
  } catch {
    return null
  }
}

/** A session is idle enough when no turn is open. */
function sessionIsIdle(scope, session) {
  try {
    const agentsSvc = resolveAgents(scope)
    const boundary = agentsSvc?.turnBoundaryOf?.(session)
    if (!boundary) return true
    return boundary.openTurnStartSeq == null
  } catch {
    return false
  }
}

/**
 * Compact one session through the official compaction seam.
 * @param scope - context carrying `compaction` and `agents`.
 * @param agent - live agent whose session should be condensed.
 * @param reason - `auto` (threshold) or `manual` (panel button).
 * @returns the compaction summary, or the failure code the panel should show.
 */
async function runCompaction(scope, agent, reason) {
  const session = agent?.session
  const id = session ? String(session.id) : ''
  if (!id) return { ok: false, error: 'no-session' }
  if (contextRuntime.inflight.has(id)) return { ok: false, error: 'busy-inflight' }
  const compaction = resolveCompaction(scope)
  const commands = resolveCommands(scope)
  const hasDirect = typeof compaction?.compactNow === 'function'
  const hasCommand = typeof commands?.execute === 'function'
  if (!hasDirect && !hasCommand) return { ok: false, error: 'compaction-unavailable' }

  contextRuntime.inflight.add(id)
  const controller = new AbortController()
  const kill = setTimeout(() => controller.abort(), 180000)
  const entry = contextRuntime.state.get(id) || {
    lastAt: 0,
    busyUntil: 0,
    lastCompact: null,
    lastResultKind: '',
    beforeUsed: null,
    afterUsed: null,
    afterRevision: null,
    lastError: '',
    attempts: 0,
  }
  entry.attempts += 1
  const pressureBefore = sessionPressure(scope, session)
  try {
    let compactSummary = null
    if (hasDirect) {
      const result = await compaction.compactNow(agent, controller.signal)
      entry.lastAt = Date.now()
      entry.busyUntil = 0
      entry.lastError = ''
      compactSummary = result
        ? {
          shadowed: result.shadowedSeqs.length,
          tokens: result.shadowedTokenCount,
          summarySeq: Number(result.summarySeq),
          at: entry.lastAt,
          reason,
          ratioBefore: pressureBefore ? Math.round(pressureBefore.ratio * 1000) / 1000 : null,
        }
        : null
    } else {
      const exec = await commands.execute(agent, '/compact', [], controller.signal)
      if (!exec || !exec.result) {
        const code = 'compaction-unavailable'
        entry.lastAt = Date.now()
        entry.lastError = code
        contextRuntime.state.set(id, entry)
        contextRuntime.lastTrigger = { sessionId: id, reason, ok: false, error: code, at: entry.lastAt }
        return { ok: false, error: code }
      }
      if (exec.result.kind === 'error') {
        const code = mapCompactCommandError(exec.result.text)
        const errAt = Date.now()
        if (code === 'busy') entry.busyUntil = errAt + Math.max(10, Math.floor(CONTEXT_TICK_MS * 0.8))
        else entry.lastAt = errAt
        entry.lastError = code
        contextRuntime.state.set(id, entry)
        contextRuntime.lastTrigger = { sessionId: id, reason, ok: false, error: code, at: errAt }
        return { ok: false, error: code }
      }
      entry.lastAt = Date.now()
      entry.busyUntil = 0
      entry.lastError = ''
      compactSummary = parseCompactCommandSuccess(exec.result, reason, pressureBefore, entry.lastAt)
    }
    const pressureAfter = sessionPressure(scope, session)
    entry.lastResultKind = compactSummary ? 'compacted' : 'noop'
    entry.beforeUsed = pressureBefore ? pressureBefore.used : null
    entry.afterRevision = pressureAfter && pressureAfter.logRevision != null ? pressureAfter.logRevision : null
    if (pressureAfter && pressureAfter.measured) {
      entry.afterUsed = pressureAfter.used
    } else if (pressureBefore && compactSummary && Number.isFinite(compactSummary.tokens)) {
      entry.afterUsed = Math.max(0, pressureBefore.used - compactSummary.tokens)
    } else {
      entry.afterUsed = pressureAfter ? pressureAfter.used : (pressureBefore ? pressureBefore.used : null)
    }
    if (compactSummary) entry.lastCompact = compactSummary
    contextRuntime.state.set(id, entry)
    contextRuntime.lastTrigger = {
      sessionId: id,
      reason,
      ok: true,
      at: entry.lastAt,
      compact: compactSummary,
    }
    return { ok: true, compact: compactSummary }
  } catch (error) {
    const code = String(error?.code || error?.name || error?.message || 'error')
    const errAt = Date.now()
    // busy 只是"此刻不空"，按 tick 周期做短退避而非推进完整冷却
    if (code === 'busy') entry.busyUntil = errAt + Math.max(10, Math.floor(CONTEXT_TICK_MS * 0.8))
    else entry.lastAt = errAt
    entry.lastError = code
    contextRuntime.state.set(id, entry)
    contextRuntime.lastTrigger = { sessionId: id, reason, ok: false, error: code, at: errAt }
    return { ok: false, error: code }
  } finally {
    clearTimeout(kill)
    contextRuntime.inflight.delete(id)
  }
}

/** Evaluate one agent and synchronously start compaction if every guard passes. */
function maybeAutoCompactAgent(scope, agent, now = Date.now()) {
  const config = contextRuntime.config
  if (!config.enabled) return false
  const session = agent?.session
  if (!session) return false
  const id = String(session.id)
  if (contextRuntime.inflight.has(id)) return false
  if (config.skipSubagents && session.header?.origin) return false
  const pressure = sessionPressure(scope, session)
  if (!pressure) return false
  if (pressure.used < config.minTokens) return false
  if (pressure.ratio < config.threshold) return false
  if (agent.status != null && agent.status !== 'idle') return false
  if (!sessionIsIdle(scope, session)) return false
  const entry = contextRuntime.state.get(id)
  if (entry) {
    if (entry.busyUntil && now < entry.busyUntil) return false
    if (entry.lastAt && now - entry.lastAt < config.cooldownSec * 1000) return false
    if (entry.lastResultKind === 'compacted' || entry.lastResultKind === 'noop') {
      // 1. 自上次压缩/检查以来会话日志无新事件，绝不原地重复压缩
      if (entry.afterRevision != null && pressure.logRevision != null && pressure.logRevision <= entry.afterRevision) {
        return false
      }
      // 2. 无 measure() 时若 provider 读数仍停留在压缩前旧值，视为尚未产生新请求
      if (!pressure.measured && entry.beforeUsed != null && pressure.used === entry.beforeUsed) {
        return false
      }
      // 3. 即使低阈值下压缩残余仍高于阈值（或上次无可压历史），也必须累积足够净增 token 才再压
      if (entry.afterUsed != null) {
        const minGrowth = Math.max(4000, Math.min(Math.round(pressure.capacity * 0.08), Math.round(config.minTokens * 0.5)))
        if (pressure.used < entry.afterUsed + minGrowth) return false
      }
    }
  }
  // 不 await：压缩要调一次模型，串行等待会拖住其它会话；必须挂 .catch 防止 unhandledRejection。
  // 同时在进入首个 await 之前同步调用 commands.execute('/compact') / compactNow() 抢占
  // agent.runMaintenance 锁，确保在 /goal 轮次切换的毫秒级 idle 间隙中也能触发压缩。
  void runCompaction(scope, agent, 'auto').catch(() => {})
  return true
}

/** One scheduler pass: start compaction for every session above the threshold. */
async function autoCompactTick(scope) {
  contextRuntime.lastTickAt = Date.now()
  if (!contextRuntime.config.enabled) return
  let agents = []
  try {
    const agentsSvc = resolveAgents(scope)
    agents = typeof agentsSvc?.list === 'function' ? agentsSvc.list() : []
  } catch {
    agents = []
  }
  pruneContextState(agents)
  const now = Date.now()
  for (const agent of agents) {
    maybeAutoCompactAgent(scope, agent, now)
  }
}

/** Read-only snapshot the panel polls. */
function contextSnapshot(scope, focusId) {
  let agents = []
  try {
    const agentsSvc = resolveAgents(scope)
    agents = typeof agentsSvc?.list === 'function' ? agentsSvc.list() : []
  } catch {
    agents = []
  }
  const sessions = []
  for (const agent of agents) {
    const session = agent?.session
    if (!session) continue
    const id = String(session.id)
    const pressure = sessionPressure(scope, session)
    const entry = contextRuntime.state.get(id) || {}
    sessions.push({
      id,
      origin: session.header?.origin || null,
      cwd: session.header?.cwd || '',
      used: pressure ? pressure.used : null,
      contextWindow: pressure ? pressure.capacity : null,
      ratio: pressure ? Math.round(pressure.ratio * 1000) / 1000 : null,
      idle: sessionIsIdle(scope, session),
      inflight: contextRuntime.inflight.has(id),
      attempts: entry.attempts || 0,
      lastAt: entry.lastAt || 0,
      lastError: entry.lastError || '',
      lastCompact: entry.lastCompact || null,
    })
  }
  sessions.sort((a, b) => (b.ratio || 0) - (a.ratio || 0))
  return {
    ok: true,
    config: contextRuntime.config,
    defaults: CONTEXT_DEFAULT,
    focus: focusId || '',
    sessions,
    engine: {
      scheduling: contextRuntime.scheduling,
      lastTickAt: contextRuntime.lastTickAt,
      lastTrigger: contextRuntime.lastTrigger,
      compactionAvailable: isCompactionAvailable(scope, agents),
      store: CONTEXT_FILE,
    },
  }
}

/** Find the live agent for one session id. */
function findAgent(scope, sessionId) {
  try {
    const agentsSvc = resolveAgents(scope)
    const agents = typeof agentsSvc?.list === 'function' ? agentsSvc.list() : []
    return agents.find(agent => agent?.session && String(agent.session.id) === String(sessionId)) || null
  } catch {
    return null
  }
}

export function apply(ctx) {
  ctx.inject(['connection', 'llm'], scoped => {
    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register || typeof scoped.llm?.stream !== 'function') {
        return () => {}
      }
      return scoped.connection.fetch.register({
        path: '/api/beautify/suggest',
        methods: ['POST'],
        requestBody: 'buffered',
        async fetch(request) {
          let body
          try {
            body = await request.json()
          } catch {
            return Response.json({ ok: false, error: 'invalid JSON' }, { status: 400 })
          }
          const sessionId = String(body?.sessionId || '').trim()
          const liveSession = readLiveSessionTurns(resolveAgents(scoped), sessionId)
          const domTurns = Array.isArray(body?.turns) ? body.turns : []
          const turns = liveSession && liveSession.turns.length > 0 ? liveSession.turns : domTurns
          const source = liveSession && liveSession.turns.length > 0 ? 'session' : 'dom'
          const transcript = turns
            .slice(-6)
            .map(t => `${t?.role === 'user' ? '用户' : '助手'}: ${String(t?.text || '').trim().slice(0, 900)}`)
            .filter(Boolean)
            .join('\n\n')
          if (transcript.length < 4) {
            return Response.json({ ok: false, error: 'empty context' }, { status: 400 })
          }
          const cwdHint = liveSession && liveSession.cwd ? `当前工作目录：${liveSession.cwd}\n\n` : ''

          const target = await resolveTargetModel(scoped, body?.model)
          if (!target) {
            return Response.json({ ok: false, error: 'no available model' }, { status: 503 })
          }

          const ctrl = new AbortController()
          const timer = setTimeout(() => ctrl.abort(), 9000)
          const onAbort = () => ctrl.abort()
          request.signal?.addEventListener?.('abort', onAbort, { once: true })

          try {
            let answer = ''
            for await (const event of scoped.llm.stream({
              provider: target.provider,
              model: target.model,
              system: SUGGEST_SYSTEM,
              messages: [{
                role: 'user',
                content: [{ type: 'text', text: `${cwdHint}最近对话：\n${transcript}\n\n请预测用户下一句最可能发出的 1~3 条简短指令：` }],
              }],
              tools: [],
              reasoningEffort: 'low',
              maxTokens: 120,
              purpose: 'prompt-suggest',
              signal: ctrl.signal,
            })) {
              if (event?.type === 'text-delta' && typeof event.text === 'string') {
                answer += event.text
                if (answer.length > 260) break
              }
            }
            const suggestions = parseSuggestions(answer)
            return Response.json({
              ok: suggestions.length > 0,
              suggestions,
              source,
              model: `${target.provider}/${target.model}`,
            })
          } catch (err) {
            return Response.json({ ok: false, error: String(err?.message || err) }, { status: 502 })
          } finally {
            clearTimeout(timer)
            request.signal?.removeEventListener?.('abort', onAbort)
          }
        },
      })
    }, 'beautify: OMP AI ghost suggestion endpoint')
  })

  // 诊断只依赖 connection，LLM 未加载时仍然可用
  ctx.inject(['connection'], scoped => {
    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/diagnostics',
        methods: ['GET'],
        async fetch() {
          try {
            const result = await scanUiPlugins()
            return Response.json({ ok: true, ...result })
          } catch (err) {
            return Response.json({ ok: false, error: String(err?.message || err) }, { status: 500 })
          }
        },
      })
    }, 'beautify: read-only UI plugin diagnostics')

    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/wallpaper',
        methods: ['GET'],
        async fetch(request) {
          try {
            const url = new URL(request.url, 'http://localhost')
            const id = String(url.searchParams.get('id') || '').trim()
            if (!/^[a-z0-9_-]{1,24}$/i.test(id)) {
              return new Response('invalid wallpaper id', { status: 400 })
            }
            const filePath = join(WALLPAPER_DIR, `${id}.jpg`)
            const bytes = await readFile(filePath)
            return new Response(bytes, {
              status: 200,
              headers: {
                'content-type': 'image/jpeg',
                'cache-control': 'public, max-age=86400',
              },
            })
          } catch {
            return new Response('wallpaper not found', { status: 404 })
          }
        },
      })
    }, 'beautify: bundled anime theme wallpapers')

    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/sprite',
        methods: ['GET'],
        async fetch(request) {
          try {
            const url = new URL(request.url, 'http://localhost')
            const id = String(url.searchParams.get('id') || '').trim()
            if (!/^[a-z0-9_-]{1,32}$/i.test(id)) {
              return new Response('invalid sprite id', { status: 400 })
            }
            const svgPath = join(SPRITE_DIR, `${id}.svg`)
            try {
              const bytes = await readFile(svgPath)
              return new Response(bytes, {
                status: 200,
                headers: {
                  'content-type': 'image/svg+xml; charset=utf-8',
                  'cache-control': 'public, max-age=86400',
                },
              })
            } catch {
              const pngPath = join(SPRITE_DIR, `${id}.png`)
              const bytes = await readFile(pngPath)
              return new Response(bytes, {
                status: 200,
                headers: {
                  'content-type': 'image/png',
                  'cache-control': 'public, max-age=86400',
                },
              })
            }
          } catch {
            return new Response('sprite not found', { status: 404 })
          }
        },
      })
    }, 'beautify: bundled 3D theme sprites')
  })

  // 独立可选注入 agents / tokenMeter / compaction，避免任一服务加载顺序导致三条路由 404
  ctx.inject(['agents'], scoped => {
    scoped.effect(() => {
      contextRuntime.agents = scoped.agents || null
      return () => {
        if (contextRuntime.agents === scoped.agents) contextRuntime.agents = null
      }
    }, 'beautify: agents 服务接入')

    // 监听 agent/status 空闲瞬间：/goal 持续目标模式下两轮之间的 idle 窗口只有毫秒级，
    // 4 秒定时轮询撞不到；在 idle 事件里同步抢占 runMaintenance 压缩，压缩完毕后 /goal 会自动续跑下一轮。
    scoped.effect(() => {
      if (typeof scoped.on !== 'function') return () => {}
      return scoped.on('agent/status', payload => {
        if (payload?.status === 'idle' && payload.agent) {
          maybeAutoCompactAgent(scoped, payload.agent)
        }
      })
    }, 'beautify: agent/status 空闲瞬间自动压缩')
  })

  ctx.inject(['tokenMeter'], scoped => {
    scoped.effect(() => {
      contextRuntime.tokenMeter = scoped.tokenMeter || null
      return () => {
        if (contextRuntime.tokenMeter === scoped.tokenMeter) contextRuntime.tokenMeter = null
      }
    }, 'beautify: tokenMeter 服务接入')
  })

  ctx.inject(['compaction'], scoped => {
    scoped.effect(() => {
      contextRuntime.compaction = scoped.compaction || null
      return () => {
        if (contextRuntime.compaction === scoped.compaction) contextRuntime.compaction = null
      }
    }, 'beautify: compaction 服务接入')
  })

  ctx.inject(['commands'], scoped => {
    scoped.effect(() => {
      contextRuntime.commands = scoped.commands || null
      return () => {
        if (contextRuntime.commands === scoped.commands) contextRuntime.commands = null
      }
    }, 'beautify: commands 服务接入（/compact 链路）')
  })

  // ── 上下文自动压缩：后台调度 + 仅依赖 connection 的三条路由 ──────────────
  ctx.inject(['connection'], scoped => {
    void loadContextConfig()

    scoped.effect(() => {
      contextRuntime.scheduling = true
      const timer = setInterval(() => { void autoCompactTick(scoped).catch(() => {}) }, CONTEXT_TICK_MS)
      return () => {
        clearInterval(timer)
        contextRuntime.scheduling = false
      }
    }, 'beautify: 上下文自动压缩调度')

    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/context',
        methods: ['GET'],
        async fetch(request) {
          await loadContextConfig()
          let focus = ''
          try { focus = new URL(request.url).searchParams.get('session') || '' } catch {}
          return Response.json(contextSnapshot(scoped, focus))
        },
      })
    }, 'beautify: 上下文状态')

    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/context/config',
        methods: ['POST'],
        requestBody: 'buffered',
        async fetch(request) {
          await loadContextConfig()
          let body
          try { body = await request.json() } catch {
            return Response.json({ ok: false, error: 'invalid JSON' }, { status: 400 })
          }
          if (!body || typeof body !== 'object') {
            return Response.json({ ok: false, error: 'invalid body' }, { status: 400 })
          }
          const saved = await saveContextConfig(body)
          return Response.json({ ok: true, saved, config: contextRuntime.config })
        },
      })
    }, 'beautify: 上下文阈值保存')

    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register) return () => {}
      return scoped.connection.fetch.register({
        path: '/api/beautify/context/compact',
        methods: ['POST'],
        requestBody: 'buffered',
        async fetch(request) {
          let body
          try { body = await request.json() } catch {
            return Response.json({ ok: false, error: 'invalid JSON' }, { status: 400 })
          }
          const sessionId = String(body?.sessionId || '')
          const agent = sessionId ? findAgent(scoped, sessionId) : null
          if (!agent) {
            return Response.json({ ok: false, error: 'session-not-live', sessionId }, { status: 409 })
          }
          const outcome = await runCompaction(scoped, agent, 'manual')
          return Response.json({ ...outcome, sessionId })
        },
      })
    }, 'beautify: 手动压缩')
  })
}
