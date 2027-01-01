/**
 * Deep DSH 0.4.x DOM Chrome Orchestrator.
 *   - Official ctx.layout.panelInfo panel-page tracking -> data-ruruka-panel-page
 *     (makes Plugins, Automations, and all non-chat pages 100% opaque & readable!)
 *   - Seats stage, particles & top-trim INSIDE [class*='centerCol']
 *   - Column-fit flank guard (ResizeObserver with hysteresis) -> data-ruruka-flanks-crowded
 *   - Sidebar 4-corner baroque-manga filigree frame + bottom sticker vignette
 *     (safe z-index stacking + tooltip/dialog carrier guards)
 *   - Workspace tree delta tagging -> rich manga chapter & bookmark ribbon styling
 *   - Composer ornament rail inside every [data-composer-card]:
 *     top scalloped lace + center gothic bow + left Magic Wand + right Ice Cream Cone!
 */

import {
  SVG_DIAMOND_STAR,
  SVG_CENTER_BOW_CREST,
  SVG_SIDEBAR_CORNER,
  SVG_SIDEBAR_WATERMARK,
  SVG_STICKER_RIBBON_BOW,
  SVG_MAGIC_WAND,
  SVG_ICE_CREAM,
} from './svg-assets.js'

const SIDEBAR_COL_SEL = "[class*='sidebarCol']"
const CENTER_COL_SEL = "[class*='centerCol']"

const WORKSPACE_FLAGS = [
  'data-ruruka-workspace-row',
  'data-ruruka-session-row',
  'data-ruruka-session-active',
  'data-ruruka-row-state',
  'data-ruruka-group-state',
  'data-ruruka-tooltip-carrier',
  'data-ruruka-dialog-carrier',
  'data-ruruka-hide-ambient',
  'data-ruruka-book-flip',
  'data-ruruka-conv-header',
]

