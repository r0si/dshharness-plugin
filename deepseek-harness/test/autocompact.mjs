/**
 * Host-half tests for the auto-compact threshold feature (no DSH runtime needed).
 *
 * Builds a fake Cordis context carrying the services the feature touches
 * (`connection`, `agents`, `tokenMeter`, `compaction`), runs `apply()` from
 * index.js, then drives the scheduler and the three routes:
 *
 *   · threshold trigger, idle-only, subagent skip, cooldown, busy retry
 *   · config validation/clamping plus on-disk persistence
 *   · manual compaction and its failure codes
 *
 * Usage: node test/autocompact.mjs
 */
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const failures = []
const notes = []
function check(cond, msg) {
  if (cond) notes.push(`ok   ${msg}`)
  else failures.push(msg)
}

// ── Isolate the on-disk config store ──────────────────────────────────────
const home = await mkdtemp(join(tmpdir(), 'dsh-beautify-ctx-'))
process.env.USERPROFILE = home
process.env.HOME = home
process.env.DSH_BEAUTIFY_CONTEXT_TICK_MS = '15'

const host = await import(`../index.js?test=${Date.now()}`)

// ── Fake agents / sessions ────────────────────────────────────────────────
const mkSession = (id, origin = null) => ({ id, header: { origin, cwd: 'C:/work' } })

const sessions = {
  root: mkSession('session-root'),
  running: mkSession('session-running'),
  child: mkSession('session-child', 'subagent'),
  late: mkSession('session-late'),
}
const pressure = new Map([
  ['session-root', { pressureTokens: 90_000, contextWindow: 100_000 }],
  ['session-running', { pressureTokens: 95_000, contextWindow: 100_000 }],
  ['session-child', { pressureTokens: 96_000, contextWindow: 100_000 }],
  ['session-late', { pressureTokens: 20_000, contextWindow: 100_000 }],
])
const openTurns = new Set()

const calls = []
let compactBehaviour = 'ok'

const routes = new Map()
const disposers = []

const scope = {
  effect(fn) {
    const disposer = fn()
    if (typeof disposer === 'function') disposers.push(disposer)
  },
  agents: {
    list: () => Object.values(sessions).map(session => ({ session })),
    turnBoundaryOf: session => ({ openTurnStartSeq: openTurns.has(String(session.id)) ? 3 : null }),
  },
  tokenMeter: {
    contextPressure: session => pressure.get(String(session.id)) || {},
  },
  compaction: {
    async compactNow(agent, signal) {
      const id = String(agent.session.id)
      calls.push({ id, aborted: signal?.aborted === true })
      if (compactBehaviour === 'busy') {
        const error = new Error('busy')
        error.code = 'busy'
        throw error
      }
      if (compactBehaviour === 'null') return null
      return { shadowedSeqs: [1, 2, 3], shadowedTokenCount: 40_000, summarySeq: 4 }
    },
  },
  connection: {
    fetch: {
      register(route) {
        routes.set(route.path, route)
        return () => { routes.delete(route.path) }
      },
    },
  },
}

const ctx = {
  inject(names, callback) {
    if (names.some(name => !scope[name])) return
    callback(scope)
  },
  effect(fn) {
    const disposer = fn()
    if (typeof disposer === 'function') disposers.push(disposer)
  },
}

host.apply(ctx)

check(routes.has('/api/beautify/context'), 'route /api/beautify/context registered')
check(routes.has('/api/beautify/context/config'), 'route /api/beautify/context/config registered')
check(routes.has('/api/beautify/context/compact'), 'route /api/beautify/context/compact registered')

// ── Route helpers ─────────────────────────────────────────────────────────
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

