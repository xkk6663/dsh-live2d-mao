/**
 * DSH-Live2D-Mao —— DSH 专用 Live2D 桌宠连接器（Cordis 插件宿主侧入口）
 *
 * 形态（裁决 D4，且经 M5 spike 源码级确证）：**插件只推事件，不持有窗口**。
 * 插件宿主跑在 `ELECTRON_RUN_AS_NODE=1` 的子进程里，`require('electron')`
 * 拿到的是 Node 兼容层（无 BrowserWindow），且宿主与 Electron 之间只有
 * 白名单 IPC —— **没有任何通道能让插件申请开窗**。所以桌宠渲染固定在
 * 独立 Electron 壳（`start_mio.ps1` 手动启动），插件只负责"把 DSH 在干什么"推出去。
 *
 * 三条踩坑结论（whale-widget 教训，必须继承）：
 *   ① `apply()` **第一件事就注册注入行** —— 宿主只在启动时收集一次，
 *      晚了整个会话拿不到（这就是 whale #152/#153 那个无法稳定复现的竞态）；
 *   ② 注入行用 `kind:'script'` **内联**，不要 `script-src` —— 后者失败会
 *      reject 掉 `__DSH_BOOT_READY__`，**整个应用起不来**（issue #154）；
 *   ③ 前端文件由宿主**按 mtime 热读取**（改完即生效，无需重启宿主）。
 */

import { createConnector } from './events.js'
import { createLauncher, isDesktopRuntime } from './launch.js'
import { createConfigSchema } from './config.js'
import { PHASES, WORK_PHASES, FACT_PHASES } from './phases.js'
import { isTextOnlyMessage, extractText } from './facts.js'
import { createPusher, AGENT_ID, AGENT_NAME, AGENT_ACCENT, PLUGIN_ID, PLUGIN_NAME } from './push/pusher.js'
import { createHttpTransport } from './push/transports/http.js'
import { createStripRemote } from './push/strip-remote.js'
import { createRejectionGate } from './security/fence.js'
import { createStreamAssembler, parseStreamFrame } from './stream.js'
import { createBubbleStack, isSubSession, sessionIdOf, MAX_SESSION_BUBBLES } from './bubble-stack.js'
import { createStripController, STRIP_STYLE_KEYS } from './strip.js'
import { safeCall } from './util.js'

/**
 * 桌面端结构化注入行的内联脚本文本。
 *
 * 为什么是"我们自己建 <script> 并**吞掉** onerror"，而不是让宿主去 load：
 * 宿主把这张表在**宿主启动时收集一次**后缓存，**没有任何刷新路径**。
 * 插件在运行期被关掉时表里仍留着这一行，而我们注册的 `/dsh-live2d-mao/*` 路由
 * 已注销 → 加载 404。内联行 + 吞掉 onerror 让我们**永远不会因为自己的
 * 前端资源缺失而把宿主拖挂**（whale #154 的原始致命错误就是这条）。
 *
 * ────────────────────────────────────────────────────────────────────────
 * ⚠ 这条注入行的定位（2026-10-16 定稿，避免后人误以为它是功能主路径）
 * ────────────────────────────────────────────────────────────────────────
 * 它**不是**横条/气泡的投递通道。DSH GUI 窗口里**没有** `window.__mioPetStrip`
 * （那是**桌宠窗口**的核心 API），所以在这里注入脚本无论如何也够不到桌宠。
 * 真正的链路是宿主侧的：::
 *
 *   插件(宿主) → POST /api/plugin/dsh/{ingest,strip} → 总线 → WS → 桌宠窗口
 *
 * 那这条行还有什么用？**它验证 whale 的两条致命踩坑结论**：
 *   ① `apply()` 第一件事就注册注入行（晚了宿主就收集不到）；
 *   ② 注入行必须用 `kind:'script'` **内联**，不能用 `script-src`
 *      （后者失败会 reject 整个 boot，应用起不来）。
 * 这两条是「插件形态能不能用」的地基，值得留一条**真实生效**的注入行来守住它。
 *
 * 因此 `/dsh-live2d-mao/bridge.js` 现在由本插件**真的提供**（见下方 registerRoute），
 * 内容是一个极小的探针：挂 `window.__maoPetBridge` 并回传一次握手。
 * 这样"注入行是否真的进了页面"**可被验证**，而不是靠一个 404 猜。
 * 它**只做自证**，不参与任何业务投递 —— 桌宠连接完全不依赖它。
 */
