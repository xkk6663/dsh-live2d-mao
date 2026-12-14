/**
 * launch.js —— DSH 唤起桌宠（启动编排层）
 *
 * ════════════════════════════════════════════════════════════════════════
 * 为什么有这一层（2026-12-14 用户裁决）
 * ════════════════════════════════════════════════════════════════════════
 * 旧链路：用户双击 `启动桌宠.cmd` / 配 Windows「启动」快捷方式 → 起后端 → 后端拉窗口。
 * 问题：桌宠挂在「电脑环境」上，跟 DSH 没关系 —— 不开 DSH 桌宠也在跑，关了 DSH 它也不走。
 *
 * 新链路（本文件）：
 *
 *   DSH 启动
 *     └─ 插件 apply()  [桌面端才生效，见 isDesktopRuntime()]
 *          ├─ probe /health
 *          │    ├─ 没起 → spawn 后端（uvicorn，隐藏窗口，detached）
 *          │    └─ 等就绪 ≤ startTimeoutMs
 *          └─ POST /api/companion/start { launched_by:'dsh', watch_pid:<本进程 pid> }
 *                └─ 后端把 MIO_AGENT_PARENT_PID 写成 DSH pid
 *                      └─ 桌宠外壳 parentWatchdog 盯着它 → DSH 退出 1.5s 内自己 quit
 *
 * ⚠ 红线 D4 不被突破：**本层不持有窗口、不碰渲染**。它只做两件事——
 *   ① spawn 一个后端进程（跟起一个 uvicorn 没区别）；② 发一个 HTTP POST。
 *   窗口始终由后端 `companion_service.start_pet()` 拉起，插件从来看不到 Electron。
 *
 * ⚠ 三条必须知道的边界：
 *   ① **web / headless profile 不拉**：靠 `process.versions.electron` 判定。
 *      浏览器里的 DSH 去 spawn 本机后端是荒谬的，而且必失败刷日志。
 *   ② **失败只记日志、绝不抛**：自动拉起是"锦上添花"，它挂了不能影响事件推送主链路。
 *      所以每个入口都包 safeCall，且 autoStart() 内部全 try/catch。
 *   ③ **幂等**：后端已在跑就不再 spawn（先 probe）；桌宠已在跑 start 接口天然短路
 *      （`already_running`）。插件热重载重复调用也安全。
 */

