/**
 * DSH 0.4 内核适配回归（2026-12-30，0.4.0-rc.2 实测）
 *
 * 依据是 0.4.0-rc.2 app.asar 内的源码与类型目录（不是猜的）：
 *
 *   | 点 | 0.3 / 更早 | 0.4.0-rc.2 |
 *   |---|---|---|
 *   | `agent/assistant-stream` 帧 | 紧凑记录 `{type:'text-chunks', time0, index, dt, texts}` | `{type:'start'|'chunk'|'end', attemptId, revision, ...}`，`chunk` 帧里是原始 `StreamChunk`：`text-delta {index, text}` / `reasoning-delta` / `tool-call-delta` / `block-end {index, block}` |
 *   | `agent/assistant-stream` payload | `{agent, frame}`（session 在 `agent.session`） | 同左；**没有 `payload.session`** |
 *   | 其余（session/event、tool/call、turn/end、webserver kind、getProjections、tokenMeter） | — | 复核签名未变（见 docs/内核0.4适配-事件与API变更.md） |
 *
 * 这一组用例只驱动 0.4 的真实形状；旧 `text-chunks` 兼容由 stream.test.js / entry.test.js 守着。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

import { parseStreamFrame, createStreamAssembler } from '../lib/stream.js'

// ── 捕获 strip 通道的 HTTP 调用（host 侧 stripRemote 用 globalThis.fetch） ──
const calls = []
globalThis.fetch = async (url, init) => {
  let body = null
  try { body = JSON.parse(String((init && init.body) || '{}')) } catch (_) { body = null }
  calls.push({ url: String(url), method: (init && init.method) || 'GET', body })
  return { ok: true, status: 200, json: async () => ({ ok: true, delivered: true }) }
}

const plugin = (await import('../lib/index.js')).default

function makeHarness() {
  const record = { indexInject: [], sessionEvent: [], streamEvent: [], routes: [], effects: [], injectCalls: [] }
  const services = {
    webServer: { register: (route) => { record.routes.push(route); return () => {} } },
    connection: { admit: () => ({ peer: {} }) },
    sessionProjections: null,
    tokenMeter: null,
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
    inject(deps, cb) { record.injectCalls.push(deps); cb(ctx) },
  }
  return { root, record }
}

/** 0.4 的 assistant-stream chunk 帧。 */
function chunk04(chunk, extra = {}) {
  return { type: 'chunk', attemptId: 's1:1', revision: 2, index: 0, time: 4000, chunk, ...extra }
}

test('0.4 · entry：text-delta 帧 → strip append，且 sessionId 取自 payload.agent.session', async () => {
  calls.length = 0
  const h = makeHarness()
  plugin.apply(h.root)
  assert.equal(h.record.streamEvent.length, 1, '应订阅 agent/assistant-stream')
  const cb = h.record.streamEvent[0].cb

  const payload = {
    agent: { session: { id: 'sess-04' } },
    frame: chunk04({ type: 'text-delta', index: 0, text: '你好' }),
  }
  assert.doesNotThrow(() => cb(payload))
  await new Promise((r) => setImmediate(r))

  const strips = calls.filter((c) => /\/api\/plugin\/dsh\/strip$/.test(c.url))
  assert.equal(strips.length, 1, '应发出一次 strip 请求')
  assert.equal(strips[0].body.kind, 'append')
  assert.equal(strips[0].body.text, '你好')
  assert.equal(strips[0].body.sessionId, 'sess-04', 'session 必须来自 agent.session.id（0.4 payload 无 session 字段）')
})

test('0.4 · entry：start / reasoning-delta / tool-call-delta / end 都不推 strip', async () => {
  await new Promise((r) => setImmediate(r))
  calls.length = 0
  const h = makeHarness()
  plugin.apply(h.root)
  const cb = h.record.streamEvent[0].cb

  cb({ agent: { session: { id: 's2' } }, frame: { type: 'start', attemptId: 's2:1', revision: 1, turn: 1, step: 1 } })
  cb({ agent: { session: { id: 's2' } }, frame: chunk04({ type: 'reasoning-delta', index: 0, text: '推理' }) })
  cb({ agent: { session: { id: 's2' } }, frame: chunk04({ type: 'tool-call-delta', index: 1, id: 'c1', name: 'pwsh', argumentsDelta: '{"a"' }) })
  cb({
    agent: { session: { id: 's2' } },
    frame: { type: 'end', attemptId: 's2:1', revision: 9, index: 2, outcome: { kind: 'committed', eventType: 'assistant/message', seq: 3 } },
  })
  await new Promise((r) => setImmediate(r))

  assert.equal(calls.filter((c) => /\/api\/plugin\/dsh\/strip$/.test(c.url)).length, 0,
    '推理/工具调用/边界帧不得外发')
})

test('0.4 · entry：因果/事件流的 session/event 仍驱动 phase（0.4 形状）', async () => {
  const h = makeHarness()
  plugin.apply(h.root)
  assert.ok(h.record.sessionEvent.length >= 1)
  const cb = h.record.sessionEvent[0].cb
  const msg = { role: 'assistant', id: 'm1', source: { kind: 'model' }, content: [{ type: 'text', text: '正文' }] }

  assert.doesNotThrow(() => {
    cb({ id: 's3' }, { type: 'turn/start', data: { turn: 1 } })
    cb({ id: 's3' }, { type: 'step/start', data: { turn: 1, step: 1 } })
    cb({ id: 's3' }, { type: 'assistant/message', data: { turn: 1, step: 1, message: msg, stream: [] } })
    cb({ id: 's3' }, { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } })
  })
  const snap = h.record.routes.find((r) => r.path === '/dsh-live2d-mao/status')
  assert.ok(snap, 'status 路由应在位')
  assert.equal(snap.kind, 'exact', '0.4 路由仍按 kind 分桶')
  await new Promise((r) => setImmediate(r))
})

test('0.4 · 0.4 帧与旧 text-chunks 帧可混收（装配器不串台）', () => {
  const a = createStreamAssembler()
  const p1 = parseStreamFrame(chunk04({ type: 'text-delta', index: 0, text: 'AB' }), { session: 's1' })
  const p2 = parseStreamFrame({ type: 'text-chunks', time0: 1, index: 0, dt: [], texts: ['CD'] }, { session: 's1' })
  assert.ok(p1 && p2)
  a.push(p1)
  a.push(p2)
  assert.equal(a.finalText('s1'), 'ABCD')
})

test('0.4 · package.json engines 覆盖 0.4.x（<0.5.0）', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.match(pkg.engines.dsh, /0\.5\.0/)
  assert.match(pkg.engines.dsh, />=0\.3\.0-rc\.2/)
})
