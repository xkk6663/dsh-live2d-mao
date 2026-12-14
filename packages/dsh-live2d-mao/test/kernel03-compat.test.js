/**
 * DSH 0.3 内核适配回归（2026-12-14）
 *
 * 依据是内核 0.3.0-rc.2 自己生成的类型目录（`@deepseek-ai/dsh/docs/persistence-catalog.zh.md`
 * 与 `docs/subsystems/*.zh.md`），不是猜的：
 *
 *   | 事件 | 0.2 及更早（本插件原先按它写） | 0.3 |
 *   |---|---|---|
 *   | `assistant/message` | `data.content:[...]` | `data.message: AssistantMessage`（正文在 `message.content`）|
 *   | `tool/result`       | `data.name` + `data.isError/error` | `data.message: ToolResultMessage`（只有 `toolCallId`，名字要回查 `tool/call`；失败在 `message.isError`，原因在 `data.error.reason`）|
 *   | `turn/end`          | `reason: '...'` 或 `{kind}` | `reason: { kind, error?: LlmFailure }`（`LlmFailure.message`）|
 *   | 路由注册            | `{ method, path, handler }` | `{ kind:'exact'\|'prefix', path, handler }`（多了 `kind`，`method` 不再是字段）|
 *   | 宿主栅栏            | `connection.requestRejection(req)` | `connection.admit(request) → {peer}\|{rejection}` |
 *   | 上下文压力          | `sessionProjections.stateOf(session,key)` | `tokenMeter.contextPressure(session)` / `sessionProjections.getProjections(session,[key])` |
 *
 * 这一组用例**只用 0.3 的形状**，确保新形状本身就能把 12 态推到该到的位置；
 * 旧形状的兼容由既有用例（phases/push/entry）继续守着。
 */

import test from 'node:test'
import assert from 'node:assert/strict'

import { emptyFacts, foldEvent, extractText, isTextOnlyMessage, messageOf } from '../lib/facts.js'
import { phaseForFacts } from '../lib/phase-map.js'
import { createConnector } from '../lib/events.js'
import { createPusher } from '../lib/push/pusher.js'
import { createMockTransport } from '../lib/push/transports/mock.js'
import { readProjection, readContextPressure } from '../lib/projections.js'
import { createRejectionGate } from '../lib/security/fence.js'
import plugin from '../lib/index.js'

const quiet = { info: () => {}, warn: () => {}, debug: () => {} }

/** 喂一串 0.3 形状的事件，返回最终 `{phase, state}`。 */
function drive(events, session = { id: 's1' }) {
  const facts = emptyFacts()
  for (const ev of events) foldEvent(facts, ev, session)
  return phaseForFacts(facts)
}

/** 0.3 `AssistantMessage`（`packages/llm/llm/src/message.ts`）。 */
function assistantMessage(text, extraBlocks = []) {
  return {
    role: 'assistant',
    id: 'm1',
    source: { kind: 'model', model: 'deepseek-chat', provider: 'deepseek' },
    content: [{ type: 'text', text }].concat(extraBlocks),
  }
}

/** 0.3 `ToolResultMessage`。 */
function toolResultMessage(callId, text, isError) {
  const message = {
    role: 'tool',
    id: 'tr1',
    toolCallId: callId,
    source: { kind: 'tool', callId },
    content: [{ type: 'text', text }],
  }
  if (isError) message.isError = true
  return message
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. 消息体位置：0.3 在 data.message
// ─────────────────────────────────────────────────────────────────────────────

test('0.3 · messageOf 取 data.message；旧形状原样返回', () => {
  const wrapped = { turn: 1, step: 1, message: assistantMessage('你好'), stream: [] }
  assert.equal(messageOf(wrapped).role, 'assistant')
  assert.equal(extractText(wrapped), '你好')
  assert.equal(isTextOnlyMessage(wrapped), true)

  // 旧形状（0.2 日志）
  const legacy = { content: [{ type: 'text', text: '旧' }] }
  assert.equal(messageOf(legacy), legacy)
  assert.equal(extractText(legacy), '旧')
})

test('0.3 · 可达 streaming —— assistant/message.data.message 纯文字', () => {
  const r = drive([
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'step/start', data: { turn: 1, step: 1 } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: assistantMessage('这是正文'), stream: [] } },
  ])
  assert.equal(r.phase, 'streaming')
})

test('0.3 · 含 tool-call 块的 0.3 消息不得误报 streaming', () => {
  const r = drive([
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'step/start', data: { turn: 1, step: 1 } },
    {
      type: 'assistant/message',
      data: {
        turn: 1,
        step: 1,
        message: assistantMessage('我看看', [
          { type: 'tool-call', toolCallId: 'c1', toolName: 'read_file', args: '{}' },
        ]),
        stream: [],
      },
    },
  ])
  assert.equal(r.phase, 'thinking')
})

