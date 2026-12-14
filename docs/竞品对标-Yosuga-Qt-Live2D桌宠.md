# 竞品对标：Yosuga（Qt6 + Live2D C++ SDK 原生桌宠）

> 生成日：2026-11-14 ｜ 调研方式：**源码级**（GitHub 逐文件拉取 66 个源文件阅读，非只看 README）
> 对标对象：`Misakityan/Yosuga`（19★，2026 起，MIT / C++20 / Qt 6.6.3 / Cubism SDK 5-r.4.1）
> 同族：`Yosuga_server`（Python 3.11 后端）、`Yosuga_embedded`（C + cJSON 嵌入式端）
> 姊妹文档：`竞品对标-dsh-pet-indesktop.md`（那条线是 "Python 独立桌面 App" 路线；**Yosuga 是第三条路线：原生 Qt 渲染 + 三端架构**）
> 本文只写"能落到我们仓库哪一行"的东西；纯围观不做结论的部分放 §8。

---

## 0. 一句话结论

Yosuga 走的是**「原生 Qt 单窗口桌宠 + Python 大脑 + C 语言嵌入式身体」**三段式路线，
它的护城河是**客户端被当成"模型的手和眼"**（模型可以要求客户端截图、点鼠标、敲键盘、驱动单片机），
以及**把桌宠写成一个通用语音助手终端**（PTT 热键 / VAD 自动阈值 / 流式 PCM 播放）。

对我们的实际价值只有两条，其余大多是"定位不同，不该跟"：

1. **命中判定**：它用 Live2D SDK 的模型级命中（`IsModelHit`）替代窗口矩形，我们至今是 `model.getBounds()` 矩形 —— **这是真差距，且我们有现成机制可复用**（见 §6-A）。
2. **语音通话的阈值工程**：EMA 平滑 RMS + 「均值 + 3σ + offset」一键自校准 + 实时电平表 —— 我们的 `usePetCall` 是**单帧裸 RMS + 四档固定阈值**（见 §6-B）。

其余（拖拽物理、口型、流式 PCM、模型热切换、逐 token）**我们已经领先或已经等价**，别被它 README 的"通用高性能"话术带走。

---

## 1. 调研方法与证据面

| 项 | 做法 |
|---|---|
| 取源 | `git clone` 受 3rdparty 拖累，改用 `raw.githubusercontent.com` 定向拉取 **66 个文件**（`src/**` 全量 + `main.cpp` + `CMakeLists.txt` + 后端 readme） |
| 覆盖 | Core / DAO / Handle(Audio·NetWork·DataObject) / UI(Menu·Setting·Widgets·Render) / Utils 六层全读；后端只读仓库内 `NetWorkHandle/readme.md` 的协议说明（服务端本体未拉） |
| 引用 | 本文所有 `文件:行` 均为 Yosuga 仓库 `master` 实测行号；我方行号为本地仓库当前版本实测行号 |
| 未覆盖 | `LApp*`（Live2D 官方 sample 层）、`3rdparty/ElaWidgetTools`、`Yosuga_server` 与 `Yosuga_embedded` 本体 |

---

## 2. 定位差异（先摆清楚，后面才不跑偏）

```
Yosuga                                  我们（Mao-dsh-pet / dsh-live2d-mao）
─────────────────────────────────────   ─────────────────────────────────────────
[Qt6 单窗口 360×480]                     [Electron 全桌面透明大画布]
  GLCore(QOpenGLWidget)                    live2d-pet.js (PIXI + pixi-live2d-display)
  Live2D C++ SDK 直渲                      Cubism Web 运行时
        │                                        │
        │ WebSocket(8765)                        │ HTTP 推送 /api/plugin/dsh/*
        ▼                                        ▼
[Yosuga_server Python]                   [私人AI日记系统 FastAPI]
  LLM + ASR + TTS + 截图理解               12 态总线 + DSH 适配器 + 气泡/横条
  可下发"让客户端动手"的命令                 只下发"状态"，不要求客户端做事
        │                                        │
        │ TCP 10001 / WS 10002 / 串口             │
        ▼                                        ▼
[Yosuga_embedded C]                      [（暂无硬件身体）跨设备走 AstrBot HTTP]
  单片机/小板子                             "一个灵魂多个身体"= 聊天身体，不是硬件
```

