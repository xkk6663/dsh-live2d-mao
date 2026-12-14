/**
 * client.js —— 浏览器半侧：给 DSH「设置」页加一个**桌宠**分区
 *
 * ════════════════════════════════════════════════════════════════════════
 * 为什么需要这个文件（2026-12-14 用户反馈："设置页没看到桌宠相关配置"）
 * ════════════════════════════════════════════════════════════════════════
 * DSH 0.3 里，插件的 `Config` schema **不**渲染到「设置」页 —— 官方契约原文
 * （ui-plugin-manager README）："自带配置的插件把配置渲染在本页而不是设置里"。
 * 也就是说 schema 只在「插件」页出现配置控件。
 *
 * 要出现在设置页，必须由**浏览器半侧**注册 `settings.section` slot
 * （ui-settings README §Filling the settings slots）。于是本文件：
 *
 *   ctx.slots.inject('settings.section', () =>
 *     ctx.slots.register({ name:'settings.section', id:'dsh-live2d-mao', order, label }, Section))
 *
 * ⚠ 三条硬约束：
 *   ① 本文件是 **lazy-CJS factory**（`window.__ModuleLoader__.load({id, factory})`），
 *      由 DSH 客户端模块系统按 package.json 的 `dsh.client` + `exports["./client"]` 送出。
 *      **不能**写成 ESM（没有 import/export）；`require()` 由模块系统注入。
 *   ② 只走**同源 fetch** 到本插件自己的路由（`/dsh-live2d-mao/settings|pet-action`），
 *      与 `dsh-connect-workbuddy` 的 `__save` 同型；鉴权交给宿主路由栅栏，不自己造 token。
 *   ③ 纯 slot 注册，**不碰核心 DOM**（红线 R1）：本文件没有任何核心桌宠 UI 的
 *      元素选择器，也不改别人的节点 —— 只往设置页里加自己的 React 子树。
 *
 * 数据真源：插件宿主侧 `launch.js` 的 state JSON（与 `/mao autostart` 同源）。
 */