// ─────────────────────────────────────────────────────────────────────────────
// 2. 工具：tool/call 只有 callId → tool/result 靠 callId 回查名字
// ─────────────────────────────────────────────────────────────────────────────

test('0.3 · tool/call + tool/result：名字经 callId 回查保留、active 归零', () => {
  const facts = emptyFacts()
  foldEvent(facts, { type: 'turn/start', data: { turn: 1 } })
  foldEvent(facts, { type: 'step/start', data: { turn: 1, step: 1 } })
  foldEvent(facts, {
    type: 'tool/call',
    data: { turn: 1, step: 1, callId: 'c9', name: 'pwsh', arguments: '{}' },
  })
  assert.equal(phaseForFacts(facts).phase, 'executing_tool')
  assert.equal(facts.tool_names.c9, 'pwsh', 'callId → 名字必须记下')

  foldEvent(facts, {
    type: 'tool/result',
    data: { turn: 1, step: 1, message: toolResultMessage('c9', 'done') },
  })
  const after = phaseForFacts(facts)
  assert.notEqual(after.phase, 'executing_tool')
  assert.equal(after.state.tool, 'pwsh', 'tool/result 不带名字，必须回查出 pwsh')
  assert.equal(facts.tool_names.c9, undefined, '配对的 callId 应清掉，防表增长')
})

test('0.3 · tool/result 失败：message.isError + error.reason 抽成一行原因', () => {
  const facts = emptyFacts()
  foldEvent(facts, { type: 'turn/start', data: { turn: 1 } })
  foldEvent(facts, { type: 'tool/call', data: { turn: 1, step: 1, callId: 'x', name: 'write_file', arguments: '{}' } })
  foldEvent(facts, {
    type: 'tool/result',
    data: {
      turn: 1,
      step: 1,
      message: toolResultMessage('x', 'permission denied', true),
      error: { name: 'ToolError', code: 'EACCES', reason: 'permission denied' },
    },
  })
  assert.equal(facts.errored, true)
  assert.match(facts.last_error, /permission denied/)
  assert.doesNotMatch(facts.last_error, /\[object Object\]/, '不能把对象直接 stringify 出去')
})

// ─────────────────────────────────────────────────────────────────────────────
// 3. turn/end：reason 是对象，错误原因在 reason.error.message
// ─────────────────────────────────────────────────────────────────────────────

test('0.3 · turn/end {kind:error, error:LlmFailure} → error 态并带出原因', () => {
  const r = drive([
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'step/start', data: { turn: 1, step: 1 } },
    {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'error', error: { message: 'provider 429', code: 'RATE_LIMIT' } } },
    },
  ])
  assert.equal(r.phase, 'error')
  assert.match(String(r.state.error), /provider 429/)
})

test('0.3 · turn/end {kind:completed} → complete', () => {
  const r = drive([
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ])
  assert.equal(r.phase, 'complete')
})

// ─────────────────────────────────────────────────────────────────────────────
// 4. 路由注册：0.3 的 kind:'exact'
// ─────────────────────────────────────────────────────────────────────────────

function makeHarness(opts = {}) {
  const record = { indexInject: [], sessionEvent: [], streamEvent: [], routes: [], effects: [], injectCalls: [] }
  const services = {
    webServer: { register: (route) => { record.routes.push(route); return () => {} } },
    connection: opts.connection === undefined
      ? { admit: () => ({ peer: {} }) }
      : opts.connection,
    sessionProjections: opts.sessionProjections === undefined ? null : opts.sessionProjections,
    tokenMeter: opts.tokenMeter === undefined ? null : opts.tokenMeter,
  }
  const ctx = {
    on(event, cb, o) {
      if (event === 'webserver/index-inject') record.indexInject.push({ cb, o })
      else if (event === 'session/event') record.sessionEvent.push({ cb, o })
      else if (event === 'agent/assistant-stream') record.streamEvent.push({ cb, o })
      return () => {}
    },
    get: (name) => services[name] ?? null,
    webServer: services.webServer,
  }
  const root = {
    on(event, cb) {
      if (event === 'webserver/index-inject') record.indexInject.push({ cb })
      return () => {}
    },
    effect(fn) { record.effects.push(fn); return () => {} },
    inject(deps, cb) { record.injectCalls.push(deps); if (!opts.skipRun) cb(ctx) },
  }
  return { root, ctx, record, services }
}