**一句话差别**：Yosuga 的桌宠是**"能被模型调用的外设"**；我们的桌宠是**"DSH 工作状态的脸"**。
这条差别决定了 Yosuga 一大半功能（点鼠标、敲键盘、驱动单片机、天气/歌词/待办）对我们**天然不适用**——
上一份对标（dsh-pet-indesktop）的结论在这里同样成立：别为了"功能更多"把定位跑偏。

---

## 3. 能力矩阵（逐项，含证据指向）

> ✅=有 ｜ ⚠️=有但有明显限制 ｜ ❌=无 ｜ 🟢=我们更强/等价 ｜ 🔴=我们落后

| 能力域 | Yosuga | 我们 | 判定 |
|---|---|---|---|
| **渲染栈** | 原生 C++ + Live2D SDK（`GLCore.cpp:329-365`） | Pixi + Cubism Web（`live2d-pet.js:585-624`） | 路线不同，不可比 |
| **窗口形态** | 固定 360×480，模型加载后回调改窗口尺寸（`GLCore.cpp:348`、`:383-393`） | 覆盖虚拟桌面的透明画布 | 各有取舍（§6-不借鉴①） |
| **命中判定** | 模型级命中 `IsModelHit`（`GLCore.cpp:236`） | **矩形** `getBounds()`（`live2d-pet.js:4826-4831`、`main.js:759-783`） | 🔴 **我们落后** |
| **点击穿透** | 透明区 `WS_EX_TRANSPARENT` + `WindowFromPoint` + `PostMessage` 直接把点击**转发给下层窗口**（`GLCore.cpp:193-212`、`:256-268`） | `setIgnoreMouseEvents` 逐帧翻转（`main.js:750-757`） | 等价（它多了"转发"细节，见 §6-A 注） |
| **拖拽** | `isLeftPressed` + `move(globalPos-currentPos)`（`GLCore.cpp:215-227`） | 抓取状态机 + 惯性 + 弹簧 + 手臂物理（`live2d-pet.js:1539-1592`） | 🟢 我们更强 |
| **缩放** | 设置页滑块（`ModelPage.cpp:44-66`） | 滚轮锚点缩放 + 设置滑块（`live2d-pet.js:1699-1773`） | 🟢 我们更强 |
| **不透明度** | ❌ | 10%~100%（`applyPetOpacity`） | 🟢 |
| **右键菜单** | 原生 `ElaMenu` 5 项：切主题/单次对话/连续对话(空实现)/设置/关闭（`menu.cpp:22-53`） | 环形径向菜单 + 二级环 + 键盘可达 + 插件扩展槽 | 🟢 我们更强 |
| **文本承载** | 自绘 `TextRenderer`：**逐字流式揭示 + 停留 + 逐字重力下坠消散**（`TextRenderer.cpp:39-215`） | 横条滚动字幕 + 气泡 + 内联代码药丸 + Markdown 粗体 | 各有特色（它的"掉落"是风味，§6-D） |
| **口型** | SDK `StartLipSync(wav 路径)`，仅整包文件（`AudioPage.cpp:112`） | analyser 实时振幅 + 响度归一解耦（`live2d-pet.js:4041-4053`） | 🟢 我们更强 |
| **流式音频** | 分块 base64 + seq + start/end + 在 Worker 线程用 QAudioSink 边到边播（`AudioOutput.cpp:24-99`、`AudioDataTransferObject.h:36-67`） | `schedulePcm` + 字节对齐 + 待播缓冲诊断（`live2d-pet.js:4325-4385`） | 🟢 等价 |
| **ASR / VAD** | RMS **EMA 平滑(α=0.15)** + 「均值+3σ+80」一键校准 + 双定时器（起录 5s 等待 / 说话后静音 1.5s）（`AudioInput.cpp:164-227`、`:288-309`、`:325-354`） | 单帧裸 RMS + 固定阈值四档 0.012/0.018/0.028/0.04（`usePetCall.js:83-147`、`SettingsPage.vue:348`） | 🔴 **我们落后** |
| **PTT 全局热键** | Windows 低级键盘钩子 / Linux X11 KeyGrab+50ms 去抖 / macOS CGEventTap（`AppCore.cpp:181-373`） | ❌（无"按住说话"场景） | 不适用 |
| **模型切换** | 子线程共享 GL 上下文 + `QOffscreenSurface` 预加载，再 `MountLoadedModel` 瞬间换（`ModelPage.cpp:113-164`） | `await Live2DModel.from()` 成功后才销毁旧模型（`live2d-pet.js:770-787`） | 🟢 等价 |
| **模型水印/授权** | ❌（只有 README 的 Live2D 商用条款） | `applyWatermarkRemoval` + 授权文件探测 + 分发限制提示（`live2d-pet.js:926-944`） | 🟢 我们更强 |
| **状态语义** | ❌ 无状态机（只有"录音中/播放中"隐式状态） | 12 态总线 + facts 折叠 + 活跃聚焦 | 🟢 我们独有 |
| **流式正文** | 逐字揭示（本地假流式，非 token 级） | DSH 逐 token → 横条 | 🟢 我们独有 |
| **审批/提问闭环** | ❌ | 已按裁决阉割（横条按钮回传曾实现） | — |
| **多会话** | ❌ 单通道 | 气泡栈 + 优先级 | 🟢 |
| **设置页** | 原生 5 页（Home/Model/Audio/Network/Render）+ 明暗主题 + Mica（`Setting.cpp`、`UISetting.cpp`） | 管理窗 5 tab（资料/桌宠/语音/个性化/主题） | 🟢 等价（形态不同） |
| **帧率控制** | 档位表 30/60/120/144/165/240 + 下拉（`GLCore.cpp:24-31`、`RenderPage.cpp:22-35`）+ `FpsOverlay`（`YOSUGA_DEBUG` 宏） | 只做空闲降帧，无档位、无屏上 FPS（诊断走 `rendererDiagnostics`，`live2d-pet.js:957-987`） | ⚠️ 见 §6-E |
| **插件化** | ❌ | 插件市场 + 清单驱动加载 + 热插拔 | 🟢 我们独有 |
| **计算机控制** | ⚠️ `AutoAgent`：click/double/right/drag/type/scroll，**但整段被 `#if Q_OS_LINUX` 包住，Windows 上等于没有**（`AutoAgentHandle.cpp:49-85`） | ❌（DSH 自己就能跑代码/截图，不需要桌宠代劳） | 不借鉴 |
| **服务端请求截图** | ✅ 服务端下发截图请求 → 客户端截聚焦屏 → 回 base64 + 系统信息 + `LLMResponse` 续答字段（`ScreenShotReqDataHandle.cpp:53-69`） | ❌（原「截图提问」已阉割） | 见 §8-③ |
| **硬件设备通道** | ✅ 设备注册表 + 统一 `rpc_call` 分发到 TCP/WS/串口；串口带 COBS 分帧 + 心跳 + 自动重连（`DeviceDataHandle.cpp:60-118`、`serialportmanager.h:26-113`） | ❌（跨设备只到 HTTP 聊天层） | 可选扩展，§6-C |
| **跨平台** | Win10 / Ubuntu 24.04 / RK3566 / 红米 5P，靠 `EMBEDDED_LINUX` 宏切分支（arecord、PTT 按钮、无设置窗） | Electron 三平台天然 | 见 §6-不借鉴② |
| **工程纪律** | 无测试目录、无 CI、21 commits | 220+ 插件测试 / 201 adapter 自检 / E2E / 门禁四条 / AGENTS.md 红线守卫 | 🟢 我们远超 |
| **发布形态** | 需自行 CMake 编译（README 明示） | npm 可装 `dsh plugin add` | 🟢 |

