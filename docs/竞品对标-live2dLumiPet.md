# 竞品对标：live2dLumiPet（Electron + pixi-live2d-display + MediaPipe 面部捕捉）

> 生成日：2026-11-15 ｜ 调研方式：**源码级**（仓库 59 个 blob 全量落盘本地，逐文件精读；不是只看 README）
> 对标对象：`AleySoler/live2dLumiPet`（Release **v1.0.0**，MIT，TypeScript + Electron，9★，仓库创建/最后 push 均 2026-11-06，size 3731KB）
> 技术栈：Electron 45.2.2 + pixi.js 6.5.10 + **pixi-live2d-display 0.4.0** + @mediapipe/tasks-vision 0.10.35 + React 19.3.1
> 姊妹文档：`竞品对标-Yosuga-Qt-Live2D桌宠.md`（第一条竞品线，Qt6+C++ 原生）、`桌宠可优化点盘点-2026-11-14.md`（O1–O15 总表）
> 本文只写"能落到我们仓库哪一行"的东西。

---

## 0. 一句话结论

**它和我们用的是同一套渲染栈**（pixi-live2d-display + Electron 透明窗口），所以它踩的坑、它的内部 API 技巧，对我们**几乎可以原样复用**——这是它比 Yosuga 更有价值的地方：Yosuga 是原生 C++，只能抄思路；LumiPet 是同一个库，可以抄代码。

它给我们的四件真东西：

1. **逐像素命中的"正确形态"**：同帧 `gl.readPixels(1×1)` + 失败 fail-open（返回 255）+ 拖动期 `probe = null` 冻结判定。这解释了我们 11-14 那次为什么必败，也给出了**成本低 100 倍**的正确解法（见 §7）。**按用户裁决不做**，但这份形态必须留在文档里。
2. **主进程级端到端自检**：真拉 Electron 窗口 + `capturePage` 截图 + 断言"配置改动→穿透状态翻转"链路 + 退出码。这是我们当前**最大的测试缺口**——11-14 我把 `main.js` 改坏、e2e 55 条全绿也没发现，就是因为主进程逻辑一条自动化断言都没有。
3. **模型层补丁/调参三件套**：`setClippingMaskBufferSize(1024)`（裁剪蒙版分辨率）、包 `internalModel.draw` 改 `drawables.opacities`（隐藏占位网格/调边缘光强度）、包 `physics.evaluate` 钳 `dt ≤ 1/30`。**同一个库、同一批 API，可直接照抄**；我们目前这三项**一项都没有**（已 grep 核实，见 §5.0）。
4. **面部捕捉 → 参数映射表 → 多表情混音器**这条链路，是"活人感"的上限路线，也是我们**唯一的能力空白**；但它等于引入摄像头权限 + 一核 CPU，必须用户拍板。

反过来，我们有三处它没有、也不该为了"对齐"而丢掉的东西：**全桌面透明大画布 + 矩形命中**（用户明确裁决"更容易按到"）、**抓取状态机/剪影/手臂物理**、**12 态总线 + 流式横条**。

---

## 1. 调研方法与证据面

