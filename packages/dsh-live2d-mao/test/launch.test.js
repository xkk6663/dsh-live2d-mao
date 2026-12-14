/**
 * launch.test.js —— DSH 唤起桌宠的编排层单测
 *
 * 守的东西（都是"错了不会报错、只会静默不干活"的那类）：
 *   ① 只在 Electron 桌面端拉起（web profile 去 spawn 本机后端是荒谬的）
 *   ② autostart 开关能真的拦住（关掉就一个请求都不发）
 *   ③ 拉起时必须带 watch_pid —— 否则桌宠还绑在后端上，"关 DSH 它不走"的老毛病复发
 *   ④ 后端没起且禁止 spawn 时，要给可读原因而不是静默吞掉
 *   ⑤ doctor 的每一项都得能区分"没配"和"配了但不对"
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import { mkdtempSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'

import {
  createLauncher,
  isDesktopRuntime,
  resolveBackendDir,
  resolveBackendPython,
  resolvePetShell,
  backendLogPath,
  stateDir,
  LAUNCH_DEFAULTS,
} from '../lib/launch.js'

function makeEnv() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'mao-launch-'))
  return { DSH_HOME: dir, MAO_TEST_DIR: dir }
}

/** 假 fetch：按 URL 后缀路由，记录所有请求。 */
function makeFetch(routes) {
  const calls = []
  const impl = async (url, init = {}) => {
    calls.push({ url: String(url), init })
    for (const [suffix, handler] of Object.entries(routes)) {
      if (String(url).endsWith(suffix)) {
        const result = typeof handler === 'function' ? handler(init) : handler
        return {
          ok: result.ok !== false,
          status: result.status || (result.ok === false ? 500 : 200),
          async json() { return result.body },
        }
      }
    }
    throw new Error(`unexpected url: ${url}`)
  }
  impl.calls = calls
  return impl
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** 拉一个"后端在线 + 桌宠状态"的假后端。 */
function healthyRoutes(petOverrides = {}) {
  return {
    [LAUNCH_DEFAULTS.healthPath]: { body: { ok: true } },
    [LAUNCH_DEFAULTS.statusPath]: {
      body: {
        pet: { running: false, pid: null, runtime_kind: '', watch: { watch_pid: 0 }, ...petOverrides },
      },
    },
    [LAUNCH_DEFAULTS.startPath]: {
      body: { pet: { running: true, pid: 4242, runtime_kind: 'electron_live2d', watch: petOverrides.watch || {} } },
    },
  }
}

test('launch · 只有 Electron 运行时才算桌面端', () => {
  assert.equal(isDesktopRuntime({ electron: '30.0.0', node: '22.0.0' }), true)
  assert.equal(isDesktopRuntime({ node: '22.0.0' }), false)
  assert.equal(isDesktopRuntime(undefined), false)
})

test('launch · 后端目录：显式值优先，否则回落到本机默认', () => {
  assert.equal(resolveBackendDir({ backendDir: 'D:/x' }, {}), 'D:/x')
  assert.equal(resolveBackendDir({}, { MAO_BACKEND_DIR: 'E:/y' }), 'E:/y')
  const fallback = resolveBackendDir({}, {})
  assert.ok(fallback.includes('Mao-dsh-pet'), '默认必须指向本机仓库，否则开箱即用是空话')
  assert.ok(fallback.endsWith(path.join('私人AI日记系统', 'backend')))
})

test('launch · 状态目录跟随 DSH_HOME', () => {
  assert.equal(stateDir({ DSH_HOME: 'C:/dsh' }), path.join('C:/dsh', 'state'))
  assert.ok(stateDir({}).includes('.dsh'))
})

test('launch · 非桌面端：一个请求都不发', async () => {
  const fetchImpl = makeFetch(healthyRoutes())
  const launcher = createLauncher({
    fetchImpl,
    env: makeEnv(),
    logger: {},
    // isDesktopRuntime 读的是 process.versions，测试机是纯 node → 自然为 false
  })
  const result = await launcher.autoStart(1234, { force: true })
  assert.equal(result.status, 'not-desktop')
  assert.equal(fetchImpl.calls.length, 0, '非桌面端不该有任何网络请求')
})

test('launch · autostart 关闭时（非 force）直接跳过', async () => {
  const fetchImpl = makeFetch(healthyRoutes())
  const launcher = createLauncher({
    fetchImpl,
    env: makeEnv(),
    config: { autoStart: false },
    logger: {},
  })
  const result = await launcher.autoStart(1234)
  assert.equal(result.status, 'disabled')
  assert.equal(fetchImpl.calls.length, 0)
})

test('launch · autostart 关闭时 force 仍可手动拉起（/mao start）', async () => {
  const fetchImpl = makeFetch(healthyRoutes())
  const launcher = createLauncher({
    fetchImpl,
    env: makeEnv(),
    config: { autoStart: false },
    logger: {},
  })
  // 仍会停在 not-desktop（测试机不是 electron），但绝不能停在 disabled
  const result = await launcher.autoStart(1234, { force: true })
  assert.notEqual(result.status, 'disabled')
})

test('launch · setAutoStart 落盘并可读回', () => {
  const env = makeEnv()
  const launcher = createLauncher({ fetchImpl: makeFetch({}), env, logger: {} })
  assert.equal(launcher.autoStartEnabled(), true, '默认必须是开 —— 否则装了插件却什么都不发生')
  assert.equal(launcher.setAutoStart(false), true)
  assert.equal(launcher.autoStartEnabled(), false)
  const persisted = JSON.parse(readFileSync(launcher.stateFile, 'utf8'))
  assert.equal(persisted.autoStart, false)
  // 新实例读同一份文件（模拟 DSH 重启）
  const again = createLauncher({ fetchImpl: makeFetch({}), env, logger: {} })
  assert.equal(again.autoStartEnabled(), false, '重启后偏好必须还在')
})

test('launch · 用户偏好压过 schema 默认值（旧实现反了 ⇒ 开关点了没反应）', () => {
  const env = makeEnv()
  const base = createLauncher({ fetchImpl: makeFetch({}), env, logger: {} })
  base.setAutoStart(false)
  // schema 写了 `.default(true)`，config.autoStart **永远是 boolean**。若它优先，
  // 用户在设置页/`/mao autostart off` 刚关掉的值会被默认值静默盖掉 —— 2026-12-14 真 bug。
  const overridden = createLauncher({ fetchImpl: makeFetch({}), env, config: { autoStart: true }, logger: {} })
  assert.equal(overridden.autoStartEnabled(), false, '写入的偏好必须赢')
  // 没有用户偏好时，行配置（schema 解析出来的值）仍然生效
  const fresh = makeEnv()
  const fromConfig = createLauncher({ fetchImpl: makeFetch({}), env: fresh, config: { autoStart: false }, logger: {} })
  assert.equal(fromConfig.autoStartEnabled(), false)
  // 两者都没有 → 内置默认 true
  const bare = createLauncher({ fetchImpl: makeFetch({}), env: makeEnv(), logger: {} })
  assert.equal(bare.autoStartEnabled(), true)
})

test('launch · setPref 只收布尔键，并立刻反映到 prefs()', () => {
  const launcher = createLauncher({ fetchImpl: makeFetch({}), env: makeEnv(), logger: {} })
  assert.equal(launcher.prefs().spawnBackend, true)
  assert.deepEqual(launcher.setPref('spawnBackend', false), { ok: true, key: 'spawnBackend', value: false })
  assert.equal(launcher.prefs().spawnBackend, false)
  assert.equal(launcher.ensureBackend().ok, false, '关掉 spawn 后 ensureBackend 必须拒绝')
  assert.match(launcher.ensureBackend().reason, /spawnBackend/)
  assert.equal(launcher.setPref('backendDir', '/x').ok, false, '非布尔键必须拒')
})

test('launch · 后端离线且禁止 spawn：给可读原因，不静默', async () => {
  const fetchImpl = makeFetch({})
  fetchImpl.calls.length = 0
  const launcher = createLauncher({
    fetchImpl: async () => { throw new Error('ECONNREFUSED') },
    env: makeEnv(),
    config: { spawnBackend: false },
    logger: {},
  })
  const health = await launcher.health()
  assert.equal(health, false, '连接失败必须判为不健康，不能抛')
  const spawn = launcher.ensureBackend()
  assert.equal(spawn.ok, false)
  assert.match(spawn.reason, /spawnBackend/)
})

test('launch · 后端目录/解释器不存在时拒绝 spawn（不瞎起进程）', () => {
  const launcher = createLauncher({
    fetchImpl: makeFetch({}),
    env: makeEnv(),
    config: { backendDir: path.join(os.tmpdir(), 'definitely-not-here-' + Date.now()) },
    logger: {},
  })
  const spawn = launcher.ensureBackend()
  assert.equal(spawn.ok, false)
  assert.match(spawn.reason, /目录不存在/)
})

test('launch · ensureBackend 真的 spawn 并记住 pid，第二次不再 spawn', () => {
  const env = makeEnv()
  const spawned = []
  const launcher = createLauncher({
    fetchImpl: makeFetch({}),
    env,
    logger: {},
    config: { backendDir: process.cwd(), backendPython: process.execPath },
    spawnImpl: (cmd, args, opts) => {
      spawned.push({ cmd, args, opts })
      return { pid: 5150, unref() {} }
    },
  })
  const first = launcher.ensureBackend()
  assert.equal(first.ok, true)
  assert.equal(first.pid, 5150)
  assert.equal(spawned.length, 1)
  const [spawnedCall] = spawned
  assert.ok(spawnedCall.args.includes('uvicorn'), '必须用 uvicorn 起后端')
  assert.ok(spawnedCall.args.includes('app.main:app'))
  assert.equal(spawnedCall.opts.detached, true, 'detached：DSH 关了后端要能继续服务')
  // 2026-12-14 改：stdio 不再固定 'ignore' —— pythonw 无控制台，必须把 fd 1/2 落到日志文件，
  // 否则 uvicorn 的 StreamHandler(None) 直接抛。两种情况都不能是 pipe/inherit（会灌宿主终端）。
  const stdio = spawnedCall.opts.stdio
  const stdioHead = Array.isArray(stdio) ? stdio[0] : stdio
  assert.equal(stdioHead, 'ignore', 'stdin 必须断开（不能挂宿主终端）')
  assert.notEqual(stdio, 'inherit')
  if (Array.isArray(stdio)) {
    assert.equal(stdio.length, 3)
    assert.equal(typeof stdio[1], 'number', 'pythonw 下 stdout 必须是真实文件 fd')
    assert.equal(typeof stdio[2], 'number', 'pythonw 下 stderr 必须是真实文件 fd')
  }
  assert.equal('ELECTRON_RUN_AS_NODE' in spawnedCall.opts.env, false, '必须剥掉宿主毒变量')
})

test('launch · startPet 必须带 watch_pid 与 launched_by', async () => {
  const fetchImpl = makeFetch({
    [LAUNCH_DEFAULTS.startPath]: (init) => {
      const body = JSON.parse(init.body)
      return {
        body: { pet: { running: true, pid: 1, watch: { watch_pid: body.watch_pid, launched_by: body.launched_by } } },
      }
    },
  })
  const launcher = createLauncher({ fetchImpl, env: makeEnv(), logger: {} })
  const result = await launcher.startPet(8888, 'dsh')
  assert.equal(result.ok, true)
  assert.equal(result.bound, true)
  assert.equal(result.rebindNeeded, false)
  const call = fetchImpl.calls.find((c) => c.url.endsWith(LAUNCH_DEFAULTS.startPath))
  const body = JSON.parse(call.init.body)
  assert.equal(body.watch_pid, 8888, '不带 watch_pid 就等于没绑 DSH，老毛病会复发')
  assert.equal(body.launched_by, 'dsh')
})

test('launch · 已由别处拉起时报告 rebindNeeded（不擅自重启用户窗口）', async () => {
  const fetchImpl = makeFetch({
    [LAUNCH_DEFAULTS.startPath]: {
      body: { pet: { running: true, pid: 7, watch: { watch_pid: 999, launched_by: 'desktop' } } },
    },
  })
  const launcher = createLauncher({ fetchImpl, env: makeEnv(), logger: {} })
  const result = await launcher.startPet(8888, 'dsh')
  assert.equal(result.ok, true)
  assert.equal(result.bound, false)
  assert.equal(result.rebindNeeded, true)
})

test('launch · startPet 失败不抛，只报 reason', async () => {
  const launcher = createLauncher({
    fetchImpl: async () => { throw new Error('boom') },
    env: makeEnv(),
    logger: {},
  })
  const result = await launcher.startPet(1, 'dsh')
  assert.equal(result.ok, false)
  assert.match(result.reason, /boom/)
})

test('launch · waitHealthy 在后端冷启后能等到就绪', async () => {
  let n = 0
  const launcher = createLauncher({
    fetchImpl: async () => {
      n += 1
      if (n < 3) throw new Error('ECONNREFUSED')
      return { ok: true, status: 200, async json() { return { ok: true } } }
    },
    env: makeEnv(),
    logger: {},
    delay: () => sleep(5),
  })
  const ok = await launcher.waitHealthy(2000)
  assert.equal(ok, true)
  assert.ok(n >= 3)
})

test('launch · doctor 在"什么都没起"时逐项给出原因', async () => {
  const launcher = createLauncher({
    fetchImpl: async () => { throw new Error('ECONNREFUSED') },
    env: makeEnv(),
    config: { backendDir: process.cwd(), backendPython: process.execPath },
    logger: {},
  })
  const report = await launcher.doctor(4321)
  assert.equal(report.ok, false)
  const names = report.checks.map((c) => c.name)
  for (const must of ['桌面端宿主', '后端目录', 'Python 解释器', '后端 /health', '桌宠运行', '监护进程']) {
    assert.ok(names.includes(must), `缺少检查项：${must}`)
  }
  const backend = report.checks.find((c) => c.name === '后端 /health')
  assert.equal(backend.ok, false)
  assert.match(backend.detail, /不可达/)
})

test('launch · 解释器优先 pythonw.exe（python.exe 会转发 base python 并带出黑窗）', () => {
  const backendDir = mkdtempSync(path.join(os.tmpdir(), 'mao-py-'))
  const scripts = path.join(backendDir, '.venv', 'Scripts')
  mkdirSync(scripts, { recursive: true })
  writeFileSync(path.join(scripts, 'python.exe'), '')
  // 只有 python.exe 时回退它（老 venv 没有 pythonw）
  assert.equal(resolveBackendPython(backendDir, {}, {}), path.join(scripts, 'python.exe'))
  writeFileSync(path.join(scripts, 'pythonw.exe'), '')
  assert.equal(
    resolveBackendPython(backendDir, {}, {}),
    path.join(scripts, 'pythonw.exe'),
    'pythonw 存在时必须优先 —— 它没有控制台子系统，不会再弹终端',
  )
  // 显式配置（config / 环境变量）永远最高优先
  assert.equal(resolveBackendPython(backendDir, { backendPython: 'X:/p.exe' }, {}), 'X:/p.exe')
  assert.equal(resolveBackendPython(backendDir, {}, { MAO_BACKEND_PYTHON: 'Y:/p.exe' }), 'Y:/p.exe')
})

test('launch · 桌宠壳：从 backendDir 逐级向上找，不写死层数（旧实现多算一层 ⇒ 自检永远红叉）', () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), 'mao-shell-'))
  const backendDir = path.join(repo, '私人AI日记系统', 'backend')
  const shell = path.join(repo, '澪Agent应用', 'live2d-desktop')
  mkdirSync(backendDir, { recursive: true })
  // 壳没装：必须返回空（不能假装就位）
  assert.equal(resolvePetShell(backendDir), '')
  mkdirSync(path.join(shell, 'node_modules', 'electron', 'dist'), { recursive: true })
  writeFileSync(path.join(shell, 'node_modules', 'electron', 'dist', 'electron.exe'), '')
  // 只有 exe 没有 main.js 不算就位
  assert.equal(resolvePetShell(backendDir), '')
  writeFileSync(path.join(shell, 'main.js'), '')
  assert.equal(
    resolvePetShell(backendDir),
    shell,
    'backendDir 上方 2 层就是仓库根 —— 这里返回空会让设置页永远报「未找到 live2d-desktop」',
  )
  // 换一个临时仓库根，壳在同一层的一级子目录外也能找到（不依赖写死的层数）
  const other = mkdtempSync(path.join(os.tmpdir(), 'mao-shell2-'))
  const otherShell = path.join(other, '澪Agent应用', 'live2d-desktop')
  mkdirSync(path.join(otherShell, 'node_modules', 'electron', 'dist'), { recursive: true })
  writeFileSync(path.join(otherShell, 'node_modules', 'electron', 'dist', 'electron.exe'), '')
  writeFileSync(path.join(otherShell, 'main.js'), '')
  assert.equal(resolvePetShell(path.join(other, '私人AI日记系统', 'backend')), otherShell)
})

test('launch · 后端日志落在 state 目录（pythonw 无控制台，日志只能落盘）', () => {
  const env = makeEnv()
  const log = backendLogPath(env)
  assert.equal(log, path.join(stateDir(env), 'backend.log'))
  const launcher = createLauncher({
    fetchImpl: makeFetch({}),
    env,
    logger: {},
    config: { backendDir: process.cwd(), backendPython: process.execPath },
    spawnImpl: () => ({ pid: 1, unref() {} }),
  })
  assert.equal(launcher.backendLog, log)
  launcher.ensureBackend()
  assert.ok(readFileSync(log, 'utf8').includes('spawn'), 'spawn 时必须在日志里留一条分隔头')
})
