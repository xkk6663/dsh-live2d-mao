/*
 * Mio Live2D renderer. The Electron process owns desktop behavior while
 * FastAPI remains the single owner of persona, memory, speech and vision.
 */
(function () {
  'use strict'

  const builtInModels = {
    hiyori: {
      id: 'hiyori',
      name: 'Hiyori Momose',
      url: './models/Hiyori/Hiyori.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'TapBody',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 9 }, { name: 'TapBody', count: 1 }],
        expressions: [], physics: true, pose: true,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'TapBody',
        motionSlots: {
          idle: 'Idle', touch: 'TapBody', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'TapBody', concerned: 'Idle', alert: 'TapBody', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    haru: {
      id: 'haru',
      name: 'Haru（ハル）',
      url: './models/Haru/Haru.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'TapBody',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 2 }, { name: 'TapBody', count: 4 }],
        expressions: [], physics: true, pose: true,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'TapBody',
        motionSlots: {
          idle: 'Idle', touch: 'TapBody', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'TapBody', concerned: 'Idle', alert: 'TapBody', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    mao: {
      id: 'mao',
      name: 'Mao（まお）',
      url: './models/Mao/Mao.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'TapBody',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 2 }, { name: 'TapBody', count: 6 }],
        expressions: [], physics: true, pose: true,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'TapBody',
        motionSlots: {
          idle: 'Idle', touch: 'TapBody', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'TapBody', concerned: 'Idle', alert: 'TapBody', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    mark: {
      id: 'mark',
      name: 'Mark（マークくん）',
      url: './models/Mark/Mark.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'Idle',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 6 }],
        expressions: [], physics: true, pose: false,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'Idle',
        motionSlots: {
          idle: 'Idle', touch: 'Idle', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'Idle', concerned: 'Idle', alert: 'Idle', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    rice: {
      id: 'rice',
      name: 'Rice（ライス）',
      url: './models/Rice/Rice.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'TapBody',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 1 }, { name: 'TapBody', count: 3 }],
        expressions: [], physics: true, pose: false,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'TapBody',
        motionSlots: {
          idle: 'Idle', touch: 'TapBody', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'TapBody', concerned: 'Idle', alert: 'TapBody', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    wanko: {
      id: 'wanko',
      name: 'Wanko（わんころもち）',
      url: './models/Wanko/Wanko.model3.json',
      idleGroup: 'Idle',
      tapGroup: 'TapBody',
      source: 'built_in',
      capabilities: {
        motions: [{ name: 'Idle', count: 3 }, { name: 'TapBody', count: 2 }],
        expressions: [], physics: true, pose: false,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'Idle', tapGroup: 'TapBody',
        motionSlots: {
          idle: 'Idle', touch: 'TapBody', think: 'Idle', speak: 'Idle', observe: 'Idle',
          cheerful: 'TapBody', concerned: 'Idle', alert: 'TapBody', attention: 'Idle', shy: 'Idle',
        },
        unassignedMotions: [],
      },
    },
    'whale-deepseek': {
      id: 'whale-deepseek',
      name: 'DeepSeek娘(鲸鱼娘)',
      url: './models/whale-deepseek/c_0120.model3.json',
      idleGroup: 'idle',
      tapGroup: 'aidale',
      source: 'built_in',
      capabilities: {
        motions: [
          { name: 'idle', count: 1 }, { name: 'aidale', count: 1 }, { name: 'selfie', count: 1 },
          { name: 'selfieQuick', count: 1 }, { name: 'ketchup', count: 1 }, { name: 'openLid', count: 1 },
          { name: 'bubble', count: 1 }, { name: 'splash', count: 1 },
        ],
        expressions: [
          { Name: 'love', File: 'expressions/love.exp3.json' },
          { Name: '兔兔贴纸', File: 'expressions/兔兔贴纸.exp3.json' },
          { Name: '单边马尾', File: 'expressions/单边马尾.exp3.json' },
          { Name: '双手比耶', File: 'expressions/双手比耶.exp3.json' },
          { Name: '吐舌', File: 'expressions/吐舌.exp3.json' },
          { Name: '吐魂', File: 'expressions/吐魂.exp3.json' },
          { Name: '呆呆眼', File: 'expressions/呆呆眼.exp3.json' },
          { Name: '哭', File: 'expressions/哭.exp3.json' },
          { Name: '喵喵手~喵~动画', File: 'expressions/喵喵手~喵~动画.exp3.json' },
          { Name: '圆眼镜', File: 'expressions/圆眼镜.exp3.json' },
          { Name: '墨镜', File: 'expressions/墨镜.exp3.json' },
          { Name: '头箍', File: 'expressions/头箍.exp3.json' },
          { Name: '巴菲', File: 'expressions/巴菲.exp3.json' },
          { Name: '开心兴奋', File: 'expressions/开心兴奋.exp3.json' },
          { Name: '心跳', File: 'expressions/心跳.exp3.json' },
          { Name: '悲伤', File: 'expressions/悲伤.exp3.json' },
          { Name: '情绪花花', File: 'expressions/情绪花花.exp3.json' },
          { Name: '感叹号', File: 'expressions/感叹号.exp3.json' },
          { Name: '手机换色', File: 'expressions/手机换色.exp3.json' },
          { Name: '挤', File: 'expressions/挤.exp3.json' },
          { Name: '撤回', File: 'expressions/撤回.exp3.json' },
          { Name: '方眼镜', File: 'expressions/方眼镜.exp3.json' },
          { Name: '星星眼', File: 'expressions/星星眼.exp3.json' },
          { Name: '晕晕', File: 'expressions/晕晕.exp3.json' },
          { Name: '椭圆眼镜', File: 'expressions/椭圆眼镜.exp3.json' },
          { Name: '橡皮', File: 'expressions/橡皮.exp3.json' },
          { Name: '流汗', File: 'expressions/流汗.exp3.json' },
          { Name: '深色桌布', File: 'expressions/深色桌布.exp3.json' },
          { Name: '点菜按下', File: 'expressions/点菜按下.exp3.json' },
          { Name: '爱心眼', File: 'expressions/爱心眼.exp3.json' },
          { Name: '猫猫贴纸', File: 'expressions/猫猫贴纸.exp3.json' },
          { Name: '生气', File: 'expressions/生气.exp3.json' },
          { Name: '画笔', File: 'expressions/画笔.exp3.json' },
          { Name: '脸红', File: 'expressions/脸红.exp3.json' },
          { Name: '蛋包饭', File: 'expressions/蛋包饭.exp3.json' },
          { Name: '蝴蝶结贴纸', File: 'expressions/蝴蝶结贴纸.exp3.json' },
          { Name: '调皮', File: 'expressions/调皮.exp3.json' },
          { Name: '闭眼口水', File: 'expressions/闭眼口水.exp3.json' },
          { Name: '问号', File: 'expressions/问号.exp3.json' },
          { Name: '阴暗', File: 'expressions/阴暗.exp3.json' },
          { Name: '魔爪', File: 'expressions/魔爪.exp3.json' },
          { Name: '魔爪换色', File: 'expressions/魔爪换色.exp3.json' },
          { Name: '鲸鱼', File: 'expressions/鲸鱼.exp3.json' },
          { Name: '鲸鱼放桌上', File: 'expressions/鲸鱼放桌上.exp3.json' },
        ],
        physics: true, pose: false,
        lipSyncParameters: ['ParamMouthOpenY'], eyeBlinkParameters: ['ParamEyeLOpen', 'ParamEyeROpen'],
        idleGroup: 'idle', tapGroup: 'aidale',
        motionSlots: {
          // 2026-10-19：原来 think/observe/attention 全指向 idle，切相位时视觉上等于没动
          // （semanticMotion 命中槽位就直接 playMotion('idle')，连程序化动作都走不到）。
          // 现按 manifest.json 里各动作组的语义重新分配：
          //   bubble=吹泡泡（琢磨） ketchup=挤番茄酱（忙碌） openLid=开盖（轻动作）
          //   splash=喷水（出错/担心） selfie=自拍（聆听时看向你） selfieQuick=快速摆姿（害羞）
          idle: 'idle', touch: 'aidale', think: 'bubble', speak: 'idle', observe: 'ketchup',
          cheerful: 'aidale', concerned: 'splash', alert: 'aidale', attention: 'openLid',
          shy: 'selfieQuick', listen: 'selfie',
        },
        unassignedMotions: [],
        // 2026-10-19：原来没有 expressionSlots，表情只能靠名字正则猜（concerned/serious 猜不到 ⇒ 不打）。
        // 现按情绪语义显式绑定（名字均在本模型 expressions 清单内）。
        expressionSlots: {
          gentle: 'love', cheerful: '开心兴奋', concerned: '悲伤',
          serious: '生气', shy: '脸红', alert: '感叹号',
        },
      },
    },
    'da-feiyu': {
      id: 'da-feiyu',
      name: '大肥鱼',
      url: './models/da-feiyu/大肥鱼.model3.json',
      idleGroup: '',
      tapGroup: '',
      source: 'built_in',
      capabilities: {
        // ★ 2026-10-19：这个模型没有 motion3.json（motions 原本为空 ⇒ 界面的「动作」区块直接不渲染，
        //   只能写死程序化摆头）。它有一整套表情，于是把表情登记成 kind:'expression' 的"动作"，
        //   选中时由 playMotion() 直接播表情（见 motionIsExpression / playMotion）。
        //   「11 尾巴消失 / 12 耳朵消失 / 13 水印消除」是外观开关，不当动作暴露。
        motions: [
          { name: '01 口型切换', count: 1, kind: 'expression' },
          { name: '02 3嘴', count: 1, kind: 'expression' },
          { name: '02 龇牙', count: 1, kind: 'expression' },
          { name: '03 脸黑', count: 1, kind: 'expression' },
          { name: '04 脸红', count: 1, kind: 'expression' },
          { name: '05 O O', count: 1, kind: 'expression' },
          { name: '05 》《', count: 1, kind: 'expression' },
          { name: '06 X X', count: 1, kind: 'expression' },
          { name: '07 流口水', count: 1, kind: 'expression' },
          { name: '08 O嘴', count: 1, kind: 'expression' },
          { name: '08 担心嘴', count: 1, kind: 'expression' },
          { name: '08 栗子嘴', count: 1, kind: 'expression' },
        ],
        expressions: [
          { Name: '01 口型切换', File: 'EXP/01 口型切换.exp3.json' },
          { Name: '02 3嘴', File: 'EXP/02 3嘴.exp3.json' },
          { Name: '02 龇牙', File: 'EXP/02 龇牙.exp3.json' },
          { Name: '03 脸黑', File: 'EXP/03 脸黑.exp3.json' },
          { Name: '04 脸红', File: 'EXP/04 脸红.exp3.json' },
          { Name: '05 O O', File: 'EXP/05 O O.exp3.json' },
          { Name: '05 》《', File: 'EXP/05 》《.exp3.json' },
          { Name: '06 X X', File: 'EXP/06 X X.exp3.json' },
          { Name: '07 流口水', File: 'EXP/07 流口水.exp3.json' },
          { Name: '08 O嘴', File: 'EXP/08 O嘴.exp3.json' },
          { Name: '08 担心嘴', File: 'EXP/08 担心嘴.exp3.json' },
          { Name: '08 栗子嘴', File: 'EXP/08 栗子嘴.exp3.json' },
          { Name: '11 尾巴消失', File: 'EXP/11 尾巴消失.exp3.json' },
          { Name: '12 耳朵消失', File: 'EXP/12 耳朵消失.exp3.json' },
          { Name: '13 水印消除', File: 'EXP/13 水印消除.exp3.json' },
        ],
        physics: true, pose: false,
        lipSyncParameters: [], eyeBlinkParameters: [],
        idleGroup: '', tapGroup: '',
        motionSlots: {
          idle: '08 栗子嘴', touch: '04 脸红', think: '08 担心嘴', speak: '01 口型切换',
          observe: '02 龇牙', cheerful: '02 3嘴', concerned: '05 O O', alert: '05 》《',
          attention: '08 O嘴', shy: '06 X X', listen: '05 O O',
        },
        unassignedMotions: ['03 脸黑', '07 流口水'],
        // ★ 2026-10-19 M1：补 expressionSlots —— 情绪直达表情（此前只有 motionSlots，
        //   而 expressionForEmotion() 走的是 expressionSlots/regex，于是 "cheerful/serious/shy"
        //   在表达式正则 /开心|爱心/、/生气|认真/、/害羞|blush/ 里**一个都匹配不上** ⇒ 只剩
        //   「08 担心嘴」能撞上 concerned，其余情绪脸上一片空白。
        //   ⚠ 内置模型的能力以**这里**为准：主进程 modelCatalog() 对内置模型给的是 {}，
        //   mergeImportedModels 会回落到 builtInModels（见其注释），改 mio-model.json 对
        //   内置模型运行时**不生效**（那份是给"导入副本"用的，两边已保持同值）。
        expressionSlots: {
          shy: '04 脸红', serious: '03 脸黑', cheerful: '02 龇牙', concerned: '08 担心嘴',
        },
        // 随机空闲表情白名单（权重越高越常出现）：排除部件开关（尾巴/耳朵/水印/口型切换），
        // 否则"随机表情"会随机把耳朵弄没。剧烈表情（X X / 脸黑 / 流口水）权重压低。
        idleExpressions: [
          { Name: '02 龇牙', weight: 3 },
          { Name: '08 担心嘴', weight: 2 },
          { Name: '04 脸红', weight: 2 },
          { Name: '03 脸黑', weight: 2 },
          { Name: '07 流口水', weight: 2 },
          { Name: '05 O O', weight: 1 },
          { Name: '05 》《', weight: 1 },
          { Name: '06 X X', weight: 1 },
        ],
      },
    },
  }

  const requestedModelId = new URLSearchParams(window.location.search).get('model')
  const runtimeMode = new URLSearchParams(window.location.search).get('runtime')
  const electronRuntime = Boolean(window.mioDesktop)
  const root = document.getElementById('pet-root')
  const canvas = document.getElementById('live2d-canvas')
  const loading = document.getElementById('loading')
  const errorPanel = document.getElementById('error')
  const errorMessage = document.getElementById('error-message')
  const contextMenu = document.getElementById('context-menu')
  const activityIndicator = document.getElementById('activity-indicator')
  const speechBubbleButton = contextMenu.querySelector('[data-action="speech-bubble"]')
  // 流式气泡与横条各自独立的菜单项（用户裁决：任何气泡文本与流式气泡**独立管理**，
  // 两个不同按钮各自显示/隐藏，互不牵连）。
  const streamBubbleButton = contextMenu.querySelector('[data-action="stream-bubble"]')
  const stripButton = contextMenu.querySelector('[data-action="strip"]')
  // DSH 专用化：原 `speechLanguageButton`（右键菜单「截图提问」按钮引用）已随该功能移除
  const agentBadgeButton = contextMenu.querySelector('[data-action="agent-badge"]')
  // A2 上下文占用药丸开关（2026-10-20；老 index.html 没有这个按钮时为 null，全部按可选处理）
  const ctxMeterButton = contextMenu.querySelector('[data-action="ctx-meter"]')
  const speechBubble = document.getElementById('speech-bubble')
  const speechBubbleText = document.getElementById('speech-bubble-text')
  const modelSelect = document.getElementById('model-select')
  const sizePanel = document.getElementById('size-panel')
  const sizeSlider = document.getElementById('size-slider')
  const sizeValue = document.getElementById('size-value')
  const opacityPanel = document.getElementById('opacity-panel')
  const opacitySlider = document.getElementById('opacity-slider')
  const opacityValue = document.getElementById('opacity-value')

  let app = null
  let model = null
  let currentModelId = ''
  // 窗口虚拟边界修正完成前保持模型隐藏，避免启动时先用旧坐标系定位再跳位
  let windowStable = false
  // 模型自带"水印消除"表达式时，加载后自动应用并在每帧保持（大肥鱼等商用模型默认去水印）
  let watermarkParamMap = null
  let watermarkExpressionName = ''
  let modelDefinitions = { ...builtInModels }
  let desktopState = { bounds: { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight } }
  let desktopSelectedModelId = ''
  // ★ 形象切换的两个独立状态（v4.2 二次修复，勿合并）：
  // ① modelSwitchTarget/At —— **用户切换意图**，只在 switchModel() 里赋值。
  //    用途：切换宽限期。PATCH 之前已在途的旧 /status 响应会把 live2d_model_id 盖回旧值，
  //    宽限期内（10s）applySettings 强行以本地目标为准。
  //    ⚠ 不能用 loadModel 顺手赋值：真实 Electron 里主进程在 ipcMain.handle 内**同步**
  //    sendModelsChanged()，广播先于 invoke 回包到达 ⇒ onModelsChanged 回调先执行，
  //    此刻 settings 还是旧值 ⇒ 那次 loadModel(旧) 若也写"pending"，就会把宽限期劫持成
  //    "10s 内强行锁回旧形象"（v4.2 一版修复在线上弹回的真凶）。
  // ② lastLoad —— 最近一次 loadModel 的在途状态（gen/target/done）。
  //    用途：applySettings 重载判据。currentModelId 只在加载**完成**后才赋值，
  //    大模型（大肥鱼 8192/28MB）加载数秒，只看它会让每次 5s 轮询都重复加载。
  let modelSwitchTarget = ''
  let modelSwitchAt = 0
  let lastLoad = { gen: 0, target: '', done: true }
  // ★ 2026-10-24：最近一次试演**指定的**模型 id。
  //   试演是"给一个模型立刻看效果"，不能被动等 5s 轮询：设置页传了 model_id
  //   而这个模型还没加载时，当场 loadModel 再播，否则 express() 落到别的模型上
  //   （甚至 model 还是 null）⇒ 用户听到的永远是"切了表情，点击试演没播放"。
  let pendingPreviewModel = ''
  let settings = {}
  let latestMessageId = null
  let lastStatusSuccess = Date.now()
  let activityRevision = -1
  let currentActivity = 'idle'
  let activityUntil = 0
  let currentEmotion = 'neutral'
  let emotionUntil = 0
  let speakingUntil = 0
  // 最近一次由「相位」驱动过表情的 agent:phase（同相位 2s 重发不重复打表情）
  let lastPhaseFaceKey = ''
  // ★ 2026-10-24「任务状态」钉住的那张 exp3 表情（真实文件名）及其到期时刻。
  //   为什么需要单独一份"锁"：currentEmotion / lastAppliedExpressionEmotion 是**情绪槽**的状态机，
  //   真实表情文件名（「05 》«」「07 流口水」）既不是情绪槽、也没法反过来还原成情绪，
  //   只要把它们塞进那套机器（用户报的「切了表情点试演，目标表情没播」），
  //   就会出现三种互相打架的失败：
  //     ① 到期判定用的是 currentEmotion !== 'neutral' ⇒ 先把 currentEmotion 置成 neutral 再判，
  //        判定永远不成立 ⇒ **钉住的表情再也回不到自然脸**，下一次试演脸部毫无变化；
  //     ② 非 neutral 时 idle 微表情节拍仍会挑白名单里的表情（尾巴消失/耳朵消失…）
  //        抢在钉住的表情前面落地，看起来就是"播了别的表情"；
  //     ③ 到期恢复走 expressionForEmotion('neutral')，对没有中文情绪名的模型（大肥鱼这类）
  //        返回空 ⇒ 直接 resetExpression()，把钉住的表情一起抹掉。
  //   所以：相位表情只由这两个变量管，期间一律不回收、不被情绪/微表情抢。
  let phaseExpressionLock = ''
  let phaseExpressionLockUntil = 0
  // 挂上了 beforeModelUpdate 参数钩子的 internalModel（null = 走 ticker 兜底路径）
  let parameterHookModel = null
  // 钩子最近一次真实触发的时刻（performance.now）：用于识别"挂上但从不触发"的失效钩子
  let frameHookLastAt = 0
  // "表情即动作"的回收定时器
  let expressionMotionTimer = null
  // 表情预览后自动恢复待机表情的定时器（防止预览表情卡住不回待机）
  let expressionPreviewResetTimer = null
  // 动作预览后恢复待机动作的定时器
  let motionPreviewResetTimer = null
  let nextIdleMotionAt = Date.now() + 9000
  // 空闲降帧：长时间无交互/无说话时降低渲染帧率，节省 GPU/CPU（长挂机友好）
  let lastPetActivityAt = performance.now()
  let petFpsDowngraded = false
  // ★ 2026-11-14 用户裁决：「不希望降低桌宠帧率，高刷的桌宠才有栩栩如生的活人感」。
  //   所以**默认永不降帧**（下面的空闲降帧巡检整段被 petPowerSave 门控，默认短路）。
  //   需要省电的用户可运行 __mioSetPetPowerSave(true) 恢复旧行为（空闲 8s → 9fps）；
  //   持久化在 localStorage.mio_pet_power_save（'1' = 省电开）。
  let petPowerSave = false
  try { petPowerSave = localStorage.getItem('mio_pet_power_save') === '1' } catch (_) {}
  window.__mioSetPetPowerSave = (on) => {
    petPowerSave = Boolean(on)
    try { localStorage.setItem('mio_pet_power_save', petPowerSave ? '1' : '0') } catch (_) {}
    if (!petPowerSave && petFpsDowngraded && app?.ticker) {
      app.ticker.maxFPS = 0
      petFpsDowngraded = false
    }
    return petPowerSave
  }
  function markPetActivity() {
    lastPetActivityAt = performance.now()
    // 任何用户交互都算"被打扰过"，重置自语计时
    try { markPetInteraction() } catch (_) {}
    if (petFpsDowngraded && app && app.ticker) {
      app.ticker.maxFPS = 0  // 恢复默认（不限帧）
      petFpsDowngraded = false
    }
  }
  let lastSizePercent = 0
  let pointerDown = null
  let dragged = false
  let inertiaRaf = null   // 拖拽惯性 rAF 句柄（松手滑行循环）
  let modelLoadGeneration = 0
  let sizeCommitTimer = null
  let passThroughFrame = null
  let interactiveState = null
  let socket = null
  let socketRetry = 0
  let socketRetryTimer = null
  let socketPingTimer = null
  let backendOfflineSince = 0
  let backendOfflineTimer = null
  let audioContext = null
  let analyser = null
  let analyserData = null
  let currentAudio = null
  // 正在播放的 Agent 音频（点歌/语音）：{ title, agentId } | null。
  // 只用于状态显示与"别让自语/工具播报打断它"，不参与播放控制（播放器还是 currentAudio）。
  let agentAudioPlaying = null
  let currentAudioUrl = ''
  let currentSpeechAbort = null
  let streamGain = null
  let streamSources = new Set()
  let streamPlaybackActive = false
  let streamScheduledUntil = 0
  let streamPendingBuffers = []
  let streamPendingDuration = 0
  let streamHasStarted = false
  let streamSpeechToken = 0
  let voiceLifecycleActive = false
  let mouthLevel = 0
  let xzMouthAt = 0      // 最近一次外部口型事件时间（pet-xz-audio.js 音频能量分析）
  let xzMouthLevel = -1  // 最近一次外部口型幅度 0-1
  let analyserFreqData = null  // ★ 2026-10-27 口型形状联动：频域采样缓冲（随 analyser 一起建）
  let voiceFormPerturb = 0     // ★ 2026-10-27 谱质心 → ParamMouthForm 微扰（平滑后，±0.3）
  let speechStartCount = 0
  let speechEndCount = 0
  let speechInterruptCount = 0
  let speechFinishedCount = 0
  let speechQueuedCount = 0
  let speechDroppedCount = 0
  let speechRequestCount = 0
  let speechFailureCount = 0
  let speechLifecycleHistory = []
  let lastSpeechError = ''
  let maxMouthLevel = 0
  let lastSpeechStartedAt = ''
  let lastSpeechEndedAt = ''
  let lastVoiceEventSent = false
  let lastStreamMode = ''
  let streamFirstAudioLatencyMs = null
  let lastVisualEvent = null
  let lastForegroundTitle = ''
  let activeResponseId = ''
  let activeSpeechPriority = -1
  let speechQueue = []
  let speechDrainTimer = null
  let activeSpeechText = ''
  let speechBubbleTimer = null
  let speechBubbleHideTimer = null
  let speechBubbleCharacterCount = 0
  let speechBubbleVisibleCount = 0
  let speechBubbleResponseId = ''
  // 「说话气泡」总开关上一次**已生效**的值。用于识别"开着→关掉"的下降沿，
  // 避免 pollStatus 重复推送同一个假值（快照缺键 / 开关关闭态）时反复误隐气泡。
  // 初值用 null 表示「尚未建立基线」：首个快照只用来**记基线**，不算下降沿。
  // （若初值给 true，则启动那一刻 start() 里那次 await pollStatus 带回来的首个假值
  //   会被误判成"用户刚关掉开关"，正好落在流开始前后，把气泡提前打掉——实测复现。）
  // 真机上用户主动关开关发生在基线建立之后，仍会被正确识别为下降沿并立即隐藏。
  let speechBubbleEnabledApplied = null
  // 7.6：上一次已处理的"重新启用横条"令牌（防止轮询重复复位用户的 ✕ 决定）
  let stripResetTokenSeen = ''
  let streamFirstAudioTimer = null
  let lastMotionGroup = ''
  let lastMotionPlayedAt = 0
  let cursorFocusFrame = null
  let lastForegroundHandledAt = 0
  let lastHandledForegroundTitle = ''
  let lastAppliedExpressionEmotion = ''
  let rendererUpdateCount = 0
  let rendererUpdateWindowStartedAt = performance.now()
  let rendererMeasuredFps = 0
  let rendererLastFrameAt = performance.now()
  let playbackFrameTimes = []
  let playbackFpsSamples = []
  let playbackFrameWindowStartedAt = 0
  let playbackFrameWindowCount = 0
  let proceduralMotionHint = ''
  let proceduralMotionStartedAt = 0
  let proceduralMotionUntil = 0
  let proceduralMotionIntensity = 0
  let proceduralMotionStartCount = 0
  let proceduralMotionPeak = 0
  let visualPerformanceUntil = 0
  let visualFrameTimes = []
  let visualFpsSamples = []
  let visualFrameWindowStartedAt = 0
  let visualFrameWindowCount = 0

  const browserBridge = {
    begin_drag: async () => ({ ok: true }),
    drag_to: async () => ({ ok: true }),
    end_drag: async () => ({ ok: true }),
    resize_window: async (percent) => ({ ok: true, percent }),
    set_size: async (percent) => ({ ok: true, percent }),
    cursor_state: async () => ({ ok: false, x: 0, y: 0 }),
    open_chat: async () => ({ ok: false }),
    open_agent: async () => ({ ok: false }),
    say_hello: async () => ({ ok: false }),
    toggle_observation: async () => ({ ok: false, running: false }),
    close_pet: async () => ({ ok: false }),
  }

  const electronBridge = {
    begin_drag: async () => ({ ok: true }),
    drag_to: async () => ({ ok: true }),
    end_drag: async () => ({ ok: true }),
    resize_window: async (percent) => ({ ok: true, percent }),
    set_size: async (percent) => {
      await request('/api/companion/size', {
        method: 'PATCH',
        body: JSON.stringify({ percent }),
      })
      return { ok: true, percent }
    },
    cursor_state: async () => ({ ok: false, x: 0, y: 0 }),
    open_chat: async () => {
      const bounds = model?.getBounds?.()
      const anchorX = bounds
        ? Number(window.screenX || 0) + Number(bounds.x || 0) + Number(bounds.width || 0) / 2
        : Number(window.screenX || 0) + window.innerWidth / 2
      const anchorY = bounds
        ? Number(window.screenY || 0) + Number(bounds.y || 0)
        : Number(window.screenY || 0) + window.innerHeight / 2
      return window.mioDesktop.toggleChatWindow({
        anchorX: Math.round(anchorX),
        anchorY: Math.round(anchorY),
      })
    },
    open_agent: async () => {
      return window.mioDesktop.openAgent()
    },
    say_hello: async () => {
      await dispatchSpeech({ text: '我在这里', emotion: 'gentle', source: 'desktop_pet', priority: 100 })
      return { ok: true }
    },
    toggle_observation: async () => toggleObservation(),
    close_pet: async () => window.mioDesktop.close(),
  }

  const waitForBridge = () => new Promise((resolve) => {
    if (electronRuntime) {
      resolve(electronBridge)
      return
    }
    if (window.pywebview?.api) {
      resolve(window.pywebview.api)
      return
    }
    window.addEventListener('pywebviewready', () => resolve(window.pywebview.api), { once: true })
    window.setTimeout(() => resolve(window.pywebview?.api || browserBridge), 350)
  })

  async function request(path, options = {}) {
    // 全局超时：官方云断连时 say/vision 可能长时间阻塞，避免前端无限挂起（"卡住"）
    // 25s：vision 注入（SAPI 合成+发送）与官方回答链路的余量，避免"请求超时(12s)"误报
    const timeoutMs = options.timeoutMs || 25000
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    let response
    try {
      response = await fetch(path, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        signal: controller.signal,
        ...options,
      })
    } catch (err) {
      clearTimeout(timer)
      if (err.name === 'AbortError') throw new Error('请求超时（' + Math.round(timeoutMs / 1000) + 's），可能小智官方云暂未响应')
      throw err
    }
    clearTimeout(timer)
    if (!response.ok) {
      let message = `HTTP ${response.status}`
      try {
        const detail = await response.json()
        message = String(detail.detail || message)
      } catch (_) {}
      throw new Error(message)
    }
    const contentType = response.headers.get('content-type') || ''
    return contentType.includes('application/json') ? response.json() : response
  }

  function createApplication() {
    // ★ 贴地剪影需要读主画布的像素（方案 §3.5 方案 A）。
    //   Chromium 的规则是：WebGL 画布一旦 composite 过，drawing buffer 就被清空，
    //   canvas.drawImage() 会**恒返回空白**（实测非透明像素 = 0，看起来像"做了个透明层"）。
    //   唯一的低风险解法是建 context 时开 preserveDrawingBuffer。
    //   代价是常驻的（驱动层每帧多保留一份 buffer），所以**只在真的要用剪影时才付**：
    //   pet_grab_shadow=off 的机器零代价。
    const needPixelReadback = String(petCfg('pet_grab_shadow') || 'snapshot') !== 'off'
    app = new PIXI.Application({
      view: canvas,
      autoStart: true,
      resizeTo: root,
      transparent: true,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      preserveDrawingBuffer: needPixelReadback,
      resolution: Math.min(window.devicePixelRatio || 1, 2),  // 渲染采样上限 2x（清晰度优先；内存由空闲降帧/按需创建解锁窗控制）
    })
    app.stage.sortableChildren = true
    app.ticker.add(updateModelPerformance, undefined, -50)
    // ★ 2026-11-14 用户裁决：**不降帧**。原「连续 8 秒无交互 → 降到 9fps」会把呼吸/眨眼
    //   变成幻灯片，与「高刷才有活人感」直接冲突；而且 DSH 长任务期间相位每 2s 重发
    //   （REEMIT_MS）会把 currentActivity 一直续成 'responding'，这段巡检本来就几乎不会触发。
    //   现在：默认永不降帧；只有 __mioSetPetPowerSave(true) 才回到旧行为。
    app.ticker.add(() => {
      if (!petPowerSave) {
        if (petFpsDowngraded && app?.ticker) {
          app.ticker.maxFPS = 0   // 恢复默认（不限帧 = 跟显示器 vsync 走）
          petFpsDowngraded = false
        }
        return
      }
      if (currentActivity !== 'idle') { markPetActivity(); return }
      if (!petFpsDowngraded && performance.now() - lastPetActivityAt > 8000) {
        app.ticker.maxFPS = 9
        petFpsDowngraded = true
      }
    }, undefined, -40)
    // Agent 徽标跟随模型头顶（角色移动/点头时同步）
    app.ticker.add(() => {
      updateAgentBadgePosition()
      updatePressBounce()
    }, undefined, -30)
    // 上报模型区域/UI 状态给主进程（穿透策略）
    app.ticker.add(() => {
      reportModelBounds()
      reportUiOpen()
    }, undefined, -25)
  }

  function modelDefinition(modelId) {
    return modelDefinitions[modelId] || modelDefinitions.hiyori
  }

  function currentCapabilityPayload() {
    const definition = modelDefinition(currentModelId)
    const capabilities = definition?.capabilities || {}
    return {
      motions: Array.isArray(capabilities.motions) ? capabilities.motions : [],
      expressions: Array.isArray(capabilities.expressions) ? capabilities.expressions : [],
      physics: Boolean(capabilities.physics),
      pose: Boolean(capabilities.pose),
      lipSyncParameters: Array.isArray(capabilities.lipSyncParameters) ? capabilities.lipSyncParameters : [],
      eyeBlinkParameters: Array.isArray(capabilities.eyeBlinkParameters) ? capabilities.eyeBlinkParameters : [],
      idleGroup: String(definition?.idleGroup || capabilities.idleGroup || ''),
      tapGroup: String(definition?.tapGroup || capabilities.tapGroup || ''),
      motionSlots: capabilities.motionSlots && typeof capabilities.motionSlots === 'object'
        ? { ...capabilities.motionSlots }
        : {},
      expressionSlots: capabilities.expressionSlots && typeof capabilities.expressionSlots === 'object'
        ? { ...capabilities.expressionSlots }
        : {},
      // 空闲随机表情白名单（M1）：只有列在这里的表情才会被"随机节拍"挑中。
      // 目的：把「尾巴消失/耳朵消失/水印消除/口型切换」这类**部件开关**排除在外，
      // 否则随机触发时看起来像模型坏了。归一化在读取处做，这里只透传。
      idleExpressions: Array.isArray(capabilities.idleExpressions)
        ? capabilities.idleExpressions.map((item) => ({
          name: String(item?.Name || item?.name || ''),
          weight: Math.max(0.0001, Number(item?.weight) || 1),
        })).filter((item) => item.name)
        : [],
      unassignedMotions: Array.isArray(capabilities.unassignedMotions)
        ? capabilities.unassignedMotions.map(String)
        : [],
    }
  }

  function sendRendererReady() {
    const definition = modelDefinition(currentModelId)
    sendSocket('renderer_ready', {
      runtime: runtimeMode || (electronRuntime ? 'electron' : (window.pywebview ? 'pywebview' : 'browser')),
      model_id: currentModelId,
      model_name: String(definition?.name || currentModelId),
      capabilities: currentCapabilityPayload(),
    })
  }

  function selectedModelId() {
    if (requestedModelId && modelDefinitions[requestedModelId]) return requestedModelId
    if (desktopSelectedModelId && modelDefinitions[desktopSelectedModelId]) return desktopSelectedModelId
    return modelDefinitions[String(settings.live2d_model_id || '')]
      ? String(settings.live2d_model_id)
      : 'hiyori'
  }

  function populateModelSelect() {
    if (!modelSelect) return
    const selected = selectedModelId()
    modelSelect.replaceChildren()
    Object.values(modelDefinitions).forEach((definition) => {
      const option = document.createElement('option')
      option.value = definition.id
      option.textContent = definition.name
      option.selected = definition.id === selected
      modelSelect.appendChild(option)
    })
  }

  function mergeImportedModels(payload) {
    const imported = Array.isArray(payload?.models) ? payload.models : []
    modelDefinitions = { ...builtInModels }
    imported.forEach((entry) => {
      if (!entry?.id || !entry?.modelUrl) return
      // ★ 2026-10-19 真根因：主进程 modelCatalog() 扫 dist/live2d-pet/models 发现的内置模型，
      //   capabilities 一律给空对象 {}（main.js:401）。这里早先无脑覆盖 ⇒ 渲染端 builtInModels
      //   里写死的动作组/表情表/槽位表在 Electron 运行时**全部被清空** ⇒ semanticMotion 恒返空、
      //   expressionForEmotion 因 names=[] 连配置好的表情槽都校验不过 ⇒ "动作和表情都不动"。
      //   规则：内置模型以渲染端清单为准（主进程只提供 URL/来源）；导入模型仍用 mio-model.json。
      const incoming = entry.capabilities && typeof entry.capabilities === 'object' ? entry.capabilities : {}
      const builtIn = builtInModels[String(entry.id)]
      const isBuiltIn = String(entry.source || '') === 'built_in'
      const capabilities = Object.keys(incoming).length
        ? { ...incoming }
        : (isBuiltIn && builtIn?.capabilities ? { ...builtIn.capabilities } : {})
      modelDefinitions[String(entry.id)] = {
        id: String(entry.id),
        name: String(entry.name || entry.id),
        url: String(entry.modelUrl),
        idleGroup: String(incoming.idleGroup || (isBuiltIn ? builtIn?.idleGroup : '') || ''),
        tapGroup: String(incoming.tapGroup || (isBuiltIn ? builtIn?.tapGroup : '') || ''),
        // ★ 主进程目录里内置模型也带 modelUrl（source:'built_in'），不能一律当 imported：
        //   switchModel 靠 source 决定「给主进程设覆盖」还是「清掉覆盖」。
        //   早先写死 'imported' ⇒ 内置模型被误判 ⇒ 桌面侧覆盖永远不干净，
        //   而且那时内置分支（写服务端）永远走不到，形象切换后被 5s 轮询弹回。
        source: String(entry.source || '') === 'built_in' ? 'built_in' : 'imported',
        capabilities,
        authorization: entry.authorization && typeof entry.authorization === 'object' ? entry.authorization : {},
        renderOptimization: entry.renderOptimization && typeof entry.renderOptimization === 'object'
          ? { ...entry.renderOptimization }
          : {},
      }
    })
    // 尊重显式的空串：「没有桌面侧覆盖」也是有效状态，不能用 || 粘住上一个覆盖值
    // （否则切回内置形象时，旧导入覆盖会被粘住一会儿，出现一段无谓的回弹）。
    if (payload && Object.prototype.hasOwnProperty.call(payload, 'selectedModelId')) {
      desktopSelectedModelId = String(payload.selectedModelId || '')
    }
    populateModelSelect()
  }

  /**
   * ★ 桌宠不透明度（2026-10-17，第二次修：用户实测仍无效后的源码级再取证）。
   *
   * 两层真根因：
   * 1. **`model.alpha`（PIXI Container 属性）对 Cubism 模型无效** —— 打包库里
   *    `\.alpha` 出现 0 次；Cubism 走 internalModel 的自定义 WebGL 路径，不乘 Container.alpha。
   * 2. **`setModelColor` 在 renderer 上，不在 coreModel 上**（上一版调错了对象）：
   *    源码取证 —— `setModelColor(t,e,i,s)` 定义在 Cubism 的 **Renderer 基类**（类 `_`），
   *    `coreModel`（CubismModel，数据层）没有这个方法 ⇒ `typeof coreModel.setModelColor
   *    === 'function'` 为 false ⇒ 走了 `model.alpha` 兜底 ⇒ 双重失效。
   *
   * 正确 API（源码级确证）：`model.internalModel.renderer.setModelColor(r,g,b,a)`
   * —— renderer 在 InternalModel 构造时创建（`this.renderer = new Wt`），绘制时
   * `const h = this.getModelColor()` 读取并参与 premultiplied alpha 计算，
   * 且不被每帧重置。第 4 参 `a` 即整体透明度。
   */
  function applyPetOpacity(pct) {
    const alpha = Math.max(0.1, Math.min(1, Number(pct) / 100))
    if (!model) return
    try {
      const im = model.internalModel
      const renderer = im && im.renderer
      if (renderer && typeof renderer.setModelColor === 'function') {
        // R/G/B 保持 1（不染色），只调 A（整体透明度）
        renderer.setModelColor(1, 1, 1, alpha)
        return
      }
      // 兜底：非 Cubism 渲染路径（如其它实现）退回 PIXI alpha
      model.alpha = alpha
    } catch (_) {
      try { model.alpha = alpha } catch (_e) {}
    }
  }

  async function loadModel(modelId) {
    const definition = modelDefinition(modelId)
    const generation = ++modelLoadGeneration
    // 记录在途状态：applySettings 用它区分「目标已在加载中」与「需要重新发起」
    lastLoad = { gen: generation, target: definition.id, done: false }
    loading.hidden = false
    errorPanel.hidden = true
    let nextModel = null
    try {
      nextModel = await PIXI.live2d.Live2DModel.from(definition.url, { autoInteract: false })
      if (generation !== modelLoadGeneration) {
        nextModel.destroy({ children: true, texture: false, baseTexture: false })
        return
      }
      if (model) {
        app.stage.removeChild(model)
        model.destroy({ children: true, texture: false, baseTexture: false })
      }
      app.stage.children.slice().forEach((child) => {
        if (child?.internalModel && child !== nextModel) {
          app.stage.removeChild(child)
          child.destroy({ children: true, texture: false, baseTexture: false })
        }
      })
      model = nextModel
      model.anchor.set(0.5, 0.5)
      model.eventMode = 'none'
      app.stage.addChild(model)
      // Electron 启动时等窗口虚拟边界修正完成再显示，杜绝"先下方后上方"跳位
      model.visible = windowStable || !electronRuntime
      currentModelId = definition.id
      // M2：切换模型后重载该模型的台词库（异步、失败静默回退通用池）
      try {
        if (window.__mioPetQuotes) window.__mioPetQuotes.load(currentModelId).catch(() => {})
      } catch (_) {}
      // 旧模型已销毁：先清掉钩子引用，避免新模型挂载失败时还指向已销毁的 internalModel
      parameterHookModel = null
      bindFrameParameterHook(model.internalModel)
      if (lastLoad.gen === generation) lastLoad.done = true
      lastAppliedExpressionEmotion = ''
      // 旧模型连同它脸上的表情一起销毁了：相位钉住的锁必须一并作废，
      // 否则新模型会"继承"一个指向旧模型表情名的锁，期间所有表情都被锁死
      phaseExpressionLock = ''
      phaseExpressionLockUntil = 0
      // 必须在模型可见前完成水印消除：await 保证第一帧可见时水印参数已生效
      // （Electron 侧 windowStable 会再延迟显示，双保险无冲突）
      await applyWatermarkRemoval(definition)
      fitModel()
      // ★ 2D 交互层：模型就绪后才挂钩子（app 已存在）；并清掉上一只模型留下的物理基线
      resetPhysBaseline()
      limbRigCache = { modelId: null, rig: null }
      ensureInteractionHooks()
      // 换模型可能发生在抓取中途：姿态必须归 idle，否则剪影层会一直亮着
      if (petPose !== 'idle') setPetPose('idle')
      // ★ 不透明度（2026-10-17）：模型加载完成后立即应用持久化的透明度，
      //   否则重启/切模型后 alpha 回到 1.0（applySettings 是在加载前调用的）。
      try {
        const op = Number(settings.live2d_pet_opacity)
        if (Number.isFinite(op)) applyPetOpacity(op)
      } catch (_) {}
      nextIdleMotionAt = Date.now() + 3500
      if (windowStable || !electronRuntime) loading.hidden = true
      populateModelSelect()
      updateMousePassThrough(true)
      sendRendererReady()
    } catch (error) {
      if (generation !== modelLoadGeneration) {
        if (nextModel) nextModel.destroy({ children: true, texture: false, baseTexture: false })
        return
      }
      // 加载失败：标记在途结束，让下一次轮询仍能重试（保留原有失败自愈语义）
      if (lastLoad.gen === generation) lastLoad.done = true
      console.error('[MioLive2D] model load failed', error)
      loading.hidden = true
      errorPanel.hidden = false
      errorMessage.textContent = String(error?.message || error || '未知错误')
      sendSocket('renderer_error', { message: errorMessage.textContent, model_id: definition.id })
      setInteractive(true)
    }
  }

  function targetSize() {
    const percent = Number(settings.pet_size_percent || 150) / 100
    return { width: 280 * percent, height: 400 * percent }
  }

  function fitModel() {
    if (!model) return
    model.scale.set(1)
    const bounds = model.getLocalBounds()
    const target = targetSize()
    const baseScale = Math.min(
      target.width / Math.max(1, bounds.width),
      target.height / Math.max(1, bounds.height),
    )
    model.scale.set(baseScale * Number(settings.live2d_scale || 1))
    if (electronRuntime) {
      const virtual = desktopState.bounds || { x: 0, y: 0 }
      // 换屏/改分辨率后，保存的位置可能超出当前虚拟屏幕（例如 2K 屏右下角
      // 换到 1K 屏）。把位置限制在当前虚拟屏幕内，保证桌宠主体始终可见。
      let posX = Number(settings.position_x ?? 80)
      let posY = Number(settings.position_y ?? 420)
      const vw = Number(virtual.width) || window.innerWidth
      const vh = Number(virtual.height) || window.innerHeight
      const marginX = Math.min(72, Math.max(32, vw * 0.08))
      const marginY = Math.min(96, Math.max(48, vh * 0.1))
      // 位置原样恢复，不做任何限位（用户自由拖拽）；B2 开关开启时才夹回 workArea 并集
      ;({ x: posX, y: posY } = clampPositionToWorkarea(posX, posY))
      model.x = posX - Number(virtual.x || 0) + target.width / 2
      model.y = posY - Number(virtual.y || 0) + target.height / 2
        + target.height * Number(settings.live2d_vertical_offset || 0)
    } else {
      model.x = window.innerWidth / 2
      model.y = window.innerHeight * (0.5 + Number(settings.live2d_vertical_offset || 0))
    }
    // 位置不做任何限位（用户裁决：完全自由拖拽）。
    // 历史遗留的 visibleBottomLimit()（定义后全仓零调用）与 clampModelToViewport()（空实现）
    // 已于 2026-11-14 删除，避免"看着有个限位机制、其实什么都没做"的误解。
    updateSpeechBubblePosition(true)
    updateLockControlAnchor(true)
    reportModelBounds()
  }

  // ★ B2 多屏 workArea clamp（2026-10-19，默认关）：
  //   settings.live2d_clamp_to_workarea 开启时，把模型位置（左上角语义，见 fitModel）
  //   夹回多显示器 workArea **并集**内（主进程 get-state 现算，已剔除任务栏）。
  //   默认关 = 保持用户裁决的"完全自由拖拽"；开启 = 拖不进任务栏/屏幕外。
  //   拔掉副屏后恢复位置越界同样会被拉回来（fitModel 恢复路径也走这里）。
  function clampPositionToWorkarea(x, y) {
    if (settings.live2d_clamp_to_workarea !== true) return { x, y }   // 默认关（undefined/缺键都放行）
    const wa = desktopState && desktopState.workArea
    if (!wa || !(Number(wa.width) > 0) || !(Number(wa.height) > 0)) return { x, y }
    const m = 8
    const cx = Math.round(Math.max(wa.x + m, Math.min(wa.x + wa.width - m, Number(x) || 0)))
    const cy = Math.round(Math.max(wa.y + m, Math.min(wa.y + wa.height - m, Number(y) || 0)))
    return { x: cx, y: cy }
  }

  function setParameter(id, value, weight = 1) {
    try {
      model?.internalModel?.coreModel?.setParameterValueById(id, value, weight)
    } catch (_) {}
  }

  // 模型自带"水印消除"表达式时：解析其参数表并立即应用一次；之后由
  // updateModelPerformance 每帧保持，避免表情/动作切换重置参数后水印复现。
  async function applyWatermarkRemoval(definition) {
    watermarkParamMap = null
    watermarkExpressionName = ''
    if (!definition || !model?.expression) return
    // 仅大肥鱼（da-feiyu）模型需要消除水印：写死参数映射（Paramcol_3=1，等价官方「13 水印消除」表情），
    // 初始化时直接置参，不依赖表达式文件网络 fetch——避免路径解析/请求失败导致水印残留
    if (String(definition.id || '') !== 'da-feiyu') return
    watermarkParamMap = { Paramcol_3: 1 }
    watermarkExpressionName = '13 水印消除'
    try {
      // 立即同步置参一次：不等下一帧 ticker，也不依赖 model.expression 的淡入时序，
      // 保证 applyWatermarkRemoval 返回时水印参数已经生效（初始化第一帧就无水印）
      for (const paramId in watermarkParamMap) setParameter(paramId, watermarkParamMap[paramId])
      Promise.resolve(model.expression(watermarkExpressionName)).catch(() => {})
    } catch (error) {
      console.debug('[MioLive2D] watermark expression load failed', error)
    }
  }

  function addParameter(id, value, weight = 1) {
    try {
      model?.internalModel?.coreModel?.addParameterValueById(id, value, weight)
    } catch (_) {}
  }

  function percentile(values, ratio) {
    if (!values.length) return 0
    const sorted = [...values].sort((left, right) => left - right)
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1))]
  }

  function visualPerformanceSnapshot() {
    return {
      sampleCount: visualFrameTimes.length,
      minFps: visualFpsSamples.length ? Number(Math.min(...visualFpsSamples).toFixed(1)) : 0,
      frameTimeP95Ms: Number(percentile(visualFrameTimes, 0.95).toFixed(2)),
      framesOver33Ms: visualFrameTimes.filter((value) => value > 33).length,
      framesOver50Ms: visualFrameTimes.filter((value) => value > 50).length,
    }
  }

  function rendererDiagnostics() {
    const renderer = app?.renderer
    const gl = renderer?.gl
    let graphicsRenderer = ''
    let graphicsVendor = ''
    try {
      const debugInfo = gl?.getExtension?.('WEBGL_debug_renderer_info')
      if (debugInfo) {
        graphicsRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        graphicsVendor = String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '')
      }
    } catch (_) {}
    return {
      type: Number(renderer?.type || 0),
      resolution: Number(renderer?.resolution || 0),
      width: Number(renderer?.width || 0),
      height: Number(renderer?.height || 0),
      graphicsRenderer,
      graphicsVendor,
    }
  }

  function startVisualPerformanceWindow(durationMs) {
    const now = performance.now()
    const wasActive = now < visualPerformanceUntil
    visualPerformanceUntil = Math.max(visualPerformanceUntil, now + Math.max(1000, Number(durationMs || 0)))
    if (!wasActive) {
      visualFrameWindowStartedAt = now
      visualFrameWindowCount = 0
    }
  }

  function startProceduralMotion(hint, importance = 0.5, { force = false } = {}) {
    if (!model?.internalModel?.coreModel) return false
    const now = Date.now()
    const normalizedHint = String(hint || 'observe')
    if (
      !force
      && (
        now - lastMotionPlayedAt < 1200
        || (lastMotionGroup === `procedural:${normalizedHint}` && now - lastMotionPlayedAt < 3500)
      )
    ) return false
    const duration = {
      celebrate: 2400,
      concern: 2100,
      alert: 1500,
      attention: 1700,
      observe: 2000,
      thinking: 2200,
      listening: 1800,
      shy: 2200,
    }[normalizedHint] || 1800
    proceduralMotionHint = normalizedHint
    proceduralMotionStartedAt = now
    proceduralMotionUntil = now + duration
    proceduralMotionIntensity = Math.max(0.35, Math.min(1, Number(importance || 0.5)))
    proceduralMotionStartCount += 1
    proceduralMotionPeak = 0
    lastMotionGroup = `procedural:${normalizedHint}`
    lastMotionPlayedAt = now
    startVisualPerformanceWindow(duration + 300)
    return true
  }

  function updateProceduralMotion() {
    const now = Date.now()
    if (!proceduralMotionHint || now >= proceduralMotionUntil) {
      proceduralMotionHint = ''
      proceduralMotionUntil = 0
      proceduralMotionIntensity = 0
      return
    }
    const duration = Math.max(1, proceduralMotionUntil - proceduralMotionStartedAt)
    const progress = Math.max(0, Math.min(1, (now - proceduralMotionStartedAt) / duration))
    const envelope = Math.sin(Math.PI * progress) * proceduralMotionIntensity
    const wave = Math.sin(progress * Math.PI * 2)
    const fastWave = Math.sin(progress * Math.PI * 4)
    let angleX = 0
    let angleY = 0
    let angleZ = 0
    let bodyX = 0
    let bodyY = 0
    let bodyZ = 0
    if (proceduralMotionHint === 'celebrate') {
      angleY = -7 * envelope
      angleZ = 5 * wave * envelope
      bodyY = 4 * Math.abs(fastWave) * envelope
    } else if (proceduralMotionHint === 'concern') {
      angleX = -4 * envelope
      angleY = 5 * envelope
      angleZ = -5 * envelope
      bodyX = -2.5 * envelope
    } else if (proceduralMotionHint === 'alert') {
      angleY = -8 * envelope
      bodyY = 4 * envelope
    } else if (proceduralMotionHint === 'attention' || proceduralMotionHint === 'listening') {
      angleX = 7 * wave * envelope
      angleY = -3 * envelope
      bodyX = 2 * wave * envelope
    } else if (proceduralMotionHint === 'thinking') {
      angleX = 5 * envelope
      angleZ = -6 * envelope
      bodyX = 2 * envelope
    } else if (proceduralMotionHint === 'shy') {
      angleX = -5 * envelope
      angleY = 4 * envelope
      angleZ = -6 * envelope
      bodyZ = -2 * envelope
    } else {
      angleX = 5 * wave * envelope
      angleY = -2 * envelope
      bodyX = 1.8 * wave * envelope
    }
    proceduralMotionPeak = Math.max(
      proceduralMotionPeak,
      Math.abs(angleX), Math.abs(angleY), Math.abs(angleZ),
      Math.abs(bodyX), Math.abs(bodyY), Math.abs(bodyZ),
    )
    addParameter('ParamAngleX', angleX, 0.85)
    addParameter('ParamAngleY', angleY, 0.85)
    addParameter('ParamAngleZ', angleZ, 0.7)
    addParameter('ParamBodyAngleX', bodyX, 0.75)
    addParameter('ParamBodyAngleY', bodyY, 0.75)
    addParameter('ParamBodyAngleZ', bodyZ, 0.75)
  }

  let lastLockAnchorAt = 0
  function updateLockControlAnchor(force = false) {
    if (!electronRuntime || !model || !model.visible) return
    // 节流：拖动路径每帧都会调用，getBounds 是全模型遍历重操作；
    // 80ms 节流（≈12Hz）足够锁定窗跟随，强制刷新留给定位/结束场景
    const now = performance.now()
    if (!force && now - lastLockAnchorAt < 80) return
    lastLockAnchorAt = now
    const bounds = model.getBounds()
    window.mioDesktop.setLockControlAnchor({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
    })
  }

  function emotionParameters(emotion) {
    const em = String(emotion || '').toLowerCase()
    return {
      neutral: { mouth: 0, smile: 0, brow: 0, cheek: 0, angle: 0 },
      gentle: { mouth: 0.35, smile: 0.45, brow: 0.18, cheek: 0.12, angle: -2 },
      cheerful: { mouth: 0.82, smile: 0.95, brow: 0.35, cheek: 0.45, angle: 4 },
      concerned: { mouth: -0.45, smile: 0, brow: -0.38, cheek: 0, angle: -5 },
      serious: { mouth: -0.25, smile: 0, brow: -0.2, cheek: 0, angle: 1 },
      shy: { mouth: 0.18, smile: 0.25, brow: -0.08, cheek: 0.85, angle: -7 },
      // 小智官方 emotion 词表（llm.emotion 下发的值，官方文档 Emoji 对照表）
      happy: { mouth: 0.82, smile: 0.95, brow: 0.35, cheek: 0.45, angle: 4 },
      smile: { mouth: 0.35, smile: 0.6, brow: 0.18, cheek: 0.3, angle: 2 },
      laughing: { mouth: 0.9, smile: 1, brow: 0.3, cheek: 0.5, angle: 6 },
      funny: { mouth: 0.85, smile: 0.9, brow: 0.28, cheek: 0.48, angle: 5 },
      sad: { mouth: -0.45, smile: 0, brow: -0.38, cheek: 0, angle: -5 },
      angry: { mouth: -0.2, smile: 0, brow: -0.5, cheek: 0, angle: 0 },
      crying: { mouth: -0.5, smile: 0, brow: -0.45, cheek: 0, angle: -6 },
      loving: { mouth: 0.18, smile: 0.35, brow: -0.08, cheek: 0.85, angle: -4 },
      embarrassed: { mouth: 0.18, smile: 0.25, brow: -0.08, cheek: 0.85, angle: -7 },
      surprised: { mouth: 0.7, smile: 0.3, brow: 0.5, cheek: 0.15, angle: 0 },
      shocked: { mouth: 0.9, smile: 0.2, brow: 0.6, cheek: 0.2, angle: 0 },
      thinking: { mouth: -0.3, smile: 0, brow: -0.3, cheek: 0, angle: -3 },
      winking: { mouth: 0.3, smile: 0.7, brow: 0.2, cheek: 0.35, angle: 3 },
      cool: { mouth: 0.35, smile: 0.5, brow: 0.15, cheek: 0.2, angle: 1 },
      relaxed: { mouth: 0.2, smile: 0.3, brow: 0.05, cheek: 0.15, angle: 0 },
      delicious: { mouth: 0.5, smile: 0.6, brow: 0.2, cheek: 0.6, angle: 2 },
      kissy: { mouth: 0.5, smile: 0.5, brow: -0.1, cheek: 0.9, angle: -3 },
      confident: { mouth: 0.4, smile: 0.55, brow: 0.2, cheek: 0.2, angle: 1 },
      sleepy: { mouth: -0.1, smile: 0.05, brow: -0.15, cheek: 0, angle: -2 },
      silly: { mouth: 0.6, smile: 0.7, brow: 0.25, cheek: 0.5, angle: 5 },
      confused: { mouth: -0.25, smile: 0, brow: -0.35, cheek: 0, angle: -4 },
    }[em] || { mouth: 0, smile: 0, brow: 0, cheek: 0, angle: 0 }
  }

  function updateModelPerformance() {
    if (!model?.internalModel?.coreModel) return
    const measuredAt = performance.now()
    const frameTime = Math.max(0, measuredAt - rendererLastFrameAt)
    rendererLastFrameAt = measuredAt
    rendererUpdateCount += 1
    if (voiceLifecycleActive && frameTime > 0) {
      playbackFrameTimes.push(frameTime)
      if (playbackFrameTimes.length > 2400) playbackFrameTimes.shift()
      playbackFrameWindowCount += 1
      const playbackWindowMs = measuredAt - playbackFrameWindowStartedAt
      if (playbackWindowMs >= 500) {
        playbackFpsSamples.push(playbackFrameWindowCount * 1000 / playbackWindowMs)
        playbackFrameWindowStartedAt = measuredAt
        playbackFrameWindowCount = 0
      }
    }
    if (measuredAt < visualPerformanceUntil && frameTime > 0) {
      visualFrameTimes.push(frameTime)
      if (visualFrameTimes.length > 4800) visualFrameTimes.shift()
      visualFrameWindowCount += 1
      const visualWindowMs = measuredAt - visualFrameWindowStartedAt
      if (visualWindowMs >= 500) {
        visualFpsSamples.push(visualFrameWindowCount * 1000 / visualWindowMs)
        if (visualFpsSamples.length > 1200) visualFpsSamples.shift()
        visualFrameWindowStartedAt = measuredAt
        visualFrameWindowCount = 0
      }
    }
    const measuredWindow = measuredAt - rendererUpdateWindowStartedAt
    if (measuredWindow >= 1000) {
      rendererMeasuredFps = rendererUpdateCount * 1000 / measuredWindow
      rendererUpdateCount = 0
      rendererUpdateWindowStartedAt = measuredAt
    }
    if (activityUntil && Date.now() >= activityUntil && currentActivity !== 'speaking') {
      currentActivity = 'idle'
      activityUntil = 0
      activityIndicator.className = 'activity-indicator idle'
      activityIndicator.classList.remove('active')
    }
    if (Date.now() > emotionUntil && currentActivity === 'idle') {
      // 情绪到期：尝试恢复到自然（neutral）表情；模型表情命名匹配不到时
      // 重置回默认表情，避免任何表情被应用后永久卡住（如大肥鱼）
      // ★ 2026-10-24：先看「任务状态」钉住的表情是否还在有效期内——在期内一律不动它
      //   （原来是 currentEmotion !== 'neutral' 才恢复，而钉住路径恰好把 currentEmotion
      //   置成 neutral，于是条件永远不成立 ⇒ 表情永久卡住、下次试演看不到变化）。
      if (phaseExpressionLock) {
        if (Date.now() < phaseExpressionLockUntil) {
          // 期内：续命，不让任何"到期"逻辑碰它
        } else {
          releasePhaseExpressionLock()
        }
      } else if (currentEmotion !== 'neutral' && lastAppliedExpressionEmotion && lastAppliedExpressionEmotion !== 'neutral') {
        const restore = expressionForEmotion('neutral')
        if (restore) {
          Promise.resolve(model.expression(restore)).catch(() => {})
        } else {
          resetModelExpression()
        }
        lastAppliedExpressionEmotion = 'neutral'
      } else if (currentEmotion !== 'neutral') {
        // 没有残留表情要收，但情绪标记还脏着（钉住期间被置过）⇒ 回正，别让它卡住后续判定
        currentEmotion = 'neutral'
      }
    }
    // ★ 参数写入已迁到 applyFrameParameters()，由 InternalModel 的 beforeModelUpdate 钩子驱动。
    //   库的每帧顺序是：motionManager.update → saveParameters → 表情/眨眼/视线/呼吸/物理/pose
    //   → coreModel.update → loadParameters。在 ticker(-50) 里写的参数要么被 motion 按权重覆盖，
    //   要么被 saveParameters 吞进下一帧基线（addParameter 型会累积到参数钳位）。
    //   自愈：钩子挂着却 500ms 没触发（事件名/版本不匹配）⇒ 当它不存在，退回 ticker，
    //   否则"表情动作全冻住"会变成新的静默故障。
    if (parameterHookModel && performance.now() - frameHookLastAt > 500) parameterHookModel = null
    if (!parameterHookModel) applyFrameParameters()
  }

  // 钩子包装：记"真的被调用过"的时刻，供上面的自愈判据使用
  function onModelUpdateHook() {
    frameHookLastAt = performance.now()
    applyFrameParameters()
  }

  // ════════════════════════════════════════════════════════════════════════
  // 2D 交互层（2026-11-10）
  // 方案：docs/桌宠交互层-2D动作与径向菜单-优化方案.md
  //
  // 结构（自上而下 = 调用顺序）：
  //   ① 配置（localStorage 直读，不碰后端白名单，见方案 §4）
  //   ② 手臂 rig 表 + 参数量程查询（两个模型参数名不同；未登记/参数不存在就整体跳过）
  //   ③ 物理：位置采样 → 低通 → 单摆积分（加速度驱手臂 / 速度驱身体倾角）
  //   ④ 抓取状态机（idle/grabbed/drag/released）+ 抓取锁 + 落地冲击
  //   ⑤ 贴地剪影（主 canvas 1/4 快照，只在抓取态采样）
  //   ⑥ 滚轮缩放（锚点锁死：pos' = k*pos - (k-1)*P）
  //   ⑦ 径向菜单（独立段落，在 pointer 事件之前）
  //
  // ⚠ 参数写入时机：**必须**在 applyFrameParameters()（beforeModelUpdate 钩子）里。
  //   不能挂 ticker —— 库的每帧顺序是 motion → saveParameters → 表情/视线/呼吸/物理
  //   → coreModel.update → loadParameters，ticker 里写的参数会被 motion 覆盖、或被
  //   saveParameters 吞进下一帧基线（见 updateModelPerformance 的注释）。
  //   方案 §2 写的"挂 ticker(-40)"是按老代码描述的，实际已于 2026-10-24 迁到钩子，
  //   这里跟随新路径，实质仍是"在 model.update 之后写、不被动作覆盖"。
  // ════════════════════════════════════════════════════════════════════════

  const petShadowLayer = document.getElementById('pet-shadow')
  const petShadowCanvas = document.getElementById('pet-shadow-canvas')
  const pieMenu = document.getElementById('pie-menu')
  const pieSvg = document.getElementById('pie-svg')
  const pieCenter = document.getElementById('pie-center')
  const pieCenterLabel = document.getElementById('pie-center-label')
  const pieSub = document.getElementById('pie-sub')
  const pieExit = document.getElementById('pie-exit')

  // ---- ① 配置 ----
  // 全部键走 localStorage 直读（方案 §4 的裁决：不为 5 个旋钮改后端白名单）。
  // 需要调参时在开发者工具里 `localStorage.setItem('pet_arm_gain','2.2')` 后重载即可。
  const PET_INTERACT_DEFAULTS = {
    pet_pose_layer_enabled: true,
    pet_grab_lock_ms: 300,
    pet_grab_shadow: 'snapshot',
    pet_grab_shadow_fps: 6,
    pet_grab_wheel_zoom: true,
    pet_grab_wheel_step: 5,
    pet_drag_physics: true,
    pet_drag_lean_gain: 0.25,
    pet_arm_physics: true,
    pet_arm_length_m: 0.14,
    pet_arm_damping: 0.30,
    pet_arm_gain: 1.9,
    pet_arm_max_ratio: 0.6,
    pet_accel_clamp: 60000,
    pet_accel_deadzone: 800,
    // ★ 2026-11-10 四次返工（用户第二次反馈"摆头还是太灵敏，恢复原来的鼠标跟随灵敏度"）：
    //   **默认关掉三层视线**，走回库原生 `model.focus()` —— 就是 M2 之前的老路径。
    //
    //   为什么"调小参数"治不好？因为两层实现的形状不同，不是幅度不同：
    //     ① 归一化：库用**圆周**（atan2 后投到单位圆，斜 45° 时横向分量只有 0.707）；
    //        我们用**矩形各自归一化**，斜向时光标一歪 x 和 y 同时打满 → 合成运动更大。
    //     ② 平滑：库是 `FocusController` 加速度限速积分器（等效 τ≈300ms，有阻尼、会提前减速）；
    //        我们是 85ms 指数平滑（贴得更死）。同样幅度，观感就是"甩"和"稳"的区别。
    //   所以只是把 gain 从 1 压到 0.75 收效有限 —— 要的是**换回同一套运动学**。
    //
    //   三层视线代码保留，想试就 localStorage 设 `pet_track_layers=1` 再刷新；
    //   那时 `pet_track_gain` / `pet_track_head_ratio` / `pet_track_smooth_ms` 才有意义。
    pet_track_layers: false,
    // 库 focus 的输入衰减：1 = 原样（默认），0.2~1 可把光标偏移按比例收缩。
    // 只有在"走库路径仍嫌甩"时才需要它，属于后备旋钮，不改默认行为。
    pet_focus_scale: 1,
    // 三层视线的整体倍率 / 头部额外收敛 / 平滑（2026-11-10 三次调参，见方案 §13）
    // 眼 = trk × gain（0.75 → 75% 量程）；头 = trk × 30 × gain × headRatio（≈ 45% 量程）
    // ⚠ 上一版是 gain=1 + headRatio 不存在 = 头满量程 ±30°，真机观感"摆头太灵敏"。
    pet_track_gain: 0.75,
    pet_track_head_ratio: 0.6,
    pet_track_smooth_ms: 85,
    pet_menu_style: 'radial',
    pet_menu_radius: 88,
    pet_menu_center: 'agent',
    // 0 = 单击即退出。⚠ 上一版是 200（长按），真机"单击没反应"，用户直接报 bug。
    pet_menu_exit_hold_ms: 0,
  }

  const petInteractConfig = (() => {
    const out = { ...PET_INTERACT_DEFAULTS }
    for (const key of Object.keys(PET_INTERACT_DEFAULTS)) {
      let raw = null
      try { raw = localStorage.getItem(key) } catch (_) { raw = null }
      if (raw === null || raw === '') continue
      const def = PET_INTERACT_DEFAULTS[key]
      if (typeof def === 'boolean') out[key] = raw === '1' || raw === 'true'
      else if (typeof def === 'number') {
        const num = Number(raw)
        if (Number.isFinite(num)) out[key] = num
      } else out[key] = raw
    }
    return out
  })()

  function petCfg(key) { return petInteractConfig[key] }

  function petPersistCfg(key, value) {
    if (!(key in PET_INTERACT_DEFAULTS)) return
    petInteractConfig[key] = value
    try { localStorage.setItem(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value)) } catch (_) {}
  }

  function clampNum(value, lo, hi) {
    const n = Number(value)
    if (!Number.isFinite(n)) return lo
    return n < lo ? lo : n > hi ? hi : n
  }

  // ---- ② 手臂 rig ----
  // 大肥鱼：Param_arm_L1..L4（肩/肘/腕/手）；Mao：ParamArmLA01-03 + ParamHandLA。
  // 参数名是"按模型猜的"，所以每次换模型都做一次存在性校验：不存在就跳过该关节，
  // 绝不盲写（盲写的后果是静默无效，看起来像"手臂坏了"却查不到原因）。
  const LIMB_RIGS = {
    'da-feiyu': {
      L: { shoulder: 'Param_arm_L1', elbow: 'Param_arm_L2', wrist: 'Param_arm_L3' },
      R: { shoulder: 'Param_arm_R1', elbow: 'Param_arm_R2', wrist: 'Param_arm_R3' },
    },
    mao: {
      L: { shoulder: 'ParamArmLA01', elbow: 'ParamArmLA02', wrist: 'ParamArmLA03' },
      R: { shoulder: 'ParamArmRA01', elbow: 'ParamArmRA02', wrist: 'ParamArmRA03' },
    },
  }

  let limbRigCache = { modelId: null, rig: null }

  function hasParameter(id) {
    try {
      const core = model?.internalModel?.coreModel
      if (!core || typeof id !== 'string' || !id) return false
      const index = core.getParameterIndex?.(id)
      return typeof index === 'number' && index >= 0
    } catch (_) { return false }
  }

  // 参数量程半径。拿不到就按 Cubism 常见 ±30 兜底。
  // 注意：两个模型的 cdi3.json 里 Meta 是空的，量程只存在于 moc3，所以必须问运行时。
  //
  // 参数量程探针。返回 { min, max, span, half }：
  //   span = max - min   ← **振幅口径**（见下方 armParamValue 的返工说明）
  //   half = min(|max|,|min|)  ← 只用于"从基线 0 往两侧还能走多远"的安全钳位
  // ⚠ Cubism 参数量程经常是**非对称**的（2026-11-10 真机实测 mao：
  //   ParamArmLA01 = -10~30、ParamArmLA02 = -20~10、ParamArmLA03 = ±30，
  //   ParamBodyAngleX = ±10），而 addParameterValueById 是**从当前值（基线≈0）累加**。
  const PARAM_RANGE_FALLBACK = { min: -30, max: 30, span: 60, half: 30 }

  function paramRange(id) {
    try {
      const core = model?.internalModel?.coreModel
      if (core && typeof id === 'string' && id) {
        const index = core.getParameterIndex?.(id)
        if (typeof index === 'number' && index >= 0) {
          const min = Number(core.getParameterMinimumValue?.(index))
          const max = Number(core.getParameterMaximumValue?.(index))
          if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
            return {
              min,
              max,
              span: max - min,
              half: Math.max(0.001, Math.min(Math.abs(max), Math.abs(min))),
            }
          }
        }
      }
    } catch (_) {}
    return { ...PARAM_RANGE_FALLBACK }
  }

  function currentLimbRig() {
    if (!model) return null
    if (limbRigCache.modelId === currentModelId) return limbRigCache.rig
    const base = LIMB_RIGS[currentModelId]
    if (!base) {
      // 未登记的模型 → 四肢层整体跳过（不猜参数名）
      limbRigCache = { modelId: currentModelId, rig: null }
      return null
    }
    const rig = { L: {}, R: {} }
    let usable = 0
    for (const side of ['L', 'R']) {
      for (const joint of ['shoulder', 'elbow', 'wrist']) {
        const id = base[side][joint]
        const ok = hasParameter(id)
        rig[side][joint] = ok ? id : ''
        if (ok) usable += 1
      }
    }
    limbRigCache = { modelId: currentModelId, rig: usable >= 2 ? rig : null }
    if (!limbRigCache.rig) {
      console.debug('[MioLive2D] 四肢层跳过：模型', currentModelId, '没有可用的手臂参数')
    }
    return limbRigCache.rig
  }

  // ---- ③ 物理状态 ----
  // 世界量纲：g = 9.8 m/s²，96dpi 下 1m ≈ 3779px → G ≈ 3.70e4 px/s²
  const ARM_G_PX = 3.70e4
  const ARM_PX_PER_M = 3779
  const ARM_THETA_MAX = (22 * Math.PI) / 180   // 极限摆角 22°（方案 §3.2 量级自检的上界）

  const phys = {
    lastAt: 0,
    lastX: 0,
    lastY: 0,
    hasLast: false,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    leanX: 0,
    leanXV: 0,
    leanY: 0,
    leanYV: 0,
    arm: { L: [{ x: 0, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }], R: [{ x: 0, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }] },
    thetaHist: [],
    posHist: [],
    breathT: 0,
    grabBias: 0,
    trkX: 0,
    trkY: 0,
    // 视线归一化的**稳定基准**（2026-11-10 三次修正）：
    // getBounds() 每帧都随呼吸/动作/物理在变，直接拿它当分母会让归一化目标自己抖，
    // 表现就是"光标不动头也在晃"——用户感知成"太灵敏"。这里对基准做慢速低通（τ=320ms）。
    basis: { cx: 0, cy: 0, halfW: 0, halfH: 0, ready: false },
  }

  // 三层视线的光标目标（stage 坐标，与 model.x/y 同坐标系）
  let cursorTrackPoint = null
  // 库 focusController 的一次性归零标记（切回三层视线时清掉残留的累加值）
  let trackFocusCleared = false
  function setTrackCursor(x, y) {
    const nx = Number(x)
    const ny = Number(y)
    if (!Number.isFinite(nx) || !Number.isFinite(ny)) return
    cursorTrackPoint = { x: nx, y: ny }
  }

  // 统一入口：把"光标位置"喂给库的视线聚焦（`pet_track_layers` 关闭时的默认路径）
  //
  // ① 可选衰减 `pet_focus_scale`（默认 1 = 原样，一行运算都不做，保证"恢复原样"是严格的）
  // ② **奇异点保护**（2026-11-10 E2E 踩到的库缺陷）：库的 `Live2DModel.focus(x, y)` 是
  //      s = px/W*2-1, r = py/H*2-1, a = atan2(r, s), focusController.focus(cos a, -sin a)
  //    光标恰好落在模型正中时 s = r = 0 ⇒ `atan2(0, 0) = 0` ⇒ 指向 (1, 0)
  //    ⇒ **桌宠会突然把头甩向正右方**（E2E 里表现为"回中心后 x 冲到 1"）。
  //    偏离中心 < 2px 时直接让 controller 看向正前方。
  function focusCursor(x, y) {
    if (!model) return
    // 中心用 getBounds() 而不是 `model.x + model.width/2`：
    // Sprite 的 width 与**可见边界**不是一回事（模型绘制区、缩放补偿都会差几十像素），
    // 用 width 算出来的中心与真实视觉中心错位，奇异点保护会打偏（E2E 实测：阈值 2px 从未命中）。
    let cx = model.x + model.width / 2
    let cy = model.y + model.height / 2
    try {
      const b = model.getBounds?.()
      if (b && b.width > 0 && b.height > 0) {
        cx = b.x + b.width / 2
        cy = b.y + b.height / 2
      }
    } catch (_) {}
    if (Math.abs(x - cx) < 5 && Math.abs(y - cy) < 5) {
      const fc = model.internalModel?.focusController
      if (fc && typeof fc.focus === 'function') {
        fc.focus(0, 0)
        return
      }
    }
    const raw = Number(petCfg('pet_focus_scale'))
    const scale = clampNum(Number.isFinite(raw) ? raw : 1, 0.2, 1)
    if (scale < 1) {
      x = cx + (x - cx) * scale
      y = cy + (y - cy) * scale
    }
    model.focus(x, y)
  }

  function resetPhysBaseline() {
    phys.hasLast = false
    phys.vx = 0
    phys.vy = 0
    phys.ax = 0
    phys.ay = 0
    phys.thetaHist.length = 0
    phys.posHist.length = 0
    // 换模型 / 换尺寸后基准必须重建，否则会在旧模型的中心上算归一化（头会偏一边）
    phys.basis.ready = false
    phys.trkX = 0
    phys.trkY = 0
  }

  // 摆角（弧度）→ 参数值。按"占量程比例"输出，不需要先标定 degPerUnit：
  // Cubism 参数不是角度，量程可能是 ±30 也可能是 ±1，用量程比例是唯一安全的口径。
  // 想更猛就调 pet_arm_gain / pet_arm_max_ratio，不用改代码。
  //
  // ★ 2026-11-10 晚返工（用户反馈"左键拖拽时手臂摆动未成功生效"，真因就是这里）：
  //   旧口径用 `min(|max|,|min|)`（=half）当分母：mao 的 ParamArmLA01 是 -10~30，
  //   half 只有 10，再乘 maxRatio 0.22 × 肩 0.55 = 1.21，输出权重 0.7 后 **实际只写入 0.85**。
  //   0.85 / 40（满量程）= 2%，而同一时刻身体倾角写的是 ±7.7 —— 手臂比身体弱 9 倍，
  //   肉眼完全看不出来，于是表现为"手臂物理根本没生效"。
  //   现在改用 **span = max - min** 当分母，并用 half 做"不越界"的安全钳位：
  //   肩峰值 ≈ 0.45×0.55×40×0.7 ≈ 6.9（占量程 17%），与身体倾角同量级、一眼可见。
  function armParamValue(angleRad, range, ratio) {
    const norm = clampNum(angleRad / ARM_THETA_MAX, -1, 1)
    if (!range) return 0
    const span = Number(range.span) > 0 ? Number(range.span) : 60
    // 侧向安全边界：往正/负各自最多走到"这一侧从 0 出发的可用量"的 90%，
    // 避免非对称量程（-10~30）被摆到 +30 顶死看起来像"卡住"。
    const dir = norm >= 0 ? Number(range.max) : -Number(range.min)
    const sideLimit = Math.max(0.001, Math.abs(dir)) * 0.9
    const raw = norm * ratio * span
    return clampNum(raw, -sideLimit, sideLimit)
  }

  // 落地冲击：松手瞬间把竖直速度差分转成角速度脉冲（限 ±6 rad/s）
  function applyReleaseImpulse(vyPxPerSec) {
    if (!petCfg('pet_arm_physics')) return
    const impulse = clampNum(-Number(vyPxPerSec || 0) * 0.004, -6, 6)
    if (!impulse) return
    for (const side of ['L', 'R']) {
      const joints = phys.arm[side]
      if (joints[0]) joints[0].v += impulse
      if (joints[2]) joints[2].v += impulse * 1.5   // 手最后甩
    }
  }

  // ---- ④ 抓取状态机 ----
  // idle ──pointerdown(hit)──> grabbed ──move>6px──> drag
  //   ↑                          │                   │
  //   └── release(350ms 回位) ── released <──pointerup─┘
  let petPose = 'idle'
  let petPoseSince = 0
  let petPoseReleaseAt = 0

  function setPetPose(next) {
    const pose = String(next || 'idle')
    if (petPose === pose) return
    petPose = pose
    petPoseSince = performance.now()
    root.dataset.petPose = pose
    if (pose === 'grabbed') startShadowSampling()
    else if (pose === 'idle') stopShadowSampling()
    if (typeof markPetActivity === 'function') markPetActivity()
  }

  // 按下即刻进入 grabbed（不等位移）—— 单击也有"被拎起来"的反应
  function enterGrabPose() {
    setPetPose('grabbed')
  }

  // 松手：进入 released，做一次 350ms 回位（带 10% 过冲，由倾角弹簧的 ζ=0.55 提供）
  function exitGrabPose(releaseVY) {
    if (petPose !== 'grabbed' && petPose !== 'drag') return
    const heldMs = performance.now() - petPoseSince
    const lockMs = Math.max(0, Number(petCfg('pet_grab_lock_ms')) || 0)
    // 抓取锁：快速点击也把姿态保持满 lockMs，否则"点一下"完全看不到被拎的反应
    const holdMs = Math.max(350, lockMs - heldMs + 350)
    petPoseReleaseAt = performance.now() + holdMs
    setPetPose('released')
    applyReleaseImpulse(releaseVY)
  }

  // ---- ⑤ 贴地剪影 ----
  // 语义澄清：这是"角色身后的暗色投影"，不是"转身看到背影"（2D 没背面素材，做不到）。
  // 方案 A：主 canvas 每 160ms 画进 1/4 尺寸离屏 canvas，靠 CSS brightness(0)+blur 变投影。
  let shadowActive = false
  let shadowLastAt = 0
  let shadowCtx = null

  function startShadowSampling() {
    const mode = String(petCfg('pet_grab_shadow') || 'off')
    if (mode === 'off' || mode === 'blob' || mode === 'twin') return
    if (!petShadowLayer || !petShadowCanvas) return
    shadowActive = true
    shadowLastAt = 0
    petShadowLayer.hidden = false
  }

  function stopShadowSampling() {
    shadowActive = false
    if (petShadowLayer) petShadowLayer.hidden = true
    if (shadowCtx && petShadowCanvas) {
      try { shadowCtx.clearRect(0, 0, petShadowCanvas.width, petShadowCanvas.height) } catch (_) {}
    }
  }

  function maybeSnapshotShadow(now) {
    if (!shadowActive || !model || !canvas) return
    const fps = clampNum(Number(petCfg('pet_grab_shadow_fps')) || 6, 2, 15)
    if (now - shadowLastAt < 1000 / fps) return
    shadowLastAt = now
    // 1/4 物理像素分辨率：CSS 再拉伸回 100%，单帧 <3ms
    const w = Math.max(1, Math.round(canvas.width / 4))
    const h = Math.max(1, Math.round(canvas.height / 4))
    if (petShadowCanvas.width !== w || petShadowCanvas.height !== h) {
      petShadowCanvas.width = w
      petShadowCanvas.height = h
      shadowCtx = null
    }
    if (!shadowCtx) {
      try { shadowCtx = petShadowCanvas.getContext('2d') } catch (_) { shadowCtx = null }
    }
    if (!shadowCtx) return
    try {
      shadowCtx.clearRect(0, 0, w, h)
      // ⚠ 必须在**同一帧的渲染之后**读 WebGL canvas，否则 drawing buffer 已被清空。
      //   挂钩点在 app.render() 之后（见 hookShadowSampling），不是 rAF 里随便一个时刻。
      shadowCtx.drawImage(canvas, 0, 0, w, h)
    } catch (_) {}
  }

  // 快照必须发生在**渲染之后、同一帧内**（WebGL 的 drawing buffer 一旦 composite 就清空）。
  // ⚠ 不能靠覆盖 app.render：Application 在**构造时**就把 this.render 挂成了 ticker 回调
  //   （PIXI v7 存的是当时取到的方法引用），事后覆盖实例属性对 ticker 完全无效 ——
  //   实测症状是"剪影层可见但永远是空白"。
  //   改成注册一个优先级更靠后的 ticker 回调：PIXI 按 priority **降序**执行，
  //   Application 的 render 用 LOW(-25)，这里用 -60 保证排在它后面。
  function hookShadowSampling() {
    if (!app || !app.ticker || app.__mioShadowHooked) return
    app.__mioShadowHooked = true
    app.ticker.add(() => {
      try { maybeSnapshotShadow(performance.now()) } catch (_) {}
    }, undefined, -60)
  }


  // ---- ⑥ 滚轮缩放（锚点锁死）----
  // 后端 desktop_pet_live2d.py 的 resize_window() 以窗口中心为锚；Electron 下窗口是
  // 覆盖全桌面的透明大画布、大小由 fitModel() 决定，所以补偿直接改 settings.position_*。
  // 推导（position 是左上角语义，w 也随 k 变）：
  //   要让光标下的点 P 在缩放前后落在同一表面点 → pos' = k*pos - (k-1)*P
  //   方案 §3.6 写的是 pos - (k-1)*d（中心锚写法），那是"只挪中心"的近似；
  //   按左上角语义严格推导会多出一项 (k-1)*w/2，这里用严格式（见测试的数值断言）。
  let wheelZoomCommitTimer = null
  // 滚轮缩放的本地宽限期：期间 applySettings 不得覆盖面尺寸（否则 5s 轮询把刚滚的值弹回去）
  let localSizeLockUntil = 0
  let localSizePercent = 0

  // ★ 位置锁定（2026-11-10 晚，修"滚轮缩放时位置不断闪移"）：
  //   applySettings 每次被调用（5s 轮询 / settings_changed 广播）都会在末尾 fitModel()，
  //   而 fitModel 用 settings.position_* 重算 model.x/y。滚轮或拖动刚刚改了模型位置、
  //   但 PATCH 还没落地时，轮询带回的是**旧位置** ⇒ 模型被弹回去；下一格滚轮又从旧值
  //   算锚点 ⇒ 再弹出去。一来一回就是用户看到的"位置不断闪移"。
  //   和 localSizeLock 同一套思路：本地刚写过的位置，在宽限期内以本地为准。
  let localPosLockUntil = 0
  let localPosX = 0
  let localPosY = 0

  function lockLocalPosition(x, y, ms = 2500) {
    if (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) return
    localPosX = Math.round(Number(x))
    localPosY = Math.round(Number(y))
    localPosLockUntil = Date.now() + ms
  }

  // 用**活模型**反推左上角（屏幕坐标），不用 settings.position_*：
  // 抓起后拖动时 settings 还是拖动前的旧值，拿它当锚点会让模型瞬移。
  function currentModelBox() {
    const virtual = desktopState.bounds || { x: 0, y: 0 }
    const target = targetSize()
    const w = Number(target.width) || 0
    const h = Number(target.height) || 0
    const vOffset = Number(settings.live2d_vertical_offset || 0)
    return {
      w,
      h,
      left: Number(model?.x || 0) - w / 2 + Number(virtual.x || 0),
      top: Number(model?.y || 0) - h / 2 - h * vOffset + Number(virtual.y || 0),
    }
  }

  // ★ 滚轮手势锚点（同一次手势内所有 notch 都从**同一个**锚点换算）：
  //   旧写法每格都以上一格的结果为基准，fitModel 的取整误差 + 位置钳位会逐格累积，
  //   表现为"越滚越偏、还在原地跳"。从固定锚点换算后，缩放路径严格单调、可逆。
  let wheelZoomAnchor = null

  function handleWheelZoom(event) {
    if (!petCfg('pet_grab_wheel_zoom')) return
    if (petPose !== 'grabbed' && petPose !== 'drag') return
    event.preventDefault()
    const step = clampNum(Number(petCfg('pet_grab_wheel_step')) || 5, 1, 20)
    const dir = event.deltaY < 0 ? 1 : event.deltaY > 0 ? -1 : 0
    if (!dir) return
    const oldPercent = clampNum(Number(settings.pet_size_percent || 150), 80, 240)
    const nextPercent = clampNum(Math.round(oldPercent + dir * step), 80, 240)
    if (nextPercent === oldPercent) return

    const virtual = desktopState.bounds || { x: 0, y: 0 }
    const cursorX = Number(event.clientX || 0) + Number(virtual.x || 0)
    const cursorY = Number(event.clientY || 0) + Number(virtual.y || 0)
    if (electronRuntime) {
      if (!wheelZoomAnchor) {
        const box = currentModelBox()
        wheelZoomAnchor = {
          cursorX, cursorY, percent: oldPercent, left: box.left, top: box.top,
        }
      }
      // pos' = k*pos - (k-1)*P，pos 取**手势起始时**的真实左上角（不是上一格的结果）
      const k = nextPercent / wheelZoomAnchor.percent
      settings.position_x = Math.round(k * wheelZoomAnchor.left - (k - 1) * wheelZoomAnchor.cursorX)
      settings.position_y = Math.round(k * wheelZoomAnchor.top - (k - 1) * wheelZoomAnchor.cursorY)
    }

    settings.pet_size_percent = nextPercent
    localSizePercent = nextPercent
    localSizeLockUntil = Date.now() + 2500
    if (sizeSlider) sizeSlider.value = String(nextPercent)
    if (sizeValue) sizeValue.value = `${nextPercent}%`
    if (electronRuntime) {
      // 补偿已经写进 settings，必须**先**改位置再调 fitModel：
      // fitModel 会用 settings.position_* 重算 model.x/y 并覆盖，事后打补丁一定被冲掉。
      fitModel()
      lockLocalPosition(settings.position_x, settings.position_y)
      // 自愈：若位置被 clampPositionToWorkarea / 屏幕边界夹过，实际落点会和期望不同，
      // 这时把锚点重设到真实落点，避免后续 notch 继续按错误基准累积。
      if (wheelZoomAnchor) {
        const box = currentModelBox()
        if (Math.abs(box.left - settings.position_x) > 1.5 || Math.abs(box.top - settings.position_y) > 1.5) {
          wheelZoomAnchor = {
            cursorX, cursorY, percent: nextPercent, left: box.left, top: box.top,
          }
          lockLocalPosition(box.left, box.top)
        }
      }
    } else {
      waitForBridge().then((bridge) => bridge.resize_window(nextPercent)).catch(() => {})
    }
    markPetActivity()

    window.clearTimeout(wheelZoomCommitTimer)
    wheelZoomCommitTimer = window.setTimeout(async () => {
      // 手势结束：下一格滚轮重新取锚点（从那时模型的真实位置开始）
      wheelZoomAnchor = null
      try {
        const bridge = await waitForBridge()
        await bridge.set_size(nextPercent)
      } catch (_) {}
      if (electronRuntime) {
        request('/api/companion/position', {
          method: 'PATCH',
          body: JSON.stringify({ x: settings.position_x, y: settings.position_y }),
        }).catch(() => {})
      }
    }, 140)
  }

  window.addEventListener('wheel', handleWheelZoom, { passive: false })

  // 待机动作"名字集合"（按模型缓存）。
  // 只有集合里的动作才**不算** motionBusy —— 待机是"没有具体表演"，物理叠加属于它的一部分。
  let idleNameCache = { modelId: Symbol('init'), names: new Set() }
  function idleMotionNameSet() {
    if (idleNameCache.modelId === currentModelId) return idleNameCache.names
    const names = new Set()
    const declared = String(
      modelDefinition(currentModelId)?.idleGroup
      || currentCapabilityPayload().idleGroup
      || '',
    )
    if (declared) names.add(declared)
    names.add('idle')
    names.add('Idle')
    try {
      const sem = String(semanticMotion('idle') || '')
      if (sem) names.add(sem)
    } catch (_) {}
    idleNameCache = { modelId: currentModelId, names }
    return names
  }

  // 速度估计的时间窗口（ms）：与帧率解耦的唯一旋钮（见 ③-a 处注释）
  const VEL_WIN_MS = 90

  // ---- 每帧主循环（在 applyFrameParameters 里调用）----
  function updateInteractionLayer() {
    if (!model?.internalModel?.coreModel) return
    const now = performance.now()
    let dt = phys.lastAt ? (now - phys.lastAt) / 1000 : 1 / 60
    phys.lastAt = now
    // 方案 §6：空闲降帧到 12fps 时 dt≈83ms，若按 33ms 钳制积分会"变慢"（显性变钝）。
    // 这里放宽到 50ms 并按真实 dt 积分。
    dt = clampNum(dt, 0.002, 0.05)

    // ---- ③-a 位置采样 ----
    // 用**合成位置**而不是 window.screenX：Electron 下窗口是覆盖全桌面的透明画布，
    // 拖动改的是 model.x/y，screenX 根本不变；pywebview 下窗口才真的在动。
    const px = electronRuntime
      ? Number(model.x || 0)
      : Number(window.screenX || 0) + Number(model.x || 0)
    const py = electronRuntime
      ? Number(model.y || 0)
      : Number(window.screenY || 0) + Number(model.y || 0)

    let jumped = false
    if (phys.hasLast) {
      // 传送检测：fitModel() 重算位置、换屏、轮询恢复都会让位置单帧跳很远。
      // 真实拖动要单帧 >400px（≈24000px/s）才算跳变，正常甩动不会误判。
      if (Math.hypot(px - phys.lastX, py - phys.lastY) > 400) jumped = true
    }
    if (jumped) resetPhysBaseline()
    // ★ 速度用**3 帧窗口差分**而不是单帧差分（2026-11-10 实测加）：
    //   鼠标事件与渲染帧不对齐，单帧差分会把"某帧没位移 / 某帧两倍位移"放大成
    //   1e3~1e4 px/s² 的假加速度，匀速拖动时手臂一直抖（实测 7~15°）。
    //   48ms 窗口（3 帧）足够平滑帧抖动，又不会像低通那样引入明显滞后。
    phys.posHist.push({ t: now, x: px, y: py })
    while (phys.posHist.length > 12) phys.posHist.shift()
    let ivx = 0
    let ivy = 0
    let winMs = 0
    if (!jumped && phys.posHist.length >= 2) {
      // ★ 2026-11-14：速度窗口改成**时间语义**（回看 ≥ VEL_WIN_MS），不再固定取"第 3 帧"。
      //   原写法隐含"≈60fps 时窗口 48ms"的假设：帧率一变，窗口就在 32ms(60fps) ~ 222ms(9fps)
      //   之间摆动，同一段匀速拖动算出的加速度能差 7 倍 —— 表现为高刷下手臂过度甩动、
      //   且"匀速"与"急加速"的区分度被噪声吃掉（e2e [5] 的两条断言正是测这个）。
      //   以时间为准后：60fps 取 ~6 帧、9fps 取 1~2 帧，任何帧率下输入一致。
      const tail = phys.posHist[phys.posHist.length - 1]
      let head = phys.posHist[0]
      for (let i = phys.posHist.length - 1; i >= 0; i -= 1) {
        head = phys.posHist[i]
        if (tail.t - head.t >= VEL_WIN_MS) break
      }
      const span = (tail.t - head.t) / 1000
      winMs = span * 1000
      if (span > 0.006) {
        ivx = (tail.x - head.x) / span
        ivy = (tail.y - head.y) / span
      }
    }
    phys.lastX = px
    phys.lastY = py
    phys.hasLast = true

    // ---- ③-b 微分与滤波 ----
    const prevVx = phys.vx
    const prevVy = phys.vy
    const kVel = 1 - Math.exp(-dt / 0.040)          // v 一阶低通 τ=40ms
    phys.vx += (ivx - phys.vx) * kVel
    phys.vy += (ivy - phys.vy) * kVel
    const accelClamp = Number(petCfg('pet_accel_clamp')) || 60000
    const kAcc = 1 - Math.exp(-dt / 0.090)          // a 一阶低通 τ=90ms（60ms 会把帧级抖动全放过去）
    phys.ax += (clampNum((phys.vx - prevVx) / dt, -accelClamp, accelClamp) - phys.ax) * kAcc
    phys.ay += (clampNum((phys.vy - prevVy) / dt, -accelClamp, accelClamp) - phys.ay) * kAcc

    const speed = Math.hypot(phys.vx, phys.vy)
    const accel = Math.hypot(phys.ax, phys.ay)
    // 静默阈值：噪声不许让桌宠自己摇
    const silent = speed < 200 && accel < 800

    // ---- 权限判定（方案 §3.2 三条硬规则）----
    // ⚠ **Idle 待机动作必须排除在 motionBusy 之外**（2026-11-10 真机实测踩到）：
    //   mao 这类模型会反复重播 Idle（实测每 1.5~3s 一次），若把 Idle 也算"有动作在播"，
    //   motionBusy 会恒为真 ⇒ 四肢层永久被禁用 ⇒ 手臂完全不动（等于这次改动全废）。
    //   语义上也说得通：待机动作是"没有具体表演"，物理叠加是它的一部分，不存在抢 motion。
    // ★ 2026-11-10 晚加固：原来只比对 `idleGroup` 一个字符串，而 da-feiyu 的 idleGroup 是
    //   **空串**（它的待机动作挂在语义槽 idle 上）。空串 ⇒ 恒不相等 ⇒ motionBusy 恒真
    //   ⇒ 大肥鱼的手臂物理一直是被禁用的（用户反馈的"手臂没生效"也包含这一层）。
    //   改成"名字集合"判定：声明值 + 字面 idle/Idle + 语义槽解析出的真实动作名，任一命中即算待机。
    const motionBusy = Boolean(lastMotionGroup)
      && !String(lastMotionGroup).startsWith('procedural:')
      && !idleMotionNameSet().has(String(lastMotionGroup))
      && Date.now() - lastMotionPlayedAt < 2200
    const proceduralBusy = Boolean(proceduralMotionHint)
    const phaseLocked = Boolean(phaseExpressionLock)
    // 表情/动作是"脸的主人"，脸与身体通道要让路；相位锁期间连抓取偏置都不许加
    const faceBusy = motionBusy || proceduralBusy || phaseLocked
    const grabbing = petPose === 'grabbed' || petPose === 'drag'

    // ---- ③-c 速度 → 身体倾角（弹簧阻尼，ζ=0.55 ≈ 10% 过冲）----
    if (petCfg('pet_drag_physics') && !phaseLocked) {
      const leanK = Number(petCfg('pet_drag_lean_gain')) * 0.04
      // ⚠ 上限按**参数量程**定，不按"好看的度数"定：真机实测 mao 的 ParamBodyAngleX
      //   量程只有 ±10，±25° 的目标乘 0.55 权重 = ±13.75° 会一直顶到钳位（看起来是"卡住"）。
      //   ±14 × 0.55 ≈ ±7.7°，留 2° 余量。
      const tX = silent ? 0 : clampNum(-phys.vx * leanK, -14, 14)
      const tY = silent ? 0 : clampNum(-phys.vy * leanK * 0.5, -8, 8)
      const omega = 16
      const zeta = 0.55
      phys.leanXV += (omega * omega * (tX - phys.leanX) - 2 * zeta * omega * phys.leanXV) * dt
      phys.leanX += phys.leanXV * dt
      phys.leanYV += (omega * omega * (tY - phys.leanY) - 2 * zeta * omega * phys.leanYV) * dt
      phys.leanY += phys.leanYV * dt
      const leanWeight = faceBusy ? 0.25 : 0.55
      addParameter('ParamBodyAngleX', phys.leanX, leanWeight)
      addParameter('ParamBodyAngleY', phys.leanY * 0.8, leanWeight)
      addParameter('ParamBodyAngleZ', phys.leanX * 0.3, leanWeight)
    }

    // ---- ③-d 加速度 + 重力 → 手臂单摆（三层串联）----
    const rig = currentLimbRig()
    const armEnabled = Boolean(petCfg('pet_pose_layer_enabled'))
      && Boolean(petCfg('pet_arm_physics'))
      && Boolean(rig)
      && !motionBusy
    // 诊断快照（复用同一个对象，避免每帧新建垃圾）：给 __mioPetDebug.interaction() 与 e2e 定位用
    if (!phys.debug) phys.debug = { theta: 0 }
    phys.debug.armEnabled = armEnabled
    phys.debug.motionBusy = motionBusy
    phys.debug.rigOk = Boolean(rig)
    phys.debug.silent = silent
    phys.debug.phaseLocked = phaseLocked
    phys.debug.theta = 0
    phys.debug.armOut = 0
    phys.debug.armSpan = 0
    // 采样诊断：帧计数 / dt / 当前采样点 / 是否被判为"传送" / 窗口长度。
    // 手臂不动时先看这五个值 —— 帧不在跑、采样点不变、还是被判跳变，一眼能分开。
    phys.debug.frames = (Number(phys.debug.frames) || 0) + 1
    phys.debug.dt = Number(dt.toFixed(4))
    phys.debug.px = Number(px.toFixed(1))
    phys.debug.py = Number(py.toFixed(1))
    phys.debug.jumped = jumped
    phys.debug.hist = phys.posHist.length
    phys.debug.ivx = Number(ivx.toFixed(1))
    phys.debug.winMs = Number(winMs.toFixed(1))
    phys.debug.group = String(lastMotionGroup || '')
    phys.debug.sinceSec = Number(((Date.now() - lastMotionPlayedAt) / 1000).toFixed(1))

    if (armEnabled) {
      const lengthM = Math.max(0.06, Number(petCfg('pet_arm_length_m')) || 0.14)
      const omega0 = Math.sqrt(ARM_G_PX / (lengthM * ARM_PX_PER_M))   // 0.14m → 8.4 rad/s ≈ 1.33Hz
      const zeta = clampNum(Number(petCfg('pet_arm_damping')) || 0.3, 0.05, 1)
      const gain = Number(petCfg('pet_arm_gain')) || 1.9
      // ★ 口径变更（2026-11-10 晚）：pet_arm_max_ratio 现在是"极限摆角时占**满量程 span** 的比例"。
      //   旧口径乘的是 half（非对称量程的小的一侧），实际写入量只有量程 2%，肉眼不可见。
      //   0.45 → 肩 0.45×0.55 = 0.2475 span，权重 0.7 后占量程 17%，与身体倾角同量级。
      const maxRatio = clampNum(Number(petCfg('pet_arm_max_ratio')) || 0.6, 0.05, 0.9)
      // ★ 加速度死区：鼠标事件与渲染帧不对齐，会让"匀速拖动"也产生假加速度。
      //   ⚠ 2026-11-10 晚修正：原来定 4000 px/s²，真机实测**真人拖动的低通后加速度
      //   平均只有 3.4e3**（拖 1369px/s 时实测 ax = 3423）—— 死区比信号还大，
      //   等于把手臂整条通路吃光（这就是"手臂摆动没生效"的第二层原因）。
      //   现在降到 800：帧抖动（3-frame 窗口 + 90ms 低通后只剩几百）照样被吃掉，
      //   而真实拖动的 3e3~1e4 完整通过。想更钝/更灵可调这个键。
      const accelDeadzone = Math.max(0, Number(petCfg('pet_accel_deadzone')) || 0)
      const axEff = Math.sign(phys.ax) * Math.max(0, Math.abs(phys.ax) - accelDeadzone)
      const ayEff = Math.sign(phys.ay) * Math.max(0, Math.abs(phys.ay) - accelDeadzone)
      // 表观重力：(-ax, G - ay)，屏幕 y 向下为正 → 往右猛拖，手臂往左下甩
      const gAppY = Math.max(2000, ARM_G_PX - ayEff)
      const thetaTarget = silent || phaseLocked
        ? 0
        : clampNum(Math.atan2(-axEff, gAppY) * gain, -ARM_THETA_MAX, ARM_THETA_MAX)
      if (phys.debug) phys.debug.theta = Number(thetaTarget.toFixed(4))

      // 串联滞后的目标队列（肘 60ms / 腕 120ms）
      phys.thetaHist.push({ t: now, v: thetaTarget })
      while (phys.thetaHist.length && now - phys.thetaHist[0].t > 400) phys.thetaHist.shift()
      const thetaAt = (delayMs) => {
        const at = now - delayMs
        for (let i = phys.thetaHist.length - 1; i >= 0; i -= 1) {
          if (phys.thetaHist[i].t <= at) return phys.thetaHist[i].v
        }
        return thetaTarget
      }

      // 抓取偏置缓入/缓出（300ms 时间常数）；**不写死姿态**，拎着不动时手臂自然下垂，一动就甩
      const biasGoal = grabbing && !phaseLocked ? 1 : 0
      phys.grabBias += (biasGoal - phys.grabBias) * (1 - Math.exp(-dt / 0.12))
      // 静止呼吸摆：左 2% 量程 × sin(2πt/4.2s)，右相位差 0.4s（不进积分器）
      phys.breathT += dt
      const breathL = Math.sin((phys.breathT / 4.2) * Math.PI * 2)
      const breathR = Math.sin(((phys.breathT - 0.4) / 4.2) * Math.PI * 2)

      const chain = [
        { joint: 'shoulder', delay: 0, omegaMul: 1.0, ratio: 0.55 },
        { joint: 'elbow', delay: 60, omegaMul: 1.4, ratio: 0.30 },
        { joint: 'wrist', delay: 120, omegaMul: 1.8, ratio: 0.15 },
      ]

      for (const side of ['L', 'R']) {
        const breath = side === 'L' ? breathL : breathR
        for (let i = 0; i < chain.length; i += 1) {
          const step = chain[i]
          const paramId = rig[side][step.joint]
          if (!paramId) continue
          const state = phys.arm[side][i]
          const target = thetaAt(step.delay)
          const omega = omega0 * step.omegaMul
          // a = ω²(target - x) - 2ζω·x'
          const angularAccel = omega * omega * (target - state.x) - 2 * zeta * omega * state.v
          state.v += angularAccel * dt
          state.x += state.v * dt
          // 极端帧钳制，防止数值发散把手臂甩飞。
          // 允许 1.3 倍过冲（ζ=0.30 的物理过冲是"甩出去再回来"的手感来源，截断就没味了），
          // 但**输出值**仍钳在 ±ARM_THETA_MAX（见下方 angleForOutput）。
          state.x = clampNum(state.x, -ARM_THETA_MAX * 1.3, ARM_THETA_MAX * 1.3)
          state.v = clampNum(state.v, -40, 40)

          const range = paramRange(paramId)
          // 物理摆：权重 0.70（方案 §3.2 权重表）
          // ⚠ 单摆是二阶系统，ζ=0.30 时过冲约 37%：thetaTarget 已经钳到 ±22°，
          //   但 state.x 仍会冲过头（实测 peak 25°）。输出前再钳一次 ——
          //   "宁可甩到顶，也不要袖子裂开"（方案 §3.2 美术边界）。
          const angleForOutput = clampNum(state.x, -ARM_THETA_MAX, ARM_THETA_MAX)
          const swayValue = armParamValue(angleForOutput, range, maxRatio * step.ratio)
          // 权重 0.85（2026-11-10 晚，原 0.70）：实测真人拖动的低通加速度 ax ≈ 4e3~5e3，
          // 对应摆角只有 10°（22° 是硬上限），再乘 0.70 权重后参数只动 4.7% 量程 —— 看不见。
          // 现在 0.85 权重 + gain 1.9 + maxRatio 0.6，典型拖动约 13% 量程、极限约 28%。
          addParameter(paramId, swayValue, 0.85)
          // 抓取偏置：肩 +10%、肘 -6% 量程，权重 0.85（缓入）
          if (i === 0) addParameter(paramId, 0.10 * range.span, 0.85 * phys.grabBias)
          else if (i === 1) addParameter(paramId, -0.06 * range.span, 0.85 * phys.grabBias)
          // 呼吸摆：只在肩，2% 量程
          if (i === 0) addParameter(paramId, breath * 0.02 * range.span, 0.60)
          // 诊断：记录**实际写入参数的量**（含权重），供 e2e 断言"真的动了"，
          // 而不是只断言物理角 —— 旧版正是"物理角 25° 但参数只写 0.85"才漏掉的。
          if (side === 'L' && i === 0) {
            phys.debug.armOut = Number((swayValue * 0.85).toFixed(3))
            phys.debug.armSpan = Number(range.span.toFixed(1))
          }
        }
      }
    }

    // ---- ③-e 三层视线（眼 / 头 / 身）----
    // 眼永远开（成本最低、最像活物）；头在动作/表情接管时降权让路；拖动时身归物理层。
    //
    // ⚠ 2026-11-10 晚修正（用户反馈"跟随鼠标没以前灵敏了"，实测确认不是错觉）：
    //   库原生 focus 的口径是 `updateFocus()`（cubism4.min.js），**全部 weight = 1**：
    //     addParameterValueById(ParamEyeBallX, x)        → ±1    = 100% 量程
    //     addParameterValueById(ParamAngleX, 30 * x)     → ±30   = 100% 量程
    //     addParameterValueById(ParamBodyAngleX, 10 * x) → ±10   =  33% 量程
    //   初版为了"分层别过头"写成了 eye 0.9×0.60、head 30×0.30：
    //     等于眼睛 54%、头 30%；而光标正常活动区（trkX≈0.3）更惨，只有 16% / 9%。
    //   真机观感就是"跟着鼠标走变迟钝"。现在全部回到库口径，再乘统一倍率 pet_track_gain
    //   （想更含蓄就 localStorage 设 0.6，不用改代码）。
    if (petCfg('pet_track_layers')) {
      // 库的 focusController 是"累加"式的：一旦被调过（切开关、换跟随模式）就会每帧
      // 继续 add 旧值。这里在切回三层模式的瞬间把它归零一次，否则视线会永远偏一边。
      if (!trackFocusCleared) {
        trackFocusCleared = true
        try { model.internalModel?.focusController?.focus?.(0, 0, true) } catch (_) {}
      }
    } else {
      trackFocusCleared = false
    }
    if (petCfg('pet_track_layers') && settings.live2d_follow_cursor !== false && cursorTrackPoint) {
      const bounds = model.getBounds()
      if (bounds && bounds.width > 0 && bounds.height > 0) {
        // ---- 稳定基准（2026-11-10 三次修正）----
        // 直接用 getBounds() 当分母有两个毛病：
        //   ① 呼吸/物理/动作让宽高每帧抖 ±1~3px，归一化目标跟着抖，头就一直微晃；
        //   ② idle 动作本身带位移，基准跟着飘 = 头被"带着走"。
        // 对中心与半宽做慢速低通（τ=320ms）：真实窗口移动/换尺寸仍然跟得上（<0.5s），
        // 呼吸级别的抖动被吃掉。这是"摆头太灵敏"里最容易被忽略的一半。
        const b = phys.basis
        const rawCx = bounds.x + bounds.width / 2
        const rawCy = bounds.y + bounds.height / 2
        const rawHalfW = Math.max(60, bounds.width * 0.5)
        const rawHalfH = Math.max(60, bounds.height * 0.5)
        if (!b.ready) {
          b.cx = rawCx; b.cy = rawCy; b.halfW = rawHalfW; b.halfH = rawHalfH; b.ready = true
        } else {
          const kBasis = 1 - Math.exp(-dt / 0.32)
          b.cx += (rawCx - b.cx) * kBasis
          b.cy += (rawCy - b.cy) * kBasis
          b.halfW += (rawHalfW - b.halfW) * kBasis
          b.halfH += (rawHalfH - b.halfH) * kBasis
        }
        const nx = clampNum((cursorTrackPoint.x - b.cx) / b.halfW, -1, 1)
        const ny = clampNum((cursorTrackPoint.y - b.cy) / b.halfH, -1, 1)
        const gainCfg = Number(petCfg('pet_track_gain'))
        const trackGain = clampNum(Number.isFinite(gainCfg) ? gainCfg : 0.75, 0.2, 1.6)
        // 头部额外收敛：眼球转满没人觉得夸张，头转满 30° 就是"甩头"。
        // 拆成两个键才能做到"眼睛跟手、头稳住"——只压 gain 会把眼睛一起弄木。
        const headRatio = clampNum(Number(petCfg('pet_track_head_ratio')) || 0.6, 0.15, 1)
        const smoothMs = clampNum(Number(petCfg('pet_track_smooth_ms')) || 85, 16, 200)
        const kTrack = 1 - Math.exp(-dt / (smoothMs / 1000))
        phys.trkX += (nx - phys.trkX) * kTrack
        phys.trkY += (ny - phys.trkY) * kTrack
        // 眼：跟 gain 走（默认 75% 量程）。眼球是"注意力"，弱了就像没在看。
        addParameter('ParamEyeBallX', phys.trkX * trackGain, 1.0)
        addParameter('ParamEyeBallY', -phys.trkY * trackGain, 1.0)
        // 头：库口径 30× 再乘 headRatio（默认 0.6 ⇒ 满偏 13.5°）。
        // 动作/表情占脸时再降到 0.35 —— 让路但**不完全禁用**（一刀切禁用观感像卡住）。
        const headWeight = (faceBusy ? 0.35 : 1.0) * headRatio
        addParameter('ParamAngleX', phys.trkX * 30 * trackGain, headWeight)
        addParameter('ParamAngleY', -phys.trkY * 30 * trackGain, headWeight)
        // 倾斜：库是 x*y*-30，但库的输入是 atan2 圆周归一化（x²+y²=1），
        // 我们是矩形各自归一化，(1,1) 角部会出现两倍，所以这里打 0.6。
        addParameter('ParamAngleZ', -phys.trkX * phys.trkY * 30 * trackGain, headWeight * 0.6)
        // 身：库口径 10×，同样跟 headRatio（身体甩起来比头更违和）；拖动时归物理层管
        if (!pointerDown) {
          addParameter('ParamBodyAngleX', phys.trkX * 10 * trackGain,
            (faceBusy ? 0.3 : 0.85) * headRatio)
        }
        // 探针：本帧真正写进模型的量（= 值 × 权重）。这是"用户看得见的东西"，
        // 只断言中间物理量 trkX 会漏掉"物理对了但写进去很小"的情况（2026-11-10 教训）。
        if (phys.debug) {
          phys.debug.eyeOut = Number((phys.trkX * trackGain).toFixed(3))
          phys.debug.headOut = Number((phys.trkX * 30 * trackGain * headWeight).toFixed(2))
          phys.debug.trackGain = trackGain
          phys.debug.headRatio = headRatio
          phys.debug.smoothMs = smoothMs
        }
      }
    }

    // 视线诊断探针（复用 phys.debug，无每帧新建开销）：
    // 用户反馈"跟随不如以前灵敏"时，这一组数字能一眼分出是
    // ①目标没送到（trkX 恒 0）②送到了但被 faceBusy 挡住 ③送到了但写得太弱（trkX≈1 而参数只动一点）。
    if (phys.debug) {
      phys.debug.faceBusy = faceBusy
      phys.debug.trkX = Number(phys.trkX.toFixed(3))
      phys.debug.trkY = Number(phys.trkY.toFixed(3))
      phys.debug.lookOn = Boolean(petCfg('pet_track_layers')) && settings.live2d_follow_cursor !== false
      phys.debug.hasTarget = Boolean(cursorTrackPoint)
    }

    // ---- ④-b released → idle ----
    if (petPose === 'released' && now > petPoseReleaseAt) setPetPose('idle')
  }

  // 首次拿到模型后挂钩子（换模型不用重挂：app.render 是应用级，不随模型变）
  function ensureInteractionHooks() {
    hookShadowSampling()
  }

  // 初始姿态：CSS 与剪影层都读这个属性，不给"未定义态"留空档
  root.dataset.petPose = 'idle'

  // ---- 每帧参数写入（唯一入口）----
  // 必须发生在 beforeModelUpdate：此时 motion/物理已算完，参数写入只影响本帧，
  // 随后 loadParameters() 会回滚，不会跨帧累积。
  function applyFrameParameters() {
    if (!model?.internalModel?.coreModel) return
    const emotion = emotionParameters(currentEmotion)
    setParameter('ParamMouthForm', emotion.mouth + voiceFormPerturb, 0.38)
    setParameter('ParamEyeLSmile', emotion.smile, 0.45)
    setParameter('ParamEyeRSmile', emotion.smile, 0.45)
    setParameter('ParamBrowLY', emotion.brow, 0.35)
    setParameter('ParamBrowRY', emotion.brow, 0.35)
    setParameter('ParamCheek', emotion.cheek, 0.5)
    setParameter('ParamAngleZ', emotion.angle, 0.15)
    updateProceduralMotion()
    // ★ 2D 交互层（手臂单摆 / 身体倾角 / 三层视线）挂在同一钩子里：
    //   此时 motion 与物理已算完、参数尚未 loadParameters 回滚，写入只影响本帧。
    updateInteractionLayer()

    let nextMouth = 0
    let nextFormPerturb = 0
    if (Date.now() - xzMouthAt < 350 && xzMouthLevel >= 0) {
      // 小智语音真实口型（pet-xz-audio.js 音频能量分析派发，优先于本地播放/伪随机）
      nextMouth = xzMouthLevel
    } else if (analyser && analyserData && ((currentAudio && !currentAudio.paused) || streamPlaybackActive)) {
      analyser.getByteTimeDomainData(analyserData)
      let sum = 0
      for (const value of analyserData) {
        const normalized = (value - 128) / 128
        sum += normalized * normalized
      }
      nextMouth = Math.min(1, Math.sqrt(sum / analyserData.length) * 5.2)
      // ★ 2026-10-27 口型形状联动：频谱质心（能量集中度）→ 嘴型宽/圆微扰。
      //   元音「啊/衣」能量偏高频 → 嘴型偏宽（form+）；「呜/鱼」偏低频 → 偏圆（form-）。
      //   只做 ±0.3 微扰叠加在情绪静态值上，不抢情绪表达；静音帧不扰动。
      if (analyserFreqData) {
        analyser.getByteFrequencyData(analyserFreqData)
        let wsum = 0
        let csum = 0
        for (let i = 0; i < analyserFreqData.length; i++) {
          const mag = analyserFreqData[i]
          wsum += mag
          csum += mag * i
        }
        if (wsum > 30) {
          const nyquist = (analyser.context ? analyser.context.sampleRate : 48000) / 2
          const centroidHz = (csum / wsum) * (nyquist / analyserFreqData.length)
          const norm = Math.min(1, centroidHz / 1500)
          nextFormPerturb = Math.max(-0.3, Math.min(0.3, (norm - 0.5) * 0.8))
        }
      }
    } else if (Date.now() < speakingUntil || currentActivity === 'speaking') {
      nextMouth = 0.12 + Math.abs(Math.sin(Date.now() / 95)) * 0.42
    }
    mouthLevel += (nextMouth - mouthLevel) * (nextMouth > mouthLevel ? 0.36 : 0.16)
    maxMouthLevel = Math.max(maxMouthLevel, mouthLevel)
    voiceFormPerturb += (nextFormPerturb - voiceFormPerturb) * 0.22
    setParameter('ParamMouthOpenY', mouthLevel)
    // ★ 2026-10-27 说话期间接管嘴型 EXP 开关。da-feiyu 的嘴型形变是模型自定义
    //   PARAM_EXP* 开关（表情文件=单参数 Add 混合），待机表情「08 栗子嘴」会每帧
    //   压 EXP8=-1，把嘴型锁死成栗子嘴 —— ParamMouthOpenY 动了嘴型也不变。
    //   语音播放期间每帧强制：EXP1=1（口型切换形变）+ 清零其它嘴型开关（EXP2/5/7/8）；
    //   播放停止后停止写入，表情管理器下一帧自动恢复原表情（同水印消除的拉回机制）。
    const voiceAudioActive = (currentAudio && !currentAudio.paused) || streamPlaybackActive
      || (Date.now() - xzMouthAt < 350 && xzMouthLevel > 0.05)
    if (voiceAudioActive) {
      setParameter('PARAM_EXP1', 1)
      setParameter('PARAM_EXP2', 0)
      setParameter('PARAM_EXP5', 0)
      setParameter('PARAM_EXP7', 0)
      setParameter('PARAM_EXP8', 0)
    }
    // 保持水印消除参数：表情/动作切换会重置参数，这里每帧强制拉回（无水印模型时为空表，无开销）
    if (watermarkParamMap) {
      for (const paramId in watermarkParamMap) {
        setParameter(paramId, watermarkParamMap[paramId])
      }
    }
  }

  // 把参数写入挂到 Cubism 的 beforeModelUpdate 钩子上（每次换模型重挂一次）。
  // 失败时返回 false ⇒ updateModelPerformance 里的 ticker 兜底路径仍然生效。
  function bindFrameParameterHook(internalModel) {
    if (!internalModel || typeof internalModel.on !== 'function') return false
    if (parameterHookModel === internalModel) return true
    try {
      internalModel.on('beforeModelUpdate', onModelUpdateHook)
      parameterHookModel = internalModel
      frameHookLastAt = performance.now()
      return true
    } catch (_) {
      parameterHookModel = null
      return false
    }
  }

  // 「表情即动作」：大肥鱼这类没有 motion3.json 的模型，能力清单把表情登记成 kind:'expression'，
  // 选中/命中时直接播放表情（否则界面的「动作」下拉对它永远是空的，只能写死程序化摆头）。
  function motionIsExpression(name) {
    const entry = (currentCapabilityPayload().motions || [])
      .find((item) => String(item?.name || '') === String(name))
    return String(entry?.kind || '') === 'expression'
  }

  function playMotion(group, index, { force = false } = {}) {
    if (!model || !group) return false
    const now = Date.now()
    const normalizedGroup = String(group)
    if (!force && (now - lastMotionPlayedAt < 1200 || (normalizedGroup === lastMotionGroup && now - lastMotionPlayedAt < 3500))) return false
    if (motionIsExpression(normalizedGroup)) {
      try {
        Promise.resolve(model.expression(normalizedGroup)).catch(() => {})
        lastMotionGroup = normalizedGroup
        lastMotionPlayedAt = now
        lastAppliedExpressionEmotion = normalizedGroup
        if (expressionMotionTimer) window.clearTimeout(expressionMotionTimer)
        // 3.8s 后若没有别的表情接手，回自然脸（否则"动作表情"会永久挂在脸上）
        expressionMotionTimer = window.setTimeout(() => {
          if (Date.now() - lastMotionPlayedAt < 3800) return
          if (lastAppliedExpressionEmotion !== normalizedGroup) return
          resetModelExpression()
          lastAppliedExpressionEmotion = ''
          currentEmotion = 'neutral'
        }, 4000)
        return true
      } catch (error) {
        console.debug('[MioLive2D] expression-as-motion unavailable', normalizedGroup, error)
        return false
      }
    }
    try {
      model.motion(group, Number.isInteger(index) ? index : 0, 2)
      lastMotionGroup = normalizedGroup
      lastMotionPlayedAt = now
      return true
    } catch (error) {
      console.debug('[MioLive2D] motion unavailable', group, error)
      return false
    }
  }

  function availableMotionNames() {
    const motions = currentCapabilityPayload().motions
    return motions.map((entry) => String(entry?.name || '')).filter(Boolean)
  }

  // 动作槽 → 该槽当前解析到的"动作名"。
  // ★ 2026-10-19 起两步走：**槽位名先定，再解析动作**。
  //   原来 semanticMotion(hint) 把「语义提示」直接当判据，导致 listening 只能落到 attention 槽，
  //   用户无法给"聆听"单独绑动作；现在 listen 是独立槽位，hint 只做别名兼容。
  const MOTION_SLOT_ALIAS = {
    celebrate: 'cheerful',
    concern: 'concerned',
    alert: 'alert',
    attention: 'attention',
    observe: 'observe',
    thinking: 'think',
    speaking: 'speak',
    listening: 'listen',
    touch: 'touch',
    shy: 'shy',
    idle: 'idle',
  }
  // 兜底用的名字正则（槽位与模型槽位表都为空时按语义猜）。含中文词干，
  // 否则中文命名的动作（如大肥鱼「04 脸红」）永远匹配不上。
  const MOTION_SLOT_PATTERNS = {
    cheerful: [/happy|joy|cheer|win|victory|success|tap|touch/i, /开心|龇牙|比耶|兴奋/],
    concerned: [/sad|worry|concern|down|lose|defeat|idle|wait/i, /担心|悲伤|哭|O O/],
    alert: [/alert|angry|serious|surprise|shock/i, /警觉|生气|》《|感叹/],
    attention: [/look|attention|curious|question|idle|wait/i, /注意|O嘴|问号/],
    observe: [/look|watch|observe|idle|wait/i, /观察|龇牙|流口水/],
    think: [/think|question|ponder|idle|wait/i, /思考|担心|脸黑/],
    speak: [/speak|talk|voice|mouth|idle|wait/i, /口型/],
    listen: [/attention|listen|curious|look|idle|wait/i, /聆听|》《|O O/],
    touch: [/tap|touch|click|body/i, /触碰|脸红/],
    shy: [/shy|blush|embarrass|idle|wait/i, /害羞|脸红/],
    idle: [/idle|wait|stand/i, /待机|栗子嘴/],
  }

  function motionForSlot(slotName) {
    const names = availableMotionNames()
    if (!names.length) return ''
    const slot = String(slotName || '').trim()
    if (!slot) return ''
    const slots = currentCapabilityPayload().motionSlots || {}
    const configured = settings.live2d_motion_slots?.[currentModelId]?.[slot]
    if (configured && names.includes(String(configured))) return String(configured)
    if (slots[slot] && names.includes(String(slots[slot]))) return String(slots[slot])
    // 精确动作名直通：老配置/手写绑定可能直接存动作名，先认名字再走正则（避免被 idle 兜底吞掉）
    if (names.includes(slot)) return slot
    const patterns = MOTION_SLOT_PATTERNS[slot] || MOTION_SLOT_PATTERNS.idle
    return names.find((name) => patterns.some((pattern) => pattern.test(name)))
      || modelDefinition(currentModelId)?.idleGroup
      || names[0]
      || ''
  }

  function semanticMotion(hint) {
    return motionForSlot(MOTION_SLOT_ALIAS[hint] || hint)
  }

  // ★ 2026-10-24「任务状态-表情」改为直接选真实表情文件后需要的两个词表：
  //   · availableExpressionNames()：当前模型真实存在的 exp3 表情名（大小写敏感，原样返回）
  //   · EXPRESSION_SLOT_NAME_SET：老配置里的情绪槽名（neutral/gentle/...），仍走 applyEmotion
  const EXPRESSION_SLOT_NAMES = ['neutral', 'gentle', 'cheerful', 'concerned', 'serious', 'shy', 'alert']
  const EXPRESSION_SLOT_NAME_SET = new Set(EXPRESSION_SLOT_NAMES)

  function availableExpressionNames() {
    return window.MioLive2DExpression.expressionNames(currentCapabilityPayload().expressions)
  }

  // 落地一张「真实表情文件」（相位绑定/试演专用）。返回是否真的交由模型执行。
  // 注意必须在 model 就绪后才调用：loadModel 期间 model 还是上一个实例。
  function applyPhaseExpressionFile(name, holdMs = 9000) {
    const expressionName = String(name || '')
    if (!expressionName || !model || typeof model.expression !== 'function') return false
    try {
      Promise.resolve(model.expression(expressionName)).catch(() => {})
    } catch (_) {
      return false
    }
    phaseExpressionLock = expressionName
    phaseExpressionLockUntil = Date.now() + Math.max(1200, Number(holdMs) || 9000)
    // 让情绪状态机让路：钉住期间它不是这张脸的主人，但仍要标一个"脏"值，
    // 好让下面 tick 里的到期判定认得出"该恢复了"。
    lastAppliedExpressionEmotion = expressionName
    return true
  }

  // 钉住到期 → 回自然脸（并清锁）。只由 tick 调用一次/到期时一次。
  function releasePhaseExpressionLock() {
    if (!phaseExpressionLock) return
    const released = phaseExpressionLock
    phaseExpressionLock = ''
    phaseExpressionLockUntil = 0
    if (lastAppliedExpressionEmotion === released) lastAppliedExpressionEmotion = ''
    currentEmotion = 'neutral'
    if (!model) return
    const restore = expressionForEmotion('neutral')
    if (restore) Promise.resolve(model.expression(restore)).catch(() => {})
    else resetModelExpression()
  }

  // 模型换了以后，老绑定可能指向已经不存在的表情。静默失败最坑（"选了但没反应"），
  // 所以攒齐一轮去抖后回传一条说明给设置页（同一轮只报一次，避免 2s 重发刷屏）。
  let pendingPhaseSlotIssue = ''
  let phaseSlotIssueAgentId = ''
  let phaseSlotIssueModelId = ''
  let phaseSlotIssueTimer = 0
  function schedulePhaseSlotIssueReport(agentId, modelId) {
    if (agentId === 'phase-preview') return   // 试演不落库，不打扰
    phaseSlotIssueAgentId = agentId || ''
    phaseSlotIssueModelId = modelId || ''
    window.clearTimeout(phaseSlotIssueTimer)
    phaseSlotIssueTimer = window.setTimeout(() => {
      const message = pendingPhaseSlotIssue
      if (!message) return
      pendingPhaseSlotIssue = ''
      fetch('/api/companion/live2d/phase-slots/invalid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_id: phaseSlotIssueAgentId, model_id: phaseSlotIssueModelId, message }),
      }).catch(() => {})
    }, 1500)
  }

  function expressionForEmotion(emotion) {
    const cap = currentCapabilityPayload()
    const names = window.MioLive2DExpression.expressionNames(cap.expressions)
    const configured = settings.live2d_expression_slots?.[currentModelId]?.[emotion]
    if (configured && names.includes(String(configured))) return String(configured)
    const capSlot = cap.expressionSlots?.[emotion]
    if (capSlot && names.includes(String(capSlot))) return String(capSlot)
    return window.MioLive2DExpression.selectExpression(cap.expressions, emotion)
  }

  // 本地情绪扫描（后端 emotion 兜底）：从小智回复/上下文文本识别"哭/笑/生气/害羞"等指令
  function localInferEmotion(text) {
    const t = String(text || '')
    if (/(哭|泪|呜呜|想哭|难过|伤心|抽泣)/.test(t)) return 'concerned'
    if (/(生气|气死|凶|发火|愤怒|恼怒)/.test(t)) return 'serious'
    if (/(害羞|脸红|羞涩|不好意思)/.test(t)) return 'shy'
    if (/(开心|高兴|哈哈|嘿嘿|笑|好耶)/.test(t)) return 'cheerful'
    if (/(温柔|轻柔|抱抱|哄|抱一下)/.test(t)) return 'gentle'
    return ''
  }

  // 情绪 → 语义动作（供 speak/视觉气泡触发动作联动）
  const EMOTION_MOTION_HINT = {
    concerned: 'concern',
    cheerful: 'celebrate',
    serious: 'alert',
    shy: 'shy',
    gentle: 'touch',
  }

  // 说话文本到达：应用情绪 + 触发情绪动作
  function applySpeakEmotionAndMotion(text, emotion) {
    let effective = String(emotion || 'neutral').toLowerCase()
    const local = localInferEmotion(text)
    if (local && (effective === 'neutral' || effective === 'gentle')) effective = local
    applyEmotion(effective, Math.max(6000, text.length * 180))
    const hint = EMOTION_MOTION_HINT[effective]
    if (hint) {
      const group = semanticMotion(hint)
      const idleGroup = semanticMotion('idle')
      if (group && group !== idleGroup) playMotion(group, undefined, { force: true })
    }
    return effective
  }

  function applyModelExpression(emotion) {
    const expression = expressionForEmotion(emotion)
    if (!expression || !model?.expression) return false
    try {
      Promise.resolve(model.expression(expression)).catch(() => {})
      return true
    } catch (_) {
      return false
    }
  }

  // 表情恢复兜底：重置到模型默认表情（清除当前应用的表达式）。
  // 用于"情绪/预览表情找不到匹配的自然表情"时，防止表情永久卡住。
  function resetModelExpression() {
    const internal = model?.internalModel
    const manager = internal?.expressionManager
    if (manager && typeof manager.resetExpression === 'function') {
      try { manager.resetExpression() } catch (_) {}
    }
  }

  function applyEmotion(emotion, durationMs = 10000) {
    const nextEmotion = String(emotion || 'neutral')
    // 需要换脸 → 先把这个相位钉住的旧脸放掉（否则新情绪被锁挡住，看起来又是"点试演没反应"）
    if (phaseExpressionLock) releasePhaseExpressionLock()
    const expressionChanged = nextEmotion !== lastAppliedExpressionEmotion
    currentEmotion = nextEmotion
    emotionUntil = Date.now() + Math.max(2000, Number(durationMs || 10000))
    if (expressionChanged && applyModelExpression(currentEmotion)) {
      lastAppliedExpressionEmotion = currentEmotion
    }
  }

  function handleVisualEvent(event) {
    if (!event) return
    lastVisualEvent = { ...event }
    const emotion = String(event.emotion || 'gentle')
    const importance = Math.max(0, Math.min(1, Number(event.importance || 0)))
    currentActivity = 'observing'
    const visualDuration = Math.max(2500, 2500 + importance * 4500)
    activityUntil = Date.now() + visualDuration
    startVisualPerformanceWindow(visualDuration)
    // 显式情绪（visual 事件/Agent 表情）本来就要换脸：
    // 锁在场时先放掉，否则同名情绪会被 applyEmotion 的"同名不重播"吞掉
    if (phaseExpressionLock) releasePhaseExpressionLock()
    applyEmotion(emotion, Math.max(4000, 4500 + importance * 5500))
    const motionHint = String(event.motion_hint || 'observe')
    const motionGroup = semanticMotion(motionHint)
    if (motionGroup) playMotion(motionGroup)
    else startProceduralMotion(motionHint, importance)
  }

  function handleForegroundChanged(event) {
    const title = String(event?.title || '').trim()
    lastForegroundTitle = title
    if (!title || ['speaking', 'responding'].includes(currentActivity)) return
    const now = Date.now()
    if (title === lastHandledForegroundTitle && now - lastForegroundHandledAt < 5000) return
    lastHandledForegroundTitle = title
    lastForegroundHandledAt = now
    currentActivity = 'observing'
    activityUntil = Date.now() + 2200
    startVisualPerformanceWindow(2200)
    if (!availableMotionNames().length) startProceduralMotion('attention', 0.35)
  }

  function applyActivity(activity) {
    if (!activity) return
    const revision = Number(activity.revision || 0)
    if (revision && revision === activityRevision) return
    if (revision) activityRevision = revision
    currentActivity = String(activity.state || 'idle')
    activityUntil = currentActivity === 'idle'
      ? 0
      : Date.now() + Math.max(500, Number(activity.remaining_ms || 5000))
    activityIndicator.className = `activity-indicator ${currentActivity}`
    activityIndicator.classList.toggle('active', currentActivity !== 'idle')
    activityIndicator.title = String(activity.label || 'Mio 当前状态')
    applyEmotion(activity.emotion || 'neutral', Number(activity.remaining_ms || 6000))
  }

  // ---- 跨 Agent 总线：统一 phase → 桌宠"脸"的映射（桌宠只认 phase） ----
  const PHASE_LABELS = {
    idle: '待机', planning: '规划', thinking: '思考中', executing_tool: '执行工具',
    streaming: '回复中', waiting_input: '聆听中', voice: '说话中', complete: '完成',
    error: '出错', paused: '暂停', awaiting_approval: '待确认', heartbeat: '在线',
  }
  const PHASE_TO_ACTIVITY = {
    voice: 'speaking',
    executing_tool: 'responding',
    awaiting_approval: 'responding',
    thinking: 'responding',
    planning: 'responding',
    streaming: 'responding',
    waiting_input: 'listening',
    complete: 'idle',
    error: 'idle',
    paused: 'idle',
    heartbeat: null,
    idle: 'idle',
  }
  // phase → 动作槽（默认值）。槽位名直接对应管理界面「动作」那 11 个下拉，
  // 用户在「任务状态」区块里改的就是这一层的覆盖值（settings.live2d_phase_slots）。
  // ★ complete→开心槽 / error→担心槽 / waiting_input→独立的聆听槽（原来是借用 attention）。
  const PHASE_MOTION_SLOT = {
    planning: 'think',
    thinking: 'think',
    executing_tool: 'observe',
    streaming: 'attention',
    waiting_input: 'listen',
    awaiting_approval: 'attention',
    complete: 'cheerful',
    error: 'concerned',
  }
  // ★ 2026-10-19：phase → 情绪（表情）。此前**完全没有这条链路** —— applyAgentPhase 只改
  //   currentActivity + 动作，从不调用 applyEmotion，所以状态怎么变表情都停在进入前的样子；
  //   而 DSH 的 phase_for_facts() 只透传 tool/turn/step/todos/error，state 里也没有 emotion。
  //   取值必须落在「表情槽位词表」内（neutral/cheerful/serious/gentle/concerned/shy），
  //   否则 expressionForEmotion 找不到槽位 ⇒ 配好的表情永远不生效。
  //   voice/complete/error 之外不给值：idle/paused/heartbeat 不做表情动作，避免打断文字情绪。
  const PHASE_EMOTION = {
    planning: 'serious',
    thinking: 'serious',
    executing_tool: 'serious',
    streaming: 'gentle',
    awaiting_approval: 'concerned',
    waiting_input: 'gentle',
    complete: 'cheerful',
    error: 'concerned',
    // ★ 2026-10-24 设置页 11 行状态都要能「试演」成一张真实的脸：
    //   原来只有上面 8 个键，待机/聆听/暂停/语音/待确认 五个落回旧语义，
    //   用户看到的是"点试演，脸没变"。这里补齐，与后端 PHASE_DEFAULT_EMOTION 一一对应。
    idle: 'gentle',
    listening: 'gentle',
    paused: 'gentle',
    voice: 'gentle',
    awaiting: 'gentle',
  }

  // 相位 → 表情：这些都是"独立的 Live2D 表现"，不是旧语义，理论上永远有牌可打
  const PHASE_EXPRESSION_EMOTIONS = new Set(['gentle', 'cheerful', 'concerned', 'serious', 'shy', 'alert'])
  // 徽标开关（菜单可切换，localStorage 持久化）：默认开，仅在状态变化时短暂显示
  const agentBadgeEnabled = () => localStorage.getItem('mio_agent_badge_enabled') !== '0'

  function ensureAgentBadge() {
    let badge = document.getElementById('agent-badge')
    if (badge) return badge
    badge = document.createElement('div')
    badge.id = 'agent-badge'
    badge.style.cssText = 'position:fixed;left:0;top:0;opacity:0;transition:opacity .25s;' +
      'cursor:grab;user-select:none;z-index:9999;'
    document.body.appendChild(badge)
    // 拖动：解锁状态下可任意移动并记住位置；拖动期间暂停每帧跟随，防止被拉回
    badge.addEventListener('pointerdown', (e) => {
      if (clickThroughLocked() || !agentBadgeEnabled()) return
      e.preventDefault()
      e.stopPropagation()
      badgeDragging = true
      const rect = badge.getBoundingClientRect()
      const offX = e.clientX - rect.left
      const offY = e.clientY - rect.top
      const move = (ev) => {
        badge.style.left = `${Math.max(0, Math.min(window.innerWidth - rect.width, ev.clientX - offX))}px`
        badge.style.top = `${Math.max(0, Math.min(window.innerHeight - rect.height, ev.clientY - offY))}px`
      }
      const up = (ev) => {
        badgeDragging = false
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        const r = badge.getBoundingClientRect()
        localStorage.setItem('mio_agent_badge_manual_pos', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }))
        badge.style.cursor = 'grab'
      }
      badge.style.cursor = 'grabbing'
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
    })
    badge.addEventListener('dblclick', () => {
      // 双击恢复跟随桌宠头顶
      localStorage.removeItem('mio_agent_badge_manual_pos')
      updateAgentBadgePosition(true)
    })
    return badge
  }

  let lastAgentBadgePos = null
  let lastBadgePosAt = 0
  let badgeDragging = false
  // A2 小球：位置节流时间戳 + **最后一次拿到的百分比**。
  // 后者是"偶发丢失"的兜底：chip 因 offline/断线瞬间清空时 chips 里没有 ctx，
  // 但球应继续显示上一次的值（而不是跟着消失）。
  let lastCtxOrbPosAt = 0
  let lastCtxPct = null
  let lastCtxOrbPos = null

  // ---- 多 Agent 状态栏：每个 agent 一个状态 chip，实时并排显示 ----
  // 即插即用：注册/上线即出现；停用(enabled=false)或离线(offline)即移除。
  const agentBadgeStates = new Map()

  // ★ 2026-10-26 用户裁决（多任务徽标）：
  //   · 已完成的徽标 10 秒后自动消失 —— 完成态留着没信息量，一直挂着还挡视线；
  //   · 最多同时显示 3 个会话 —— 再多会盖住桌宠本体，也看不过来。
  const COMPLETE_CHIP_TTL_MS = 10 * 1000
  const MAX_VISIBLE_CHIPS = 3

  const AGENT_STATUS_LABELS = { online: '在线', connecting: '连接中', error: '异常', offline: '离线' }

  // ---- 插件身份色 ----
  // 优先级：**总线透传的 payload.accent** > 已见身份色缓存 > 插件注册表 manifest.bubble.accent
  // > 内置身份色表 > 无（回落默认配色）
  //
  // 为什么总线透传优先：桌宠窗口与管理页是**两个不同的 HTML 页面**，桌宠这边
  // 并没有加载 kernel/plugin-registry.js 与各插件 manifest，所以早先"从注册表
  // 读色值"的做法在桌宠窗口里永远拿到空串——气泡明明是 DSH 发的却不变蓝（实测踩过）。
  //
  // 为什么还要"已见缓存 + 内置表"（2026-10-22 补）：
  //   · 云端大肥鱼（cloud_feiyu）不是 Cordis 插件，注册表里根本没有它；
  //   · 而 **agent_image 帧不带 accent**（图上色靠 agentId 反查），
  //     所以图片气泡曾经拿不到色 → 显示成默认色而不是鲸鱼蓝。
  //   现在：任何一帧带过 accent 就记进 SEEN_AGENT_ACCENTS；
  //   纯颜色信息用内置表兜底，保证"图先到、字后到"也能立刻是鲸鱼蓝。
  const BUILTIN_AGENT_ACCENTS = {
    // 与后端 FEIYU_BUBBLE_ACCENT 同值（鲸鱼蓝），改色两边一起改
    cloud_feiyu: '#2B6CB0',
    dsh: '#4F6BED',
  }
  const SEEN_AGENT_ACCENTS = {}

  function rememberAgentAccent(agentId, accent) {
    const id = String(agentId || '')
    const color = String(accent || '')
    if (!id || !color) return
    SEEN_AGENT_ACCENTS[id] = color
  }

  function agentAccentOf(agentId, payloadAccent) {
    if (payloadAccent) {
      rememberAgentAccent(agentId, payloadAccent)
      return String(payloadAccent)
    }
    const cached = SEEN_AGENT_ACCENTS[String(agentId || '')]
    if (cached) return cached
    try {
      const reg = window.__mioPluginRegistry
      const m = reg && reg.get ? reg.get(String(agentId)) : null
      if (m && m.bubble && m.bubble.accent) return String(m.bubble.accent)
    } catch (_) {}
    const builtin = BUILTIN_AGENT_ACCENTS[String(agentId || '')]
    if (builtin) return builtin
    return ''
  }
  // 每次 render 时刷新（插件可能晚于桌宠注册）
  let AGENT_ACCENTS = {}
  function refreshAgentAccents() {
    const next = {}
    try {
      const reg = window.__mioPluginRegistry
      const ids = reg && reg.list ? reg.list() : []
      for (const id of ids) {
        const c = agentAccentOf(id, '')
        if (c) next[id] = c
      }
    } catch (_) {}
    AGENT_ACCENTS = next
  }
  refreshAgentAccents()

  // ---- A 档：交互反馈音 + 空闲自语 + 按压 Q 弹 ----
  // 三个能力都在 pet-sound.js / pet-idle-talk.js 里自足实现，这里只做**接线**：
  // 桌宠主文件不关心音色怎么合成、台词池有什么，只决定"何时触发"。

  // ★ 2026-12-15：状态音效本机快捷开关（右键 → 状态 → 状态音效）。
  //   与 ctx-meter 同族：纯本机显示/体验偏好，存 localStorage，**不写后端设置**，
  //   所以设置页的 pet_sound_enabled 仍是全局总开关，这里是桌宠窗口的"一键静音"。
  //   默认开（无键时 !=='0' 为真），与后端默认 enabled 一致；关时 petSound() 统一拦，
  //   连 phase 跳变触发的 switch/task_end/ask 等定时音效一起掐掉。
  const petSoundEnabled = () => localStorage.getItem('mio_pet_sound_enabled') !== '0'

  // 播放交互音效（尊重桌面设置开关 + 本机快捷开关 + 音量；事件级配置由 settings 下发）
  function petSound(name) {
    try {
      // 本机快捷开关在最外层拦：关掉后所有来源（相位切换/按压/交接）都不出声
      if (!petSoundEnabled()) return false
      const api = window.__mioPetSound
      if (!api) return false
      api.setEnabled(settings.pet_sound_enabled !== false)
      if (settings.pet_sound_volume !== undefined) api.setVolume(Number(settings.pet_sound_volume))
      return api.play(name)
    } catch (_) {
      return false
    }
  }

  // 按压反馈：**用动作+表情**而不是缩放形变。
  // 曾经试过改 model.scale.y 做"Q 弹"，但实测观感很怪（模型横向不变、纵向被压扁，
  // 看起来像渲染出错而非"被按扁"），且与 Live2D 自身的物理/动作系统打架。
  // 改为：点击走模型自带的 touch 动作（见 finishPointerInteraction），这里只留音效。
  function playPressBounce() {
    // 保留函数名以兼容既有调用点；视觉反馈已交给 motion，不再做形变。
    return false
  }

  // ---- 空闲表现：随机微表情节拍（M1）+ 模型台词库自语（M2）----
  // 设计原则（2026-10-19 裁决：默认保守，阈值全部走后端配置）：
  //   1) 只做"打扰不到人"的事：气泡挂着 / 正在说话 / 非 idle 活动态，一律跳过本轮；
  //   2) 表情只从模型白名单 idleExpressions 里挑，绝不随机到部件开关
  //      （尾巴消失/耳朵消失/水印消除/口型切换）——那会让它看起来像坏了；
  //   3) 复用既有的"表情即动作"通道 playMotion()：它自带 4s 后自动回自然脸，
  //      不新造一套表情生命周期，避免与 emotionUntil 的状态机打架；
  //   4) 节奏不均匀：每轮重新摇区间，长期观感是"安静很久 + 偶尔连着动两下"。
  let idleTalkTimer = null
  let idleBeatTimer = null
  let lastInteractionAt = Date.now()
  let lastActiveAgentId = ''

  function isNightHour() {
    const h = new Date().getHours()
    return h >= 23 || h < 6
  }

  // ---- 话痨程度（0-100）→ 两档节奏 ----
  // 用户只需要一条滑块，不必理解"四个秒数"。三个锚点之间线性插值：
  //   0    = 完全安静（不出声；微表情也放到 5~10 分钟一次，别像死机）
  //   0.45 = 默认（自语 6~15 分钟、微表情 30~90 秒）
  //   1    = 话痨（自语 1~2.5 分钟、微表情 8~20 秒）
  // 优先级：滑块 > 显式秒数（pet_idle_talk_*/pet_idle_beat_*，老配置兼容）> 内置默认。
  const TALK_ANCHORS = [
    { t: 0, talk: [1800, 2400], beat: [300, 600] },
    { t: 0.45, talk: [360, 900], beat: [30, 90] },
    { t: 1, talk: [60, 150], beat: [8, 20] },
  ]

  function talkativenessProfile() {
    const raw = Number(settings.pet_talkativeness)
    const hasSlider = Number.isFinite(raw)
    const t = hasSlider ? Math.max(0, Math.min(100, raw)) / 100 : 0.45
    let lo = TALK_ANCHORS[0]
    let hi = TALK_ANCHORS[TALK_ANCHORS.length - 1]
    for (let i = 0; i < TALK_ANCHORS.length - 1; i++) {
      if (t >= TALK_ANCHORS[i].t && t <= TALK_ANCHORS[i + 1].t) {
        lo = TALK_ANCHORS[i]
        hi = TALK_ANCHORS[i + 1]
        break
      }
    }
    const k = hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t)
    const mix = (a, b) => Math.round(a + (b - a) * k)
    return {
      hasSlider,
      level: Math.round(t * 100),
      silent: hasSlider && t <= 0,
      talkMin: mix(lo.talk[0], hi.talk[0]),
      talkMax: mix(lo.talk[1], hi.talk[1]),
      beatMin: mix(lo.beat[0], hi.beat[0]),
      beatMax: mix(lo.beat[1], hi.beat[1]),
    }
  }

  const RHYTHM_KEYS = [
    'pet_talkativeness',
    'pet_idle_talk_enabled', 'pet_idle_talk_min_seconds', 'pet_idle_talk_max_seconds',
    'pet_idle_beat_enabled', 'pet_idle_beat_min_seconds', 'pet_idle_beat_max_seconds',
  ]
  let rhythmSignature = null

  /** 节奏类设置真的变了才重排定时器（applySettings 每 5s 整包调用一次）。 */
  function maybeRescheduleRhythm() {
    const sig = RHYTHM_KEYS.map((k) => String(settings[k] === undefined ? '' : settings[k])).join('|')
    if (sig === rhythmSignature) return false
    rhythmSignature = sig
    scheduleIdleTalk()
    scheduleIdleBeat()
    return true
  }

  function markPetInteraction() {
    lastInteractionAt = Date.now()
    // 有交互就重置两个计时，避免"刚点完又被自言自语/表情节拍打断"
    if (idleTalkTimer) {
      window.clearTimeout(idleTalkTimer)
      idleTalkTimer = null
    }
    if (idleBeatTimer) {
      window.clearTimeout(idleBeatTimer)
      idleBeatTimer = null
    }
    scheduleIdleTalk()
    scheduleIdleBeat()
  }

  function anyAgentBusy() {
    let busy = false
    agentBadgeStates.forEach((st) => {
      if (!st || st.enabled === false || st.status === 'offline') return
      const p = String(st.phase || 'idle')
      if (p && p !== 'idle' && p !== 'complete' && p !== 'heartbeat') busy = true
    })
    return busy
  }

  // 气泡是否"可以拿来用"：只问气泡本身，不问当前活动态。
  // 长任务提醒 / 连点彩蛋要在 Agent 忙的时候也能说话，所以它们用这个；
  // 空闲自语才用 idleQuiet()（额外要求 currentActivity === 'idle'）。
  function bubbleAvailable() {
    if (settings.live2d_speech_bubble_enabled === false) return false
    if (!speechBubble?.hidden) return false
    if (Date.now() < speakingUntil) return false
    return true
  }

  // 空闲打扰门控：任一条件成立就跳过本轮（不排队、不补发）
  function idleQuiet() {
    if (!bubbleAvailable()) return true
    if (currentActivity !== 'idle') return true
    return false
  }

  // 随机换一个表情（走"表情即动作"通道：playMotion 内部 4s 后自动回自然脸）
  function playIdleExpressionBeat() {
    // ★ 2026-10-24：相位钉住的表情（任务状态绑定的 exp3 文件）在场时一律不抢。
    //   这个节拍挑的是白名单里的表情（尾巴消失/耳朵消失/水印消除…），
    //   抢在钉住的表情之前落地，用户看到的就是"切了表情却播了别的/什么都没变"。
    if (phaseExpressionLock) return false
    const cap = currentCapabilityPayload()
    const whitelist = Array.isArray(cap.idleExpressions) ? cap.idleExpressions : []
    if (!whitelist.length) return false
    const names = window.MioLive2DExpression.expressionNames(cap.expressions)
    const usable = whitelist.filter((item) => names.includes(item.name))
    if (!usable.length) return false
    let total = 0
    usable.forEach((item) => { total += item.weight })
    let roll = Math.random() * total
    let chosen = usable[usable.length - 1]
    for (const item of usable) {
      roll -= item.weight
      if (roll <= 0) { chosen = item; break }
    }
    return playMotion(chosen.name)
  }

  function scheduleIdleBeat() {
    if (settings.pet_idle_beat_enabled === false) return
    if (idleBeatTimer) window.clearTimeout(idleBeatTimer)
    const prof = talkativenessProfile()
    const minS = prof.hasSlider
      ? Math.max(8, prof.beatMin)
      : Math.max(8, Number(settings.pet_idle_beat_min_seconds) || 30)
    const maxS = prof.hasSlider
      ? Math.max(minS, prof.beatMax)
      : Math.max(minS, Number(settings.pet_idle_beat_max_seconds) || 90)
    const waitMs = (minS + Math.random() * (maxS - minS)) * 1000
    idleBeatTimer = window.setTimeout(() => {
      idleBeatTimer = null
      try {
        // 情绪表演未过期时不抢表情：Agent 的"认真/担心"优先于随机表情。
        // 相位钉住的表情同理（锁在场时 playIdleExpressionBeat 自己也会拒绝，这里再挡一道）
        if (!idleQuiet() && Date.now() >= emotionUntil && !phaseExpressionLock) playIdleExpressionBeat()
      } catch (_) {}
      scheduleIdleBeat()
    }, waitMs)
  }

  // 抽一句台词：优先模型专属台词库（quotes/<modelId>.json），失败回退旧内容池
  // scene 非空时表示"由调用方明确指定场景"（poke 被连点 / grind 长任务），
  // 台词库会严格只取该场景池；该池为空才退回普通过滤（见 pet-quotes.js pick()）。
  function pickIdleLine(scene) {
    const busy = anyAgentBusy()
    const quotes = window.__mioPetQuotes
    if (quotes && settings.pet_quotes_enabled !== false) {
      const item = quotes.pick({
        busy,
        night: isNightHour(),
        hour: new Date().getHours(),
        scene: scene || '',
        idleMs: Date.now() - lastInteractionAt,
        allowExpressions: window.MioLive2DExpression.expressionNames(currentCapabilityPayload().expressions),
      })
      if (item) {
        // 台词自带表情/动作：让"说话"和"脸上"配成一次完整表演
        // ★ 相位钉住的表情优先：台词带的随机表情不得把它顶掉（否则"选了表情，过会儿脸又变了"）
        const keepPhaseFace = Boolean(phaseExpressionLock)
        if (!keepPhaseFace && item.expression && motionIsExpression(item.expression)) playMotion(item.expression)
        else if (item.motion) {
          const group = semanticMotion(item.motion)
          if (group) playMotion(group)
        }
        return item.text
      }
    }
    // 明确场景（poke/grind）不走旧内容池：旧池没有这些语义，硬凑只会驴唇不对马嘴
    if (scene) return ''
    const legacy = window.__mioPetIdleTalk
    return legacy ? legacy.pick(busy) : ''
  }

  function scheduleIdleTalk() {
    if (settings.pet_idle_talk_enabled === false) return
    if (idleTalkTimer) window.clearTimeout(idleTalkTimer)
    // 话痨滑块优先；滑块拉到 0 = 完全安静（不排期），比"设一个巨大的秒数"更可预期
    const prof = talkativenessProfile()
    if (prof.silent) return
    // 保守档默认 6~15 分钟（后端 pet_idle_talk_* 可调；此处只是兜底）
    const minS = prof.hasSlider
      ? Math.max(30, prof.talkMin)
      : Math.max(30, Number(settings.pet_idle_talk_min_seconds) || 360)
    const maxS = prof.hasSlider
      ? Math.max(minS, prof.talkMax)
      : Math.max(minS, Number(settings.pet_idle_talk_max_seconds) || 900)
    const waitMs = (minS + Math.random() * (maxS - minS)) * 1000
    idleTalkTimer = window.setTimeout(() => {
      idleTalkTimer = null
      try {
        // 说话气泡被关掉 / 正在说话 / 非 idle → 本轮跳过，重新排期
        if (idleQuiet()) {
          scheduleIdleTalk()
          return
        }
        const text = pickIdleLine()
        // 空闲自语同样 6s 自动消失（不一直挂着；打字机节奏随 6s 收敛）
        if (text) showSpeechBubble(text, 6000, `idle-talk-${Date.now()}`)
      } catch (_) {}
      scheduleIdleTalk()
    }, waitMs)
  }

  // ================= L3-b 长任务提醒 =================
  // 同一个 agent 的同一个 phase 连续超过 LONG_TASK_MS，就提醒一次"该歇口气了"。
  // 判据用**本地** since（后端 last_phase_at 是 monotonic 秒，跨进程不可比）。
  // 只提醒一次：key = agentId|phase|since，天然去重；同一轮任务不会反复唠叨。
  const LONG_TASK_MS = 25 * 60 * 1000
  let longTaskTimer = null
  let longTaskNotified = new Set()

  function checkLongTask() {
    if (settings.pet_quotes_enabled === false) return
    if (!bubbleAvailable()) return
    const now = Date.now()
    let spoke = false
    agentBadgeStates.forEach((st, id) => {
      if (spoke || !st || st.enabled === false || st.status === 'offline') return
      const p = String(st.phase || 'idle')
      // 和 anyAgentBusy 同口径：idle/complete/heartbeat 不算"在干活"
      if (!p || p === 'idle' || p === 'complete' || p === 'heartbeat') return
      const since = Number(st.since) || 0
      if (!since || now - since < LONG_TASK_MS) return
      const key = `${id}|${p}|${since}`
      if (longTaskNotified.has(key)) return
      longTaskNotified.add(key)
      const text = pickIdleLine('grind')
      if (!text) return
      showSpeechBubble(text, 8000, `long-task-${key}`)
      spoke = true
    })
    // 防止长期运行后 Set 无界增长（任务结束后 since 变化，旧 key 已无用）
    if (longTaskNotified.size > 64) longTaskNotified = new Set()
  }

  function startLongTaskWatch() {
    if (longTaskTimer) window.clearInterval(longTaskTimer)
    longTaskTimer = window.setInterval(() => {
      try { checkLongTask() } catch (_) {}
    }, 30000)
  }

  // ================= L3-c 连点彩蛋 =================
  // 3s 窗口内累计点击：第 3 击开始"嫌弃"（脸黑 + poke 台词），
  // 第 6 击"装死"（X X 眼 + 静音 60s，期间怎么戳都不理）。
  // 关掉 pet_poke_enabled 就完全回到"每次点击都是害羞+随机一句"。
  const POKE_WINDOW_MS = 3000
  const POKE_LEVEL1 = 3
  const POKE_LEVEL2 = 6
  const POKE_DEAD_MS = 60000
  let pokeCount = 0
  let pokeLastAt = 0
  let pokeDeadUntil = 0

  /**
   * 推进连点计数。
   * @returns {0|1|2} 0=普通点击 1=嫌弃 2=装死中（本次点击不应有任何反馈）
   */
  function nextPokeLevel() {
    if (settings.pet_poke_enabled === false) return 0
    const now = Date.now()
    if (now < pokeDeadUntil) return 2
    if (now - pokeLastAt > POKE_WINDOW_MS) pokeCount = 0
    pokeLastAt = now
    pokeCount += 1
    if (pokeCount >= POKE_LEVEL2) {
      pokeCount = 0
      pokeDeadUntil = now + POKE_DEAD_MS
      return 2
    }
    return pokeCount >= POKE_LEVEL1 ? 1 : 0
  }

  /** 装死表现：X X 眼（模型有就播，没有退回严肃脸），不说话。 */
  function playPokeDeadReaction() {
    if (motionIsExpression('06 X X')) playMotion('06 X X')
    else applyEmotion('serious', POKE_DEAD_MS)
  }

  // 按压形变已移除（见 playPressBounce 注释）；保留函数名避免 ticker 报错。
  function updatePressBounce() { /* no-op：视觉反馈交给模型动作系统 */ }

  // ★ A2 上下文压力可视化（2026-10-20）：开关 + 分档。
  //   开关默认开；右键菜单「上下文占用」可关（渲染端独有，不进后端设置——
  //   与状态徽标开关同属"本机显示偏好"，存在桌宠窗口的 localStorage 里）。
  const ctxMeterEnabled = () => localStorage.getItem('mio_ctx_meter_enabled') !== '0'
  /** 0=宽裕(绿) 1=偏紧(琥珀) 2=紧张(红)：45% / 70% 两条阈值与面板提示一致。 */
  function ctxPressureLevel(pct) {
    const v = Number(pct)
    if (!Number.isFinite(v)) return 0
    if (v >= 70) return 2
    if (v >= 45) return 1
    return 0
  }

  /**
   * ★ A2 上下文占用小球（2026-10-20 三修）：**独立于 chip 的常驻元素**。
   *
   * 为什么彻底解耦（用户报障"工作状态变化时小球偶发丢失"）：
   *   前两版把小球挂在 `#agent-badge` 里、由 `renderAgentBadge()` 逐次重建，
   *   而那个函数会在多种情况下整条清空/隐藏：
   *     ① `status === 'offline'` 直接 return（网络抖一下、后端 30s 心跳判定超时、
   *        WS 重连窗口、或 `agent_status` 广播晚到）⇒ chips 为空 ⇒ 球跟着消失；
   *     ② `renderAgentBadge()` 里 `badge.replaceChildren()` 全量重建；
   *     ③ `applyAgentStatus()` 重建 state 时**没继承** `ctx_pressure` ⇒ 球也丢。
   *   现在小球是 `#ctx-orb` 这个**独立 DOM 节点**，只由本函数更新，与 chip 的增删/显隐
   *   完全无关。小球在 updateAgentBadgePosition 里跟随徽标定位，徽标整体不可见时才隐藏。
   *
   * @param {number|null} pct 上下文占用百分比；null = 没数据（保持现状或隐藏）
   */
  function renderCtxOrb(pct) {
    let orb = document.getElementById('ctx-orb')
    const show = ctxMeterEnabled() && typeof pct === 'number' && Number.isFinite(pct)
    if (!show) {
      if (orb) {
        orb.hidden = true
        // ★ 2026-12-15 修复：`.ctx-orb` 的 CSS 显式 `display:inline-flex` 会盖掉
        //   浏览器 UA 的 `[hidden]{display:none}`（实测 hidden=true 时 computed
        //   display 仍为 flex），只写 hidden 会让「隐藏上下文占用」点了没反应。
        //   必须显式写 display:none；重新开启时下方 3130-3131 会恢复 display。
        orb.style.display = 'none'
      }
      return
    }
    const box = document.getElementById('agent-badge')
    if (!orb) {
      orb = document.createElement('div')
      orb.id = 'ctx-orb'
      orb.className = 'ctx-orb'
      const num = document.createElement('b')
      num.className = 'ctx-orb-num'
      orb.appendChild(num)
      // 与徽标同一层：徽标手动拖动/自动跟随都同步（见 updateAgentBadgePosition）
      orb.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;'
      orb.addEventListener('pointerdown', (e) => {
        // 不能阻塞徽标拖动：球只是展示，点它等同点徽标空白（真拖动走徽标）
        e.stopPropagation()
      })
      document.body.appendChild(orb)
    }
    orb.hidden = false
    const lvl = ctxPressureLevel(pct)
    orb.className = `ctx-orb lv-${lvl}`
    const clamped = Math.max(0, Math.min(100, pct))
    orb.style.setProperty('--pct', String(clamped))
    // ★ 球心百分比数字（2026-10-20 用户四修：球里要有数字）。
    //   两位/三位字号不同（见 CSS [data-long]），100% 时收一档防溢出。
    if (pct >= 100) orb.dataset.full = '1'
    else delete orb.dataset.full
    if (String(Math.round(clamped)).length >= 3) orb.dataset.long = '1'
    else delete orb.dataset.long
    const num = orb.querySelector('.ctx-orb-num')
    if (num) num.textContent = `${Math.round(clamped)}%`
    orb.title = `DSH 上下文占用 ${pct}%` +
      (pct >= 70 ? '（快满了，建议 /compact 压缩上下文）' : '')
    orb.setAttribute('aria-label', `DSH 上下文占用 ${pct}%`)
    // 徽标本体若被用户关掉了，球也别单独飘着（它是徽标的附属信息）
    if (box && box.style.opacity === '0') orb.style.display = 'none'
    else orb.style.display = ''
    updateCtxOrbPosition(true)
  }

  /** 小球跟随徽标右缘：徽标在头顶居中、球贴它右侧，gap 6px。 */
  function updateCtxOrbPosition(force = false) {
    const orb = document.getElementById('ctx-orb')
    const badge = document.getElementById('agent-badge')
    if (!orb || orb.hidden || !badge) return
    const now = performance.now()
    if (!force && now - lastCtxOrbPosAt < 80) return
    lastCtxOrbPosAt = now
    // 徽标本体被关掉 / 不在 DOM 里 → 球一起收起来
    if (badge.style.opacity === '0' || !badge.isConnected) { orb.style.display = 'none'; return }
    orb.style.display = ''
    const r = badge.getBoundingClientRect()
    // ★ chip 全空时徽标宽高为 0（offline 瞬间）：此时**沿用上次算好的位置**，
    //   既不跳回左上角也不重新排列，球原地不动 —— 这是"偶发丢失"里最隐蔽的一条。
    if (!r.width || !r.height) {
      if (lastCtxOrbPos) {
        orb.style.left = `${lastCtxOrbPos.left}px`
        orb.style.top = `${lastCtxOrbPos.top}px`
      }
      return
    }
    const size = 26   // ⚠ 必须与 CSS .ctx-orb 的 width/height 一致（改一处记得改另一处）
    const gap = 6
    const margin = 4
    let left = r.right + gap
    let top = r.top + (r.height - size) / 2
    // 右边贴屏幕时翻到徽标左侧，避免球被裁掉
    if (left + size > window.innerWidth - margin) left = r.left - gap - size
    left = Math.max(margin, Math.min(window.innerWidth - size - margin, left))
    top = Math.max(margin, Math.min(window.innerHeight - size - margin, top))
    lastCtxOrbPos = { left: Math.round(left), top: Math.round(top) }
    orb.style.left = `${lastCtxOrbPos.left}px`
    orb.style.top = `${lastCtxOrbPos.top}px`
  }

  /**
   * 完成态徽标的到期重绘。
   *
   * renderAgentBadge 只在**有事件到来**时被调用，而"完成 10 秒后消失"
   * 是个纯时间条件 —— DSH 完成后就不再发心跳了，没有事件再来触发重绘，
   * 徽标会一直挂到下一个事件为止（实测可能挂几分钟）。
   * 所以这里在有完成态徽标时挂一个一次性定时器，到点重绘把它摘掉。
   */
  let badgeExpiryTimer = null
  function scheduleBadgeExpiryTick() {
    if (badgeExpiryTimer) return
    let soonest = null
    agentBadgeStates.forEach((st) => {
      if (!st || !st.doneSince) return
      const remain = COMPLETE_CHIP_TTL_MS - (Date.now() - st.doneSince)
      if (soonest === null || remain < soonest) soonest = remain
    })
    if (soonest === null) return
    badgeExpiryTimer = window.setTimeout(function () {
      badgeExpiryTimer = null
      renderAgentBadge()
    }, Math.max(200, soonest + 50))
  }

  function renderAgentBadge() {    if (!agentBadgeEnabled()) {
      const badge = document.getElementById('agent-badge')
      if (badge) badge.style.opacity = '0'
      window.__lastAgentBadgeText = ''
      return
    }
    const badge = ensureAgentBadge()
    const chips = []
    agentBadgeStates.forEach((st, id) => {
      if (!st) return
      if (st.enabled === false) return          // 停用：状态栏一并停用
      if (st.status === 'offline') return       // 离线：即插即拔，不再展示
      // ★ 2026-10-26 会话平级：plugin_self 是"插件本体"条目（如 dsh 自己），
      //   它不代表任何会话，不画徽标 —— 否则会和 dsh:<id> 的会话徽标重复。
      //   插件本体只出现在 rail / 插件市场里。
      if (st.pluginSelf) return
      // phase 全表 12 态各有专属色；连接中/异常覆盖为连接态色
      let phase = String(st.phase || 'idle')
      let label
      if (st.status === 'connecting') {
        phase = 'connecting'
        label = '连接中'
      } else if (st.status === 'error') {
        phase = 'error'
        label = '异常'
      } else {
        label = PHASE_LABELS[phase] || phase
      }
      // ★ 2026-10-26 用户裁决：「已完成的徽标 10 秒后自动消失」。
      //   完成态（complete / idle）留着没信息量，一直挂着反而挡视线。
      //   记录它**首次进入**完成态的时刻；超过 COMPLETE_CHIP_TTL_MS 就不再渲染。
      //   注意必须"首次进入"而不是每次刷新都重置 —— 心跳每 2s 补发一次，
      //   若每帧重置，这个计时器永远不会到点（和长任务提醒踩过同一个坑）。
      const isDone = phase === 'complete' || phase === 'idle'
      if (isDone) {
        if (!st.doneSince) st.doneSince = Date.now()
        if (Date.now() - st.doneSince > COMPLETE_CHIP_TTL_MS) return
      } else {
        st.doneSince = 0
      }
      chips.push({
        id, name: String(st.name || id), label, phase, accent: st.accent || '',
        // A2 上下文压力（仅进 tooltip，不占横条/徽标文字）
        ctx: typeof st.ctx_pressure === 'number' ? st.ctx_pressure : null,
        // 完成态的最后显示时刻（用于排序时把它们排后面）
        doneSince: st.doneSince || 0,
      })
    })
    // ★ 2026-10-26 用户裁决：「最多支持同时显示 3 个会话」。
    //   排序规则：**正在工作的排前面**（那是用户最关心的），
    //   完成态垫底；同组内按完成时刻/注册顺序稳定排列。
    chips.sort((a, b) => {
      const aDone = a.doneSince > 0 ? 1 : 0
      const bDone = b.doneSince > 0 ? 1 : 0
      if (aDone !== bDone) return aDone - bDone
      return 0
    })
    const visibleChips = chips.slice(0, MAX_VISIBLE_CHIPS)
    badge.replaceChildren()
    for (const chip of visibleChips) {
      const el = document.createElement('span')
      el.className = `agent-badge-chip p-${chip.phase}`
      // 插件身份色：不同来源的 Agent 用各自专属色，一眼区分谁在工作。
      // 色值优先取总线随 agent_phase 透传的 payload.accent（桌宠窗口本身
      // 不加载插件注册表），其次回落 manifest 查询。
      const accent = chip.accent || AGENT_ACCENTS[chip.id] || ''
      if (accent) {
        el.classList.add('agent-accented')
        el.style.setProperty('--agent-accent', accent)
        // ★ 2026-10-26 美化时移除 el.style.borderColor：
        //   它会把**四边**都染成身份色，把 CSS 里"胶囊描边 + 左侧身份色竖条"
        //   的设计冲掉（看起来像给每枚徽标套了个粗彩框）。
        //   身份色现在完全由 CSS 的 border-left + inset box-shadow 表达。
      }
      el.textContent = `${chip.name} · ${chip.label}`
      el.title = `${chip.name} · ${chip.label}` +
        (chip.ctx !== null ? `｜上下文 ${chip.ctx}%` : '')
      badge.appendChild(el)
    }
    // ★ A2 上下文占用小球：**已解耦**成独立节点（见 renderCtxOrb 注释）。
    //   这里只负责把最新数值喂给它；chips 为空/离线时球也不会被连带清掉。
    const ctxPct = (() => {
      let best = null
      for (const c of chips) {
        if (c.ctx === null) continue
        if (best === null || c.ctx > best) best = c.ctx
      }
      return best
    })()
    // 有值才更新；没值则**沿用上一次**（lastCtxPct），不让球因瞬时空值消失
    if (ctxPct !== null) lastCtxPct = ctxPct
    if (lastCtxPct !== null) renderCtxOrb(lastCtxPct)
    const visible = chips.length > 0
    badge.style.opacity = visible ? '1' : '0'
    if (visible) updateAgentBadgePosition(true)
    // ★ chip 全没了（offline/断线瞬间）但小球仍在 → 用徽标最后已知位置继续贴边，
    //   不能因为 `if (visible)` 跳过定位而让球停在旧坐标或消失（用户报的"偶发丢失"之一）。
    updateCtxOrbPosition(true)
    // 兼容旧引用（右键菜单重新开启徽标时恢复展示）
    window.__lastAgentBadgeText = chips.map((c) => `${c.name} · ${c.label}`).join('，')
    // 本帧之后若仍有"等待到期"的完成态徽标，续上下一跳（链式定时器，
    // 保证 10 秒到期那一刻一定会重绘一次，不依赖新事件到来）
    scheduleBadgeExpiryTick()
  }

  // 徽标定位：手动拖动位置优先；否则锚定模型头顶上方居中。锁定时不可交互。
  function updateAgentBadgePosition(force = false) {
    const badge = document.getElementById('agent-badge')
    if (!badge || !model) return
    // 锁定桌宠时徽标不可交互（跟随头顶仅展示）；解锁后可拖动
    badge.style.pointerEvents = clickThroughLocked() ? 'none' : 'auto'
    // 拖动期间不参与每帧定位，避免把徽标拉回旧位置
    if (badgeDragging || !agentBadgeEnabled() || badge.style.opacity === '0') return
    // 节流：ticker 每帧调用，getBounds 是全模型遍历重操作；
    // 80ms 节流（≈12Hz）跟随足够，显隐/手动复位场景用 force 立即刷新
    const now = performance.now()
    if (!force && now - lastBadgePosAt < 80) return
    lastBadgePosAt = now
    let manual = null
    try {
      const saved = localStorage.getItem('mio_agent_badge_manual_pos')
      if (saved) manual = JSON.parse(saved)
    } catch (_) {}
    let bounds = null
    try { bounds = model.getBounds() } catch (_) {}
    const valid = bounds && bounds.width > 0 && bounds.height > 0
    if (manual && typeof manual.left === 'number' && typeof manual.top === 'number') {
      lastAgentBadgePos = { left: manual.left, top: manual.top }
    } else if (valid) {
      const rect = badge.getBoundingClientRect()
      const margin = 6
      const badgeW = Math.max(rect.width, 30)
      const badgeH = Math.max(rect.height, 18)
      const left = Math.max(
        margin,
        Math.min(window.innerWidth - badgeW - margin, bounds.x + bounds.width / 2 - badgeW / 2),
      )
      const top = Math.max(
        margin,
        Math.min(window.innerHeight - badgeH - margin, bounds.y - badgeH - 4),
      )
      lastAgentBadgePos = { left: Math.round(left), top: Math.round(top) }
    } else if (!lastAgentBadgePos) {
      return
    }
    badge.style.left = `${lastAgentBadgePos.left}px`
    badge.style.top = `${lastAgentBadgePos.top}px`
    // ★ 徽标动了 → 小球同步（它是独立节点，不随徽标 DOM 一起移动）
    updateCtxOrbPosition()
  }

  // 只展示"工作中"的细分状态；连接/断连/待机/完成等不打扰
  const WORK_PHASES = new Set([
    'voice', 'thinking', 'planning', 'executing_tool', 'streaming', 'waiting_input', 'awaiting_approval',
  ])

  function applyAgentPhase(payload) {
    if (!payload) return
    const agentId = String(payload.agent_id || '')
    // B3 试演事件：只驱动身体（动作/表情/音效），**不进**徽标状态表、不污染
    // lastActiveAgentId（否则会留一个常驻「试演」徽标、下次真 agent 心跳误响"换人"音）。
    const previewOnly = agentId === 'phase-preview'
    const phase = String(payload.phase || 'idle')
    const agentName = String(payload.agent_name || payload.agent_id || 'Agent')
    const active = Boolean(payload.active)
    // 实时刷新对应 agent 的状态 chip（多 agent 各自更新，互不覆盖）
    let prevPhaseBefore = ''
    if (agentId && !previewOnly) {
      const prev = agentBadgeStates.get(agentId) || {}
      prevPhaseBefore = String(prev.phase || '')
      agentBadgeStates.set(agentId, {
        // ★ 2026-10-26 用户裁决两连的最终解法：
        //   「徽标前面的 DSH 显示成当前工作区名称」+「右侧插件状态栏和插件市场
        //   插件名称不一致」—— 其实是想分别控制两个字段：
        //     · agent.name      插件身份，必须恒为清单里的名字（rail/市场读它）
        //     · state.badge_name 运行期工作区名，**只**用于徽标文案
        //   所以徽标优先取 badge_name，没有才回落 name。
        //   这样徽标显示「Mao-dsh-pet · 执行工具」，rail 仍显示「DSH」，两边不打架。
        name: (payload.state && payload.state.badge_name) || payload.agent_name || prev.name || agentId,
        status: prev.status || 'online',
        enabled: prev.enabled !== false,
        phase,
        active,
        // 插件身份色（总线透传，见 agentAccentOf 注释）
        accent: payload.accent || prev.accent || '',
        // L3-b：同一 phase 的**本地**起始时间（phase 变了就重置）。
        // 长任务提醒按 (agentId|phase|since) 去重，所以这个字段必须"粘住"——
        // 每次心跳都刷成 now 的话，25 分钟阈值永远到不了。
        since: prev.phase === phase ? (Number(prev.since) || Date.now()) : Date.now(),
        // A2 上下文压力：总线 state.ctx_pressure（后端 _sanitize_state 收整数百分比）。
        // 没带（老后端/边车驱动/读不到投影）→ 继承旧值，不让 tooltip 忽有忽无。
        ctx_pressure: Number.isFinite(Number(payload.state && payload.state.ctx_pressure))
          ? Number(payload.state.ctx_pressure)
          : (typeof prev.ctx_pressure === 'number' ? prev.ctx_pressure : null),
        // ★★ 2026-10-26「完成徽标 10 秒后消失」失效的真因：
        //   这里每次心跳都**重建整个状态对象**，若不带 doneSince，
        //   它每 2 秒被清成 undefined，renderAgentBadge 里又当成"刚完成"
        //   重新计时 → 10 秒永远到不了（用户实拍：完成的徽标一直不消失）。
        //   必须像 since / ctx_pressure 一样**显式继承**。
        //   phase 从完成态换成工作态时清 0（由 renderAgentBadge 负责重置）。
        doneSince: Number(prev.doneSince) || 0,
        pluginSelf: !!(payload.state && payload.state.plugin_self) || !!prev.pluginSelf,
      })
    }
    renderAgentBadge()
    scheduleBadgeExpiryTick()
    const label = PHASE_LABELS[phase] || phase
    if (active) {
      activityIndicator.title = `${agentName} · ${label}`
    }
    // A 档音效：Agent 交接（活跃者换人）时给一声"换人了"，只在真的换手时响（试演不算）
    if (active && !previewOnly && lastActiveAgentId && agentId && lastActiveAgentId !== agentId) {
      petSound('switch')
    }
    // 音效事件：提问 / 授权 / 任务结束 / 异常（只在**相位真的变化**时响，避免重复轰炸）
    if (active) {
      const prevPhase = prevPhaseBefore
      const workPhases = ['thinking', 'planning', 'executing_tool', 'streaming', 'voice']
      if (phase === 'waiting_input' && prevPhase !== 'waiting_input') petSound('ask')
      else if (phase === 'awaiting_approval' && prevPhase !== 'awaiting_approval') petSound('approval')
      else if (phase === 'error' && prevPhase !== 'error') petSound('error')
      else if ((phase === 'complete' || phase === 'idle') && workPhases.includes(prevPhase)) petSound('task_end')
    }
    if (active && agentId && !previewOnly) lastActiveAgentId = agentId
    // 多 agent 并行时，只有当前活跃者驱动桌宠"身体"（表情/动作），互不抢占
    if (!active) return
    const activity = PHASE_TO_ACTIVITY[phase]
    if (!activity) return   // heartbeat 等不改变动画
    currentActivity = activity
    activityUntil = Date.now() + (activity === 'speaking' ? 4000 : 2600)
    activityIndicator.className = `activity-indicator ${activity}`
    activityIndicator.classList.toggle('active', activity !== 'idle')

    // ★ 「相位真的变了」才算新的一次状态表现。DSH 会按 REEMIT_MS(2s) 重发同一相位，
    //   若不区分，动作去抖会把每次重发都当成新事件（要么反复重播、要么全被吞掉）。
    //   B3 试演（管理页「试演」按钮）带逐次递增的 nonce → 连点同一状态也重播。
    const faceKey = `${agentId}:${phase}:${Number(payload.nonce) || 0}`
    const phaseChanged = faceKey !== lastPhaseFaceKey
    lastPhaseFaceKey = faceKey

    // 表情：phase → 表达式。
    // override 来自管理界面「任务状态」区块：settings.live2d_phase_slots[模型][phase]
    // ★ 2026-10-24 起覆盖值有两种写法，必须先分辨：
    //   ① 真实表情文件名（新）—— 如「05 O O」「07 流口水」，直接用 model.expression() 落地；
    //   ② 情绪槽名（老配置）—— neutral/gentle/...，仍走 applyEmotion 的槽位/正则解析。
    //   没覆盖时回落 PHASE_EMOTION 的内置默认（情绪槽）。
    const phaseOverride = settings.live2d_phase_slots?.[currentModelId]?.[phase] || {}
    // 若把「05 O O」直接丢给 applyEmotion，它会当情绪名再走一遍槽位/正则解析，
    //   在 expression-utils 里必然匹配不上 ⇒ 选好的表情永远不生效。
    //   所以先把「真名」钉住：命中了就落地一次，再把 currentEmotion 留成中性，
    //   让 applyEmotion 只负责计时/兜底（防止后续文字情绪把这张脸改走）。
    const phaseExpression = String(phaseOverride.expression || '').trim()
    const modelExpressionNames = availableExpressionNames()
    const phaseExpressionIsFile = Boolean(phaseExpression) && modelExpressionNames.includes(phaseExpression)
    if (modelExpressionNames.length) {
      // 换了模型后老绑定可能指向不存在的表情：显式返回，避免用户以为"选了没反应"
      if (phaseExpression && !phaseExpressionIsFile && !EXPRESSION_SLOT_NAME_SET.has(phaseExpression)) {
        pendingPhaseSlotIssue = `${PHASE_LABELS[phase] || phase} 绑定的表情「${phaseExpression}」不在当前模型中`
        schedulePhaseSlotIssueReport(agentId, currentModelId)
      } else {
        pendingPhaseSlotIssue = ''
      }
    }
    if (phaseExpressionIsFile) {
      if (phaseChanged) {
        // 试演按一次 = 放一次，姿态要看得出来（用户会连点对比），给 6s；
        // 真实状态则要撑住这一整段状态，按住 9s 再回自然脸（期间 tick 不会回收它）。
        // ⚠ 必须在 model 就绪时才落地：模型切换/刚启动时 model 还指向上一个实例，
        //   这时调 expression() 要么报错、要么落到旧模型上 ⇒「点了试演没反应」。
        if (model?.expression) {
          applyPhaseExpressionFile(phaseExpression, previewOnly ? 6000 : 9000)
        } else if (previewOnly) {
          // 试演是有反馈按钮的操作：渲染端还没就绪就明说，别让用户干瞪眼
          previewFeedback({ kind: 'expression', expression: phaseExpression, played: false })
        }
      }
      currentEmotion = 'neutral'
      emotionUntil = Date.now() + 4200
    } else {
      const emotionSlot = String(phaseOverride.expression || PHASE_EMOTION[phase] || '')
      // ★ 2026-10-24：原来是 `Date.now() >= speakingUntil` 一刀切在相位表情上，
      //   连点「试演」时正赶上上一轮试演/说话窗口（speakingUntil 还有 4s），
      //   于是"自动表情"那一侧有时候根本不换脸。说话窗口只该拦真实回复流程，
      //   不该拦试演 previewOnly；而且换"另一个"情绪本身就等于用户要看的变化。
      const speakingWindowOpen = Date.now() < speakingUntil
      const sameFace = emotionSlot === lastAppliedExpressionEmotion && !phaseExpressionLock
      if (phaseChanged && emotionSlot && phase !== 'voice'
        && (!speakingWindowOpen || previewOnly) && (!sameFace || previewOnly)) {
        applyEmotion(emotionSlot, 4200)
      }
    }

    // 动作：槽位 → 动作名。两条判据缺一不可：
    //   1) 解析结果**等于待机动作就不要播** —— 播 idle 视觉上等于没播（原实现正是把
    //      think/observe/attention 都映射到 idle，于是 4 种工作态长得一模一样）；
    //   2) 只在相位变化时允许打断去抖（force），同相位重发一律不重播。
    const motionSlot = String(phaseOverride.motion || PHASE_MOTION_SLOT[phase] || '')
    if (motionSlot && phase !== 'voice') {
      const group = motionForSlot(motionSlot)
      const idleGroup = semanticMotion('idle')
      if (group && group !== idleGroup) playMotion(group, undefined, { force: phaseChanged })
      else startProceduralMotion(MOTION_SLOT_ALIAS[motionSlot] || motionSlot, 0.5, { force: phaseChanged })
    }
  }

  function applyAgentStatus(payload) {
    // 连接/在线/离线/停用状态变化实时刷新状态栏：即插即用（上线即出现、停用/离线即移除）
    if (!payload) return
    // 插件总线增量同步：停用/启用 agent 时实时挂载/卸载对应插件
    try {
      if (window.__mioPluginBus && payload.enabled !== undefined) {
        window.__mioPluginBus.setAgentEnabled(payload.agent_id, payload.enabled !== false)
      }
    } catch (_) {}
    const agentId = String(payload.agent_id || '')
    const status = String(payload.status || 'offline')
    const agentName = String(payload.agent_name || payload.agent_id || 'Agent')
    if (agentId) {
      const prev = agentBadgeStates.get(agentId) || {}
      agentBadgeStates.set(agentId, {
        // ★ 2026-10-26 用户裁决两连的最终解法：
        //   「徽标前面的 DSH 显示成当前工作区名称」+「右侧插件状态栏和插件市场
        //   插件名称不一致」—— 其实是想分别控制两个字段：
        //     · agent.name      插件身份，必须恒为清单里的名字（rail/市场读它）
        //     · state.badge_name 运行期工作区名，**只**用于徽标文案
        //   所以徽标优先取 badge_name，没有才回落 name。
        //   这样徽标显示「Mao-dsh-pet · 执行工具」，rail 仍显示「DSH」，两边不打架。
        name: (payload.state && payload.state.badge_name) || payload.agent_name || prev.name || agentId,
        status,
        enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : (prev.enabled !== false),
        phase: prev.phase || 'idle',
        active: prev.active || false,
        accent: prev.accent || '',
        // 状态变更（online/offline/启用）不该重置长任务计时：phase 没变就沿用 since
        since: Number(prev.since) || Date.now(),
        // ★ A2（2026-10-20 三修）：**必须继承** ctx_pressure。
        //   漏了这一行 ⇒ 任何一次 agent_status 广播（上线/离线/启停/WS 重连）
        //   都会把已拿到的上下文压力抹掉，小球随即消失 —— 正是用户报的"偶发丢失"。
        //   agent_status 载荷里没有该字段，所以只能从 prev 继承。
        ctx_pressure: typeof prev.ctx_pressure === 'number' ? prev.ctx_pressure : null,
        // ★ 2026-10-26：与 applyAgentPhase 同理，必须继承完成态计时，
        //   否则任何一次状态广播都会把它清零（→ 完成徽标永不消失）。
        doneSince: Number(prev.doneSince) || 0,
        pluginSelf: !!(payload.state && payload.state.plugin_self) || !!prev.pluginSelf,
      })
    }
    renderAgentBadge()
    if (payload.active) {
      activityIndicator.title = `${agentName} · ${AGENT_STATUS_LABELS[status] || status}`
    }
  }

  async function fetchAgentsSnapshot() {
    try {
      const snapshot = await request('/api/companion/agents')
      const agents = snapshot.agents || []
      // 插件总线全量同步：agent enabled → 插件挂载/卸载（即插即用，以服务端 enabled 为准）
      try {
        if (window.__mioPluginBus) window.__mioPluginBus.updateAgents(agents)
      } catch (_) {}
      // 全量同步：以服务端快照为准，停用(enabled=false)/未注册的 agent 从状态栏移除
      const next = new Map()
      for (const a of agents) {
        if (!a || !a.agent_id) continue
        const aid = String(a.agent_id)
        const phase = String(a.phase || 'idle')
        // ⚠ 全量快照会 clear() 重建 Map，如果这里不主动继承 since，
        //   每次轮询都会把长任务计时清零（阈值 25min 永远到不了）。
        const prev = agentBadgeStates.get(aid) || {}
        next.set(aid, {
          // 徽标文案优先用 badge_name（工作区名）；name 是插件身份，留给 rail/市场
          name: String((a.state && a.state.badge_name) || a.name || a.agent_id),
          status: String(a.status || 'offline'),
          enabled: a.enabled !== false,
          phase,
          active: Boolean(a.active),
          // 插件身份色：来自总线快照（插件 register 时自己声明的）
          accent: String(a.accent || ''),
          since: prev.phase === phase ? (Number(prev.since) || Date.now()) : Date.now(),
          // A2：快照的 to_dict() 带 state，同路继承 ctx_pressure（拿不到沿用本地旧值）
          ctx_pressure: Number.isFinite(Number(a.state && a.state.ctx_pressure))
            ? Number(a.state.ctx_pressure)
            : (typeof prev.ctx_pressure === 'number' ? prev.ctx_pressure : null),
          // ★ 2026-10-26：全量快照每轮重建 Map，**必须继承** doneSince，
          //   否则完成态计时被清零 → 完成徽标永不消失（用户实拍）。
          //   与 since 同一个道理（那条注释早就写过"不继承就永远到不了"，这次漏了它）。
          doneSince: prev.phase === phase ? (Number(prev.doneSince) || 0) : 0,
          pluginSelf: !!(a.state && a.state.plugin_self),
        })
      }
      agentBadgeStates.clear()
      next.forEach((value, key) => agentBadgeStates.set(key, value))
      renderAgentBadge()
      const active = snapshot.active_agent
      if (active) {
        const phase = String(active.phase || 'idle')
        const activity = PHASE_TO_ACTIVITY[phase]
        if (activity && phase !== 'heartbeat') {
          currentActivity = activity
          activityUntil = Date.now() + 2600
          activityIndicator.className = `activity-indicator ${activity}`
          activityIndicator.classList.toggle('active', activity !== 'idle')
        }
      }
    } catch (_) {}
  }

  async function applySettings(nextSettings) {
    // ★ 形象切换宽限期：PATCH /settings 之前已在途的旧 /status 响应（或晚到的 settings_changed）
    //   会把 live2d_model_id 盖回旧值，造成"切过去→闪回旧形象→再跳回来"。
    //   宽限期内（10s）只要存在**用户切换意图**（modelSwitchTarget，仅 switchModel 赋值），
    //   就强行以它为准；PATCH 完成后服务端值与之一致，这里自然不再改写。
    //   ⚠ 判据不能用 loadModel 里记的"在途目标"：真实 Electron 时序下广播先于 invoke 回包，
    //   onModelsChanged 会先 loadModel(旧) —— 那会把宽限期劫持成"锁回旧形象"。
    if (nextSettings && typeof nextSettings.live2d_model_id === 'string'
      && modelSwitchTarget && nextSettings.live2d_model_id !== modelSwitchTarget
      && Date.now() - modelSwitchAt < 10000) {
      nextSettings = { ...nextSettings, live2d_model_id: modelSwitchTarget }
    }
    const previousModel = selectedModelId()
    settings = { ...settings, ...(nextSettings || {}) }
    // ★ 滚轮缩放的本地宽限期（2026-11-10）：
    //   handleWheelZoom 先改本地 settings + fitModel 立即生效，140ms 后才把值 PATCH 到后端。
    //   这中间若 pollStatus（每 5s）带着**旧尺寸**到达，就会把尺寸和滑块一起弹回去
    //   —— 实测表现为"滚了几下，过一会儿又变回原来大小"。
    //   用和 modelSwitchTarget 同一套思路：宽限期内以本地值为准。
    if (localSizeLockUntil && Date.now() < localSizeLockUntil) {
      settings.pet_size_percent = localSizePercent
    }
    // ★ 位置的本地宽限期（2026-11-10 晚）：同 size 的道理。拖动/滚轮刚写好的位置，
    //   在 PATCH 落地前会被 5s 轮询或 settings_changed 带回的旧值覆盖，
    //   而 applySettings 末尾又必然 fitModel() ⇒ 模型被弹回旧位置（用户看到的是"位置不断闪移"）。
    if (localPosLockUntil && Date.now() < localPosLockUntil) {
      settings.position_x = localPosX
      settings.position_y = localPosY
    }
    // 节奏类设置（话痨程度/自语/微表情）变了 → 立即按新节奏重排。
    // ⚠ 必须按**值变化**判重：applySettings 每 5s 被整包调用一次，
    //   按"键存在"重排会把定时器每 5s 清零一次 ⇒ 永远等不到第一次自语。
    maybeRescheduleRhythm()
    // 后端设置变更(settings_changed)以 settings.live2d_model_id 为准，清空桌面侧覆盖，避免热切换不触发
    if (nextSettings && Object.prototype.hasOwnProperty.call(nextSettings, 'live2d_model_id')) {
      desktopSelectedModelId = ''
    }
    // 泡泡工坊：皮肤热应用（配置在 Mio「泡泡」页，settings_changed 下发）。
    // ★ 2026-10-19：**气泡与横条共用同一个皮肤**——`live2d_bubble_style` 是唯一真源，
    //   `live2d_strip_style` 降级为历史别名：只有当气泡皮肤还没被用户选过（default/空）、
    //   而横条当年选过别的皮肤时，才拿它做**一次**迁移，之后不再读写该键。
    //
    // ⚠ 2026-10-19 修「切了皮肤气泡横条都没反应」：
    //   ① 原来这一整块（皮肤 + 横条尺寸 + 音效 + 图片权重）共用一个 `try { } catch (_) {}`，
    //      任何一处抛错都被静默吞掉 —— 设置页点了没反应、控制台还一片安静。
    //      现在拆成四段各自 catch 并 console.warn，失败至少看得见。
    //   ② 真凶是**版本握手**：老缓存的 pet-bubble-styles.js 没有 applyTo，
    //      对它传数组会抛 `Cannot read properties of undefined (reading 'remove')`
    //      （数组没有 classList），随后被上面那个 catch 吞掉 ⇒ 皮肤永远套不上。
    //      故按 typeof applyTo 分支：有数组 API 就一次传两个元素，没有就逐个套。
    let unifiedSkin = ''
    try {
      const bs = window.__mioPetBubbleStyles
      const stripEl = document.getElementById('pet-strip')
      if (bs && nextSettings) {
        const hasBubble = Object.prototype.hasOwnProperty.call(nextSettings, 'live2d_bubble_style')
        const hasStrip = Object.prototype.hasOwnProperty.call(nextSettings, 'live2d_strip_style')
        unifiedSkin = hasBubble ? String(nextSettings.live2d_bubble_style || '') : ''
        if ((!unifiedSkin || unifiedSkin === 'default') && hasStrip) {
          const legacy = String(nextSettings.live2d_strip_style || '')
          if (legacy && legacy !== 'default') unifiedSkin = legacy
        }
        if (unifiedSkin) {
          try {
            if (typeof bs.applyTo === 'function') {
              bs.setStyle(unifiedSkin, [speechBubble, stripEl])
            } else {
              // 老缓存模块：只认单个元素，逐个套（气泡 + 横条），别传数组
              bs.setStyle(unifiedSkin, speechBubble)
              if (stripEl) bs.setStyle(unifiedSkin, stripEl)
            }
          } catch (err) {
            console.warn('[mio] 皮肤热应用失败（pet-bubble-styles 版本不匹配？）', err)
          }
        }
        // 全局 UI 主题：theme 皮肤据此推导调色板（主界面换主题，气泡跟着换）
        if ((Object.prototype.hasOwnProperty.call(nextSettings, 'ui_theme')
          || Object.prototype.hasOwnProperty.call(nextSettings, 'ui_theme_custom_bg')
          || Object.prototype.hasOwnProperty.call(nextSettings, 'ui_theme_custom_accent')
          || Object.prototype.hasOwnProperty.call(nextSettings, 'ui_theme_custom_ink')) && typeof bs.setUiTheme === 'function') {
          // 自定义主题：把三色一并传给皮肤模块（pet-bubble-styles 里并入 UI_THEMES.custom）；
          // 脏值由皮肤模块的 hex 校验兜底，这里不做二次校验。
          const customPalette = {
            bg: nextSettings.ui_theme_custom_bg,
            ink: nextSettings.ui_theme_custom_ink,
            accent: nextSettings.ui_theme_custom_accent,
          }
          try { bs.setUiTheme(nextSettings.ui_theme, [speechBubble, stripEl], customPalette) }
          catch (err) { console.warn('[mio] 主题联动失败', err) }
        }
      }
    } catch (err) {
      console.warn('[mio] 皮肤段异常', err)
    }
    // 横条侧状态（getStyle / localStorage）与统一皮肤对齐：
    // 独立 try —— 皮肤模块缺席时也不能连带把横条尺寸搞挂。
    if (unifiedSkin) {
      try { window.__mioPetStrip?.applyStyle?.(unifiedSkin) } catch (_) {}
    }
    // 7.6 横条个性化：默认宽度 / 行数 / 「重新启用横条」token（皮肤已并入上面统一处理）
    try {
      const stripApi = window.__mioPetStrip
      if (stripApi && nextSettings) {
        if (Object.prototype.hasOwnProperty.call(nextSettings, 'live2d_strip_width')) {
          stripApi.setDefaultWidth(Number(nextSettings.live2d_strip_width) || 0)
        }
        if (Object.prototype.hasOwnProperty.call(nextSettings, 'live2d_strip_rows')) {
          stripApi.setRows(Number(nextSettings.live2d_strip_rows) || 1)
        }
        // 「重新启用横条」：设置页下发一个一次性 token，渲染端据此清掉"用户已拒绝"的持久记忆。
        // 用 token 变化（而不是布尔值）是为了让"再点一次"也能生效；同时记住已处理过的值，
        // 避免轮询反复拿到同一个 token 时重复复位（那会让用户刚 ✕ 掉的横条又被翻回来）。
        if (Object.prototype.hasOwnProperty.call(nextSettings, 'pet_strip_reset_token')) {
          const token = String(nextSettings.pet_strip_reset_token || '')
          if (token && token !== stripResetTokenSeen) {
            stripResetTokenSeen = token
            if (typeof stripApi.resetDismissed === 'function') stripApi.resetDismissed()
          }
        }
      }
    } catch (err) {
      console.warn('[mio] 横条个性化失败', err)
    }
    // 音效事件配置（每事件开关/音量/自定义片段）
    try {
      const snd = window.__mioPetSound
      if (snd && nextSettings && Object.prototype.hasOwnProperty.call(nextSettings, 'pet_sound_events')) {
        snd.setEvents(nextSettings.pet_sound_events)
      }
    } catch (err) {
      console.warn('[mio] 音效配置失败', err)
    }
    // 图片池权重（点击随机图片按权重抽）
    try {
      const imgApi = window.__mioPetRandomImage
      if (imgApi && nextSettings && Object.prototype.hasOwnProperty.call(nextSettings, 'pet_image_weights')) {
        imgApi.setWeights(nextSettings.pet_image_weights)
      }
    } catch (err) {
      console.warn('[mio] 图片权重应用失败', err)
    }
    if (electronRuntime) {
      window.mioDesktop.setAlwaysOnTop(Boolean(settings.live2d_always_on_top ?? true))
      window.mioDesktop.setClickThroughLocked(Boolean(settings.live2d_click_through_locked))
    }
    root.classList.toggle('click-through-locked', Boolean(settings.live2d_click_through_locked))
    // ★ 桌宠不透明度（2026-10-17 交互打磨）：控制模型 alpha（10-100%）。
    //   只作用于 Live2D 模型本体，不影响气泡/徽标/横条的清晰度。
    try {
      const op = Number(settings.live2d_pet_opacity)
      if (Number.isFinite(op)) applyPetOpacity(op)
    } catch (_) {}
    updateContextMenuLabels()
    // ★「关掉气泡就隐藏」只在**开关真的从开→关发生变化**、或**当前没有活跃流式会话**时才生效
    //   （2026-10-16 修回归：流式气泡被轮询打掉）。
    //   原写法 `if (!enabled) hideSpeechBubble()` 是无条件执行，而 applySettings 会被
    //   pollStatus() 在 start() 里 await 一次、之后每 5s（非 Electron 1.8s）再调：
    //       hideSpeechBubble ← applySettings ← pollStatus ← start
    //   hideSpeechBubble 内部第一件事就是 cancelAgentStream()，于是正在播的流式气泡
    //   被轮询直接清空+隐藏（实测：文本 635ms 播完后立刻被清，finishAgentStream 里
    //   hold max(3500ms, 字数×60ms) 的 holdTimer 从未有机会生效）。
    //   触发条件是快照里 `live2d_speech_bubble_enabled` 为假值——开关关闭态、或任一
    //   快照缺该键（E2E 桩 getState() 返回 {settings:{}} 即此情形）都会命中，属真实回归。
    //
    //   判据用「下降沿」而不是单独看 streamState，因为 pollStatus 是**在途异步**的：
    //   start() 里那次 await pollStatus 可能在流开始前就发出，回包落在流播放中途，
    //   此时 streamState 可能恰好为 null（上一段流刚收尾），只看 streamState 会漏判。
    //   记录上一次已生效的开关值 speechBubbleEnabledApplied，只有它从「非 false」变成
    //   false 的那一次才 hide —— 用户主动关开关仍立即隐藏，轮询重复推送同一假值不再误伤。
    const bubbleEnabledNow = settings.live2d_speech_bubble_enabled !== false
    const bubbleJustDisabled = speechBubbleEnabledApplied !== null && speechBubbleEnabledApplied && !bubbleEnabledNow
    speechBubbleEnabledApplied = bubbleEnabledNow
    if (bubbleJustDisabled && streamState === null) hideSpeechBubble()
    const nextModel = selectedModelId()
    // currentModelId 只在加载**完成**后才赋值：大模型加载要数秒，若只看它，
    // 每次 5s 轮询都会误判"还没切过去"而重新加载一遍（形象不停重载）。
    // 用 lastLoad（发起即记）判断「目标已在加载中」，跳过重复发起；
    // 加载失败时 lastLoad.done = true，轮询仍会重试（保留失败自愈）。
    // ★ 试演指定了模型（pendingPreviewModel）时，即使设置里还没切过去，也要先把那个模型
    //   载进来——否则试演结果永远落在旧模型上（旧模型没有这张表情 ⇒ 脸上毫无变化）。
    const previewTarget = pendingPreviewModel
    const wantPreviewModel = Boolean(previewTarget) && currentModelId !== previewTarget
      && !(lastLoad.target === previewTarget && !lastLoad.done)
    if (wantPreviewModel) {
      await loadModel(previewTarget)
    } else if (!model || previousModel !== nextModel
      || (currentModelId !== nextModel && !(lastLoad.target === nextModel && !lastLoad.done))) {
      await loadModel(nextModel)
    } else {
      fitModel()
    }
    const percent = Number(settings.pet_size_percent || 150)
    sizeSlider.value = String(percent)
    sizeValue.value = `${percent}%`
    if (percent !== lastSizePercent && !electronRuntime && window.pywebview?.api) {
      lastSizePercent = percent
      try { await window.pywebview.api.resize_window(percent) } catch (_) {}
    }
    populateModelSelect()
    // A 档：设置变化后同步音效开关/音量（自语排期由 markPetInteraction 维护）
    try {
      const sound = window.__mioPetSound
      if (sound) {
        sound.setEnabled(settings.pet_sound_enabled !== false)
        sound.setVolume(Number(settings.pet_sound_volume ?? 70))
      }
    } catch (_) {}
  }

  async function pollStatus() {
    try {
      const status = await request('/api/companion/status')
      const pet = status.pet || {}
      await applySettings(pet.settings || {})
      applyActivity(pet.activity || {})
      if (status.agents) fetchAgentsSnapshot()
      lastStatusSuccess = Date.now()
    } catch (error) {
      if (Date.now() - lastStatusSuccess > 25000 && !electronRuntime && window.pywebview?.api) {
        try { await window.pywebview.api.close_pet() } catch (_) {}
      }
    }
  }

  function shouldSpeak(message) {
    if (typeof message.should_speak === 'boolean') return message.should_speak
    const source = String(message.source || '')
    if (!settings.voice_enabled) return false
    if (['proactive', 'desktop_proactive'].includes(source)) return Boolean(settings.speak_proactive)
    if (source === 'screen') return Boolean(settings.speak_screen_observations)
    if (['game', 'desktop_pet_wake'].includes(source)) return Boolean(settings.speak_game_observations)
    return true
  }

  function messagePriority(message) {
    const explicit = Number(message?.priority)
    if (Number.isFinite(explicit)) return Math.max(0, Math.min(100, explicit))
    const source = String(message?.source || '').toLowerCase()
    if (source === 'desktop_pet') return 100
    if (['desktop', 'web', 'qq'].includes(source)) return 95
    if (source.startsWith('qq_group')) return 90
    if (source === 'startup') return 70
    if (source === 'desktop_pet_wake') return 68
    if (source === 'game') return 62
    if (source === 'screen') return 56
    if (['proactive', 'desktop_proactive'].includes(source)) return 35
    return 75
  }

  function messageResponseId(message) {
    return String(
      message?.response_id
      || message?.request_id
      || (message?.message_id ? `message-${message.message_id}` : ''),
    )
  }

  function recordSpeechLifecycle(responseId, event, details = {}) {
    const id = String(responseId || '')
    if (!id) return
    let entry = speechLifecycleHistory.find((item) => item.responseId === id)
    if (!entry) {
      entry = { responseId: id, status: 'requested', events: [] }
      speechLifecycleHistory.push(entry)
      if (speechLifecycleHistory.length > 80) speechLifecycleHistory.shift()
    }
    const at = new Date().toISOString()
    entry.status = event
    entry.events.push({ event, at })
    if (entry.events.length > 12) entry.events.shift()
    if (event === 'requested') entry.requestedAt = at
    if (event === 'queued') entry.queuedAt = at
    if (event === 'preparing') entry.preparingAt = at
    if (event === 'started') entry.startedAt = at
    if (['finished', 'failed', 'interrupted', 'dropped'].includes(event)) entry.endedAt = at
    if (details.mode) entry.mode = details.mode
    if (details.priority != null) entry.priority = Number(details.priority)
    if (details.firstAudioLatencyMs != null) entry.firstAudioLatencyMs = Number(details.firstAudioLatencyMs)
    if (details.error) entry.error = String(details.error)
    if (details.playbackMetrics) entry.playbackMetrics = details.playbackMetrics
  }

  function trackSpeechRequest(message) {
    if (message?.__speechRequestTracked) return message
    const existingId = messageResponseId(message)
    const responseId = existingId || `speech-${Date.now()}-${speechRequestCount + 1}`
    if (!speechLifecycleHistory.some((item) => item.responseId === responseId)) {
      speechRequestCount += 1
      recordSpeechLifecycle(responseId, 'requested', { priority: messagePriority(message) })
    }
    return { ...message, response_id: responseId, __speechRequestTracked: true }
  }

  function resetPlaybackPerformance() {
    playbackFrameTimes = []
    playbackFpsSamples = []
    playbackFrameWindowStartedAt = performance.now()
    playbackFrameWindowCount = 0
    rendererLastFrameAt = playbackFrameWindowStartedAt
  }

  function finalizePlaybackPerformance() {
    const measuredAt = performance.now()
    const partialWindowMs = measuredAt - playbackFrameWindowStartedAt
    if (playbackFrameWindowCount > 0 && partialWindowMs >= 250) {
      playbackFpsSamples.push(playbackFrameWindowCount * 1000 / partialWindowMs)
    }
    const sorted = [...playbackFrameTimes].sort((left, right) => left - right)
    const p95Index = sorted.length ? Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1) : -1
    return {
      frameCount: playbackFrameTimes.length,
      minimumFps: playbackFpsSamples.length
        ? Number(Math.min(...playbackFpsSamples).toFixed(1))
        : null,
      frameTimeP95Ms: p95Index >= 0 ? Number(sorted[p95Index].toFixed(2)) : null,
      maximumFrameTimeMs: sorted.length ? Number(sorted[sorted.length - 1].toFixed(2)) : null,
      framesOver33Ms: playbackFrameTimes.filter((value) => value > 33).length,
      framesOver50Ms: playbackFrameTimes.filter((value) => value > 50).length,
      frameTimesMs: playbackFrameTimes.map((value) => Number(value.toFixed(3))),
    }
  }

  function speechInProgress() {
    return Boolean(currentSpeechAbort || voiceLifecycleActive || currentAudio || streamPlaybackActive)
  }

  function enqueueSpeech(message) {
    message = trackSpeechRequest(message)
    const responseId = messageResponseId(message)
    if (responseId && (responseId === activeResponseId || speechQueue.some((item) => messageResponseId(item) === responseId))) {
      return false
    }
    speechQueue.push({ ...message, priority: messagePriority(message), queued_at: Date.now() })
    speechQueuedCount += 1
    recordSpeechLifecycle(responseId, 'queued', { priority: messagePriority(message) })
    speechQueue.sort((left, right) => Number(right.priority) - Number(left.priority) || left.queued_at - right.queued_at)
    if (speechQueue.length > 20) {
      const dropped = speechQueue.slice(20)
      speechDroppedCount += dropped.length
      for (const item of dropped) recordSpeechLifecycle(messageResponseId(item), 'dropped', { error: 'queue-limit' })
      speechQueue = speechQueue.slice(0, 20)
    }
    return true
  }

  function scheduleSpeechDrain() {
    window.clearTimeout(speechDrainTimer)
    speechDrainTimer = window.setTimeout(() => {
      if (speechInProgress() || !speechQueue.length) return
      const next = speechQueue.shift()
      dispatchSpeech(next)
    }, 30)
  }

  async function dispatchSpeech(message) {
    const text = String(message?.text || message?.content || '').trim()
    if (!text || !shouldSpeak(message || {})) return false
    message = trackSpeechRequest(message)
    const priority = messagePriority(message)
    const responseId = messageResponseId(message)
    if (responseId && responseId === activeResponseId) return false
    if (speechInProgress()) {
      // A normal follow-up at the same priority belongs to the same flow and
      // waits its turn. Only a genuinely higher-priority event may preempt it.
      if (priority <= activeSpeechPriority) return enqueueSpeech({ ...message, text, priority, response_id: responseId })
      stopSpeech('interrupted')
    }
    showSpeechBubble(text, 0, responseId)
    activeResponseId = responseId
    activeSpeechPriority = priority
    recordSpeechLifecycle(responseId, 'preparing', { priority })
    await playSpeech({ ...message, text, priority, response_id: responseId })
    return true
  }

  /**
   * 播放 Agent 发来的音频（点歌的 mp3 / 语音片段）。
   *
   * 设计取舍：
   *   · **不经过 TTS 通路**：这是"已经合成好的音频"，直接播原文件，不走 /voice/stream。
   *     （顺带说明：本仓库按裁决 D1 没有 TTS 服务，`/api/companion/voice/stream` 在后端
   *      根本不存在；语音播放链路目前是断的。点歌走这条新通路，不依赖不存在的接口。）
   *   · 复用 currentAudio / voice_volume / analyser：音量设置、口型取频谱都跟说话一致。
   *   · 播放期间**不再占用气泡**（2026-10-24 用户裁决：不要显示"正在播放"气泡）。
   *     原因：这条提示每 3 秒要重显一次，长期霸占同一个气泡框，
   *     把她真正说的话和表情包挤掉了。现在只出声，不出气泡。
   *   · `audio_autoplay: false` 时不自动出声，只在控制台记一条 —— 尊重"别突然放歌"。
   */
  /**
   * ★ 2026-10-27 语音响度归一化：
   *   百炼复刻音色每句响度不一致（差 3dB+），轻的句子齿音/气声因掩蔽效应弱而
   *   听着"沙沙/电流感"。实测把响度对齐到目标后明显干净（exp2_loudmatch A/B 验证）。
   *   做法：解码音频测 RMS/峰值 → 计算 GainNode 增益，让整段 RMS 对齐
   *   TARGET_RMS=0.125（≈-18dBFS，与 2026-10-27 试听验证过的干净样本一致），
   *   同时保证峰值不超 0.95FS（防削波）、增益钳位 [0.5, 4]（防极端）。
   *   失败（解码不了/无音频设备）静默回退增益=1，不影响播放。
   */
  const VOICE_LOUDNESS_TARGET_RMS = 0.125
  async function computeLoudnessGain(url, ctx) {
    try {
      const resp = await fetch(url)
      if (!resp.ok && !url.startsWith('data:')) return null
      const raw = await resp.arrayBuffer()
      const decoded = await ctx.decodeAudioData(raw)
      const ch = decoded.getChannelData(0)
      const step = Math.max(1, Math.floor(ch.length / 200000))
      let sum = 0, peak = 0, cnt = 0
      for (let i = 0; i < ch.length; i += step) {
        const v = ch[i]
        sum += v * v
        const a = v < 0 ? -v : v
        if (a > peak) peak = a
        cnt++
      }
      const rms = Math.sqrt(sum / Math.max(cnt, 1))
      if (rms < 1e-4) return null
      let gain = VOICE_LOUDNESS_TARGET_RMS / rms
      if (peak > 0) gain = Math.min(gain, 0.95 / peak)
      return Math.max(0.5, Math.min(gain, 4))
    } catch (_) {
      return null
    }
  }

  function playAgentAudio(payload) {
    const url = String(payload?.url || '')
    const agentId = String(payload?.agent_id || '')
    const accent = String(payload?.accent || '')
    const title = String(payload?.display || payload?.filename || '音频')
    if (!url) return false

    applyBubbleAgentAccent(agentId, accent)

    if (settings.audio_autoplay === false) {
      // ★ 2026-10-24：同样不占用气泡（理由见下方"不显示正在播放"的注释）。
      //   这条只在"用户自己关了自动播放"时出现，用控制台日志提示即可，
      //   不要让一次点歌把桌面气泡框长期占住。
      console.info(`[pet-audio] 自动播放已关闭，跳过：${title}`)
      return false
    }

    try {
      // 先把上一段（说话 or 上一首歌）停掉，避免两路同时出声
      if (voiceLifecycleActive || currentAudio || streamPlaybackActive) stopSpeech('interrupted')
    } catch (_) {}

    // 用 AudioContext 播放，才能接 analyser 做口型；失败时退回普通 <audio>
    const finish = () => {
      currentActivity = 'idle'
      agentAudioPlaying = null
      if (!speechBubble.hidden) {
        window.clearTimeout(speechBubbleHideTimer)
        speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, 2200)
      }
    }
    try {
      const audio = new Audio(url)
      // ★ 2026-10-27 音量不再前置到元素上（那会让口型幅度跟着音量滑条变），
      //   改为并入 analyser 之后的 outGain：口型采样拿到的是"原始响度"信号。
      audio.volume = 1
      audioContext = audioContext || new AudioContext()
      if (audioContext.state === 'suspended') void audioContext.resume()
      analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.42
      analyserData = new Uint8Array(analyser.fftSize)
      analyserFreqData = new Uint8Array(analyser.frequencyBinCount)
      const source = audioContext.createMediaElementSource(audio)
      // ★ 2026-10-27 口型解耦链路：source → analyser（纯采样抽头，不改信号）→
      //   outGain（响度归一 × 用户音量）→ destination。口型幅度只跟"在不在发声"有关。
      const outGain = audioContext.createGain()
      outGain.gain.value = Math.max(0, Math.min(1, Number(settings.voice_volume || 85) / 100))
      source.connect(analyser)
      analyser.connect(outGain)
      outGain.connect(audioContext.destination)
      void computeLoudnessGain(url, audioContext).then((g) => {
        if (g && outGain) {
          const vol = Math.max(0, Math.min(1, Number(settings.voice_volume || 85) / 100))
          outGain.gain.value = g * vol
        }
      })
      currentAudio = audio
      currentAudioUrl = ''
      agentAudioPlaying = { title, agentId }
      currentActivity = 'speaking'
      audio.onended = finish
      audio.onerror = () => {
        lastSpeechError = '点歌音频播放失败'
        finish()
      }
      // ★★ 2026-10-24 用户裁决：**不要显示「正在播放」的音频气泡**。
      //   原因（实拍）：点歌/观察语音播放时，这个 label 会以 durationMs=0 调进来，
      //   而 showSpeechBubble 把 0 当"未指定"→ 兜底成 3 秒；3 秒后气泡收起，
      //   但音频还在放，于是这条提示反复出现、一直占着同一个气泡框，
      //   把她真正说的话（agent_bubble）和表情包（agent_image）挤掉。
      //   现在：只播放声音，不再占用气泡。想让用户知道在放什么，走播放器/横条，不走气泡。
      void agentAudioPlaying
      void audio.play().catch(() => finish())
      return true
    } catch (error) {
      // AudioContext 不可用（无音频设备/被策略拦）→ 退回最朴素的播放
      try {
        const audio = new Audio(url)
        audio.volume = Math.max(0, Math.min(1, Number(settings.voice_volume || 85) / 100))
        currentAudio = audio
        agentAudioPlaying = { title, agentId }
        audio.onended = finish
        // 同上：不再用气泡播报"正在播放"
        void audio.play().catch(() => finish())
        return true
      } catch (_) {
        showSpeechBubble(`音频播放失败：${title}`, 5000, '', agentId, accent)
        return false
      }
    }
  }

  function clearStreamingAudio() {
    for (const source of streamSources) {
      source.onended = null
      try { source.stop() } catch (_) {}
      try { source.disconnect() } catch (_) {}
    }
    streamSources.clear()
    streamPlaybackActive = false
    streamScheduledUntil = 0
    streamPendingBuffers = []
    streamPendingDuration = 0
    streamHasStarted = false
    if (streamGain) {
      try { streamGain.disconnect() } catch (_) {}
      streamGain = null
    }
  }

  function stopSpeech(reason = 'interrupted') {
    const hadSpeech = voiceLifecycleActive
    const endedResponseId = activeResponseId
    const endedPriority = activeSpeechPriority
    const playbackMetrics = hadSpeech ? finalizePlaybackPerformance() : null
    streamSpeechToken += 1
    window.clearTimeout(streamFirstAudioTimer)
    streamFirstAudioTimer = null
    if (currentSpeechAbort) currentSpeechAbort.abort()
    currentSpeechAbort = null
    if (currentAudio) {
      const audio = currentAudio
      currentAudio = null
      audio.onended = null
      audio.onerror = null
      audio.pause()
      audio.removeAttribute('src')
    }
    clearStreamingAudio()
    if (analyser) {
      try { analyser.disconnect() } catch (_) {}
    }
    analyser = null
    analyserData = null
    mouthLevel = 0
    if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl)
    currentAudioUrl = ''
    activeResponseId = ''
    activeSpeechPriority = -1
    activeSpeechText = ''
    if (['finished', 'error'].includes(reason) && !speechBubble.hidden) {
      // ★ 2026-10-24 用户裁决：说完话后气泡再停留 6~8 秒（原 3 秒看不清就没了）。
      //   统一走 bubbleHoldMs()，和 showSpeechBubble 用的是同一套上下限。
      window.clearTimeout(speechBubbleHideTimer)
      speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, bubbleHoldMs(0, speechBubbleCharacterCount))
    } else if (reason === 'interrupted') {
      // ★★ 2026-10-24 用户实拍「文字气泡和表情包都不显示」的真根因之一：
      //   以前 `interrupted` 也走 hideSpeechBubble()，而 playAgentAudio() 开头就是
      //   `stopSpeech('interrupted')` —— 于是**每来一条云端语音/点歌，就把桌面上
      //   正在显示的文字气泡清空**。观察结果、表情包刚弹出就被下一段音频抹掉，
      //   用户看到的就是"气泡从来不出现"。
      //   interrupted 的语义是"被新音频接管播放"，与"该不该清屏"无关：
      //   这里保留现有气泡，只让它按自己的计时器正常收起。
      //   （新音频本身如果要说点什么，showSpeechBubble 会照常顶掉旧的，不受影响。）
      if (!speechBubble.hidden && !speechBubbleHideTimer) {
        speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, bubbleHoldMs(0, speechBubbleCharacterCount))
      }
    } else {
      hideSpeechBubble()
    }
    if (reason && hadSpeech) {
      voiceLifecycleActive = false
      speechEndCount += 1
      if (reason === 'interrupted') speechInterruptCount += 1
      if (reason === 'finished') speechFinishedCount += 1
      if (reason === 'error') speechFailureCount += 1
      lastSpeechEndedAt = new Date().toISOString()
      lastVoiceEventSent = sendSocket('voice_ended', {
        reason,
        request_id: endedResponseId,
        response_id: endedResponseId,
        priority: endedPriority,
      })
      recordSpeechLifecycle(
        endedResponseId,
        reason === 'error' ? 'failed' : reason,
        { error: reason === 'error' ? lastSpeechError : '', playbackMetrics },
      )
    } else if (reason === 'error' && endedResponseId) {
      speechFailureCount += 1
      lastSpeechEndedAt = new Date().toISOString()
      recordSpeechLifecycle(endedResponseId, 'failed', { error: lastSpeechError })
    }
    if (reason === 'manual') {
      const dropped = speechQueue
      speechDroppedCount += dropped.length
      for (const item of dropped) recordSpeechLifecycle(messageResponseId(item), 'dropped', { error: 'manual-stop' })
      speechQueue = []
    }
    // Interrupting the active item must not discard follow-up replies. Drain
    // the retained queue once the current audio resources are released.
    if (reason && reason !== 'manual') scheduleSpeechDrain()
  }

  function beginVoiceLifecycle(message, text, mode, durationMs = 0) {
    if (voiceLifecycleActive) return
    voiceLifecycleActive = true
    currentActivity = 'speaking'
    speakingUntil = Date.now() + Math.max(3000, text.length * 190)
    speechStartCount += 1
    lastSpeechStartedAt = new Date().toISOString()
    lastStreamMode = mode
    activeSpeechText = text
    resetPlaybackPerformance()
    recordSpeechLifecycle(messageResponseId(message), 'started', {
      mode,
      priority: messagePriority(message),
      firstAudioLatencyMs: streamFirstAudioLatencyMs,
    })
    showSpeechBubble(text, durationMs, messageResponseId(message))
    lastVoiceEventSent = sendSocket('voice_started', {
      message_id: message.message_id || null,
      request_id: message.request_id || '',
      response_id: messageResponseId(message),
      priority: messagePriority(message),
      emotion: currentEmotion,
      mode,
      first_audio_latency_ms: streamFirstAudioLatencyMs,
    })
  }

  function appendBytes(left, right) {
    if (!left?.length) return new Uint8Array(right)
    const combined = new Uint8Array(left.length + right.length)
    combined.set(left, 0)
    combined.set(right, left.length)
    return combined
  }

  function asciiAt(bytes, offset, length) {
    let value = ''
    for (let index = 0; index < length; index += 1) value += String.fromCharCode(bytes[offset + index])
    return value
  }

  function parseWavHeader(bytes) {
    if (bytes.length < 12) return null
    if (asciiAt(bytes, 0, 4) !== 'RIFF' || asciiAt(bytes, 8, 4) !== 'WAVE') {
      throw new Error('流式语音不是有效的 WAV 数据')
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    let position = 12
    let format = null
    while (position + 8 <= bytes.length) {
      const chunkId = asciiAt(bytes, position, 4)
      const chunkSize = view.getUint32(position + 4, true)
      const chunkStart = position + 8
      if (chunkId === 'fmt ') {
        if (bytes.length < chunkStart + Math.min(chunkSize, 16)) return null
        format = {
          tag: view.getUint16(chunkStart, true),
          channels: view.getUint16(chunkStart + 2, true),
          sampleRate: view.getUint32(chunkStart + 4, true),
          blockAlign: view.getUint16(chunkStart + 12, true),
          bitsPerSample: view.getUint16(chunkStart + 14, true),
        }
      } else if (chunkId === 'data') {
        if (!format) throw new Error('流式 WAV 缺少音频格式')
        return { format, dataOffset: chunkStart }
      }
      const next = chunkStart + chunkSize + (chunkSize % 2)
      if (next > bytes.length) return null
      position = next
    }
    return null
  }

  function sampleFromPcm(view, offset, format) {
    if (format.tag === 3 && format.bitsPerSample === 32) return view.getFloat32(offset, true)
    if (format.tag !== 1) throw new Error(`不支持的 WAV 编码：${format.tag}`)
    if (format.bitsPerSample === 8) return (view.getUint8(offset) - 128) / 128
    if (format.bitsPerSample === 16) return view.getInt16(offset, true) / 32768
    if (format.bitsPerSample === 24) {
      let value = view.getUint8(offset) | (view.getUint8(offset + 1) << 8) | (view.getUint8(offset + 2) << 16)
      if (value & 0x800000) value |= 0xff000000
      return value / 8388608
    }
    if (format.bitsPerSample === 32) return view.getInt32(offset, true) / 2147483648
    throw new Error(`不支持的 WAV 位深：${format.bitsPerSample}`)
  }

  function audioBufferFromPcm(bytes, format) {
    const bytesPerSample = format.bitsPerSample / 8
    const frameCount = Math.floor(bytes.length / format.blockAlign)
    if (!frameCount || !Number.isFinite(bytesPerSample)) return null
    const output = audioContext.createBuffer(format.channels, frameCount, format.sampleRate)
    const view = new DataView(bytes.buffer, bytes.byteOffset, frameCount * format.blockAlign)
    for (let channel = 0; channel < format.channels; channel += 1) {
      const channelData = output.getChannelData(channel)
      for (let frame = 0; frame < frameCount; frame += 1) {
        const offset = frame * format.blockAlign + channel * bytesPerSample
        channelData[frame] = Math.max(-1, Math.min(1, sampleFromPcm(view, offset, format)))
      }
    }
    return output
  }

  function scheduleAudioBuffer(buffer, message, text, token, requestStartedAt) {
    if (!buffer || token !== streamSpeechToken) return false
    const source = audioContext.createBufferSource()
    source.buffer = buffer
    source.connect(streamGain)
    const startsAt = Math.max(audioContext.currentTime + 0.035, streamScheduledUntil)
    streamScheduledUntil = startsAt + buffer.duration
    streamSources.add(source)
    source.onended = () => streamSources.delete(source)
    source.start(startsAt)
    if (!streamPlaybackActive) {
      window.clearTimeout(streamFirstAudioTimer)
      streamFirstAudioTimer = null
      streamPlaybackActive = true
      streamFirstAudioLatencyMs = Math.round(performance.now() - requestStartedAt)
      beginVoiceLifecycle(message, text, 'stream')
    }
    return true
  }

  function startPendingPcm(message, text, token, requestStartedAt) {
    if (streamHasStarted || !streamPendingBuffers.length || token !== streamSpeechToken) return false
    streamHasStarted = true
    const pending = streamPendingBuffers
    streamPendingBuffers = []
    streamPendingDuration = 0
    for (const buffer of pending) scheduleAudioBuffer(buffer, message, text, token, requestStartedAt)
    return streamPlaybackActive
  }

  function schedulePcm(bytes, format, message, text, token, requestStartedAt, forceStart = false) {
    if (!bytes.length || token !== streamSpeechToken) return false
    const buffer = audioBufferFromPcm(bytes, format)
    if (!buffer) return false
    if (!streamHasStarted) {
      streamPendingBuffers.push(buffer)
      streamPendingDuration += buffer.duration
      if (forceStart || streamPendingDuration >= 0.28) startPendingPcm(message, text, token, requestStartedAt)
      return true
    }
    return scheduleAudioBuffer(buffer, message, text, token, requestStartedAt)
  }

  async function playStreamingResponse(response, controller, message, text, token, requestStartedAt) {
    if (!response.body) throw new Error('浏览器没有收到可读取的流式音频')
    audioContext = audioContext || new AudioContext()
    if (audioContext.state === 'suspended') await audioContext.resume()
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.42
    analyserData = new Uint8Array(analyser.fftSize)
    analyserFreqData = new Uint8Array(analyser.frequencyBinCount)
    streamGain = audioContext.createGain()
    streamGain.gain.value = Math.max(0, Math.min(1, Number(settings.voice_volume || 85) / 100))
    streamGain.connect(analyser)
    analyser.connect(audioContext.destination)

    const reader = response.body.getReader()
    let pending = new Uint8Array(0)
    let format = null
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (controller.signal.aborted || token !== streamSpeechToken) return false
        if (value?.length) pending = appendBytes(pending, value)
        if (!format) {
          const parsed = parseWavHeader(pending)
          if (parsed) {
            format = parsed.format
            if (!format.channels || !format.sampleRate || !format.blockAlign) {
              throw new Error('流式 WAV 的格式参数无效')
            }
            pending = pending.slice(parsed.dataOffset)
          }
        }
        if (format) {
          const aligned = pending.length - (pending.length % format.blockAlign)
          const minimum = done ? format.blockAlign : Math.max(format.blockAlign, Math.floor(format.sampleRate * 0.16) * format.blockAlign)
          if (aligned >= minimum) {
            schedulePcm(pending.slice(0, aligned), format, message, text, token, requestStartedAt)
            pending = pending.slice(aligned)
          }
        }
        if (done) break
      }
      if (format && pending.length >= format.blockAlign) {
        const aligned = pending.length - (pending.length % format.blockAlign)
        schedulePcm(pending.slice(0, aligned), format, message, text, token, requestStartedAt, true)
      }
      startPendingPcm(message, text, token, requestStartedAt)
      if (!streamPlaybackActive) throw new Error('流式响应没有可播放的 PCM 音频')
      while (!controller.signal.aborted && token === streamSpeechToken && audioContext.currentTime < streamScheduledUntil - 0.015) {
        await new Promise((resolve) => window.setTimeout(resolve, 20))
      }
      return !controller.signal.aborted && token === streamSpeechToken
    } finally {
      try { reader.releaseLock() } catch (_) {}
    }
  }

  async function playCompleteResponse(response, controller, message, text, token, mode = 'complete', requestStartedAt = 0) {
    const blob = await response.blob()
    if (controller.signal.aborted || token !== streamSpeechToken) return
    currentAudioUrl = URL.createObjectURL(blob)
    currentAudio = new Audio(currentAudioUrl)
    // ★ 2026-10-27 音量挪到 analyser 之后（口型与音量解耦，理由同 playAgentAudio）
    currentAudio.volume = 1
    audioContext = audioContext || new AudioContext()
    if (audioContext.state === 'suspended') await audioContext.resume()
    const source = audioContext.createMediaElementSource(currentAudio)
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.42
    analyserData = new Uint8Array(analyser.fftSize)
    analyserFreqData = new Uint8Array(analyser.frequencyBinCount)
    const outGain = audioContext.createGain()
    outGain.gain.value = Math.max(0, Math.min(1, Number(settings.voice_volume || 85) / 100))
    source.connect(analyser)
    analyser.connect(outGain)
    outGain.connect(audioContext.destination)
    currentAudio.onended = () => {
      if (token !== streamSpeechToken) return
      currentActivity = 'idle'
      stopSpeech('finished')
    }
    currentAudio.onerror = () => {
      if (token !== streamSpeechToken) return
      const mediaError = currentAudio?.error
      lastSpeechError = mediaError?.message || `音频错误代码 ${mediaError?.code || 0}`
      sendSocket('renderer_error', { message: `桌宠语音播放失败：${lastSpeechError}` })
      currentActivity = 'idle'
      stopSpeech('error')
    }
    await currentAudio.play()
    window.clearTimeout(streamFirstAudioTimer)
    streamFirstAudioTimer = null
    if (requestStartedAt) streamFirstAudioLatencyMs = Math.round(performance.now() - requestStartedAt)
    const durationMs = Number.isFinite(currentAudio.duration) ? currentAudio.duration * 1000 : 0
    beginVoiceLifecycle(message, text, mode, durationMs)
  }

  async function requestSpeechAudio(endpoint, text, message, controller, speechLanguage = '') {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        context: text,
        emotion: message.emotion || '',
        model_id: message.model_id || '',
        language: speechLanguage || message.speech_language || (settings.pet_speech_language === 'ja' ? 'ja' : 'zh'),
      }),
      signal: controller.signal,
    })
    if (!response.ok) {
      let detail = `HTTP ${response.status}`
      try {
        const payload = await response.json()
        detail = payload?.detail || detail
      } catch (_) {}
      throw new Error(`语音生成失败：${detail}`)
    }
    return response
  }

  async function playSpeech(message) {
    const text = String(message.text || message.content || '').trim()
    if (!text || !shouldSpeak(message)) return
    const controller = new AbortController()
    const token = ++streamSpeechToken
    currentSpeechAbort = controller
    lastSpeechError = ''
    lastStreamMode = ''
    streamFirstAudioLatencyMs = null
    maxMouthLevel = 0
    currentActivity = 'responding'
    applyEmotion(message.emotion || 'neutral', Math.max(6000, text.length * 180))
    const requestStartedAt = performance.now()
    streamFirstAudioTimer = window.setTimeout(() => {
      if (token === streamSpeechToken && !voiceLifecycleActive) controller.abort('first-audio-timeout')
    }, 12000)
    try {
      if (settings.voice_streaming_enabled !== false) {
        try {
          const streamResponse = await requestSpeechAudio('/api/companion/voice/stream', text, message, controller)
          const completed = await playStreamingResponse(streamResponse, controller, message, text, token, requestStartedAt)
          if (completed && token === streamSpeechToken) {
            currentActivity = 'idle'
            stopSpeech('finished')
          }
          return
        } catch (streamError) {
          if (token !== streamSpeechToken) return
          if (controller.signal.aborted) {
            if (controller.signal.reason === 'first-audio-timeout') throw streamError
            return
          }
          if (voiceLifecycleActive) throw streamError
          clearStreamingAudio()
          if (analyser) {
            try { analyser.disconnect() } catch (_) {}
          }
          analyser = null
          analyserData = null
          lastStreamMode = 'complete-fallback'
        }
      }
      const response = await requestSpeechAudio('/api/companion/voice/audio', text, message, controller)
      await playCompleteResponse(
        response,
        controller,
        message,
        text,
        token,
        lastStreamMode || 'complete',
        requestStartedAt,
      )
    } catch (error) {
      if (token !== streamSpeechToken) return
      const requestedLanguage = message.speech_language || settings.pet_speech_language
      currentActivity = 'idle'
      lastSpeechError = controller.signal.aborted
        ? (requestedLanguage === 'ja'
            ? '日语语音未能在 12 秒内开始，已停止；不会改说中文'
            : '语音未能在 12 秒内开始播放')
        : String(error?.message || error)
      showSpeechBubble(lastSpeechError, 0, messageResponseId(message))
      sendSocket('renderer_error', { message: lastSpeechError })
      stopSpeech('error')
    } finally {
      window.clearTimeout(streamFirstAudioTimer)
      streamFirstAudioTimer = null
      if (currentSpeechAbort === controller) currentSpeechAbort = null
    }
  }

  async function handleMessages(messages) {
    for (let index = 0; index < messages.length; index += 1) {
      const message = messages[index]
      const requestId = String(message.request_id || '')
      const chunks = [String(message.content || '').trim()].filter(Boolean)
      while (requestId && messages[index + 1] && String(messages[index + 1].request_id || '') === requestId) {
        index += 1
        const chunk = String(messages[index].content || '').trim()
        if (chunk) chunks.push(chunk)
      }
      const text = chunks.join('\n')
      if (!text) continue
      const payload = { ...message, text }
      applyEmotion(payload.emotion || 'neutral', Math.max(5000, text.length * 160))
      showSpeechBubble(text, 0, messageResponseId(payload))
      if (shouldSpeak(payload)) await dispatchSpeech(payload)
    }
  }

  async function pollFeed() {
    if (electronRuntime) return
    try {
      const query = latestMessageId === null ? '' : `?after_id=${latestMessageId}`
      const feed = await request(`/api/companion/feed${query}`)
      latestMessageId = Number(feed.latest_id || latestMessageId || 0)
      await handleMessages(Array.isArray(feed.messages) ? feed.messages : [])
    } catch (_) {}
  }

  function sendSocket(type, payload) {
    if (!socket || socket.readyState !== WebSocket.OPEN) return false
    socket.send(JSON.stringify({ type, payload: payload || {} }))
    return true
  }

  function previewFeedback(data) {
    // 预览播放回执（诊断用）：确认后端广播的消息已到达桌宠并播放
    try {
      fetch('/api/companion/preview-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).catch(() => {})
    } catch (_) {}
  }

  // ★ 2026-10-24：试演指定的模型还没加载好时，先把这条试演挂起，等模型就绪后自动重播。
  //   抽成函数是为了让"立即播"和"等模型再播"共用同一段判定，避免两处逻辑漂移。
  const armedPreview = { timer: null }
  function armPreviewAfterModelReady(waitFn, preview) {
    window.clearTimeout(armedPreview.timer)
    const started = Date.now()
    armedPreview.timer = window.setTimeout(async function check() {
      let ready = false
      try { ready = await waitFn() } catch (_) { ready = false }
      if (!ready) {
        if (Date.now() - started < 12000) {
          armedPreview.timer = window.setTimeout(check, 250)
        } else {
          previewFeedback({ ...preview, kind: 'phase-expression', played: false, reason: 'model-load-timeout' })
        }
        return
      }
      playPhasePreview(preview)
      pendingPreviewModel = ''
    }, 150)
  }

  // 一次性"按设置页选择播一张脸"：requested 为表情文件名 / 情绪槽名 / 空（自动）。
  function playPhasePreview({ phase: previewPhase, expression: requested, kind: resolvedKind }) {
    const isSlot = EXPRESSION_SLOT_NAME_SET.has(requested)
    let ok = false
    if (!model?.expression) {
      ok = false
    } else if (!requested) {
      // 该状态没绑表情：按内置默认情绪播，至少让用户看见"这个状态长什么样"
      const slot = String(PHASE_EMOTION[previewPhase] || '')
      if (slot) { applyEmotion(slot, 6000); ok = true }
    } else if (isSlot) {
      applyEmotion(requested, 6000)
      ok = true
    } else if (availableExpressionNames().includes(requested) || resolvedKind === 'file') {
      // kind=file：后端已按 model_id 确认这是该模型登记过的表情文件（真名），直接落地
      ok = applyPhaseExpressionFile(requested, 6000)
    } else {
      // kind=missing：后端拿到的名字既不是本模型表情、也不是情绪槽 —— 别装作播了
      ok = false
    }
    previewFeedback({
      kind: 'phase-expression', phase: previewPhase, expression: requested, played: ok,
      resolved: resolvedKind || '', model_id: currentModelId,
    })
    if (!ok) {
      console.warn('[MioLive2D] 相位表情试演未落地', {
        phase: previewPhase, expression: requested, resolved: resolvedKind, model: currentModelId,
        modelReady: Boolean(model?.expression),
      })
    }
    return ok
  }

  function connectSocket() {
    if (!electronRuntime) return
    window.clearTimeout(socketRetryTimer)
    const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    socket = new WebSocket(`${scheme}//${window.location.host}/api/companion/ws`)
    socket.onopen = () => {
      socketRetry = 0
      backendOfflineSince = 0
      window.clearTimeout(backendOfflineTimer)
      backendOfflineTimer = null
      activityIndicator.classList.remove('offline')
      activityIndicator.title = 'Mio 当前状态'
      if (speechBubbleResponseId === 'agent-offline') hideSpeechBubble()
      sendRendererReady()
      window.clearInterval(socketPingTimer)
      socketPingTimer = window.setInterval(() => sendSocket('ping', {}), 15000)
    }
    socket.onmessage = async (event) => {
      let message
      try { message = JSON.parse(event.data) } catch (_) { return }
      const payload = message?.payload || {}
      // DSH 专用化（用户裁决 2026-10-17）：原有的 `xzPluginOn` gating 已删除 ——
      // 它只用于判断小智插件是否挂载，用来门控 speak / speech_interrupt /
      // visual_event / speech-bubble 这 4 个小智专用消息分支；这些分支已整体移除。
      if (message.type === 'ready') {
        await applySettings(payload.settings || {})
        applyActivity(payload.activity || {})
        fetchAgentsSnapshot()
      } else if (message.type === 'settings_changed') {
        await applySettings(payload)
      } else if (message.type === 'activity') {
        applyActivity(payload)
      } else if (message.type === 'agent_phase') {
        applyAgentPhase(payload)
      } else if (message.type === 'agent_status') {
        applyAgentStatus(payload)
      } else if (message.type === 'agents_snapshot') {
        fetchAgentsSnapshot()
      } else if (message.type === 'agent_bubble') {
        // 插件向桌宠发文本（走气泡）——按插件身份着色，与其它插件气泡区分。
        // 色值走 payload.accent（插件在 register 时声明、总线透传），
        // 这样桌宠窗口无需加载管理页的插件注册表也能正确着色。
        const text = String(payload.text || payload.content || '').trim()
        if (text) {
          showSpeechBubble(
            text,
            Number(payload.duration_ms) || 0,
            messageResponseId(payload),
            String(payload.agent_id || ''),
            String(payload.accent || ''),
          )
        }
      } else if (message.type === 'agent_stream') {
        // M1 逐 token 流式：插件的正文增量 → 气泡**追加式**渲染（不是一次性整段）。
        // 与 agent_bubble 的分工：agent_bubble = "说一句完整的话"（气泡自己按字均速
        // 打字机）；agent_stream = "把上游逐块交来的正文按上游节奏铺开"。
        applyAgentStream(payload)
      } else if (message.type === 'agent_image') {
        // Agent 发来的图片（大肥鱼表情包等）：显示在气泡里。
        // ★ 2026-10-22 修正：以前无条件走 showImageInBubble()，而那个函数是给
        //   "点击互动的随机图"用的 —— 它会固定 3 秒后自动消失、且沿用点击互动的身份色。
        //   结果是大肥鱼发的表情包**3 秒就没了**、颜色也不对。
        //   现在"带 agent_id 的图片"= 某位 Agent 说的话的一部分：
        //   走气泡身份色 + 用 payload.hold_ms 决定停留时长，不再 3 秒自毁。
        const imgAgentId = String(payload.agent_id || '')
        const imgAccent = String(payload.accent || '')
        const imgHold = Number(payload.hold_ms) || 0
        if (imgAgentId) {
          applyBubbleAgentAccent(imgAgentId, imgAccent)
          showImageInBubble({
            url: payload.url,
            mtime: Date.now(),
            responseId: String(payload.response_id || messageResponseId(payload) || ''),
            holdMs: imgHold > 0 ? imgHold : 8000,
            fallbackText: String(payload.text || ''),
            fallbackAccent: imgAccent,
            fallbackAgentId: imgAgentId,
          })
        } else {
          // 无身份的图片 = 旧的点击互动通路，行为保持不变
          showImageInBubble({ url: payload.url, mtime: Date.now() })
        }
      } else if (message.type === 'agent_audio') {
        // ★ 点歌 / 语音：大肥鱼把音频发过来了，桌宠**直接播出来**。
        //   来源：AstrBot 的 astrbot_plugin_music 在"单曲模式"下会把歌当 `[FILE]xxx.mp3` 发回，
        //   后端下载成 data: URL 后经 agent_audio 推过来（见 companion.py 的 audio_attachments）。
        //   播放器复用桌宠自己那套（currentAudio + 音量设置），所以"关掉语音"时不会突然出声；
        //   口型/波形分析也一并接上，和正常说话一样有嘴型。
        playAgentAudio(payload)
      } else if (message.type === 'agent_strip') {
        // 7.6 横条（DSH 流式提示专用窗位）——**独立于气泡的第三条通路**。
        // 走核心 API `window.__mioPetStrip`，渲染端不直接改 DOM。
        // 与 agent_stream / agent_bubble 互不影响：横条被关掉时这里返回 false，
        // 气泡照常工作；反之亦然（用户裁决：三条通路独立管理）。
        applyAgentStrip(payload)
      // DSH 专用化（用户裁决 2026-10-17）：小智专用的 4 个消息分支已整体删除 ——
      //   'speak' / 'speech_interrupt' / 'visual_event' / 'speech-bubble'。
      //   它们全部由小智插件（xiaozhi-plugin.js / pet-xz-audio.js）驱动，
      //   而该插件与其后端 /api/xiaozhi/* 路由已阉割。将来做 DSH 语音请走新的 DSH 通路。
      } else if (message.type === 'foreground_changed') {
        handleForegroundChanged(payload)
      } else if (message.type === 'chat_window_state') {
        if (!electronRuntime) window.mioDesktop?.setChatWindowOpen?.(Boolean(payload.open))
      } else if (message.type === 'motion_preview') {
        // 用户主动预览动作：force 强制即时播放（绕过节流，避免连续点击/与待机动作撞车被吞）
        const _mpGroup = String(payload.group || '')
        const _mpIndex = Number.isInteger(payload.index) ? payload.index : undefined
        const _mpPlayed = playMotion(_mpGroup, _mpIndex, { force: true })
        previewFeedback({ kind: 'motion', group: _mpGroup, index: _mpIndex, played: _mpPlayed })
        // 动作预览 8s 后恢复待机动作（当前无其他活动时），防止动作播完不回待机
        window.clearTimeout(motionPreviewResetTimer)
        motionPreviewResetTimer = window.setTimeout(() => {
          if (!model || currentActivity !== 'idle') return
          playMotion(semanticMotion('idle'), undefined, { force: true })
        }, 8000)
      } else if (message.type === 'expression_preview') {
        // ★ 2026-10-24：带 phase 的试演（任务状态「试演」按钮）走后端下发的绑定，
        //   而不是渲染端缓存 —— 设置页点了「保存」后端已落库，但渲染端 settings 可能还没
        //   被 settings_changed/poll 刷新到（或者根本还没保存），用它缓存的值必播错表情。
        //   后端按 model_id 解析后直接给最终结果：expression = 表情文件名或情绪槽名。
        if (payload.phase) {
          const previewPhase = String(payload.phase)
          const requested = String(payload.expression || '')
          // 试演指定的模型：先记下来并等它就绪（就绪后立刻重播一次），再判定播放结果
          const previewModel = String(payload.model_id || '')
          if (previewModel && previewModel !== currentModelId) {
            pendingPreviewModel = previewModel
            const target = previewModel
            armPreviewAfterModelReady(async () => {
              // 等模型真的换成 target 再播；最多 12s（大模型 28MB 也够）
              for (let i = 0; i < 60; i += 1) {
                if (currentModelId === target && model?.expression) return true
                await new Promise((resolve) => window.setTimeout(resolve, 200))
              }
              return false
            }, { phase: previewPhase, expression: requested, kind: String(payload.kind || '') })
            return
          }
          playPhasePreview({ phase: previewPhase, expression: requested, kind: String(payload.kind || '') })
        } else if (payload.expression && model?.expression) {
          const previewExpression = String(payload.expression)
          Promise.resolve(model.expression(previewExpression))
            .then(() => previewFeedback({ kind: 'expression', expression: previewExpression, played: true }))
            .catch(() => previewFeedback({ kind: 'expression', expression: previewExpression, played: false }))
          // 预览表情 5.5s 后自动恢复当前情绪表情（小智联动/默认中性），防止表情卡住不回待机
          window.clearTimeout(expressionPreviewResetTimer)
          expressionPreviewResetTimer = window.setTimeout(() => {
            if (!model?.expression) return
            const restore = expressionForEmotion(currentEmotion)
            if (restore && restore !== previewExpression) {
              Promise.resolve(model.expression(restore)).catch(() => {})
            } else if (!restore) {
              // 找不到可恢复的自然表情 → 重置默认，防止预览表情卡住不回待机
              resetModelExpression()
            }
          }, 5500)
        }
      } else if (message.type === 'shutdown') {
        const bridge = await waitForBridge()
        await bridge.close_pet()
      }
    }
    socket.onclose = () => {
      window.clearInterval(socketPingTimer)
      if (!backendOfflineSince) backendOfflineSince = Date.now()
      activityIndicator.classList.add('offline')
      activityIndicator.title = 'Mio 已离线，正在重连'
      if (!backendOfflineTimer) {
        backendOfflineTimer = window.setTimeout(() => {
          backendOfflineTimer = null
          if (backendOfflineSince) showSpeechBubble('Agent 已离线，正在重连', 0, 'agent-offline')
        }, 1200)
      }
      const delay = Math.min(15000, 500 * (2 ** Math.min(socketRetry, 5))) + Math.random() * 300
      socketRetry += 1
      socketRetryTimer = window.setTimeout(connectSocket, delay)
    }
    socket.onerror = () => socket.close()
  }

  async function trackCursor() {
    if (!model || !settings.live2d_follow_cursor || electronRuntime || !window.pywebview?.api) return
    try {
      const cursor = await window.pywebview.api.cursor_state()
      if (cursor?.ok) model.focus(Number(cursor.x || 0), Number(cursor.y || 0))
    } catch (_) {}
  }

  function idleTick() {
    if (!model || !settings.live2d_idle_motion || Date.now() < nextIdleMotionAt) return
    playMotion(semanticMotion('idle'))
    nextIdleMotionAt = Date.now() + 45000 + Math.random() * 45000
  }

  function pointHitsModel(clientX, clientY) {
    if (!model || !model.visible) return false
    const bounds = model.getBounds()
    return clientX >= bounds.x && clientX <= bounds.x + bounds.width
      && clientY >= bounds.y && clientY <= bounds.y + bounds.height
  }

  function clickThroughLocked() {
    return electronRuntime && Boolean(settings.live2d_click_through_locked)
  }

  function updateContextMenuLabels() {
    if (speechBubbleButton) {
      speechBubbleButton.textContent = settings.live2d_speech_bubble_enabled === false
        ? '显示说话气泡'
        : '隐藏说话气泡'
    }
    // ★ 流式提示开关 —— 现在它控制的是**横条**（用户裁决：流式正文走横条、气泡只放工具状态）。
    //   判定同时看两个因素：
    //     - settings.live2d_stream_text_enabled（用户总开关）
    //     - 主体 localStorage 的 dismissed（用户点过 ✕）
    if (streamBubbleButton) {
      const streamOff = settings.live2d_stream_text_enabled === false
        || !!(window.__mioPetStrip && window.__mioPetStrip.isDismissed())
      streamBubbleButton.textContent = streamOff ? '显示流式提示' : '隐藏流式提示'
    }
    // 兼容：旧版菜单若还留着独立的「横条」按钮（data-action="strip"），让它与上面同源
    if (stripButton) {
      const stripOn = !(window.__mioPetStrip && window.__mioPetStrip.isDismissed())
      stripButton.textContent = stripOn ? '隐藏横条' : '显示横条'
    }
    // DSH 专用化：原「截图提问」按钮文案更新已随该功能移除
    if (agentBadgeButton) {
      agentBadgeButton.textContent = agentBadgeEnabled() ? '隐藏状态徽标' : '显示状态徽标'
    }
    // A2 上下文占用药丸：只控制"压力数字"，与整块状态徽标分开开关
    if (ctxMeterButton) {
      ctxMeterButton.textContent = ctxMeterEnabled() ? '隐藏上下文占用' : '显示上下文占用'
      ctxMeterButton.hidden = !agentBadgeEnabled()   // 徽标本体都隐藏时，这个子项没有意义
    }
  }

  let lastBubblePos = null
  let lastBubblePosAt = 0
  function updateSpeechBubblePosition(force = false) {
    if (!model || speechBubble.hidden) return
    // 节流：拖动路径每帧调用，getBounds 是全模型遍历重操作；
    // 100ms 节流（≈10Hz）跟随足够，打字机/定位场景用 force 立即刷新
    const now = performance.now()
    if (!force && now - lastBubblePosAt < 100) return
    lastBubblePosAt = now
    const bounds = model.getBounds()
    const valid = bounds && bounds.width > 0 && bounds.height > 0
    if (!valid) {
      // 模型不可用（切换/加载中 getBounds 退化为 0,0）→ 保持上次位置，避免气泡飞到左上角
      if (!lastBubblePos) return
    } else {
      const bubbleBounds = speechBubble.getBoundingClientRect()
      const margin = 8
      const preferredLeft = bounds.x + bounds.width * 0.62
      const fallbackLeft = bounds.x - bubbleBounds.width + bounds.width * 0.38
      const useLeftSide = preferredLeft + bubbleBounds.width > window.innerWidth - margin
      const left = Math.max(
        margin,
        Math.min(window.innerWidth - bubbleBounds.width - margin, useLeftSide ? fallbackLeft : preferredLeft),
      )
      let top = Math.max(
        margin,
        Math.min(window.innerHeight - bubbleBounds.height - margin, bounds.y + bounds.height * 0.1 - bubbleBounds.height),
      )
      // ★ 避让 Agent 徽标（2026-10-22 实测：气泡盖住了「DSH · 执行工具」这枚 chip）。
      //   徽标默认钉在模型头顶上方，气泡默认钉在模型 10% 高度处，两者在"模型被缩小/
      //   图片气泡较高"时会重叠。这里检测矩形相交，把气泡**上移**到徽标之上；
      //   上面放不下就下移到徽标之下，都放不下才保持原位（宁可重叠也别跑到屏幕外）。
      const badgeEl = document.getElementById('agent-badge')
      if (badgeEl && badgeEl.style.opacity !== '0') {
        const badgeRect = badgeEl.getBoundingClientRect()
        const bubbleRect = { left, top, right: left + bubbleBounds.width, bottom: top + bubbleBounds.height }
        const overlaps = !(
          bubbleRect.right <= badgeRect.left
          || bubbleRect.left >= badgeRect.right
          || bubbleRect.bottom <= badgeRect.top
          || bubbleRect.top >= badgeRect.bottom
        )
        if (overlaps) {
          const above = badgeRect.top - bubbleBounds.height - 6
          const below = badgeRect.bottom + 6
          if (above >= margin) {
            top = above
          } else if (below + bubbleBounds.height <= window.innerHeight - margin) {
            top = below
          }
        }
      }
      lastBubblePos = { left: Math.round(left), top: Math.round(top), useLeftSide }
    }
    speechBubble.style.left = `${lastBubblePos.left}px`
    speechBubble.style.top = `${lastBubblePos.top}px`
    speechBubble.classList.toggle('align-left', !lastBubblePos.useLeftSide)
  }

  // 气泡身份色：把插件声明的 accent 写到气泡上（CSS 按 data 属性套用）。
  // 未声明 accent 的插件/小智默认气泡 → 清掉标记，回到原样式。
  // accentFromPayload 是总线随 agent_bubble 透传下来的色值（优先级最高）。
  function applyBubbleAgentAccent(agentId, accentFromPayload) {
    if (!speechBubble) return
    const id = String(agentId || '')
    const accent = id ? agentAccentOf(id, accentFromPayload || AGENT_ACCENTS[id] || '') : ''
    if (accent) {
      speechBubble.dataset.agentId = id
      speechBubble.dataset.agentAccent = accent
      speechBubble.style.setProperty('--bubble-accent', accent)
    } else {
      delete speechBubble.dataset.agentAccent
      delete speechBubble.dataset.agentId
      speechBubble.style.removeProperty('--bubble-accent')
    }
  }

  /**
   * 当前气泡是否正在"说一句完整的话"（用来决定要不要让位给别的身份）。
   * 判据很保守，只拦"正在打字 / 打完了还在停留"这两种：
   *   · 正在打字机输出（还有字没铺完）→ 被顶掉会看到半句话；
   *   · 打完了但还挂着（有停留计时器）→ 是刚说的一句话，别立刻顶。
   * 图片气泡（image-mode）**不算**：它已经展示够久了，允许被文字顶掉。
   */
  function bubbleIsSpeakingNowFor(agentId) {
    if (!speechBubble || speechBubble.hidden) return false
    if (String(speechBubble.dataset.agentId || '') !== String(agentId || '')) return false
    if (speechBubble.classList.contains('image-mode')) return false
    const typing = speechBubbleVisibleCount < speechBubbleCharacterCount
    const holding = Boolean(speechBubbleHideTimer)
    return typing || holding
  }

  function showSpeechBubble(text, durationMs = 0, responseId = '', agentId = '', accent = '') {
    if (settings.live2d_speech_bubble_enabled === false || !String(text || '').trim()) {
      hideSpeechBubble()
      return
    }
    // ★ 气泡抢占保护（2026-10-22 实测踩到）：DSH 会在工具执行期间每 2 秒播报一次
    //   「正在用 pwsh 干活…」，而同一时刻大肥鱼可能正在说一句**重要的话**
    //   （她的回复 / 图片附件的说明）。工具播报把她的文字瞬间顶掉后，
    //   界面上就只剩"正在用 pwsh 干活…"——用户以为她的话没显示出来。
    //   规则：**同一身份**可以互相打断（她说新话当然要顶掉旧的）；
    //         **跨身份**时，若当前气泡正在说一句完整的话，就不让工具播报抢。
    //   注意不能用"谁更重要"的等级表：这里只有一个判据——对方是不是工具播报。
    const incomingAgent = String(agentId || '')
    const currentAgent = String(speechBubble.dataset.agentId || '')
    if (
      !speechBubble.hidden
      && incomingAgent
      && currentAgent
      && incomingAgent !== currentAgent
      && bubbleIsSpeakingNowFor(currentAgent)
    ) {
      return
    }
    // 别的来源（插件气泡/点击互动/唤醒词）要用这个框了：先中断流式会话，
    // 否则两套计时器会同时往 textContent 里写，出现"跳字/回退"。
    cancelAgentStream()
    // 气泡身份色：不同插件的气泡用各自专属色区分
    applyBubbleAgentAccent(agentId, accent)
    // 退出图片模式（点击互动的图片泡泡与文本共用同一个框）
    speechBubble.classList.remove('image-mode')
    const normalizedResponseId = String(responseId || '')
    const normalizedText = String(text).trim()
    if (!speechBubble.hidden && normalizedResponseId && normalizedResponseId === speechBubbleResponseId) {
      return
    }
    speechBubbleResponseId = normalizedResponseId
    window.clearTimeout(speechBubbleTimer)
    window.clearTimeout(speechBubbleHideTimer)
    speechBubbleHideTimer = null
    const characters = Array.from(normalizedText)
    speechBubbleCharacterCount = characters.length
    speechBubbleVisibleCount = 0
    speechBubble.style.width = ''
    speechBubble.style.visibility = 'hidden'
    speechBubbleText.textContent = characters.join('')
    speechBubble.hidden = false
    const measuredWidth = Math.ceil(speechBubble.getBoundingClientRect().width)
    speechBubble.style.width = `${Math.max(72, Math.min(260, measuredWidth))}px`
    speechBubbleText.textContent = ''
    speechBubble.style.visibility = ''
    // ★ 气泡文字**整段直接出现**（2026-10-22 用户裁决，第三次调整）。
    //   演进：180ms/字（太慢，40 字要 7 秒）→ 28ms + 每次 2~6 字（仍能看到"爬字"）
    //         → **取消打字机，一次性铺满**。
    //   理由：气泡是"看一眼就走"的界面，逐字动画只会拖慢阅读；
    //   真正的打字质感由流式（agent_stream）提供，不该把已经完整的文本再慢慢吐一遍。
    speechBubbleText.textContent = characters.join('')
    speechBubbleText.scrollTop = speechBubbleText.scrollHeight
    speechBubbleVisibleCount = characters.length
    speechBubbleCharacterCount = characters.length
    updateSpeechBubblePosition(true)
    // 停留时长（2026-10-24 用户裁决：**6~8 秒**，原来是 3 秒太快看不清）。
    //   规则：调用方给了 duration_ms → 用它（并夹到 6~8 秒）；
    //         没给 → 按字数取：短句 6 秒、长句最多 8 秒。
    speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, bubbleHoldMs(durationMs, characters.length))
  }

  /**
   * 气泡该停留多久（毫秒）。★ 2026-10-24 用户裁决：6~8 秒。
   *
   * 为什么不直接用调用方给的 duration_ms：后端各处还硬编码着 3000（观察 3 秒、
   * 大肥鱼回复 3 秒、DSH 工具播报 4 秒），逐个改容易漏。这里统一收口：
   *   · 下限 BUBBLE_HOLD_MIN_MS —— 再短就"看不清就没了"（用户原话）；
   *   · 上限 BUBBLE_HOLD_MAX_MS —— 再长会一直挡在桌面上。
   * 字数多的稍停久一点，但也只到上限为止。
   */
  const BUBBLE_HOLD_MIN_MS = 6000
  const BUBBLE_HOLD_MAX_MS = 8000

  function bubbleHoldMs(requested, charCount = 0) {
    const asked = Number(requested) > 0 ? Number(requested) : 0
    // 没给时长：按字数在 6→8 秒之间线性过渡（约 40 字到顶）
    const byLength = BUBBLE_HOLD_MIN_MS + Math.round(
      Math.min(1, Math.max(0, Number(charCount) || 0) / 40) * (BUBBLE_HOLD_MAX_MS - BUBBLE_HOLD_MIN_MS),
    )
    const value = asked > 0 ? Math.max(asked, byLength) : byLength
    return Math.min(BUBBLE_HOLD_MAX_MS, Math.max(BUBBLE_HOLD_MIN_MS, value))
  }

  function _legacyTypingBubble(text, durationMs, responseId, agentId, accent) {
    if (settings.live2d_speech_bubble_enabled === false || !String(text || '').trim()) {
      hideSpeechBubble()
      return
    }
    cancelAgentStream()
    applyBubbleAgentAccent(agentId, accent)
    speechBubble.classList.remove('image-mode')
    const normalizedResponseId = String(responseId || '')
    const normalizedText = String(text).trim()
    speechBubbleResponseId = normalizedResponseId
    window.clearTimeout(speechBubbleTimer)
    window.clearTimeout(speechBubbleHideTimer)
    speechBubbleHideTimer = null
    const characters = Array.from(normalizedText)
    speechBubbleCharacterCount = characters.length
    speechBubbleVisibleCount = 0
    speechBubble.style.width = ''
    speechBubble.style.visibility = 'hidden'
    speechBubbleText.textContent = characters.join('')
    speechBubble.hidden = false
    const measuredWidth = Math.ceil(speechBubble.getBoundingClientRect().width)
    speechBubble.style.width = `${Math.max(72, Math.min(260, measuredWidth))}px`
    speechBubbleText.textContent = ''
    speechBubble.style.visibility = ''
    const perTick = characters.length <= 12 ? 2 : characters.length <= 40 ? 3 : characters.length <= 90 ? 5 : 6
    const intervalMs = Number(durationMs) > 0
      ? Math.max(16, Math.min(90, (Number(durationMs) * 0.92) / Math.max(1, characters.length / perTick)))
      : 28
    const revealNext = () => {
      if (speechBubble.hidden || settings.live2d_speech_bubble_enabled === false) return
      // 每次多吐几个字（上面算好的 perTick）
      speechBubbleVisibleCount = Math.min(characters.length, speechBubbleVisibleCount + perTick)
      speechBubbleText.textContent = characters.slice(0, speechBubbleVisibleCount).join('')
      speechBubbleText.scrollTop = speechBubbleText.scrollHeight
      updateSpeechBubblePosition(true)
      if (speechBubbleVisibleCount < characters.length) {
        speechBubbleTimer = window.setTimeout(revealNext, intervalMs)
      } else if (Number(durationMs) > 0) {
        speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, Number(durationMs))
      }
    }
    revealNext()
  }

  function hideSpeechBubble() {
    cancelAgentStream()
    window.clearTimeout(speechBubbleTimer)
    window.clearTimeout(speechBubbleHideTimer)
    speechBubbleTimer = null
    speechBubbleHideTimer = null
    speechBubbleCharacterCount = 0
    speechBubbleVisibleCount = 0
    speechBubbleResponseId = ''
    speechBubble.hidden = true
    speechBubble.style.visibility = ''
    speechBubble.style.width = ''
    speechBubble.classList.remove('image-mode')
    speechBubbleText.textContent = ''
    // ★ 必须清掉图片的 src（2026-10-22 修）：以前只移除 image-mode 类、不清 src，
    //   一旦显示过图片，气泡里就一直挂着**上一张图**；下次来文字时 image-mode 被加回去，
    //   文字气泡会突然变成旧图 —— 用户看到的就是"说明明在说话却显示上一张表情包"。
    const bubbleImg = document.getElementById('speech-bubble-img')
    if (bubbleImg) {
      bubbleImg.removeAttribute('src')
      bubbleImg.hidden = true
    }
  }

  // -------------------------------------------------------------------------
  // M1 逐 token 流式：把插件（如 DSH）交来的正文增量，按**上游原始节奏**追加
  // -------------------------------------------------------------------------
  // 与 showSpeechBubble 的区别（这是两条独立路径，别合并）：
  //   showSpeechBubble：一端是"完整文本 + 期望总时长"，气泡自己算每字间隔；
  //   applyAgentStream：一端是"分块文本 + 每块之间的毫秒间隔(dt)"，气泡只负责
  //                     按时序把块贴上去——上游是快是慢，气泡就跟着是快是慢。
  //
  // 三个关键设计（都有踩坑理由）：
  //   1) **节奏下限** STREAM_MIN_STEP_MS：上游 provider 常把几十个 token 一次性
  //      flush（实测 dt 多为 0），直接照抄会"啪"地全段出现，等于没有流式感。
  //      故对每块间隔取 max(dt, 下限)——注意是**只垫高不压低**：真的慢就跟着慢。
  //   2) **总时长封顶** STREAM_MAX_TOTAL_MS：防病态日志（实测有单帧 dt 累计 30s）
  //      把气泡一直挂住；超了按比例压缩，保留相对节奏。
  //   3) **最终文本校正**：块间拼接可能因上游丢块/重复而与权威全文不一致，收尾
  //      时用 final_text 覆盖一次，保证"零丢字、零重复"。
  const STREAM_MIN_STEP_MS = 24
  const STREAM_MAX_STEP_MS = 1200
  const STREAM_MAX_TOTAL_MS = 30000
  let streamState = null

  /** 中断当前流（不隐藏气泡本身——由调用方决定后续动作）。 */
  function cancelAgentStream() {
    if (!streamState) return
    window.clearTimeout(streamState.timer)
    window.clearTimeout(streamState.holdTimer)
    streamState = null
  }

  /** 流播完：把权威全文校正上去，并按文本长度停留一会儿再消失。 */
  function finishAgentStream(responseId, finalText, rendered) {
    if (!streamState || streamState.responseId !== responseId) return
    const strip = window.__mioPetStrip
    const authoritative = String(finalText || '').trim()
    // 权威全文校正：块间拼接可能因上游丢块/重复而与 final_text 不一致。
    // 横条没有"直接设文本"的契约方法（show 会重开一段），故这里用 show 收尾：
    // 用权威全文覆盖一次，并给出停留时长 —— 语义等同气泡时代的"收尾校正 + hold"。
    const chars = Array.from(authoritative || String(rendered || '')).length
    const holdMs = Math.max(3500, Math.min(12000, chars * 60))
    if (strip) {
      strip.show(authoritative || String(rendered || ''), { durationMs: holdMs })
    }
    streamState.holdTimer = window.setTimeout(() => {
      if (streamState && streamState.responseId === responseId) {
        cancelAgentStream()
        // 到点收起横条内容（不改"用户已关闭"状态）
        if (strip) strip.hide()
      }
    }, holdMs + 200)
  }

  function applyAgentStream(payload) {
    if (!payload) return
    // ★★ 用户裁决（2026-10-17 二次对齐）：**流式正文走横条，不进气泡** ★★
    //
    // 三条通路各司其职（别再揉在一起）：
    //   ┌ 气泡 #speech-bubble   ← agent_bubble：**工具状态**，如「正在用 read 干活…」
    //   ├ 横条 #pet-strip       ← agent_stream：**DSH 下发的流式正文**（逐 token 铺开）
    //   └ （气泡与横条互斥使用，不再抢同一个框）
    //
    // 为什么这样分：用户原话「把 DSH 下发的流式状态放进横条里，气泡里只显示使用工具情况，
    //   流式话语用横条显示不在气泡显示」。此前把流式正文塞进气泡，会和工具状态气泡打架
    //   （一个要逐字铺、一个要整句停 4 秒），体验上互相打断。
    if (settings.live2d_stream_text_enabled === false) return
    const texts = Array.isArray(payload.texts) ? payload.texts.map((t) => String(t == null ? '' : t)) : []
    const finalText = String(payload.final_text || '')
    // 只认正文（text-chunks）。上游将来若新增 reasoning/tool-call 之类的流，
    // 缺了这道判断就会把**模型推理草稿**直接铺到横条上——那是明确的越界。
    const frame = String(payload.frame || 'text-chunks')
    if (frame !== 'text-chunks') return
    if (!texts.join('') && !finalText.trim()) return
    // B4 降级：上游只给了权威全文、没给增量（老日志/丢帧）时整块上屏。
    if (!texts.length) texts.push(finalText.trim())

    const strip = window.__mioPetStrip
    // 主体没有横条（旧版桌宠）→ 静默忽略。**不再回落到气泡** ——
    // 回落会让"流式又跑回气泡"，正是本次要消除的错位。
    if (!strip) return

    const responseId = [
      'agent-stream',
      String(payload.agent_id || ''),
      String(payload.session || ''),
      String(payload.turn == null ? '' : payload.turn),
      String(payload.step == null ? '' : payload.step),
      String(payload.index == null ? 0 : payload.index),
    ].join(':')
    // 同一条消息重复下发（例如边车重放）直接忽略：动画不该从头再来一遍
    if (streamState && streamState.responseId === responseId) return

    cancelAgentStream()
    streamState = { responseId, index: 0, timer: null, holdTimer: null }

    // 清空横条并以 sticky 模式开流：sticky = 不回自动隐藏计时，由收尾统一排期
    strip.show('', { sticky: true, sessionId: String(payload.session || '') })

    const dt = Array.isArray(payload.dt) ? payload.dt : []
    const steps = []
    for (let i = 0; i < texts.length - 1; i += 1) {
      const raw = Number(dt[i])
      const value = Number.isFinite(raw) && raw > 0 ? raw : 0
      steps.push(Math.min(STREAM_MAX_STEP_MS, Math.max(STREAM_MIN_STEP_MS, value)))
    }
    let total = steps.reduce((a, b) => a + b, 0)
    if (total > STREAM_MAX_TOTAL_MS) {
      const k = STREAM_MAX_TOTAL_MS / total
      for (let i = 0; i < steps.length; i += 1) steps[i] = Math.max(1, steps[i] * k)
      total = steps.reduce((a, b) => a + b, 0)
    }

    // ★ 流式正文铺到**横条**（不是气泡）。sticky 已在上面 show 时开启，
    //   这里只负责按上游 dt 节奏逐块 append。
    let shown = ''
    const step = () => {
      if (!streamState || streamState.responseId !== responseId) return
      // 只看流式自己的开关
      if (settings.live2d_stream_text_enabled === false) {
        // 用户在播放途中关掉流式开关：立即收尾，不留半截文本挂在横条上
        cancelAgentStream()
        if (strip) strip.hide()
        return
      }
      const chunk = texts[streamState.index]
      shown += chunk
      if (strip) strip.append(chunk, { sessionId: String(payload.session || '') })
      streamState.index += 1
      if (streamState.index < texts.length) {
        // 第 i 块之后等 steps[i-1]（dt 描述的是"块间间隔"）
        streamState.timer = window.setTimeout(step, steps[streamState.index - 1])
      } else {
        // ★ 最后一块贴完：把"下一步定时器"清成 null 再收尾。
        //   原来这里不清，`streamState.timer` 会永远留着一个**已失效的定时器 id**
        //   （truthy），于是流走完后内部状态自相矛盾：既"有 timer"又"有 hold"。
        //   这会让任何"是否仍在播"的判断都不可靠（本仓库 E2E 的偶发失败正是
        //   基于这个歧义状态做的推断）。清掉后语义明确：
        //     index <  texts.length  ⇒ timer 有值（正在播）
        //     index === texts.length ⇒ timer 为 null、holdTimer 有值（播完停留中）
        streamState.timer = null
        finishAgentStream(responseId, finalText, shown)
      }
    }
    // 首块立即上屏：流式的"首字延迟"取决于上游何时把第一块交来，气泡不额外引入延迟
    step()
  }

  // ---------------------------------------------------------------------------
  // 7.6 横条投递：WS `agent_strip` → 核心 API `window.__mioPetStrip`
  // ---------------------------------------------------------------------------
  // 为什么要有一条独立通路（而不是复用 agent_stream）：
  //   `__mioPetStrip` 是**桌宠窗口**的核心 API，而插件跑在 DSH 宿主进程、
  //   其注入行所在的又是 **DSH Web GUI 窗口** —— 三者互不相通。
  //   所以横条内容必须经后端总线转发：插件 → /api/plugin/dsh/strip → 总线
  //   → WS agent_strip → 这里 → __mioPetStrip。
  //
  // 与 agent_stream / agent_bubble 的**独立性**（用户裁决）：
  //   本函数只碰横条；横条被用户关掉时 `show/append` 会返回 false（静默忽略），
  //   气泡那两条通路完全不受影响。反过来也一样。
  function applyAgentStrip(payload) {
    if (!payload) return false
    const api = window.__mioPetStrip
    // 主体没实现横条（旧版桌宠）时静默忽略：不报错、不重试风暴。
    if (!api) return false
    const kind = String(payload.kind || '').toLowerCase()
    try {
      if (kind === 'show') {
        return api.show(String(payload.text || ''), {
          sessionId: String(payload.session || ''),
          sticky: Boolean(payload.sticky),
          durationMs: Number(payload.durationMs) || 0,
        }) === true
      }
      if (kind === 'append') {
        return api.append(String(payload.text || ''), {
          sessionId: String(payload.session || ''),
        }) === true
      }
      if (kind === 'hide') {
        api.hide()
        return true
      }
      if (kind === 'style') {
        // 皮肤由主体落地（插件不碰 DOM/CSS 类）
        api.applyStyle(String(payload.styleId || ''))
        return true
      }
      return false
    } catch (_) {
      // 契约要求主体任何方法都不得抛；这里再兜一层，绝不让一条坏消息带崩渲染循环
      return false
    }
  }

  async function persistCompanionSetting(key, value) {
    settings[key] = value
    await request('/api/companion/settings', {
      method: 'PATCH',
      body: JSON.stringify({ [key]: value }),
    })
  }

  // A组 点击互动：点桌宠 → 随机语句 / 随机图片，都显示在**说话气泡框**里
  // （复用小智消息的同一个气泡：同框/同尾巴/同位置/同打字机节奏的图片变体）。
  function showImageInBubble(entry) {
    if (settings.live2d_speech_bubble_enabled === false) return
    const imgEl = document.getElementById('speech-bubble-img')
    if (!imgEl || !entry?.url) return
    window.clearTimeout(speechBubbleTimer)
    window.clearTimeout(speechBubbleHideTimer)
    speechBubbleHideTimer = null
    // entry.responseId 存在 = 这条图属于某位 Agent 的回复（不是点击互动），
    // 用它的 id 归到同一条气泡，避免和该 Agent 的文字气泡互相打断。
    const isAgentImage = Boolean(String(entry.responseId || ''))
    speechBubbleResponseId = isAgentImage
      ? String(entry.responseId)
      : `click-image-${Date.now()}`
    speechBubble.classList.add('image-mode')
    // ★ 2026-10-22 修「图片显示、文字气泡消失」的第二步：
    //   entry.fallbackText 是"这一轮她说的那句话"，以前**传进来了却完全没用**
    //   （showSpeechBubble 已经先显示过文字，这里再切图就把文字覆盖成空）。
    //   现在把文字写回气泡，与图片**同时显示**（CSS 那边也已放开通配）。
    const imgText = String(entry.fallbackText || '').trim()
    if (imgText) {
      speechBubbleText.textContent = imgText
      speechBubbleCharacterCount = Array.from(imgText).length
      speechBubbleVisibleCount = Array.from(imgText).length
      speechBubble.removeAttribute('data-empty-text')
    } else {
      // 纯图（点击互动 / 她只发图不说话）：把文字清空，让 CSS 收掉那一行
      speechBubbleText.textContent = ''
      speechBubble.setAttribute('data-empty-text', '1')
    }
    // data: URL / blob: 不能再拼 ?v=，否则 src 直接失效（大肥鱼发的图就是 data: URL）
    const rawUrl = String(entry.url)
    const cacheSafe = /^(data:|blob:)/i.test(rawUrl)
    imgEl.src = cacheSafe ? rawUrl : rawUrl + '?v=' + String(entry.mtime || Date.now())
    speechBubble.style.width = '232px'
    speechBubble.hidden = false
    updateSpeechBubblePosition(true)
    // 气泡停留（2026-10-24 用户裁决：**6~8 秒**，原 3 秒看不清就没了）。
    // Agent 图带了 hold_ms 就尊重它（同样夹在 6~8 秒之间）；点击互动的随机图按字数取。
    const baseHold = bubbleHoldMs(
      isAgentImage ? Number(entry.holdMs) || 0 : 0,
      speechBubbleCharacterCount,
    )
    speechBubbleHideTimer = window.setTimeout(hideSpeechBubble, baseHold)
  }

  async function showClickTalk() {
    // 1) 点击序列模式：配置了 first/queue 就按序列推进（首次泡 → 队列 → 循环）
    const item = nextClickBubbleItem()
    if (item !== null) {
      const resolved = resolveBubbleItem(item)
      if (resolved && resolved.image) {
        const imgApi = window.__mioPetRandomImage
        if (imgApi) {
          const list = await imgApi.refresh()
          if (Array.isArray(list) && list.length) {
            const im = imgApi.pick()
            if (im) { showImageInBubble(im); return }
          }
        }
        showSpeechBubble('（素材库还没有图片）', 3000, `click-talk-${Date.now()}`)
        return
      }
      if (resolved && resolved.text) {
        showSpeechBubble(resolved.text, 3000, `click-talk-${Date.now()}`)
        return
      }
    }
    // 2) 缺省随机模式：素材库有图时 45% 概率出图片，否则出随机语句（复用空闲自语内容池）
    try {
      const imgApi = window.__mioPetRandomImage
      if (imgApi) {
        const list = await imgApi.refresh()
        if (Array.isArray(list) && list.length && Math.random() < 0.45) {
          const im = imgApi.pick()
          if (im) { showImageInBubble(im); return }
        }
      }
    } catch (_) {}
    const talk = window.__mioPetIdleTalk
    // 3s 自动消失（用户裁决：点击弹出的气泡不要一直挂着；打字机节奏随 3s 收敛）
    if (talk) showSpeechBubble(talk.pick(anyAgentBusy()), 3000, `click-talk-${Date.now()}`)
  }

  // ---- 点击序列（whale 的"首次点击泡 + 再次点击队列"）：配置在「泡泡 → 点击互动」----
  let clickSeqStep = 0
  function clickSequence() {
    const cfg = settings.pet_click_bubbles
    if (!cfg || typeof cfg !== 'object') return null
    const first = String(cfg.first || '').trim()
    const queue = Array.isArray(cfg.queue)
      ? cfg.queue.map((x) => String(x || '').trim()).filter(Boolean)
      : []
    if (!first && !queue.length) return null
    return { first, queue }
  }

  /** 返回本次点击应显示的项（'' 表示无内容）；未配置序列时返回 null（走随机模式）。 */
  function nextClickBubbleItem() {
    const seq = clickSequence()
    if (!seq) return null
    const total = (seq.first ? 1 : 0) + seq.queue.length
    const idx = clickSeqStep % total
    clickSeqStep = (clickSeqStep + 1) % total
    if (seq.first && idx === 0) return seq.first
    return seq.queue[idx - (seq.first ? 1 : 0)] || seq.first || ''
  }

  /** 项语法：`a|b|c` 等权随机；`{image}` 随机图片；其余按纯文本。 */
  function resolveBubbleItem(item) {
    const s = String(item || '').trim()
    if (!s) return null
    if (s === '{image}') return { image: true }
    if (s.indexOf('|') >= 0) {
      const parts = s.split('|').map((x) => x.trim()).filter(Boolean)
      if (parts.length) return { text: parts[Math.floor(Math.random() * parts.length)] }
    }
    return { text: s }
  }

  /**
   * 桌宠复位到**右下角**默认位置（2026-10-18 用户需求，二次修正）。
   *
   * 背景：桌宠可被拖/甩到屏幕外拉不回来；物理反弹手感怪异已回滚。
   * 用户最终裁决：**右键点锁图标 = 把桌宠叫回右下角**（左键仍是上/解锁）。
   *
   * 注意 position_x/y 的语义是模型**左上角**（见 fitModel），所以右下角 = 
   *   x = 屏宽 - 模型宽, y = 屏高 - 模型高
   * 留一点边距（12px），别让模型紧贴屏幕边缘显得局促。
   */
  async function resetToDefaultPosition() {
    if (inertiaRaf) { cancelAnimationFrame(inertiaRaf); inertiaRaf = null }
    pointerDown = null
    dragged = false
    root.classList.remove('dragging')

    const virtual = desktopState.bounds || { x: 0, y: 0 }
    const vw = Number(virtual.width) || window.innerWidth
    const vh = Number(virtual.height) || window.innerHeight
    const t = targetSize()
    const margin = 12
    // 右下角：模型完整落在屏内，右下各留 margin
    const defX = Math.max(0, Math.round(vw - t.width - margin))
    const defY = Math.max(0, Math.round(vh - t.height - margin))

    settings.position_x = defX
    settings.position_y = defY
    try {
      await request('/api/companion/position', {
        method: 'PATCH',
        body: JSON.stringify({ x: defX, y: defY }),
      })
    } catch (_) {}
    // 模型位置由 fitModel 按 settings 重算（含多屏 virtual.x/y 偏移）
    try { fitModel() } catch (_) {}
    updateSpeechBubblePosition(true)
    updateLockControlAnchor(true)
    updateMousePassThrough(true)
  }

  async function setClickThroughLocked(enabled, persist = true) {
    const locked = Boolean(enabled)
    settings.live2d_click_through_locked = locked
    root.classList.toggle('click-through-locked', locked)
    contextMenu.hidden = true
    sizePanel.hidden = true
    pointerDown = null
    dragged = false
    root.classList.remove('dragging')
    updateContextMenuLabels()
    if (electronRuntime) window.mioDesktop.setClickThroughLocked(locked)
    if (persist) {
      try { await persistCompanionSetting('live2d_click_through_locked', locked) } catch (_) {}
    }
    // ★ 2026-10-18 二次修正：解锁**不再**复位 —— 用户明确要求「左键是解锁/开锁，
    //   右键才是复位」。把两个动作拆开，解锁只改穿透状态，位置保持不动。
    if (locked) setInteractive(false)
    else updateMousePassThrough(true)
  }

  function setInteractive(interactive) {
    if (!electronRuntime || interactiveState === interactive) return
    interactiveState = interactive
    window.mioDesktop.setInteractive(interactive)
  }

  // 主进程轮询鼠标位置驱动穿透/交互：上报模型可交互区域与 UI 打开状态（节流）
  let lastModelBoundsReport = 0
  function reportModelBounds() {
    if (!electronRuntime || !window.mioDesktop || !window.mioDesktop.setModelBounds) return
    const now = performance.now()
    if (now - lastModelBoundsReport < 100) return
    lastModelBoundsReport = now
    try {
      if (!model || !model.visible) return
      const b = model.getBounds()
      if (!b || b.width <= 0 || b.height <= 0) return
      window.mioDesktop.setModelBounds({ x: b.x, y: b.y, width: b.width, height: b.height })
    } catch (_) {}
  }
  let lastUiOpenReport = null
  function reportUiOpen() {
    if (!electronRuntime || !window.mioDesktop || !window.mioDesktop.setUiOpen) return
    // UI 打开 = 任一模态面板可见（含 A7 角色图库 + 不透明度面板——历史漏报导致点击全穿透）
    let galleryOpen = false
    try {
      const g = document.getElementById('pet-gallery')
      galleryOpen = Boolean(g && !g.hidden)
    } catch (_) {}
    const opacityOpen = Boolean(opacityPanel && !opacityPanel.hidden)
    // ★ 径向菜单（2026-11-10）：漏了它就会出现"鼠标一离开模型，菜单立刻点不动"
    const pieOpen = Boolean(pieMenu && !pieMenu.hidden)
    const open = !contextMenu.hidden || !sizePanel.hidden || galleryOpen || opacityOpen || pieOpen
    if (open === lastUiOpenReport) return
    lastUiOpenReport = open
    window.mioDesktop.setUiOpen(open)
  }

  // ★ 2026-11-14 晚：像素级命中在真机上不可用，已整体回退（用户裁决）。
  //   "自动穿透"的老语义：渲染层按**包围盒矩形**结论自己 setInteractive，
  //   主进程再按矩形轮询兜底 —— 两处写同一个比特，虽然不优雅，但**按得到、拖得动**。
  //   教训见 docs/桌宠交互层-2D动作与径向菜单-优化方案.md §17。
  function updateMousePassThrough(force = false, event = null) {
    if (clickThroughLocked()) {
      setInteractive(false)
      return
    }
    if (!electronRuntime || !settings.live2d_smart_passthrough) {
      if (electronRuntime) setInteractive(true)
      return
    }
    if (passThroughFrame && !force) return
    passThroughFrame = window.requestAnimationFrame(() => {
      passThroughFrame = null
      const menuOpen = !contextMenu.hidden || !sizePanel.hidden || !pieMenu.hidden
      const x = Number(event?.clientX ?? -10000)
      const y = Number(event?.clientY ?? -10000)
      setInteractive(menuOpen || Boolean(pointerDown) || pointHitsModel(x, y))
    })
  }

  window.addEventListener('mousemove', (event) => {
    // 鼠标移动不标记为"活动"：否则空闲降帧（30s→12fps）永不触发，
    // 用户操作电脑时桌宠会一直 60fps 渲染大画布，拖慢整机
    if (model && settings.live2d_follow_cursor && !cursorFocusFrame) {
      const { clientX, clientY } = event
      cursorFocusFrame = window.requestAnimationFrame(() => {
        cursorFocusFrame = null
        if (!model || !settings.live2d_follow_cursor) return
        // ★ 三层视线是 opt-in（默认 false）：开着时交互层按眼/头/身分层写参数，
        //   就不让库的 focus() 再"一把梭"——两套同时写会叠加成过头的转头。
        setTrackCursor(clientX, clientY)
        if (!petCfg('pet_track_layers')) focusCursor(clientX, clientY)
      })
    }
    updateMousePassThrough(false, event)
  })

  canvas.addEventListener('pointerdown', async (event) => {
    markPetActivity()
    // 音频解锁必须在这个**用户手势的同步栈**里完成。
    // 放到 await 之后或首次播放时再做，Chromium 会拒绝启动 AudioContext，
    // 表现就是"点了完全没声音"。
    try { const s = window.__mioPetSound; if (s) { s.setEnabled(settings.pet_sound_enabled !== false); s.unlock() } } catch (_) {}
    if (clickThroughLocked() || event.button !== 0 || !pointHitsModel(event.clientX, event.clientY)) return
    // ★ 用户裁决（2026-10-29）：点桌宠本体 = 立即停掉正在放的音频（翻唱/点歌/语音）。
    //   放在 pointerdown 里为了即时反馈；拖动前轻点一下也视为"叫停"意图，属可接受副作用。
    if (currentAudio || agentAudioPlaying) {
      try { stopSpeech('interrupted') } catch (_) {}
      agentAudioPlaying = null
      currentActivity = 'idle'
    }
    // ★ 交互打磨（2026-10-17）：锁定位置 / SHIFT 拖动。
    //   两种都只禁止**拖动**，点击互动（音效/气泡/动作）照常。
    //   - 锁定：完全禁止拖动；
    //   - SHIFT 拖动：未按住 Shift 时禁止拖动（防误拖）。
    const shiftHeld = Boolean(event.shiftKey)
    const locked = Boolean(settings.live2d_pet_locked)
    const shiftDragMode = Boolean(settings.live2d_pet_shift_drag)
    const canDrag = !locked && (!shiftDragMode || shiftHeld)
    pointerDown = {
      x: event.clientX,
      y: event.clientY,
      screenX: event.screenX,
      screenY: event.screenY,
      modelX: model?.x || 0,
      modelY: model?.y || 0,
      positionX: Number(settings.position_x || 0),
      positionY: Number(settings.position_y || 0),
      time: Date.now(),
      pointerId: event.pointerId,
      canDrag,
      vx: 0,
      vy: 0,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: Date.now(),
    }
    dragged = false
    root.classList.add('dragging')
    // ★ 抓取状态机（2026-11-10）：按下即刻进入 grabbed —— 不等位移。
    //   这是"抓取锁"的观感来源：单击也有被拎起来的反应（手臂下垂 + 剪刀影子）。
    //   锁定位置 / SHIFT 模式下也进（那两个开关只禁拖动，不禁姿态）。
    enterGrabPose()
    canvas.setPointerCapture(event.pointerId)
    setInteractive(true)
    // A 档交互反馈：按压音 + Q 弹（点击模型本体，非拖动开始）
    petSound('press')
    playPressBounce()
    const bridge = await waitForBridge()
    await bridge.begin_drag(event.screenX, event.screenY)
  })

  canvas.addEventListener('pointermove', async (event) => {
    if (!pointerDown) return
    const dx = event.clientX - pointerDown.x
    const dy = event.clientY - pointerDown.y
    const distance = Math.hypot(dx, dy)
    if (distance > 6) {
      // ★ 锁定 / SHIFT 未按下时：标记为"想拖但被禁止"，不算拖动、不移动模型
      if (pointerDown.canDrag) dragged = true
    }
    // 位移过阈值 → grabbed 转 drag（剪影与物理从这里开始真正跟手）
    if (dragged) setPetPose('drag')
    // 记录速度（供松手惯性用）：最近一段位移/时间
    const now = Date.now()
    const dt = Math.max(1, now - pointerDown.lastT)
    if (pointerDown.canDrag) {
      pointerDown.vx = (event.clientX - pointerDown.lastX) / dt * 1000
      pointerDown.vy = (event.clientY - pointerDown.lastY) / dt * 1000
    }
    pointerDown.lastX = event.clientX
    pointerDown.lastY = event.clientY
    pointerDown.lastT = now
    if (electronRuntime && model) {
      if (pointerDown.canDrag) {
        model.x = pointerDown.modelX + dx
        model.y = pointerDown.modelY + dy
        // ★ 拖动过程中就把位置写回 settings 并上锁（2026-11-10 晚）：
        //   settings.position_* 是 fitModel 的唯一位置来源，而 fitModel 每 5s 至少跑一次
        //   （pollStatus → applySettings → fitModel）。拖动期间若不更新它，
        //   下一次 fitModel 会按"拖动前"的位置重算 ⇒ 拖着拖着被弹回去。
        //   滚轮缩放同理：它拿真实左上角当锚点，settings 是新的话才不会跳。
        const box = currentModelBox()
        settings.position_x = Math.round(box.left)
        settings.position_y = Math.round(box.top)
        lockLocalPosition(box.left, box.top, 1200)
      }
      updateSpeechBubblePosition()
      updateLockControlAnchor()
    } else if (dragged && pointerDown.canDrag) {
      const bridge = await waitForBridge()
      await bridge.drag_to(event.screenX, event.screenY)
    }
  })

  async function finishPointerInteraction(event) {
    if (!pointerDown) return
    const interaction = pointerDown
    const wasDragged = dragged
    const dx = Number(event?.clientX ?? interaction.x) - interaction.x
    const dy = Number(event?.clientY ?? interaction.y) - interaction.y
    pointerDown = null
    dragged = false
    root.classList.remove('dragging')
    // ★ 抓取状态机（2026-11-10）：released 保持 350ms（抓取锁）+ 落地冲击。
    //   冲击用松手时的竖直速度 —— 向下甩得多，手臂就往上甩得多。
    exitGrabPose(Number(interaction.vy || 0))
    // A 档交互反馈：释放音（与按压音成对，构成"咔哒"手感）
    petSound('release')
    const bridge = await waitForBridge()
    await bridge.end_drag()
    if (electronRuntime && wasDragged) {
      const virtual = desktopState.bounds || { x: 0, y: 0 }
      const vw = Number(virtual.width) || window.innerWidth
      const vh = Number(virtual.height) || window.innerHeight
      const marginX = Math.min(72, Math.max(32, vw * 0.08))
      const marginY = Math.min(96, Math.max(48, vh * 0.1))
      // 完全放开上下与水平限位：位置原样保存，不做任何回弹（B2 开关开启时夹回 workArea 并集）
      //
      // ⚠ 2026-10-20 修「桌宠拖走一会儿自己弹回默认位置」：
      //   这里原写法是 `;({ x: nextX, y: nextY } = clampPositionToWorkarea(...))`，
      //   但外层作用域**没有**声明 nextX/nextY —— 严格模式下抛
      //   `ReferenceError: nextX is not defined`，落在 async 函数里就是一条 unhandled rejection：
      //     · settings.position_x/y 没更新 → PATCH /position 从未发出（位置根本没存盘，回默认值 80,420）
      //     · sendSocket('dragged') 没发
      //     · 后面的拖拽惯性整段被跳过
      //   而拖动过程中 model.x/y 已经实时改过 ⇒ 视觉上"拖过去了"，下一轮 pollStatus(5s)
      //   的 fitModel() 又按 settings 里**没更新的旧位置**重算 ⇒ 表现为"过一会自动回到默认位置"。
      //   现在改用局部 const 声明，和旧语义（无 B2 时）逐字等价。
      const next = clampPositionToWorkarea(
        Math.round(interaction.positionX + dx),
        Math.round(interaction.positionY + dy),
      )
      const nextX = next.x
      const nextY = next.y
      settings.position_x = nextX
      settings.position_y = nextY
      // 位置锁定：松手后 PATCH 落地前的轮询/广播不许把位置盖回旧值（否则会"闪回一次"）
      lockLocalPosition(nextX, nextY, 2000)
      request('/api/companion/position', {
        method: 'PATCH',
        body: JSON.stringify({ x: nextX, y: nextY }),
      }).catch(() => {})
      sendSocket('dragged', { distance: Math.round(Math.hypot(dx, dy)), x: nextX, y: nextY })
      // ★ 拖拽惯性（2026-10-17 交互打磨）：松手后按拖动末速度继续滑行，阻尼衰减到停。
      //   只在 Electron + 模型存在 + 惯性开关开启 + 速度够大时启动。
      if (settings.live2d_pet_inertia !== false && model && Math.hypot(interaction.vx || 0, interaction.vy || 0) > 120) {
        let vx = interaction.vx || 0
        let vy = interaction.vy || 0
        let last = Date.now()
        const damp = 0.92          // 每帧阻尼（越小停得越快）
        const minV = 30            // 低于此速度停止
        const step = () => {
          const now = Date.now()
          const dt = Math.max(1, Math.min(50, now - last)) / 1000   // 秒，钳制防跳帧
          last = now
          vx *= damp
          vy *= damp
          const mvx = vx * dt
          const mvy = vy * dt
          model.x = (model.x || 0) + mvx
          model.y = (model.y || 0) + mvy
          updateSpeechBubblePosition()
          updateLockControlAnchor()
          if (Math.hypot(vx, vy) > minV) {
            inertiaRaf = requestAnimationFrame(step)
          } else {
            // 停稳：把最终位置写回后端（覆盖上面"松手即存"的中间值）；B2 开启时夹回 workArea 并集
            const clamped = clampPositionToWorkarea(
              Math.round((interaction.positionX + (model.x - (interaction.modelX || 0))) || 0),
              Math.round((interaction.positionY + (model.y - (interaction.modelY || 0))) || 0),
            )
            const fx = clamped.x
            const fy = clamped.y
            settings.position_x = fx
            settings.position_y = fy
            request('/api/companion/position', {
              method: 'PATCH',
              body: JSON.stringify({ x: fx, y: fy }),
            }).catch(() => {})
            inertiaRaf = null
          }
        }
        if (inertiaRaf) cancelAnimationFrame(inertiaRaf)
        inertiaRaf = requestAnimationFrame(step)
      }
    } else if (!wasDragged) {
      // 点击桌宠 → 害羞槽（表情 + 动作）。2026-10-19 用户指定：原来走 touch 动作 + gentle 情绪。
      // emotion 一并改成 shy：后端 set_pet_activity 会用这个值广播 activity，
      // 若这里仍传 gentle，3 秒内那次广播会把害羞表情盖回去。
      //
      // ★ L3-c 连点彩蛋：先问"这是第几下"。
      //   0 = 普通点击（原有：害羞 + 动作 + 随机一句）
      //   1 = 嫌弃（脸黑 + poke 台词，气泡顶掉上一句）
      //   2 = 装死中（X X 眼，60s 内怎么戳都不理）
      const pokeLevel = nextPokeLevel()
      const clickEmotion = pokeLevel ? 'serious' : 'shy'
      if (pokeLevel === 2) {
        playPokeDeadReaction()
      } else if (pokeLevel === 1) {
        applyEmotion('serious', 4000)
      } else {
        applyEmotion('shy', 5000)
        if (settings.live2d_click_motion) {
          const shyGroup = motionForSlot('shy')
          const idleGroup = semanticMotion('idle')
          if (shyGroup && shyGroup !== idleGroup) playMotion(shyGroup, undefined, { force: true })
          else startProceduralMotion('shy', 0.55, { force: true })
        }
      }
      sendSocket('clicked', { x: event?.screenX || 0, y: event?.screenY || 0, emotion: clickEmotion })
      if (pokeLevel === 1) {
        // 连点时上一句还挂着（3s 才消失），showClickTalk 的"气泡隐藏才弹"条件永远不成立，
        // 所以这里直接顶掉：用新的 responseId 覆盖同一块气泡。
        const pokeText = pickIdleLine('poke')
        if (pokeText) showSpeechBubble(pokeText, 3500, `poke-${Date.now()}`)
      } else if (pokeLevel === 0 && settings.pet_click_talk_enabled !== false && speechBubble?.hidden) {
        // A组 点击互动：点桌宠 → 随机语句（复用说话气泡）或随机图片（气泡图片模式）
        showClickTalk()
      }
    }
    // 拖动/点击结束：强制刷新一次气泡与锁定锚点位置（拖动中走节流，收尾必须精确）
    updateSpeechBubblePosition(true)
    updateLockControlAnchor(true)
    updateMousePassThrough(true, event)
  }

  canvas.addEventListener('pointerup', finishPointerInteraction)
  canvas.addEventListener('pointercancel', finishPointerInteraction)

  canvas.addEventListener('dblclick', async (event) => {
    if (clickThroughLocked() || !pointHitsModel(event.clientX, event.clientY)) return
    // ★ 双击桌宠 → 打开 **DSH 主应用界面**（2026-10-18 用户需求修正）
    //   原先打开的是「MIO 管理窗里的 DSH 面板」（本项目自己的只读状态页），
    //   但用户双击时想要的是**正在跑任务的 DeepSeek Harness 主界面**。
    //   主进程优先激活已在跑的 DSH 窗口（不动它、不新开实例），没有才启动。
    event.preventDefault()
    sendSocket('double_clicked', { x: event.screenX, y: event.screenY })
    try {
      if (electronRuntime && window.mioDesktop?.openDshApp) {
        const r = await window.mioDesktop.openDshApp()
        if (r && r.ok) return
        // 打不开 DSH 主应用（没装/路径变了）→ 回落到原来的 DSH 面板，双击不至于变死键
        if (window.mioDesktop?.openDshPanel) {
          window.mioDesktop.openDshPanel()
          return
        }
      }
      if (electronRuntime && window.mioDesktop?.openDshPanel) {
        window.mioDesktop.openDshPanel()
        return
      }
      if (electronRuntime && window.mioDesktop?.toggleChatWindow) {
        window.mioDesktop.toggleChatWindow()
      } else {
        const bridge = await waitForBridge()
        await bridge.open_chat()
      }
    } catch (_) { /* 打开失败不影响桌宠本体 */ }
  })

  // ════════════════════════════════════════════════════════════════════════
  // ⑦ 径向菜单（Tasty Pie Menu 式，2026-11-10）
  //
  // 第一原则：**几何恒定，内容可变。**
  //   · 主环永远 8 个 45° 扇区，顺序硬编码在 PIE_SLOTS，永不按内容重排/增删
  //   · 动态项（插件项、被状态隐藏的核心子项）只进二级环
  //   · 空槽不挖洞：回落 fallback 内容，或整槽进禁用态（保留角度与位置）
  //
  // code review 守卫：renderMainRing 里**禁止**出现 items.length / pluginCount 之类分支。
  // 一旦出现，就等于把"几何随内容变"的坑重新埋回来（见方案 §3.7 与 M3 验收）。
  //
  // 行为复用：所有核心项都通过 runCoreMenuAction() 派发 click 给 nav#context-menu 的
  // 同名按钮 —— 业务逻辑（含设置持久化、面板定位）一行都不复制。
  // ════════════════════════════════════════════════════════════════════════

  const PIE_NS = 'http://www.w3.org/2000/svg'
  const PIE_SLOT_COUNT = 8
  // 2026-11-10 晚：用户反馈"菜单再小一点、精细一点"。
  // 容器从 440 → 384，环半径 128 → 88，环厚 46 → 32，图标 22 → 15px，圆心 56 → 44px。
  // 容器边长必须容得下**最大**半径下的二级环：R(124) + 44 + 19 = 187 → 374，取 384。
  const PIE_BOX = 384
  const PIE_MID = PIE_BOX / 2
  const PIE_RING_THICKNESS = 32     // 环厚（radius - inner）
  const PIE_ICON_SCALE = 0.62       // 图标按 24×24 网格绘制，缩放后约 15px

  // 槽位表：长度恒为 8（12 点起顺时针）。改内容可以，改长度/顺序不行。
  const PIE_SLOTS = [
    { id: 'chat', label: '对话', icon: 'chat' },      // 1  -90°~-45°
    { id: 'avatar', label: '形象', icon: 'avatar' },  // 2  -45°~0°
    { id: 'look', label: '外观', icon: 'eye' },       // 3   0°~45°
    { id: 'chan', label: '显示', icon: 'bubble' },    // 4  45°~90°
    { id: 'badge', label: '状态', icon: 'badge' },    // 5  90°~135°
    { id: 'more', label: '更多', icon: 'more' },      // 6  135°~180°
    { id: 'ext', label: '扩展', icon: 'plug' },       // 7  180°~225°（唯一流动槽）
    { id: 'misc', label: '备用', icon: 'star' },      // 8  225°~270°（预留 → 禁用态）
  ]

  const PIE_ICONS = {
    chat: 'M4 5.5h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10.5L6 20.5v-4H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
    avatar: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM4.5 20.5c0-3.6 3.4-5.5 7.5-5.5s7.5 1.9 7.5 5.5',
    eye: 'M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    bubble: 'M7.5 4.5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1.6M3 9.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7l-4 3v-3a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z',
    badge: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z',
    more: 'M5.5 12h13M12 5.5v13',
    plug: 'M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0V8zM12 17v3.5',
    star: 'M12 3.5l8.5 8.5-8.5 8.5L3.5 12z',
  }

  let pieOpen = false
  let pieHotSlot = ''
  let pieHotSince = 0
  let pieSubSlot = ''
  let pieLastPoint = { x: 0, y: 0 }
  let pieKeyIndex = -1
  let pieExitHoldTimer = null

  function pieRadius() {
    return clampNum(Number(petCfg('pet_menu_radius')) || 88, 76, 124)
  }

  function pieSectorPath(cx, cy, rInner, rOuter, a0, a1) {
    const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
    const [x0, y0] = pt(rOuter, a0)
    const [x1, y1] = pt(rOuter, a1)
    const [x2, y2] = pt(rInner, a1)
    const [x3, y3] = pt(rInner, a0)
    return `M${x0} ${y0}A${rOuter} ${rOuter} 0 0 1 ${x1} ${y1}`
      + `L${x2} ${y2}A${rInner} ${rInner} 0 0 0 ${x3} ${y3}Z`
  }

  // 二级环内容（**唯一允许动态**的地方；每次打开/点开都重新取，不缓存上一轮结果）
  function pieSubItems(slotId) {
    if (slotId === 'look') {
      return [
        { action: 'size', label: '桌宠大小' },
        { action: 'opacity', label: '不透明' },
      ]
    }
    if (slotId === 'chan') {
      const bubbleOn = settings.live2d_speech_bubble_enabled !== false
      const stripApi = window.__mioPetStrip
      const dismissed = Boolean(stripApi && stripApi.isDismissed())
      const streamOff = settings.live2d_stream_text_enabled === false || dismissed
      return [
        { action: 'speech-bubble', label: bubbleOn ? '隐藏气泡' : '显示气泡', on: bubbleOn },
        { action: 'stream-bubble', label: streamOff ? '显示流式' : '隐藏流式', on: !streamOff },
        { action: 'strip', label: '横条开关', on: !dismissed },
      ]
    }
    if (slotId === 'badge') {
      const badgeOn = agentBadgeEnabled()
      const soundOn = petSoundEnabled()
      const list = [
        { action: 'agent-badge', label: badgeOn ? '隐藏徽标' : '显示徽标', on: badgeOn },
        // ★ 2026-12-15 状态音效开关：与徽标/上下文同槽，关掉即一键静音所有状态反馈音
        { action: 'pet-sound', label: soundOn ? '关闭状态音效' : '开启状态音效', on: soundOn },
      ]
      // 徽标本体隐藏时，上下文子项没有意义（与旧菜单的 hidden 判定同源）
      if (badgeOn) list.push({ action: 'ctx-meter', label: '上下文', on: ctxMeterEnabled() })
      return list
    }
    if (slotId === 'more') {
      return [
        { action: '__reset-position', label: '回正位置' },
        { action: '__about', label: '关于桌宠' },
      ]
    }
    if (slotId === 'ext') {
      const items = (window.__mioPluginBus ? window.__mioPluginBus.getMenuItems() : []) || []
      if (!items.length) {
        // 0 个插件也要有内容：回落"去市场看看"，绝不把槽挖成洞
        return [{ action: '__market', label: '暂无插件·市场', fallback: true }]
      }
      return items.map((item) => ({
        action: String(item.action || ''),
        label: String(item.label || item.action || ''),
      })).filter((item) => item.action)
    }
    return null   // chat / avatar 直接执行；misc 无内容 → 禁用态
  }

  // 槽是否可用（chat/avatar 恒可用；misc 空 → 禁用态，但角度与位置原样保留）
  function pieSlotEnabled(slotId) {
    if (slotId === 'chat' || slotId === 'avatar') return true
    const items = pieSubItems(slotId)
    return Boolean(items && items.length)
  }

  function pieSetCenterLabel(text) {
    if (pieCenterLabel) pieCenterLabel.textContent = String(text || 'Mio')
  }

  // 主环渲染：**只读常量**。这里出现任何 items.length 分支都是 bug。
  function renderMainRing() {
    const radius = pieRadius()
    const inner = Math.max(24, radius - PIE_RING_THICKNESS)
    const fragment = document.createDocumentFragment()
    for (let i = 0; i < PIE_SLOT_COUNT; i += 1) {
      const slot = PIE_SLOTS[i]
      const enabled = pieSlotEnabled(slot.id)
      // 细缝：环变薄之后 0.8° 的缝看起来偏大，收到 0.6°（0.0105rad）更"精细"
      const a0 = ((-90 + 45 * i) * Math.PI) / 180 + 0.0105
      const a1 = ((-90 + 45 * (i + 1)) * Math.PI) / 180 - 0.0105
      const path = document.createElementNS(PIE_NS, 'path')
      path.setAttribute('d', pieSectorPath(PIE_MID, PIE_MID, inner, radius, a0, a1))
      path.setAttribute('class', `pie-sec${enabled ? '' : ' is-disabled'}`)
      path.dataset.slot = slot.id
      fragment.appendChild(path)

      const mid = ((-90 + 45 * i + 22.5) * Math.PI) / 180
      const ringR = (inner + radius) / 2
      const iconX = PIE_MID + ringR * Math.cos(mid)
      const iconY = PIE_MID + ringR * Math.sin(mid)
      const g = document.createElementNS(PIE_NS, 'g')
      // 用 scale 缩放而不是改路径：路径保持 24×24 网格可读，
      // 缩放后 stroke-width 也一起变细（1.6 × 0.62 ≈ 1px），正好是"精细"要的效果。
      g.setAttribute('transform',
        `translate(${iconX} ${iconY}) scale(${PIE_ICON_SCALE}) translate(-12 -12)`)
      const icon = document.createElementNS(PIE_NS, 'path')
      icon.setAttribute('d', PIE_ICONS[slot.icon] || PIE_ICONS.star)
      icon.setAttribute('class', `pie-icon${enabled ? '' : ' is-disabled'}`)
      g.appendChild(icon)
      fragment.appendChild(g)
    }
    pieSvg.replaceChildren(fragment)
  }

  // 主题同步：打开瞬间抄气泡的四个调色板变量 + accent。
  // 切皮肤/主题后**不需要事件** —— 每次打开重算即可（零耦合，见方案 §3.7）。
  function syncPieTheme() {
    if (!pieMenu) return
    try {
      const cs = getComputedStyle(speechBubble)
      const mapping = {
        '--pie-bg': '--bubble-bg',
        '--pie-border': '--bubble-border',
        '--pie-ink': '--bubble-ink',
        '--pie-accent': '--bubble-accent',
      }
      for (const [to, from] of Object.entries(mapping)) {
        const value = cs.getPropertyValue(from)
        if (value && value.trim()) pieMenu.style.setProperty(to, value.trim())
      }
      const accent = speechBubble?.dataset?.agentAccent || ''
      if (accent) pieMenu.dataset.agentAccent = accent
      else delete pieMenu.dataset.agentAccent
    } catch (_) {}
  }

  function updatePieHover(slotId) {
    const next = String(slotId || '')
    if (pieHotSlot === next) return
    pieHotSlot = next
    pieHotSince = performance.now()
    if (pieSvg) {
      pieSvg.querySelectorAll('.pie-sec').forEach((el) => {
        el.classList.toggle('is-hot', el.dataset.slot === next)
      })
    }
    // 文字标签只在 hover 时出现在圆心区（默认显示 "Mio"）
    const slot = PIE_SLOTS.find((item) => item.id === next)
    const centerMode = String(petCfg('pet_menu_center') || 'agent')
    if (slot && pieSlotEnabled(next)) pieSetCenterLabel(slot.label)
    else pieSetCenterLabel(centerMode === 'none' ? '' : 'Mio')
  }

  function closePieSub() {
    pieSubSlot = ''
    if (pieSub) {
      pieSub.hidden = true
      pieSub.replaceChildren()
    }
    if (pieMenu) pieMenu.classList.remove('is-sub')
  }

  // 复用旧竖排菜单的全部业务逻辑：派发一个**带坐标**的 click，
  // 这样 sizePanel / opacityPanel 会定位到光标处（而不是左上角）。
  function runCoreMenuAction(action) {
    const id = String(action || '')
    if (!id) return false
    // ★ 2026-12-15 状态音效开关：只有径向二级菜单有这一项（竖排旧菜单没有对应按钮），
    //   必须在这里**先于** button 查找处理，否则会被下面的 `if (!button)` 当成插件项
    //   弹「由插件提供，暂无入口」。纯本机偏好写 localStorage，不碰后端。
    if (id === 'pet-sound') {
      const nowEnabled = !petSoundEnabled()
      localStorage.setItem('mio_pet_sound_enabled', nowEnabled ? '1' : '0')
      updateContextMenuLabels()
      // 开→给一声 press 即时确认；关→不播（petSound 自己会按新值拦掉）
      if (nowEnabled) petSound('press')
      return true
    }
    if (id === '__reset-position') {
      resetToDefaultPosition().catch(() => {})
      return true
    }
    if (id === '__about') {
      showSpeechBubble(`Mao · DSH 专用 Live2D 桌宠（${currentModelId || '未加载'}）`, 3600, `about-${Date.now()}`)
      return true
    }
    if (id === '__market') {
      showSpeechBubble('插件市场在 MIO 管理窗 · 插件市场', 3600, `market-${Date.now()}`)
      return true
    }
    const button = contextMenu.querySelector(`button[data-action="${id}"]`)
    if (!button) {
      // 插件声明的菜单项在旧竖排菜单里没有对应按钮（它们只有 action 名）。
      // 走 Document 级事件，让插件自己接；不接就提示，绝不"点了没反应"。
      try {
        document.dispatchEvent(new CustomEvent('mio-pet-menu-action', { detail: { action: id } }))
      } catch (_) {}
      showSpeechBubble(`「${id}」由插件提供，暂无入口`, 2600)
      return false
    }
    button.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      clientX: pieLastPoint.x,
      clientY: pieLastPoint.y,
    }))
    return true
  }

  function openPieSub(slotId, items) {
    if (!pieSub) return
    pieSubSlot = slotId
    pieSub.replaceChildren()
    const radius = pieRadius()
    const subR = radius + 44
    const total = items.length
    for (let i = 0; i < total; i += 1) {
      const item = items[i]
      // N 项 → 360/N 等分；N=1 时单个按钮正上方，不画环
      const angle = total === 1 ? -Math.PI / 2 : ((360 / total) * i - 90) * (Math.PI / 180)
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `pie-sub-item${item.on === false ? ' is-off' : ''}`
      button.style.left = `${PIE_MID + subR * Math.cos(angle)}px`
      button.style.top = `${PIE_MID + subR * Math.sin(angle)}px`
      button.textContent = item.label
      button.title = item.label
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        closePieMenu()
        runCoreMenuAction(item.action)
      })
      pieSub.appendChild(button)
    }
    pieSub.hidden = false
    pieMenu.classList.add('is-sub')
    // 点开的槽保持高亮，其余压暗（CSS .pie-menu.is-sub）
    if (pieSvg) {
      pieSvg.querySelectorAll('.pie-sec').forEach((el) => {
        el.classList.toggle('is-hot', el.dataset.slot === slotId)
      })
    }
  }

  function activatePieSlot(slotId) {
    if (!pieSlotEnabled(slotId)) {
      showSpeechBubble('当前不可用', 1600)
      return
    }
    if (slotId === 'chat' || slotId === 'avatar') {
      // 直接执行，不展开二级环
      closePieMenu()
      runCoreMenuAction(slotId === 'chat' ? 'chat' : 'gallery')
      return
    }
    const items = pieSubItems(slotId)
    if (items && items.length) {
      openPieSub(slotId, items)
      return
    }
    showSpeechBubble('当前不可用', 1600)
  }

  function openPieMenu(event) {
    if (!pieMenu || !pieSvg) return
    syncPieTheme()
    pieLastPoint = { x: Number(event?.clientX || 0), y: Number(event?.clientY || 0) }
    pieMenu.style.width = `${PIE_BOX}px`
    pieMenu.style.height = `${PIE_BOX}px`
    // 贴边钳位：光标落在屏幕边缘时，把**容器中心**拉回窗口内（最多偏离光标 ~R+8），
    // 否则靠边的扇区会被窗口裁掉、点不到。窗口比菜单还小时直接居中。
    const half = PIE_MID
    const centerX = window.innerWidth >= PIE_BOX + 16
      ? clampNum(pieLastPoint.x, half + 8, window.innerWidth - half - 8)
      : window.innerWidth / 2
    const centerY = window.innerHeight >= PIE_BOX + 16
      ? clampNum(pieLastPoint.y, half + 8, window.innerHeight - half - 8)
      : window.innerHeight / 2
    pieMenu.style.left = `${centerX - PIE_MID}px`
    pieMenu.style.top = `${centerY - PIE_MID}px`
    pieSvg.setAttribute('viewBox', `0 0 ${PIE_BOX} ${PIE_BOX}`)
    pieSvg.setAttribute('width', String(PIE_BOX))
    pieSvg.setAttribute('height', String(PIE_BOX))
    // 圆心"打开 Mio"直径跟主环联动（用户反馈 44px 太抠搜，点起来费劲）：
    // 半径 × 0.62 ⇒ 默认 88 时 55px，仍留 34px 环形通道；调小半径也不会顶穿内环。
    pieMenu.style.setProperty(
      '--pie-center-size',
      `${clampNum(Math.round(pieRadius() * 0.62), 46, 66)}px`,
    )
    renderMainRing()
    closePieSub()
    // 退出胶囊：主环正下方 12px（不占扇区、不落在对穿路径上）
    if (pieExit) {
      pieExit.style.top = `${PIE_MID + pieRadius() + 12}px`
      pieExit.classList.remove('is-arming')
      delete pieExit.dataset.armed
    }
    window.clearTimeout(pieExitHoldTimer)
    const centerMode = String(petCfg('pet_menu_center') || 'agent')
    if (pieCenter) {
      pieCenter.hidden = centerMode === 'none'
      pieCenter.dataset.action = centerMode === 'none' ? '' : 'agent'
    }
    pieSetCenterLabel('Mio')
    pieMenu.hidden = false
    pieOpen = true
    pieHotSlot = ''
    pieHotSince = 0
    pieKeyIndex = -1
    if (pieSvg) pieSvg.querySelectorAll('.pie-sec.is-hot').forEach((el) => el.classList.remove('is-hot'))
    reportUiOpen()
    setInteractive(true)
    markPetActivity()
  }

  function closePieMenu() {
    if (!pieOpen) return
    pieOpen = false
    if (pieMenu) pieMenu.hidden = true
    closePieSub()
    pieHotSlot = ''
    pieKeyIndex = -1
    window.clearTimeout(pieExitHoldTimer)
    reportUiOpen()
    updateMousePassThrough(true)
  }

  if (pieSvg) {
    // hover：进入环带才高亮（80ms 停留才算可点，见下方 click 判定）
    pieSvg.addEventListener('pointerover', (event) => {
      const target = event.target instanceof Element ? event.target.closest('.pie-sec') : null
      if (!target) return
      updatePieHover(target.dataset.slot || '')
    })
    pieSvg.addEventListener('pointerleave', () => updatePieHover(''))
    pieSvg.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('.pie-sec') : null
      if (!target) return
      event.stopPropagation()
      const slotId = target.dataset.slot || ''
      // 防误触 ①：必须先在同一个扇区里停留 ≥80ms（飞掠不算）
      if (pieHotSlot !== slotId || performance.now() - pieHotSince < 80) return
      activatePieSlot(slotId)
    })
  }

  if (pieCenter) {
    pieCenter.addEventListener('click', (event) => {
      event.stopPropagation()
      const action = pieCenter.dataset.action || ''
      closePieMenu()
      if (action) runCoreMenuAction(action)
    })
  }

  // ---- 退出桌宠（单击即退，多路降级）----
  // ⚠ 2026-11-10 三次修正：原来的实现是"按住 200ms 才生效"，而且读配置写成
  //   `Number(petCfg('pet_menu_exit_hold_ms')) || 200` —— 即使把配置设成 0 也会被
  //   `||` 吞回 200。用户单击（按下-抬起 <200ms）⇒ armed 永远不置位 ⇒ 直接 return，
  //   表现就是"单击退出桌宠按钮无法退出"。
  //   现在：默认 0 = 单击即退；退出走三条降级路径，任何一条成功即可。
  let petQuitInFlight = false

  function petExitHoldMs() {
    const raw = Number(petCfg('pet_menu_exit_hold_ms'))
    // ⚠ 不能用 `|| 200`：0 是合法值，`||` 会把它吞掉（原始 bug 就出在这）
    return clampNum(Number.isFinite(raw) ? raw : 0, 0, 1200)
  }

  async function quitPetProgram(reason) {
    if (petQuitInFlight) return
    petQuitInFlight = true
    closePieMenu()
    showSpeechBubble('正在退出…', 1500, `pet-quit-${reason}`)
    // ① Electron 主进程：preload 的 close() → ipcMain 'mio-desktop:close' → app.quit()
    try {
      if (typeof window.mioDesktop?.close === 'function') await window.mioDesktop.close()
    } catch (_) {}
    // ② 桥（pywebview / 浏览器占位）
    try {
      const bridge = await waitForBridge()
      if (bridge?.close_pet) await bridge.close_pet()
    } catch (_) {}
    // ③ 后端兜底：让后端杀掉托管的桌宠进程（Electron 被卡住 / 只关了页面时唯一出路）
    try {
      await request('/api/companion/stop', { method: 'POST' })
    } catch (_) {}
    // 1.5s 后页面还活着 = 三条路都没生效，必须告诉用户，不能静默失败
    window.setTimeout(() => {
      petQuitInFlight = false
      showSpeechBubble('退出没生效，请在托盘图标右键选「退出」', 4200, 'pet-quit-failed')
    }, 1500)
  }

  if (pieExit) {
    const armExitNow = () => {
      pieExit.dataset.armed = '1'
      pieExit.classList.add('is-armed')
    }
    const disarmExit = () => {
      pieExit.classList.remove('is-arming', 'is-armed')
      delete pieExit.dataset.armed
      window.clearTimeout(pieExitHoldTimer)
    }
    pieExit.addEventListener('pointerdown', (event) => {
      if (typeof event.button === 'number' && event.button !== 0) return
      event.stopPropagation()
      // ⚠ 不要 preventDefault：取消 pointerdown 可能连带吞掉后续 click，
      //   而 click 正是下面那个兜底路径。防选中交给 CSS user-select。
      pieExit.classList.add('is-arming')
      window.clearTimeout(pieExitHoldTimer)
      const holdMs = petExitHoldMs()
      if (holdMs <= 0) armExitNow()          // 单击即退：按下就置位
      else pieExitHoldTimer = window.setTimeout(armExitNow, holdMs)
    })
    pieExit.addEventListener('pointerleave', () => {
      // 只有"需要长按"时才允许滑出取消；单击即退的模式下滑出不该取消（否则手抖就白点）
      if (petExitHoldMs() > 0) disarmExit()
    })
    pieExit.addEventListener('pointercancel', disarmExit)
    pieExit.addEventListener('pointerup', (event) => {
      event.stopPropagation()
      const armed = pieExit.dataset.armed === '1'
      disarmExit()
      if (!armed) return
      quitPetProgram('pie-exit')
    })
    // click 兜底：26px 高的胶囊很容易在 pointerup 前先触发 pointerleave（鼠标微动），
    // 此时 armed 被清掉、pointerup 白跑。click 一定在 pointerup 之后派发，所以这里再兜一次。
    pieExit.addEventListener('click', (event) => {
      event.stopPropagation()
      if (!pieOpen) return                    // pointerup 已经走过退出流程
      quitPetProgram('pie-exit-click')
    })
  }

  // 键盘可达性：方向键按角度选扇区、Enter 触发、Esc 关闭、Tab 在二级环内循环
  document.addEventListener('keydown', (event) => {
    if (!pieOpen) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closePieMenu()
      return
    }
    if (pieSubSlot) return   // 二级环里交给浏览器原生焦点（Tab）
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      pieKeyIndex = (pieKeyIndex + 1 + PIE_SLOT_COUNT) % PIE_SLOT_COUNT
      updatePieHover(PIE_SLOTS[pieKeyIndex].id)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      pieKeyIndex = (pieKeyIndex - 1 + PIE_SLOT_COUNT) % PIE_SLOT_COUNT
      updatePieHover(PIE_SLOTS[pieKeyIndex].id)
    } else if (event.key === 'Enter' && pieHotSlot) {
      event.preventDefault()
      activatePieSlot(pieHotSlot)
    }
  })

  // 旧竖排菜单的按钮状态同步（文案 + 插件项显隐）。两套菜单共用同一份判定：
  // 径向菜单的二级环文案直接读这里的按钮 textContent，插件项显隐也按同一规则。
  function syncContextMenuButtons() {
    updateContextMenuLabels()
    // 插件化菜单：只显示"已挂载插件"声明的条目（小智未启用 → chat/截图提问/气泡入口不存在）
    if (window.__mioPluginBus) {
      const pluginItems = new Set(window.__mioPluginBus.getMenuItems().map((item) => item.action))
      contextMenu.querySelectorAll('button[data-action]').forEach((btn) => {
        const action = btn.dataset.action
        btn.hidden = window.__mioPluginBus.isPluginAction(action)
          ? !pluginItems.has(action)
          : false
      })
    }
  }

  document.addEventListener('contextmenu', (event) => {
    event.preventDefault()
    if (clickThroughLocked()) return
    if (electronRuntime && !pointHitsModel(event.clientX, event.clientY)) return
    syncContextMenuButtons()

    // ★ 径向菜单分流（2026-11-10）：pet_menu_style=radial 走圆盘、=list 走旧竖排（回滚开关）。
    //   两套共用 syncContextMenuButtons()，所以文案/插件项显隐永远同源，不会漂移。
    if (String(petCfg('pet_menu_style') || 'radial') !== 'list') {
      // 同一点再次右键 = 收起；换了位置则重开（跟随光标）
      if (pieOpen && Math.hypot(event.clientX - pieLastPoint.x, event.clientY - pieLastPoint.y) < 8) {
        closePieMenu()
        return
      }
      openPieMenu(event)
      return
    }

    contextMenu.hidden = false
    contextMenu.style.visibility = 'hidden'
    contextMenu.style.left = '4px'
    contextMenu.style.top = '4px'
    reportUiOpen()
    const menuBounds = contextMenu.getBoundingClientRect()
    contextMenu.style.left = `${Math.max(4, Math.min(window.innerWidth - menuBounds.width - 4, event.clientX))}px`
    contextMenu.style.top = `${Math.max(4, Math.min(window.innerHeight - menuBounds.height - 4, event.clientY))}px`
    contextMenu.style.visibility = ''
    setInteractive(true)
  })

  document.addEventListener('pointerdown', (event) => {
    if (!contextMenu.contains(event.target)) contextMenu.hidden = true
    // ★ 径向菜单：点菜单外收起（容器 pointer-events:none，所以点空白处 target 是 canvas）
    if (pieOpen && pieMenu && !pieMenu.contains(event.target)) closePieMenu()
    if (!sizePanel.contains(event.target) && event.target?.dataset?.action !== 'size') sizePanel.hidden = true
    // ★ 不透明度面板同样「点外部/点其它菜单项就收起」
    if (opacityPanel && !opacityPanel.contains(event.target) && event.target?.dataset?.action !== 'opacity') opacityPanel.hidden = true
  })

  // ★ 定位某个面板到点击位置旁（sizePanel / opacityPanel 复用）
  function positionSizePanelNear(event, panelEl) {
    const p = panelEl || sizePanel
    if (!p) return
    const rect = p.getBoundingClientRect()
    const px = Number(event?.clientX ?? window.innerWidth - rect.width - 16)
    const py = Number(event?.clientY ?? window.innerHeight - rect.height - 16)
    p.style.left = `${Math.max(8, Math.min(window.innerWidth - rect.width - 8, px))}px`
    p.style.top = `${Math.max(8, Math.min(window.innerHeight - rect.height - 8, py))}px`
  }

  // A7 角色图库：条目来自既有 models 接口（含 preview_url），本函数只做定位
  let galleryModels = []

  function positionGalleryNear(event) {
    const panelEl = document.getElementById('pet-gallery')
    if (!panelEl) return
    const rect = panelEl.getBoundingClientRect()
    const px = Number(event?.clientX ?? window.innerWidth - rect.width - 16)
    const py = Number(event?.clientY ?? window.innerHeight - rect.height - 16)
    panelEl.style.left = `${Math.max(8, Math.min(window.innerWidth - rect.width - 8, px))}px`
    panelEl.style.top = `${Math.max(8, Math.min(window.innerHeight - rect.height - 8, py))}px`
  }

  function initGallery() {
    const g = window.__mioPetGallery
    if (!g) return
    g.mount(root)
    // 选中即切模型；切完关掉面板，避免挡住角色
    g.onPick(async (id) => {
      try {
        const ok = await switchModel(id)
        if (!ok) showSpeechBubble('这个形象暂时用不了', 3000)
      } catch (err) {
        showSpeechBubble(`切换形象失败：${String(err && err.message || err)}`, 4000)
      }
      g.hide()
    })
  }

  // 图库数据源：既有 /api/companion/live2d/models（含 preview_url 与 imported 标记）。
  // 不新增接口、不在这里重复实现模型发现逻辑。
  async function refreshGalleryModels() {
    try {
      const data = await request('/api/companion/live2d/models')
      const list = Array.isArray(data?.models) ? data.models : []
      galleryModels = list
        .map((m) => ({
          id: String(m?.id || ''),
          name: String(m?.name || m?.id || ''),
          preview_url: String(m?.preview_url || ''),
          imported: Boolean(m?.imported),
        }))
        .filter((m) => m.id)
    } catch (_) {
      // 拿不到就沿用上次缓存；首次失败时图库显示"没有可用形象"，不弹错误打扰
    }
    return galleryModels
  }

  contextMenu.addEventListener('click', async (event) => {
    const action = event.target.closest('button')?.dataset.action
    if (!action) return
    contextMenu.hidden = true
    const bridge = await waitForBridge()
    if (action === 'chat') await bridge.open_chat()
    if (action === 'size') {
      sizePanel.hidden = false
      positionSizePanelNear(event)
    }
    if (action === 'opacity') {
      // ★ 调整不透明度（2026-10-17 复用「调整大小」面板逻辑）
      const cur = Number(settings.live2d_pet_opacity ?? 100)
      opacitySlider.value = String(Math.max(10, Math.min(100, cur)))
      opacityValue.value = `${opacitySlider.value}%`
      opacityPanel.hidden = false
      positionSizePanelNear(event, opacityPanel)
    }
    if (action === 'gallery') {
      // A7：桌宠内直接换形象（不必打开管理页）
      const g = window.__mioPetGallery
      if (g) {
        g.mount(root)
        g.setCurrent(selectedModelId())
        g.show()                       // 先打开（有缓存立即可用），再刷新列表
        positionGalleryNear(event)
        refreshGalleryModels().then(() => {
          g.setModels(galleryModels)
          g.setCurrent(selectedModelId())
          positionGalleryNear(event)   // 列表变长后重新定位，避免超出窗口
        })
      }
    }
    // DSH 专用化（用户裁决 2026-10-17）：「截图提问」已移除。
    //   它调用 /api/xiaozhi/vision（小智官方云视觉），该路由随小智插件阉割已删除。
    //   菜单项同时从 index.html 移除；将来若要做 DSH 侧屏幕问答，应走新的 DSH 视觉通路。
    if (action === 'speech-bubble') {
      const enabled = settings.live2d_speech_bubble_enabled === false
      try { await persistCompanionSetting('live2d_speech_bubble_enabled', enabled) } catch (_) {}
      updateContextMenuLabels()
      if (enabled && voiceLifecycleActive) showSpeechBubble(activeSpeechText)
      else if (!enabled) hideSpeechBubble()
    }
    // ★ 流式气泡独立开关：只影响"逐 token 流式"这条通路，不碰说话气泡，
    //   也不碰横条（三者各自独立管理 —— 用户裁决）。
    if (action === 'stream-bubble') {
      // ★ 用户裁决：流式正文走横条 ⇒ 这个开关**就是横条的开关**。
      //   开启/关闭需要同时处理两处状态：
      //     - settings.live2d_stream_text_enabled（总开关，重启后仍生效）
      //     - 主体 localStorage 的 dismissed（用户点过 ✕ 的持久记忆）
      //   否则会出现"菜单说开了、横条却不显示"（被 dismissed 挡着）的割裂。
      const stripApi = window.__mioPetStrip
      const nowOff = settings.live2d_stream_text_enabled === false
        || !!(stripApi && stripApi.isDismissed())
      const enabled = nowOff // 当前是关 → 点击后要开
      try { await persistCompanionSetting('live2d_stream_text_enabled', enabled) } catch (_) {}
      if (stripApi) {
        if (enabled) {
          // 重开：清掉"用户已拒绝"记忆，并展示一次让用户看到效果
          if (typeof stripApi.resetDismissed === 'function') stripApi.resetDismissed()
          stripApi.show('流式提示已开启', { durationMs: 2000 })
        } else {
          // 关闭：立即收尾（不留半截），并写入"已拒绝"持久态（与点 ✕ 同语义）
          cancelAgentStream()
          if (typeof stripApi.markDismissed === 'function') stripApi.markDismissed()
          else stripApi.hide()
        }
      }
      updateContextMenuLabels()
    }
    // ★ 横条独立开关：与两种气泡都无关。
    //   横条的"关闭态"持久在主体（localStorage），这里做"显示/隐藏"的双向切换。
    if (action === 'strip') {
      const api = window.__mioPetStrip
      if (api) {
        if (api.isDismissed()) {
          // 已关闭 → 重开：清掉持久记忆，并立即展示一次让用户看到效果
          if (typeof api.resetDismissed === 'function') api.resetDismissed()
          api.show('横条已开启', { durationMs: 2000 })
        } else {
          // 开启中 → 关闭：写"已拒绝"持久态（与点 ✕ 同一语义）
          if (typeof api.markDismissed === 'function') api.markDismissed()
          else if (typeof api.resetDismissed === 'function') {
            // 兼容：主体未暴露 markDismissed 时，退化为"隐藏 + 记为已关闭"
            api.hide()
          }
        }
        // 同步到服务端，让设置页与其它窗口看到一致状态（键与泡泡皮肤同族）
        try { await persistCompanionSetting('live2d_strip_enabled', !api.isDismissed()) } catch (_) {}
      }
      updateContextMenuLabels()
    }
    if (action === 'agent-badge') {
      // 显示/隐藏 Agent 状态徽标（localStorage 持久化；切换时立即生效）
      const nowEnabled = !agentBadgeEnabled()
      localStorage.setItem('mio_agent_badge_enabled', nowEnabled ? '1' : '0')
      updateContextMenuLabels()
      if (!nowEnabled) {
        const b = document.getElementById('agent-badge')
        if (b) b.style.opacity = '0'
      } else {
        renderAgentBadge()
      }
    }
    // ★ A2 上下文占用开关（2026-10-20）：纯本机显示偏好，只重渲染徽标，不碰后端设置。
    if (action === 'ctx-meter') {
      const nowEnabled = !ctxMeterEnabled()
      localStorage.setItem('mio_ctx_meter_enabled', nowEnabled ? '1' : '0')
      updateContextMenuLabels()
      renderAgentBadge()
    }
    // ★ 打开 Mio：必须给失败反馈。
    //   旧实现是裸 `await bridge.open_agent()`，主进程侧一旦抛错（窗口创建失败、
    //   IPC 通道没注册）Promise 直接 reject 成 unhandledrejection ——
    //   UI 上就是"点了完全没反应"，用户只能再点几次（2026-11-10 报障体验）。
    if (action === 'agent') {
      try {
        const result = await bridge.open_agent()
        if (result && result.ok === false) {
          showSpeechBubble(`Mio 打不开：${result.detail || result.reason || '未知原因'}`, 4200, `mio-open-${Date.now()}`)
        }
      } catch (err) {
        showSpeechBubble(`Mio 打不开：${String((err && err.message) || err)}`, 4200, `mio-open-${Date.now()}`)
      }
    }
    if (action === 'close') await bridge.close_pet()
    updateMousePassThrough(true, event)
  })

  // 切换 Live2D 形象（下拉框与角色图库**共用同一个入口**，避免两处逻辑漂移）
  async function switchModel(modelId) {
    const id = String(modelId || '')
    if (!modelDefinitions[id]) return false
    const definition = modelDefinitions[id]
    // ★ 记录用户切换意图（宽限期判据）。必须在 await selectModel 之前：
    //   真实 Electron 里主进程在 ipcMain.handle 内同步 sendModelsChanged()，
    //   广播先于 invoke 回包到达 ⇒ onModelsChanged 回调先于本函数后续代码执行。
    modelSwitchTarget = id
    modelSwitchAt = Date.now()
    // 桌面侧：导入形象要让主进程把该模型目录设为当前资源目录；内置形象则清掉桌面侧覆盖，
    // 回到「以服务端 live2d_model_id 为准」。
    if (electronRuntime && window.mioDesktop && window.mioDesktop.selectModel) {
      const override = definition.source === 'imported' ? id : ''
      try {
        await window.mioDesktop.selectModel(override)
      } catch (_) { /* 主进程不可用时仍继续走服务端回写 */ }
      desktopSelectedModelId = override
    }
    // ★ 服务端 live2d_model_id 才是「当前形象」的唯一持久真相。
    //   pollStatus() 每 5s 拉一次 /api/companion/status，applySettings() 见到 settings 里带
    //   live2d_model_id 就会清空 desktopSelectedModelId（见 applySettings 注释），于是
    //   selectedModelId() 落回服务端值 —— 不回写服务端的话，形象会在下一次轮询（≤5s）
    //   被弹回原样，表现为「切换后很快又变回去」。
    //   注意：导入形象同样要回写（它不只是主进程 runtime state 的事）。
    settings.live2d_model_id = id
    await request('/api/companion/settings', {
      method: 'PATCH',
      body: JSON.stringify({ ...settings, live2d_model_id: id }),
    })
    // onModelsChanged 广播（selectModel 触发）已经发起/完成了同一目标的加载，
    // 这里就不必再加载一遍（大模型如大肥鱼 28MB，重复解析很可观）。
    // 广播那次若失败，lastLoad.done 已被置 true，这里仍会重试。
    if (currentModelId !== id && !(lastLoad.target === id && !lastLoad.done)) await loadModel(id)
    return true
  }

  modelSelect?.addEventListener('change', async () => {
    const modelId = String(modelSelect.value || '')
    await switchModel(modelId)
  })

  const sizePanelHeader = document.getElementById('size-panel-header')
  let panelDrag = null
  sizePanelHeader?.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    panelDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: sizePanel.offsetLeft,
      top: sizePanel.offsetTop,
    }
    try { sizePanelHeader.setPointerCapture(event.pointerId) } catch (_) {}
  })
  sizePanelHeader?.addEventListener('pointermove', (event) => {
    if (!panelDrag || panelDrag.pointerId !== event.pointerId) return
    const dx = event.clientX - panelDrag.startX
    const dy = event.clientY - panelDrag.startY
    const rect = sizePanel.getBoundingClientRect()
    sizePanel.style.left = `${Math.max(4, Math.min(window.innerWidth - rect.width - 4, panelDrag.left + dx))}px`
    sizePanel.style.top = `${Math.max(4, Math.min(window.innerHeight - rect.height - 4, panelDrag.top + dy))}px`
  })
  const endPanelDrag = (event) => {
    if (panelDrag && panelDrag.pointerId === event.pointerId) panelDrag = null
  }
  sizePanelHeader?.addEventListener('pointerup', endPanelDrag)
  sizePanelHeader?.addEventListener('pointercancel', endPanelDrag)

  sizeSlider.addEventListener('pointerdown', (event) => {
    try { sizeSlider.setPointerCapture(event.pointerId) } catch (_) {}
  })
  sizeSlider.addEventListener('pointerup', (event) => {
    try { sizeSlider.releasePointerCapture(event.pointerId) } catch (_) {}
  })
  sizeSlider.addEventListener('input', async () => {
    const percent = Number(sizeSlider.value)
    sizeValue.value = `${percent}%`
    settings.pet_size_percent = percent
    if (electronRuntime) fitModel()
    else {
      const bridge = await waitForBridge()
      await bridge.resize_window(percent)
    }
    window.clearTimeout(sizeCommitTimer)
    sizeCommitTimer = window.setTimeout(async () => {
      const bridge = await waitForBridge()
      await bridge.set_size(percent)
    }, 140)
  })

  sizeSlider.addEventListener('change', async () => {
    window.clearTimeout(sizeCommitTimer)
    const bridge = await waitForBridge()
    await bridge.set_size(Number(sizeSlider.value))
  })

  // ★ 调整不透明度（2026-10-17 复用「调整大小」面板逻辑）：
  //   header 拖动 + slider 实时设模型 alpha + 防抖写回后端。
  let opacityCommitTimer = null
  const opacityHeader = document.getElementById('opacity-panel-header')
  let opacityDrag = null
  opacityHeader?.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    opacityDrag = {
      pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      left: opacityPanel.offsetLeft, top: opacityPanel.offsetTop,
    }
    try { opacityHeader.setPointerCapture(event.pointerId) } catch (_) {}
  })
  opacityHeader?.addEventListener('pointermove', (event) => {
    if (!opacityDrag || opacityDrag.pointerId !== event.pointerId) return
    const dx = event.clientX - opacityDrag.startX
    const dy = event.clientY - opacityDrag.startY
    const rect = opacityPanel.getBoundingClientRect()
    opacityPanel.style.left = `${Math.max(4, Math.min(window.innerWidth - rect.width - 4, opacityDrag.left + dx))}px`
    opacityPanel.style.top = `${Math.max(4, Math.min(window.innerHeight - rect.height - 4, opacityDrag.top + dy))}px`
  })
  const endOpacityDrag = (event) => {
    if (opacityDrag && opacityDrag.pointerId === event.pointerId) opacityDrag = null
  }
  opacityHeader?.addEventListener('pointerup', endOpacityDrag)
  opacityHeader?.addEventListener('pointercancel', endOpacityDrag)

  opacitySlider.addEventListener('pointerdown', (event) => {
    try { opacitySlider.setPointerCapture(event.pointerId) } catch (_) {}
  })
  opacitySlider.addEventListener('pointerup', (event) => {
    try { opacitySlider.releasePointerCapture(event.pointerId) } catch (_) {}
  })
  opacitySlider.addEventListener('input', () => {
    const pct = Number(opacitySlider.value)
    opacityValue.value = `${pct}%`
    settings.live2d_pet_opacity = pct
    // 实时生效：只改模型透明度，气泡/徽标/横条不受影响
    applyPetOpacity(pct)
    window.clearTimeout(opacityCommitTimer)
    opacityCommitTimer = window.setTimeout(async () => {
      try { await persistCompanionSetting('live2d_pet_opacity', pct) } catch (_) {}
    }, 200)
  })
  opacitySlider.addEventListener('change', async () => {
    window.clearTimeout(opacityCommitTimer)
    try { await persistCompanionSetting('live2d_pet_opacity', Number(opacitySlider.value)) } catch (_) {}
  })

  window.addEventListener('resize', fitModel)
  // 口型驱动事件：说话期间驱动 ParamMouthOpenY + speaking 动作。
  //
  // ⚠ DSH 专用化说明（2026-10-17）：这个事件的**原驱动方 pet-xz-audio.js 已删除**
  //   （它连 /api/xiaozhi/ws，该路由随小智插件阉割）。事件名保留 `mio-xz-speaking`
  //   是为了**向后兼容**，但现在没有任何代码会派发它 —— 属"休眠插座"：
  //   将来做 DSH 语音时，只要新通路 dispatch 同名事件即可直接复用这套口型逻辑，
  //   无需改动渲染端。若届时改成新名字，记得同步这里。
  window.addEventListener('mio-xz-speaking', (e) => {
    const detail = (e && e.detail) || {}
    if (detail.active) {
      markPetActivity()
      speakingUntil = Date.now() + Math.max(3000, Number(detail.durationMs) || 5000)
      currentActivity = 'speaking'
      // 小智说话 → 播放 speaking 动作（有则动，无则保持待机）
      const speakingMotion = semanticMotion('speaking')
      const idleMotion = semanticMotion('idle')
      if (speakingMotion && speakingMotion !== idleMotion) playMotion(speakingMotion)
    } else if (currentActivity === 'speaking') {
      speakingUntil = 0
      currentActivity = 'idle'
    }
  })
  // 小智表情联动：llm/pet_text.emotion → 桌宠表情 + 情绪动作（支持"哭一下/笑一个"等指令）
  window.addEventListener('mio-xz-emotion', (e) => {
    const emo = ((e && e.detail && e.detail.emotion) || '').toLowerCase()
    if (emo) {
      applyEmotion(emo, 6000)
      const hint = EMOTION_MOTION_HINT[emo]
      if (hint) {
        const group = semanticMotion(hint)
        const idleGroup = semanticMotion('idle')
        if (group && group !== idleGroup) playMotion(group, undefined, { force: true })
      }
    }
  })
  // 小智语音真实口型：pet-xz-audio.js 音频能量分析高频派发 → 优先驱动 ParamMouthOpenY
  window.addEventListener('mio-xz-mouth', (e) => {
    const lv = Number((e && e.detail && e.detail.level) || 0)
    if (lv >= 0) { xzMouthAt = Date.now(); xzMouthLevel = Math.min(1, lv) }
  })
  window.addEventListener('beforeunload', () => {
    stopSpeech('')
    if (socket) socket.close()
  })

  async function start() {
    createApplication()
    await waitForBridge()
    if (electronRuntime) {
      desktopState = await window.mioDesktop.getState()
      // ★ B2 多屏 workArea 并集：老版主进程没有 workArea 键 → 回落 bounds（行为同旧）。
      if (!desktopState.workArea) desktopState.workArea = desktopState.bounds
      mergeImportedModels(desktopState)
      window.mioDesktop.onModelsChanged(async (payload) => {
        mergeImportedModels(payload)
        // ★ 真实 Electron 时序：selectModel 的广播先于 switchModel 的 invoke 回包到达，
        //   此刻 settings.live2d_model_id 还是旧值 ⇒ selectedModelId() 返回旧目标。
        //   若用户切换在飞（<3s），跳过这次加载 —— switchModel 自己会加载正确目标，
        //   否则会先闪一下旧模型（"切换后快速变回原形象"的视觉来源之一）。
        if (modelSwitchTarget && Date.now() - modelSwitchAt < 3000) return
        await loadModel(selectedModelId())
      })
      window.mioDesktop.onClickThroughChanged(async (enabled) => {
        await setClickThroughLocked(enabled, true)
      })
      // ★ 锁图标右键 → 主进程转发 → 这里把桌宠叫回右下角（2026-10-18）
      if (typeof window.mioDesktop.onResetPosition === 'function') {
        window.mioDesktop.onResetPosition(async () => {
          try { await resetToDefaultPosition() } catch (_) {}
        })
      }
      // Electron 穿透模式下渲染层收不到 mousemove：主进程高频推送全局鼠标位置，
      // 渲染层喂给 pixi-live2d 的视线聚焦。关键：把鼠标坐标压缩到模型周围区域再
      // focus——否则全屏坐标会映射成大幅转头/点头，看起来像"多动症"。
      window.mioDesktop.onMouseMove((pos) => {
        const x = Number(pos?.x)
        const y = Number(pos?.y)
        if (!Number.isFinite(x) || !Number.isFinite(y)) return
        if (!settings.live2d_follow_cursor || !model) return
        const cx = model.x + model.width / 2
        const cy = model.y + model.height / 2
        const rangeX = Math.max(320, model.width * 1.1)
        const rangeY = Math.max(260, model.height * 1.3)
        const fx = Math.max(cx - rangeX, Math.min(cx + rangeX, x))
        const fy = Math.max(cy - rangeY, Math.min(cy + rangeY, y))
        // 三层视线：喂给交互层（它自己分层限位）；默认关闭时退回库的 focus()（M2 之前的老路径）
        setTrackCursor(fx, fy)
        if (!petCfg('pet_track_layers')) focusCursor(fx, fy)
      })
      // 窗口虚拟边界修正完成：用最终坐标系定位并显示模型（启动不跳位）
      window.mioDesktop.onWindowStable(() => {
        windowStable = true
        loading.hidden = true
        if (model) {
          model.visible = true
          fitModel()
          updateAgentBadgePosition(true)
        }
      })
      // 兜底：若窗口稳定事件早于本脚本注册而丢失，10 秒后仍用最终坐标系显示模型
      setTimeout(() => {
        if (!windowStable) {
          windowStable = true
          if (model) {
            model.visible = true
            fitModel()
            updateAgentBadgePosition(true)
          }
          loading.hidden = true
        }
      }, 10000)
      connectSocket()
    }
    await pollStatus()
    await pollFeed()
    setInterval(pollStatus, electronRuntime ? 5000 : 1800)
    if (!electronRuntime) setInterval(pollFeed, 900)
    // ★ 2026-11-14：trackCursor 是 pywebview 时代的兜底（函数第一行就 return 掉 Electron），
    //   原来在 Electron 下仍每 80ms 空跑一次；改成只在非 Electron 注册。
    if (!electronRuntime) setInterval(trackCursor, 80)
    setInterval(idleTick, 1000)
    // A 档：启动空闲自语排期（设置已由上面的 pollStatus 加载完成）
    scheduleIdleTalk()
    // M1/M2：随机微表情节拍 + 模型台词库（台词库异步加载，失败自动回退旧内容池）
    scheduleIdleBeat()
    // L3-b：长任务提醒巡检（30s 一跳；阈值 25min，不需要更细）
    startLongTaskWatch()
    try {
      if (window.__mioPetQuotes) await window.__mioPetQuotes.load(currentModelId)
    } catch (_) {}
    // A7：初始化角色图库（数据在首次打开时才拉，不占用启动时间）
    initGallery()
    // A组：随机图片（点击互动素材池）+ 气泡皮肤（配置在 Mio「泡泡」页，settings 下发热应用）
    try {
      window.__mioPetRandomImage && window.__mioPetRandomImage.mount(root)
      window.__mioPetBubbleStyles && window.__mioPetBubbleStyles.apply(speechBubble)
      // 音效片段列表预热（自定义片段播放前先拿到 URL/版本，避免首播延迟）
      window.__mioPetSound && window.__mioPetSound.refreshClips()
    } catch (_) {}
  }

  window.__mioPetDebug = {
    // A组 模块化泡泡系统需要的数据锚点：桌宠头顶坐标（图片泡泡/模块卡片落位）
    __anchor: () => {
      if (!model) return null
      return { x: model.x, y: model.y - model.height / 2 - 24 }
    },
    speak: (payload) => dispatchSpeech({
      source: 'runtime_verification',
      should_speak: true,
      priority: 100,
      ...(payload || {}),
    }),
    stopSpeech: (reason = 'interrupted') => stopSpeech(reason),
    resetSpeechDiagnostics: () => {
      if (speechInProgress()) return false
      speechStartCount = 0
      speechEndCount = 0
      speechInterruptCount = 0
      speechFinishedCount = 0
      speechQueuedCount = 0
      speechDroppedCount = 0
      speechRequestCount = 0
      speechFailureCount = 0
      speechLifecycleHistory = []
      lastSpeechError = ''
      return true
    },
    visualEvent: (payload = {}) => handleVisualEvent({
      emotion: 'gentle',
      importance: 0.7,
      motion_hint: 'observe',
      ...(payload || {}),
    }),
    proceduralMotion: (hint = 'observe', importance = 0.7) => (
      startProceduralMotion(hint, importance)
    ),
    // ★ 2D 交互层探针（2026-11-10）：抓取姿态 / 物理量 / 手臂摆角 / 径向菜单几何。
    //   给真机调试与 tests/e2e_pet_interaction.cjs 用，不参与任何业务判断。
    interaction: () => ({
      pose: petPose,
      shadowActive,
      rig: Boolean(currentLimbRig()),
      vx: Number(phys.vx.toFixed(1)),
      vy: Number(phys.vy.toFixed(1)),
      ax: Number(phys.ax.toFixed(1)),
      ay: Number(phys.ay.toFixed(1)),
      leanX: Number(phys.leanX.toFixed(2)),
      armL: phys.arm.L.map((item) => Number(item.x.toFixed(4))),
      armR: phys.arm.R.map((item) => Number(item.x.toFixed(4))),
      debug: phys.debug || null,
      grabBias: Number(phys.grabBias.toFixed(3)),
      cfg: { ...petInteractConfig },
    }),
    menu: () => ({
      open: pieOpen,
      hot: pieHotSlot,
      sub: pieSubSlot,
      // 扇区几何必须恒为 8：测试直接比对这份快照（几何恒定守卫）
      sectors: Array.from(pieSvg ? pieSvg.querySelectorAll('.pie-sec') : []).map((el) => ({
        slot: el.dataset.slot || '',
        d: el.getAttribute('d') || '',
        disabled: el.classList.contains('is-disabled'),
      })),
      subCount: pieSub ? pieSub.querySelectorAll('.pie-sub-item').length : 0,
    }),
    openMenu: (x, y) => openPieMenu({ clientX: Number(x) || 0, clientY: Number(y) || 0 }),
    closeMenu: () => closePieMenu(),
    activateSlot: (slotId) => activatePieSlot(String(slotId || '')),
    bounds: () => {
      const b = model?.getBounds?.()
      return b ? { x: b.x, y: b.y, width: b.width, height: b.height } : null
    },
    // 位置探针（2026-11-10 晚）：模型**真实左上角**（屏幕坐标）vs settings 里的值。
    // 滚轮缩放的锚点正确性、拖动/轮询互抢导致的"位置闪移"都靠它定位。
    pos: () => {
      const box = currentModelBox()
      return {
        left: Number(box.left.toFixed(1)),
        top: Number(box.top.toFixed(1)),
        w: Number(box.w.toFixed(1)),
        x: Number((model?.x || 0).toFixed(1)),
        y: Number((model?.y || 0).toFixed(1)),
        percent: Number(settings.pet_size_percent || 0),
        cfgX: Number(settings.position_x || 0),
        cfgY: Number(settings.position_y || 0),
        locked: Boolean(localPosLockUntil && Date.now() < localPosLockUntil),
      }
    },
    modelId: () => currentModelId,
    // 物理探针：直接平移模型（等价于拖动位移），让物理层下一帧采样到速度/加速度。
    // 给 e2e 验证"加速度驱手臂"这条链路用；非 Electron 分支下也能跑。
    nudge: (dx, dy) => {
      if (!model) return false
      model.x += Number(dx) || 0
      model.y += Number(dy) || 0
      updateSpeechBubblePosition(true)
      updateLockControlAnchor(true)
      return true
    },
    // 参数探针：确认 rig 参数名真的存在、量程真的是 ±30（而不是 ±1）
    // 库视线聚焦器的内部状态（2026-11-10 四次返工新增）
    // ⚠ 为什么不能读 `param('ParamAngleX').value` 来验证 focus：
    //   库的 update 顺序是 `updateFocus() → coreModel.update() → loadParameters()`，
    //   **loadParameters 会把 focus 的 add 增量冲掉**，帧末读参数只能看到基础值（恒 0）。
    //   focus 的增量只在 coreModel.update() 那一瞬间生效于渲染 —— 视觉是对的，探针读不到。
    //   所以要验证"库 focus 是否在驱动"，只能看 focusController 自己的 x/y/targetX/targetY。
    focus: () => {
      try {
        const fc = model?.internalModel?.focusController
        if (!fc) return { ok: false }
        return {
          ok: true,
          x: Number(fc.x),
          y: Number(fc.y),
          tx: Number(fc.targetX),
          ty: Number(fc.targetY),
        }
      } catch (err) {
        return { ok: false, error: String((err && err.message) || err) }
      }
    },
    param: (id) => {
      try {
        const core = model?.internalModel?.coreModel
        if (!core) return { id, exists: false }
        const index = core.getParameterIndex?.(String(id))
        if (typeof index !== 'number' || index < 0) return { id, exists: false }
        return {
          id,
          exists: true,
          index,
          min: Number(core.getParameterMinimumValue?.(index)),
          max: Number(core.getParameterMaximumValue?.(index)),
          value: Number(core.getParameterValueById?.(String(id))),
        }
      } catch (err) {
        return { id, error: String((err && err.message) || err) }
      }
    },
    resetVisualDiagnostics: () => {
      visualFrameTimes = []
      visualFpsSamples = []
      visualFrameWindowStartedAt = performance.now()
      visualFrameWindowCount = 0
      visualPerformanceUntil = 0
      rendererLastFrameAt = performance.now()
      proceduralMotionHint = ''
      proceduralMotionStartedAt = 0
      proceduralMotionUntil = 0
      proceduralMotionIntensity = 0
      if (String(lastMotionGroup).startsWith('procedural:')) {
        lastMotionGroup = ''
        lastMotionPlayedAt = 0
      }
      proceduralMotionStartCount = 0
      proceduralMotionPeak = 0
      return true
    },
    snapshot: (options = {}) => {
      const bounds = model?.getBounds?.()
      let alphaPixels = 0
      let sampledPixels = 0
      if (options?.includePixels) {
        try {
          const pixels = model && app?.renderer?.extract?.pixels(model)
          if (pixels) {
            const stride = Math.max(4, Math.floor(pixels.length / 40000 / 4) * 4)
            for (let index = 3; index < pixels.length; index += stride) {
              sampledPixels += 1
              if (pixels[index] > 8) alphaPixels += 1
            }
          }
        } catch (_) {}
      }
      return {
        electronRuntime,
        modelLoaded: Boolean(model),
        currentModelId,
        socketState: socket?.readyState ?? -1,
        activity: currentActivity,
        emotion: currentEmotion,
        audioPlaying: Boolean((currentAudio && !currentAudio.paused) || streamPlaybackActive),
        speechInProgress: speechInProgress(),
        mouthLevel: Number(mouthLevel.toFixed(4)),
        speechStartCount,
        speechEndCount,
        speechInterruptCount,
        speechFinishedCount,
        speechQueuedCount,
        speechDroppedCount,
        speechRequestCount,
        speechFailureCount,
        speechLifecycleHistory: speechLifecycleHistory.map((item) => ({
          ...item,
          events: item.events.map((event) => ({ ...event })),
          playbackMetrics: item.playbackMetrics ? { ...item.playbackMetrics } : undefined,
        })),
        lastSpeechError,
        maxMouthLevel: Number(maxMouthLevel.toFixed(4)),
        lastSpeechStartedAt,
        lastSpeechEndedAt,
        lastVoiceEventSent,
        lastStreamMode,
        streamFirstAudioLatencyMs,
        streamQueuedSources: streamSources.size,
        streamBufferSeconds: Number(streamPendingDuration.toFixed(3)),
        streamPlaybackUntil: streamScheduledUntil,
        rendererFps: Number(rendererMeasuredFps.toFixed(1)),
        activeResponseId,
        activeSpeechPriority,
        speechQueueLength: speechQueue.length,
        clickThroughLocked: clickThroughLocked(),
        speechBubbleEnabled: settings.live2d_speech_bubble_enabled !== false,
        speechBubbleVisible: !speechBubble.hidden,
        speechBubbleProgress: `${speechBubbleVisibleCount}/${speechBubbleCharacterCount}`,
        capabilities: currentCapabilityPayload(),
        renderOptimization: modelDefinition(currentModelId)?.renderOptimization || {},
        lastVisualEvent,
        lastForegroundTitle,
        proceduralMotion: {
          active: Boolean(proceduralMotionHint && Date.now() < proceduralMotionUntil),
          hint: proceduralMotionHint,
          startCount: proceduralMotionStartCount,
          peak: Number(proceduralMotionPeak.toFixed(2)),
        },
        visualPerformance: visualPerformanceSnapshot(),
        renderer: rendererDiagnostics(),
        modelBounds: bounds ? { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height } : null,
        alphaPixels,
        sampledPixels,
        errorVisible: !errorPanel.hidden,
        errorMessage: errorMessage.textContent,
      }
    },
  }

  // A组 模块化泡泡系统 / 随机图片的宿主注入点：
  //   __mioPetAnchor         桌宠头顶坐标（模块卡片与图片泡泡落位）
  //   __mioPetStatusSnapshot 总线状态摘要（status 模块内容，空串=都在休息）
  window.__mioPetAnchor = () => (window.__mioPetDebug.__anchor ? window.__mioPetDebug.__anchor() : null)
  window.__mioPetStatusSnapshot = () => {
    if (!anyAgentBusy()) return ''
    const parts = []
    agentBadgeStates.forEach((st, id) => {
      if (!st || st.enabled === false || st.status === 'offline') return
      const p = String(st.phase || '')
      if (!p || p === 'idle' || p === 'heartbeat' || p === 'complete') return
      parts.push(`${st.name || id}·${PHASE_LABELS[p] || p}`)
    })
    return parts.join(' / ')
  }

  // 核心气泡 API：**插件访问说话气泡的唯一入口**（插件不得直接操作 DOM——
  // 否则核心 UI 的显隐/皮肤/定位会被插件绕过，形成"关掉插件泡泡就没了"的隐性依赖）。
  window.__mioPetBubble = {
    show: (text, opts) => {
      const o = opts || {}
      return showSpeechBubble(
        text,
        Number(o.durationMs ?? o.duration_ms) || 0,
        String(o.responseId || o.response_id || ''),
        String(o.agentId || o.agent_id || ''),
        String(o.accent || ''),
      )
    },
    hide: () => hideSpeechBubble(),
    isVisible: () => !speechBubble.hidden,
    setEnabled: (on) => { settings.live2d_speech_bubble_enabled = on !== false },
  }

  // ---------------------------------------------------------------------------
  // 7.6 横条（DSH 流式提示专用窗位）—— 主体侧实现
  // ---------------------------------------------------------------------------
  // 契约以 packages/dsh-live2d-mao/lib/strip.js 头部 docstring 为准（**签名不得改**）。
  //
  // 为什么要这条通道：横条是**核心 UI 的第二个窗位**。按 §3.5 的教训，
  // 插件只能经 `window.__mioPet*` 访问核心 UI，**不得直接改 DOM**——
  // 否则"关掉某个插件横条就没了"会在任何一次插件重构后复发。
  // 文档（项目接管执行方案 §18）也是这么预设的："横条组件若需主体暴露，
  // 走 window.__mioPet* 通道，与 __mioPetBubble 同一模式。"
  //
  // 职责分界（与插件层刻意分工，别把状态放错边）：
  //   - **主体**（这里）：横条 DOM、**拖动位置**、**关闭态**、主题类应用 → 跨会话持久；
  //   - **插件**：何时推内容、何时抑制 → 会话内。插件热重载不该丢掉用户拖好的位置。
  //
  // 铁律：**任何方法都不得抛异常**（外部调用方是第三方插件，抛异常会把它们带崩）。
  // 所有实现体一律内部 try/catch 并返回安全值。
  window.__mioPetStrip = (function () {
    const KEY_STYLE = 'live2d_strip_style'
    const KEY_POS = 'mio-pet-strip-pos'
    const KEY_DISMISSED = 'mio-pet-strip-dismissed'

    const el = document.getElementById('pet-strip')
    const textEl = document.getElementById('pet-strip-text')
    const closeBtn = document.getElementById('pet-strip-close')
    const grips = el ? Array.from(el.querySelectorAll('[data-strip-grip]')) : []

    // ── 宽度持久化：用户拉伸过就记下来（跨会话保留），没拉伸过则按内容自适应 ──
    // ★ 用户裁决（2026-10-17）：**不设上限，任意拉长**。只保留一个小宽度下限，
    //   防止拉没了看不见；上限交给屏幕实际宽度（CSS max-width: 96vw 兜底）。
    const KEY_WIDTH = 'mio-pet-strip-width'
    const MIN_W = 150
    function clampWidth(px) {
      const maxW = Math.max(MIN_W, Math.floor(window.innerWidth * 0.96))
      return Math.max(MIN_W, Math.min(maxW, Math.round(px)))
    }
    function applyWidth(px) {
      if (!el) return
      const w = clampWidth(px)
      el.style.width = `${w}px`
      el.style.maxWidth = 'none'   // 显式宽度优先，避免被 max-width 再夹一次
      el.classList.add('resized')
    }
    // ★ 行数（个性化，2026-10-17 最终）：N = **可见窗口的固定行数**。
    //   文字按限制宽度正常换行、往下一直递增到结束；超出 N 行的部分
    //   由 textEl 的 overflow-y:auto 承载，右侧竖条滚动条浏览历史，
    //   新流式消息 append 后自动滚到底（最新在最下）。
    function applyRows(n) {
      if (!el) return
      const r = Math.max(1, Math.min(5, Math.round(Number(n) || 1)))
      // 横条本体固定 N 行高（文字容器自己滚动）
      el.style.height = `${r * 1.45 + 0.7}em`
      el.style.maxHeight = 'none'
      if (textEl) {
        textEl.style.height = `${r * 1.4}em`
        textEl.style.maxHeight = `${r * 1.4}em`
        textEl.style.overflowY = 'auto'   // 超出可滚动，右侧竖条
        textEl.style.overflowX = 'hidden'
      }
    }
    // 启动时**不再**从 localStorage 套用旧的手动拉伸值（2026-10-17 终版语义）：
    // 宽度由「设置页默认宽度 >0 → 固定；否则 CSS 默认 420px」决定，文字在框内换行。
    // 用户手动拉伸只在拖动会话内生效（临时），避免旧的疯长宽度一直残留。

    // 主题：与泡泡皮肤同一套 id（default/mono/navy/…），类名用 strip-style-*
    let styleId = 'default'
    let enabled = true
    let visible = false
    // ★ 个性化默认值（2026-10-17 用户需求）：默认宽度(px，0=自适应) + 默认行数(1-5)。
    //   来自后端 settings（live2d_strip_width/rows），设置页改、settings_changed 热应用。
    //   手动拉伸仍是临时覆盖（写 localStorage mio-pet-strip-width），但"默认值"优先。
    let defaultWidth = 0
    let rows = 1
    // 关闭态**跨会话持久**（localStorage）：用户 ✕ 掉之后不该下次启动又冒出来。
    // 注意与插件侧的"本会话抑制"是两层：这里是"用户已拒绝这个窗位"的长期记忆。
    let dismissed = false
    let hideTimer = null
    let buffer = ''

    // ── ★ B1 发送方标识（2026-10-19）：多会话并发时横条左上显示"谁在说" ──
    // 追踪近 30s 内有流式内容的 session；只有 ≥2 个并发会话才亮标签（单会话零观感变化）。
    // 颜色按 session id 哈希生成（亮度/饱和度定死，白底皮肤上可读），标签文本取 id 尾段短标识。
    const senderEl = document.getElementById('pet-strip-sender')
    const recentSessions = new Map() // sid -> lastSeenAt(ms)
    const SESSION_TTL_MS = 30000
    function sessionColor(sid) {
      let h = 0
      for (let i = 0; i < sid.length; i += 1) h = (h * 31 + sid.charCodeAt(i)) >>> 0
      return `hsl(${h % 360} 62% 40%)`
    }
    function sessionLabel(sid) {
      const s = String(sid || '')
      const tail = s.split(/[-_:]/).filter(Boolean).pop()
      return (tail || s).slice(0, 10)
    }
    function noteSession(sid) {
      const s = String(sid || '').trim()
      if (!s) return
      const now = Date.now()
      recentSessions.set(s, now)
      for (const [k, t] of recentSessions) {
        if (now - t > SESSION_TTL_MS) recentSessions.delete(k)
      }
    }
    function updateSender(sid) {
      noteSession(sid)
      if (!senderEl) return
      const s = String(sid || '').trim()
      const multi = recentSessions.size > 1 && Boolean(s)
      senderEl.hidden = !multi
      if (!multi) return
      senderEl.textContent = sessionLabel(s)
      senderEl.style.setProperty('--sender-color', sessionColor(s))
      senderEl.title = `会话 ${s}`
    }

    function safe(fn, fallback) {
      try { return fn() } catch (_) { return fallback }
    }

    function readBool(key) {
      return safe(() => window.localStorage.getItem(key) === '1', false)
    }
    function writeBool(key, value) {
      safe(() => window.localStorage.setItem(key, value ? '1' : '0'))
    }

    dismissed = readBool(KEY_DISMISSED)
    safe(() => {
      const saved = window.localStorage.getItem(KEY_STYLE)
      if (saved) styleId = saved
    })
    // 拖动位置持久（主体拥有位置状态，插件热重载不受影响）
    safe(() => {
      const raw = window.localStorage.getItem(KEY_POS)
      if (!raw) return
      const pos = JSON.parse(raw)
      if (Number.isFinite(pos?.left) && Number.isFinite(pos?.top)) {
        el.style.left = `${pos.left}px`
        el.style.top = `${pos.top}px`
        el.style.right = 'auto'
        el.style.bottom = 'auto'
      }
    })

    function applyStyle(id) {
      const wanted = String(id || '').trim() || 'default'
      // ★ 2026-10-19：统一走 pet-bubble-styles —— 横条与气泡**同一个皮肤 id、同一套 class**
      //   （style-<id>），"跟随主题"的内联调色板也由它算，这里不再自己拼 strip-style-<id>。
      //   兜底：该模块没加载时退回旧行为，保证横条不裸奔。
      const bs = window.__mioPetBubbleStyles
      if (bs && typeof bs.applyTo === 'function') {
        styleId = bs.applyTo(el, wanted) || wanted
      } else {
        Array.from(el.classList)
          .filter((c) => c.indexOf('strip-style-') === 0)
          .forEach((c) => el.classList.remove(c))
        if (wanted !== 'default') el.classList.add(`strip-style-${wanted}`)
        styleId = wanted
      }
      safe(() => window.localStorage.setItem(KEY_STYLE, wanted))
      return styleId
    }

    function doHide() {
      visible = false
      el.hidden = true
      window.clearTimeout(hideTimer)
      hideTimer = null
      buffer = ''
      if (textEl) textEl.innerHTML = ''
      // 横条收起 ⇒ 先撤销命中区（鼠标策略立刻回到"仅模型区域可交互"），
      // 再交还交互权。不撤销的话主进程还按旧矩形放行一个空区域的命中。
      reportStripBounds()
      try { updateMousePassThrough(true) } catch (_) { setInteractive(false) }
    }

    function scheduleHide(durationMs) {
      window.clearTimeout(hideTimer)
      hideTimer = null
      const ms = Number(durationMs) || 0
      if (ms > 0) hideTimer = window.setTimeout(doHide, Math.max(600, ms))
    }

    // ★ 横条 Markdown 渲染（2026-10-17 用户反馈：`#`、`**` 原样显示）：
    //   极简、安全的一套——先整体 HTML 转义（杜绝注入），再依次处理
    //   代码围栏 ``` / 行内代码 ` / **粗体** / 行首标题 #。
    //   刻意不做：斜体 *x*（会误伤 3*4 这类算式）、链接、图片、列表。
    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      })[c])
    }
    function renderStripText(raw) {
      let s = escapeHtml(raw)
      // 先处理围栏代码块 ```...```（跨行），再处理行内 `` `...` ``（单段）
      s = s.replace(/```([\s\S]*?)```/g, (_, code) => `<code>${code.replace(/^\n+|\n+$/g, '')}</code>`)
      s = s.replace(/`([^`\n]+)`/g, (_, code) => `<code>${code}</code>`)
      // 粗体 **x**（与代码块互斥：代码段内的 ** 已被包进 <code>，
      // 但 <code> 内部文本仍可能被下面的粗体正则命中 —— 用占位符保护代码段）
      const codeSlots = []
      s = s.replace(/<code>[\s\S]*?<\/code>/g, (m) => {
        codeSlots.push(m)
        return `\u0000${codeSlots.length - 1}\u0000`
      })
      s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      // 行首标题 # / ## / ### → 粗体（横条里没有标题层级语义）
      s = s.replace(/(^|\n)#{1,6}\s+([^\n]+)/g, (_, nl, t) => `${nl}<strong>${t}</strong>`)
      // 还原代码段
      s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => codeSlots[Number(i)] ?? '')
      return s
    }

    // ★ 横条命中区上报（2026-10-17 用户裁决）：横条是全屏透明窗口里的一个小元素。
    //   踩坑记录：第一版在横条可见时 setInteractive(true) —— interactive 是**整个窗口**
    //   级别的开关，结果横条显示期间桌宠窗口后面的整块屏幕（如 B 站视频）全被这层
    //   透明窗口挡住。正确做法是照抄 modelBounds 的**区域命中**机制：把横条的矩形
    //   上报给主进程（mio-desktop:strip-bounds），主进程只在鼠标落进这一小块时才
    //   关穿透 —— 横条随时可拖/可拉伸/可点✕，其余画面完全不受影响。
    function reportStripBounds() {
      if (!window.mioDesktop || typeof window.mioDesktop.setStripBounds !== 'function') return
      if (!visible || el.hidden) {
        window.mioDesktop.setStripBounds(null)
        return
      }
      const r = el.getBoundingClientRect()
      window.mioDesktop.setStripBounds({
        x: Math.round(r.left), y: Math.round(r.top),
        width: Math.ceil(r.width), height: Math.ceil(r.height),
      })
    }

    function render() {
      if (textEl) {
        // 用 innerHTML 才能让 <code> 生效；renderStripText 已整体转义，安全。
        textEl.innerHTML = renderStripText(buffer)
        // ★ 自动滚到底（2026-10-17）：新流式消息追加到最底部，最新在最下；
        //   超出可见行数的历史往上滚、由右侧竖条浏览。滚动要在 innerHTML 之后、
        //   且需要浏览器先排版，故下一帧再滚（否则 scrollHeight 还是旧值）。
        window.requestAnimationFrame(() => {
          if (textEl) textEl.scrollTop = textEl.scrollHeight
        })
      }
      el.hidden = false
      visible = true
      // ★ 宽度语义（终版）：设置页默认宽 >0 → 固定它；=0 → 清掉 inline 宽度，
      //   回 CSS 默认 420px（否则之前拉伸残留的 style.width 会一直占着）。
      if (defaultWidth > 0) applyWidth(defaultWidth)
      else safe(() => { el.style.width = ''; el.style.maxWidth = '' })
      if (rows > 0) applyRows(rows)
      // 横条可见 ⇒ 上报命中区（主进程按区域关穿透）。
      reportStripBounds()
    }

    /** 统一的"能不能显示"判定：禁用 / 用户已关 / 气泡总开关关闭 时都拒绝。 */
    function canShow() {
      if (!enabled) return false
      if (dismissed) return false
      return true
    }

    // 拖动：pointer 事件（与桌宠窗口拖动同一套思路，但作用在横条自身）
    safe(() => {
      let dragging = false
      let startX = 0
      let startY = 0
      let originLeft = 0
      let originTop = 0

      el.addEventListener('pointerdown', (ev) => {
        if (ev.target === closeBtn) return
        dragging = true
        const rect = el.getBoundingClientRect()
        originLeft = rect.left
        originTop = rect.top
        startX = ev.clientX
        startY = ev.clientY
        el.classList.add('dragging')
        safe(() => el.setPointerCapture(ev.pointerId))
      })

      el.addEventListener('pointermove', (ev) => {
        if (!dragging) return
        const left = originLeft + (ev.clientX - startX)
        const top = originTop + (ev.clientY - startY)
        el.style.left = `${left}px`
        el.style.top = `${top}px`
        el.style.right = 'auto'
        el.style.bottom = 'auto'
        // 拖动中矩形在变：同步命中区，否则鼠标策略按旧矩形放行
        reportStripBounds()
      })

      function endDrag(ev) {
        if (!dragging) return
        dragging = false
        el.classList.remove('dragging')
        safe(() => el.releasePointerCapture(ev.pointerId))
        const rect = el.getBoundingClientRect()
        safe(() => window.localStorage.setItem(
          KEY_POS, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }),
        ))
      }
      el.addEventListener('pointerup', endDrag)
      el.addEventListener('pointercancel', endDrag)
    })

    // ── 左右拉伸：用户要求"流式气泡的左右大小应该可手动拉伸"（2026-10-17）──
    //  两个贴边窄手柄各自独立拖：拖左手柄改左边位置+反算宽度，拖右手柄只改宽度。
    //  用 pointer capture 保证拖出手柄外仍跟手。
    //  ★ 终版语义：拉伸宽度是**本会话临时值**，不再写 localStorage 持久化——
    //    固定宽度交给设置页「默认宽度」（跨会话）；否则用 CSS 默认 420px 换行。
    safe(() => {
      grips.forEach((grip) => {
        const side = grip.getAttribute('data-strip-grip')
        grip.addEventListener('pointerdown', (ev) => {
          ev.preventDefault()
          ev.stopPropagation()   // 别触发横条整体拖动
          const rect = el.getBoundingClientRect()
          const startX = ev.clientX
          const startW = rect.width
          const startLeft = rect.left
          el.classList.add('resizing')
          safe(() => grip.setPointerCapture(ev.pointerId))

          function onMove(e2) {
            const dx = e2.clientX - startX
            if (side === 'right') {
              applyWidth(startW + dx)
            } else {
              // 左侧：宽度反向变化，同时左边缘跟着移动
              const w = clampWidth(startW - dx)
              applyWidth(w)
              el.style.left = `${startLeft + (startW - w)}px`
              el.style.right = 'auto'
            }
            // 宽度变了：退出滚动字幕态（下一帧 render 会重算是否溢出）
            el.classList.remove('marquee')
            // 拉伸中矩形在变：同步命中区
            reportStripBounds()
          }
          function onUp(e2) {
            el.classList.remove('resizing')
            safe(() => grip.releasePointerCapture(e2.pointerId))
            grip.removeEventListener('pointermove', onMove)
            grip.removeEventListener('pointerup', onUp)
            grip.removeEventListener('pointercancel', onUp)
            // ★ 双向同步（2026-10-17 用户要求）：手动拉伸的宽度**回写后端 settings**
            //   （live2d_strip_width = 默认宽度）。这样设置页「横条」tab 读到的
            //   永远是横条的实时宽度；反向（设置页改 → settings_changed →
            //   setDefaultWidth → 横条立即变宽）也已打通。回写走
            //   persistCompanionSetting（外层函数，函数声明提升可用）。
            //   注意：settings_changed 回来时值与本地已一致（幂等），不会回环。
            safe(() => {
              const w = Math.round(el.getBoundingClientRect().width)
              const px = clampWidth(w)
              void persistCompanionSetting('live2d_strip_width', px)
            })
          }
          grip.addEventListener('pointermove', onMove)
          grip.addEventListener('pointerup', onUp)
          grip.addEventListener('pointercancel', onUp)
        })
      })
    })

    // ✕：用户关闭 → 记住"已拒绝"（跨会话），并立刻隐藏
    /** ✕ 与右键菜单"隐藏横条"共用的关闭语义（只此一处，避免两条路不一致）。 */
    function dismiss() {
      dismissed = true
      writeBool(KEY_DISMISSED, true)
      doHide()
    }

    safe(() => {
      if (!closeBtn) return
      closeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation()
        dismiss()
      })
    })

    applyStyle(styleId)

    return {
      show(text, opts) {
        return safe(() => {
          if (!canShow()) return false
          const o = opts || {}
          buffer = String(text == null ? '' : text)
          render()
          updateSender(o.sessionId)   // ★ B1：多会话并发时亮发送方标签
          if (o.sticky) scheduleHide(0)
          else scheduleHide(o.durationMs == null ? 5000 : o.durationMs)
          return true
        }, false)
      },
      append(token, opts) {
        return safe(() => {
          if (!canShow()) return false
          buffer += String(token == null ? '' : token)
          render()
          if (opts && opts.sessionId) updateSender(opts.sessionId)  // ★ B1
          scheduleHide(0)
          return true
        }, false)
      },
      hide() { safe(doHide) },
      isVisible() { return safe(() => visible && !el.hidden, false) },
      isDismissed() { return safe(() => dismissed, false) },
      setEnabled(on) {
        safe(() => {
          enabled = on !== false
          if (!enabled) doHide()
        })
      },
      applyStyle(id) { return safe(() => applyStyle(id), styleId) },
      // ★ 个性化默认值（2026-10-17 设置页热应用）：
      setDefaultWidth(px) {
        safe(() => {
          defaultWidth = Math.max(0, Math.round(Number(px) || 0))
          if (visible) {
            // 已显示：立即套用（默认宽>0 时覆盖手动值）
            if (defaultWidth > 0) applyWidth(defaultWidth)
            reportStripBounds()
          }
        })
      },
      setRows(n) {
        safe(() => {
          rows = Math.max(1, Math.min(5, Math.round(Number(n) || 1)))
          if (visible) { applyRows(rows); reportStripBounds() }
        })
      },
      info() {
        return safe(() => ({
          visible: visible && !el.hidden,
          dismissed,
          enabled,
          styleId,
          defaultWidth,
          rows,
        }), { visible: false, dismissed: false, enabled: false, styleId: 'default', defaultWidth: 0, rows: 1 })
      },
      // 非契约内的主体内部接口：供设置页"重新启用横条"用（清掉"已拒绝"记忆）
      resetDismissed() {
        safe(() => {
          dismissed = false
          writeBool(KEY_DISMISSED, false)
        })
      },
      // 非契约内的主体内部接口：供右键菜单"隐藏横条"用。
      // 复用 dismiss()（与点 ✕ 同一处实现），保证菜单与 ✕ 语义**完全一致**。
      markDismissed() {
        safe(dismiss)
      },
    }
  })()

  start().catch((error) => {
    loading.hidden = true
    errorPanel.hidden = false
    errorMessage.textContent = String(error?.message || error || '初始化失败')
    sendSocket('renderer_error', { message: errorMessage.textContent })
    setInteractive(true)
  })
})()


