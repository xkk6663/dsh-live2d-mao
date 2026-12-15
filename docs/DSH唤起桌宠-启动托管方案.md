# DSH 唤起桌宠 · 启动托管方案（v1.8.0）

> 2026-12-14 · 用户裁决：「让桌宠更多地依赖 DSH 而不是电脑环境」「要发布的话肯定是一个插件就搞定」
>
> 结论：**插件负责编排，后端负责小命，桌宠自己看门**。不装开机启动项、不改注册表、不要管理员权限。

---

## 1. 为什么要改

旧链路（Mao 时代沿用）：

```
双击 启动桌宠.cmd  →  restart_mio.ps1  →  起后端(:8000)  →  后端 spawn Electron 桌宠
                                    （或配 Windows「启动」文件夹快捷方式，开机自动跑）
```

三个问题：

| # | 问题 | 表现 |
|---|---|---|
| 1 | 桌宠挂在**电脑环境**上，跟 DSH 无关 | 不开 DSH 桌宠也在跑；关掉 DSH 它也不走 |
| 2 | `MIO_AGENT_PARENT_PID` 一直被写成**后端** pid | 后端常驻 ⇒ 桌宠永远不退（父进程没死） |
| 3 | 开机自启要动系统（启动文件夹/计划任务） | 本机策略还会拦 schtasks；发布给别人更不合适 |

---

## 2. 新链路的完整时序

```
DSH 启动（Electron 桌面端）
  └─ 插件 apply(root, config)
       ├─ ① 同步段：注册 webserver 注入行（红线，必须第一件事）
       ├─ ② 900ms 后（不抢宿主首屏 IO）：
       │     probe GET http://127.0.0.1:8000/health
       │        ├─ 通  → 直接下一步
       │        └─ 不通 → spawn: <backend>/.venv/Scripts/python.exe -u -m uvicorn app.main:app
       │                  （detached / stdio:ignore / windowsHide / 剥 ELECTRON_RUN_AS_NODE）
       │                  → 轮询 /health，最多 25s
       └─ ③ POST /api/companion/start
                body: { launched_by:'dsh', watch_pid:<插件宿主 pid> }
                └─ 后端 companion_service.start_pet(watch_pid)
                     └─ env MIO_AGENT_PARENT_PID = DSH 的 pid
                           └─ 桌宠 main.js parentWatchdog 每 1.5s kill(pid,0)

DSH 退出
  └─ 插件宿主进程消失
       └─ 桌宠 watchdog 下一次探测失败 → app.quit()（≤1.5s）
后端进程（detached）继续服务：QQ 通道 / 日记 / 云端不连坐
```

---

## 3. 分层职责（谁有权限做什么）

| 层 | 能做 | 不能做 |
|---|---|---|
| **插件**（`packages/dsh-live2d-mao`） | probe 后端、spawn 后端进程、POST start/stop、注册 `/mao` 命令、出设置卡片 | 不持有窗口、不碰渲染、不改核心 DOM、不写注册表/启动项 |
| **后端**（`私人AI日记系统/backend`） | 起/停桌宠进程、写 `MIO_AGENT_PARENT_PID`、报 `watch` 状态、自检 | 不主动"看"DSH（无 DSH 就退） |
| **桌宠壳**（`澪Agent应用/live2d-desktop`） | 渲染、连 WS 总线、`parentWatchdog` 自杀 | 不判断谁该活（只看 pid） |

红线 **D4**（插件不持有窗口）依然成立：插件只是「起了一个 uvicorn」+「发了一个 HTTP POST」，
Electron 窗口始终由后端 `start_pet()` 拉起。

---

## 4. 关键实现位置

| 文件 | 作用 |
|---|---|
| `packages/dsh-live2d-mao/lib/launch.js` | 编排层：`health / ensureBackend / waitHealthy / startPet / stopPet / autoStart / doctor / setAutoStart` |
| `packages/dsh-live2d-mao/lib/config.js` | 设置卡片 schema（schemastery **动态 import + 降级**） |
| `packages/dsh-live2d-mao/lib/index.js` | `apply(root, config)` 里接 launcher；`/mao` 命令注册 |
| `私人AI日记系统/backend/app/companion/companion_service.py` | `start_pet(watch_pid, launched_by)` / `pet_watch_status()` / `_pid_alive()` |
| `私人AI日记系统/backend/app/routes/companion.py` | `/start` 可选 body；`/restart` 继承监护关系 |
| `澪Agent应用/live2d-desktop/main.js` | `startParentWatchdog()`（原本就有，这次真正被用上） |

