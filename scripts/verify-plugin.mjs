#!/usr/bin/env node
/**
 * Verification suite for @lumiacgn/dsh-theme-ruruka v0.4.0.
 * Checks manifest, DSH 0.4.x safety, layout injection, panel-page reading sheet
 * toggle, dual Light(duotone)<->Dark(gothic) auto-switch, adopt() immunity,
 * bundle size budget (< 3.0 MB), single-instance asset embedding, and 0-leak dispose.
 */
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

function createMockElement(tagName) {
  const attrs = new Map()
  const styles = new Map()
  const classes = new Set()
  const children = []
  const listeners = new Map()
  const dataset = new Proxy({}, {
    get: (_, prop) => attrs.get('data-' + prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())),
    set: (_, prop, val) => {
      attrs.set('data-' + prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()), String(val))
      return true
    },
    deleteProperty: (_, prop) => {
      attrs.delete('data-' + prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()))
      return true
    },
  })
  let _canvasW = 0
  let _canvasH = 0
  let canvasResizeSets = 0
  const el = {
    tagName: tagName.toUpperCase(),
    nodeType: 1,
    id: '',
    textContent: '',
    innerHTML: '',
    hidden: false,
    firstChild: null,
    parentElement: null,
    isConnected: true,
    dataset,
    get width() { return _canvasW },
    set width(v) { _canvasW = v; canvasResizeSets += 1; el._widthSets = (el._widthSets || 0) + 1 },
    get height() { return _canvasH },
    set height(v) { _canvasH = v; el._heightSets = (el._heightSets || 0) + 1 },
    _widthSets: 0,
    _heightSets: 0,
    classList: {
      add: (...ns) => ns.forEach((n) => classes.add(n)),
      remove: (...ns) => ns.forEach((n) => classes.delete(n)),
      contains: (n) => classes.has(n),
      toggle: (n, force) => (force === undefined ? (classes.has(n) ? classes.delete(n) : classes.add(n)) : (force ? classes.add(n) : classes.delete(n))),
    },
    style: {
      setProperty: (k, v) => styles.set(k, String(v)),
      getPropertyValue: (k) => styles.get(k) || '',
      removeProperty: (k) => styles.delete(k),
      get transform() { return styles.get('transform') || '' },
      set transform(v) { styles.set('transform', String(v)) },
      get left() { return styles.get('left') || '' },
      set left(v) { styles.set('left', String(v)) },
      get top() { return styles.get('top') || '' },
      set top(v) { styles.set('top', String(v)) },
    },
    get className() { return [...classes].join(' ') },
    set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach((n) => classes.add(n)) },
    get attributes() { return [...attrs.keys()] },
    get children() { return children },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    hasAttribute: (k) => attrs.has(k),
    removeAttribute: (k) => attrs.delete(k),
    toggleAttribute: (k, force) => {
      const next = force === undefined ? !attrs.has(k) : Boolean(force)
      if (next) attrs.set(k, '')
      else attrs.delete(k)
      return next
    },
    append: (...nodes) => {
      for (const n of nodes) { if (!n) continue; n.parentElement = el; children.push(n) }
      el.firstChild = children[0] || null
    },
    prepend: (...nodes) => {
      for (const n of nodes.reverse()) { if (!n) continue; n.parentElement = el; children.unshift(n) }
      el.firstChild = children[0] || null
    },
    remove: () => {
      if (el.parentElement) {
        const idx = el.parentElement._children.indexOf(el)
        if (idx >= 0) el.parentElement._children.splice(idx, 1)
        el.parentElement = null
      }
    },
    get _children() { return children },
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    contains: () => false,
    getBoundingClientRect: () => ({ width: 1280, height: 800, left: 260, top: 32, right: 1540, bottom: 832 }),
    getContext: () => ({
      setTransform() {}, clearRect() {}, save() {}, restore() {}, translate() {},
      rotate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
      arc() {}, ellipse() {}, bezierCurveTo() {}, quadraticCurveTo() {}, fill() {}, stroke() {},
      drawImage() {},
      createRadialGradient: () => ({ addColorStop() {} }),
      lineCap: 'round', lineJoin: 'round', lineWidth: 1,
      strokeStyle: '', fillStyle: '', shadowBlur: 0, shadowColor: '', globalAlpha: 1,
    }),
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, new Set())
      listeners.get(ev).add(fn)
    },
    removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
    dispatchEvent: () => true,
    animate: () => ({ finished: Promise.resolve(), cancel() {}, pause() {}, play() {} }),
  }
  return el
}

function collectOwned(root, acc = []) {
  for (const ch of root._children) {
    if (ch.getAttribute?.('data-ruruka-owned') === 'true') acc.push(ch)
    collectOwned(ch, acc)
  }
  return acc
}