---

## 4. 它真正值得学的四个源码细节

### 4.1 命中判定交给渲染层，而不是窗口几何

```cpp
// GLCore.cpp:233-249
bool onModel = false;
onModel = LAppDelegate::GetInstance()->GetView()->IsModelHit(x, y);   // ← SDK 级命中
if (event->button() == Qt::LeftButton) {
    LAppDelegate::GetInstance()->GetView()->OnTouchesBegan(x, y);
    if (onModel) { this->isLeftPressed = true; }        // 命中 → 窗口可拖
    else         { setWindowTransparentForMouse(true); } // 未命中 → 穿透
}
```

关键点不是"用了 SDK"，而是**判定的粒度由渲染层决定，窗口只负责执行**。
我们反过来：渲染层报矩形，主进程按矩形开关穿透（`main.js:759-783`）。

### 4.2 不命中时"把点击转发给下层窗口"

```cpp
// GLCore.cpp:255-268
POINT pt = { event->globalPos().x(), event->globalPos().y() };
HWND hWndBelow = WindowFromPoint(pt);
if (hWndBelow && hWndBelow != hwnd) {
    ScreenToClient(hWndBelow, &pt);
    PostMessage(hWndBelow, WM_LBUTTONDOWN, MK_LBUTTON, MAKELPARAM(pt.x, pt.y));
    PostMessage(hWndBelow, WM_LBUTTONUP, 0, MAKELPARAM(pt.x, pt.y));
}
```

