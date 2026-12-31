/**
 * Independent Chibi Mascot Launcher for @lumiacgn/dsh-theme-ruruka.
 * Character: Moria Ruruka (Star Detective Precure! — Cure Arcana ↔ Cure Arcana Shadow).
 *
 * Features:
 *   - Hot-swappable dual form: Platinum Cure Arcana (Phase A required) +
 *     Shadow Cure Arcana Shadow (Phase B optional via assets.mascotHasShadow).
 *   - Decoupled from Light/Dark theme: combat auto-transformation
 *     (idle -> platinum; casting/awaiting -> shadow; calm 4s debounce -> platinum),
 *     plus manual override via hover radial menu.
 *   - Pointer drag physics with velocity-based pendulum tilt, coordinate memory,
 *     viewport resize clamping, and right-edge "Phantom Thief Peek" mode.
 *   - Single-click pat (squash & stretch + procedural sparks + kuudere lines),
 *     5-tap combo easter egg, 4-button hover radial quick menu, right-click/dblclick settings.
 */

import { SVG_DIAMOND_STAR, SVG_ICE_CREAM } from './svg-assets.js'

const MASCOT_STORAGE_KEY = 'dsh-theme-ruruka:mascot:v1'
const MASCOT_SIZE = 104
const EDGE_MARGIN = 14
const TOP_SAFE_MARGIN = 40
const PEEK_SNAP_THRESHOLD = 24
const DRAG_THRESHOLD = 6
const REVERT_DELAY_MS = 4000
const MANUAL_HOLD_MS = 15000