---

## 5. 为什么设置卡片要"降级"

DSH 设置卡片要求模块级导出 `Config`，且必须是 Standard Schema 验证器
（`docs/cordis-tutorial/05-config.zh.md`：「将普通对象导出为 Config 无法工作」）。
实际实现是 `@deepseek-ai/schemastery`，但本机实测：

| profile | schemastery |
|---|---|
| desktop | ✓ |
| elabverify | ✓ |
| **web** | **缺** |
| **headless** | **缺** |

静态 `import` 会让 web profile 直接 `ERR_MODULE_NOT_FOUND`，连带事件推送一起挂。
所以 `lib/config.js` 用动态 import：拿到就出卡片，拿不到导 `undefined`，插件照常加载。
没有卡片时偏好仍可改 —— `/mao autostart on|off`，落盘在 `$DSH_HOME/state/dsh-live2d-mao.launch.json`。

---

## 6. 实机验收（必须按顺序）

> 前提：本机后端当前是**旧代码**（没带 `watch_pid` 参数），必须重启一次。

1. **重启后端**（用户手动；AI 不代重启）
   ```
   双击仓库根 启动桌宠.cmd   → 选「重启后端」路径，或
   .venv\Scripts\python.exe -u -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
2. **装新插件**（1.8.0）到 desktop profile
3. **停掉现在这只桌宠**（它绑在后端上，不是 DSH）
   `POST /api/companion/stop` 或托盘退出
4. **重启 DSH**（GUI 由用户拉起）
5. 观察四件事：

| 观察点 | 期望 |
|---|---|
| DSH 起来后 2~5s | 桌宠窗口自己出现（无需点任何东西） |
| `GET /api/companion/status` → `pet.watch` | `watch_pid` = DSH 插件宿主 pid，`launched_by='dsh'`，`alive=true` |
| 关掉 DSH | 桌宠窗口 ≤2s 消失 |
| `netstat -ano \| findstr :8000` | 后端仍 LISTENING（不随 DSH 退出） |

6. 自检与命令：

```
/mao status     # 桌宠在不在、绑的谁、自启开没开
/mao doctor     # 6 项依赖自检（桌面端/后端目录/python/health/桌宠壳/监护）
/mao autostart off
```

---

## 7. 边界与已知取舍

| 场景 | 行为 | 说明 |
|---|---|---|
| web / headless profile | 不拉起 | `process.versions.electron` 不存在 ⇒ 直接 skip（浏览器里 spawn 本机后端是荒谬的） |
| 桌宠已由别处拉起 | 不重启，报 `rebindNeeded` | 不擅自杀用户的窗口；要绑 DSH 用 `/mao stop` + `/mao start` |
| 后端目录/解释器不存在 | 拒绝 spawn，给可读原因 | 不做"猜路径然后瞎起进程" |
| DSH 关窗口但进程留托盘 | 桌宠**不退** | pid 还在 ⇒ watchdog 认为宿主健在。这是"窗口关 ≠ 进程退"的一致语义 |
| 插件热重载 | pid 变 ⇒ 旧桌宠退，新 apply 再拉 | 代价是闪一下；换来的是"绝不幽灵桌宠" |
| DSH 崩溃/被杀 | 桌宠 ≤1.5s 跟着退 | `kill(pid,0)` 失败即 quit |
| 后端先被杀、DSH 还在 | 桌宠 WS 断开重连，窗口留着 | 桌面端下一次 apply 会补拉后端 |

---

## 8. 备选方案与否决理由

| 方案 | 否决理由 |
|---|---|
| 保留 Windows 开机自启，只改触发点 | 没解决"关 DSH 桌宠不走"，还要动系统 |
| 插件零权限（只发 HTTP，不 spawn） | 发布形态只有一个包；后端没起来时插件就干瞪眼，用户得手动跑脚本 —— 违背"一个插件搞定" |
| 桌宠直接由 DSH 壳开 BrowserWindow | 已否决（M5 spike：`ELECTRON_RUN_AS_NODE` 下没有 BrowserWindow）⇒ 裁决 D4 |
| 用 DSH 心跳超时判断 DSH 是否存活 | 空闲/休眠会误判；pid watchdog 是绝对信号，现成且已在 main.js 里 |

---

## 9. v1.8.1：黑窗根因与修复（2026-12-14 实机）

现象：开 DSH → 桌宠正常弹出，但同时冒出一个终端窗口，里面刷着
`[mao-pet] 数据目录 = ...` 和 `(electron) 'console-message' arguments are deprecated`。

进程树取证（当时真实链）：

```
DSH 12624
 └ 27328 (node)                    ← 插件 spawn
    └ 7144  venv python.exe        ← 我们 spawn 的（windowsHide 生效）
       └ 33304 base python.exe     ← ★ 转发出来的第二层
          ├ 39972 conhost.exe      ← ★ 控制台就是它
          └ 24448 electron.exe