这是为了弥补"先吞掉点击再切穿透"的一个像素级时序坑：**第一下点击会丢**。
Electron 的 `setIgnoreMouseEvents(true, { forward: true })` 本来是同理的机制，
但我们的 `main.js:769` 注释明确写了 `--no-sandbox` 下 `forward` 不可靠 —— 所以我们改成了主进程轮询。
**结论：这块不用抄，我们的方案是已知更稳的那个。**

### 4.3 VAD 的两个"反直觉"补丁（值得直接抄公式）

```cpp
// AudioInput.cpp:178-186  ① 平滑 RMS：85% 历史 + 15% 当前
constexpr qreal alpha = 0.15;
m_smoothRms = (m_smoothRms * (1.0 - alpha)) + (currentRms * alpha);

// AudioInput.cpp:325-354  ② 自动阈值 = 均值 + 3σ + 80，clamp[150, 30000]
const double bestThreshold = mean + (3 * stdDev) + offset;   // offset = 80.0
```

作者在注释里写了动机：**"防止低频杂波突然打断静音检测"**。
配套还有双定时器（`AudioInput.cpp:288-309`）：起录后先给 5 秒"深呼吸时间"，一旦检测到人声就交给"说话后 N ms 静音"接管，
且**只要有声音就不断重置静音定时器**（`:209-219`）。这三件套是一个完整的"人话起止判定"最小集。

### 4.4 设备通道做成"统一 RPC 分发"而不是逐个适配

```cpp
// DeviceDataHandle.cpp:97-118 —— 服务端来一条 device_command，客户端按注册表路由
QString rpcCall = payload.value("rpc_call").toString();
sendToDevice(deviceId, "rpc_call", forwardPayload);           // → TCP / WS / Serial 任一连接
// :135-141 —— 设备回包统一封成 DeviceDataTransferObject 回灌服务端
```

设备只需要"能收 JSON + 能回 JSON"，**传输方式（TCP/WS/串口）对上层透明**；
串口那层再补 COBS 分帧 + 心跳 + 自动重连（`serialportmanager.h:97-113`）解决裸串口的粘包问题。
对我们的意义见 §6-C。

---