import { spawn as nodeSpawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync, openSync, closeSync, appendFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

/** 后端默认地址（与 push/transports/http.js 的 DEFAULT_BASE_URL 同源口径）。 */
export const DEFAULT_BASE_URL = 'http://127.0.0.1:8000'

/** 启动编排的默认参数（可被 cordis config 覆盖）。 */
export const LAUNCH_DEFAULTS = Object.freeze({
  autoStart: true,
  spawnBackend: true,
  baseUrl: DEFAULT_BASE_URL,
  backendPort: 8000,
  healthPath: '/health',
  startPath: '/api/companion/start',
  statusPath: '/api/companion/status',
  stopPath: '/api/companion/stop',
  probeTimeoutMs: 1200,
  startTimeoutMs: 4000,
  waitBackendMs: 25000,
  waitIntervalMs: 600,
  /** 拉起后等桌宠窗口出现的额外观察窗口（只用于日志/自检，不阻塞） */
  verifyDelayMs: 1200,
})

/**
 * 当前是不是「Electron 桌面端宿主」。
 *
 * 为什么不用 `process.env.DSH_PROFILE === 'desktop'`：profile 名是用户可改的，
 * 而 `versions.electron` 是运行时事实。桌面端插件宿主跑在 ELECTRON_RUN_AS_NODE=1
 * 的子进程里，没有 BrowserWindow，但 `process.versions.electron` 仍然有值。
 */
export function isDesktopRuntime(env = process.versions) {
  return Boolean(env && env.electron)
}

/** 本机可写状态目录（存"用户手动关掉自启"这类轻量偏好与后端 pid 记录）。 */
export function stateDir(env = process.env) {
  const dshHome = String(env.DSH_HOME || '').trim()
  if (dshHome) return path.join(dshHome, 'state')
  return path.join(homedir(), '.dsh', 'state')
}

const STATE_FILE = 'dsh-live2d-mao.launch.json'

/**
 * 后端 stdout/stderr 的落盘文件（与 state 同目录）。
 *
 * 为什么必须落盘：pythonw 没有控制台，`sys.stdout/sys.stderr` 是 `None`，
 * uvicorn 的 logging（`StreamHandler(sys.stdout)`）会当场抛异常。给它一个真实
 * 文件句柄既救活日志，又不让任何终端窗口被灌。
 */
const BACKEND_LOG_FILE = 'backend.log'

/** 后端日志的绝对路径（doctor 展示 / 用户排障用）。 */
export function backendLogPath(env = process.env) {
  return path.join(stateDir(env), BACKEND_LOG_FILE)
}

function readState(file) {
  try {
    if (!existsSync(file)) return {}
    const parsed = JSON.parse(readFileSync(file, 'utf8') || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (_) {
    return {}
  }
}

function writeState(file, next) {
  try {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, JSON.stringify(next, null, 2), 'utf8')
    return true
  } catch (_) {
    return false
  }
}

/**
 * 猜后端目录：环境变量 > 本机默认（`~/Mao-dsh-pet/私人AI日记系统/backend`）。
 *
 * 为什么给一个本机默认：这是自用仓库，开箱即用比"绝对中立"重要；
 * 目录不存在时 ensureBackend() 会直接判失败并给可读原因，不会瞎 spawn。
 */
export function resolveBackendDir(opts = {}, env = process.env) {
  const explicit = String(opts.backendDir || env.MAO_BACKEND_DIR || '').trim()
  if (explicit) return explicit
  return path.join(homedir(), 'Mao-dsh-pet', '私人AI日记系统', 'backend')
}

export function resolveBackendPython(backendDir, opts = {}, env = process.env) {
  const explicit = String(opts.backendPython || env.MAO_BACKEND_PYTHON || '').trim()
  if (explicit) return explicit
  if (!backendDir) return ''
  const scripts = path.join(backendDir, '.venv', 'Scripts')
  // ★ 优先 pythonw.exe（Windows GUI 子系统），不是 python.exe（2026-12-14 实测）。
  //   本机 venv 的 `Scripts\python.exe` 是个转发器：它会把真正的 base python 作为
  //   **子进程**再拉一次（实测 `7144 → 33304`，同一秒），那个 base python 自带
  //   conhost 控制台 → Windows Terminal 弹黑窗，里面全是桌宠的 `[mao-pet]` 日志。
  //   Node 的 `detached + windowsHide` 管不住这一层（隐藏的是我们 spawn 的那个）。
  //   pythonw 没有控制台子系统，从根上不会出窗；日志改由 stdio fd 落到文件。
  const pythonw = path.join(scripts, 'pythonw.exe')
  if (existsSync(pythonw)) return pythonw
  return path.join(scripts, 'python.exe')
}

/** 桌宠壳是否就位（只用于自检展示；判定口径与后端 `_electron_pet_command()` 一致）。 */
export function resolvePetShell(backendDir) {
  if (!backendDir) return ''
  // backendDir = <repo>/私人AI日记系统/backend  →  壳在 <repo>/澪Agent应用/live2d-desktop
  //
  // ★ 逐级向上找，不写死层数（2026-12-14 修）：旧实现写死 3 次 dirname，
  //   实际只有 2 层，于是把仓库根算成了 `C:\Users\xiao1` → 自检永远红叉
  //   「未找到 live2d-desktop」，而同一份报告里桌宠正以 electron_live2d 跑着。
  //   往上最多 4 层，任一层的 `澪Agent应用/live2d-desktop` 命中即用。
  let dir = path.resolve(backendDir)
  for (let i = 0; i < 5; i += 1) {
    const shell = path.join(dir, '澪Agent应用', 'live2d-desktop')
    const exe = path.join(shell, 'node_modules', 'electron', 'dist', 'electron.exe')
    if (existsSync(exe) && existsSync(path.join(shell, 'main.js'))) return shell
    const parent = path.dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  return ''
}

function joinUrl(baseUrl, p) {
  return String(baseUrl || '').replace(/\/+$/, '') + p
}

/**
 * @param {object} [opts]
 * @param {object} [opts.config]      cordis 传进来的插件 config（可空）
 * @param {object} [opts.logger]      只要求 info/warn/debug 里任意一个
 * @param {Function} [opts.fetchImpl] 测试注入
 * @param {Function} [opts.spawnImpl] 测试注入
 * @param {object} [opts.env]         测试注入
 * @param {Function} [opts.delay]     测试注入（假时钟）
 */
export function createLauncher(opts = {}) {
  const env = opts.env || process.env
  const config = opts.config && typeof opts.config === 'object' ? opts.config : {}
  const logger = opts.logger || { info() {}, warn() {} }
  const fetchImpl = opts.fetchImpl || globalThis.fetch
  const spawnImpl = opts.spawnImpl || nodeSpawn
  const delay = opts.delay || ((ms) => new Promise((r) => setTimeout(r, ms)))

  const baseUrl = String(config.backendBaseUrl || env.MAO_PET_BACKEND || LAUNCH_DEFAULTS.baseUrl)
  const backendDir = resolveBackendDir(config, env)
  const backendPython = resolveBackendPython(backendDir, config, env)
  const stateFile = path.join(stateDir(env), STATE_FILE)

  function log(kind, msg, detail) {
    try {
      const fn = typeof logger[kind] === 'function' ? logger[kind] : logger.info
      if (typeof fn === 'function') {
        fn.call(logger, `[launch] ${msg}`, detail === undefined ? '' : JSON.stringify(detail))
      }
    } catch (_) {}
  }

  /** 用户是否要在 DSH 启动时自动拉起（config 显式值 > 持久化文件 > 默认 true）。 */
  /**
   * 偏好快照（**单一真源 = state JSON**；schema 里的值只当默认）。
   *
   * ⚠ 2026-12-14 修的真 bug：旧实现是 `typeof config.autoStart === 'boolean'` 优先，
   *   而 schema 写了 `.default(true)` ⇒ 它**永远是 boolean**，于是 `/mao autostart off`
   *   和设置页开关写进 state 的值被静默无视（表现＝"开关点了没反应，重启也没用"）。
   *   正确优先级：用户改过的 state > 行配置 > 内置默认。
   */
  function prefs() {
    const state = readState(stateFile)
    const pick = (key) =>
      typeof state[key] === 'boolean'
        ? state[key]
        : typeof config[key] === 'boolean'
          ? config[key]
          : LAUNCH_DEFAULTS[key]
    return {
      autoStart: pick('autoStart'),
      spawnBackend: pick('spawnBackend'),
      backendBaseUrl: baseUrl,
      backendDir,
      backendPython,
      backendLog: backendLogPath(env),
    }
  }

  /**
   * 写一条偏好（只收布尔键）。给设置页与 `/mao autostart` 共用。
   * @returns {{ok:boolean, key?:string, value?:boolean, reason?:string}}
   */
  function setPref(key, value) {
    if (key !== 'autoStart' && key !== 'spawnBackend') {
      return { ok: false, reason: `未知偏好：${key}（只支持 autoStart / spawnBackend）` }
    }
    const state = readState(stateFile)
    state[key] = Boolean(value)
    const ok = writeState(stateFile, state)
    log('info', `pref ${key}=${Boolean(value)}`, { persisted: ok, file: stateFile })
    return { ok, key, value: Boolean(value) }
  }

  function autoStartEnabled() {
    return prefs().autoStart
  }

  function setAutoStart(flag) {
    const r = setPref('autoStart', flag)
    return r.ok
  }

  async function requestJson(p, init = {}, timeoutMs = LAUNCH_DEFAULTS.probeTimeoutMs) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetchImpl(joinUrl(baseUrl, p), { ...init, signal: controller.signal })
      let body = null
      try {
        body = await res.json()
      } catch (_) {
        body = null
      }
      return { ok: res.ok, status: res.status, body }
    } finally {
      clearTimeout(timer)
    }
  }

  async function health() {
    try {
      const r = await requestJson(LAUNCH_DEFAULTS.healthPath)
      return Boolean(r.ok && r.body && r.body.ok !== false)
    } catch (_) {
      return false
    }
  }

  async function petStatus() {
    try {
      const r = await requestJson(LAUNCH_DEFAULTS.statusPath, {}, 2500)
      const pet = r.body && r.body.pet ? r.body.pet : null
      return pet
    } catch (_) {
      return null
    }
  }

  /**
   * 起后端（uvicorn）。**detached + 无控制台**：
   *   - detached：DSH 关掉后后端继续服务（QQ 通道/日记/云端还挂着，不能连坐）；
   *   - pythonw + stdio→日志文件：uvicorn 日志落到 `~/.dsh/state/backend.log`，
   *     **不灌进 DSH 的 stdout，也不弹任何终端窗口**（2026-12-14 用户实机反馈修）；
   *   - 剥 ELECTRON_RUN_AS_NODE：DSH 桌宠壳里继承下来的这个变量会让子 electron 变纯 node，
   *     虽然后端是 python 不受影响，但后端起桌宠时会再继承一层，提前清掉更稳。
   */
  function ensureBackend() {
    if (!prefs().spawnBackend) {
      return { ok: false, reason: 'spawnBackend 已关闭（设置页或 config.spawnBackend=false）' }
    }
    if (!backendDir || !existsSync(backendDir)) {
      return { ok: false, reason: `后端目录不存在：${backendDir || '(空)'}` }
    }
    if (!backendPython || !existsSync(backendPython)) {
      return { ok: false, reason: `后端解释器不存在：${backendPython || '(未解析)'}` }
    }
    const state = readState(stateFile)
    if (state.backendPid && isPidAlive(state.backendPid)) {
      return { ok: true, already: true, pid: state.backendPid }
    }
    const childEnv = { ...env }
    delete childEnv.ELECTRON_RUN_AS_NODE
    const args = [
      '-u', '-m', 'uvicorn', 'app.main:app',
      '--host', '127.0.0.1',
      '--port', String(config.backendPort || LAUNCH_DEFAULTS.backendPort),
    ]
    try {
      // pythonw 下没有控制台：把 fd 1/2 绑到日志文件（append），否则 uvicorn 起不来。
      const logFile = backendLogPath(env)
      let logFd = null
      try {
        mkdirSync(path.dirname(logFile), { recursive: true })
        logFd = openSync(logFile, 'a')
        appendFileSync(logFile, `\n===== ${new Date().toISOString()} spawn ${backendPython} =====\n`)
      } catch (_) {
        logFd = null
      }
      let child
      try {
        child = spawnImpl(backendPython, args, {
          cwd: backendDir,
          env: childEnv,
          detached: true,
          stdio: logFd === null ? 'ignore' : ['ignore', logFd, logFd],
          windowsHide: true,
        })
      } finally {
        // 句柄已在 CreateProcess 时复制给子进程，父进程留着只会锁文件。
        if (logFd !== null) {
          try {
            closeSync(logFd)
          } catch (_) {}
        }
      }
      child.unref?.()
      const pid = child && child.pid ? child.pid : 0
      if (pid) {
        const next = { ...readState(stateFile), backendPid: pid }
        writeState(stateFile, next)
        log('info', 'backend spawned', { pid, backendDir, log: logFile })
      }
      return { ok: true, pid }
    } catch (err) {
      return { ok: false, reason: `起后端失败：${err && err.message ? err.message : err}` }
    }
  }

  function isPidAlive(pid) {
    try {
      process.kill(Number(pid), 0)
      return true
    } catch (_) {
      return false
    }
  }

  /** 等后端就绪（uvicorn 冷启 3~10s，长默认 25s）。 */
  async function waitHealthy(timeoutMs = LAUNCH_DEFAULTS.waitBackendMs) {
    const deadline = Date.now() + Math.max(1000, timeoutMs)
    while (Date.now() < deadline) {
      if (await health()) return true
      await delay(LAUNCH_DEFAULTS.waitIntervalMs)
    }
    return false
  }

  /**
   * 让桌宠起来，并把它的「监护进程」指向 watchPid（DSH）。
   *
   * 已经由别处拉起时（`already_running`）**不重启**：用户手动开的窗口不该被插件杀掉。
   * 但会把 rebindNeeded 报出来，doctor 里提示"当前不是 DSH 托管，重启一次即可绑上"。
   */
  async function startPet(watchPid, launchedBy = 'dsh') {
    const pid = Number(watchPid) > 0 ? Number(watchPid) : undefined
    const payload = { launched_by: launchedBy }
    if (pid) payload.watch_pid = pid
    try {
      const r = await requestJson(
        LAUNCH_DEFAULTS.startPath,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        LAUNCH_DEFAULTS.startTimeoutMs,
      )
      const pet = r.body && r.body.pet ? r.body.pet : null
      const watch = pet && pet.watch ? pet.watch : null
      const bound = Boolean(watch && pid && Number(watch.watch_pid) === pid)
      if (!r.ok) {
        return { ok: false, reason: `start 返回 HTTP ${r.status}`, pet }
      }
      log('info', 'pet start', { running: pet && pet.running, watch: watch && watch.watch_pid })
      return { ok: true, pet, bound, rebindNeeded: Boolean(pet && pet.running && pid && !bound) }
    } catch (err) {
      return { ok: false, reason: err && err.message ? err.message : String(err) }
    }
  }

  async function stopPet() {
    try {
      const r = await requestJson(LAUNCH_DEFAULTS.stopPath, { method: 'POST' }, 8000)
      return { ok: r.ok, pet: r.body && r.body.pet ? r.body.pet : null }
    } catch (err) {
      return { ok: false, reason: err && err.message ? err.message : String(err) }
    }
  }

  /**
   * DSH 启动时调它。**永不抛**（见文件头边界②）。
   * @param {number} watchPid 要绑定的宿主进程（通常是 DSH 插件宿主 pid）
   * @param {{force?:boolean}} [options] force=true 时忽略 autostart 开关（`/mao start` 用）
   * @returns {{status:string, ...}}
   */
  async function autoStart(watchPid, options = {}) {
    const force = Boolean(options && options.force)
    if (!force && !autoStartEnabled()) return { status: 'disabled' }
    if (!isDesktopRuntime()) return { status: 'not-desktop' }
    if (typeof fetchImpl !== 'function') return { status: 'no-fetch' }
    try {
      let healthy = await health()
      if (!healthy) {
        const spawned = ensureBackend()
        if (!spawned.ok) {
          log('warn', 'backend unavailable', spawned)
          return { status: 'backend-missing', reason: spawned.reason }
        }
        healthy = await waitHealthy()
        if (!healthy) {
          log('warn', 'backend not ready in time', { backendDir })
          return { status: 'backend-timeout' }
        }
      }
      const result = await startPet(watchPid, 'dsh')
      return { status: result.ok ? 'started' : 'start-failed', ...result }
    } catch (err) {
      log('warn', 'autoStart failed', { message: err && err.message })
      return { status: 'error', reason: err && err.message ? err.message : String(err) }
    }
  }

  /** 依赖自检（`/mao doctor` 用）。只读，不产生副作用。 */
  async function doctor(watchPid) {
    const pet = await petStatus()
    const watch = pet && pet.watch ? pet.watch : null
    const shell = resolvePetShell(backendDir)
    const checks = [
      {
        name: '桌面端宿主',
        ok: isDesktopRuntime(),
        detail: isDesktopRuntime() ? 'electron 运行时在位' : '非 Electron（web/CLI），不会自动拉起',
      },
      {
        name: '后端目录',
        ok: Boolean(backendDir && existsSync(backendDir)),
        detail: backendDir || '(空)',
      },
      {
        name: 'Python 解释器',
        ok: Boolean(backendPython && existsSync(backendPython)),
        detail: backendPython || '(空)',
      },
      {
        name: '后端 /health',
        ok: Boolean(pet),
        detail: pet ? `${baseUrl} 在线` : `${baseUrl} 不可达`,
      },
      {
        name: '桌宠壳',
        ok: Boolean(shell),
        detail: shell || '未找到 live2d-desktop（后端会退回 python 版桌宠）',
      },
      {
        name: '桌宠运行',
        ok: Boolean(pet && pet.running),
        detail: pet && pet.running
          ? `pid=${pet.pid || '(外部渲染器)'} runtime=${pet.runtime_kind || '?'}`
          : '未运行',
      },
      {
        name: '监护进程',
        ok: Boolean(watch && watch.watch_pid === Number(watchPid) && watch.alive),
        detail: watch
          ? `watch_pid=${watch.watch_pid} launched_by=${watch.launched_by || '-'} alive=${watch.alive}`
          : '无',
      },
    ]
    return {
      ok: checks.every((c) => c.ok),
      checks,
      autoStart: autoStartEnabled(),
      watchPid: Number(watchPid) || 0,
      backendLog: backendLogPath(env),
    }
  }

  return {
    baseUrl,
    backendDir,
    backendPython,
    stateFile,
    backendLog: backendLogPath(env),
    prefs,
    setPref,
    autoStartEnabled,
    setAutoStart,
    health,
    petStatus,
    ensureBackend,
    waitHealthy,
    startPet,
    stopPet,
    autoStart,
    doctor,
  }
}
