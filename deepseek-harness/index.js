/**
 * dsh-seasonal-themes — server half (DeepSeek Harness Cordis plugin).
 *
 * Registers an authenticated `/api/seasonal-themes/suggest` route bridged via
 * `connection.fetch.register` that calls `ctx.llm.stream` to generate concise,
 * context-aware OMP-style ghost prompt suggestions after each completed turn.
 */

export const name = 'seasonal-themes'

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

export function apply(ctx) {
  ctx.inject(['connection', 'llm'], scoped => {
    scoped.effect(() => {
      if (!scoped.connection?.fetch?.register || typeof scoped.llm?.stream !== 'function') {
        return () => {}
      }
      return scoped.connection.fetch.register({
        path: '/api/seasonal-themes/suggest',
        methods: ['POST'],
        requestBody: 'buffered',
        async fetch(request) {
          let body
          try {
            body = await request.json()
          } catch {
            return Response.json({ ok: false, error: 'invalid JSON' }, { status: 400 })
          }
          const turns = Array.isArray(body?.turns) ? body.turns : []
          const transcript = turns
            .slice(-4)
            .map(t => `${t?.role === 'user' ? '用户' : '助手'}: ${String(t?.text || '').trim().slice(0, 900)}`)
            .filter(Boolean)
            .join('\n\n')
          if (transcript.length < 4) {
            return Response.json({ ok: false, error: 'empty context' }, { status: 400 })
          }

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
                content: [{ type: 'text', text: `最近对话：\n${transcript}\n\n请预测用户下一句最可能发出的 1~3 条简短指令：` }],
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
    }, 'seasonal-themes: OMP AI ghost suggestion endpoint')
  })
}