const DIALOGUE = {
  idlePats: [
    '……嗯。',
    '……呆毛，别碰。',
    '绝不去打扰正在享受冰淇淋的人。',
    '呼……草莓薰衣草双球，刚刚好。',
    '别紧张，只是在观察你的代码。',
    '……有事吗？',
  ],
  comboLines: [
    '动作太单纯了。你的下一步，我早就看穿了。',
    '……真拿你没办法。今天是特例。',
    '……再戳的话，就把你的秘密封印起来哦。',
  ],
  casting: [
    '推理正在进行……别出声。',
    '神秘与秘密之中，答案正在浮现……',
    '……嗯，正在解析线索。',
  ],
  awaiting: [
    '下一步怎么走？……你觉得呢，名侦探？',
    '……有个决定，需要你亲自确认。',
  ],
  done: [
    '……真相已经揭晓了。',
    '推理完毕。……该奖励一支冰淇淋了吧？',
    '照亮真实的白银之光……好了，看看吧。',
  ],
  error: [
    '……线索有点不对劲，检查一下吧。',
  ],
  drag: [
    '……慢点，冰淇淋要掉了。',
    '……别随手拎起神秘的怪盗。',
  ],
  peek: [
    '……我只是在暗中观察。',
    '……放心，不会打扰你。',
  ],
  transformPlatinum: '照亮真实的白银之光——名侦探，奥秘天使！',
  transformShadow: '用神秘与秘密将一切包裹——奥秘·暗影天使！',
  transformPlatinumOnly: '照亮真实的白银之光——奥秘天使。（暗影形态待补充✦）',
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function pickRandom(list, lastRef) {
  if (!Array.isArray(list) || list.length === 0) return ''
  if (list.length === 1) return list[0]
  let idx = Math.floor(Math.random() * list.length)
  if (idx === lastRef.value) idx = (idx + 1) % list.length
  lastRef.value = idx
  return list[idx]
}

function normalizeState(st) {
  if (st === 'casting' || st === 'awaiting' || st === 'done' || st === 'error') return st
  return 'idle'
}

export function createMascot({ assets, prefs, settingsPanel, sfx }) {
  let disposed = false
  const hasShadow = Boolean(
    assets?.mascotHasShadow
    && assets?.mascotShadowIdle
    && assets?.mascotShadowCasting
    && assets?.mascotShadowHappy
    && assets?.mascotShadowDrag,
  )

  const timers = new Set()
  function setTimer(fn, ms) {
    const id = window.setTimeout(() => {
      timers.delete(id)
      if (!disposed) fn()
    }, ms)
    timers.add(id)
    return id
  }
  function clearTimer(id) {
    if (!id) return 0
    window.clearTimeout(id)
    timers.delete(id)
    return 0
  }

  // Runtime state
  let currentStatus = 'idle'
  let activeForm = 'platinum'
  let isDragging = false
  let isHovering = false
  let isPeek = false
  let posX = 0
  let posY = 0
  let manualHoldUntil = 0
  let lastPatTime = 0
  let comboCount = 0
  let lastLineIdx = { value: -1 }
  let poseOverride = '' // 'happy' | 'drag' | ''

  // Timer slots
  let revertTimer = 0
  let happyTimer = 0
  let patTimer = 0
  let burstTimer = 0
  let bubbleTimer = 0
  let landingTimer = 0
  let ringOpenTimer = 0
  let ringCloseTimer = 0
  let comboResetTimer = 0

  // Drag tracking
  let pointerId = null
  let dragStartX = 0
  let dragStartY = 0
  let dragOriginX = 0
  let dragOriginY = 0
  let lastMoveX = 0
  let lastMoveT = 0
  let dragMoved = false
  let tiltDeg = 0
  let dragRafId = 0

  // DOM structure
  const root = document.createElement('div')
  root.className = 'ruruka-mascot'
  root.dataset.rurukaOwned = 'true'
  root.dataset.rurukaMascot = 'true'
  root.dataset.form = 'platinum'
  root.dataset.status = 'idle'
  root.dataset.pose = 'idle'
  root.hidden = true

  const bodyEl = document.createElement('div')
  bodyEl.className = 'ruruka-mascot-body'
  bodyEl.setAttribute('role', 'button')
  bodyEl.setAttribute('tabindex', '0')
  bodyEl.setAttribute('aria-label', '森亚露露卡看板娘（单击互动，悬停显示快捷环，拖动换位）')

  const aura = document.createElement('div')
  aura.className = 'ruruka-mascot-aura'
  aura.setAttribute('aria-hidden', 'true')

  const burst = document.createElement('div')
  burst.className = 'ruruka-mascot-burst'
  burst.setAttribute('aria-hidden', 'true')

  const bell = document.createElement('div')
  bell.className = 'ruruka-mascot-bell'
  bell.setAttribute('aria-hidden', 'true')

  const stage = document.createElement('div')
  stage.className = 'ruruka-mascot-stage'

  const tiltWrap = document.createElement('div')
  tiltWrap.className = 'ruruka-mascot-tilt'

  const sprite = document.createElement('img')
  sprite.className = 'ruruka-mascot-sprite'
  sprite.alt = '森亚露露卡 Q 版看板娘'
  sprite.decoding = 'async'
  sprite.draggable = false

  const sparksLayer = document.createElement('div')
  sparksLayer.className = 'ruruka-mascot-sparks'
  sparksLayer.setAttribute('aria-hidden', 'true')

  const bubble = document.createElement('div')
  bubble.className = 'ruruka-mascot-bubble'
  bubble.setAttribute('aria-live', 'polite')

  const ring = document.createElement('div')
  ring.className = 'ruruka-mascot-ring'
  ring.innerHTML = `
    <button type="button" class="ruruka-mascot-ring-btn" data-rk-act="transform" title="变身（奥秘天使 ↔ 暗影天使）" aria-label="触发变身">✦</button>
    <button type="button" class="ruruka-mascot-ring-btn" data-rk-act="settings" title="打开主题设置" aria-label="打开主题设置">⚙</button>
    <button type="button" class="ruruka-mascot-ring-btn" data-rk-act="edition" title="切换漫画刊号" aria-label="切换漫画刊号">☾</button>
    <button type="button" class="ruruka-mascot-ring-btn" data-rk-act="focus" title="专注阅读模式" aria-label="切换专注阅读模式">✧</button>
  `

  tiltWrap.append(sprite)
  stage.append(tiltWrap)
  bodyEl.append(aura, burst, stage, bell, sparksLayer)
  root.append(bodyEl, bubble, ring)
  if (document.body) document.body.append(root)

  function spriteFor(form, pose) {
    const useShadow = form === 'shadow' && hasShadow
    if (useShadow) {
      if (pose === 'casting') return assets.mascotShadowCasting
      if (pose === 'happy') return assets.mascotShadowHappy
      if (pose === 'drag') return assets.mascotShadowDrag
      return assets.mascotShadowIdle
    }
    if (pose === 'casting') return assets.mascotPlatinumCasting
    if (pose === 'happy') return assets.mascotPlatinumHappy
    if (pose === 'drag') return assets.mascotPlatinumDrag
    return assets.mascotPlatinumIdle
  }

  function desiredPose() {
    if (isDragging || poseOverride === 'drag') return 'drag'
    if (poseOverride === 'happy') return 'happy'
    if (currentStatus === 'casting') return 'casting'
    if (currentStatus === 'done') return 'happy'
    return 'idle'
  }

  function applyVisuals() {
    const pose = desiredPose()
    const effectiveForm = (activeForm === 'shadow' && hasShadow) ? 'shadow' : 'platinum'
    root.dataset.form = effectiveForm
    root.dataset.status = currentStatus
    root.dataset.pose = pose
    const nextSrc = spriteFor(effectiveForm, pose)
    if (nextSrc && sprite.src !== nextSrc) sprite.src = nextSrc
    root.classList.toggle('is-peek', isPeek)
    root.classList.toggle('is-peek-hover', isPeek && isHovering)
  }

  function viewport() {
    return {
      w: window.innerWidth || 1280,
      h: window.innerHeight || 800,
    }
  }

  function updateEdgeFlips() {
    const { w } = viewport()
    const nearLeft = posX < 120
    const nearTop = posY < 110
    ring.classList.toggle('is-flip-right', nearLeft)
    ring.classList.toggle('is-flip-down', nearTop)
    bubble.classList.toggle('is-align-left', posX < 150 || (w - posX < 90 && nearLeft))
    bubble.classList.toggle('is-below', nearTop)
  }

  function applyPosition() {
    const { w, h } = viewport()
    if (isPeek) {
      posX = Math.max(EDGE_MARGIN, w - MASCOT_SIZE)
    } else {
      posX = clamp(posX, EDGE_MARGIN, Math.max(EDGE_MARGIN, w - MASCOT_SIZE - EDGE_MARGIN))
    }
    posY = clamp(posY, TOP_SAFE_MARGIN, Math.max(TOP_SAFE_MARGIN, h - MASCOT_SIZE - EDGE_MARGIN))
    root.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`
    updateEdgeFlips()
  }

  function loadPosition() {
    const { w, h } = viewport()
    let loaded = false
    try {
      const raw = window.localStorage?.getItem(MASCOT_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          posX = parsed.x
          posY = parsed.y
          isPeek = Boolean(parsed.peek)
          loaded = true
        }
      }
    } catch { /* ignore storage errors */ }
    if (!loaded) {
      posX = w - MASCOT_SIZE - 18
      posY = h - MASCOT_SIZE - 18
      isPeek = false
    }
    applyPosition()
  }

  function savePosition() {
    try {
      window.localStorage?.setItem(MASCOT_STORAGE_KEY, JSON.stringify({
        x: Math.round(posX),
        y: Math.round(posY),
        peek: Boolean(isPeek),
      }))
    } catch { /* ignore quota */ }
  }

  function say(text, duration = 2600) {
    if (!text || disposed) return
    bubble.textContent = text
    bubble.classList.add('is-visible')
    updateEdgeFlips()
    bubbleTimer = clearTimer(bubbleTimer)
    bubbleTimer = setTimer(() => {
      bubble.classList.remove('is-visible')
    }, duration)
  }

  function spawnSparks(count = 6) {
    const isShadow = activeForm === 'shadow' && hasShadow
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span')
      sp.className = 'ruruka-mascot-spark'
      const roll = Math.random()
      if (roll < 0.22) {
        sp.classList.add('is-ice')
        sp.innerHTML = SVG_ICE_CREAM
      } else if (roll < 0.56) {
        sp.innerHTML = SVG_DIAMOND_STAR
      } else if (isShadow) {
        sp.classList.add('is-bat')
        sp.textContent = '✦'
      } else {
        sp.classList.add('is-petal')
      }
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
      const dist = 34 + Math.random() * 28
      const dx = Math.round(Math.cos(angle) * dist)
      const dy = Math.round(Math.sin(angle) * dist - 14)
      const dr = Math.round((Math.random() - 0.5) * 200)
      sp.style.setProperty('--dx', `${dx}px`)
      sp.style.setProperty('--dy', `${dy}px`)
      sp.style.setProperty('--dr', `${dr}deg`)
      sparksLayer.append(sp)
      setTimer(() => sp.remove(), 680)
    }
  }

  function triggerBurst() {
    burst.classList.remove('is-burst')
    burstTimer = clearTimer(burstTimer)
    // Force reflow restart safely when available
    try { void burst.offsetWidth } catch { /* mock DOM */ }
    burst.classList.add('is-burst')
    burstTimer = setTimer(() => {
      burst.classList.remove('is-burst')
    }, 580)
  }

  function triggerPatBounce() {
    stage.classList.remove('is-patted')
    patTimer = clearTimer(patTimer)
    try { void stage.offsetWidth } catch { /* mock DOM */ }
    stage.classList.add('is-patted')
    patTimer = setTimer(() => {
      stage.classList.remove('is-patted')
    }, 400)
  }

  function triggerCelebrate(ms = 3000) {
    poseOverride = 'happy'
    stage.classList.remove('is-celebrate')
    happyTimer = clearTimer(happyTimer)
    try { void stage.offsetWidth } catch { /* mock DOM */ }
    stage.classList.add('is-celebrate')
    applyVisuals()
    happyTimer = setTimer(() => {
      stage.classList.remove('is-celebrate')
      if (poseOverride === 'happy') poseOverride = ''
      applyVisuals()
    }, ms)
  }

  function setFormWithEffect(nextForm, { sayLine = true, speakText = '' } = {}) {
    const resolved = (nextForm === 'shadow' && hasShadow) ? 'shadow' : 'platinum'
    const changed = resolved !== activeForm
    activeForm = resolved
    applyVisuals()
    if (changed || speakText) {
      triggerBurst()
      spawnSparks(7)
      if (sayLine) {
        const line = speakText || (resolved === 'shadow' ? DIALOGUE.transformShadow : DIALOGUE.transformPlatinum)
        say(line, 2900)
      }
    }
  }

  function reconcileFormForMode() {
    const p = prefs.getSnapshot()
    const mode = p.mascotTransformMode || 'auto'
    if (mode === 'platinum') {
      revertTimer = clearTimer(revertTimer)
      if (activeForm !== 'platinum') setFormWithEffect('platinum', { sayLine: false })
      return
    }
    if (mode === 'shadow') {
      revertTimer = clearTimer(revertTimer)
      const target = hasShadow ? 'shadow' : 'platinum'
      if (activeForm !== target) setFormWithEffect(target, { sayLine: false })
      return
    }
    if (mode === 'manual') {
      revertTimer = clearTimer(revertTimer)
      const saved = (p.mascotForm === 'shadow' && hasShadow) ? 'shadow' : 'platinum'
      if (activeForm !== saved) setFormWithEffect(saved, { sayLine: false })
      return
    }
    // 'auto' combat transformation mode
    const now = Date.now()
    const inCombat = currentStatus === 'casting' || currentStatus === 'awaiting'
    if (inCombat) {
      revertTimer = clearTimer(revertTimer)
      if (hasShadow && activeForm !== 'shadow' && now >= manualHoldUntil) {
        setFormWithEffect('shadow', { sayLine: true, speakText: DIALOGUE.transformShadow })
      }
    } else if (activeForm === 'shadow' && now >= manualHoldUntil && !revertTimer) {
      revertTimer = setTimer(() => {
        revertTimer = 0
        if (prefs.getSnapshot().mascotTransformMode !== 'auto') return
        if (currentStatus === 'casting' || currentStatus === 'awaiting') return
        if (Date.now() < manualHoldUntil) return
        setFormWithEffect('platinum', { sayLine: true, speakText: DIALOGUE.transformPlatinum })
      }, REVERT_DELAY_MS)
    }
  }

  function syncStatus(nextState) {
    if (disposed) return
    const normalized = normalizeState(nextState)
    const prev = currentStatus
    currentStatus = normalized
    if (prev !== normalized) {
      if (normalized === 'casting' && !root.hidden) {
        say(pickRandom(DIALOGUE.casting, lastLineIdx), 2400)
      } else if (normalized === 'awaiting' && !root.hidden) {
        say(pickRandom(DIALOGUE.awaiting, lastLineIdx), 3000)
      } else if ((prev === 'casting' || prev === 'awaiting') && normalized === 'done' && !root.hidden) {
        triggerCelebrate(3200)
        spawnSparks(6)
        say(pickRandom(DIALOGUE.done, lastLineIdx), 2900)
      } else if (normalized === 'error' && !root.hidden) {
        say(pickRandom(DIALOGUE.error, lastLineIdx), 2600)
      }
    }
    reconcileFormForMode()
    applyVisuals()
  }

  function triggerTransform() {
    if (disposed) return
    sfx?.play('theme-toggle')
    const p = prefs.getSnapshot()
    if (!hasShadow) {
      triggerBurst()
      spawnSparks(8)
      triggerCelebrate(1400)
      say(DIALOGUE.transformPlatinumOnly, 2900)
      return
    }
    const nextForm = activeForm === 'shadow' ? 'platinum' : 'shadow'
    if (p.mascotTransformMode === 'manual') {
      prefs.update({ mascotForm: nextForm })
    } else if (p.mascotTransformMode === 'auto') {
      manualHoldUntil = Date.now() + MANUAL_HOLD_MS
    }
    setFormWithEffect(nextForm, { sayLine: true })
  }

  function triggerKeywordBurst() {
    if (disposed || root.hidden) return
    triggerBurst()
    spawnSparks(9)
    triggerCelebrate(1800)
    const line = (activeForm === 'shadow' && hasShadow)
      ? DIALOGUE.transformShadow
      : DIALOGUE.transformPlatinum
    say(line, 3000)
  }

  function handlePat() {
    const now = Date.now()
    if (now - lastPatTime < 600) return
    lastPatTime = now
    comboCount += 1
    comboResetTimer = clearTimer(comboResetTimer)
    comboResetTimer = setTimer(() => { comboCount = 0 }, 2400)
    sfx?.play('ui-click')
    triggerPatBounce()
    if (comboCount >= 5) {
      comboCount = 0
      triggerBurst()
      spawnSparks(9)
      say(pickRandom(DIALOGUE.comboLines, lastLineIdx), 3000)
      return
    }
    spawnSparks(5)
    say(pickRandom(DIALOGUE.idlePats, lastLineIdx), 2500)
  }

  // Hover radial menu handlers
  const openRing = () => {
    isHovering = true
    ringCloseTimer = clearTimer(ringCloseTimer)
    if (isPeek) applyVisuals()
    if (ringOpenTimer || root.classList.contains('is-ring-open')) return
    ringOpenTimer = setTimer(() => {
      ringOpenTimer = 0
      if (!isDragging && isHovering) {
        updateEdgeFlips()
        root.classList.add('is-ring-open')
        if (isPeek) say(pickRandom(DIALOGUE.peek, lastLineIdx), 2000)
      }
    }, 220)
  }
  const closeRing = () => {
    isHovering = false
    ringOpenTimer = clearTimer(ringOpenTimer)
    ringCloseTimer = clearTimer(ringCloseTimer)
    ringCloseTimer = setTimer(() => {
      ringCloseTimer = 0
      if (!isHovering) {
        root.classList.remove('is-ring-open')
        if (isPeek) applyVisuals()
      }
    }, 260)
  }

  const onPointerEnter = () => openRing()
  const onPointerLeave = () => closeRing()

  const onRingClick = (e) => {
    const btn = e.target?.closest?.('[data-rk-act]')
    if (!btn) return
    e.stopPropagation()
    const act = btn.getAttribute('data-rk-act')
    if (act === 'transform') {
      triggerTransform()
    } else if (act === 'settings') {
      settingsPanel?.toggleOpen?.()
    } else if (act === 'edition') {
      settingsPanel?.cycleEdition?.()
    } else if (act === 'focus') {
      prefs.update({ focusMode: !prefs.getSnapshot().focusMode })
      sfx?.play('panel-toggle')
    }
  }

  const onPointerDown = (e) => {
    if (e.button !== 0 || disposed) return
    pointerId = e.pointerId
    dragStartX = e.clientX
    dragStartY = e.clientY
    dragOriginX = posX
    dragOriginY = posY
    lastMoveX = e.clientX
    lastMoveT = (typeof performance !== 'undefined' ? performance.now() : Date.now())
    dragMoved = false
    tiltDeg = 0
    try { bodyEl.setPointerCapture?.(pointerId) } catch { /* ignore */ }
  }

  const onPointerMove = (e) => {
    if (pointerId === null || e.pointerId !== pointerId || disposed) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    if (!dragMoved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      dragMoved = true
      isDragging = true
      isPeek = false
      poseOverride = 'drag'
      root.classList.add('is-dragging')
      root.classList.remove('is-ring-open')
      applyVisuals()
      say(pickRandom(DIALOGUE.drag, lastLineIdx), 2000)
    }
    if (!dragMoved) return
    const nowT = (typeof performance !== 'undefined' ? performance.now() : Date.now())
    const dt = Math.max(8, nowT - lastMoveT)
    const vx = (e.clientX - lastMoveX) / dt * 16
    lastMoveX = e.clientX
    lastMoveT = nowT
    tiltDeg = clamp(-vx * 1.15, -24, 24)
    posX = dragOriginX + dx
    posY = dragOriginY + dy
    if (!dragRafId) {
      dragRafId = window.requestAnimationFrame(() => {
        dragRafId = 0
        if (disposed) return
        tiltWrap.style.setProperty('--rk-tilt', `${tiltDeg.toFixed(1)}deg`)
        applyPosition()
      })
    }
  }

  const onPointerUp = (e) => {
    if (pointerId === null || e.pointerId !== pointerId) return
    try { bodyEl.releasePointerCapture?.(pointerId) } catch { /* ignore */ }
    pointerId = null
    if (dragRafId) {
      window.cancelAnimationFrame(dragRafId)
      dragRafId = 0
    }
    if (!dragMoved) {
      handlePat()
      return
    }
    isDragging = false
    poseOverride = ''
    root.classList.remove('is-dragging')
    tiltWrap.style.setProperty('--rk-tilt', '0deg')

    const { w } = viewport()
    if (w - (posX + MASCOT_SIZE) < PEEK_SNAP_THRESHOLD) {
      isPeek = true
      say(pickRandom(DIALOGUE.peek, lastLineIdx), 2200)
    } else {
      isPeek = false
    }
    applyPosition()
    savePosition()
    applyVisuals()

    stage.classList.remove('is-landing')
    landingTimer = clearTimer(landingTimer)
    try { void stage.offsetWidth } catch { /* mock DOM */ }
    stage.classList.add('is-landing')
    landingTimer = setTimer(() => stage.classList.remove('is-landing'), 380)
  }

  const onContextMenu = (e) => {
    e.preventDefault()
    settingsPanel?.toggleOpen?.()
  }

  const onDblClick = (e) => {
    e.preventDefault()
    settingsPanel?.toggleOpen?.()
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handlePat()
    }
  }

  const onResize = () => {
    if (disposed) return
    applyPosition()
  }

  function sync() {
    if (disposed) return
    const p = prefs.getSnapshot()
    const visible = p.preset !== 'native' && !p.focusMode && p.launcherMode === 'mascot'
    root.hidden = !visible
    if (visible) {
      applyPosition()
      reconcileFormForMode()
      applyVisuals()
    } else {
      root.classList.remove('is-ring-open')
      bubble.classList.remove('is-visible')
    }
  }

  root.addEventListener('pointerenter', onPointerEnter)
  root.addEventListener('pointerleave', onPointerLeave)
  ring.addEventListener('click', onRingClick)
  bodyEl.addEventListener('pointerdown', onPointerDown)
  bodyEl.addEventListener('pointermove', onPointerMove)
  bodyEl.addEventListener('pointerup', onPointerUp)
  bodyEl.addEventListener('pointercancel', onPointerUp)
  bodyEl.addEventListener('contextmenu', onContextMenu)
  bodyEl.addEventListener('dblclick', onDblClick)
  bodyEl.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', onResize, { passive: true })

  loadPosition()
  syncStatus(prefs.runtime.globalSessionState || 'idle')
  sync()

  function dispose() {
    if (disposed) return
    disposed = true
    if (dragRafId) {
      window.cancelAnimationFrame(dragRafId)
      dragRafId = 0
    }
    for (const id of [...timers]) window.clearTimeout(id)
    timers.clear()
    root.removeEventListener('pointerenter', onPointerEnter)
    root.removeEventListener('pointerleave', onPointerLeave)
    ring.removeEventListener('click', onRingClick)
    bodyEl.removeEventListener('pointerdown', onPointerDown)
    bodyEl.removeEventListener('pointermove', onPointerMove)
    bodyEl.removeEventListener('pointerup', onPointerUp)
    bodyEl.removeEventListener('pointercancel', onPointerUp)
    bodyEl.removeEventListener('contextmenu', onContextMenu)
    bodyEl.removeEventListener('dblclick', onDblClick)
    bodyEl.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('resize', onResize)
    root.remove()
  }

  return { sync, syncStatus, triggerTransform, triggerKeywordBurst, dispose }
}
