# DSH-Live2D-Mao

DSH 专用 Live2D 桌宠连接器 —— 把 DeepSeek Harness 的实时工作状态，推给一只住在你桌面上的 Live2D 看板娘。

> ⚠ 本插件是**连接器 + 启动编排**：它负责「把 DSH 在干什么」推给桌宠，并在 **DSH 启动时
> 把桌宠喊起来**；但它**不持有窗口、不碰渲染**。窗口由桌宠后端拉起。

## 它做什么

- 订阅 DSH 会话事件（`session/event`、`agent/assistant-stream`）
- 折叠成 12 态 phase（规划 / 思考中 / 执行工具 / 回复中 / 聆听中 / 说话中 / 待确认 / 完成 / 出错 / 暂停 / 待机 / 在线）
- 经 HTTP 推送到桌宠总线（`POST /api/plugin/dsh/ingest`）
- **DSH 一启动就把桌宠拉起来**（v1.8.0；v1.8.1 起不再弹黑窗）：
  - 后端没在跑 → 以 detached 方式起 `uvicorn app.main:app`
  - 用 **`pythonw.exe`** 而不是 `python.exe`：venv 的 python.exe 是转发器，会再起一个
    base python 并带出自己的 `conhost`（Windows Terminal 里那个刷屏黑窗）；pythonw
    没有控制台子系统，转发出来也没有窗口
  - uvicorn 日志落 `$DSH_HOME/state/backend.log`（pythonw 无控制台，必须给真实 fd）
  - 再 `POST /api/companion/start { launched_by:'dsh', watch_pid:<DSH pid> }`
  - 桌宠盯住 DSH 进程，**关掉 DSH 它自己 1.5s 内退出**；后端继续常驻
- 只在 **Electron 桌面端**生效（web / headless profile 不会去 spawn 本机后端）

## 命令

```
/mao status                 桌宠是否在跑、绑的哪个进程、自启开关
/mao start                  立刻拉起并绑定到本 DSH
/mao stop                   停掉桌宠
/mao doctor                 依赖自检（桌面端 / 后端目录 / python / health / 桌宠壳 / 监护）
/mao autostart on|off       是否"每次启动 DSH 自动拉起桌宠"
```

## 安装

```bash
dsh plugin --profile desktop add dsh-live2d-mao
```

## 设置

**DSH「设置」页里有「桌宠」分区**（v1.9.0）：

- 状态：后端在线 / 桌宠运行 / 绑定到哪个进程
- 开关：启动 DSH 时自动拉起桌宠、后端没在跑时自动拉起后端
- 按钮：立即启动桌宠 / 停止桌宠 / 依赖自检（逐项 ✓✗ + 后端日志路径）

> 为什么不是插件页的 schema 卡片：DSH 0.3 的 `Config` schema 只渲染在**插件页**，
> 官方契约明确"自带配置的插件把配置渲染在本页而不是设置里"。所以设置页那一个
> 是由浏览器半侧 `lib/client.js` 注册 `settings.section` 得到的（数据走本插件路由）。

DSH 插件页仍会出现 schema 卡片（`autoStart` / `spawnBackend` / 后端地址与路径），
拿不到 `@deepseek-ai/schemastery` 的 profile（web / headless）不出卡片但插件照常加载，
偏好也可用 `/mao autostart on|off` 改（落盘 `$DSH_HOME/state/dsh-live2d-mao.launch.json`）。

## 依赖

- 一个带 `/api/plugin/dsh/*` 与 `/api/companion/*` 路由的桌宠后端（默认 `http://127.0.0.1:8000`）
- 桌宠窗口本身（配套程序，不随本插件分发）

## 许可

MIT。见仓库根 `LICENSE`。