async function getState(query = '') {
  const route = routes.get('/api/beautify/context')
  const response = await route.fetch(new Request(`http://local/api/beautify/context${query}`))
  return response.json()
}
async function postConfig(body) {
  const route = routes.get('/api/beautify/context/config')
  const response = await route.fetch(new Request('http://local/api/beautify/context/config', {
    method: 'POST', body: JSON.stringify(body),
  }))
  return { status: response.status, body: await response.json() }
}
async function postCompact(sessionId) {
  const route = routes.get('/api/beautify/context/compact')
  const response = await route.fetch(new Request('http://local/api/beautify/context/compact', {
    method: 'POST', body: JSON.stringify({ sessionId }),
  }))
  return { status: response.status, body: await response.json() }
}

// ── Snapshot shape ────────────────────────────────────────────────────────
let state = await getState()
check(state.ok === true, 'state snapshot answers ok')
check(state.sessions.length === 4, `snapshot lists every live session (${state.sessions.length})`)
const rootRow = state.sessions.find(row => row.id === 'session-root')
check(rootRow && rootRow.ratio === 0.9 && rootRow.used === 90_000, 'snapshot carries pressure ratio and tokens')
check(state.config.enabled === false, 'auto compaction is off until the user enables it')
check(state.engine.compactionAvailable === true, 'engine reports the compaction seam as available')

// ── Config route: clamping + persistence ──────────────────────────────────
let saved = await postConfig({ enabled: false, threshold: 3.2, cooldownSec: 1, minTokens: -5 })
check(saved.body.ok === true && saved.body.config.threshold === 0.98, 'threshold clamps to 0.98')
const lowSaved = await postConfig({ threshold: 0.1 })
check(lowSaved.body.ok === true && lowSaved.body.config.threshold === 0.3, 'threshold lower bound clamps to 0.30')
check(saved.body.config.cooldownSec === 20, 'cooldown clamps to 20s')
check(saved.body.config.minTokens === 0, 'minTokens clamps to 0')
saved = await postConfig({ threshold: 0.5 })
check(saved.body.config.enabled === false && saved.body.config.threshold === 0.5, 'partial config keeps untouched fields')
check(saved.body.config.showDock === true, 'showDock defaults to true')
saved = await postConfig({ showDock: false })
check(saved.body.config.showDock === false, 'showDock can be toggled off')
await postConfig({ showDock: true })

await wait(40)
const configFile = join(home, '.dsh', 'dsh-beautify', 'context.json')
const storedJson = JSON.parse(await readFile(configFile, 'utf8'))
check(storedJson.threshold === 0.5 && storedJson.enabled === false, 'config persists to the host-side JSON store')

// ── Scheduler: disabled means hands off ───────────────────────────────────
calls.length = 0
await wait(70)
check(calls.length === 0, 'scheduler does nothing while auto compaction is off')

// ── Scheduler: threshold, idle-only, subagent skip ────────────────────────
openTurns.add('session-running')
calls.length = 0
await postConfig({ enabled: true, threshold: 0.5, cooldownSec: 20, minTokens: 0 })
await wait(90)
check(calls.some(call => call.id === 'session-root'), 'scheduler compacts the root session above threshold')
check(!calls.some(call => call.id === 'session-running'), 'scheduler skips a session with an open turn')
check(!calls.some(call => call.id === 'session-child'), 'scheduler skips subagent sessions')
check(!calls.some(call => call.id === 'session-late'), 'scheduler ignores a session below its own threshold')

state = await getState()
const rootAfter = state.sessions.find(row => row.id === 'session-root')
check(Boolean(rootAfter && rootAfter.attempts >= 1 && rootAfter.lastCompact), 'snapshot records the compaction outcome')

// ── Cooldown blocks an immediate second run ───────────────────────────────
calls.length = 0
await wait(90)
check(!calls.some(call => call.id === 'session-root'), 'cooldown prevents repeated compaction of the same session')
openTurns.delete('session-running')