WT 19872 (22:20:02) 只是 conhost 的显示宿主
```

结论：**`windowsHide` 只管我们 spawn 的那一层**。venv 的 `Scripts\python.exe` 是转发器，
会再起一个 base python，那个进程是控制台程序，于是拿到自己的 conhost。

对照实验（同参数，只换解释器）：

| 解释器 | 子进程 | conhost |
|---|---|---|
| `Scripts\python.exe` | python.exe | **有**（复现） |
| `Scripts\pythonw.exe` | pythonw.exe | **无**（修复） |

修复三层：

1. `resolveBackendPython()` 优先 `pythonw.exe`（GUI 子系统，转发出来也是 pythonw）；
2. `ensureBackend()` 的 `stdio` 改成 `['ignore', fd, fd]`，日志落 `~/.dsh/state/backend.log`
   —— pythonw 下 `sys.stdout` 是 `None`，不落盘 uvicorn 的 logging 会直接抛；
3. `start_pet()` 也把桌宠 stdout/stderr 落 `%TEMP%\mao-pet-console.log`，
   保证"终端里手动起后端"不再被桌宠日志刷屏。

排障：`/mao doctor` 会打印后端日志路径；桌宠引导日志在
`%TEMP%\mao-pet-boot.log`，输出在 `%TEMP%\mao-pet-console.log`。

---

## 10. v1.9.0：设置页「桌宠」分区（2026-12-14）

用户："设置页没看到桌宠相关配置。"

**为什么之前没有**（查文档查实的，不是猜）：DSH 0.3 的插件 `Config` schema
**只渲染在「插件」页**。ui-plugin-manager README 原话——"自带配置的插件把配置渲染在
本页而不是设置里"。要出现在设置页，必须由**浏览器半侧**注册 `settings.section`。

所以新增 `lib/client.js`（lazy-CJS factory，与 `dsh-better-sidebar` 同形态）：

```
package.json → dsh.client { platform:'web', inject:[ui-slots, ui-primitives] }
             → exports["./client"] = ./lib/client.js
浏览器模块系统 → 执行 window.__ModuleLoader__.load({ id:'dsh-live2d-mao', factory })
             → factory 返回 { apply, inject:['slots'] }
             → apply(ctx) → ctx.slots.register('settings.section', id:'dsh-live2d-mao')
