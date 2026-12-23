// 桌宠 · 真链路闭环验收（2026-12-14，内核 0.3 适配期新增）
//
// 与另外两个 e2e 的区别（别搞混，它们测的东西不一样）：
//   e2e_stream_pet.cjs      / e2e_pet_interaction.cjs → **注入 WS 桩**，只测渲染端自身逻辑；
//   本脚本                                            → **真 WebSocket + 真后端 :8000**，
//                                                        事件由 POST /api/plugin/dsh/{ingest,strip}
//                                                        注入（与插件实际发的 HTTP 完全同一条路）。
//
// 跑法（后端必须先起着，页面由后端静态托管）：
//   NODE_PATH=<repo>\澪Agent应用\node_modules node 澪Agent应用\tests\e2e_pet_live_bus.cjs
// 可用环境变量覆盖：PET_CHROME、PET_BASE_URL
//
// 覆盖四条通道（都是真落地断言，不是"函数被调用了"）：
//   [1] kind=bubble  → 说话气泡 #speech-bubble-text 出现插件文本
//   [2] kind=stream  → 逐 token 铺进横条 #pet-strip（用户裁决：流式正文走横条，不进气泡）
//   [3] /strip show  → 横条可见且有内容
//   [4] kind=phase   → 徽标 chip 切到 p-executing_tool，再回 p-idle
//
// 为什么当初需要它：0.3 适配期后端 `/ingest` 只认 phase，插件的心跳/气泡/流式信封
// （刻意不带 phase）全被 422 拒掉，**单元测试全绿但真链路一句话都不出**。
// 详见 docs/内核0.3适配-事件与API变更.md §4.5。
const { chromium } = require('playwright')
const os = require('node:os')
const path = require('node:path')

const BASE = process.env.PET_BASE_URL || 'http://127.0.0.1:8000'
const PAGE = `${BASE}/agent-app/live2d-pet/index.html`
const CHROME = process.env.PET_CHROME
  || 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let pass = 0
let fail = 0
function check(name, ok, detail) {
  if (ok) { pass += 1; console.log(`  [OK]   ${name}`) }
  else { fail += 1; console.log(`  [FAIL] ${name}${detail === undefined ? '' : ' — ' + detail}`) }
}

async function post(path, body) {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  let json = null
  try { json = await res.json() } catch (e) { json = null }
  return { status: res.status, json }
}

