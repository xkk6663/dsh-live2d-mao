/**
 * client.js（浏览器半侧）单测
 *
 * 为什么值得单独测：这个文件**不是 ESM**（它是 DSH 客户端模块系统的 lazy-CJS
 * factory），任何语法/形态错误都不会在 Node 侧暴露，只会在打开 DSH 设置页时
 * 静默失败 —— 那正是用户报的"设置页没看到桌宠配置"。所以这里用 `vm` 造一个
 * 最小 `__ModuleLoader__` + 假 React/原语，验证：
 *   ① 注册的 id 必须等于 npm 包名（否则模块系统不认）；
 *   ② `apply` 真的往 `settings.section` 注册了条目，id/label 正确；
 *   ③ 分区能渲染出标题与两个开关；
 *   ④ 拨开关真的 POST 到 `/dsh-live2d-mao/settings`，body 是 `{autoStart:true}`。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const SRC = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

/** 假 React：够本组件用（createElement/useState/useCallback/useEffect）。 */
function makeReact(preset = []) {
  let index = 0
  return {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState: () => {
      const value = preset[index]
      index += 1
      return [value, () => {}]
    },
    useCallback: (fn) => fn,
    useEffect: (fn) => {
      // 不在这里跑副作用：组件的首次拉取由测试显式断言，避免未 await 的 Promise 泄漏
      void fn
    },
    useId: () => 'test-id',
  }
}

function loadClient({ reactPreset = [], fetchImpl } = {}) {
  let captured = null
  const registered = []
  const slots = {
    inject: (key, cb) => {
      assert.equal(key, 'settings.section')
      return cb()
    },
    register: (opts, component) => {
      registered.push({ opts, component })
      return () => {}
    },
  }
  const ctx = {
    effect: (fn) => fn(),
    slots,
  }
  const calls = []
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load: ({ id, factory }) => {
          captured = {
            id,
            exports: factory((spec) => {
              if (spec === 'react') return makeReact(reactPreset)
              if (spec === '@deepseek-ai/dsh-client-ui-primitives/client') {
                return { Switch: 'Switch', Button: 'Button', Tag: 'Tag' }
              }
              throw new Error(`unexpected require: ${spec}`)
            }),
          }
        },
      },
    },
    fetch: async (url, init) => {
      calls.push({ url, init })
      return (fetchImpl || (async () => ({ ok: true, status: 200, json: async () => ({ prefs: {}, pet: null }) })))(url, init)
    },
    console,
  }
  vm.runInNewContext(SRC, sandbox)
  return { captured, registered, ctx, calls }
}

/** 在元素树里按类型找节点。 */
function findAll(node, predicate, out = []) {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    node.forEach((child) => findAll(child, predicate, out))
    return out
  }
  if (predicate(node)) out.push(node)
  ;(node.children || []).forEach((child) => findAll(child, predicate, out))
  return out
}

function textOf(node) {
  if (typeof node === 'string') return node
  if (!node || typeof node !== 'object') return ''
  const own = node.children.map(textOf).join('')
  return own
}

test('client · 模块 id 必须是 npm 包名（否则模块系统不挂）', () => {
  const { captured } = loadClient()
  assert.equal(captured.id, 'dsh-live2d-mao')
})

test('client · apply 往 settings.section 注册「桌宠」，id 固定', () => {
  const { captured, registered, ctx } = loadClient()
  captured.exports.apply(ctx)
  assert.equal(registered.length, 1, '必须且只注册一个设置分区')
  const { opts, component } = registered[0]
  assert.equal(opts.name, 'settings.section')
  assert.equal(opts.id, 'dsh-live2d-mao')
  assert.equal(typeof opts.label, 'function')
  assert.equal(opts.label(), '桌宠')
  assert.equal(typeof opts.order, 'number')
  assert.equal(typeof component, 'function')
})

test('client · inject 只依赖 slots（不绑 locale/configForms，少一层耦合）', () => {
  const { captured } = loadClient()
  assert.deepEqual([...captured.exports.inject], ['slots'])
})

test('client · 分区渲染出标题与两个开关，且不含核心 DOM 选择器', () => {
  const { captured, registered, ctx } = loadClient()
  captured.exports.apply(ctx)
  const Section = registered[0].component
  const tree = Section({})
  const text = textOf(tree)
  assert.match(text, /桌宠/)
  // 两行开关的文字在 Row 的 props 上（不是 children），所以按 Switch 的 label 断言
  const switches = findAll(tree, (n) => n.type === 'Switch')
  assert.equal(switches.length, 2)
  assert.equal(switches[0].props.label, '启动 DSH 时自动拉起桌宠')
  assert.equal(switches[1].props.label, '后端没在跑时自动拉起后端')
  const rowLabels = findAll(tree, (n) => typeof n.type === 'function' && n.type.name === 'Row').map((n) => n.props.label)
  assert.deepEqual(rowLabels, ['后端', '桌宠窗口', '绑定到哪个进程', '启动 DSH 时自动拉起桌宠', '后端没在跑时自动拉起后端'])
  // 红线 R1：浏览器半侧也不许去抓核心 UI 的 id/选择器
  assert.doesNotMatch(SRC, /#speech-bubble|#activity-indicator|#pet-strip/)
})

test('client · 拨「自动拉起」开关 POST 到 /dsh-live2d-mao/settings', async () => {
  const { captured, registered, ctx, calls } = loadClient()
  captured.exports.apply(ctx)
  const Section = registered[0].component
  const tree = Section({})
  const switches = findAll(tree, (n) => n.type === 'Switch')
  await switches[0].props.onChange(true)
  const post = calls.find((c) => c.init && c.init.method === 'POST')
  assert.ok(post, '必须发 POST')
  assert.equal(post.url, '/dsh-live2d-mao/settings')
  assert.deepEqual(JSON.parse(post.init.body), { autoStart: true })
  assert.equal(post.init.headers['content-type'], 'application/json')
})