## 5. 我们的护城河（对齐后别自己拆掉）

| 能力 | 我们的位置 | Yosuga |
|---|---|---|
| **12 态语义总线** | `agent_bus_service.py` + facts 折叠 + 活跃聚焦 | 完全没有状态机 |
| **逐 token 真实流式** | DSH `text-chunks` → 横条（`live2d-pet.js:5184-5242`） | 本地按字数"假流式"（`TextRenderer.cpp:174-190`） |
| **实时口型** | analyser 振幅 + 响度归一与音量解耦（`live2d-pet.js:4041-4053`） | SDK 读 wav 文件，流式音频无口型 |
| **桌宠交互层** | 抓取状态机/手臂物理/剪影/滚轮锚点/径向菜单（`docs/桌宠交互层-2D动作与径向菜单-优化方案.md`） | 只有 `move()` 拖窗口 |
| **插件化 + 市场** | 清单驱动 + 热插拔 + 上架流程 | 无 |
| **工程纪律** | 门禁四条 + 红线机器守卫 + 220 项测试 | 无测试、无 CI |

---

## 6. 借鉴清单（按性价比排序，含落地方案）

### 🥇 A. 像素级命中判定：把 `model.getBounds()` 矩形换成 alpha 位图

**现状（我方）**

```js
// live2d-pet.js:4826-4831
function pointHitsModel(clientX, clientY) {
  const bounds = model.getBounds()
  return clientX >= bounds.x && clientX <= bounds.x + bounds.width
      && clientY >= bounds.y && clientY <= bounds.y + bounds.height   // ← 矩形
}
```

```js
// main.js:773-782 —— 主进程也是矩形
const inModel = modelBounds && pt.x >= wb.x + modelBounds.x && ...
```

**实际后果**（不是理论问题）：模型 150% 时包围盒约 420×600，人物之外的空隙（手臂与躯干之间、头顶两侧、
脚下留白）**全部吃点击**——用户点桌面图标/网页按钮点不动，且找不到原因（画面看起来是透明的）。
Yosuga 用 `IsModelHit` 避开了这个问题（`GLCore.cpp:236`）。

**为什么我们做这件事的成本很低**：剪影采样已经把整条技术路径验证过了。

```js
// live2d-pet.js:1610-1633 —— 渲染后同帧降采样，1/4 分辨率，单帧 <3ms
shadowCtx.drawImage(canvas, 0, 0, w, h)
// :1641-1647 —— 必须挂在 PIXI ticker 优先级 -60（Application.render 是 LOW=-25，降序执行）
app.ticker.add(() => maybeSnapshotShadow(performance.now()), undefined, -60)
```

且 `preserveDrawingBuffer` 的开关条件（`pet_grab_shadow ≠ off`）与踩坑记录都在
`docs/桌宠交互层-2D动作与径向菜单-优化方案.md §10.4-②`。**我们不需要重新发明读回，只需要把读回的产物变成命中答案。**

**落地方案**

1. 渲染层新增 `hitMask`：
   - 复用 `-60` ticker，把 WebGL canvas `drawImage` 到 1/8 尺寸离屏 canvas（≈50×75 格）；
   - `getImageData` → `alpha > 12` 记 1，得到 `Uint8Array` 位图；
   - 重算触发：`modelBounds` 变化 / 每 200ms（仅在光标进入包围盒附近时才算，避免常态开销）。
2. 主进程已有 16Hz 光标推送（`main.js:787-797`，轮询 60ms 见 `:1175`）——**复用这条现成管道**：
   渲染层收到 `mio-desktop:mouse-move` 后查位图，命中与否经 `setPointerHit(bool)` 上报（照 `lastIgnoreMouseEvents` 的去重写法，`main.js:750-757`）。
3. 主进程 `applyMainWindowMousePolicy` 改成：`interactive = pointerHit || inStrip || rendererInteractive || (uiOpen && inWindow)`；
   `pointerHit` 缺失/超时 → 回退矩形（灰度降级，绝不因新机制让桌宠变"点不动"）。