// 只注入 Electron preload 面（渲染端据此才连 WS）；**不注入 WebSocket 桩**，走真连接。
const INIT = () => {
  window.__rej = []
  window.addEventListener('unhandledrejection', (e) => {
    window.__rej.push(String((e.reason && e.reason.message) || e.reason))
  })
  // 真 WS 帧留档：dsh 本体被 plugin_self 标记隐藏后，不能再靠"首枚 chip"判断
  // phase 是否落地（徽标表里只有会话条目）。这里只旁路记录，不替换连接实现。
  window.__wsFrames = []
  const NativeWS = window.WebSocket
  window.WebSocket = function (...args) {
    const ws = new NativeWS(...args)
    ws.addEventListener('message', (event) => {
      try { window.__wsFrames.push(JSON.parse(event.data)) } catch (_) {}
    })
    return ws
  }
  window.WebSocket.prototype = NativeWS.prototype
  // 状态音效事件留档：音效模块赋值时 hook play，验证静音开关真能掐断定时音
  window.__sndLog = []
  let _petSoundApi
  Object.defineProperty(window, '__mioPetSound', {
    configurable: true,
    get() { return _petSoundApi },
    set(v) {
      _petSoundApi = v
      if (v && typeof v.play === 'function') {
        const orig = v.play
        v.play = function (name) { window.__sndLog.push(String(name)); return orig.apply(this, arguments) }
      }
    },
  })
  window.mioDesktop = {
    getState: () => Promise.resolve({ settings: {} }),
    setAlwaysOnTop() {}, setClickThroughLocked() {}, setInteractive() {},
    setLockControlAnchor() {}, setModelBounds() {}, setUiOpen() {},
    selectModel() {}, toggleChatWindow() {}, openAgent() {}, close() {},
    onMouseMove() {}, onClickThroughChanged() {}, onModelsChanged() {},
    onWindowStable() {},
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: CHROME })
  const page = await browser.newPage({ viewport: { width: 520, height: 700 } })
  await page.addInitScript(INIT)
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' })

  // 等 WS 真正连上（页面内部 socket 不可见，用徽标/快照落地当门闩）
  let ready = false
  for (let i = 0; i < 40; i += 1) {
    ready = await page.evaluate(() => Boolean(document.querySelector('#agent-badge .agent-badge-chip')
      || document.querySelector('#agent-badge')))
    if (ready) break
    await sleep(500)
  }
  check('渲染端就绪（徽标已构建，WS 已连）', ready)
  await sleep(1500)

  // ── [1] 气泡通道：插件 kind=bubble ──
  const bubbleText = '验收气泡·大肥鱼在线'
  const r1 = await post('/api/plugin/dsh/ingest', { kind: 'bubble', text: bubbleText, duration_ms: 0 })
  check('ingest kind=bubble 返回 200 且 delivered', r1.status === 200 && r1.json && r1.json.delivered === true,
    JSON.stringify(r1))
  let shown = ''
  for (let i = 0; i < 12; i += 1) {
    shown = await page.evaluate(() => {
      const el = document.getElementById('speech-bubble-text')
      return el ? String(el.textContent || '') : ''
    })
    if (shown.includes(bubbleText)) break
    await sleep(400)
  }
  check('气泡真的渲染出插件文本', shown.includes(bubbleText), JSON.stringify(shown.slice(0, 80)))

  // ── [2] 流式通道：插件 kind=stream（逐 token 铺到**横条**，按用户裁决不进气泡）──
  const r2 = await post('/api/plugin/dsh/ingest', {
    kind: 'stream',
    payload: {
      frame: 'text-chunks', texts: ['逐', 'token', '验收'], final_text: '逐token验收',
      dt: [80, 80, 80, 80], index: 0, session: 'accept-session', turn: 2, step: 1,
    },
  })
  check('ingest kind=stream 返回 200', r2.status === 200, JSON.stringify(r2))
  let streamed = ''
  for (let i = 0; i < 15; i += 1) {
    streamed = await page.evaluate(() => {
      const el = document.getElementById('pet-strip')
      return el ? String(el.textContent || '') : ''
    })
    if (streamed.includes('逐token验收')) break
    await sleep(400)
  }
  check('流式正文按 token 铺进横条', streamed.includes('逐token验收'), JSON.stringify(streamed.slice(0, 80)))

  // ── [3] 横条通道：/strip show（DSH 流式正文专用窗位）──
  const stripText = '横条验收·DSH 正在写代码'
  const r3 = await post('/api/plugin/dsh/strip', { kind: 'show', text: stripText, sticky: true })
  check('strip show 返回 200', r3.status === 200, JSON.stringify(r3))
  let strip = { text: '', visible: false }
  for (let i = 0; i < 12; i += 1) {
    strip = await page.evaluate(() => {
      const el = document.getElementById('pet-strip')
      if (!el) return { text: '', visible: false }
      const style = getComputedStyle(el)
      return {
        text: String(el.textContent || ''),
        visible: style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.1,
      }
    })
    if (strip.text.includes(stripText) && strip.visible) break
    await sleep(400)
  }
  check('横条真的显示且可见', strip.text.includes(stripText) && strip.visible, JSON.stringify(strip).slice(0, 120))

  // ── [4] phase 通道：WS agent_phase 真的落地 executing_tool ──
  // 2026-12-15：dsh 本体 chip 被 plugin_self 标记隐藏（一个会话只画会话徽标），
  // 因此不能再拿"首枚 chip"当判据；改看真 WS 帧，反而更贴近链路本身。
  const r4 = await post('/api/plugin/dsh/ingest', {
    kind: 'phase', phase: 'executing_tool', force: true,
    state: { tool: 'shell', plugin_owned: true },
  })
  check('ingest kind=phase 返回 200', r4.status === 200, JSON.stringify(r4))
  let phaseFrame = null
  for (let i = 0; i < 15; i += 1) {
    phaseFrame = await page.evaluate(() => (window.__wsFrames || []).find((f) => (
      f && f.type === 'agent_phase' && f.payload && f.payload.agent_id === 'dsh'
      && f.payload.phase === 'executing_tool'
    )) || null)
    if (phaseFrame) break
    await sleep(400)
  }
  check('WS agent_phase 落地 executing_tool（动画/状态徽标联动）',
    Boolean(phaseFrame), JSON.stringify(phaseFrame).slice(0, 180))

  // ── [5] 回到 idle，收尾不卡在工具态 ──
  await post('/api/plugin/dsh/ingest', { kind: 'phase', phase: 'idle', force: true, state: { plugin_owned: true } })
  await sleep(1200)
  const idleFrame = await page.evaluate(() => (window.__wsFrames || []).some((f) => (
    f && f.type === 'agent_phase' && f.payload && f.payload.agent_id === 'dsh'
    && f.payload.phase === 'idle'
  )))
  check('回 idle 生效', idleFrame)

  // ── [6] 上下文占用球：右键/径向「上下文」必须真的显示/隐藏球 ──
  // 2026-12-15：只写 orb.hidden=true 时 .ctx-orb 的 display:inline-flex 会盖掉
  // UA 的 [hidden]{display:none}，用户看到的就是"点了没反应"。本项真点两次。
  // ⚠ 夹具必须用**会话 agent_id**：默认 dsh 身份修复后带 plugin_self，渲染端
  //   按设计不画本体 chip；徽标容器 opacity=0 时球会一起收起（live2d-pet.js:3137），
  //   拿会话 id 推 phase 才能同时测到 chip 与球的联动。
  await post('/api/plugin/dsh/ingest', {
    kind: 'phase', phase: 'thinking', force: true, agent_id: 'dsh:e2e-ctx-session',
    state: { ctx_pressure: 55, plugin_owned: true },
  })
  let orbShown = false
  for (let i = 0; i < 15; i += 1) {
    orbShown = await page.evaluate(() => {
      const o = document.getElementById('ctx-orb')
      return Boolean(o && !o.hidden && getComputedStyle(o).display !== 'none')
    })
    if (orbShown) break
    await sleep(400)
  }
  check('上下文球出现', orbShown)

  const clickCtxItem = async () => {
    await page.evaluate(() => window.__mioPetDebug && window.__mioPetDebug.activateSlot('badge'))
    await sleep(250)
    return page.evaluate(() => {
      const b = [...document.querySelectorAll('.pie-sub-item')]
        .find((x) => x.textContent.includes('上下文'))
      if (!b) return false
      b.click()
      return true
    })
  }
  const clickedHide = await clickCtxItem()
  await sleep(900)
  const orbHidden = await page.evaluate(() => {
    const o = document.getElementById('ctx-orb')
    return Boolean(o && getComputedStyle(o).display === 'none')
  })
  check('点「上下文」后球隐藏（display:none）', clickedHide && orbHidden,
    JSON.stringify({ clickedHide, orbHidden }))

  const clickedShow = await clickCtxItem()
  await sleep(900)
  const orbRestored = await page.evaluate(() => {
    const o = document.getElementById('ctx-orb')
    return Boolean(o && !o.hidden && getComputedStyle(o).display !== 'none')
  })
  check('再点一次球恢复显示', clickedShow && orbRestored,
    JSON.stringify({ clickedShow, orbRestored }))

  // ── [7] 状态音效开关：关掉后相位跳变不得再触发音效（2026-12-15 用户报"固定时间一直响"）──
  // 用真 WS 事件驱动：工作态→完成态正常会响 task_end；关态必须零音效。
  // 钩子放在 INIT 里（见 __sndLog），这里只清日志 + 读结果。
  const clickSoundItem = async () => {
    await page.evaluate(() => window.__mioPetDebug && window.__mioPetDebug.activateSlot('badge'))
    await sleep(250)
    return page.evaluate(() => {
      const b = [...document.querySelectorAll('.pie-sub-item')]
        .find((x) => x.textContent.includes('状态音效'))
      if (!b) return false
      b.click()
      return true
    })
  }
  const drivePhaseJump = async () => {
    // 预热：新 agent 首帧 prevPhase 为空，先落一个工作态建立可比前值
    await post('/api/plugin/dsh/ingest', {
      kind: 'phase', phase: 'thinking', force: true, agent_id: 'dsh:sound-e2e',
      state: { plugin_owned: true },
    })
    await sleep(600)
    await post('/api/plugin/dsh/ingest', {
      kind: 'phase', phase: 'executing_tool', force: true, agent_id: 'dsh:sound-e2e',
      state: { plugin_owned: true },
    })
    await sleep(650)
    await post('/api/plugin/dsh/ingest', {
      kind: 'phase', phase: 'complete', force: true, agent_id: 'dsh:sound-e2e',
      state: { plugin_owned: true },
    })
    await sleep(850)
  }
  // 默认开：先确认开态确实会响（证明夹具真能触发，避免"关态没响"是假阳性）
  await page.evaluate(() => { window.__sndLog = [] })
  await drivePhaseJump()
  const openSounds = await page.evaluate(() => (window.__sndLog || []).slice())
  check('开态：工作→完成会触发 task_end 音效', openSounds.includes('task_end'),
    JSON.stringify(openSounds))

  const soundClickedOff = await clickSoundItem()
  await sleep(250)
  const soundOff = await page.evaluate(() => localStorage.getItem('mio_pet_sound_enabled') === '0')
  check('点「状态音效」写入关闭偏好', soundClickedOff && soundOff,
    JSON.stringify({ soundClickedOff, soundOff }))

  await page.evaluate(() => { window.__sndLog = [] })
  await drivePhaseJump()
  const mutedSounds = await page.evaluate(() => (window.__sndLog || []).slice())
  check('关态：相位跳变零音效（定时音被掐断）', mutedSounds.length === 0,
    JSON.stringify(mutedSounds))

  const soundClickedOn = await clickSoundItem()
  await sleep(250)
  const soundOn = await page.evaluate(() => localStorage.getItem('mio_pet_sound_enabled') === '1')
  check('再点一次恢复音效', soundClickedOn && soundOn,
    JSON.stringify({ soundClickedOn, soundOn }))

  const rej = await page.evaluate(() => window.__rej || [])
  check('页面无未捕获 Promise 异常', rej.length === 0, JSON.stringify(rej).slice(0, 200))

  await page.screenshot({ path: path.join(os.tmpdir(), 'pet_live_bus.png') })
  await browser.close()

  console.log(`\n结果：${pass} 通过 / ${fail} 失败`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error('验收脚本异常：', err && err.message)
  process.exit(2)
})