const DESKTOP_BRIDGE_ROW_TEXT =
  '(function(){try{var d=document.body||document.head||document.documentElement;if(!d)return;'
  + 'var s=document.createElement("script");s.src="/dsh-live2d-mao/bridge.js";'
  + 's.onerror=function(){};d.appendChild(s)}catch(e){}})()'

/** 注入行去重标记。 */
const BRIDGE_SRC_MARK = '/dsh-live2d-mao/bridge.js'

/**
 * DSH 唤起桌宠的延迟（ms）。
 *
 * 不立刻拉的理由：apply 时刻 DSH 自己还在起窗口/加载 profile，这时再 spawn 一个
 * uvicorn + Electron 会和宿主抢磁盘 IO，用户那边表现为"DBS 启动特别慢"。
 * 900ms 足够 DSH 完成首屏，又不至于让桌宠明显迟到。
 */
const PET_AUTOSTART_DELAY_MS = 900

/** 斜杠命令名（不带斜杠，必须小写）。 */
const MAO_COMMAND_NAME = 'mao'

/**
 * `bridge.js` 的响应体：一个**只做自证**的极小探针。
 *
 * 不碰 DOM、不碰业务、不依赖任何核心 API —— 只为回答一个问题：
 * "注入行到底有没有进到 DSH GUI 页面里"。
 * 排障时在 DSH GUI 的 devtools 里看 `window.__maoPetBridge` 即可。
 */
const BRIDGE_JS_BODY = `/* dsh-live2d-mao bridge (self-check beacon only) */
(function () {
  try {
    window.__maoPetBridge = {
      plugin: 'dsh-live2d-mao',
      at: Date.now(),
      // 供排障：确认注入行确实进了本窗口
      note: 'injection row OK; pet delivery is host-side (HTTP -> bus -> WS)',
    }
  } catch (e) {}
})()
`

/**
 * 设置卡片 schema（可能为 undefined）。
 *
 * 只在 DSH 设置页需要时存在：拿不到 schemastery 的 profile（web/headless）
 * 导出的就是 undefined，cordis 视为"无 schema"，插件照常加载 —— 详见 lib/config.js。
 */
export const Config = await createConfigSchema()