async function run() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.name, '@lumiacgn/dsh-theme-ruruka')
  assert.equal(pkg.version, '1.0.2')
  assert.deepEqual(pkg.dsh?.client?.inject, [
    '@deepseek-ai/dsh-client-ui-theme',
    '@deepseek-ai/dsh-client-ui-layout',
  ], 'dsh.client.inject must remain minimal stage-one theme + layout')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(pkg.engines?.dsh, '>=0.4.0-rc.1 <1.0.0')
  assert.equal(pkg.exports?.['./assets/*'], './assets/*', 'package.json must export ./assets/* for DSH 0.4.x static serving')
  for (const glob of ['assets/images/*.webp', 'assets/mascot/*.webp', 'assets/panels/*.webp']) {
    assert.ok(pkg.files?.includes(glob), `package.json files must include ${glob}`)
  }

  const bundleBuf = fs.readFileSync(path.join(ROOT, 'lib/client.js'))
  const bundleMB = bundleBuf.length / (1024 * 1024)
  assert.ok(bundleMB < 0.5, `Bundle too large: ${bundleMB.toFixed(2)} MB (limit 0.5 MB)`)
  const bundleCode = bundleBuf.toString('utf8')
  const codeNoComments = bundleCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  assert.ok(!codeNoComments.includes('@deepseek-ai/dsh-client-runtime'))
  assert.ok(!bundleCode.includes('data:image/webp;base64,'), 'Must NOT inline WebP binaries as Base64 in lib/client.js')
  assert.ok(!/\bsetTheme\s*\(/.test(codeNoComments))
  assert.ok(!/ui-theme\.preference\s*=/.test(codeNoComments))
  console.log(`[PASS] Manifest, DSH 0.4.x contract & bundle budget (${(bundleBuf.length / 1024).toFixed(1)} KB / ${bundleMB.toFixed(2)} MB < 0.50 MB)`)

  const hostMod = await import('file://' + path.join(ROOT, 'lib/index.js').replace(/\\/g, '/'))
  assert.equal(typeof hostMod.apply, 'function')
  hostMod.apply({})
  console.log('[PASS] Host entry (lib/index.js) clean ESM & DOM-free')

  const htmlEl = createMockElement('html')
  htmlEl.setAttribute('data-windows-titlebar', '')
  const headEl = createMockElement('head')
  const bodyEl = createMockElement('body')
  const activeTimers = new Set()
  const activeRafs = new Set()
  let tid = 1
  let rid = 1
  const fakeStorage = new Map()
  let loadedModule = null
  const themeLayers = new Map()
  const themeListeners = new Set()
  const panelListeners = new Set()
  const wsListeners = new Set()
  const sesListeners = new Set()
  const statusListeners = new Set()
  let emissions = 0
  let scheme = 'light'
  let activePanelId = null

  // Mock sidebar + collapsed workspace row + store-backed session row + conversation header
  const mockSidebar = createMockElement('aside')
  mockSidebar.className = 'sidebarCol_demo'
  const mockWsRow = createMockElement('div')
  mockWsRow.setAttribute('role', 'treeitem')
  mockWsRow.setAttribute('aria-expanded', 'false')
  mockWsRow.setAttribute('data-row-key', 'workspace:ws-1')
  const mockSessionRow = createMockElement('div')
  mockSessionRow.setAttribute('role', 'treeitem')
  mockSessionRow.setAttribute('aria-selected', 'true')
  mockSessionRow.setAttribute('data-row-key', 'session:s-1')
  mockSidebar.querySelectorAll = (sel) => (sel.includes('treeitem') ? [mockWsRow, mockSessionRow] : [])

  const mockHeader = createMockElement('header')
  const mockTabs = createMockElement('div')
  mockTabs.setAttribute('data-conversation-tabs', '')
  mockTabs.closest = (sel) => (sel === 'header' ? mockHeader : null)
  mockHeader.querySelector = (sel) => (sel === '[data-conversation-tabs]' ? mockTabs : null)
  mockHeader.append(mockTabs)
  let getComputedStyleCalls = 0

  let mockWsSnap = {
    items: [{ workspaceId: 'ws-1', sessionIds: ['s-1', 's-2', 's-arch'] }],
    archivedSessionIds: ['s-arch'],
  }
  let mockSesSnap = {
    ids: ['s-1', 's-2', 's-child', 's-arch'],
    byId: {
      's-1': { id: 's-1', running: false, retainedBy: {} },
      's-2': { id: 's-2', running: false, retainedBy: {} },
      's-child': { id: 's-child', running: false, retainedBy: {} },
      's-arch': { id: 's-arch', running: true, retainedBy: {} },
    },
    projectionsBySession: {
      's-1': { values: { subagentCatalog: [{ id: 's-child' }] } },
    },
  }
  let mockStatusMap = new Map()
  const pendingTimeouts = new Map()

  function flushTimeouts() {
    for (const [id, fn] of [...pendingTimeouts.entries()]) {
      pendingTimeouts.delete(id)
      activeTimers.delete(id)
      fn()
    }
  }

  function applyMerged() {
    for (const layer of themeLayers.values()) {
      for (const [k, pair] of Object.entries(layer)) {
        assert.equal(typeof pair.light, 'string')
        assert.equal(typeof pair.dark, 'string')
        bodyEl.style.setProperty(k, pair[scheme])
      }
    }
  }
  function emitChange() {
    emissions += 1
    assert.ok(emissions < 25, 'Recursion detected')
    applyMerged()
    const snap = { active: { id: scheme, colorScheme: scheme } }
    for (const fn of [...themeListeners]) fn(snap)
  }

  const resolvedAssets = []
  const mockRequire = {
    asset: (ref) => {
      resolvedAssets.push(ref)
      return '/' + ref
    },
  }
  const docListeners = new Map()
  const sandbox = {
    Symbol, Object, Array, Map, Set, Math, Number, String, Boolean, JSON, Date, RegExp, Promise, Error, URL,
    encodeURIComponent,
    performance: { now: () => 16 },
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    document: {
      documentElement: htmlEl, head: headEl, body: bodyEl, hidden: false, activeElement: null,
      createElement: createMockElement,
      querySelector: (sel) => (sel.includes('data-windows-titlebar') ? htmlEl : (sel.includes('sidebarCol') ? mockSidebar : null)),
      querySelectorAll: (sel) => (sel === '[data-conversation-tabs]' ? [mockTabs] : []),
      addEventListener: (ev, fn) => {
        if (!docListeners.has(ev)) docListeners.set(ev, new Set())
        docListeners.get(ev).add(fn)
      },
      removeEventListener: (ev, fn) => docListeners.get(ev)?.delete(fn),
      dispatchEvent: (ev) => {
        const type = typeof ev === 'string' ? ev : ev?.type
        for (const fn of [...(docListeners.get(type) || [])]) fn(ev)
        return true
      },
    },
    localStorage: {
      getItem: (k) => (fakeStorage.has(k) ? fakeStorage.get(k) : null),
      setItem: (k, v) => fakeStorage.set(k, String(v)),
      removeItem: (k) => fakeStorage.delete(k),
    },
    __ModuleLoader__: { load: ({ id, factory }) => { loadedModule = { id, exports: factory(mockRequire) } } },
  }
  sandbox.window = {
    innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1,
    localStorage: sandbox.localStorage,
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => { getComputedStyleCalls += 1; return { animationName: 'none', backgroundColor: '' } },
    setTimeout: (fn) => {
      const id = tid++
      activeTimers.add(id)
      if (typeof fn === 'function') pendingTimeouts.set(id, fn)
      return id
    },
    clearTimeout: (id) => { activeTimers.delete(id); pendingTimeouts.delete(id) },
    requestAnimationFrame: () => { const id = rid++; activeRafs.add(id); return id },
    cancelAnimationFrame: (id) => activeRafs.delete(id),
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    __ModuleLoader__: sandbox.__ModuleLoader__,
  }
  sandbox.globalThis = sandbox

  vm.runInNewContext(bundleCode, sandbox, { filename: 'lib/client.js' })
  assert.equal(loadedModule.id, '@lumiacgn/dsh-theme-ruruka')
  assert.deepEqual(Array.from(loadedModule.exports.inject), ['theme', 'layout'])

  let disposeEffect = null
  const mockServices = {
    theme: {
      getTheme: () => ({ active: { id: scheme, colorScheme: scheme } }),
      overrideTokens: (src, tokens) => {
        themeLayers.set(src, tokens)
        applyMerged()
        emitChange()
        return () => { themeLayers.delete(src); emitChange() }
      },
    },
    layout: {
      panelInfo: {
        getSnapshot: () => ({ activePanelId }),
        subscribe: (fn) => { panelListeners.add(fn); return () => panelListeners.delete(fn) },
      },
    },
    workspaces: {
      list: {
        getSnapshot: () => mockWsSnap,
        subscribe: (fn) => { wsListeners.add(fn); return () => wsListeners.delete(fn) },
      },
    },
    sessions: {
      list: {
        getSnapshot: () => mockSesSnap,
        subscribe: (fn) => { sesListeners.add(fn); return () => sesListeners.delete(fn) },
      },
    },
    uiSession: {
      sessionStatus: {
        getSnapshot: () => mockStatusMap,
        subscribe: (fn) => { statusListeners.add(fn); return () => statusListeners.delete(fn) },
      },
    },
  }
  const makeStrictCtx = (allowed, effectRunner) => {
    const allowedSet = new Set(allowed)
    const base = {
      on: (ev, fn) => {
        if (ev === 'theme/change') { themeListeners.add(fn); return () => themeListeners.delete(fn) }
        return () => {}
      },
      effect: effectRunner,
      get: (name) => (name === 'uiSession:sessionStatus' ? mockServices.uiSession.sessionStatus : mockServices[name]),
      inject: (deps, callback) => {
        const childDisposers = []
        const childCtx = makeStrictCtx(deps, (fn) => {
          const d = fn()
          if (typeof d === 'function') childDisposers.push(d)
          return d
        })
        const ret = callback(childCtx)
        if (typeof ret === 'function') childDisposers.push(ret)
        return {
          dispose: () => {
            while (childDisposers.length > 0) {
              const d = childDisposers.pop()
              if (typeof d === 'function') d()
            }
          },
        }
      },
    }
    return new Proxy(base, {
      get(target, prop) {
        if (typeof prop === 'symbol' || prop === 'then') return Reflect.get(target, prop)
        if (Object.prototype.hasOwnProperty.call(target, prop)) return Reflect.get(target, prop)
        if (!allowedSet.has(prop)) {
          throw new Error(`cannot get property "${String(prop)}" without inject`)
        }
        return mockServices[prop]
      },
    })
  }
  const mockCtx = makeStrictCtx(['theme', 'layout'], (fn) => { disposeEffect = fn() })

  loadedModule.exports.apply(mockCtx)
  assert.equal(htmlEl.dataset.rurukaEdition, 'duotone', 'Default dual light mode must activate 4K pastel duotone')
  assert.equal(bodyEl.style.getPropertyValue('--dsw-alias-brand-primary'), '#7432CC')
  assert.equal(bodyEl.style.getPropertyValue('--dsw-alias-bg-base'), 'transparent')
  assert.equal(bodyEl.hasAttribute('data-ruruka-panel-page'), false)
  console.log(`[PASS] Activated default duotone edition (${collectOwned(bodyEl).length} owned nodes)`)

  // Server-side package asset resolution matching DSH dsh-client-modules verbatim
  const pkgRequire = createRequire(path.join(ROOT, 'package.json'))
  assert.equal(resolvedAssets.length, 54, `Expected 54 require.asset() entries, got ${resolvedAssets.length}`)
  const uniqueRefs = new Set(resolvedAssets)
  assert.equal(uniqueRefs.size, 54, 'All 54 asset references must be unique')
  for (const ref of resolvedAssets) {
    assert.ok(ref.startsWith('plugins/@lumiacgn/dsh-theme-ruruka/assets/'), `Unexpected asset ref prefix: ${ref}`)
    const u = new URL('/' + ref, 'http://x')
    assert.ok(u.searchParams.get('v')?.length === 8, `Asset ref must include 8-char content hash ?v=: ${ref}`)
    const assetSubPath = u.pathname.replace(/^\/plugins\/@lumiacgn\/dsh-theme-ruruka\/assets\//, '')
    const resolvedFile = pkgRequire.resolve(`@lumiacgn/dsh-theme-ruruka/assets/${decodeURIComponent(assetSubPath)}`)
    assert.ok(fs.existsSync(resolvedFile), `Resolved asset file missing on disk: ${resolvedFile}`)
  }
  console.log(`[PASS] All 54 require.asset() entries resolved via package.json ./assets/* export`)

  // Collapsed workspace live status resonance ("封印魔导书共鸣" Option A)
  const particleCanvas = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-particles-canvas'))
  assert.ok(particleCanvas, 'Particles canvas must be mounted')
  const widthSetsBefore = particleCanvas._widthSets
  assert.equal(mockHeader.hasAttribute('data-ruruka-conv-header'), true, 'Conversation header must be tagged with data-ruruka-conv-header')
  flushTimeouts()
  const notifyWsStatus = () => {
    statusListeners.forEach((fn) => fn())
    flushTimeouts()
  }
  // 0. Archived running session must be ignored
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), null, 'Archived running session must not trigger collapsed indicator')
  // 1. Subagent running -> casting
  mockSesSnap.byId['s-child'].running = true
  sesListeners.forEach((fn) => fn())
  flushTimeouts()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'casting', 'Running subagent must set data-ruruka-group-state=casting')
  assert.equal(mockSessionRow.getAttribute('data-ruruka-row-state'), 'casting', 'Store-first session row must reflect running subagent')
  // Direct running session -> casting
  mockSesSnap.byId['s-child'].running = false
  mockStatusMap = new Map([['s-1', { running: true }]])
  notifyWsStatus()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'casting', 'Running session must set data-ruruka-group-state=casting')
  assert.equal(mockSessionRow.getAttribute('data-ruruka-row-state'), 'casting', 'Store-first session row must reflect casting')
  // 2. Pending question upgrades priority to awaiting
  mockStatusMap = new Map([
    ['s-1', { running: true }],
    ['s-2', { pendingInteraction: { kind: 'question' } }],
  ])
  notifyWsStatus()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'awaiting', 'Pending interaction must override casting')
  // 3. Completed unread -> done; failed unread -> error
  mockStatusMap = new Map([['s-1', { completionUnread: true, completionFailed: false }]])
  notifyWsStatus()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'done', 'Unread completion must set done')
  assert.equal(mockSessionRow.getAttribute('data-ruruka-row-state'), 'done', 'Store-first session row must reflect done')
  mockStatusMap = new Map([
    ['s-1', { completionUnread: true, completionFailed: false }],
    ['s-2', { completionUnread: true, completionFailed: true }],
  ])
  notifyWsStatus()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'error', 'Failed unread completion must override done')
  // 4. Expanding clears collapsed-workspace state immediately
  mockWsRow.setAttribute('aria-expanded', 'true')
  wsListeners.forEach((fn) => fn())
  flushTimeouts()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), null, 'Expanded workspace must clear data-ruruka-group-state')
  // Restore collapsed for teardown check
  mockWsRow.setAttribute('aria-expanded', 'false')
  wsListeners.forEach((fn) => fn())
  flushTimeouts()
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), 'error')
  assert.equal(getComputedStyleCalls, 0, 'Store-first session rows must NEVER trigger window.getComputedStyle')
  assert.equal(particleCanvas._widthSets, widthSetsBefore, 'Canvas width must NOT be reassigned when size is unchanged')
  assert.equal(wsListeners.size, 1)
  assert.equal(sesListeners.size, 1)
  assert.equal(statusListeners.size, 1)
  console.log('[PASS] Collapsed workspace resonance, store-first rows (0 getComputedStyle), and 0 redundant canvas resizes verified')

  // Official panel-page state toggling (Plugins / Automations reading sheet fix)
  activePanelId = 'plugins'
  panelListeners.forEach((fn) => fn())
  assert.equal(bodyEl.hasAttribute('data-ruruka-panel-page'), true, 'Plugins page must set data-ruruka-panel-page')
  activePanelId = null
  panelListeners.forEach((fn) => fn())
  assert.equal(bodyEl.hasAttribute('data-ruruka-panel-page'), false, 'Leaving panel page must clear data-ruruka-panel-page')
  console.log('[PASS] Official ctx.layout.panelInfo panel-page toggle verified')

  // Verify default launcherMode is 'capsule' (classic launcher visible, mascot hidden)
  const defaultLauncher = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-launcher'))
  const defaultMascot = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-mascot'))
  assert.ok(defaultLauncher && defaultLauncher.hidden === false, 'Default launcherMode=capsule must show classic launcher')
  assert.ok(defaultMascot && defaultMascot.hidden === true, 'Default launcherMode=capsule must keep mascot hidden')
  console.log('[PASS] Default launcherMode=capsule verified (classic launcher visible, mascot hidden)')

  // Dual auto-switch Light (duotone) -> Dark (gothic)
  scheme = 'dark'
  bodyEl.setAttribute('data-ds-dark-theme', '')
  emitChange()
  assert.equal(htmlEl.dataset.rurukaEdition, 'gothic', 'Dual dark mode must activate gothic')
  assert.equal(bodyEl.style.getPropertyValue('--dsw-alias-brand-primary'), '#C92464')
  console.log(`[PASS] Dual Light(duotone)↔Dark(gothic) auto-switch & adopt() immunity (emissions=${emissions})`)

  // Verify Chibi Mascot mode live state sync & focusMode fallback under Cordis strict Proxy
  disposeEffect()
  scheme = 'light'
  bodyEl.removeAttribute('data-ds-dark-theme')
  mockStatusMap = new Map()
  fakeStorage.set('dsh-theme-ruruka:prefs:v4', JSON.stringify({
    schemaVersion: 4,
    data: { preset: 'dual', launcherMode: 'mascot', mascotTransformMode: 'auto', mascotForm: 'platinum' },
  }))
  loadedModule.exports.apply(mockCtx)
  const activeLauncher = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-launcher'))
  const activeMascot = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-mascot'))
  assert.ok(activeLauncher && activeLauncher.hidden === true, 'Mascot mode must hide classic launcher')
  assert.ok(activeMascot && activeMascot.hidden === false, 'Mascot mode must display mascot')
  assert.equal(activeMascot.dataset.form, 'platinum')
  assert.equal(activeMascot.dataset.pose, 'idle')
  flushTimeouts()
  assert.equal(activeMascot.dataset.pose, 'sleepy', 'Flushed 75s idle timer must transition mascot to sleepy')
  assert.match(activeMascot.style.getPropertyValue('transform'), /^translate3d\(\d+px, \d+px, 0\)$/, 'Mascot must position via GPU translate3d()')
  const mascotSizePx = parseInt(activeMascot.style.getPropertyValue('--rk-mascot-size'), 10)
  assert.ok(Number.isFinite(mascotSizePx) && mascotSizePx >= 128, `Mascot --rk-mascot-size must be >= 128px, got ${activeMascot.style.getPropertyValue('--rk-mascot-size')}`)
  assert.equal(activeMascot.style.getPropertyValue('left'), '', 'Mascot must not write style.left')
  assert.equal(activeMascot.style.getPropertyValue('top'), '', 'Mascot must not write style.top')

  // Verify visibilitychange pauses & resumes mascot animations cleanly
  sandbox.document.hidden = true
  sandbox.document.dispatchEvent('visibilitychange')
  assert.equal(activeMascot.classList.contains('is-paused'), true, 'Hidden document must pause mascot via .is-paused')
  sandbox.document.hidden = false
  sandbox.document.dispatchEvent('visibilitychange')
  assert.equal(activeMascot.classList.contains('is-paused'), false, 'Visible document must clear .is-paused')

  mockStatusMap = new Map([['s-1', { running: true }]])
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'casting')
  assert.equal(activeMascot.dataset.pose, 'casting')
  assert.equal(activeMascot.dataset.form, 'shadow', 'Combat auto-transform must switch to shadow during casting')

  mockStatusMap = new Map([['s-1', { pendingInteraction: { kind: 'question' } }]])
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'awaiting')
  assert.equal(activeMascot.dataset.form, 'shadow', 'Combat auto-transform must stay shadow during awaiting')

  mockStatusMap = new Map([['s-1', { completionUnread: true, completionFailed: false }]])
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'done')
  assert.equal(activeMascot.dataset.pose, 'happy')
  assert.equal(activeMascot.classList.contains('is-celebrating'), true, 'Mascot must glow celebrating immediately on awaiting->done')
  assert.equal(activeMascot.dataset.form, 'shadow', 'Mascot stays shadow during 4s calm debounce window')
  flushTimeouts()
  assert.equal(activeMascot.dataset.form, 'platinum', 'Flushed calm debounce timer must revert mascot back to platinum')
  assert.equal(activeMascot.classList.contains('is-celebrating'), false, 'Celebration glow must clear after timer completes')
  assert.notEqual(activeMascot.dataset.pose, 'happy', 'Mascot must not stay frozen in happy pose when done persists')

  // Hidden subagent completionUnread must NOT leak into global done state
  mockStatusMap = new Map([['s-child', { completionUnread: true, completionFailed: false }]])
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'idle', 'Hidden subagent completionUnread must not pin mascot status to done')
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), null, 'Hidden subagent completionUnread must not pin collapsed workspace to done')

  // Active-chat completion (casting -> idle) must still celebrate briefly and clear cleanly
  mockStatusMap = new Map([['s-1', { running: true }]])
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'casting')
  mockStatusMap = new Map()
  notifyWsStatus()
  assert.equal(activeMascot.dataset.status, 'idle')
  assert.equal(activeMascot.dataset.pose, 'happy', 'Active-chat casting->idle must trigger brief happy celebration')
  assert.equal(activeMascot.classList.contains('is-celebrating'), true, 'Active-chat casting->idle must toggle .is-celebrating')
  flushTimeouts()
  assert.equal(activeMascot.classList.contains('is-celebrating'), false, 'Active-chat celebration glow must clear after timer completes')
  assert.notEqual(activeMascot.dataset.pose, 'happy', 'Active-chat celebration pose must relax after timer completes')

  // Locked shadow mode must display shadow immediately even when idle
  disposeEffect()
  mockStatusMap = new Map()
  fakeStorage.set('dsh-theme-ruruka:prefs:v4', JSON.stringify({
    schemaVersion: 4,
    data: { preset: 'dual', launcherMode: 'mascot', mascotTransformMode: 'shadow' },
  }))
  loadedModule.exports.apply(mockCtx)
  flushTimeouts()
  const shadowLockedMascot = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-mascot'))
  assert.equal(shadowLockedMascot?.dataset.form, 'shadow', 'Shadow lock mode must stay in shadow form when idle')

  // Focus mode must safely hide mascot and restore classic launcher
  disposeEffect()
  fakeStorage.set('dsh-theme-ruruka:prefs:v4', JSON.stringify({
    schemaVersion: 4,
    data: { preset: 'dual', launcherMode: 'mascot', focusMode: true },
  }))
  loadedModule.exports.apply(mockCtx)
  flushTimeouts()
  const focusLauncher = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-launcher'))
  const focusMascot = collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-mascot'))
  assert.ok(focusLauncher && focusLauncher.hidden === false, 'Focus mode must restore classic launcher')
  assert.ok(focusMascot && focusMascot.hidden === true, 'Focus mode must hide mascot')
  console.log('[PASS] Dual-form chibi mascot verified (platinum↔shadow combat auto-transform, revert, shadow lock, focusMode fallback)')

  // Verify 1-click "native" official DSH restore mode completely unmounts skin layers & mascot
  fakeStorage.set('dsh-theme-ruruka:prefs:v4', JSON.stringify({ schemaVersion: 4, data: { preset: 'native', launcherMode: 'mascot' } }))
  disposeEffect()
  assert.equal(themeLayers.size, 0)
  assert.equal(headEl._children.some((n) => n.id === 'dsh-theme-ruruka-style'), false)

  loadedModule.exports.apply(mockCtx)
  assert.equal(collectOwned(bodyEl).some((n) => n.classList.contains('ruruka-mascot')), false, 'Native mode must not mount mascot')
  assert.equal(collectOwned(bodyEl).find((n) => n.classList.contains('ruruka-launcher'))?.hidden, false, 'Native mode must show classic launcher')
  assert.equal(themeLayers.size, 0, 'Native mode must apply 0 token overrides')
  assert.equal(headEl._children.some((n) => n.id === 'dsh-theme-ruruka-style'), false, 'Native mode must not mount skin stylesheet')
  assert.equal(headEl._children.some((n) => n.id === 'dsh-theme-ruruka-ui-style'), true, 'Switcher UI stylesheet must remain available in native mode')
  assert.equal(bodyEl.hasAttribute('data-dsh-ruruka'), false, 'Native mode must not tag body')
  assert.equal(panelListeners.size, 0, 'Native mode must not listen to panelInfo')
  assert.equal(wsListeners.size, 0, 'Native mode must unsubscribe workspaces.list')
  assert.equal(sesListeners.size, 0, 'Native mode must unsubscribe sessions.list')
  assert.equal(statusListeners.size, 0, 'Native mode must unsubscribe uiSession.sessionStatus')
  assert.equal(mockWsRow.getAttribute('data-ruruka-group-state'), null, 'Native mode must remove data-ruruka-group-state')
  assert.equal(mockHeader.hasAttribute('data-ruruka-conv-header'), false, 'Native mode must remove data-ruruka-conv-header')
  console.log('[PASS] Native official DSH restore mode verified (0 overrides, 0 skin CSS, 0 ornaments)')

  // Final spotless dispose from native mode
  disposeEffect()
  assert.equal(themeLayers.size, 0)
  assert.equal(panelListeners.size, 0)
  assert.equal(wsListeners.size, 0)
  assert.equal(sesListeners.size, 0)
  assert.equal(statusListeners.size, 0)
  assert.equal(collectOwned(headEl).length, 0)
  assert.equal(collectOwned(bodyEl).length, 0)
  assert.equal(htmlEl.attributes.filter((a) => a.startsWith('data-ruruka-')).length, 0)
  assert.equal(htmlEl._children.length, 0, 'Must NEVER append any child nodes directly onto <html>')
  assert.equal(bodyEl.hasAttribute('data-dsh-ruruka'), false)
  assert.equal(bodyEl.hasAttribute('data-ruruka-panel-page'), false)
  assert.equal(activeTimers.size, 0)
  assert.equal(activeRafs.size, 0)
  console.log('[PASS] Spotless teardown verified (0 layers, 0 panel listeners, 0 DOM nodes, 0 attrs, 0 timers, 0 rAFs)')

  for (const key of ['duotone_butterfly', 'duotone_daily', 'duotone_pink', 'duotone_swing', 'duotone_sunset', 'duotone_nap', 'duotone_bun', 'duotone_glance', 'duotone_pop', 'bubbleChibi', 'centerStandee', 'mascotPlatinumIdle', 'mascotPlatinumShy', 'mascotPlatinumSleepy', 'mascotShadowIdle', 'mascotShadowShy', 'mascotShadowSleepy']) {
    assert.ok(bundleCode.includes(`"${key}"`), `Bundle must include asset key ${key}`)
  }
  assert.ok(!bundleCode.includes('[data-conversation-content] [class*="_markdown"]'), 'Must NOT match generic _markdown file icon nodes')
  assert.ok(!bundleCode.includes('bottom-trim'), 'Redundant bottom-trim must be removed')
  assert.ok(!bundleCode.includes('ruruka-titlebar-badge'), 'Must NOT inject ruruka-titlebar-badge onto html[data-windows-titlebar]')
  assert.ok(!bundleCode.includes('SVG_BOTTOM_WAND_CREST'), 'Unused SVG_BOTTOM_WAND_CREST must be removed')
  assert.ok(!bundleCode.includes('html:has(body[data-dsh-ruruka])'), 'Root :has() must be replaced with html[data-ruruka-edition]')
  assert.ok(!bundleCode.includes('header:has([data-conversation-tabs])'), 'header:has() must be replaced with [data-ruruka-conv-header]')
  assert.ok(!bundleCode.includes('transition:all '), 'transition: all must be expanded')
  assert.ok(!bundleCode.includes('--rk-panel-sheet'), 'Unused --rk-panel-sheet must be removed')
  assert.ok(!bundleCode.includes('fpsTier'), 'Unused fpsTier must be removed')
  assert.ok(!bundleCode.includes('CARD_SELECTOR'), 'Unused CARD_SELECTOR must be removed')
  assert.ok(bundleCode.includes('calc(100% - 88px)'), 'CSS minifier must preserve spaces inside calc()')
  assert.ok(bundleCode.includes('calc(var(--dsh-sidebar-paint-inset,3px) + 1px)'), 'CSS minifier must preserve + spaces inside calc()')
  assert.ok(bundleCode.includes(`PLUGIN_VERSION = "${pkg.version}"`), 'PLUGIN_VERSION must match package.json')
  assert.ok(bundleCode.includes('mascotHasShadow: true'), 'Bundle must automatically enable mascotHasShadow: true when all 4 shadow WebPs exist')
  assert.ok(!bundleCode.includes('ruruka-stage-constellation'), 'Static ruruka-stage-constellation must be removed')
  assert.ok(!bundleCode.includes('SVG_CENTER_CONSTELLATION'), 'Static SVG_CENTER_CONSTELLATION must be removed')
  assert.ok(!/(^|[,\s}])\[class\$=["']_root["']\]/.test(bundleCode), 'Must NOT introduce a global [class$="_root"] selector')
  assert.ok(!bundleCode.includes('[class*=\\"entry\\"]'), 'Must NOT use broad [class*="entry"] substring selector')
  assert.ok(!bundleCode.includes('[class*=\\"tabHost\\"]'), 'Must NOT use broad [class*="tabHost"] substring selector')
  for (const token of ['"bubbleChibi"', '"centerStandee"', 'ruruka-mascot', 'mascotTransformMode', 'ruruka-mascot-ring', 'ruruka-mascot-burst', 'ruruka-mascot-zzz', 'is-paused', 'mascotHasShadow', 'ruruka-center-figure', 'ruruka-stage-aura', 'ruruka-magic-aurora', 'triggerMagicCast', 'triggerAurora', 'is-center-inner', 'data-ruruka-hide-ambient', '--rk-bubble-chibi', '--rk-bubble-watermark', '--rk-bubble-tail', 'data-ruruka-subtab', '--rk-subtab-bg', '--rk-subtab-surface', 'data-dsh-market-plugins-tab', 'ruruka-slot-spin', '--rk-icon-magic-circle', '--rk-icon-spell-done', '--rk-icon-spell-wait', '--rk-icon-grimoire-closed', '--rk-icon-grimoire-open', '--rk-icon-grimoire-burst', 'data-ruruka-book-flip', 'ruruka-grimoire-open', 'data-ruruka-group-state', 'data-ruruka-conv-header', 'ruruka-grimoire-casting', 'ruruka-grimoire-awaiting', 'ruruka-grimoire-done', 'sidebar-backdrop', 'ruruka-sb-watermark', 'ruruka-sb-bow', '--rk-sheet-watermark', 'ruruka-boot-lace', 'ruruka-boot-bg-speedlines', 'data-sidebar-right-open', 'filterTabActive', '_recommendation', '_entry', '_tabHost', '[data-plugin-rows]', '[data-plugin-bar]']) {
    assert.ok(bundleCode.includes(token), `Bundle must include ${token}`)
  }
  for (const tf of ['tokens-duotone.json', 'tokens-manuscript.json', 'tokens-gothic.json']) {
    const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'theme', tf), 'utf8'))
    assert.ok(!String(tokens['--dsw-specific-guide-hero']).includes('255, 255, 255'), `${tf} --dsw-specific-guide-hero must not be invisible white`)
  }
  assert.ok(/\.ruruka-mascot-stage\{[^}]*z-index:2\b/.test(bundleCode), '.ruruka-mascot-stage must set z-index: 2 so under-foot aura stays behind mascot feet')
  assert.ok(!bundleCode.includes('[data-status="done"] .ruruka-mascot-sprite'), 'Must not apply permanent done green halo on mascot sprite')
  assert.ok(bundleCode.includes('.ruruka-mascot.is-celebrating .ruruka-mascot-sprite'), 'Must scope celebration halo to temporary .is-celebrating class')
  assert.ok(bundleCode.includes('header-ornament'), 'Bundle must include header-ornament chrome')
  assert.ok(bundleCode.includes('ruruka-header-lace'), 'Bundle must include ruruka-header-lace styles')
  console.log('[PASS] Native asset refs, CSS minification guards, dead-code removal, header ornament, subtab & magical status glyphs verified')
  console.log('\nALL v1.0.2 VERIFICATION CHECKS PASSED!')
}

run().catch((err) => { console.error('\nVerification FAILED:', err); process.exit(1) })