4. **四条护栏**（少一条就会出回归）：
   - 抓取/拖动/缩放期间**强制可交互**，位图不参与判定；
   - 位图与窗口坐标要做 DPR/虚拟桌面原点换算（`bounds` 是渲染层 CSS 坐标，`main.js` 用屏幕坐标）；
   - 边缘抖动：位图先做 1 格膨胀 + 命中迟滞（进入 1 格命中，退出连续 2 格未命中才放开）；
   - 只在 `live2d_smart_passthrough = true` 时启用；保留 `localStorage pet_pixel_hit=0` 回滚开关（对齐项目既有回滚惯例）。
5. 测试：`tests/e2e_pet_interaction.cjs` 增用例——① 人物像素处命中；② 包围盒内空白处**不**命中；
   ③ 关掉开关后行为回到矩形；④ 抓取期间位图不生效。跑 `npm run guard` + 该 E2E。

**成本** 小~中（渲染端 ~80 行、主进程 ~20 行、preload 1 条 IPC、2 个测试用例）。
**收益** 高——桌宠是常驻进程，"误挡点击"是每天都碰的体感问题，且用户无法自行归因。

---

### 🥈 B. 语音通话：EMA 平滑 + 一键自校准 + 实时电平

**现状（我方）**

```js
// usePetCall.js:86-92
let energy = 0
for (const sample of frame) energy += sample * sample
const rms = Math.sqrt(energy / Math.max(1, frame.length))          // ← 单帧裸 RMS
const voiced = rms >= Number(settings.pet_call_voice_threshold || 0.018)  // ← 固定阈值
```

```vue
<!-- SettingsPage.vue:348 —— 用户只能猜"0.018 算什么水平" -->
<select v-model.number="companionStatus.pet.settings.pet_call_voice_threshold">
  <option :value="0.012">高</option><option :value="0.018">标准</option>
  <option :value="0.028">低</option><option :value="0.04">很低</option>
</select>
```

**两个具体缺陷**（都对应 Yosuga 的补丁）：
1. **无平滑** → 风扇/键盘/低频轰鸣的单帧尖峰能把"沉默 650ms"打断，回合被拉长；反过来麦克风增益低时又会被误判为"没说完"。
2. **阈值不可解释** → 四档固定值，换麦/换房间后只能靠试。

**落地方案**

1. `processPetCallAudio` 里加平滑（`AudioInput.cpp:178-186` 同款）：
   ```js
   smoothRms = smoothRms ? smoothRms * 0.85 + rms * 0.15 : rms
   const voiced = smoothRms >= threshold
   ```
   ⚠️ `bargeIn` 判定（`:92`）保持用**未平滑**的瞬时值——打断要快，起止要稳，两者不能混。
2. 新增校准：录 3~5 秒环境音 → `threshold = mean + 3σ + offset`，按我们 0~1 归一化量纲取 `offset ≈ 0.004`，
   再 clamp 到 `[0.006, 0.06]`（对应现有四档区间）；结果写回 `pet_call_voice_threshold`。
3. 设置页加一个实时电平条 + 「测一下（保持安静 3 秒）」按钮（对齐 `AudioPage.cpp:63-96` 的交互）。
4. **注意三处登记**（`docs/后续开发方向.md §4` 已列为技术债）：`routes/companion.py` 白名单 + `companion_service` `DEFAULT_CONFIG`
   + 前端 `settingsKeys`（`App.vue:1796` 附近）。漏一处 = 保存无效。
5. 测试：后端 `companion` 设置归一化断言（阈值 clamp）+ 前端单测（合成一串"静音-尖峰-静音"帧，断言不误触发回合结束）。

**成本** 小（纯前端 + 1 个设置键）。**收益** 中高——语音通话是我们少数"用户会连续用几分钟"的功能，稳定性 > 花活。

---

### 🥉 C. 设备 RPC 总线（可选扩展，不是刚需）