| 项 | 做法 |
|---|---|
| 取源 | GitHub API 拉 `git/trees`（59 个 blob）→ `raw.githubusercontent.com` 逐文件下载到 `%TEMP%\lumipet\src\`（文件名把 `/` 换成 `__`） |
| 精读 | `README.md`、`src/main/{windows,ipc,shortcuts,smoke,store,importer}.ts`、`src/renderer/pet/{Stage,FaceTracker,params,main}.ts`、`src/shared/config.ts`、`package.json`、`tests/core.test.mjs` |
| 速扫 | `zip.ts`/`tray.ts`/`protocol.ts`/`index.ts`/`preload/index.ts`/`control/App.tsx`（按函数名与校验点扫，不逐行） |
| 引用 | 本文所有 `文件:行` 为 LumiPet `main` 分支实测行号；我方行号为本地仓库**当前工作区**（回退后）实测行号 |
| 未覆盖 | 它的 `scripts/*.mjs` 打包脚本、i18n 文案、发行包二进制 |

---

## 2. 架构差异（决定了哪些能抄、哪些只能抄原则）

```
live2dLumiPet                                    我们（Mao-dsh-pet / dsh-live2d-mao）
─────────────────────────────────────────        ─────────────────────────────────────────────
[窗口 == 模型包围盒]                              [窗口 == 整个虚拟桌面]
  透明无边框，随模型尺寸 resize                     全桌面透明大画布，窗口固定不动
        │                                                │
        ├─ 主进程 30Hz 轮询全局光标                       ├─ 主进程 60ms(≈16Hz) 轮询全局光标
        ├─ 逐像素命中：渲染层 1×1 readPixels              ├─ 矩形命中：model.getBounds() + 横条矩形
        │   → setIgnoreMouse(alpha<12)                   │   + rendererInteractive + uiOpen
        ├─ 拖动 = 主进程 60Hz 拖**窗口**                  ├─ 拖动 = 渲染层 DOM 拖**模型坐标**（pointer capture）
        └─ 光标即模型，拖到哪窗口就在哪                     └─ 模型在画布内移动，窗口一直是全屏
        │                                                │
[无后端]                                           [FastAPI 12 态总线]
  配置本地 config.json                               DSH 适配器推 phase/流式/审批
  模型从 zip 导入（无模型模式可启动）                   Mao 模型随仓库，不带导入器；插件市场清单化
        │                                                │
[MediaPipe 摄像头面部捕捉]                          [（无）鼠标视线 + 状态驱动表情]
```

**一句话差别**：它是**"一个模型 + 一个刚好包住模型的窗口"**，所以"命中"= 像素、拖动 = 挪窗口；
我们是**"一张铺满桌面的画布 + 画布里的一个模型"**，所以"命中"= 矩形、拖动 = 挪模型。

→ 因此：**像素命中、主进程拖窗口、窗口自适应模型尺寸**这三件**不能照抄**；
而**蒙版分辨率、drawable 补丁、物理 dt 钳制、表情混音、smoke 自检、参数映射表**这些**与窗口形态无关**，可以照抄。

---

## 3. 能力矩阵

> ✅ 有 ｜ ⚠️ 有但有限制 ｜ ❌ 无 ｜ 🟢 我们更强/等价 ｜ 🔴 我们落后 ｜ ⚪ 不该跟

| 能力域 | LumiPet | 我们（现状） | 判定 |
|---|---|---|---|
| **渲染栈** | pixi.js 6.5.10 + pixi-live2d-display 0.4.0（`package.json:23-25`） | PIXI + `PIXI.live2d.Live2DModel`（`live2d-pet.js:608,804`） | 同栈，可互相抄代码 |
| **窗口形态** | 窗口=模型包围盒，随缩放 resize（`Stage.ts:100-124`） | 覆盖虚拟桌面的透明画布（`main.js:869-892`） | ⚪ 各有取舍（用户已裁决矩形命中） |
| **命中判定** | 逐像素 `gl.readPixels(1×1)` 同帧读（`Stage.ts:240-254`、`main.ts:832-850`） | **矩形** `model.getBounds()` + 横条矩形 + `rendererInteractive` + `uiOpen`（`main.js:759-783`） | ⚪ 用户已否决像素（§6） |
| **穿透权威** | 单一权威：主进程只在"关闭鼠标控制"时强制穿透，开启时不动作（`windows.ts:187-197`）；IPC 侧只允许渲染层"继续放开"，反向被拦（`ipc.ts:145-149`） | 双写同一比特：渲染层 `updateMousePassThrough` + 主进程矩形兜底（`live2d-pet.js:5565-5586`，代码注释自己承认"不优雅但按得到、拖得动"） | 🔴 我们结构性更乱，但**此刻不动**（见 §6） |
| **穿透态下的光标来源** | 主进程 30Hz 轮询（`windows.ts:372-382`，**注释明说** `forward:true` 在部分 Windows 不转发 mousemove） | 主进程 60ms 轮询（`main.js:1172-1180`） | 🟢 等价（我们频率更低但够用） |
| **翻转去重** | `if (this.ignoringMouse === ignore) return`（`windows.ts:238-243`） | 同样去重（`main.js:750-757`） | 🟢 等价 |
| **拖动** | 主进程 60Hz 读全局光标按增量 `setBounds` 移窗口；渲染层只发 start/end；`blur` 兜底（`windows.ts:250-315`、`main.ts:749-773`） | 渲染层 DOM 拖 `model.x/y` + `setPointerCapture` + 抓取状态机/惯性/弹簧/手臂物理（`live2d-pet.js:5605-5718`） | 🟢 我们手感更强（⚪ 它的架构不适用） |
| **拖动期防穿透翻转** | `dragging` 时 `probe=null` 直接跳过判定；`beginDrag` 强制 `setIgnoreMouse(false)`（`main.ts:832-837`、`windows.ts:260-266`） | 隐性保障：`pointerDown` 存在即 `setInteractive(true)`（`live2d-pet.js:5584`） | 🟢 效果等价，机制更脆（见 §6） |
| **尺寸漂移防护** | `setBounds` 每帧显式写回宽高（`windows.ts:290-293`，注释："否则越拖越大"）；`fitBase` 只在首帧定基准、变化>10% 才重取（`Stage.ts:91-113`） | 同类坑用"删 clamp + 位置锁定 `lockLocalPosition`"处理（`live2d-pet.js:5685-5693`） | 🟢 等价 |
| **内建物理 dt 钳制** | 包 `physics.evaluate` → `Math.min(dt, 1/30)`（`main.ts:439-452`） | **无**（无 `internalModel.physics` 相关代码） | 🔴 **缺**（见 §5-P0） |
| **裁剪蒙版分辨率** | `setClippingMaskBufferSize(1024)`，仅在加载后首帧前调一次（`main.ts:454-488`） | **无**（0 处命中） | 🔴 **缺**，需先探测 Mao 是否有 clipping |
| **drawable 级补丁** | 包 `im.draw` 改 `drawables.opacities`：隐藏占位网格 + 光效强度可调（`main.ts:182-198,490-527`） | **无** | 🔴 **缺**（通用能力） |
| **多表情叠加** | `ExpressionMixer`（覆盖式加权合成 + 三条铁律）（`params.ts:260-496`） | 状态驱动，无叠加混音 | 🔴 缺（P2） |
| **动作期参数锁** | `motionLock`：动作驱动的参数这一帧追踪不写（`main.ts:199-213`、`params.ts:186-191`） | **无 `motionLock` 等价物**（`motionLock/paramLock/paramOwner` 全仓 0 命中）；参数基线靠 `saveParameters/loadParameters` 自己维护 | ⚠️ 思路可借（P2-2 的前置） |
| **摄像头面部捕捉** | MediaPipe 478 点 + 52 blendshape + 4×4 矩阵，24fps 限流，GPU→CPU 回退（`FaceTracker.ts`） | ❌ | 🔴 **能力空白**（P2，需拍板） |
| **参数映射表** | VTS 风格 `paramMap`：in/out 区间 + clamp + smoothing（`params.ts:223-230`、`config.ts:55`） | `petCfg()` 若干标量调参 | ⚠️ 它更系统（P2） |
| **帧率无关平滑** | `smoothingToAlpha(smoothing, dt)`（`config.ts:116-126`） | 已用时间语义（`VEL_WIN_MS=90`、τ=40/90ms） | 🟢 等价 |
| **帧率** | `petFpsCap:60`（`config.ts:76`）+ 手写 rAF（`Stage.ts:133-169`） | **不降帧**（vsync，`petPowerSave` opt-in） | 🟢 我们更强（用户裁决） |
| **模型自带热键** | `.vtube.json` → 27 条 `globalShortcut`，全量重建 + 冲突/失败状态回传 UI（`shortcuts.ts:21-68`） | `globalShortcut` **只 import 未 register**（0 处 register） | 🔴 缺（P2） |
| **模型导入** | zip 导入 + 逐条 warnings + 路径穿越防护 `isUnder()`（`importer.ts:33-37,203-520`） | ❌（模型随仓库） | ⚪ 定位上不必 |
| **配置存储** | `config.json`，version 1→4 迁移（`store.ts:200-237`），深合并数组整体替换（`config.ts:87-106`） | 后端 settings + localStorage + `petCfg()` | 🟢 我们形态不同但更集中 |
| **主进程自动化测试** | `--smoke` 真 Electron：截图 + IPC 链路断言 + 渲染层自报 + 退出码（`smoke.ts:159-211`） | 无（只有渲染端 `e2e_stream_pet` 18 条 / `e2e_pet_interaction` 55 条） | 🔴 **最大缺口** |
| **纯函数单测** | `node --test tests/core.test.mjs`（热键/配置/平滑 6 组断言） | 插件有 `test:fast`；前端无 | ⚠️ |
| **调试开关** | `--opaque`（不透明品红验层级）、`?logcursor`/`?smoke`/`?raw`/`?freeze`/`?dump`/`?glowmap`（`main.ts:220-247`） | `?v=` 版本参数 + `pet_grab_shadow` 等配置开关 | ⚠️ 它有"冻结姿态截图对比"，很实用 |
| **诊断浮层** | HUD（FPS/追踪状态/角度/眼嘴/表情/动作）+ 250ms `reportState`（`main.ts:907-963`） | 无屏上 HUD（O11 已提但未做） | 🔴 缺（P1） |
| **崩溃/加载失败兜底** | `render-process-gone`、`did-fail-load`、`ready-to-show` 不触发时 `did-finish-load`+400ms 兜底 show（`windows.ts:150-166`） | 已有 `did-fail-load` / `render-process-gone` / `showInactive`（`main.js:1197,1206,947`） | 🟢 等价 |
| **眨眼** | 无真人脸时兜底眨眼（`params.ts:232-257`），有真人脸则由摄像头接管 | 未核实（本次未扫我们的眨眼链路） | — |
| **多语言** | zh/en（`config.ts:58`） | 未见 i18n 层（中文单语） | ⚪ |

---

## 4. 源码细节（只留能转化成动作的部分）

### 4.1 逐像素命中的正确形态（我们 11-14 失败的镜像解法）

`Stage.ts:240-254`：

```ts
readAlphaAt(clientX: number, clientY: number): number {
  const gl = this.app.renderer.gl; if (!gl) return 255;
  const res = this.app.renderer.resolution;
  const x = Math.floor(clientX * res);
  const y = Math.floor((window.innerHeight - clientY) * res);
  if (越界) return 0;
  const buf = new Uint8Array(4);
  try { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf); }
  catch { return 255; }        // ← fail-open：读失败当作"可交互"
  return buf[3];               // ← alpha
}
```

判定侧 `main.ts:832-850`：

```ts
function drainProbe() {
  if (dragging) { probe = null; return; }   // ← 拖动期锁定可交互，绝不翻转
  if (!probe) return;
  const p = probe; probe = null;
  const shouldIgnore = stage.readAlphaAt(p.x, p.y) < 12;
  if (shouldIgnore !== ignoringMouse) { ignoringMouse = shouldIgnore; api.setIgnoreMouse(shouldIgnore); }
}
```

配套三条**缺一不可**的前提：

1. `preserveDrawingBuffer: true`（`Stage.ts:48`）——否则 composite 后 buffer 被清空，`readPixels` 恒返回 0（我们 11-14 在剪影 readback 上也踩过同一条，代码里有注释）。
2. **同帧**：`Stage` 自己接管 rAF（`autoStart:false`，`Stage.ts:36-49,133-169`），`stage.onAfterRender(drainProbe)`（`main.ts:235`）——保证"渲染完 → 立刻读"。
3. **光标源不能靠 DOM**：`setIgnoreMouseEvents(true,{forward:true})` 在部分 Windows 不转发 mousemove，穿透态下永远等不到第一次探测。`windows.ts:372-382` 的注释原话：

> "为什么不用 DOM 的 mousemove：`setIgnoreMouseEvents(true, { forward: true })` 在部分 Windows 环境下并不会把 mousemove 转发给页面，一旦窗口处于穿透态就再也收不到鼠标事件 —— 于是'逐像素命中'永远等不到第一次探测，窗口会一直穿透。这里由主进程按 30Hz 轮询全局光标，换算成窗口内的 CSS 坐标推给渲染层。"

→ 这三点我们**已经具备两点半**（`preserveDrawingBuffer` 条件开启、主进程 60ms 光标流 `sendMouseMoveToRenderer`），所以当年失败**不是环境问题，是设计问题**：我用的是"4.5Hz 离线位图 + 位图绑定旧帧几何 + 不确定编码成 false"。见 §7 与 `桌宠交互层-2D动作与径向菜单-优化方案.md §17`。

### 4.2 单一权威（穿透状态只允许一个人写）

- `windows.ts:187-197`：关闭鼠标控制 → 主进程强制穿透；**开启时不动作**，理由原文："否则每次配置变动都会把当前的可交互状态打断（表现为'刚点得住又点不住了'）"。
- `ipc.ts:145-149`：`pet:ignore-mouse` 只允许渲染层"继续放开"，`if (!ignore && !mouseControl) return` —— **反向恢复被硬拦**。
- 我们的现状是**两处写同一个比特**（`live2d-pet.js:5565-5586` 自己写了注释承认）。要改成单一权威属于结构改造，**不建议在"刚被改坏过"的状态下动**（见 §5-P2）。

### 4.3 面部捕捉链路（`FaceTracker.ts` + `params.ts`）

- **模型**：`FaceLandmarker`，`numFaces:1`，三个置信度阈值全 0.35，`outputFaceBlendshapes + outputFacialTransformationMatrixes`。
- **GPU 回退**：`try GPU catch → 重建 CPU`，并把实际 delegate 记下来给 HUD（`FaceTracker.ts:73-81`）。
- **必须走 canvas**：`FaceTracker.ts:122-139` 先把 video 画进 640×480 的 2D canvas 再推理。注释点明：直接把隐藏/1px 的 `<video>` 交给 MediaPipe，"能看见人却检测不到脸"。→ **对我们若接入也是必踩坑**。
- **限流与时间戳**：`maxFps=24`（`FaceTracker.ts:119`），`detectForVideo` 的 timestamp 单调自增（`FaceTracker.ts:141`）。
- **姿态角**：从 4×4 列主序矩阵解算 `yaw=atan2(m02,m22)`、`pitch=asin(-m12)`、`roll=atan2(m10,m11)`，且 pitch/roll **取反**——注释："实测与 Live2D 的 `ParamAngleY` 符号相反"（`FaceTracker.ts:177-195`）。
- **表情**：`eyeL = 1 - eyeBlinkLeft`、`mouthOpen = jawOpen`、`brow = 0.45 + browInnerUp*0.5 - browDown*0.25`（`FaceTracker.ts:198-220`）。
- **视线**：虹膜中心（468-472 / 473-477）相对眼眶中心（33/133、362/263）归一化 ×3.2（`FaceTracker.ts:223-237`）。
- **映射层的两个专业细节**（`params.ts:107-156`）：
  - 睁眼度做 `0.12~0.72` 归一段 + `gainBlink` 放大。注释："MediaPipe 静止时 eyeBlink 有 0.1~0.2 底噪，直接线性用会导致'睁着眼也像没睁开、闭眼闭不死'"。
  - VTS `EyeOpen` 输入区间 `(0,0.8)→(0,1.5)`，基准 `0.5333` = 正常睁眼（不是 1.0）。
- **丢失追踪的回落**：头部/眼球回中，眼睛走兜底眨眼（`params.ts:194-205`）。

### 4.4 多表情混音器的三条铁律（`params.ts:281-296`，注释自称"都是踩过坑换来的"）

1. **基线用模型默认值，不是 0**。该模型 `Clothes1`/`Clothes5` 默认值都是 1，写 0 会让尾巴消失、裙子错档。实现：`defaultOf(pid)` 走 `getParameterIndex + getParameterDefaultValue`（`params.ts:338-353`）。
2. **没有表情占用某参数时一个字都不写**。否则覆盖 motion 层，表现"竖手指动作手臂没变化"。
3. **同一参数被多表情占用按激活顺序后者覆盖前者（带权重插值）**。体型三档 0.4/1/0 相加永远切不回去；覆盖式才能"后按生效、淡出回前一个"。实现：`values` 从默认值起逐层 `cur*(1-w)+p.Value*w`（`params.ts:480-495`），退出时 `owned` 差集恢复默认（`params.ts:471-477`）。

配套：`fadeIn/fadeOut` 按 dt 推进（`params.ts:456-461`）、`ensure()` 用 inflight Promise 做并发去重（`params.ts:355-388`）、`seq` 激活序号（`params.ts:306,439`）。

### 4.5 模型级补丁三件套（与我们同一个库，可直接照抄）

**(a) 裁剪蒙版分辨率**（`main.ts:454-488`）：
Cubism 默认把整张蒙版渲到 256×256；该模型画布 3749×7697，一个蒙版像素摊到屏幕约 2px → 被裁的光效层边缘出阶梯块。`renderer.setClippingMaskBufferSize(1024)`（范围 256~4096）。
两个 gotcha 写得很清楚：
- 会 release 并重建裁剪管理器，**只能在模型加载后、首帧渲染前调一次**，运行中再调会把渲染器搞崩 → 改值等于"重新加载模型"；
- 判断依据必须用 `getClippingMaskBufferSize()` 现值，**不能用自建缓存**（否则重载后渲染器回到 256 而缓存停在 1024 → early-return → 蒙版永远 256）。这是他们真的踩过并写在注释里的回归。

**(b) drawable 不透明度补丁**（`main.ts:182-198,490-527`）：
包一层 `im.draw`，在 draw 前改 `drawables.opacities`：`0` 隐藏占位网格（`NOSE_PLACEHOLDER_IDS = ['ArtMesh682','ArtMesh246']`），`ops[i] * k` 调边缘光强度（`k` 默认 0.35——"满强度会溢出一圈蓝光"）。按 `parentPartIndices` 找"某 part 下所有 drawable"（`ArtMesh669_Skinning` = 边缘反光）。
去重 key 防重复扫描 715 个 drawable（`main.ts:492-495`）。

**(c) 内建物理 dt 钳制**（`main.ts:439-452`）：
```ts
const orig = physicsRef.evaluate.bind(physicsRef);
physicsRef.evaluate = (m, dt) => orig(m, Math.min(dt, 1/30));
im.physics = cfg.misc.physics === false ? undefined : physicsRef;   // 可整体摘除
```
→ 帧率越高物理越细是好事，但**掉帧/切后台/系统卡顿时 dt 会到几百 ms，物理积分会炸**（抖形/穿模）。夹到 1/30 是安全网。

### 4.6 自检与诊断（最能直接补我们短板的样板）

`smoke.ts:159-211` 的骨架：
1. 真 Electron 起 pet 窗口（带 `?smoke=1`）；
2. 并行验证"配置改动 → 窗口行为"链路：`config.update({pet:{mouseControl:false}})` → 断言 `windows.isIgnoringMouse() === true`；
3. 等渲染层 `ipcMain.once('smoke:report')` 自报（180s 超时兜底）；
4. `webContents.capturePage()` 存 `smoke-out/pet.png`；
5. `SMOKE_RESULT` JSON 打到 stdout + 写 `result.json`；`app.exit(ok ? 0 : 1)`。

→ **可测的东西都是"主进程自己知道的状态"**（`isIgnoringMouse()`、`pet.getBounds()`、配置是否落地），不需要真鼠标。

其他诊断手段：`?freeze`（停 idle 动作 + 关眨眼/视线，两次截图姿态完全一致才能做像素对比，`main.ts:219-228`）、`?dump`/`?glowmap`/`?shadowdiag`（把内部结构 dump 成图）、`--opaque`（用不透明品红背景验证窗口层级）、`?logcursor`（每次探测打 alpha 与 ignore）、`forwardConsole`（渲染进程 console 转主进程 stdout）。

### 4.7 配置与热键

- `config.ts:17-79` schema v4：`pet{scale,x,y,alwaysOnTop,mouseControl,rightClickMenu,opacity,showOnAllWorkspaces,hideTaskbarIcon}`、`tracking{enabled,deviceId,mirror,deadzone,gainX/Y/Z,gainEye,gainMouth,smooth,neutralX/Y/Z,invertX/Y/Z,gainBlink,cursorRange,lostTimeoutMs,driveBody}`、`misc{launchAtLogin,language,modelEnabled,idleMotion,lostIdleMotion,breath,autoBlink,cursorLook,hideNosePlaceholder,renderScale,fadeScale,physics,edgeGlow,hideEdgeGlow,maskResolution,petFpsCap,showDebugOverlay}`。
- 注：其中 **`maskResolution` / `edgeGlow` / `hideNosePlaceholder` / `physics` / `petFpsCap`** 是"模型级调参"，默认值都带解释性注释（"满强度会溢出一圈蓝光"、"只读一次"）——**把模型瑕疵做成可配置数据，而不是硬编码在渲染逻辑里**，这个思路值得学。
- 热键 `shortcuts.ts:21-68`：`unregisterAll()` → 逐条校验（停用/未绑定/组合键不完整/重复/被占用）→ `globalShortcut.register` → **把每条的失败原因回传 UI**（不是静默失败）。
- `importer.ts:33-37` `isUnder(root,target)` 路径穿越防护，`deleteModel` 删目录前也校验（`importer.ts:679-683`）。

---

## 5. 借鉴清单（P0 零风险 / P1 需实机 A/B / P2 需拍板）

### 5.0 先摆我们自己的现状（已 grep 核实）

| 项 | 我们仓库里的证据 | 结论 |
|---|---|---|
| `setClippingMaskBufferSize` | 0 处命中 | 缺 |
| `physics.evaluate` / `internalModel.physics` | 0 处命中 | 缺 |
| `drawables` / `opacities` 补丁 | 0 处命中 | 缺 |
| `globalShortcut.register` | 0 处（只有 import，`main.js:9-20`） | 缺 |
| `preserveDrawingBuffer` | 有，条件开启（`live2d-pet.js:608-625`，仅 `pet_grab_shadow != off`） | 有 |
| 主进程自动化测试 | 无（`tests/` 只有两个渲染端 e2e） | 缺 |

---

### P0-1 内建物理 dt 钳制（最便宜的一条，建议先做）

- **抄什么**：包 `model.internalModel.physics.evaluate`，把 dt 夹到 `1/30`；同时留一个 `petCfg('pet_sdk_physics')` 开关可整体摘除 `im.physics`（照它的 `misc.physics`）。
- **改哪**：`澪Agent应用\dist\live2d-pet\live2d-pet.js`，在 `loadModel()` 里拿到 `nextModel` 之后（约 `:804` 一带）挂一次；必须**幂等**（同一 model 重载会换新对象，但同一对象被挂两次会叠加钳制——用 `model.__mioPhysicsClamped` 标记）。
- **为什么值**：我们的 `model.update(dt)` 是**库的 autoUpdate 直接吃 PIXI ticker 的 `deltaMS`，没有任何上限**（已核实：渲染端唯一的 `frameTime` 只用于帧率统计 `updateModelPerformance`，`live2d-pet.js:1160-1194`，不参与 dt）。所以掉帧 / 切后台 / 系统卡顿那一刻，一次 update 的 dt 可以是几百 ms —— 对我们自己的物理我们已经钳过（`dt ∈ [0.002,0.05]`），但**库内建物理没有**。物理单独夹 33ms、其他层用真 dt，才是精确做法。
- **风险**：极低。唯一注意点：`internalModel.physics` 可能为 `undefined`（模型无物理），要判空。
- **验收**：`e2e_pet_interaction.cjs` 55/55、`e2e_stream_pet.cjs` 18/18、`npm run guard` exit 0；再手工用 DevTools CPU throttle 6× 制造掉帧，确认模型不再抖形/穿模。**不碰命中链路、不降帧**。

### P0-2 `?freeze=1` 冻结姿态（做视觉回归的前提）

- **抄什么**：URL 带 `freeze` 时，模型加载后 `motionManager.stopAllMotions()` + 删 `idle` 动作组 + 关 `live2d_follow_cursor` + 关自动眨眼（`main.ts:219-228` 的等价物）。
- **改哪**：`live2d-pet.js` 的模型加载完成段。
- **为什么值**：没有它，任何"蒙版分辨率/补丁/物理"改动的前后截图都不可比（呼吸+眨眼+视线每帧都在变）。11-14 我做对照实验靠的是重复跑 e2e，而不是像素对比。
- **风险**：零（只读 URL 参数）。
- **验收**：同一 URL 两次截图，`magick compare` / 肉眼为 0 差异。

### P0-3 把主进程的穿透判定抽成纯函数 + 单测（补最痛的护栏）

- **抄什么**：不是抄它的 smoke 全流程，而是抄"**主进程状态要可断言**"这个思路里最便宜的一半：把 `applyMainWindowMousePolicy()`（`main.js:759-783`）里那段内联布尔表达式抽成

  `decideIgnoreMouse({ pt, winBounds, modelBounds, stripBounds, rendererInteractive, uiOpen, chatWindowOpen, clickThroughLocked }) → boolean`

- **改哪**：`live2d-desktop\main.js`（抽函数 + 原地调用它，行为完全不变）。
- **为什么值**：11-14 我把 `main.js` 改坏、e2e 55 条全绿也没发现，**根因就是这段逻辑内联在 `setInterval` 里、不可单测**。
- **测试内容**（`node --test`，纯 node 不需 Electron）：模型内/外、横条内/外、`chatWindowOpen`、`clickThroughLocked`、`rendererInteractive=true` 且光标在窗口外、光标在窗口外且在 UI 打开 —— 8~10 组。
- **风险**：抽函数时**不得改任何判定条件**（这是"重构不改行为"的硬要求）；抽完必须 `git diff` 逐行核对只有"提取"没有"修改"。
- **验收**：单测全绿 + `e2e_pet_interaction` 55/55 + 实机点得动、拖得动。

### P1-1 裁剪蒙版分辨率（先探测，再决定）

- **先探测**：在 Electron 里 console 打 `model.internalModel.renderer.getClippingMaskBufferSize?.()` 与 `internalModel.width/height`。若画布尺寸远大于 256（比如 >1200）**且**模型确实用了 clipping（裙子/光效/口罩类），再设。
- **抄什么**：加载完成后、首帧渲染前 `setClippingMaskBufferSize(1024)`；判断依据用 getter 现值；**不做运行时热改**（改值 = 重载模型）。
- **改哪**：`live2d-pet.js` 加载完成段（与 P0-1 同一处）；值走 `petCfg('pet_mask_resolution')`。
- **风险**：中。它的注释明确"运行中再调会把渲染器搞崩"——我们的加载流程有模型热切换（`?v=` + reload），必须确保只在"新 model 首帧前"这一时机调。
- **验收**：`?freeze=1` 前后截图对比被裁层边缘；`e2e_pet_interaction` 55/55；连续热切换模型 3 次不崩。

### P1-2 drawable 补丁层（通用能力，先用于排查）

- **抄什么**：包 `internalModel.draw`，在 draw 前改 `drawables.opacities`；配一个"按 id 隐藏 / 按 part 乘透明度"的工具函数。
- **改哪**：`live2d-pet.js` 加载完成段。
- **为什么值**：Mao 模型如果存在"占位网格/多余光效/边缘反光"，这是唯一不动模型的修法。而且它给了我们一个**排查手段**：先把它做成开关（默认全关），用 `?glowmap` 式 dump 看哪些 drawable 在轮廓外。
- **风险**：低-中（只改 opacity，每帧一次数组写）。注意必须在 draw 之前写、且不要破坏 `coreModel` 自己的 opacity 动画（它每帧会被 core 重算，所以"每帧写"是必须的）。
- **验收**：默认关闭时 `?freeze=1` 前后截图 0 差异（证明不引入副作用）；开启时目标网格消失/变淡。

### P1-3 `?logcursor` 式命中诊断（为以后任何命中改动留证据）

- **抄什么**：每次探测打印 `(x,y) alpha/命中/ignore`。
- **改哪**：`live2d-pet.js` 的 `updateMousePassThrough`（`live2d-pet.js:5569-5586`）。
- **为什么值**：11-14 我在没有"命中决策日志"的情况下盲改了三轮。有了它，下次任何"按不到/拖不动"的反馈，5 分钟能定位是"矩形坐标错"还是"翻转错"。
- **风险**：零（URL 参数门控）。

### P2-1 摄像头面部捕捉（能力空白，需拍板）

- **它的完整链路**已写在 §4.3，若要做，**必须同时**做三件配套：
  1. `motionLock`：动作正在驱动的参数这一帧不由追踪写（`params.ts:186-191`）——否则我们现有的动作层会被逐帧覆盖。
  2. 与"鼠标视线"的互斥/优先级（它有 `cursorLook` 与 `driveBody` 开关，两者不能同时全开写同一批参数）。
  3. 摄像头权限只放行 `media`（`ipc.ts:195-201` 的做法）+ 明确的隐私开关 + 默认关。
- **成本**：24fps MediaPipe 推理约 0.5~1 核（GPU delegate 上更省）；首启要下载 model/wasm（它走 `vendor/mediapipe/*` 本地资源）。
- **判断依据**：我们定位是"DSH 工作状态的脸"，摄像头属新增能力边界；**只有用户明确要"活人感"才做**。

### P2-2 多表情/多状态叠加混音器（三条铁律直接可用）

- 适用场景：未来要"边说话边思考"、或"phase + 用户点选表情"叠加。
- 三条铁律（§4.4）必须原样保留，尤其**基线用 `getParameterDefaultValue` 而不是 0**（我们 Mao 模型的服装/尾巴类参数很可能也有非 0 默认值——不查就会"尾巴消失"）。

### P2-3 全局热键（一键表情/动作/静音/暂停）

- **抄什么**：`shortcuts.ts` 的"全量重建 + 逐条校验 + 失败原因回传 UI"。
- **为什么值**：桌面应用级便利；我们现在 `globalShortcut` 只 import 未用，等于白拿。
- **风险**：中低（`unregisterAll()` 会抢别人？不会，只释放自己的；但**用户已有热键冲突要给出可见提示**，不能静默）。

### P2-4 边界约束的教训（不是功能，是"别犯的错"）

它的 `clampPos` 注释值得抄进设计备忘：**每方向只保证露出 `min(200, 40% 尺寸)`，不要完全锁在屏内**——"桌宠窗口高 938、工作区 1019，纵向只剩 81px 活动范围，一拖就被推回（上一版就是这么坏的）"。
→ 我们当前已把 `clampModelToViewport` 删掉（0 位移约束），是对的；**若以后要加边界约束，别做"完全锁死"**。

---

## 6. 明确不吸收（含理由）

| 项 | 为什么不 |
|---|---|
| **逐像素命中（默认开启）** | 用户已裁决"像素级命中不好用，换回自动那种更容易按到桌宠"（§7 留了正确形态，仅技术备查）。 |
| **主进程拖窗口** | 我们是全桌面画布，"拖动"是挪 `model.x/y`；它的架构前提（窗口=模型）在我们这里不存在。它的三条 DOM 拖动罪状（离开窗口收不到事件/拖动中被切穿透/丢帧跳变）我们已用 `setPointerCapture` + `pointerDown` 参与命中判定化解。 |
| **窗口尺寸=模型尺寸 / 自适应 resize** | 用户已否决（Yosuga 那轮）。全桌面画布的收益是"模型能贴边、能跨屏"，代价是命中只能矩形。 |
| **单一权威穿透（彻底改造）** | 方向正确，但我们刚经历一次"改坏 → 回退"，此刻做结构改造风险收益比不划算。把它列为"下次要动命中链路时一起做". |
| **模型 zip 导入 / 无模型模式** | 我们是 DSH 专用桌宠，模型跟产品走；导入器（含 `isUnder` 防护）只在"要支持用户换模型"时才需要。 |
| **VTS `.vtube.json` 兼容层** | 它是"VTube Studio 生态的桌面驻留版"，我们是"DSH 的状态脸"，没有 VTS 用户群要对齐。 |
| **`petFpsCap:60`** | 用户明确"不降帧"。我们的 `petPowerSave` 是 opt-in，比它更保守也更符合裁决。 |
| **`tracking.driveBody` 参数驱动全身** | 与我们"12 态总线驱动"冲突，会打架。 |

---

## 7. 附：若以后重做像素命中，正确形态清单

> 按用户裁决**现在不做**。这里只留"如果哪天要做，必须同时满足的条件"，免得下次又踩同一个坑。

1. **同帧 1×1 `readPixels`**，不做离线位图、不做 4.5Hz 重建、不做膨胀格。读的是"这一帧这个坐标"的 alpha。
2. **fail-open**：`readPixels` 抛异常 / `gl` 为空 → 返回 **255（可交互）**；越界 → 返回 0。**绝不把"不确定"编码成 false**（这正是 11-14 的设计错误）。
3. **光标源 = 主进程轮询**（我们已有 `sendMouseMoveToRenderer` 60ms），不依赖 `forward:true` 的 DOM mousemove。
4. **拖动期 `probe = null`**：`pointerDown` 存在时直接跳过判定，并保持 `setInteractive(true)`。
5. **`preserveDrawingBuffer` 无条件 true**（或至少在命中开启时 true）。我们当前是条件开启（`pet_grab_shadow != off`），若做命中就必须把条件改成"命中开启 OR 剪影开启"。
6. **只在"矩形命中"之上做减法**：先矩形（保证按得到），像素只用于"矩形内进一步缩小可点区域"（比如让裙摆边缘的透明缝可穿透）。顺序反过来就是灾难。
7. **必须有 `?logcursor` 日志与一次"拖动全程不翻转"的 e2e 断言**（断言方式：模拟 60 帧指针移动，其间 `setIgnoreMouse` 调用次数为 0）。
8. 阈值：`alpha < 12` → ignore（它的经验值）。

---

## 8. 结论与建议顺序

**它的最大价值不是功能清单，而是三件"我们缺的工程设施"**：同帧像素读的判定纪律、主进程可断言的测试、模型级补丁/调参层。

建议落地顺序（全部**不碰命中链路、不降帧**）：

```
P0-1 物理 dt 钳制（1 处改动，10 分钟）
P0-2 ?freeze=1 冻结姿态（做一切视觉 A/B 的前提）
P0-3 穿透判定抽纯函数 + node --test 单测（补"改 main.js 无人守"的洞）
      ↓ 做完这三条，才具备"安全地改渲染/窗口"的地基
P1-1 蒙版分辨率（先探测 Mao 是否真的有 clipping 阶梯）
P1-2 drawable 补丁（先当排查工具，默认关）
P1-3 命中诊断日志
      ↓
P2（需拍板）：摄像头面部捕捉 / 多表情叠加 / 全局热键
```

**一句话**：它的"活人感"靠摄像头，我们的"活人感"靠高刷 + 动作物理；两条路线不必互相替代，但它的**工程护栏**我们必须补。
