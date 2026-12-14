/**
 * config.js —— 插件设置卡片（可降级）
 *
 * ════════════════════════════════════════════════════════════════════════
 * 为什么要绕这一圈（2026-12-14 实测）
 * ════════════════════════════════════════════════════════════════════════
 * DSH 的设置卡片要求插件模块级导出 `Config`，而 `Config` 必须是 **Standard Schema**
 * 验证器（官方教程 `cordis-tutorial/05-config.zh.md` 原话："将普通对象导出为 Config
 * 无法工作"）。实际可用的实现是 `@deepseek-ai/schemastery`。
 *
 * 但实测本机各 profile：
 *   desktop    → ~/.dsh/profiles/desktop/node_modules/@deepseek-ai/schemastery  ✓
 *   elabverify → ✓
 *   web        → 缺
 *   headless   → 缺
 *
 * 于是 **静态 `import` 是地雷**：web profile 里插件会直接 ERR_MODULE_NOT_FOUND，
 * 连事件推送一起挂。所以这里用**动态 import + 失败降级**：
 *   - 能解析 → 导出 schema，DSH 插件页出现"设置"卡片；
 *   - 解析不到 → 导出 undefined，cordis 视为"无 schema"，插件照常加载，
 *     偏好退化为 `/mao autostart on|off` 命令 + 本地 JSON（见 lib/launch.js）。
 *
 * ⚠ 顶层 await 的代价：模块求值会多一个微任务。实测本地解析 <5ms，且
 *   `apply()` 里"同步段第一件事注册注入行"的顺序不变（注入行在 apply 内部，
 *   与模块求值时序无关）。这是为了"web profile 不炸"必须付的成本。
 */

/** 字段说明写进 description，DSH 设置卡片会原样显示，等于自带帮助文本。 */
const FIELDS = {
  autoStart: {
    desc: 'DSH 启动时自动拉起桌宠（关闭后只推事件，不开窗口）',
    def: true,
  },
  spawnBackend: {
    desc: '后端没在跑时自动拉起它（关掉则要求你先手动起后端）',
    def: true,
  },
  backendBaseUrl: {
    desc: '桌宠后端地址（默认 http://127.0.0.1:8000）',
    def: 'http://127.0.0.1:8000',
  },
  backendDir: {
    desc: '后端目录（留空自动探测 ~/Mao-dsh-pet/私人AI日记系统/backend）',
    def: '',
  },
  backendPython: {
    desc: 'python.exe 路径（留空用 <后端目录>/.venv/Scripts/python.exe）',
    def: '',
  },
}

/**
 * 尝试构建 schemastery schema。
 * @returns {Promise<object|undefined>} 解析不到时返回 undefined（不是抛错）
 */
export async function createConfigSchema() {
  let z
  try {
    const mod = await import('@deepseek-ai/schemastery')
    z = mod && mod.default ? mod.default : mod
  } catch (_) {
    return undefined
  }
  try {
    if (!z || typeof z.object !== 'function') return undefined
    return z.object({
      autoStart: z.boolean().default(FIELDS.autoStart.def).description(FIELDS.autoStart.desc),
      spawnBackend: z.boolean().default(FIELDS.spawnBackend.def).description(FIELDS.spawnBackend.desc),
      backendBaseUrl: z.string().default(FIELDS.backendBaseUrl.def).description(FIELDS.backendBaseUrl.desc),
      backendDir: z.string().default(FIELDS.backendDir.def).description(FIELDS.backendDir.desc),
      backendPython: z.string().default(FIELDS.backendPython.def).description(FIELDS.backendPython.desc),
    })
  } catch (_) {
    return undefined
  }
}

export { FIELDS as CONFIG_FIELDS }