Yosuga 的模型是：**服务端 `device_command{device_id, rpc_call}` → 客户端注册表路由 → TCP/WS/串口任一 → 设备回包回灌**（`DeviceDataHandle.cpp:60-141`）。
它解决的问题很朴素：**别为每块板子写一套适配**，让"设备"在系统里是一个 `device_id`。

我们的现状：`docs/SKILL-跨设备接入云端AstrBot.md` 已经解决"一个灵魂多个身体"，但那些"身体"都是**聊天端**（微信/桌宠/未来 App），
**没有面向硬件的反向通道**——桌宠只能说话和显示，不能推一块屏、点一个继电器、读一个传感器。

**判断**：对 DSH 定位（工作状态的脸）这是**可选扩展，不是缺口**。若真要做，最小实现不需要抄 COBS：

1. 后端 `POST /api/device/{device_id}/rpc`（body: `{rpc, args}`）+ 内存注册表（device 上线 = 一个 WS `/api/device/{id}/ws` 连接）；
2. 桌宠/管理窗提供"设备"页：在线状态 + 最近一条 RPC 结果；
3. 串口留给"只认串口的板子"（那时才需要 COBS 分帧 + 心跳，参考 `serialportmanager.cpp`）。

**成本** 中~大（后端 + 一个前端页 + 协议）。**收益** 场景型：用户手上有 ESP32/AT32，这条通道能把"桌宠"变成"硬件控制台"。
**建议**：等 §6-A/B 落地、且真的有"桌宠联动板子"的具体需求时再开，别为对标而做。

---

### 🍬 D. 逐字掉落退场（纯 CSS，风味项）

Yosuga 的 `TextRenderer` 有一手很讨喜的效果：文字流式揭示完 → 停留 `holdDuration` → **逐字符受重力下坠、
落地反弹、水平随机扰动、加速度衰减到阈值后整体透明**（`TextRenderer.cpp:107-150`、`:195-210`）。

**建议只取"退场"这一段，且不引 JS 物理**：
横条/气泡内容消失时，把文本按字符 `<span>` 包裹，`animation-delay: i*12ms`，
`transform: translateY(18px) rotate(±3deg); opacity: →0`，200~320ms 结束。

**两条硬约束**：
- **流式期间绝不掉字**（会把正在读的正文拆散）；
- 横条有"单行滚动"（超出宽度旧字左滑），逐字退场只在**关闭/替换**时触发，不与滚动动画同帧叠加。

**成本** 极小（CSS + 一个函数，注意 `will-change` 与字符数上限，超长文本截断到前 N 字符再动画）。
**收益** 低（风味），**优先级排在 A/B 之后**。

---

### 🔧 E. 开发用 FPS 角标（别做成用户开关）

Yosuga 把帧率做成用户可选档位（`GLCore.cpp:24-31`、`RenderPage.cpp:22-35`），并有 `FpsOverlay` 常驻角标（`YOSUGA_DEBUG` 宏）。
**我们不该抄"用户帧率档位"**：我们的空闲降帧（`markPetActivity` / `talkativenessProfile`）是自动策略，
把它变成用户责任等于把省电问题甩给用户，还会和"菜单打开时不许降帧"（`桌宠交互层…方案.md §3.3-④`）打架。

**只抄这一半**：`?diag=1` 或 `Ctrl+Shift+F` 打开一个 90×24 的角标，显示 `fps / 帧耗时 P50·P95 / 待播音频秒`。
数据现成：`visualPerformanceSnapshot()`（`live2d-pet.js:957-987`）、`rendererDiagnostics()`（`:967-987`）、
`streamBufferSeconds`（`:7070`）。**成本** 极小，**收益** 是排查低端机卡顿时不用开 DevTools。

---

### ❌ 明确不借鉴