test('0.3 · 路由带 kind:exact（0.3 路由表按 kind 分桶，不再有 method 字段）', () => {
  const h = makeHarness()
  plugin.apply(h.root)
  // 4 条只读 + 设置页数据面 3 个（GET/POST /settings、POST /pet-action），均走同一栅栏
  assert.equal(h.record.routes.length, 7)
  for (const r of h.record.routes) {
    assert.equal(r.kind, 'exact', `${r.path} 必须是 exact 路由`)
    assert.equal(typeof r.handler, 'function')
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// 5. 宿主栅栏：connection.admit 通道
// ─────────────────────────────────────────────────────────────────────────────

function res() {
  const r = { statusCode: null, ended: false, setHeader() {}, end() { r.ended = true } }
  return r
}

test('0.3 · 只有 admit 的宿主：插件不代调（要额外注入 connection.authentication），自校验完整承担', () => {
  const warnings = []
  let called = false
  const gate = createRejectionGate({
    connectionFence: () => ({
      admit() { called = true; return { peer: {} } },
    }),
    warn: (m) => warnings.push(m),
    env: {},
  })
  assert.ok(!warnings.some((w) => w.includes('不可用')), 'host 有 admit 就不是"栅栏不可用"')
  assert.ok(warnings.some((w) => w.includes('admit')), '应如实说明 0.3 通道变化')

  const ok = res()
  assert.equal(gate.rejected({ method: 'GET', headers: { host: '127.0.0.1:3097' } }, ok), false)
  assert.equal(called, false, '绝不能去调 admit —— 在插件 fork 里必抛（实测）')

  // 非回环 Host：0.3 下没有可委托的栅栏 → 插件自己 fail-closed
  const bad = res()
  assert.equal(gate.rejected({ method: 'GET', headers: { host: 'evil.example.com' } }, bad), true)
  assert.equal(bad.statusCode, 403)
})

// ─────────────────────────────────────────────────────────────────────────────
// 6. 投影：0.3 的 getProjections / tokenMeter.contextPressure
// ─────────────────────────────────────────────────────────────────────────────

test('0.3 · readProjection 走 getProjections(session,[key])', () => {
  const svc = {
    getProjections(session, keys) {
      assert.deepEqual(keys, ['contextPressure'])
      return { asOfSeq: 3, values: { contextPressure: { pressureTokens: 50, contextWindow: 200 } }, meta: {} }
    },
  }
  assert.deepEqual(readProjection(svc, { id: 's' }, 'contextPressure'), { pressureTokens: 50, contextWindow: 200 })
})

test('0.3 · 旧 stateOf 读面仍兼容（0.2 宿主）', () => {
  const svc = { stateOf: () => ({ surfaceTokens: 7 }) }
  assert.deepEqual(readProjection(svc, { id: 's' }, 'contextPressure'), { surfaceTokens: 7 })
})

test('0.3 · 压力优先直读 tokenMeter.contextPressure，缺失才回落投影', () => {
  const meter = { contextPressure: () => ({ pressureTokens: 10, contextWindow: 100 }) }
  assert.deepEqual(readContextPressure(null, meter, { id: 's' }), { pressureTokens: 10, contextWindow: 100 })

  const svc = { getProjections: () => ({ values: { contextPressure: { surfaceTokens: 5 } } }) }
  assert.deepEqual(readContextPressure(svc, { contextPressure: () => { throw new Error('x') } }, { id: 's' }),
    { surfaceTokens: 5 })
})

// ─────────────────────────────────────────────────────────────────────────────
// 7. 端到端：0.3 事件 → push 信封里带 ctx_pressure
// ─────────────────────────────────────────────────────────────────────────────

test('0.3 · 会话事件经 connector 推出 ctx_pressure（tokenMeter 直读）', async () => {
  const transport = createMockTransport()
  const pusher = createPusher({ transport, logger: quiet })
  const connector = createConnector({
    pusher,
    logger: quiet,
    tokenMeterService: () => ({ contextPressure: () => ({ pressureTokens: 40, contextWindow: 160 }) }),
  })
  connector.handleSessionEvent({ id: 's1' }, { type: 'turn/start', data: { turn: 1 } })
  connector.handleSessionEvent({ id: 's1' }, { type: 'step/start', data: { turn: 1, step: 1 } })
  const r = connector.handleSessionEvent({ id: 's1' }, {
    type: 'assistant/message',
    data: { turn: 1, step: 1, message: assistantMessage('hi'), stream: [] },
  })
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(r.phase, 'streaming')
  assert.equal(transport.last.state.ctx_pressure, 25, '40/160 = 25%')
  assert.equal(transport.last.state.session, 's1')
})