// ── busy does not consume the cooldown (fresh session, no history) ────────
pressure.set('session-late', { pressureTokens: 97_000, contextWindow: 100_000 })
compactBehaviour = 'busy'
calls.length = 0
await wait(90)
const firstBusy = calls.filter(call => call.id === 'session-late').length
check(firstBusy > 0, 'a session without cooldown history is compacted immediately')
await wait(90)
check(
  calls.filter(call => call.id === 'session-late').length > firstBusy,
  'busy compaction is retried by the next tick',
)
const busyRow = (await getState()).sessions.find(row => row.id === 'session-late')
check(Boolean(busyRow && busyRow.lastError === 'busy'), 'snapshot surfaces the busy failure code')
compactBehaviour = 'ok'

// ── Manual compaction route ───────────────────────────────────────────────
await postConfig({ enabled: false })
const manual = await postCompact('session-root')
check(manual.status === 200 && manual.body.ok === true, 'manual compact succeeds on a live session')
check(Boolean(manual.body.compact && manual.body.compact.shadowed === 3), 'manual compact reports the shadowed item count')

// Returning null (nothing to compact) should not wipe previous lastCompact history
compactBehaviour = 'null'
const noop = await postCompact('session-root')
check(noop.status === 200 && noop.body.ok === true && noop.body.compact === null, 'nothing-to-compact returns ok with compact=null')
const rootAfterNoop = (await getState()).sessions.find(row => row.id === 'session-root')
check(Boolean(rootAfterNoop && rootAfterNoop.lastCompact && rootAfterNoop.lastCompact.shadowed === 3), 'null compact preserves previous lastCompact record')
compactBehaviour = 'ok'

const missing = await postCompact('session-nope')
check(missing.status === 409 && missing.body.error === 'session-not-live', 'unknown session id fails with session-not-live')

const badJsonRoute = routes.get('/api/beautify/context/config')
const badJson = await badJsonRoute.fetch(new Request('http://local/api/beautify/context/config', { method: 'POST', body: 'not-json' }))
check(badJson.status === 400, 'invalid JSON body is rejected')

// ── Dispose removes the scheduler and routes ──────────────────────────────
for (const dispose of disposers) dispose()
check(routes.size === 0, 'disposing the plugin unregisters every route')

