/**
 * Ornate manga bookplate launcher + compact switcher drawer for v0.4.
 * Supports:
 *   1. 4 Colorway Presets (dual / manuscript / gothic / duotone)
 *   2. 6 Manga Scene Layouts (mix / nap / starlight / daily / pink / icecream)
 *   3. 3 Composer Modes (persistent / capsule / scroll)
 *   4. 6 Clean Visual Toggles (panels / sidebar ornament / particles / boot+replay / sfx / focus)
 */

import { SVG_DIAMOND_STAR } from './svg-assets.js'

export function createSettingsPanel({ assets, presets, prefs, bootIntro, sfx, version, getLastActivePreset }) {
  let disposed = false
  let isOpen = false

  const launcher = document.createElement('button')
  launcher.type = 'button'
  launcher.className = 'ruruka-launcher'
  launcher.dataset.rurukaOwned = 'true'
  launcher.title = '森亚露露卡 · 主题切换与还原官方 (Ctrl+Alt+R)'
  launcher.setAttribute('aria-label', '打开露露卡主题预设切换器')
  launcher.innerHTML = `<img src="${assets.avatar}" alt=""/><span data-rk-launcher-label>露露卡</span><i class="ruruka-launcher-gem">${SVG_DIAMOND_STAR}</i>`

  const drawer = document.createElement('aside')
  drawer.className = 'ruruka-settings-drawer'
  drawer.dataset.rurukaOwned = 'true'
  drawer.hidden = true
  drawer.setAttribute('role', 'dialog')
  drawer.setAttribute('aria-label', '森亚露露卡主题设置')

  if (document.body) {
    document.body.append(launcher, drawer)
  }

  function editionLabel(id) {
    if (id === 'native') return 'DSH 官方默认'
    if (id === 'gothic') return '暗夜星晶哥特漫'
    if (id === 'manuscript') return '彩漫绘本全彩刊'
    return '紫晶樱粉双色漫'
  }

  function buildSegmented(title, attr, items, onPick) {
    const wrap = document.createElement('div')
    wrap.className = 'ruruka-seg-group'
    const lbl = document.createElement('div')
    lbl.className = 'ruruka-section-label'
    lbl.textContent = title
    const row = document.createElement('div')
    row.className = 'ruruka-seg-row'
    for (const it of items) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'ruruka-seg-btn'
      btn.setAttribute(attr, it.id)
      btn.textContent = it.label
      btn.addEventListener('click', () => {
        onPick(it.id)
        sfx?.play('ui-click')
      })
      row.append(btn)
    }
    wrap.append(lbl, row)
    return wrap
  }

  function build() {
    drawer.innerHTML = ''
    const head = document.createElement('div')
    head.className = 'ruruka-drawer-head'
    head.innerHTML = `
      <img class="ruruka-drawer-avatar" src="${assets.avatar}" alt=""/>
      <div class="ruruka-drawer-titles">
        <strong>MORIA RURUKA</strong>
        <span data-rk-status></span>
      </div>
    `
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'ruruka-icon-btn'
    closeBtn.textContent = '✕'
    closeBtn.title = '关闭 (Esc)'
    closeBtn.addEventListener('click', () => toggleOpen(false))
    head.append(closeBtn)

    const body = document.createElement('div')
    body.className = 'ruruka-drawer-body'

    const sec = document.createElement('div')
    sec.className = 'ruruka-section-label'
    sec.textContent = '精选漫画刊号预设'
    body.append(sec)

    const grid = document.createElement('div')
    grid.className = 'ruruka-preset-grid'
    for (const item of presets.presets) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'ruruka-preset-card'
      btn.dataset.rkPreset = item.id
      const swHtml = item.swatches.map((c) => `<span style="background:${c}"></span>`).join('')
      btn.innerHTML = `
        <span class="ruruka-swatch">${swHtml}</span>
        <span class="ruruka-preset-meta">
          <b>${item.label}</b>
          <small>${item.sub}</small>
        </span>
        <span class="ruruka-preset-check">✓</span>
      `
      btn.addEventListener('click', () => {
        prefs.update({ preset: item.id })
        sfx?.play('theme-toggle')
      })
      grid.append(btn)
    }
    body.append(grid)

    if (Array.isArray(presets.scenes)) {
      body.append(buildSegmented('主分镜场景（十三图 · 零重复）', 'data-rk-scene', presets.scenes, (id) => {
        prefs.update({ scene: id })
      }))
    }

    if (Array.isArray(presets.composerModes)) {
      body.append(buildSegmented('输入框显示方式', 'data-rk-cmode', presets.composerModes, (id) => {
        prefs.update({ composerMode: id })
      }))
    }

    if (Array.isArray(presets.launcherModes)) {
      body.append(buildSegmented('入口形态', 'data-rk-lmode', presets.launcherModes, (id) => {
        prefs.update({ launcherMode: id })
      }))
    }

    if (Array.isArray(presets.mascotTransformModes)) {
      const tGroup = buildSegmented('看板娘变身触发', 'data-rk-tmode', presets.mascotTransformModes, (id) => {
        if (id === 'shadow' && !assets?.mascotHasShadow) return
        prefs.update({ mascotTransformMode: id })
      })
      tGroup.setAttribute('data-rk-mascot-opts', '1')
      if (!assets?.mascotHasShadow) {
        const sBtn = tGroup.querySelector?.('[data-rk-tmode="shadow"]')
        if (sBtn) {
          sBtn.disabled = true
          sBtn.title = '暗影形态素材待 Phase B 补充'
          sBtn.style.opacity = '0.45'
        }
      }
      body.append(tGroup)
    }

    const toggles = document.createElement('div')
    toggles.className = 'ruruka-toggle-list'
    const items = [
      { key: 'panelsEnabled', label: '漫画分镜立绘' },
      { key: 'sidebarOrnament', label: '侧栏花纹与贴纸' },
      { key: 'particlesEnabled', label: '樱羽魔力飘浮特效' },
      { key: 'bootEnabled', label: '启动漫画开机动画', replay: true },
      { key: 'sfxEnabled', label: '魔法交互音效' },
      { key: 'focusMode', label: '专注阅读 (Ctrl+Alt+F)' },
    ]
    for (const it of items) {
      const row = document.createElement('div')
      row.className = 'ruruka-row'
      const lbl = document.createElement('label')
      lbl.textContent = it.label
      const acts = document.createElement('div')
      acts.className = 'ruruka-row-actions'
      if (it.replay) {
        const rp = document.createElement('button')
        rp.type = 'button'
        rp.className = 'ruruka-mini-btn'
        rp.textContent = '重播'
        rp.addEventListener('click', () => {
          toggleOpen(false)
          bootIntro.play({ force: true })
        })
        acts.append(rp)
      }
      const sw = document.createElement('button')
      sw.type = 'button'
      sw.className = 'ruruka-switch'
      sw.dataset.rkKey = it.key
      sw.setAttribute('role', 'switch')
      sw.addEventListener('click', () => {
        prefs.update({ [it.key]: !prefs.getSnapshot()[it.key] })
        sfx?.play('ui-click')
      })
      acts.append(sw)
      row.append(lbl, acts)
      toggles.append(row)
    }
    body.append(toggles)

    const foot = document.createElement('div')
    foot.className = 'ruruka-drawer-foot'
    const footHint = document.createElement('span')
    footHint.textContent = `Ctrl+Alt+R · v${version || '0.5'}`
    const quickNative = document.createElement('button')
    quickNative.type = 'button'
    quickNative.className = 'ruruka-mini-btn ruruka-native-btn'
    quickNative.dataset.rkQuickNative = '1'
    quickNative.addEventListener('click', () => {
      const cur = prefs.getSnapshot().preset
      if (cur === 'native') {
        prefs.update({ preset: getLastActivePreset?.() || 'dual' })
      } else {
        prefs.update({ preset: 'native' })
      }
      sfx?.play('theme-toggle')
    })
    foot.append(footHint, quickNative)

    drawer.append(head, body, foot)
    syncInPlace()
  }

  function syncInPlace() {
    if (disposed) return
    const p = prefs.getSnapshot()
    const isNative = p.preset === 'native'
    const showMascot = !isNative && !p.focusMode && p.launcherMode === 'mascot'
    launcher.hidden = showMascot
    launcher.classList.toggle('is-native', isNative)
    drawer.classList.toggle('is-native', isNative)
    const lLabel = launcher.querySelector?.('[data-rk-launcher-label]')
    if (lLabel) lLabel.textContent = isNative ? '官方默认' : '露露卡'
    const status = drawer.querySelector('[data-rk-status]')
    if (status) status.textContent = `当前：${editionLabel(isNative ? 'native' : prefs.runtime.edition)}`
    const qBtn = drawer.querySelector('[data-rk-quick-native]')
    if (qBtn) qBtn.textContent = isNative ? '恢复露露卡' : '还原官方'
    for (const card of drawer.querySelectorAll('.ruruka-preset-card[data-rk-preset]')) {
      card.classList.toggle('is-active', card.dataset.rkPreset === p.preset)
    }
    for (const btn of drawer.querySelectorAll('.ruruka-seg-btn[data-rk-scene]')) {
      btn.classList.toggle('is-active', btn.getAttribute('data-rk-scene') === p.scene)
    }
    for (const btn of drawer.querySelectorAll('.ruruka-seg-btn[data-rk-cmode]')) {
      btn.classList.toggle('is-active', btn.getAttribute('data-rk-cmode') === p.composerMode)
    }
    for (const btn of drawer.querySelectorAll('.ruruka-seg-btn[data-rk-lmode]')) {
      btn.classList.toggle('is-active', btn.getAttribute('data-rk-lmode') === p.launcherMode)
    }
    for (const btn of drawer.querySelectorAll('.ruruka-seg-btn[data-rk-tmode]')) {
      btn.classList.toggle('is-active', btn.getAttribute('data-rk-tmode') === p.mascotTransformMode)
    }
    const mascotOpts = drawer.querySelector?.('[data-rk-mascot-opts]')
    if (mascotOpts) mascotOpts.hidden = p.launcherMode !== 'mascot'
    for (const sw of drawer.querySelectorAll('.ruruka-switch[data-rk-key]')) {
      const k = sw.dataset.rkKey
      if (k) sw.setAttribute('aria-checked', p[k] ? 'true' : 'false')
    }
  }

  function cycleEdition() {
    const order = ['dual', 'manuscript', 'gothic']
    const cur = prefs.getSnapshot().preset
    const idx = order.indexOf(cur)
    const next = order[(idx + 1) % order.length]
    prefs.update({ preset: next })
    sfx?.play('theme-toggle')
  }

  function toggleOpen(force) {
    isOpen = typeof force === 'boolean' ? force : !isOpen
    drawer.hidden = !isOpen
    sfx?.play('panel-toggle')
    if (isOpen) {
      if (!drawer.firstChild) build()
      else syncInPlace()
    }
  }

  launcher.addEventListener('click', () => toggleOpen())

  const onKeyDown = (e) => {
    if (disposed || e.isComposing) return
    if (e.ctrlKey && e.altKey && (e.key === 'r' || e.key === 'R')) {
      e.preventDefault()
      toggleOpen()
    } else if (e.ctrlKey && e.altKey && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault()
      prefs.update({ focusMode: !prefs.getSnapshot().focusMode })
      sfx?.play('panel-toggle')
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault()
      toggleOpen(false)
    }
  }
  document.addEventListener('keydown', onKeyDown)

  const unsub = prefs.subscribe(() => syncInPlace())

  function dispose() {
    if (disposed) return
    disposed = true
    unsub()
    document.removeEventListener('keydown', onKeyDown)
    launcher.remove()
    drawer.remove()
  }

  return { toggleOpen, syncInPlace, cycleEdition, dispose }
}