```

页面数据面（同一套三层栅栏，写面只放回环）：

| 方法 | 路径 | 用途 |
|---|---|---|
| GET | `/dsh-live2d-mao/settings` | prefs + 后端在线 + 桌宠状态（**不跑 doctor**） |
| POST | `/dsh-live2d-mao/settings` | 改 `autoStart` / `spawnBackend` |
| POST | `/dsh-live2d-mao/pet-action` | `start` / `stop` / `doctor` |

**权限边界没变**：浏览器半侧只 `fetch` 本插件路由；真正的 spawn 仍在宿主进程里
（`launch.js`），页面拿不到任何进程能力。

### 顺手修掉的真 bug

`autoStartEnabled()` 旧实现 `config.autoStart` 优先，而 schema 写了 `.default(true)`
⇒ 它**永远是 boolean** ⇒ `/mao autostart off` 与设置页开关写入 state 的值被静默无视。
新优先级：**state（用户改过）> 行配置 > 内置默认**；`spawnBackend` 同规则。

### 自检清单

- `/mao doctor` 或设置页「依赖自检」应全 ✓
- 设置页拨「自动拉起」→ 关 DSH 再开 → 不再自动弹桌宠（这就是开关生效的证据）
- 若页面显示"读取失败"：插件刚被停用，或宿主栅栏拒了（非回环访问）

---

## 11. v1.9.1：「桌宠壳」自检恒红叉（2026-12-14 用户截图）

现象：设置页「依赖自检」六项里只有 **桌宠壳** 报 ✗「未找到 live2d-desktop（后端会退回 python 版桌宠）」，
但同一份报告的「桌宠运行」是 `pid=21220 runtime=electron_live2d` —— 壳在跑，自检却说没有。

根因：`resolvePetShell()` 写死 3 次 `path.dirname`，而 `backendDir` 只在仓库根下 2 层：

| 层数 | 路径 |
|---|---|
| backendDir | `C:\Users\xiao1\Mao-dsh-pet\私人AI日记系统\backend` |
| ×1 | `...\私人AI日记系统` |
| ×2 | `...\Mao-dsh-pet` ← 仓库根（真实） |
| ×3 | `C:\Users\xiao1` ← 实际算成了这个 |

于是去找 `C:\Users\xiao1\澪Agent应用\live2d-desktop`（不存在）。
后端 `_electron_pet_command()` 用 `settings.source_workspace_root`（实测 `C:\Users\xiao1\Mao-dsh-pet`），两边口径不一致。

修法：从 `backendDir` **逐级向上最多 5 层**找 `澪Agent应用/live2d-desktop`，命中即用
（仍要求 `node_modules/electron/dist/electron.exe` 与 `main.js` 都在）。**纯展示层**，不参与拉起判定。
回归 2 项；插件 262/262。

---

## 12. 2026-12-15：开 DSH 一直闪终端（多会话徽标扫描的子进程没藏控制台）

**现象**：早上重开 DSH 后终端窗口不停闪。桌宠与后端都只启动了一次
（`backend.log` 只有一条 spawn，`mao-pet-boot.log` 也只有一条），不是 1.8.1 那次黑窗复发。

**取证**：30 秒进程采样抓到十几组短命进程：

```
35068 (pythonw 后端)
 └ 17748 / 24996 / 2448 / 32936 / 39220 / 6000 / 19140 / 14776 / 7212 (node)
     └ conhost.exe     ← 每 3~7 秒出现一个，就是它在闪
```

**根因**（源码行号）：

- `app/agents/dsh/dsh_adapter.py:223` → `MULTI_SCAN_MS = 3000`
- 主边车静默期每 3 秒调 `_scan_all_sessions()`，对每个活跃会话执行
  `subprocess.run([node, dsh_log_stream.mjs, --session-id, sid, --once])`（原 1005 行），
  **没带 `CREATE_NO_WINDOW`**；
- 对比主边车 `DshLogSidecar.start()`（原 657~674 行）一直带 `CREATE_NO_WINDOW`，所以它不闪。
  也就是说：昨晚修的是「主边车 + 后端 + 桌宠」，漏掉了「一次性扫描子进程」这条支线。
- 为什么昨晚没暴露：扫描只针对 `ACTIVE_WINDOW_SECONDS=180` 内写过的会话，
  昨晚没有新鲜会话；今早 DSH 新会话刚建立，于是每 3 秒扫一次。

**修法**：抽 `hidden_console_kwargs()`（Windows 返回 `CREATE_NO_WINDOW` +
`STARTUPINFO/STARTF_USESHOWWINDOW/SW_HIDE`，非 Windows 空 dict），
**主边车 Popen 与 --once 扫描 run 共用同一口径**。回归 6 项（假 run 捕获 kwargs，
断言参数确实透传到 `--once` 调用），DSH 适配器自检 **215/215**。

**生效条件**：Python 代码改动必须重启后端（当前进程仍是旧代码）。
按项目约定由用户手动重启；重启后观察 10 秒，不应再有 `node dsh_log_stream.mjs --once` 带 conhost。