// ── Strict Cordis Proxy regression: uninjected properties must never throw ─
const strictRoutes = new Map()
const strictDisposers = []
const strictInjectServices = {
  connection: {
    fetch: {
      register(spec) {
        const key = `${(spec.methods || ['GET'])[0]} ${spec.path}`
        strictRoutes.set(key, spec)
        return () => strictRoutes.delete(key)
      },
    },
  },
  agents: { list: () => [{ session: sessions.root }], turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
  tokenMeter: { contextPressure: () => ({ pressureTokens: 90000, contextWindow: 100000 }) },
  // Intentionally omit `compaction` to simulate strict Cordis throwing on uninjected access
}
function makeStrictScope(injected) {
  const allowed = new Set(injected)
  return new Proxy({}, {
    get(_target, prop) {
      if (prop === 'effect') {
        return fn => {
          const d = fn()
          if (typeof d === 'function') strictDisposers.push(d)
        }
      }
      if (prop === 'on') return () => () => {}
      if (prop === 'get') {
        return name => strictInjectServices[name]
      }
      if (allowed.has(String(prop))) return strictInjectServices[String(prop)]
      throw new Error(`cannot get property "${String(prop)}" without inject`)
    },
  })
}
const strictCtx = {
  inject(deps, fn) {
    if (deps.every(d => d in strictInjectServices)) fn(makeStrictScope(deps))
  },
}
let unhandled = null
const onUnhandled = err => { unhandled = err }
process.on('unhandledRejection', onUnhandled)
host.apply(strictCtx)

const strictCall = async (method, path, body) => {
  const spec = strictRoutes.get(`${method} ${path}`)
  if (!spec) throw new Error(`missing strict route ${method} ${path}`)
  const res = await spec.fetch({
    url: `http://localhost${path}`,
    async json() { return body },
  })
  return { status: res.status, data: await res.json() }
}

const strictSave = await strictCall('POST', '/api/beautify/context/config', { enabled: true, threshold: 0.3, cooldownSec: 20 })
check(strictSave.data.ok === true && strictSave.data.config.threshold === 0.3, 'strict Cordis: saving 30% threshold succeeds without throwing')
const strictSnap = await strictCall('GET', '/api/beautify/context')
check(strictSnap.data.ok === true && strictSnap.data.engine.compactionAvailable === false, 'strict Cordis: snapshot reports compactionAvailable=false without throwing')
await new Promise(r => setTimeout(r, 90))
check(unhandled === null, 'strict Cordis: autoCompactTick with missing compaction produces no unhandledRejection')
const strictManual = await strictCall('POST', '/api/beautify/context/compact', { sessionId: 'session-root' })
check(strictManual.data.ok === false && strictManual.data.error === 'compaction-unavailable', 'strict Cordis: manual compact returns compaction-unavailable cleanly')

process.off('unhandledRejection', onUnhandled)
for (const dispose of strictDisposers) dispose()

// ── Isolated compaction fallback via official `commands.execute('/compact')` ─
const cmdRoutes = new Map()
const cmdDisposers = []
let cmdMode = 'success'
const cmdCalls = []
const cmdServices = {
  connection: {
    fetch: {
      register(spec) {
        const key = `${(spec.methods || ['GET'])[0]} ${spec.path}`
        cmdRoutes.set(key, spec)
        return () => cmdRoutes.delete(key)
      },
    },
  },
  agents: { list: () => [{ session: sessions.root }], turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
  tokenMeter: { contextPressure: () => ({ pressureTokens: 90000, contextWindow: 100000 }) },
  commands: {
    find(_agent, name) { return name === 'compact' ? { name: 'compact' } : undefined },
    async execute(agent, line, attachments, signal) {
      cmdCalls.push({ id: agent.session.id, line, attachments: attachments.length, hasSignal: Boolean(signal) })
      if (cmdMode === 'success') {
        return {
          commandId: 'cmd-test-1',
          result: { kind: 'success', text: 'Compacted 12 history items (~42000 tokens).', sourceEventSeq: 88 },
        }
      }
      if (cmdMode === 'noop') {
        return { commandId: 'cmd-test-2', result: { kind: 'success', text: 'No compactable history yet.' } }
      }
      if (cmdMode === 'busy') {
        return {
          commandId: 'cmd-test-3',
          result: { kind: 'error', text: 'Compaction is unavailable because this process has an active compaction, or the agent is not idle.' },
        }
      }
      return undefined
    },
  },
}
const cmdCtx = {
  inject(deps, fn) {
    if (deps.every(d => d in cmdServices)) {
      const allowed = new Set(deps)
      fn(new Proxy({}, {
        get(_t, prop) {
          if (prop === 'effect') return f => { const d = f(); if (typeof d === 'function') cmdDisposers.push(d) }
          if (prop === 'on') return () => () => {}
          if (prop === 'get') return k => cmdServices[k]
          if (allowed.has(String(prop))) return cmdServices[String(prop)]
          throw new Error(`cannot get property "${String(prop)}" without inject`)
        },
      }))
    }
  },
}
host.apply(cmdCtx)
const cmdCall = async (method, path, body) => {
  const spec = cmdRoutes.get(`${method} ${path}`)
  const res = await spec.fetch({ url: `http://localhost${path}`, async json() { return body } })
  return { status: res.status, data: await res.json() }
}
const cmdSnap = await cmdCall('GET', '/api/beautify/context')
check(cmdSnap.data.ok === true && cmdSnap.data.engine.compactionAvailable === true, 'commands fallback: compactionAvailable=true when /compact is registered')
const cmdOk = await cmdCall('POST', '/api/beautify/context/compact', { sessionId: 'session-root' })
check(cmdOk.data.ok === true && cmdOk.data.compact?.shadowed === 12 && cmdOk.data.compact?.tokens === 42000 && cmdOk.data.compact?.summarySeq === 88, 'commands fallback: parses compacted items, tokens, and summarySeq')
cmdMode = 'noop'
const cmdNoop = await cmdCall('POST', '/api/beautify/context/compact', { sessionId: 'session-root' })
check(cmdNoop.data.ok === true && cmdNoop.data.compact === null, 'commands fallback: maps "No compactable history yet." to null')
cmdMode = 'busy'
const cmdBusy = await cmdCall('POST', '/api/beautify/context/compact', { sessionId: 'session-root' })
check(cmdBusy.data.ok === false && cmdBusy.data.error === 'busy', 'commands fallback: maps active/not-idle error text to "busy"')
for (const dispose of cmdDisposers) dispose()

// ── /goal continuous rounds: idle event preempts next round before microtask ─
const goalDisposers = []
const goalListeners = new Map()
const goalSession = mkSession('session-goal')
const goalAgent = { session: goalSession, status: 'running' }
let goalCompactedSync = false
let goalNextRoundBlockedByMaintenance = false
const goalServices = {
  connection: {
    fetch: {
      register() { return () => {} },
    },
  },
  agents: {
    list: () => [goalAgent],
    turnBoundaryOf: () => ({ openTurnStartSeq: goalAgent.status === 'idle' ? null : 1 }),
  },
  tokenMeter: {
    contextPressure: () => ({ pressureTokens: 50000, contextWindow: 100000 }),
  },
  commands: {
    find: (_a, name) => (name === 'compact' ? { name: 'compact' } : undefined),
    execute(agent, line) {
      if (line === '/compact' && agent.status === 'idle') {
        // Synchronously claim maintenance lock before yielding
        agent.status = 'maintenance'
        goalCompactedSync = true
        return Promise.resolve({
          commandId: 'cmd-goal-1',
          result: { kind: 'success', text: 'Compacted 8 history items (~24000 tokens).', sourceEventSeq: 99 },
        }).finally(() => { agent.status = 'idle' })
      }
      return Promise.resolve({ commandId: 'cmd-goal-busy', result: { kind: 'error', text: 'agent is not idle' } })
    },
  },
}
const goalCtx = {
  inject(deps, fn) {
    if (deps.every(d => d in goalServices)) {
      const allowed = new Set(deps)
      fn(new Proxy({}, {
        get(_t, prop) {
          if (prop === 'effect') return f => { const d = f(); if (typeof d === 'function') goalDisposers.push(d) }
          if (prop === 'on') {
            return (ev, cb) => {
              if (!goalListeners.has(ev)) goalListeners.set(ev, new Set())
              goalListeners.get(ev).add(cb)
              return () => goalListeners.get(ev).delete(cb)
            }
          }
          if (prop === 'get') return k => goalServices[k]
          if (allowed.has(String(prop))) return goalServices[String(prop)]
          throw new Error(`cannot get property "${String(prop)}" without inject`)
        },
      }))
    }
  },
}
host.apply(goalCtx)
// Simulate a /goal round ending: status flips to idle, driver schedules next round after flush microtask
goalAgent.status = 'idle'
const goalDriverMicrotask = Promise.resolve().then(() => {
  // Just like goal-round-driver's readyAfterCheckpoint(): checks agent.status === 'idle'
  goalNextRoundBlockedByMaintenance = goalAgent.status !== 'idle'
})
for (const cb of goalListeners.get('agent/status') || []) {
  cb({ agent: goalAgent, status: 'idle' })
}
await goalDriverMicrotask
check(goalCompactedSync === true, '/goal round boundary: agent/status idle synchronously triggers /compact')
check(goalNextRoundBlockedByMaintenance === true, '/goal round boundary: maintenance lock preempts next goal round until compaction finishes')
for (const dispose of goalDisposers) dispose()

// ── Anti-loop guard: no repeated compaction when idle or residual stays above threshold ─
const loopDisposers = []
const loopListeners = new Map()
const loopSession = mkSession('session-noloop')
const loopAgent = { session: loopSession, status: 'idle' }
let loopMeasureTokens = 50000
let loopLogRevision = 100
let loopCompactCount = 0
const loopServices = {
  connection: {
    fetch: {
      register() { return () => {} },
    },
  },
  agents: {
    list: () => [loopAgent],
    turnBoundaryOf: () => ({ openTurnStartSeq: null }),
  },
  tokenMeter: {
    // Stale provider pressure stays at 50000 even after compaction (mirrors real DSH behavior)
    contextPressure: () => ({ pressureTokens: 50000, contextWindow: 100000 }),
    measure: () => ({ totalTokens: loopMeasureTokens, logRevision: loopLogRevision }),
  },
  commands: {
    find: (_a, name) => (name === 'compact' ? { name: 'compact' } : undefined),
    async execute() {
      loopCompactCount += 1
      // Residual stays at 34% (still above 30% threshold!) and logRevision advances by 1 for summary
      loopMeasureTokens = 34000
      loopLogRevision += 1
      return {
        commandId: `cmd-loop-${loopCompactCount}`,
        result: { kind: 'success', text: 'Compacted 6 history items (~16000 tokens).', sourceEventSeq: loopLogRevision },
      }
    },
  },
}
const loopCtx = {
  inject(deps, fn) {
    if (deps.every(d => d in loopServices)) {
      const allowed = new Set(deps)
      fn(new Proxy({}, {
        get(_t, prop) {
          if (prop === 'effect') return f => { const d = f(); if (typeof d === 'function') loopDisposers.push(d) }
          if (prop === 'on') {
            return (ev, cb) => {
              if (!loopListeners.has(ev)) loopListeners.set(ev, new Set())
              loopListeners.get(ev).add(cb)
              return () => loopListeners.get(ev).delete(cb)
            }
          }
          if (prop === 'get') return k => loopServices[k]
          if (allowed.has(String(prop))) return loopServices[String(prop)]
          throw new Error(`cannot get property "${String(prop)}" without inject`)
        },
      }))
    }
  },
}
host.apply(loopCtx)
const fireLoopIdle = () => {
  for (const cb of loopListeners.get('agent/status') || []) cb({ agent: loopAgent, status: 'idle' })
}
const realNow = Date.now
let fakeNow = realNow()
Date.now = () => fakeNow
try {
  // 1st trigger: 50% >= 30% -> compacts once, residual drops to 34% (logRevision=101)
  fireLoopIdle()
  await new Promise(r => setTimeout(r, 30))
  check(loopCompactCount === 1, 'anti-loop: first idle above threshold compacts once')

  // Even after cooldown expires, same logRevision (no new messages) must NOT re-compact
  fakeNow += 600_000
  fireLoopIdle()
  await new Promise(r => setTimeout(r, 30))
  check(loopCompactCount === 1, 'anti-loop: no re-compaction after cooldown when logRevision unchanged')

  // Small new message (+1000 tokens -> 35% > 30% threshold, but below growth floor 34k+8k=42k) must NOT re-compact
  loopLogRevision += 2
  loopMeasureTokens = 35000
  fakeNow += 600_000
  fireLoopIdle()
  await new Promise(r => setTimeout(r, 30))
  check(loopCompactCount === 1, 'anti-loop: no re-compaction when residual > threshold without sufficient net token growth')

  // Substantial new conversation (+9000 tokens -> 43k >= 42k) after cooldown -> compacts again
  loopLogRevision += 10
  loopMeasureTokens = 43000
  fakeNow += 600_000
  fireLoopIdle()
  await new Promise(r => setTimeout(r, 30))
  check(loopCompactCount === 2, 'anti-loop: re-compacts once net token growth exceeds floor and cooldown elapsed')
} finally {
  Date.now = realNow
  for (const dispose of loopDisposers) dispose()
}

await rm(home, { recursive: true, force: true })

if (failures.length) {
  console.error(`FAIL (${failures.length})`)
  for (const failure of failures) console.error('  ✗ ' + failure)
  process.exit(1)
}
console.log(`PASS (${notes.length} checks)`)
process.exit(0)