export default {
  name: 'dsh-live2d-mao',

  /**
   * ⚠ 有意**不用对象级 `inject: [...]`**（whale v758 的教训）：
   * 对象级 inject 会把整个 `apply()` 推迟到那些服务就绪之后；而桌面端的注入表是
   * **宿主启动时一次性收集**的 —— 订阅一旦晚于那次收集，这一行就永远进不了表，
   * 表现为"桌宠前端完全不出现"且无法稳定复现。
   *
   * 所以：`apply()` 立刻执行，**第一件事就是注册注入行**（它不依赖任何服务），
   * 其余逻辑放进 `root.inject([...], cb)` 局部等待 —— 语义等价，但行的注册不再被推迟。
   */
  apply(root, config) {
    // ────────────────────────────────────────────────────────────────
    // ① 第一件事：注册注入行（不依赖任何服务，必须在 apply 同步段内完成）
    // ────────────────────────────────────────────────────────────────
    const rowDisposers = []
    safeCall(() => root.effect(() => () => {
      for (const d of rowDisposers) safeCall(d)
    }))

    safeCall(() => {
      rowDisposers.push(root.on('webserver/index-inject', (table) => {
        try {
          if (!Array.isArray(table)) return
          // 去重：旧版本可能推过（script-src 或内联），不要重复插
          for (const row of table) {
            if (!row) continue
            if (row.kind === 'script-src' && row.src === BRIDGE_SRC_MARK) return
            if (row.kind === 'script' && typeof row.text === 'string'
              && row.text.indexOf(BRIDGE_SRC_MARK) >= 0) return
          }
          table.push({ kind: 'script', placement: 'body', text: DESKTOP_BRIDGE_ROW_TEXT })
        } catch (err) {}
      }))
    })

    // ────────────────────────────────────────────────────────────────
    // ①.5 DSH 唤起桌宠（2026-12-14 用户裁决：桌宠依赖 DSH，不依赖电脑环境）
    // ────────────────────────────────────────────────────────────────
    // 位置讲究：**在注入行之后、等 webServer 之前**。这段不依赖任何宿主服务，
    // 而 `root.inject(['webServer'])` 在服务慢时会推迟——把拉窗塞进去等于让桌宠
    // 等 Web 服务就绪，白等几百毫秒。
    //
    // ⚠ 这里只做两件事：spawn 后端（如果没在跑）+ 发一个 HTTP POST。
    //   窗口由后端 `companion_service.start_pet()` 拉起，插件不持有任何窗口（D4 不破）。
    // ⚠ 全程异步且全 try/catch：它挂了不能影响事件推送主链路（launch.js 文件头边界②）。
    const launcher = createLauncher({ config, logger: makeLogger() })
    safeCall(() => {
      let disposed = false
      const timer = setTimeout(() => {
        if (disposed) return
        void launcher.autoStart(process.pid).then((result) => {
          safeCall(() => console.info(
            '[dsh-live2d-mao] pet autostart:',
            JSON.stringify({
              status: result && result.status,
              bound: result && result.bound,
              rebind_needed: result && result.rebindNeeded,
              reason: result && result.reason,
              watch_pid: process.pid,
              desktop: isDesktopRuntime(),
            }),
          ))
        })
      }, PET_AUTOSTART_DELAY_MS)
      root.effect(() => () => {
        disposed = true
        clearTimeout(timer)
      })
    })

    // 控制入口：`/mao status|start|stop|doctor|autostart on|off`
    // 嵌套在 webServer 回调里，用 `ctx.inject('commands')` 而非再写一个 `root.inject` ——
    // 守卫测试锁死了"apply 里只有一个 root.inject(['webServer'])"（入口唯一的等待点），
    // 而用 ctx.inject 嵌套不改变 apply 的等待结构，命令服务缺席时也不会拖住任何东西。


    // ────────────────────────────────────────────────────────────────
    // ② 其余逻辑：等齐服务后再跑（等价于对象级 inject，但不再挡住 ①）
    // ────────────────────────────────────────────────────────────────
    root.inject(['webServer'], (ctx) => {
      const logger = makeLogger()

      // ── 命令入口（零权限：只读后端状态 + 发 POST，不 spawn、不持窗口）──
      safeCall(() => {
        ctx.inject(['commands'], (cctx) => {
          const table = cctx.commands
          if (!table || typeof table.register !== 'function') return
          safeCall(() => cctx.effect(() => table.register({
            name: MAO_COMMAND_NAME,
            description: '桌宠：status / start / stop / doctor / autostart on|off',
            handler: (invocation) => handleMaoCommand(launcher, invocation),
          })))
        })
      })

      // ── 推送层：传输无关（HTTP 优先；WS 为可选降级，见 transports/ws.js 注释）──
      const transport = createHttpTransport({})
      const pusher = createPusher({ transport, logger })
      // A2 上下文压力：投影服务用**惰性 getter** 传入——connector 创建时
      // sessionProjections 可能还没就绪，每次推送前现取（取不到则不带 ctx_pressure）。
      const connector = createConnector({
        pusher,
        logger,
        projectionService: () => safeCall(
          () => ctx.get?.('sessionProjections') || ctx.sessionProjections, null),
        // DSH 0.3：上下文压力的权威直读面（投影只是它的客户端派生视图）
        tokenMeterService: () => safeCall(
          () => ctx.get?.('tokenMeter') || ctx.tokenMeter, null),
      })

      // ── 6.2 事件订阅：DSH session 事件 → facts → phase ──
      // ⚠ 首参是 session、第二个才是 event（源码三处一致，见 docs/M7-协议测绘-源码级.md §1）。
      // ⚠ `{global:true}`：不加只能拿到本插件作用域内的事件，多 session 收不全（M7 7.4 必须）。
      const disposers = []
      safeCall(() => {
        disposers.push(ctx.on('session/event', (session, event) => {
          safeCall(() => connector.handleSessionEvent(session, event))
        }, { global: true }))
      })

      // ── 6.5 推送：定时器（同 phase 补发 + 心跳）──
      const stopTimers = connector.startTimers()
      disposers.push(stopTimers)

      // ══════════════════════════════════════════════════════════════════
      // M7 · B 档能力（7.1~7.6）
      // 每项都**独立兜底**：任一能力初始化失败都不影响主链路（phase 推送）。
      // ══════════════════════════════════════════════════════════════════

      // ── 7.1 逐 token：`agent/assistant-stream` ──
      // 帧结构见 lib/stream.js 头部注释（含"不需要 session/follow"的修正说明）。
      // ⚠ DSH 0.4 帧形态变成 `{frame:{type:'start'|'chunk'|'end', ...}}`（chunk 里是
      //   原始 StreamChunk），且 payload 是 `{agent, frame}` —— **没有 `payload.session`**，
      //   会话要从 `agent.session.id` 取；两种取法都兜住（0.3 旧形态也兼容）。
      const assembler = createStreamAssembler()
      safeCall(() => {
        disposers.push(ctx.on('agent/assistant-stream', (payload) => {
          safeCall(() => {
            const frame = payload && payload.frame ? payload.frame : payload
            const sessionRef = payload && (payload.session || (payload.agent && payload.agent.session))
            const parsed = parseStreamFrame(frame, { session: sessionIdOf(sessionRef) })
            // parseStreamFrame 已把 reasoning / tool-call 两类 chunk 挡掉；
            // 返回 null 即"本帧不外发"，直接丢。
            if (!parsed) return
            assembler.push(parsed)
            // 流式正文走**横条**（7.6 ①），不走气泡 —— 与说话气泡互斥
            strip.pushStream(parsed.final_text, {
              sessionId: parsed.session, append: true, sticky: true,
            })
          })
        }, { global: true }))
      })

      // ── 7.4 多 session 气泡栈（上限 12）──
      const bubbles = createBubbleStack({ logger, max: MAX_SESSION_BUBBLES })

      // ★ 7.4 接线（2026-10-17 闭合回路）：把气泡栈接进事件流。
      //   之前 bubbles.push 从没被调用 = 死代码。现在：纯文本 assistant 消息
      //   → 按 session 压入气泡栈 → 活跃者（优先级最高/最新）变化时，
      //   经 pushBubble 把"最近一句话"投给桌宠说话气泡。
      //   这样并发多 session 时只让最该说话的那个冒泡，互不覆盖。
      let lastBubbleActive = ''
      safeCall(() => {
        disposers.push(ctx.on('session/event', (session, event) => {
          safeCall(() => {
            // 只喂"纯文本 assistant 消息"（带 tool-call 块的是工具调用，不冒泡正文）
            if (!event || event.type !== 'assistant/message') return
            const data = event.data && typeof event.data === 'object' ? event.data : {}
            if (!isTextOnlyMessage(data)) return
            const text = extractText(data).trim()
            if (!text) return
            const res = bubbles.push(session, { text, phase: 'streaming' })
            // 活跃者变化 → 投递新活跃者的最近一句话
            if (res.accepted && res.active && res.active !== lastBubbleActive) {
              lastBubbleActive = res.active
              const activeText = bubbles.textOf(res.active)
              if (activeText) {
                // 气泡存活时长交给桌宠主体（pushBubble duration 0 = 主体默认）
                Promise.resolve()
                  .then(() => pusher.pushBubble(activeText, 0))
                  .catch(() => {})
              }
            }
            // 会话结束（turn/end）时从栈移除，避免过期气泡一直占着
          })
        }, { global: true }))
      })
      // turn/end → 移除该 session 的气泡（会话已结束，不再需要占窗位）
      safeCall(() => {
        disposers.push(ctx.on('session/event', (session, event) => {
          safeCall(() => {
            if (!event || event.type !== 'turn/end') return
            bubbles.remove(session)
            const a = bubbles.active()
            if (a !== lastBubbleActive) {
              lastBubbleActive = a
              if (a) {
                const t = bubbles.textOf(a)
                if (t) Promise.resolve().then(() => pusher.pushBubble(t, 0)).catch(() => {})
              }
            }
          })
        }, { global: true }))
      })

      // ── 7.6 横条编排 ──
      // ⚠ 关键：**宿主侧没有 `window.__mioPetStrip`**（那是桌宠窗口的 API）。
      //   故必须传 `remote` 代理，否则横条内容永远送不出去、只会降级成气泡，
      //   7.6 的"横条"形态等于没落地（这是本仓库补上的最后一公里）。
      //   链路：本代理 → POST /api/plugin/dsh/strip → 总线 → WS agent_strip
      //         → 桌宠窗口 applyAgentStrip() → window.__mioPetStrip
      const stripRemote = createStripRemote({ logger })
      const strip = createStripController({
        win: (typeof globalThis !== 'undefined' ? globalThis : {}),
        remote: stripRemote,
        logger,
      })

      // ── 7.5 projections：直读宿主服务，不用 session/follow ──
      // ⚠ 2026-10-17 清理：原有一个 `readProjectionsFor()` 包装（summarizeAll），
      //   但**从来没有调用方**（当时没有 UI 消费 projections）—— 死代码已删。
      //   ⚠ 2026-12-14（内核 0.3）：apply 时刻取的 `projectionService` 快照也删了 ——
      //   服务可能后到，capabilities 路由改为**请求时现取**（见下方 7.5_projections）。

      // 热重载/卸载时必须清干净：否则定时器与监听器泄漏到下一次 apply
      safeCall(() => root.effect(() => () => {
        for (const d of disposers) safeCall(d)
      }))

      // ── 6.4 安全栅栏三层 + 路由注册 ──
      const gate = createRejectionGate({
        connectionFence: () => {
          // 宿主栅栏：0.3 起 `requestRejection` 已被 `admit` 取代
          // （`docs/upgrade-guide/v0.2.2-rc.2/connection-page-peer`：
          //   Connection 移除 requestRejection，改用 admit）。
          // 两者有一个可用就算"宿主栅栏在位"；都没有才回落到插件自校验。
          return safeCall(() => {
            const conn = (typeof ctx.get === 'function' ? ctx.get('connection') : null) || ctx.connection
            if (!conn) return null
            const hasFence = typeof conn.requestRejection === 'function'
              || typeof conn.admit === 'function'
            return hasFence ? conn : null
          }, null)
        },
        warn: (msg) => safeCall(() => logger.warn(msg)),
      })

      /** 统一注册入口：所有路由自动套上信任栅栏（照抄 whale `registerRoute`）。 */
      function registerRoute(route) {
        const inner = route && route.handler
        const wrapped = Object.assign({}, route, {
          // ★ DSH 0.3 的路由表按 `kind` 分桶（`WebRoute.kind: 'exact' | 'prefix'`），
          //   不再有 `method` 字段（`dsh-host-webserver/src/index.ts:113-125`）。
          //   不写 `kind` 会落进 prefix 表 —— 能用，但 `/status` 会连 `/statusXXX`
          //   一起吃，且与宿主"精确路径"语义不一致。旧的 `method` 保留给 0.2 宿主。
          kind: 'exact',
          handler: async (req, res) => {
            if (gate.rejected(req, res)) return
            return inner(req, res)
          },
        })
        return ctx.webServer.register(wrapped)
      }

      const json = (res, code, body) => {
        try {
          res.statusCode = code
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.setHeader('cache-control', 'no-store')
          res.end(JSON.stringify(body))
        } catch (err) {}
      }

      /**
       * 读 JSON 请求体（设置页用）。**永不抛**：解析失败按空对象处理，
       * 上限 64KB（这些请求只有两个布尔字段，别给内存留口子）。
       */
      const readBody = (req, limit = 64 * 1024) => new Promise((resolve) => {
        const chunks = []
        let size = 0
        safeCall(() => {
          req.on('data', (chunk) => {
            size += chunk.length
            if (size <= limit) chunks.push(chunk)
          })
          req.on('end', () => {
            let parsed = {}
            try {
              parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
            } catch (err) {
              parsed = {}
            }
            resolve(parsed && typeof parsed === 'object' ? parsed : {})
          })
          req.on('error', () => resolve({}))
        }, () => resolve({}))
      })

      // 注入行加载的前端资源：一个**自证用**的极小探针（不参与业务投递）。
      // 提供真实响应而不是让它 404 —— 否则"注入行到底进没进页面"无从验证，
      // 而且 404 会在 DSH GUI devtools 里刷红，看着像插件坏了。
      safeCall(() => registerRoute({
        method: 'GET',
        path: '/dsh-live2d-mao/bridge.js',
        handler: async (req, res) => {
          try {
            res.statusCode = 200
            res.setHeader('content-type', 'application/javascript; charset=utf-8')
            res.setHeader('cache-control', 'no-store')
            res.end(BRIDGE_JS_BODY)
          } catch (err) {}
        },
      }))

      // 只读诊断：桌宠连接器当前状态（排障主入口）
      safeCall(() => registerRoute({
        method: 'GET',
        path: '/dsh-live2d-mao/status',
        handler: async (req, res) => json(res, 200, {
          ok: true,
          // plugin = 插件自身身份（dsh-live2d-mao）；bus_agent_id = 它在桌宠总线上代表谁（dsh）
          plugin: { id: PLUGIN_ID, name: PLUGIN_NAME, accent: AGENT_ACCENT },
          bus_agent_id: AGENT_ID,
          connector: connector.snapshot(),
          push: pusher.diagnostics(),
          fence: gate.snapshot(),
        }),
      }))

      // 只读：本插件声明的 12 态词汇
      safeCall(() => registerRoute({
        method: 'GET',
        path: '/dsh-live2d-mao/phases',
        handler: async (req, res) => json(res, 200, {
          ok: true,
          phases: PHASES,
          work_phases: WORK_PHASES,
          fact_phases: FACT_PHASES,
          count: PHASES.length,
        }),
      }))

      // ── 设置页数据面（浏览器半侧 `lib/client.js` 用；同源 fetch，走同一套栅栏）──
      // GET：偏好 + 轻量状态。**不在这里跑 doctor** —— 它有 2.5s×N 的 HTTP 探测，
      //      放进"打开设置页"会让页面白屏等待。doctor 走按需的 pet-action。
      safeCall(() => registerRoute({
        method: 'GET',
        path: '/dsh-live2d-mao/settings',
        handler: async (req, res) => {
          const backendOnline = await launcher.health()
          const pet = await launcher.petStatus()
          json(res, 200, {
            ok: true,
            prefs: launcher.prefs(),
            backend_online: backendOnline,
            pet,
            runtime: { host_pid: process.pid, desktop: isDesktopRuntime() },
          })
        },
      }))

      // POST：改偏好（autoStart / spawnBackend）。写的是 state JSON ⇒ 与 `/mao autostart`
      //       同源，不存在"设置页改了但启动时又按 schema 默认值来"的双真源。
      safeCall(() => registerRoute({
        method: 'POST',
        path: '/dsh-live2d-mao/settings',
        handler: async (req, res) => {
          const body = await readBody(req)
          const results = []
          for (const key of ['autoStart', 'spawnBackend']) {
            if (typeof body[key] === 'boolean') results.push(launcher.setPref(key, body[key]))
          }
          if (!results.length) {
            json(res, 400, { ok: false, reason: 'body 需要 autoStart / spawnBackend 任一布尔字段' })
            return
          }
          const failed = results.filter((r) => !r.ok)
          json(res, failed.length ? 500 : 200, {
            ok: failed.length === 0,
            prefs: launcher.prefs(),
            results,
          })
        },
      }))

      // POST：动作（start / stop / doctor）。start 是 force（用户手动点，忽略自启开关）。
      safeCall(() => registerRoute({
        method: 'POST',
        path: '/dsh-live2d-mao/pet-action',
        handler: async (req, res) => {
          const body = await readBody(req)
          const action = String(body.action || '')
          if (action === 'start') {
            const result = await launcher.autoStart(process.pid, { force: true })
            json(res, 200, { ok: result.status === 'started', result })
            return
          }
          if (action === 'stop') {
            const result = await launcher.stopPet()
            json(res, 200, { ok: Boolean(result.ok), result })
            return
          }
          if (action === 'doctor') {
            const report = await launcher.doctor(process.pid)
            json(res, 200, { ok: true, doctor: report })
            return
          }
          json(res, 400, { ok: false, reason: 'action 只能是 start / stop / doctor' })
        },
      }))

      safeCall(() => logger.info(
        '[dsh-live2d-mao] 连接器已就绪：' + AGENT_NAME + ' (' + AGENT_ID + ') → 桌宠总线'
        + ' ｜ 12 态词汇已加载 ｜ 路由 /dsh-live2d-mao/status /dsh-live2d-mao/phases /dsh-live2d-mao/capabilities'
        + ' /dsh-live2d-mao/settings /dsh-live2d-mao/pet-action',
      ))

      // 只读：M7 B 档能力清单与运行时状态（如实标注可用性，便于排障）
      safeCall(() => registerRoute({
        method: 'GET',
        path: '/dsh-live2d-mao/capabilities',
        handler: async (req, res) => json(res, 200, {
          ok: true,
          agent: { id: AGENT_ID, name: AGENT_NAME, accent: AGENT_ACCENT },
          m7: {
            '7.1_stream': {
              available: true,
              event: 'agent/assistant-stream',
              note: '进程内实时 dispatch，不需要 session/follow（见 lib/stream.js 注释）；'
                + '0.4 帧形态 start/chunk(text-delta|block-end)/end，旧 text-chunks 兼容',
              sessions: assembler.snapshot(),
            },
            '7.4_bubble_stack': {
              available: true,
              max: MAX_SESSION_BUBBLES,
              stack: bubbles.snapshot(),
            },
            '7.5_projections': (() => {
              // 请求时现取，别用 apply 时刻的快照（服务可能后到）
              const projections = safeCall(
                () => ctx.get?.('sessionProjections') || ctx.sessionProjections, null)
              const tokenMeter = safeCall(
                () => ctx.get?.('tokenMeter') || ctx.tokenMeter, null)
              return {
                available: projections !== null || tokenMeter !== null,
                service: 'sessionProjections',
                pressure_service: 'tokenMeter',
                // 0.3 读面：getProjections(session,[key]) / tokenMeter.contextPressure(session)
                read_faces: {
                  projections: projections && typeof projections.getProjections === 'function'
                    ? 'getProjections' : (projections && typeof projections.stateOf === 'function' ? 'stateOf' : null),
                  pressure: tokenMeter && typeof tokenMeter.contextPressure === 'function'
                    ? 'tokenMeter.contextPressure' : null,
                },
                note: '直读宿主服务；未注册 key 返回空值，已兜底',
              }
            })(),
            '7.6_strip': {
              style_key: STRIP_STYLE_KEYS[0],
              style_keys: [...STRIP_STYLE_KEYS],
              plugin_side: strip.diagnostics(),
              subject_side: '__mioPetStrip',
              note: '插件侧编排已就绪；主体侧通道由 Lead 实现（契约见 lib/strip.js 头部）',
            },
          },
        }),
      }))
    })
  },
}