window.__ModuleLoader__.load({
  id: 'dsh-live2d-mao',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const react = require('react')
    const h = react.createElement
    const primitives = require('@deepseek-ai/dsh-client-ui-primitives/client')
    const Switch = primitives.Switch
    const Button = primitives.Button
    const Tag = primitives.Tag

    const BASE = '/dsh-live2d-mao'
    const SECTION_ID = 'dsh-live2d-mao'

    /** 同源 JSON 调用。非 2xx 抛出带 `reason` 的 Error（页面显示原文即可）。 */
    async function api(path, init) {
      const res = await fetch(BASE + path, {
        ...init,
        headers: { 'content-type': 'application/json', ...(init && init.headers) },
      })
      let body = null
      try {
        body = await res.json()
      } catch (_) {
        body = null
      }
      if (!res.ok) {
        throw new Error((body && (body.reason || body.error)) || `HTTP ${res.status}`)
      }
      return body || {}
    }

    // 主题变量全部用 DSH 的 alias token（`--dsw-alias-*`），不写死颜色 ——
    // 写死会在浅色/深色主题切换时变成一块"死色"，这类细节用户一眼就能看出来。
    const C = {
      text: 'var(--dsw-alias-label-primary, #1f2328)',
      sub: 'var(--dsw-alias-label-secondary, #57606a)',
      faint: 'var(--dsw-alias-label-tertiary, #8c959f)',
      border: 'var(--dsw-alias-border-l1, rgba(0,0,0,.1))',
      layer: 'var(--dsw-alias-bg-layer-1, rgba(0,0,0,.02))',
      danger: 'var(--dsw-alias-state-error-primary, #d1242f)',
      success: 'var(--dsw-alias-state-success-primary, #1a7f37)',
      font: 'var(--dsw-font-xxs-12, 12px)',
    }

    const styles = {
      wrap: { display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '760px' },
      head: { display: 'flex', flexDirection: 'column', gap: '4px' },
      title: { margin: 0, fontSize: '16px', fontWeight: 600, color: C.text },
      desc: { margin: 0, fontSize: C.font, color: C.sub, lineHeight: 1.6 },
      card: {
        border: `1px solid ${C.border}`,
        borderRadius: '10px',
        background: C.layer,
        padding: '4px 14px',
      },
      row: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '12px 0',
        borderBottom: `1px solid ${C.border}`,
      },
      rowLast: { borderBottom: 'none' },
      rowText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
      label: { fontSize: C.font, color: C.text, fontWeight: 500 },
      hint: { fontSize: '11px', color: C.faint, lineHeight: 1.5 },
      actions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
      kv: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: C.font, color: C.sub },
      mono: { fontFamily: 'var(--ds-font-family-code, ui-monospace, monospace)', fontSize: '11px', color: C.faint },
      banner: {
        border: `1px solid ${C.danger}`,
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: C.font,
        color: C.danger,
      },
      list: { display: 'flex', flexDirection: 'column', gap: '6px' },
      check: { display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: C.font },
      checkName: { color: C.text, minWidth: '112px' },
      checkDetail: { color: C.sub, wordBreak: 'break-all' },
    }

    /** 一行「标题 + 说明 + 右侧控件」。 */
    function Row({ label, hint, last, children }) {
      return h(
        'div',
        { style: last ? { ...styles.row, ...styles.rowLast } : styles.row },
        h('div', { style: styles.rowText }, h('div', { style: styles.label }, label), hint ? h('div', { style: styles.hint }, hint) : null),
        children,
      )
    }

    function StatusTag({ ok, text }) {
      return h(
        Tag,
        { tone: ok ? 'success' : 'error' },
        h('span', { style: { color: ok ? C.success : C.danger } }, text),
      )
    }

    /**
     * 设置分区本体。
     * props 由 `settings.section.view` 传入（`close` 等），本分区不需要它们。
     */
    function PetSettingsSection() {
      const [data, setData] = react.useState(null)
      const [error, setError] = react.useState('')
      const [busy, setBusy] = react.useState('')
      const [doctor, setDoctor] = react.useState(null)
      const [note, setNote] = react.useState('')

      const refresh = react.useCallback(async () => {
        try {
          const next = await api('/settings')
          setData(next)
          setError('')
        } catch (err) {
          setError(String((err && err.message) || err))
        }
      }, [])

      react.useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const next = await api('/settings')
            if (alive) {
              setData(next)
              setError('')
            }
          } catch (err) {
            if (alive) setError(String((err && err.message) || err))
          }
        })()
        return () => {
          alive = false
        }
      }, [])

      const toggle = react.useCallback(
        async (key, value) => {
          setBusy(key)
          setNote('')
          setData((prev) => (prev ? { ...prev, prefs: { ...prev.prefs, [key]: value } } : prev))
          try {
            const r = await api('/settings', { method: 'POST', body: JSON.stringify({ [key]: value }) })
            setData((prev) => (prev ? { ...prev, prefs: r.prefs || prev.prefs } : prev))
            setNote('已保存')
          } catch (err) {
            setNote(`保存失败：${(err && err.message) || err}`)
            await refresh()
          } finally {
            setBusy('')
          }
        },
        [refresh],
      )

      const act = react.useCallback(
        async (action) => {
          setBusy(action)
          setNote('')
          try {
            const r = await api('/pet-action', { method: 'POST', body: JSON.stringify({ action }) })
            if (action === 'doctor') {
              setDoctor(r.doctor || null)
            } else if (r.ok) {
              setNote(action === 'start' ? '已发起启动' : '已停止')
            } else {
              setNote(`没成功：${(r.result && (r.result.reason || r.result.status)) || '未知原因'}`)
            }
            await refresh()
          } catch (err) {
            setNote(`操作失败：${(err && err.message) || err}`)
          } finally {
            setBusy('')
          }
        },
        [refresh],
      )

      const prefs = data && data.prefs ? data.prefs : null
      const pet = data && data.pet ? data.pet : null
      const runtime = data && data.runtime ? data.runtime : null
      const desktop = Boolean(runtime && runtime.desktop)
      const backendOnline = Boolean(data && data.backend_online)
      const petRunning = Boolean(pet && pet.running)
      const watch = pet && pet.watch ? pet.watch : null

      return h(
        'div',
        { style: styles.wrap },
        h(
          'div',
          { style: styles.head },
          h('h2', { style: styles.title }, '桌宠'),
          h(
            'p',
            { style: styles.desc },
            'Live2D 桌宠跟随 DSH：开 DSH 自动拉起、关 DSH 它自己退出；后端进程常驻，继续服务日记与 QQ 通道。',
          ),
        ),

        error ? h('div', { style: styles.banner }, `读取失败：${error}（宿主没就绪或插件刚被停用）`) : null,

        !desktop && !error
          ? h(
              'div',
              { style: styles.banner },
              '当前不是 DSH 桌面端（浏览器 / headless），自动拉起不会生效；状态与开关仍可查看。',
            )
          : null,

        // ── 状态 ──
        h(
          'div',
          { style: styles.card },
          h(
            Row,
            { label: '后端', hint: prefs ? prefs.backendBaseUrl : 'http://127.0.0.1:8000' },
            h(StatusTag, { ok: backendOnline, text: backendOnline ? '在线' : '离线' }),
          ),
          h(
            Row,
            { label: '桌宠窗口', hint: petRunning ? `pid ${pet.pid || '(外部渲染器)'}` : '未运行' },
            h(StatusTag, { ok: petRunning, text: petRunning ? '运行中' : '未运行' }),
          ),
          h(
            Row,
            {
              label: '绑定到哪个进程',
              hint: watch && watch.watch_pid
                ? `watch_pid ${watch.watch_pid}｜launched_by ${watch.launched_by || '-'}｜alive ${watch.alive ? '是' : '否'}`
                : '未绑定（可能由脚本手动拉起）',
              last: true,
            },
            h('span', { style: styles.mono }, runtime ? `宿主 pid ${runtime.host_pid}` : ''),
          ),
        ),

        // ── 开关 ──
        h(
          'div',
          { style: styles.card },
          h(
            Row,
            { label: '启动 DSH 时自动拉起桌宠', hint: '关掉后只推事件、不开窗口（等同于 /mao autostart off）' },
            h(Switch, {
              checked: Boolean(prefs && prefs.autoStart),
              disabled: !prefs || busy === 'autoStart',
              label: '启动 DSH 时自动拉起桌宠',
              onChange: (v) => toggle('autoStart', v),
            }),
          ),
          h(
            Row,
            {
              label: '后端没在跑时自动拉起后端',
              hint: '关掉则需要你先手动起后端（例如双击 启动桌宠.cmd）',
              last: true,
            },
            h(Switch, {
              checked: Boolean(prefs && prefs.spawnBackend),
              disabled: !prefs || busy === 'spawnBackend',
              label: '后端没在跑时自动拉起后端',
              onChange: (v) => toggle('spawnBackend', v),
            }),
          ),
        ),

        // ── 动作 ──
        h(
          'div',
          { style: styles.actions },
          h(
            Button,
            { variant: 'primary', disabled: Boolean(busy), onClick: () => act('start') },
            busy === 'start' ? '启动中…' : '立即启动桌宠',
          ),
          h(Button, { disabled: Boolean(busy) || !petRunning, onClick: () => act('stop') }, busy === 'stop' ? '停止中…' : '停止桌宠'),
          h(Button, { disabled: Boolean(busy), onClick: () => act('doctor') }, busy === 'doctor' ? '自检中…' : '依赖自检'),
        ),

        note ? h('div', { style: { ...styles.desc, color: C.sub } }, note) : null,

        // ── 自检结果 ──
        doctor
          ? h(
              'div',
              { style: styles.card },
              h(
                'div',
                { style: { ...styles.row, ...styles.rowLast, flexDirection: 'column', alignItems: 'stretch' } },
                h(
                  'div',
                  { style: styles.list },
                  doctor.checks.map((c, i) =>
                    h(
                      'div',
                      { key: `${i}-${c.name}`, style: styles.check },
                      h('span', { style: { color: c.ok ? C.success : C.danger, width: '14px' } }, c.ok ? '✓' : '✗'),
                      h('span', { style: styles.checkName }, c.name),
                      h('span', { style: styles.checkDetail }, c.detail),
                    ),
                  ),
                ),
                h(
                  'div',
                  { style: { ...styles.hint, marginTop: '8px' } },
                  `${doctor.ok ? '链路完整' : '上面标 ✗ 的项需要处理'}｜后端日志：${doctor.backendLog || '(未知)'}`,
                ),
              ),
            )
          : null,
      )
    }

    /** 设置页导航里需要的服务只有 slots；其余（locale 等）一概不要，减少耦合。 */
    const inject = ['slots']

    function apply(ctx) {
      ctx.effect(
        () =>
          ctx.slots.inject('settings.section', () =>
            ctx.slots.register(
              {
                name: 'settings.section',
                id: SECTION_ID,
                order: 120,
                label: () => '桌宠',
              },
              PetSettingsSection,
            ),
          ),
        'dsh-live2d-mao: settings section',
      )
    }

    exports.apply = apply
    exports.inject = inject
    exports.SECTION_ID = SECTION_ID
    return module.exports
  },
})