| 项 | 为什么不做 |
|---|---|
| **窗口尺寸=模型尺寸**（`GLCore.cpp:62`、`:383-393`） | 合成面小、省 GPU 是真的，但代价是**视线跟随只在窗口内有效**、跨屏拖动失效。我们的全桌面透明画布 + 16Hz 光标轮询换的就是"整桌面跟随"，别为功耗降级体感 |
| **PTT 全局热键三平台实现** | 我们没有"按住说话"场景（语音通话走设置页按钮；D1 无 TTS 依赖）。真要做时再抄 `AppCore.cpp:181-373`，记住它 Linux 上那 50ms 去抖（`:298-302`）是防按键连发误判的必需品 |
| **计算机控制（AutoAgent）** | ① 它自己都只在 Linux 生效（`AutoAgentHandle.cpp:49/85`），Windows 等于没有；② DSH 本身就能跑命令/截图，桌宠代劳是绕远路且危险 |
| **Qt/ElaWidgetTools 设置壳、Mica、明暗主题** | 形态不同（原生窗口 vs Web 注入层），我们已有等价五 tab |
| **模型异步加载（共享 GL 上下文 + 离屏 surface）** | 我们已经等价：`await Live2DModel.from()` 成功后才销毁旧模型（`live2d-pet.js:770-787`） |
| **天气/歌词/报时/每日一签** | 陪伴型功能，偏离"DSH 工作状态的脸"（与上一份对标同一结论） |

---

## 7. 反向教训：Yosuga 自己踩的坑，别再踩

| 坑 | 证据 | 对我们的提醒 |
|---|---|---|
| **"连续对话"是空实现** | `menu.cpp:50-53` 菜单项挂着，槽函数只有 `qDebug` + `TODO: 待开发` | 别把"计划中"写进功能清单；我们的 `后续开发方向.md` 用 ✅/⛔ 标注状态的做法是对的 |
| **C++ 成员未初始化导致"窗口瞬移"** | `GLCore.h:63-86` 作者留了一段长注释：`isLeftPressed` 未初始化 → 随机值 → 鼠标一进窗口就往右下角跑 | 我们 `USE_STRICT`/`let` 天然免疫，但同类问题在 JS 里是"`undefined` 参与运算得 NaN 坐标"，同理要用默认值兜底 |
| **`Qt::Tool` 窗口关闭不触发 `lastWindowClosed`** | `GLCore.cpp:180-190` 必须手动 `QApplication::quit()` | 我们 `main.js` 的 `window-all-closed` 是同级问题，已有显式处理 |
| **服务端请求截图、客户端截失败只打日志** | `ScreenShotReqDataHandle.cpp:57-60` `// TODO: 考虑失败时候构造一个错误DTO` | 任何"请求-应答"通道，**失败也要回一个带错误码的应答**，否则上游永远等。我们的审批/提问回传若复活，必须带 timeout + 失败应答 |
| **口径漂移**：README 说"通用高性能、可控制电脑"，实际 Windows 无 AutoAgent、无连续对话、口型只支持文件播放 | README vs `AutoAgentHandle.cpp:49`、`AudioPage.cpp:112` | 我们的发布 README/市场页只写实测能力，这条已有 `SKILL-发布与版本迭代.md` 流程约束 |

---

## 8. 建议的落地顺序（如果只做一件事）

1. **A（像素级命中）** — 唯一的"体验真差距"，且技术路径已被剪影采样验证，风险可控。
2. **B（VAD 平滑+校准）** — 公式现成，纯前端，稳定性收益明确。
3. **E（FPS 角标）** — 半小时级，给 A 之后的性能观察用。
4. **D（逐字掉落）** — 风味，随时可做可砍。
5. **C（设备 RPC）** — 等真实需求，不要为对标开工程。

> 三项都要走完整门禁（`AGENTS.md §6`）：前端 `npm run guard` + `node tests\e2e_stream_pet.cjs` +
> `node tests\e2e_pet_interaction.cjs`；改 `dist/live2d-pet/*` 记得升 `?v=`；改设置键记得**三处登记**。