export function createDomChrome({ ctx, assets, prefs, themeEngine, backdrop, particles, composerModes, mascot, sfx }) {
  let disposed = false
  let pendingTimer = 0
  let prevBusy = false
  let lastStickerKey = ''
  let lastFlanksCrowded = false
  let lastSw = -1
  let lastSidebarSize = ''
  let lastRail = ''
  let lastNarrowAttr = ''
  let lastCrowdedAttr = ''
  let lastBusyAttr = ''
  let lastStageHost = null
  let lastPanelForParticles = null
  let lastSubTabForParticles = null
  let unsubPanel = null
  let workspaceServices = null
  let unsubWorkspaceBridge = null

  const marks = new Map()
  const ownedNodes = new Set()
  const taggedEls = new Set()
  const ambientHiddenEls = new Set()
  const composerRails = new Map()
  const headerRails = new Map()
  const workspaceExpandState = new WeakMap()
  const bookFlipTimers = new Map()
  const observed = new Set()
  let resizeObserver = null

  /* ---- Persistent owned chrome layers (moved cleanly into centerCol) ---- */
  const topTrim = document.createElement('div')
  topTrim.dataset.rurukaChrome = 'top-trim'
  topTrim.dataset.rurukaOwned = 'true'
  topTrim.setAttribute('aria-hidden', 'true')
  topTrim.innerHTML = `
    <div class="ruruka-top-lace"></div>
    <div class="ruruka-top-crest">${SVG_CENTER_BOW_CREST}</div>
  `
  ownedNodes.add(topTrim)

  let sidebarBackdrop = null
  let sidebarCorners = null
  let sidebarVignette = null
  let sidebarStickerImg = null

  function createSidebarBackdrop() {
    const wrap = document.createElement('div')
    wrap.dataset.rurukaChrome = 'sidebar-backdrop'
    wrap.dataset.rurukaOwned = 'true'
    wrap.setAttribute('aria-hidden', 'true')
    wrap.innerHTML = `
      <div class="ruruka-sb-glow"></div>
      <div class="ruruka-sb-watermark">${SVG_SIDEBAR_WATERMARK}</div>
    `
    return wrap
  }

  function createSidebarCorners() {
    const wrap = document.createElement('div')
    wrap.dataset.rurukaChrome = 'sidebar-corners'
    wrap.dataset.rurukaOwned = 'true'
    wrap.setAttribute('aria-hidden', 'true')
    for (const pos of ['top-left', 'top-right', 'bottom-right', 'bottom-left']) {
      const c = document.createElement('span')
      c.dataset.rurukaCorner = pos
      c.innerHTML = SVG_SIDEBAR_CORNER
      wrap.append(c)
    }
    return wrap
  }

  function createSidebarVignette() {
    const wrap = document.createElement('div')
    wrap.dataset.rurukaChrome = 'sidebar-vignette'
    wrap.dataset.rurukaOwned = 'true'
    wrap.setAttribute('aria-hidden', 'true')
    wrap.innerHTML = `
      <span class="ruruka-sb-bow">${SVG_STICKER_RIBBON_BOW}</span>
      <span class="ruruka-sb-wand">${SVG_MAGIC_WAND}</span>
      <img class="ruruka-sb-sticker" alt="" decoding="async" draggable="false"/>
      <span class="ruruka-sb-icecream">${SVG_ICE_CREAM}</span>
      <div class="ruruka-sb-caption">✦ MORIA RURUKA · 魔法原稿 ✦</div>
    `
    return wrap
  }

  function createComposerOrnament() {
    const rail = document.createElement('div')
    rail.dataset.rurukaChrome = 'composer-ornament'
    rail.dataset.rurukaOwned = 'true'
    rail.setAttribute('aria-hidden', 'true')
    rail.innerHTML = `
      <div class="ruruka-composer-lace"></div>
      <div class="ruruka-composer-bow">${SVG_CENTER_BOW_CREST}</div>
      <span class="ruruka-composer-wand">${SVG_MAGIC_WAND}</span>
      <span class="ruruka-composer-icecream">${SVG_ICE_CREAM}</span>
      <span class="ruruka-composer-corner is-bl">${SVG_DIAMOND_STAR}</span>
      <span class="ruruka-composer-corner is-br">${SVG_DIAMOND_STAR}</span>
    `
    return rail
  }

  function createHeaderOrnament() {
    const rail = document.createElement('div')
    rail.dataset.rurukaChrome = 'header-ornament'
    rail.dataset.rurukaOwned = 'true'
    rail.setAttribute('aria-hidden', 'true')
    rail.innerHTML = `
      <div class="ruruka-header-top-rule"></div>
      <div class="ruruka-header-lace"></div>
      <div class="ruruka-header-crest-group">
        <span class="ruruka-header-wand-mini">${SVG_MAGIC_WAND}</span>
        <span class="ruruka-header-bow">${SVG_CENTER_BOW_CREST}</span>
        <span class="ruruka-header-ice-mini">${SVG_ICE_CREAM}</span>
      </div>
      <span class="ruruka-header-spark is-left">${SVG_DIAMOND_STAR}</span>
      <span class="ruruka-header-spark is-right">${SVG_DIAMOND_STAR}</span>
    `
    return rail
  }

  function hasBox(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 80
  }

  function findBoxAncestor(slot) {
    for (let node = slot; node && node !== document.body; node = node.parentElement) {
      if (hasBox(node)) return node
    }
    return null
  }

  function setMark(attr, el) {
    const prev = marks.get(attr)
    if (prev?.el === el) return
    if (prev?.owned && prev.el) prev.el.removeAttribute(attr)
    marks.delete(attr)
    if (!el) return
    const owned = !el.hasAttribute(attr)
    if (owned) el.setAttribute(attr, '')
    marks.set(attr, { el, owned })
  }

  function toggleFlag(el, attr, on) {
    if (!el) return
    if (on) {
      if (!el.hasAttribute(attr)) {
        el.setAttribute(attr, '')
        taggedEls.add(el)
      }
    } else if (el.hasAttribute(attr)) {
      el.removeAttribute(attr)
    }
  }

  /* ---- Official panel-page state (Plugins / Automations / non-chat pages) ---- */
  function readPanelPage() {
    try {
      const snap = ctx?.layout?.panelInfo?.getSnapshot?.()
      if (snap && 'activePanelId' in snap) {
        return snap.activePanelId !== null
      }
    } catch { /* fall through to DOM heuristic */ }
    const mainSlot = document.querySelector('[data-slot="main"]')
    if (mainSlot && mainSlot.children && mainSlot.children.length > 0) {
      const hasChat = Boolean(document.querySelector('[data-conversation-content], [data-composer-card], [data-phase="hero"], [data-phase="active"]'))
      return !hasChat
    }
    return false
  }

  function applyPanelPage() {
    const isPanel = readPanelPage()
    if (prefs.runtime.panelPage !== isPanel) {
      prefs.runtime.panelPage = isPanel
    }
    if (document.body) {
      if (document.body.hasAttribute('data-ruruka-panel-page') !== isPanel) {
        document.body.toggleAttribute('data-ruruka-panel-page', isPanel)
      }
    }
    if (document.documentElement) {
      if (document.documentElement.hasAttribute('data-ruruka-panel-page') !== isPanel) {
        document.documentElement.toggleAttribute('data-ruruka-panel-page', isPanel)
      }
    }
  }

  function detectIsHero() {
    if (document.querySelector('[data-conversation-tabs]')) return false
    if (document.querySelector('[data-phase="hero"], [data-slot="conversation.hero.agentPreset"]')) return true
    const composer = document.querySelector('[data-composer-card]')
    const hasMessages = Boolean(document.querySelector('[data-conversation-content] [data-message-role], [data-chat-flow-kind="assistant-step"], [data-chat-flow-kind="user"], [data-markdown-variant], [data-chat-flow-kind="assistant-step"] > * > * > * > div[class*="markdown"]'))
    return Boolean(composer && !hasMessages)
  }

  function detectSubTab() {
    const tablist = document.querySelector('[data-conversation-tabs]')
    if (!tablist) return false
    const tabs = Array.from(tablist.querySelectorAll?.('button[role="tab"]') || [])
    const active = tablist.querySelector?.('button[role="tab"][aria-selected="true"]')
    if (active && tabs.length > 0 && tabs.indexOf(active) > 0) return true
    if (!document.querySelector('[data-conversation-content]')) {
      const view = document.querySelector('[data-slot="conversation.view"]')
      if (view && view.children && view.children.length > 0) return true
    }
    return false
  }

  function applySubTab() {
    const isSub = detectSubTab()
    if (prefs.runtime.subTab !== isSub) prefs.runtime.subTab = isSub
    if (document.body && document.body.hasAttribute('data-ruruka-subtab') !== isSub) {
      document.body.toggleAttribute('data-ruruka-subtab', isSub)
    }
    if (document.documentElement && document.documentElement.hasAttribute('data-ruruka-subtab') !== isSub) {
      document.documentElement.toggleAttribute('data-ruruka-subtab', isSub)
    }
  }

  function detectSessionRowState(row) {
    const stateEl = row.querySelector?.('[data-state]')
    if (stateEl) {
      const st = (stateEl.getAttribute?.('data-state') || '').toLowerCase()
      if (/^(ongoing|running|loading|pending|streaming|thinking)$/.test(st)) return 'casting'
      if (/^(warn|warning|waiting|awaiting|attention|question|approval|ask)$/.test(st)) return 'awaiting'
      if (/^(error|failed|danger|fail)$/.test(st)) return 'error'
      if (/^(ok|completed|complete|done|success|unread|ready)$/.test(st)) return 'done'
    }
    if (row.querySelector?.('[role="progressbar"], [class*="spinner"], [class*="Spinner"]')) return 'casting'
    const slot = row.querySelector?.(':scope > [class*="slot"]')
    if (slot) {
      const descendants = slot.querySelectorAll?.('*') || slot.children || []
      for (const ch of descendants) {
        const meta = `${ch.className || ''} ${ch.getAttribute?.('aria-label') || ''} ${ch.getAttribute?.('title') || ''}`.toLowerCase()
        if (/spin|load|run|ongoing|pending|stream|think/.test(meta)) return 'casting'
        if (/wait|await|warn|amber|yellow|question|approv|ask|attention/.test(meta)) return 'awaiting'
        if (/error|fail|danger|red/.test(meta)) return 'error'
        if (/done|complete|ok|success|green|unread|finish/.test(meta)) return 'done'
        try {
          const cs = window.getComputedStyle?.(ch)
          if (cs) {
            if (cs.animationName && cs.animationName !== 'none') return 'casting'
            const bg = (cs.backgroundColor || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
            if (bg) {
              const r = Number(bg[1]); const g = Number(bg[2]); const b = Number(bg[3])
              if (g > r + 24 && g > b + 16) return 'done'
              if (r > 180 && g > 130 && b < 110) return 'awaiting'
              if (r > 180 && g < 110 && b < 110) return 'error'
            }
          }
        } catch { /* ignore style probe errors */ }
      }
    }
    return ''
  }

  function rankGroupState(st) {
    switch (st) {
      case 'awaiting': return 4
      case 'casting': return 3
      case 'error': return 2
      case 'done': return 1
      default: return 0
    }
  }

  function computeWorkspaceAndSessionStates() {
    const groupStates = new Map()
    const sessionStates = new Map()
    if (!workspaceServices) return { groupStates, sessionStates }
    try {
      const wsSnap = workspaceServices.wsList?.getSnapshot?.()
      const sesSnap = workspaceServices.sesList?.getSnapshot?.()
      if (!wsSnap || !sesSnap) return { groupStates, sessionStates }
      const statusMap = workspaceServices.sesStatus?.getSnapshot?.()
      const archived = new Set(wsSnap.archivedSessionIds || [])
      const byId = sesSnap.byId || {}
      const projections = sesSnap.projectionsBySession || {}
      const ids = sesSnap.ids || []

      let currentId = ''
      for (const s of Object.values(byId)) {
        if (s && (s.retainedBy?.mainView ?? 0) > 0) {
          currentId = s.id || ''
          break
        }
      }

      const subagentIds = new Set()
      for (const proj of Object.values(projections)) {
        const children = proj?.values?.subagentCatalog
        if (!Array.isArray(children)) continue
        for (const ch of children) {
          if (ch?.id) subagentIds.add(ch.id)
        }
      }

      const stateCache = new Map()
      const stateForSession = (id) => {
        if (stateCache.has(id)) return stateCache.get(id)
        const summary = byId[id]
        if (!summary) { stateCache.set(id, ''); return '' }
        if (archived.has(id) && id !== currentId) { stateCache.set(id, ''); return '' }
        const st = typeof statusMap?.get === 'function' ? statusMap.get(id) : undefined
        const pk = st?.pendingInteraction?.kind
        let res = ''
        if (pk === 'approval' || pk === 'plan-review' || pk === 'question') {
          res = 'awaiting'
        } else {
          let running = (st?.running ?? summary.running) === true
          if (!running) {
            const children = projections[id]?.values?.subagentCatalog
            if (Array.isArray(children)) {
              for (const ch of children) {
                if (!ch) continue
                const childRun = (typeof statusMap?.get === 'function' ? statusMap.get(ch.id)?.running : undefined) ?? byId[ch.id]?.running
                if (childRun === true) {
                  running = true
                  break
                }
              }
            }
          }
          if (running) res = 'casting'
          else if (id !== currentId && st?.completionUnread === true) res = st?.completionFailed === true ? 'error' : 'done'
        }
        stateCache.set(id, res)
        if (res) sessionStates.set(`session:${id}`, res)
        return res
      }

      const pickBest = (current, next) => (rankGroupState(next) > rankGroupState(current) ? next : current)
      const accounted = new Set()

      for (const ws of (wsSnap.items || [])) {
        if (!ws) continue
        let best = ''
        for (const id of (ws.sessionIds || [])) {
          if (!byId[id]) continue
          accounted.add(id)
          best = pickBest(best, stateForSession(id))
        }
        if (best) groupStates.set(`workspace:${ws.workspaceId}`, best)
      }

      let strayBest = ''
      for (const id of ids) {
        const s = byId[id]
        if (!s || accounted.has(id)) continue
        if (subagentIds.has(id) || s.parentSessionId || s.parentId || s.isSubagent || s.kind === 'subagent' || s.archived === true) continue
        strayBest = pickBest(strayBest, stateForSession(id))
      }
      if (strayBest) groupStates.set('workspace:', strayBest)
    } catch { /* ignore unexpected DSH store schema changes */ }
    return { groupStates, sessionStates }
  }

  function attachWorkspaceStatusBridge() {
    let stops = []
    let fork = null
    let bound = false

    const clearStops = () => {
      for (const stop of stops) {
        try { if (typeof stop === 'function') stop() } catch { /* ignore */ }
      }
      stops = []
      workspaceServices = null
      bound = false
    }

    const bindResolved = (wsList, sesList, sesStatus) => {
      if (bound || disposed) return false
      if (typeof wsList?.getSnapshot !== 'function' || typeof sesList?.getSnapshot !== 'function') {
        return false
      }
      workspaceServices = { wsList, sesList, sesStatus }
      bound = true
      const onChange = () => {
        if (!disposed) schedule()
      }
      if (typeof wsList.subscribe === 'function') stops.push(wsList.subscribe(onChange))
      if (typeof sesList.subscribe === 'function') stops.push(sesList.subscribe(onChange))
      if (typeof sesStatus?.subscribe === 'function') stops.push(sesStatus.subscribe(onChange))
      schedule()
      return true
    }

    const bindFromContext = (src) => {
      try {
        return bindResolved(src?.workspaces?.list, src?.sessions?.list, src?.uiSession?.sessionStatus)
      } catch {
        return false
      }
    }

    try {
      if (typeof ctx?.inject === 'function') {
        fork = ctx.inject(['workspaces', 'sessions', 'uiSession', 'uiSession:sessionStatus'], (subCtx) => {
          const start = () => {
            if (!disposed) bindFromContext(subCtx)
            return () => { clearStops() }
          }
          if (typeof subCtx?.effect === 'function') {
            subCtx.effect(start, '@lumiacgn/dsh-theme-ruruka: workspace-status')
          } else {
            start()
          }
        })
      } else if (typeof ctx?.get === 'function') {
        const ws = ctx.get('workspaces')
        const ses = ctx.get('sessions')
        const status = ctx.get('uiSession:sessionStatus')
        bindResolved(ws?.list, ses?.list, status)
      } else {
        bindFromContext(ctx)
      }
    } catch { /* optional services unavailable on this DSH build */ }

    return () => {
      if (typeof fork?.dispose === 'function') {
        try { fork.dispose() } catch { /* ignore */ }
      }
      fork = null
      clearStops()
    }
  }

  function syncSidebarDecoration(sidebarBox) {
    if (!sidebarBox) return
    // Mount directly onto the real box-owning sidebarBox (NEVER a display:contents child!)
    if (!sidebarBackdrop) {
      sidebarBackdrop = createSidebarBackdrop()
      ownedNodes.add(sidebarBackdrop)
    }
    if (sidebarBackdrop.parentElement !== sidebarBox) {
      if (typeof sidebarBox.prepend === 'function') sidebarBox.prepend(sidebarBackdrop)
      else sidebarBox.append(sidebarBackdrop)
    }

    if (!sidebarCorners) {
      sidebarCorners = createSidebarCorners()
      ownedNodes.add(sidebarCorners)
    }
    if (sidebarCorners.parentElement !== sidebarBox) {
      if (typeof sidebarBox.prepend === 'function') sidebarBox.prepend(sidebarCorners)
      else sidebarBox.append(sidebarCorners)
    }

    if (!sidebarVignette) {
      sidebarVignette = createSidebarVignette()
      sidebarStickerImg = sidebarVignette.querySelector?.('.ruruka-sb-sticker') || null
      ownedNodes.add(sidebarVignette)
    }
    if (sidebarVignette.parentElement !== sidebarBox) {
      if (typeof sidebarBox.prepend === 'function') sidebarBox.prepend(sidebarVignette)
      else sidebarBox.append(sidebarVignette)
    }

    const ed = prefs.runtime.edition || 'duotone'
    const sbArt = backdrop.getSidebarArt?.() || 'bun'
    const stickerKey = `${ed}:${sbArt}`
    if (stickerKey !== lastStickerKey && sidebarStickerImg) {
      lastStickerKey = stickerKey
      sidebarStickerImg.src = assets[`${ed}_${sbArt}`] || assets[`${ed}_bun`] || assets.avatar
    }

    // Carrier guards so native tooltips/dialogs inside the sidebar never clip under the frame
    const kids = sidebarBox.children || []
    for (const child of kids) {
      if (child.getAttribute?.('data-ruruka-owned') === 'true') continue
      toggleFlag(child, 'data-ruruka-tooltip-carrier', Boolean(child.querySelector?.('[role="tooltip"]')))
      toggleFlag(child, 'data-ruruka-dialog-carrier', Boolean(child.querySelector?.('dialog, [role="dialog"], [role="alertdialog"]')))
    }

    // Tag workspace & session tree items for editorial chapter styling
    const { groupStates, sessionStates } = computeWorkspaceAndSessionStates()
    let globalState = ''
    for (const st of groupStates.values()) {
      if (rankGroupState(st) > rankGroupState(globalState)) globalState = st
    }
    if (!globalState) globalState = prefs.runtime.busy ? 'casting' : 'idle'
    if (prefs.runtime.globalSessionState !== globalState) {
      prefs.runtime.globalSessionState = globalState
      mascot?.syncStatus?.(globalState)
    }
    const rows = sidebarBox.querySelectorAll?.('[role="tree"] [role="treeitem"]') || []
    for (const row of rows) {
      const isGroup = row.hasAttribute?.('aria-expanded')
      const isSession = !isGroup && row.hasAttribute?.('aria-selected')
      const isSelected = row.getAttribute?.('aria-selected') === 'true'
      toggleFlag(row, 'data-ruruka-workspace-row', isGroup)
      toggleFlag(row, 'data-ruruka-session-row', isSession)
      toggleFlag(row, 'data-ruruka-session-active', isSession && isSelected)
      if (isGroup) {
        const expanded = row.getAttribute('aria-expanded')
        const prevExpanded = workspaceExpandState.get(row)
        workspaceExpandState.set(row, expanded)
        if (prevExpanded !== undefined && prevExpanded !== expanded) {
          const prevTimer = bookFlipTimers.get(row)
          if (prevTimer) window.clearTimeout(prevTimer)
          const dir = expanded === 'true' ? 'open' : 'close'
          row.setAttribute('data-ruruka-book-flip', dir)
          taggedEls.add(row)
          sfx?.play('panel-toggle')
          const tid = window.setTimeout(() => {
            bookFlipTimers.delete(row)
            if (row.getAttribute?.('data-ruruka-book-flip') === dir) {
              row.removeAttribute('data-ruruka-book-flip')
            }
          }, dir === 'open' ? 480 : 360)
          bookFlipTimers.set(row, tid)
        }
        const rowKey = row.getAttribute?.('data-row-key') || ''
        const groupState = expanded === 'false' && rowKey ? (groupStates.get(rowKey) || '') : ''
        if (groupState) {
          if (row.getAttribute?.('data-ruruka-group-state') !== groupState) {
            row.setAttribute('data-ruruka-group-state', groupState)
            taggedEls.add(row)
          }
        } else if (row.hasAttribute?.('data-ruruka-group-state')) {
          row.removeAttribute('data-ruruka-group-state')
        }
      } else if (row.hasAttribute?.('data-ruruka-group-state')) {
        row.removeAttribute('data-ruruka-group-state')
      }
      if (isSession) {
        const rowKey = row.getAttribute?.('data-row-key') || ''
        const rowState = (workspaceServices && rowKey.startsWith('session:'))
          ? (sessionStates.get(rowKey) || '')
          : detectSessionRowState(row)
        if (rowState) {
          if (row.getAttribute?.('data-ruruka-row-state') !== rowState) {
            row.setAttribute('data-ruruka-row-state', rowState)
            taggedEls.add(row)
          }
        } else if (row.hasAttribute?.('data-ruruka-row-state')) {
          row.removeAttribute('data-ruruka-row-state')
        }
      } else if (row.hasAttribute?.('data-ruruka-row-state')) {
        row.removeAttribute('data-ruruka-row-state')
      }
    }
  }

  function syncComposerOrnaments() {
    for (const [card, rail] of composerRails) {
      if (!card.isConnected || rail.parentElement !== card) {
        rail.remove()
        ownedNodes.delete(rail)
        composerRails.delete(card)
      }
    }
    const cards = document.querySelectorAll?.('[data-composer-card]') || []
    for (const card of cards) {
      if (composerRails.has(card)) continue
      const rail = createComposerOrnament()
      composerRails.set(card, rail)
      ownedNodes.add(rail)
      if (typeof card.prepend === 'function') card.prepend(rail)
      else card.append(rail)
    }
  }

  function syncHeaderOrnaments() {
    for (const [hdr, rail] of headerRails) {
      if (!hdr.isConnected || rail.parentElement !== hdr || !hdr.querySelector?.('[data-conversation-tabs]')) {
        rail.remove()
        ownedNodes.delete(rail)
        headerRails.delete(hdr)
        toggleFlag(hdr, 'data-ruruka-conv-header', false)
      }
    }
    const tabLists = document.querySelectorAll?.('[data-conversation-tabs]') || []
    for (const tabList of tabLists) {
      const hdr = tabList.closest?.('header')
      if (!hdr) continue
      toggleFlag(hdr, 'data-ruruka-conv-header', true)
      if (headerRails.has(hdr)) continue
      const rail = createHeaderOrnament()
      headerRails.set(hdr, rail)
      ownedNodes.add(rail)
      if (typeof hdr.prepend === 'function') hdr.prepend(rail)
      else hdr.append(rail)
    }
  }

  function syncHideNativeAmbient(centerCol, isHero) {
    const nextHidden = new Set()
    if (isHero && centerCol && typeof centerCol.querySelectorAll === 'function') {
      const candidates = centerCol.querySelectorAll(
        'canvas:not(.ruruka-particles-canvas), [aria-hidden="true"], [class*="ascii"], [class*="whale"], [class*="Whale"], [class*="codeRain"], pre',
      )
      for (const el of candidates) {
        if (!el || el.nodeType !== 1) continue
        if (el.closest?.('[data-ruruka-owned], [data-composer-card], header, button, [class*="titleGroup"], [class*="headline"]')) continue
        if (el.querySelector?.('[data-composer-card], textarea, input, button, [role="textbox"]')) continue
        const isCanvas = el.tagName === 'CANVAS'
        if (!isCanvas) {
          const rect = el.getBoundingClientRect?.()
          if (!rect) continue
          const isNamed = /ascii|whale|codeRain/i.test(String(el.className || ''))
          const matchesLarge = rect.width > 180 && rect.height > 90
          const matchesNamed = isNamed && rect.width > 60 && rect.height > 40
          if (!matchesLarge && !matchesNamed) continue
        }
        nextHidden.add(el)
        toggleFlag(el, 'data-ruruka-hide-ambient', true)
        ambientHiddenEls.add(el)
      }
    }
    for (const prev of [...ambientHiddenEls]) {
      if (!nextHidden.has(prev) || !prev.isConnected) {
        toggleFlag(prev, 'data-ruruka-hide-ambient', false)
        ambientHiddenEls.delete(prev)
      }
    }
  }

  function reconcile() {
    pendingTimer = 0
    if (disposed || !document.body) return

    const mainSlot = document.querySelector('[data-slot="main"]')
    const sidebarSlot = document.querySelector('[data-slot="sidebar"]')
    const centerCol = document.querySelector(CENTER_COL_SEL) || findBoxAncestor(mainSlot)
    const sidebarBox = document.querySelector(SIDEBAR_COL_SEL)
      || (sidebarSlot?.parentElement && hasBox(sidebarSlot.parentElement) ? sidebarSlot.parentElement : (hasBox(sidebarSlot) ? sidebarSlot : null))

    // Read-before-Write: measure geometry BEFORE mutating DOM attributes/styles
    const collapsed = Boolean(document.querySelector('[data-sidebar-collapsed="true"]'))
    const sw = collapsed ? 0 : (sidebarBox ? Math.round(sidebarBox.getBoundingClientRect().width) : 260)
    const colW = centerCol && typeof centerCol.getBoundingClientRect === 'function'
      ? Math.round(centerCol.getBoundingClientRect().width)
      : ((window.innerWidth || 1280) - sw)
    const isHero = detectIsHero()
    const busy = Boolean(document.querySelector('[data-streaming="true"], [data-agent-state="thinking"], [data-agent-state="running"], [aria-busy="true"][data-conversation-content]'))

    setMark('data-ruruka-pane', centerCol)
    setMark('data-ruruka-sidebar', sidebarBox)
    applyPanelPage()
    applySubTab()

    // Seat stage, particles, and ornamental top trim INSIDE centerCol!
    const stageHost = centerCol || document.body
    backdrop.mountInto(stageHost)
    particles?.mountInto?.(stageHost)
    if (centerCol) {
      if (topTrim.parentElement !== centerCol) centerCol.append(topTrim)
    } else if (document.body) {
      if (topTrim.parentElement !== document.body) document.body.append(topTrim)
    }

    // Sidebar width & size tier
    const sidebarSize = sw <= 120 ? 'rail' : (sw <= 220 ? 'narrow' : 'wide')
    prefs.runtime.sidebarSize = sidebarSize

    // Zero-collision flank guard (with 60px hysteresis)
    const narrow = colW < 1040
    prefs.runtime.narrow = narrow
    const hideThresh = isHero ? 960 : 1180
    const showThresh = isHero ? 1020 : 1240
    const nextCrowded = lastFlanksCrowded ? (colW < showThresh) : (colW < hideThresh)
    lastFlanksCrowded = nextCrowded
    prefs.runtime.flanksCrowded = nextCrowded

    const nextRail = (sw > 0 && sw < 120) ? '1' : '0'
    const nextNarrowAttr = narrow ? '1' : '0'
    const nextCrowdedAttr = nextCrowded ? '1' : '0'
    const nextBusyAttr = busy ? '1' : '0'

    if (document.documentElement) {
      if (sw !== lastSw) {
        lastSw = sw
        document.documentElement.style.setProperty('--ruruka-sidebar-w', `${sw}px`)
      }
      if (sidebarSize !== lastSidebarSize) {
        lastSidebarSize = sidebarSize
        document.documentElement.dataset.rurukaSidebarSize = sidebarSize
      }
      if (nextRail !== lastRail) {
        lastRail = nextRail
        document.documentElement.dataset.rurukaRail = nextRail
      }
      if (nextNarrowAttr !== lastNarrowAttr) {
        lastNarrowAttr = nextNarrowAttr
        document.documentElement.dataset.rurukaNarrow = nextNarrowAttr
      }
      if (nextCrowdedAttr !== lastCrowdedAttr) {
        lastCrowdedAttr = nextCrowdedAttr
        document.documentElement.dataset.rurukaFlanksCrowded = nextCrowdedAttr
      }
    }

    const prevPhase = prefs.runtime.phase
    const nextPhase = isHero ? 'hero' : 'active'
    if (nextPhase !== prevPhase) {
      themeEngine.setPhase(nextPhase)
      backdrop.sync()
    }

    if (busy !== prevBusy) {
      if (prevBusy && !busy) sfx?.play('reply-done')
      prevBusy = busy
    }
    prefs.runtime.busy = busy
    if (document.documentElement && nextBusyAttr !== lastBusyAttr) {
      lastBusyAttr = nextBusyAttr
      document.documentElement.dataset.rurukaBusy = nextBusyAttr
    }

    syncSidebarDecoration(sidebarBox)
    if (!sidebarBox) {
      const fallbackState = prefs.runtime.busy ? 'casting' : 'idle'
      if (prefs.runtime.globalSessionState !== fallbackState) {
        prefs.runtime.globalSessionState = fallbackState
        mascot?.syncStatus?.(fallbackState)
      }
    }
    syncHideNativeAmbient(centerCol, isHero)
    syncComposerOrnaments()
    syncHeaderOrnaments()
    composerModes?.sync?.()
    if (
      stageHost !== lastStageHost
      || prefs.runtime.panelPage !== lastPanelForParticles
      || prefs.runtime.subTab !== lastSubTabForParticles
    ) {
      lastStageHost = stageHost
      lastPanelForParticles = prefs.runtime.panelPage
      lastSubTabForParticles = prefs.runtime.subTab
      particles?.sync?.()
    }

    if (resizeObserver) {
      const targets = new Set([sidebarBox, centerCol].filter(Boolean))
      for (const n of observed) {
        if (!targets.has(n)) { resizeObserver.unobserve(n); observed.delete(n) }
      }
      for (const n of targets) {
        if (!observed.has(n)) { resizeObserver.observe(n); observed.add(n) }
      }
    }
  }

  function schedule() {
    if (disposed || pendingTimer) return
    pendingTimer = window.setTimeout(reconcile, 40)
  }

  const MAGIC_KW_RE = /变身|奇迹|魔法|露露卡|星愿|许愿|奥秘|暗影|秘密|真相|推理|冰淇淋|雪糕|ruruka|arcana|magic|miracle|transform/i

  function checkMagicKeywordAndCast(sourceEl) {
    if (disposed) return
    const p = prefs.getSnapshot()
    if (p.focusMode || prefs.runtime.panelPage) return
    const card = sourceEl?.closest?.('[data-composer-card]') || document.querySelector?.('[data-composer-card]')
    if (!card) return
    const field = card.querySelector?.('textarea, [contenteditable="true"], input[type="text"]')
    const text = field ? (typeof field.value === 'string' ? field.value : (field.textContent || '')) : ''
    if (text && MAGIC_KW_RE.test(text)) {
      particles?.triggerMagicCast?.()
      backdrop?.triggerAurora?.()
      mascot?.triggerKeywordBurst?.()
    }
  }

  const onPointerDown = (e) => {
    if (disposed) return
    const p = prefs.getSnapshot()
    if (!p.focusMode && !prefs.runtime.panelPage && e.target?.closest?.('.ruruka-launcher, .ruruka-settings-drawer') == null) {
      if (!e.target?.closest?.('input, textarea, [contenteditable="true"]')) {
        particles?.burst(e.clientX, e.clientY)
      }
      const rip = document.createElement('span')
      rip.className = 'ruruka-click-ripple'
      rip.dataset.rurukaOwned = 'true'
      rip.style.left = `${e.clientX}px`
      rip.style.top = `${e.clientY}px`
      rip.innerHTML = SVG_DIAMOND_STAR
      document.body?.append(rip)
      window.setTimeout(() => rip.remove(), 300)
    }
    const sendBtn = e.target?.closest?.('button[data-action="send"], [data-composer-card] button[type="submit"], [data-composer-card] button[class*="primary"]')
    if (sendBtn) {
      checkMagicKeywordAndCast(sendBtn)
      sfx?.play('send')
    } else if (e.target?.closest?.('summary')) {
      sfx?.play('panel-toggle')
    }
  }

  const onKeyDown = (e) => {
    if (disposed || e.key !== 'Enter' || e.shiftKey || e.isComposing) return
    if (e.target?.closest?.('[data-composer-card]')) {
      checkMagicKeywordAndCast(e.target)
    }
  }

  if (typeof ctx?.layout?.panelInfo?.subscribe === 'function') {
    unsubPanel = ctx.layout.panelInfo.subscribe(() => {
      if (disposed) return
      applyPanelPage()
      composerModes?.sync?.()
      particles?.sync?.()
    })
  }

  const onResizeObserved = () => {
    if (disposed) return
    particles?.sync?.()
    schedule()
  }

  if (typeof ResizeObserver !== 'undefined') resizeObserver = new ResizeObserver(onResizeObserved)

  function nodeTouchesChrome(node) {
    if (!node || node.nodeType !== 1) return false
    if (node.matches?.('[data-composer-card], [data-conversation-tabs], header')) return true
    return Boolean(node.querySelector?.('[data-composer-card], [data-conversation-tabs], header'))
  }

  const observer = typeof MutationObserver !== 'undefined'
    ? new MutationObserver((records) => {
      if (disposed) return
      const isActive = prefs.runtime.phase === 'active'
      for (const rec of records) {
        const tgt = rec.target
        if (tgt && tgt.nodeType === 1 && tgt.closest?.('[data-ruruka-owned]')) continue
        if (isActive && rec.type === 'childList' && tgt && tgt.nodeType === 1 && tgt.closest?.('[data-conversation-content]')) {
          let relevant = false
          for (const n of (rec.addedNodes || [])) {
            if (nodeTouchesChrome(n)) { relevant = true; break }
          }
          if (!relevant) {
            for (const n of (rec.removedNodes || [])) {
              if (nodeTouchesChrome(n)) { relevant = true; break }
            }
          }
          if (!relevant) continue
        }
        schedule()
        break
      }
    })
    : null

  if (observer && document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-phase', 'data-streaming', 'data-agent-state', 'aria-busy', 'data-slot', 'data-sidebar-collapsed', 'aria-expanded', 'aria-selected', 'data-state'],
    })
  }

  window.addEventListener('resize', schedule, { passive: true })
  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('keydown', onKeyDown, { capture: true, passive: true })
  reconcile()
  unsubWorkspaceBridge = attachWorkspaceStatusBridge()

  function dispose() {
    if (disposed) return
    disposed = true
    if (typeof unsubPanel === 'function') unsubPanel()
    if (typeof unsubWorkspaceBridge === 'function') unsubWorkspaceBridge()
    unsubWorkspaceBridge = null
    observer?.disconnect()
    resizeObserver?.disconnect()
    if (pendingTimer) window.clearTimeout(pendingTimer)
    for (const tid of bookFlipTimers.values()) window.clearTimeout(tid)
    bookFlipTimers.clear()
    window.removeEventListener('resize', schedule)
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeyDown, { capture: true })
    for (const node of ownedNodes) node.remove()
    ownedNodes.clear()
    composerRails.clear()
    headerRails.clear()
    for (const el of taggedEls) {
      for (const f of WORKSPACE_FLAGS) el.removeAttribute?.(f)
    }
    taggedEls.clear()
    ambientHiddenEls.clear()
    for (const [attr, { el, owned }] of marks) {
      if (owned && el) el.removeAttribute(attr)
    }
    marks.clear()
    observed.clear()
    document.body?.removeAttribute('data-ruruka-panel-page')
    document.documentElement?.removeAttribute('data-ruruka-panel-page')
    document.body?.removeAttribute('data-ruruka-subtab')
    document.documentElement?.removeAttribute('data-ruruka-subtab')
  }

  return { refresh: reconcile, dispose }
}