/**
 * `/mao` 命令处理器。
 *
 * 为什么要有命令而不是只靠设置页：桌宠**没起来时**设置页根本打不开（那页在桌宠窗口里），
 * 而"为什么没起来"恰恰是用户最需要答案的时刻。命令是唯一在"桌宠缺席"时也能用的入口。
 *
 * 结果文本直接渲染在 DSH 会话里，不产生模型消息（`commands` 服务语义）。
 */
async function handleMaoCommand(launcher, invocation) {
  const raw = String((invocation && invocation.rawInput) || '').trim().toLowerCase()
  const [sub, arg] = raw.split(/\s+/)
  const watchPid = process.pid

  try {
    if (!sub || sub === 'status') {
      const pet = await launcher.petStatus()
      if (!pet) {
        return {
          kind: 'error',
          text: `后端不可达（${launcher.baseUrl}）。\n桌宠/后端都没跑：先在 DSH 里执行 /mao start，或手动跑一次仓库根的「启动桌宠.cmd」。`,
        }
      }
      const watch = pet.watch || {}
      const lines = [
        `桌宠：${pet.running ? `运行中 pid=${pet.pid || '(外部渲染器)'} runtime=${pet.runtime_kind || '?'}` : '未运行'}`,
        `监护：watch_pid=${watch.watch_pid || '-'} launched_by=${watch.launched_by || '-'} alive=${watch.alive === true}`,
        `自启：${launcher.autoStartEnabled() ? '开（DSH 启动时自动拉起）' : '关'}`,
      ]
      if (pet.running && Number(watch.watch_pid) !== watchPid) {
        lines.push(`提示：当前桌宠不是本 DSH 托管的（watch_pid≠${watchPid}），关 DSH 它不会退。执行 /mao start 之前先 /mao stop 可重新绑定。`)
      }
      return { kind: 'success', text: lines.join('\n') }
    }

    if (sub === 'start') {
      const result = await launcher.autoStart(watchPid, { force: true })
      if (result.status === 'started') {
        return {
          kind: 'success',
          text: result.bound
            ? `桌宠已启动并绑定到本 DSH（watch_pid=${watchPid}）。`
            : '桌宠已在运行；当前监护关系不是本 DSH，如需重绑请先 /mao stop 再 /mao start。',
        }
      }
      return { kind: 'error', text: `启动未完成：${result.status}${result.reason ? ` —— ${result.reason}` : ''}` }
    }

    if (sub === 'stop') {
      const result = await launcher.stopPet()
      return result.ok
        ? { kind: 'success', text: '桌宠已停止。' }
        : { kind: 'error', text: `停止失败：${result.reason || '后端无响应'}` }
    }

    if (sub === 'doctor') {
      const report = await launcher.doctor(watchPid)
      const lines = report.checks.map(
        (c) => `${c.ok ? '[ok]' : '[!!]'} ${c.name}：${c.detail}`,
      )
      lines.push(`自启开关：${report.autoStart ? '开' : '关'}`)
      if (report.backendLog) lines.push(`后端日志：${report.backendLog}`)
      lines.push(report.ok ? '结论：链路完整。' : '结论：上面标 [!!] 的项需要处理。')
      return { kind: report.ok ? 'success' : 'error', text: lines.join('\n') }
    }

    if (sub === 'autostart') {
      if (arg !== 'on' && arg !== 'off') {
        return { kind: 'error', text: `用法：/mao autostart on|off（当前：${launcher.autoStartEnabled() ? 'on' : 'off'}）` }
      }
      const ok = launcher.setAutoStart(arg === 'on')
      return ok
        ? { kind: 'success', text: `已${arg === 'on' ? '开启' : '关闭'}「每次启动 DSH 自动拉起桌宠」，下次 DSH 启动生效。` }
        : { kind: 'error', text: '写入偏好失败（检查 DSH_HOME 是否可写）。' }
    }

    return {
      kind: 'error',
      text: `未知子命令：${sub}\n可用：status / start / stop / doctor / autostart on|off`,
    }
  } catch (err) {
    return { kind: 'error', text: `命令执行失败：${err && err.message ? err.message : err}` }
  }
}

/**
 * 日志包装：**绝不因为日志本身把宿主拖挂**（console 在宿主里被重定向过，
 * 某些环境下写入会抛）。所有输出都走 safeCall。
 */
function makeLogger() {
  return {
    info: (...a) => safeCall(() => console.info(...a)),
    warn: (...a) => safeCall(() => console.warn(...a)),
    debug: (...a) => safeCall(() => {
      if (process.env.MAO_PET_DEBUG) console.debug(...a)
    }),
  }
}
