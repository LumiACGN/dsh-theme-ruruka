/**
 * 3-Layer Depth-of-Field Magical-Girl Floating Particle Engine (Canvas 2D).
 *   - Mounted strictly INSIDE [class*='centerCol'] so it never overlaps sidebar.
 *   - Far layer  (8): softly glowing bokeh mana orbs gently rising upward/diagonally.
 *   - Mid layer (12): sakura petals, pure-white angel feathers, hearts, faceted
 *                     soul-gem crystals, and fluttering translucent silk ribbons.
 *   - Near layer (3): soft-focus large sakura petals / bokeh halos drifting along
 *                     outer margins for subtle cinematic depth without obscuring text.
 *   - Dedicated burst pool (24): click heart/petal/sparkle bursts & magic-keyword casts.
 *   - Auto-pauses on panelPage, subTab, focusMode, !particlesEnabled, or hidden tab.
 */

export function createParticles({ prefs }) {
  let disposed = false
  let rafId = 0
  let lastTime = 0
  let width = 0
  let height = 0
  let tier = 0
  let boost = 0
  const frameSamples = []

  const FAR_COUNT = 8
  const MID_COUNT = 12
  const NEAR_COUNT = 3
  const AMBIENT_MAX = FAR_COUNT + MID_COUNT + NEAR_COUNT // 23
  const BURST_MAX = 24

  const canvas = document.createElement('canvas')
  canvas.className = 'ruruka-particles-canvas'
  canvas.dataset.rurukaOwned = 'true'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext ? canvas.getContext('2d') : null

  if (!ctx || !document.body) {
    return {
      element: canvas,
      mountInto() {},
      sync() {},
      burst() {},
      triggerMagicCast() {},
      dispose() { canvas.remove() },
    }
  }
  document.body.append(canvas)

  const ambientPool = new Array(AMBIENT_MAX)
  for (let i = 0; i < AMBIENT_MAX; i++) {
    const layer = i < FAR_COUNT ? 0 : (i < FAR_COUNT + MID_COUNT ? 1 : 2)
    ambientPool[i] = {
      layer,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      rot: 0,
      vrot: 0,
      tumble: 0,
      vtumble: 0,
      swayAmp: 12,
      swayFreq: 1,
      phase: 0,
      alphaBase: 0.5,
      kind: 'orb',
      colorIdx: 0,
    }
  }

  const burstPool = new Array(BURST_MAX)
  for (let i = 0; i < BURST_MAX; i++) {
    burstPool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 5,
      life: 0,
      maxLife: 1.4,
      rot: 0,
      vrot: 0,
      kind: 'heart',
      colorIdx: 0,
      gravity: 24,
    }
  }
  let burstCursor = 0

  function reducedMotion() {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  }

  function isDark() {
    return prefs.runtime.edition === 'gothic'
  }

  function palette() {
    if (isDark()) {
      return {
        sakura: '255, 148, 198',
        rose: '224, 92, 162',
        purple: '179, 157, 219',
        blue: '129, 212, 250',
        pearl: '225, 245, 254',
        gold: '255, 224, 130',
        featherStroke: '179, 157, 219',
        glow: 'rgba(179, 157, 219, 0.55)',
      }
    }
    return {
      sakura: '255, 183, 213',
      rose: '236, 114, 168',
      purple: '164, 122, 224',
      blue: '154, 196, 240',
      pearl: '255, 253, 249',
      gold: '232, 186, 86',
      featherStroke: '164, 130, 212',
      glow: 'rgba(236, 114, 168, 0.25)',
    }
  }

  function pickMidKind() {
    const r = Math.random()
    if (r < 0.30) return 'petal'
    if (r < 0.55) return 'feather'
    if (r < 0.75) return 'heart'
    if (r < 0.90) return 'gem'
    return 'ribbon'
  }

  function pickMarginX() {
    const w = Math.max(width, 320)
    const onLeft = Math.random() < 0.5
    return onLeft ? Math.random() * w * 0.22 : w * (0.78 + Math.random() * 0.22)
  }

  function resetAmbient(pt, randomY = false) {
    const w = Math.max(width, 320)
    const h = Math.max(height, 320)
    pt.phase = Math.random() * Math.PI * 2
    pt.rot = Math.random() * Math.PI * 2
    pt.tumble = Math.random() * Math.PI * 2

    if (pt.layer === 0) {
      // Far layer: softly glowing rising mana orbs
      pt.kind = 'orb'
      pt.x = Math.random() * w
      pt.y = randomY ? Math.random() * h : h + 12 + Math.random() * 32
      pt.vx = -4 + Math.random() * 10
      pt.vy = -(5 + Math.random() * 8)
      pt.size = 2.2 + Math.random() * 2.0
      pt.vrot = 0
      pt.vtumble = 0
      pt.swayAmp = 6 + Math.random() * 8
      pt.swayFreq = 0.35 + Math.random() * 0.35
      pt.alphaBase = 0.22 + Math.random() * 0.18
      pt.colorIdx = Math.floor(Math.random() * 3)
    } else if (pt.layer === 1) {
      // Mid layer: sakura petals, angel feathers, hearts, soul-gems, silk ribbons
      pt.kind = pickMidKind()
      pt.x = Math.random() * w
      pt.y = randomY ? Math.random() * h : -(22 + Math.random() * 36)
      pt.vx = (Math.random() - 0.5) * 8
      pt.swayAmp = pt.kind === 'feather' ? (22 + Math.random() * 18) : (12 + Math.random() * 16)
      pt.swayFreq = pt.kind === 'feather' ? (0.55 + Math.random() * 0.4) : (0.75 + Math.random() * 0.55)
      if (pt.kind === 'feather') {
        pt.size = 10 + Math.random() * 4.5
        pt.vy = 11 + Math.random() * 8
        pt.vrot = (Math.random() - 0.5) * 0.45
        pt.vtumble = 0.8 + Math.random() * 0.7
        pt.alphaBase = 0.68 + Math.random() * 0.2
      } else if (pt.kind === 'petal') {
        pt.size = 6.5 + Math.random() * 3.5
        pt.vy = 16 + Math.random() * 11
        pt.vrot = (Math.random() - 0.5) * 1.15
        pt.vtumble = 1.4 + Math.random() * 1.1
        pt.alphaBase = 0.58 + Math.random() * 0.24
      } else if (pt.kind === 'heart') {
        pt.size = 5.4 + Math.random() * 2.8
        pt.vy = 13 + Math.random() * 9
        pt.vrot = (Math.random() - 0.5) * 0.65
        pt.vtumble = 0.9 + Math.random() * 0.7
        pt.alphaBase = 0.52 + Math.random() * 0.22
      } else if (pt.kind === 'gem') {
        pt.size = 5.8 + Math.random() * 2.8
        pt.vy = 12 + Math.random() * 9
        pt.vrot = (Math.random() - 0.5) * 0.9
        pt.vtumble = 1.3 + Math.random() * 0.8
        pt.alphaBase = 0.54 + Math.random() * 0.22
      } else {
        pt.size = 10 + Math.random() * 4.5
        pt.vy = 14 + Math.random() * 9
        pt.vrot = (Math.random() - 0.5) * 0.75
        pt.vtumble = 1.2 + Math.random() * 0.9
        pt.alphaBase = 0.44 + Math.random() * 0.2
      }
      pt.colorIdx = Math.floor(Math.random() * 4)
    } else {
      // Near layer: large soft-focus blurred petals / bokeh halos along outer margins
      pt.kind = Math.random() < 0.7 ? 'near-petal' : 'near-bokeh'
      pt.x = pickMarginX()
      pt.y = randomY ? Math.random() * h : -(36 + Math.random() * 48)
      pt.vx = (Math.random() - 0.5) * 10
      pt.vy = 36 + Math.random() * 18
      pt.size = 18 + Math.random() * 6
      pt.vrot = (Math.random() - 0.5) * 0.85
      pt.vtumble = 0.9 + Math.random() * 0.7
      pt.swayAmp = 16 + Math.random() * 14
      pt.swayFreq = 0.6 + Math.random() * 0.4
      pt.alphaBase = pt.kind === 'near-bokeh' ? (0.14 + Math.random() * 0.08) : (0.24 + Math.random() * 0.12)
      pt.colorIdx = Math.floor(Math.random() * 3)
    }
  }

  function resize() {
    const r = canvas.getBoundingClientRect?.()
    width = (r && r.width > 0 ? r.width : (window.innerWidth || 1280))
    height = (r && r.height > 0 ? r.height : (window.innerHeight || 720))
    const dpr = Math.min(window.devicePixelRatio || 1, tier >= 1 ? 1.5 : 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function edgeFade(y, isRising) {
    const h = Math.max(height, 1)
    const yn = y / h
    if (isRising) {
      const fadeIn = Math.min(1, Math.max(0, (1.06 - yn) / 0.16))
      const fadeOut = Math.min(1, Math.max(0, yn / 0.14))
      return fadeIn * fadeOut
    }
    const fadeIn = Math.min(1, Math.max(0, (yn + 0.05) / 0.14))
    const fadeOut = Math.min(1, Math.max(0, (1 - yn) / 0.20))
    return fadeIn * fadeOut
  }

  function drawBokehOrb(x, y, r, rgb, alpha) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8)
    grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`)
    grad.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.42).toFixed(3)})`)
    grad.addColorStop(1, `rgba(${rgb}, 0)`)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(x, y, r * 2.8, 0, Math.PI * 2)
    ctx.fill()
  }

  function drawSakuraPetal(r, rgb, strokeRgb, alpha, soft = false) {
    const layers = soft ? [1.38, 1.12, 0.88] : [1]
    for (const s of layers) {
      const a = soft ? alpha * (s > 1.2 ? 0.24 : s > 1 ? 0.36 : 0.46) : alpha
      ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`
      ctx.beginPath()
      const rs = r * s
      ctx.moveTo(0, rs * 0.92)
      ctx.bezierCurveTo(-rs * 0.95, rs * 0.35, -rs * 0.92, -rs * 0.82, -rs * 0.2, -rs * 0.92)
      ctx.lineTo(0, -rs * 0.62)
      ctx.lineTo(rs * 0.2, -rs * 0.92)
      ctx.bezierCurveTo(rs * 0.92, -rs * 0.82, rs * 0.95, rs * 0.35, 0, rs * 0.92)
      ctx.closePath()
      ctx.fill()
    }
    if (!soft) {
      ctx.strokeStyle = `rgba(${strokeRgb}, ${(alpha * 0.42).toFixed(3)})`
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.moveTo(0, r * 0.72)
      ctx.quadraticCurveTo(0, 0, 0, -r * 0.46)
      ctx.stroke()
    }
  }

  function drawAngelFeather(r, fillRgb, strokeRgb, alpha) {
    ctx.fillStyle = `rgba(${fillRgb}, ${alpha.toFixed(3)})`
    ctx.strokeStyle = `rgba(${strokeRgb}, ${(alpha * (isDark() ? 0.38 : 0.52)).toFixed(3)})`
    ctx.lineWidth = 0.9
    ctx.lineJoin = 'round'

    ctx.beginPath()
    ctx.moveTo(0, r * 1.15)
    ctx.bezierCurveTo(-r * 0.52, r * 0.55, -r * 0.62, -r * 0.32, -r * 0.14, -r * 1.05)
    ctx.quadraticCurveTo(0, -r * 1.26, r * 0.18, -r * 1.02)
    ctx.bezierCurveTo(r * 0.58, -r * 0.38, r * 0.48, r * 0.28, r * 0.22, r * 0.56)
    ctx.lineTo(r * 0.34, r * 0.62)
    ctx.bezierCurveTo(r * 0.24, r * 0.88, r * 0.12, r * 1.04, 0, r * 1.15)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Slender central quill curve
    ctx.strokeStyle = `rgba(${strokeRgb}, ${(alpha * (isDark() ? 0.48 : 0.56)).toFixed(3)})`
    ctx.lineWidth = 0.8
    ctx.beginPath()
    ctx.moveTo(0, r * 1.32)
    ctx.quadraticCurveTo(r * 0.08, 0, -r * 0.03, -r * 0.92)
    ctx.stroke()
  }

  function drawHeart(r, rgb, alpha) {
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.moveTo(0, r * 0.72)
    ctx.bezierCurveTo(-r * 1.15, -r * 0.10, -r * 0.85, -r * 1.08, 0, -r * 0.38)
    ctx.bezierCurveTo(r * 0.85, -r * 1.08, r * 1.15, -r * 0.10, 0, r * 0.72)
    ctx.closePath()
    ctx.fill()
    // Glossy pearl specular dot
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.68).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(-r * 0.34, -r * 0.34, r * 0.18, 0, Math.PI * 2)
    ctx.fill()
  }

  function drawSoulGem(r, rgb, goldRgb, alpha, glint) {
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.25)
    ctx.lineTo(r * 0.72, -r * 0.15)
    ctx.lineTo(0, r * 1.25)
    ctx.lineTo(-r * 0.72, -r * 0.15)
    ctx.closePath()
    ctx.fill()

    // Upper luminous facet
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * (0.35 + 0.35 * glint)).toFixed(3)})`
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.25)
    ctx.lineTo(r * 0.42, -r * 0.18)
    ctx.lineTo(0, r * 0.25)
    ctx.lineTo(-r * 0.42, -r * 0.18)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = `rgba(${goldRgb}, ${(alpha * 0.72).toFixed(3)})`
    ctx.lineWidth = 0.85
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.25)
    ctx.lineTo(r * 0.72, -r * 0.15)
    ctx.lineTo(0, r * 1.25)
    ctx.lineTo(-r * 0.72, -r * 0.15)
    ctx.closePath()
    ctx.stroke()
  }

  function drawRibbon(r, rgb, alpha) {
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.moveTo(-r * 0.95, -r * 0.18)
    ctx.bezierCurveTo(-r * 0.35, -r * 0.56, r * 0.35, r * 0.28, r * 0.95, -r * 0.14)
    ctx.lineTo(r * 0.86, r * 0.22)
    ctx.bezierCurveTo(r * 0.28, r * 0.62, -r * 0.35, -r * 0.22, -r * 0.98, r * 0.16)
    ctx.closePath()
    ctx.fill()
  }

  function drawFourStar(r, rgb, alpha) {
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.4)
    ctx.quadraticCurveTo(0, 0, r * 1.4, 0)
    ctx.quadraticCurveTo(0, 0, 0, r * 1.4)
    ctx.quadraticCurveTo(0, 0, -r * 1.4, 0)
    ctx.quadraticCurveTo(0, 0, 0, -r * 1.4)
    ctx.closePath()
    ctx.fill()
  }

  function shouldRun() {
    const p = prefs.getSnapshot()
    return !disposed && p.particlesEnabled && !p.focusMode && !prefs.runtime.panelPage && !prefs.runtime.subTab
  }

  function renderFrame(dt) {
    const pal = palette()
    const dark = isDark()
    const nowS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001
    ctx.clearRect(0, 0, width, height)

    if (boost > 0.002) {
      boost = Math.max(0, boost * Math.exp(-dt * 1.15))
    } else {
      boost = 0
    }
    const speedMul = 1 + boost * 1.4

    const farLim = tier >= 2 ? 4 : (tier === 1 ? 6 : FAR_COUNT)
    const midLim = tier >= 2 ? 6 : (tier === 1 ? 8 : MID_COUNT)
    const nearLim = tier >= 2 ? 2 : (tier === 1 ? 2 : NEAR_COUNT)

    for (let i = 0; i < AMBIENT_MAX; i++) {
      const pt = ambientPool[i]
      if (pt.layer === 0 && i >= farLim) continue
      if (pt.layer === 1 && (i - FAR_COUNT) >= midLim) continue
      if (pt.layer === 2 && (i - FAR_COUNT - MID_COUNT) >= nearLim) continue

      const swayX = Math.sin(nowS * pt.swayFreq + pt.phase) * pt.swayAmp
      pt.x += (pt.vx + swayX * 0.25) * dt * speedMul
      pt.y += pt.vy * dt * speedMul
      pt.rot += pt.vrot * dt * speedMul
      pt.tumble += pt.vtumble * dt

      const isRising = pt.layer === 0
      if (isRising && pt.y < -36) resetAmbient(pt, false)
      else if (!isRising && pt.y > height + 46) resetAmbient(pt, false)
      if (pt.x < -56) pt.x = width + 36
      if (pt.x > width + 56) pt.x = -36

      const alpha = pt.alphaBase * edgeFade(pt.y, isRising)
      if (alpha <= 0.01) continue

      if (pt.layer === 0) {
        const colors = dark ? [pal.purple, pal.blue, pal.pearl] : [pal.sakura, pal.gold, pal.purple]
        drawBokehOrb(pt.x, pt.y, pt.size, colors[pt.colorIdx % colors.length], alpha)
        continue
      }

      ctx.save()
      ctx.translate(pt.x, pt.y)
      if (dark && pt.layer === 1) {
        ctx.shadowBlur = pt.kind === 'feather' ? 10 : 8
        ctx.shadowColor = pal.glow
      }
      if (pt.kind === 'near-bokeh') {
        const bCols = dark ? [pal.purple, pal.blue, pal.sakura] : [pal.sakura, pal.gold, pal.purple]
        drawBokehOrb(0, 0, pt.size * 0.65, bCols[pt.colorIdx % bCols.length], alpha)
      } else if (pt.kind === 'near-petal') {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.56 + 0.44 * Math.cos(pt.tumble))
        const pCol = dark ? [pal.sakura, pal.purple, pal.pearl][pt.colorIdx % 3] : [pal.sakura, pal.rose, pal.pearl][pt.colorIdx % 3]
        drawSakuraPetal(pt.size * 0.72, pCol, pal.featherStroke, alpha, true)
      } else if (pt.kind === 'feather') {
        const rock = Math.sin(nowS * 0.8 + pt.phase) * 0.42
        ctx.rotate(rock + pt.rot * 0.25)
        drawAngelFeather(pt.size, pal.pearl, pal.featherStroke, alpha)
      } else if (pt.kind === 'petal') {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.52 + 0.48 * Math.cos(pt.tumble))
        const pCols = dark ? [pal.sakura, pal.pearl, pal.purple, pal.rose] : [pal.sakura, pal.rose, pal.sakura, pal.pearl]
        drawSakuraPetal(pt.size, pCols[pt.colorIdx % 4], pal.rose, alpha, false)
      } else if (pt.kind === 'heart') {
        ctx.rotate(Math.sin(nowS * 1.1 + pt.phase) * 0.25)
        const hCol = dark ? [pal.sakura, pal.rose, pal.purple, pal.gold][pt.colorIdx % 4] : [pal.rose, pal.sakura, pal.rose, pal.purple][pt.colorIdx % 4]
        drawHeart(pt.size, hCol, alpha)
      } else if (pt.kind === 'gem') {
        ctx.rotate(pt.rot)
        const glint = 0.5 + 0.5 * Math.cos(pt.tumble * 2)
        const gCol = dark ? [pal.blue, pal.purple, pal.sakura, pal.gold][pt.colorIdx % 4] : [pal.purple, pal.rose, pal.blue, pal.gold][pt.colorIdx % 4]
        drawSoulGem(pt.size, gCol, pal.gold, alpha, glint)
      } else {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.65 + 0.35 * Math.cos(pt.tumble))
        const rCol = dark ? [pal.blue, pal.sakura, pal.purple, pal.gold][pt.colorIdx % 4] : [pal.sakura, pal.purple, pal.gold, pal.rose][pt.colorIdx % 4]
        drawRibbon(pt.size, rCol, alpha)
      }
      ctx.restore()
    }

    // Dedicated interactive burst pool (click bursts & magic-keyword celebratory cast)
    for (let i = 0; i < BURST_MAX; i++) {
      const bp = burstPool[i]
      if (!bp.active) continue
      bp.life += dt
      if (bp.life >= bp.maxLife) {
        bp.active = false
        continue
      }
      bp.vy += bp.gravity * dt
      bp.x += bp.vx * dt
      bp.y += bp.vy * dt
      bp.rot += bp.vrot * dt
      const t = bp.life / bp.maxLife
      const alpha = Math.min(1, t / 0.12) * Math.pow(1 - t, 1.35) * 0.85

      ctx.save()
      ctx.translate(bp.x, bp.y)
      ctx.rotate(bp.rot)
      if (dark) {
        ctx.shadowBlur = 10
        ctx.shadowColor = pal.glow
      }
      const cols = dark ? [pal.gold, pal.sakura, pal.blue, pal.pearl] : [pal.rose, pal.gold, pal.purple, pal.sakura]
      const col = cols[bp.colorIdx % cols.length]
      if (bp.kind === 'heart') drawHeart(bp.size, col, alpha)
      else if (bp.kind === 'petal') drawSakuraPetal(bp.size, col, pal.rose, alpha, false)
      else if (bp.kind === 'feather') drawAngelFeather(bp.size * 1.15, pal.pearl, pal.featherStroke, alpha)
      else drawFourStar(bp.size * 0.85, col, alpha)
      ctx.restore()
    }
  }

  function tick(now) {
    if (!shouldRun() || document.hidden || tier >= 3) { rafId = 0; return }
    if (!lastTime) lastTime = now
    const rawDt = (now - lastTime) * 0.001
    lastTime = now
    const t0 = typeof performance !== 'undefined' ? performance.now() : now
    renderFrame(Math.min(0.05, Math.max(0.001, rawDt)))
    const jsMs = (typeof performance !== 'undefined' ? performance.now() : now) - t0
    if (tier < 2) {
      frameSamples.push(jsMs)
      if (frameSamples.length >= 30) {
        const sorted = [...frameSamples].sort((a, b) => a - b)
        frameSamples.length = 0
        if (sorted[Math.floor(sorted.length * 0.95)] > 12) { tier += 1; resize() }
      }
    }
    rafId = window.requestAnimationFrame(tick)
  }

  function stopLoop() {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0 }
    lastTime = 0
  }

  function startLoop() {
    stopLoop()
    if (!shouldRun()) {
      ctx.clearRect(0, 0, width, height)
      return
    }
    if (reducedMotion()) {
      tier = 3
      renderFrame(0.016)
      return
    }
    if (tier === 3) tier = 0
    if (!document.hidden) rafId = window.requestAnimationFrame(tick)
  }

  function mountInto(container) {
    if (disposed || !container) return
    if (canvas.parentElement !== container) {
      container.append(canvas)
      resize()
    }
  }

  function spawnBurstSlot(x, y, vx, vy, size, maxLife, kind, colorIdx, gravity) {
    const bp = burstPool[burstCursor]
    burstCursor = (burstCursor + 1) % BURST_MAX
    bp.active = true
    bp.x = x
    bp.y = y
    bp.vx = vx
    bp.vy = vy
    bp.size = size
    bp.life = 0
    bp.maxLife = maxLife
    bp.rot = Math.random() * Math.PI * 2
    bp.vrot = (Math.random() - 0.5) * 3.2
    bp.kind = kind
    bp.colorIdx = colorIdx
    bp.gravity = gravity
  }

  function burst(clientX, clientY) {
    if (!shouldRun() || tier >= 3 || reducedMotion()) return
    const r = canvas.getBoundingClientRect?.()
    const lx = r ? clientX - r.left : clientX
    const ly = r ? clientY - r.top : clientY
    if (lx < 0 || ly < 0 || lx > width || ly > height) return
    const kinds = ['heart', 'petal', 'star', 'heart', 'petal', 'star', 'feather']
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.4
      const spd = 34 + Math.random() * 26
      spawnBurstSlot(lx, ly, Math.cos(a) * spd, Math.sin(a) * spd - 16, 4.8 + Math.random() * 2.4, 1.1 + Math.random() * 0.45, kinds[i], i, 32)
    }
  }

  function triggerMagicCast() {
    if (!shouldRun() || tier >= 3 || reducedMotion()) return
    boost = 1
    const w = Math.max(width, 320)
    const h = Math.max(height, 320)
    const kinds = ['heart', 'feather', 'petal', 'star', 'petal', 'heart', 'feather', 'star', 'petal', 'heart']
    for (let i = 0; i < 10; i++) {
      const bx = w * (0.12 + Math.random() * 0.76)
      const by = h - 8 - Math.random() * 34
      spawnBurstSlot(bx, by, (Math.random() - 0.5) * 28, -(58 + Math.random() * 52), 6.2 + Math.random() * 3.0, 2.2 + Math.random() * 0.9, kinds[i], i, -10)
    }
  }

  const onResize = () => { if (!disposed) { resize(); if (reducedMotion()) renderFrame(0.016) } }
  const onVis = () => { if (document.hidden) stopLoop(); else startLoop() }
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)

  resize()
  for (let i = 0; i < AMBIENT_MAX; i++) resetAmbient(ambientPool[i], true)
  startLoop()

  return {
    element: canvas,
    mountInto,
    sync() { if (!disposed) { resize(); startLoop() } },
    burst,
    triggerMagicCast,
    dispose() {
      if (disposed) return
      disposed = true
      stopLoop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      canvas.remove()
    },
  }
}
