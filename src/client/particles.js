/**
 * 3-Layer Depth-of-Field Magical-Girl Floating Particle Engine (Canvas 2D).
 *   - Mounted strictly INSIDE [class*='centerCol'] so it never overlaps sidebar.
 *   - Far layer  (16): softly glowing bokeh mana orbs gently rising upward/diagonally.
 *   - Mid layer  (28): sakura petals, pure-white angel feathers, hearts, faceted
 *                      soul-gem crystals, and fluttering translucent silk ribbons.
 *   - Near layer  (8): soft-focus large sakura petals / feathers / bokeh halos drifting
 *                      along the open flanking corridors for cinematic depth.
 *   - Dedicated burst pool (36): click heart/petal/sparkle bursts & magic-keyword casts.
 *   - Auto-pauses on panelPage, subTab, focusMode, !particlesEnabled, or hidden tab.
 */

export function createParticles({ prefs }) {
  let disposed = false
  let rafId = 0
  let lastTime = 0
  let width = 0
  let height = 0
  let pixelWidth = 0
  let pixelHeight = 0
  let currentDpr = 0
  let cachedRect = null
  let tier = 0
  let boost = 0
  const frameSamples = []
  const SPRITE_SCALE = 2
  let spriteTheme = ''
  const spriteCache = new Map()

  const FAR_COUNT = 16
  const MID_COUNT = 28
  const NEAR_COUNT = 8
  const AMBIENT_MAX = FAR_COUNT + MID_COUNT + NEAR_COUNT // 52
  const BURST_MAX = 36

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
      size: 6,
      rot: 0,
      vrot: 0,
      tumble: 0,
      vtumble: 0,
      swayAmp: 14,
      swayFreq: 1,
      phase: 0,
      alphaBase: 0.7,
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
      size: 7,
      life: 0,
      maxLife: 1.5,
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
        pearl: '230, 246, 255',
        gold: '255, 224, 130',
        featherStroke: '179, 157, 219',
        glow: 'rgba(179, 157, 219, 0.58)',
      }
    }
    return {
      sakura: '248, 150, 194',
      rose: '228, 92, 154',
      purple: '154, 108, 220',
      blue: '142, 192, 238',
      pearl: '255, 253, 249',
      gold: '224, 174, 68',
      featherStroke: '154, 108, 220',
      glow: 'rgba(228, 92, 154, 0.28)',
    }
  }

  function pickMidKind() {
    const r = Math.random()
    if (r < 0.32) return 'petal'
    if (r < 0.58) return 'feather'
    if (r < 0.78) return 'heart'
    if (r < 0.90) return 'gem'
    return 'ribbon'
  }

  function pickOpenX() {
    const w = Math.max(width, 320)
    // Concentrate 72% inside the open center viewport between left/right comic flanks
    if (Math.random() < 0.72) {
      return w * (0.16 + Math.random() * 0.68)
    }
    return Math.random() * w
  }

  function pickNearX() {
    const w = Math.max(width, 320)
    const r = Math.random()
    if (r < 0.36) return w * (0.17 + Math.random() * 0.20)
    if (r < 0.72) return w * (0.63 + Math.random() * 0.20)
    return w * (0.24 + Math.random() * 0.52)
  }

  function resetAmbient(pt, randomY = false) {
    const h = Math.max(height, 320)
    pt.phase = Math.random() * Math.PI * 2
    pt.rot = Math.random() * Math.PI * 2
    pt.tumble = Math.random() * Math.PI * 2

    if (pt.layer === 0) {
      // Far layer: softly glowing rising mana orbs
      pt.kind = 'orb'
      pt.x = pickOpenX()
      pt.y = randomY ? Math.random() * h : h + 14 + Math.random() * 34
      pt.vx = -4 + Math.random() * 10
      pt.vy = -(5.5 + Math.random() * 9)
      pt.size = 3.2 + Math.random() * 2.8
      pt.vrot = 0
      pt.vtumble = 0
      pt.swayAmp = 8 + Math.random() * 10
      pt.swayFreq = 0.38 + Math.random() * 0.36
      pt.alphaBase = 0.36 + Math.random() * 0.22
      pt.colorIdx = Math.floor(Math.random() * 3)
    } else if (pt.layer === 1) {
      // Mid layer: lush sakura petals, angel feathers, hearts, soul-gems, silk ribbons
      pt.kind = pickMidKind()
      pt.x = pickOpenX()
      pt.y = randomY ? Math.random() * h : -(26 + Math.random() * 44)
      pt.vx = (Math.random() - 0.5) * 9
      pt.swayAmp = pt.kind === 'feather' ? (24 + Math.random() * 20) : (14 + Math.random() * 18)
      pt.swayFreq = pt.kind === 'feather' ? (0.55 + Math.random() * 0.42) : (0.75 + Math.random() * 0.55)
      if (pt.kind === 'feather') {
        pt.size = 16 + Math.random() * 8
        pt.vy = 12 + Math.random() * 9
        pt.vrot = (Math.random() - 0.5) * 0.46
        pt.vtumble = 0.8 + Math.random() * 0.7
        pt.alphaBase = 0.80 + Math.random() * 0.16
      } else if (pt.kind === 'petal') {
        pt.size = 10 + Math.random() * 6
        pt.vy = 16 + Math.random() * 12
        pt.vrot = (Math.random() - 0.5) * 1.15
        pt.vtumble = 1.4 + Math.random() * 1.1
        pt.alphaBase = 0.72 + Math.random() * 0.22
      } else if (pt.kind === 'heart') {
        pt.size = 8.5 + Math.random() * 4.5
        pt.vy = 13 + Math.random() * 10
        pt.vrot = (Math.random() - 0.5) * 0.65
        pt.vtumble = 0.9 + Math.random() * 0.7
        pt.alphaBase = 0.68 + Math.random() * 0.22
      } else if (pt.kind === 'gem') {
        pt.size = 8.5 + Math.random() * 4.5
        pt.vy = 12 + Math.random() * 10
        pt.vrot = (Math.random() - 0.5) * 0.9
        pt.vtumble = 1.3 + Math.random() * 0.8
        pt.alphaBase = 0.70 + Math.random() * 0.22
      } else {
        pt.size = 15 + Math.random() * 7
        pt.vy = 14 + Math.random() * 10
        pt.vrot = (Math.random() - 0.5) * 0.75
        pt.vtumble = 1.2 + Math.random() * 0.9
        pt.alphaBase = 0.60 + Math.random() * 0.22
      }
      pt.colorIdx = Math.floor(Math.random() * 4)
    } else {
      // Near layer: large soft-focus blurred petals, feathers & bokeh in open corridors
      const r = Math.random()
      pt.kind = r < 0.55 ? 'near-petal' : (r < 0.75 ? 'near-feather' : 'near-bokeh')
      pt.x = pickNearX()
      pt.y = randomY ? Math.random() * h : -(44 + Math.random() * 54)
      pt.vx = (Math.random() - 0.5) * 10
      pt.vy = 32 + Math.random() * 20
      pt.size = 24 + Math.random() * 10
      pt.vrot = (Math.random() - 0.5) * 0.75
      pt.vtumble = 0.85 + Math.random() * 0.7
      pt.swayAmp = 18 + Math.random() * 16
      pt.swayFreq = 0.55 + Math.random() * 0.4
      pt.alphaBase = pt.kind === 'near-bokeh' ? (0.20 + Math.random() * 0.10) : (0.34 + Math.random() * 0.16)
      pt.colorIdx = Math.floor(Math.random() * 3)
    }
  }

  const canUseSprites = typeof ctx.drawImage === 'function' && typeof document.createElement === 'function'

  function createOffscreenSprite(baseR, pad, drawFn) {
    const span = Math.ceil((baseR + pad) * 2)
    const off = document.createElement('canvas')
    off.width = span * SPRITE_SCALE
    off.height = span * SPRITE_SCALE
    const sctx = off.getContext ? off.getContext('2d') : null
    if (!sctx) return null
    sctx.setTransform(SPRITE_SCALE, 0, 0, SPRITE_SCALE, span, span)
    drawFn(sctx, baseR)
    return { canvas: off, baseR, span }
  }

  function getSprite(key, baseR, pad, drawFn) {
    const themeKey = isDark() ? 'dark' : 'light'
    if (themeKey !== spriteTheme) {
      spriteTheme = themeKey
      spriteCache.clear()
    }
    let sp = spriteCache.get(key)
    if (sp !== undefined) return sp
    sp = createOffscreenSprite(baseR, pad, drawFn)
    spriteCache.set(key, sp)
    return sp
  }

  function drawCachedSprite(sp, targetR, alpha) {
    const drawSpan = sp.span * (targetR / sp.baseR)
    const half = drawSpan * 0.5
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
    ctx.drawImage(sp.canvas, -half, -half, drawSpan, drawSpan)
  }

  function resize() {
    const r = canvas.getBoundingClientRect?.()
    cachedRect = (r && r.width > 0 && r.height > 0) ? r : null
    const nextW = cachedRect ? cachedRect.width : (window.innerWidth || 1280)
    const nextH = cachedRect ? cachedRect.height : (window.innerHeight || 720)
    const dpr = Math.min(window.devicePixelRatio || 1, tier >= 1 ? 1.5 : 2)
    const nextPxW = Math.floor(nextW * dpr)
    const nextPxH = Math.floor(nextH * dpr)
    width = nextW
    height = nextH
    if (nextPxW !== pixelWidth || nextPxH !== pixelHeight || dpr !== currentDpr) {
      pixelWidth = nextPxW
      pixelHeight = nextPxH
      currentDpr = dpr
      canvas.width = nextPxW
      canvas.height = nextPxH
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
  }

  function edgeFade(y, isRising) {
    const h = Math.max(height, 1)
    const yn = y / h
    if (isRising) {
      const fadeIn = Math.min(1, Math.max(0, (1.06 - yn) / 0.14))
      const fadeOut = Math.min(1, Math.max(0, yn / 0.12))
      return fadeIn * fadeOut
    }
    const fadeIn = Math.min(1, Math.max(0, (yn + 0.06) / 0.12))
    const fadeOut = Math.min(1, Math.max(0, (1 - yn) / 0.18))
    return fadeIn * fadeOut
  }

  function drawBokehOrb(c, x, y, r, rgb, alpha) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r * 2.8)
    grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`)
    grad.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.45).toFixed(3)})`)
    grad.addColorStop(1, `rgba(${rgb}, 0)`)
    c.fillStyle = grad
    c.beginPath()
    c.arc(x, y, r * 2.8, 0, Math.PI * 2)
    c.fill()
  }

  function drawSakuraPetal(c, r, rgb, strokeRgb, alpha, soft = false) {
    const layers = soft ? [1.38, 1.12, 0.88] : [1]
    for (const s of layers) {
      const a = soft ? alpha * (s > 1.2 ? 0.24 : s > 1 ? 0.36 : 0.48) : alpha
      c.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`
      c.beginPath()
      const rs = r * s
      c.moveTo(0, rs * 0.92)
      c.bezierCurveTo(-rs * 0.95, rs * 0.35, -rs * 0.92, -rs * 0.82, -rs * 0.2, -rs * 0.92)
      c.lineTo(0, -rs * 0.62)
      c.lineTo(rs * 0.2, -rs * 0.92)
      c.bezierCurveTo(rs * 0.92, -rs * 0.82, rs * 0.95, rs * 0.35, 0, rs * 0.92)
      c.closePath()
      c.fill()
    }
    if (!soft) {
      if (!isDark()) {
        c.strokeStyle = `rgba(${strokeRgb}, ${(alpha * 0.45).toFixed(3)})`
        c.lineWidth = 0.9
        c.stroke()
      }
      c.strokeStyle = `rgba(${strokeRgb}, ${(alpha * 0.46).toFixed(3)})`
      c.lineWidth = 0.85
      c.beginPath()
      c.moveTo(0, r * 0.72)
      c.quadraticCurveTo(0, 0, 0, -r * 0.46)
      c.stroke()
    }
  }

  function drawAngelFeather(c, r, fillRgb, strokeRgb, alpha, soft = false) {
    const layers = soft ? [1.32, 1.06] : [1]
    for (const s of layers) {
      const a = soft ? alpha * (s > 1.15 ? 0.28 : 0.56) : alpha
      const rs = r * s
      c.fillStyle = `rgba(${fillRgb}, ${a.toFixed(3)})`
      c.beginPath()
      c.moveTo(0, rs * 1.15)
      c.bezierCurveTo(-rs * 0.52, rs * 0.55, -rs * 0.62, -rs * 0.32, -rs * 0.14, -rs * 1.05)
      c.quadraticCurveTo(0, -rs * 1.26, rs * 0.18, -rs * 1.02)
      c.bezierCurveTo(rs * 0.58, -rs * 0.38, rs * 0.48, rs * 0.28, rs * 0.22, rs * 0.56)
      c.lineTo(rs * 0.34, rs * 0.62)
      c.bezierCurveTo(rs * 0.24, rs * 0.88, rs * 0.12, rs * 1.04, 0, rs * 1.15)
      c.closePath()
      c.fill()
      if (!soft) {
        c.strokeStyle = `rgba(${strokeRgb}, ${(alpha * (isDark() ? 0.46 : 0.68)).toFixed(3)})`
        c.lineWidth = isDark() ? 1.0 : 1.15
        c.lineJoin = 'round'
        c.stroke()
      }
    }

    // Slender central quill curve
    c.strokeStyle = `rgba(${strokeRgb}, ${(alpha * (soft ? 0.34 : (isDark() ? 0.52 : 0.66))).toFixed(3)})`
    c.lineWidth = soft ? 1.0 : 0.9
    c.beginPath()
    c.moveTo(0, r * 1.32)
    c.quadraticCurveTo(r * 0.08, 0, -r * 0.03, -r * 0.92)
    c.stroke()
  }

  function drawHeart(c, r, rgb, alpha) {
    c.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    c.beginPath()
    c.moveTo(0, r * 0.72)
    c.bezierCurveTo(-r * 1.15, -r * 0.10, -r * 0.85, -r * 1.08, 0, -r * 0.38)
    c.bezierCurveTo(r * 0.85, -r * 1.08, r * 1.15, -r * 0.10, 0, r * 0.72)
    c.closePath()
    c.fill()
    // Glossy pearl specular dot
    c.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`
    c.beginPath()
    c.arc(-r * 0.34, -r * 0.34, r * 0.18, 0, Math.PI * 2)
    c.fill()
  }

  function drawSoulGem(c, r, rgb, goldRgb, alpha, glint) {
    c.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    c.beginPath()
    c.moveTo(0, -r * 1.25)
    c.lineTo(r * 0.72, -r * 0.15)
    c.lineTo(0, r * 1.25)
    c.lineTo(-r * 0.72, -r * 0.15)
    c.closePath()
    c.fill()

    // Upper luminous facet
    c.fillStyle = `rgba(255, 255, 255, ${(alpha * (0.35 + 0.35 * glint)).toFixed(3)})`
    c.beginPath()
    c.moveTo(0, -r * 1.25)
    c.lineTo(r * 0.42, -r * 0.18)
    c.lineTo(0, r * 0.25)
    c.lineTo(-r * 0.42, -r * 0.18)
    c.closePath()
    c.fill()

    c.strokeStyle = `rgba(${goldRgb}, ${(alpha * 0.78).toFixed(3)})`
    c.lineWidth = 0.95
    c.beginPath()
    c.moveTo(0, -r * 1.25)
    c.lineTo(r * 0.72, -r * 0.15)
    c.lineTo(0, r * 1.25)
    c.lineTo(-r * 0.72, -r * 0.15)
    c.closePath()
    c.stroke()
  }

  function drawRibbon(c, r, rgb, alpha) {
    c.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    c.beginPath()
    c.moveTo(-r * 0.95, -r * 0.18)
    c.bezierCurveTo(-r * 0.35, -r * 0.56, r * 0.35, r * 0.28, r * 0.95, -r * 0.14)
    c.lineTo(r * 0.86, r * 0.22)
    c.bezierCurveTo(r * 0.28, r * 0.62, -r * 0.35, -r * 0.22, -r * 0.98, r * 0.16)
    c.closePath()
    c.fill()
  }

  function drawFourStar(c, r, rgb, alpha) {
    c.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
    c.beginPath()
    c.moveTo(0, -r * 1.4)
    c.quadraticCurveTo(0, 0, r * 1.4, 0)
    c.quadraticCurveTo(0, 0, 0, r * 1.4)
    c.quadraticCurveTo(0, 0, -r * 1.4, 0)
    c.quadraticCurveTo(0, 0, 0, -r * 1.4)
    c.closePath()
    c.fill()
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

    const farLim = tier >= 2 ? 7 : (tier === 1 ? 11 : FAR_COUNT)
    const midLim = tier >= 2 ? 11 : (tier === 1 ? 18 : MID_COUNT)
    const nearLim = tier >= 2 ? 4 : (tier === 1 ? 5 : NEAR_COUNT)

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
      else if (!isRising && pt.y > height + 54) resetAmbient(pt, false)
      if (pt.x < -64) pt.x = width + 42
      if (pt.x > width + 64) pt.x = -42

      const alpha = pt.alphaBase * edgeFade(pt.y, isRising)
      if (alpha <= 0.01) continue

      if (pt.layer === 0) {
        const colors = dark ? [pal.purple, pal.blue, pal.pearl] : [pal.sakura, pal.gold, pal.purple]
        const rgb = colors[pt.colorIdx % colors.length]
        const sp = canUseSprites ? getSprite(`orb:${rgb}`, 6, 12, (c, br) => drawBokehOrb(c, 0, 0, br, rgb, 1)) : null
        if (sp) {
          ctx.save()
          ctx.translate(pt.x, pt.y)
          drawCachedSprite(sp, pt.size, alpha)
          ctx.restore()
        } else {
          drawBokehOrb(ctx, pt.x, pt.y, pt.size, rgb, alpha)
        }
        continue
      }

      ctx.save()
      ctx.translate(pt.x, pt.y)
      const useGlow = dark && pt.layer === 1
      if (pt.kind === 'near-bokeh') {
        const bCols = dark ? [pal.purple, pal.blue, pal.sakura] : [pal.sakura, pal.gold, pal.purple]
        const rgb = bCols[pt.colorIdx % bCols.length]
        const sp = canUseSprites ? getSprite(`orb:${rgb}`, 6, 12, (c, br) => drawBokehOrb(c, 0, 0, br, rgb, 1)) : null
        if (sp) drawCachedSprite(sp, pt.size * 0.65, alpha)
        else drawBokehOrb(ctx, 0, 0, pt.size * 0.65, rgb, alpha)
      } else if (pt.kind === 'near-petal') {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.56 + 0.44 * Math.cos(pt.tumble))
        const pCol = dark ? [pal.sakura, pal.purple, pal.pearl][pt.colorIdx % 3] : [pal.sakura, pal.rose, pal.pearl][pt.colorIdx % 3]
        const sp = canUseSprites ? getSprite(`npetal:${pCol}`, 24, 14, (c, br) => drawSakuraPetal(c, br, pCol, pal.featherStroke, 1, true)) : null
        if (sp) drawCachedSprite(sp, pt.size * 0.72, alpha)
        else drawSakuraPetal(ctx, pt.size * 0.72, pCol, pal.featherStroke, alpha, true)
      } else if (pt.kind === 'near-feather') {
        const rock = Math.sin(nowS * 0.7 + pt.phase) * 0.36
        ctx.rotate(rock + pt.rot * 0.2)
        const sp = canUseSprites ? getSprite(`nfeather:${pal.pearl}`, 26, 16, (c, br) => drawAngelFeather(c, br, pal.pearl, pal.featherStroke, 1, true)) : null
        if (sp) drawCachedSprite(sp, pt.size * 0.76, alpha)
        else drawAngelFeather(ctx, pt.size * 0.76, pal.pearl, pal.featherStroke, alpha, true)
      } else if (pt.kind === 'feather') {
        const rock = Math.sin(nowS * 0.8 + pt.phase) * 0.42
        ctx.rotate(rock + pt.rot * 0.25)
        const sp = canUseSprites ? getSprite(`feather:${pal.pearl}:${useGlow ? 1 : 0}`, 22, useGlow ? 20 : 12, (c, br) => {
          if (useGlow) { c.shadowBlur = 12 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawAngelFeather(c, br, pal.pearl, pal.featherStroke, 1, false)
        }) : null
        if (sp) drawCachedSprite(sp, pt.size, alpha)
        else {
          if (useGlow) { ctx.shadowBlur = 12; ctx.shadowColor = pal.glow }
          drawAngelFeather(ctx, pt.size, pal.pearl, pal.featherStroke, alpha, false)
        }
      } else if (pt.kind === 'petal') {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.52 + 0.48 * Math.cos(pt.tumble))
        const pCols = dark ? [pal.sakura, pal.pearl, pal.purple, pal.rose] : [pal.sakura, pal.rose, pal.sakura, pal.pearl]
        const pCol = pCols[pt.colorIdx % 4]
        const sp = canUseSprites ? getSprite(`petal:${pCol}:${useGlow ? 1 : 0}`, 14, useGlow ? 16 : 6, (c, br) => {
          if (useGlow) { c.shadowBlur = 9 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawSakuraPetal(c, br, pCol, pal.rose, 1, false)
        }) : null
        if (sp) drawCachedSprite(sp, pt.size, alpha)
        else {
          if (useGlow) { ctx.shadowBlur = 9; ctx.shadowColor = pal.glow }
          drawSakuraPetal(ctx, pt.size, pCol, pal.rose, alpha, false)
        }
      } else if (pt.kind === 'heart') {
        ctx.rotate(Math.sin(nowS * 1.1 + pt.phase) * 0.25)
        const hCol = dark ? [pal.sakura, pal.rose, pal.purple, pal.gold][pt.colorIdx % 4] : [pal.rose, pal.sakura, pal.rose, pal.purple][pt.colorIdx % 4]
        const sp = canUseSprites ? getSprite(`heart:${hCol}:${useGlow ? 1 : 0}`, 12, useGlow ? 16 : 6, (c, br) => {
          if (useGlow) { c.shadowBlur = 9 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawHeart(c, br, hCol, 1)
        }) : null
        if (sp) drawCachedSprite(sp, pt.size, alpha)
        else {
          if (useGlow) { ctx.shadowBlur = 9; ctx.shadowColor = pal.glow }
          drawHeart(ctx, pt.size, hCol, alpha)
        }
      } else if (pt.kind === 'gem') {
        ctx.rotate(pt.rot)
        const glint = 0.5 + 0.5 * Math.cos(pt.tumble * 2)
        const gStep = Math.round(glint)
        const gCol = dark ? [pal.blue, pal.purple, pal.sakura, pal.gold][pt.colorIdx % 4] : [pal.purple, pal.rose, pal.blue, pal.gold][pt.colorIdx % 4]
        const sp = canUseSprites ? getSprite(`gem:${gCol}:${gStep}:${useGlow ? 1 : 0}`, 12, useGlow ? 18 : 8, (c, br) => {
          if (useGlow) { c.shadowBlur = 9 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawSoulGem(c, br, gCol, pal.gold, 1, gStep)
        }) : null
        if (sp) drawCachedSprite(sp, pt.size, alpha)
        else {
          if (useGlow) { ctx.shadowBlur = 9; ctx.shadowColor = pal.glow }
          drawSoulGem(ctx, pt.size, gCol, pal.gold, alpha, glint)
        }
      } else {
        ctx.rotate(pt.rot)
        ctx.scale(1, 0.65 + 0.35 * Math.cos(pt.tumble))
        const rCol = dark ? [pal.blue, pal.sakura, pal.purple, pal.gold][pt.colorIdx % 4] : [pal.sakura, pal.purple, pal.gold, pal.rose][pt.colorIdx % 4]
        const sp = canUseSprites ? getSprite(`ribbon:${rCol}:${useGlow ? 1 : 0}`, 20, useGlow ? 16 : 6, (c, br) => {
          if (useGlow) { c.shadowBlur = 9 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawRibbon(c, br, rCol, 1)
        }) : null
        if (sp) drawCachedSprite(sp, pt.size, alpha)
        else {
          if (useGlow) { ctx.shadowBlur = 9; ctx.shadowColor = pal.glow }
          drawRibbon(ctx, pt.size, rCol, alpha)
        }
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
      const alpha = Math.min(1, t / 0.12) * Math.pow(1 - t, 1.35) * 0.90

      ctx.save()
      ctx.translate(bp.x, bp.y)
      ctx.rotate(bp.rot)
      const cols = dark ? [pal.gold, pal.sakura, pal.blue, pal.pearl] : [pal.rose, pal.gold, pal.purple, pal.sakura]
      const col = cols[bp.colorIdx % cols.length]
      if (bp.kind === 'heart') {
        const sp = canUseSprites ? getSprite(`bheart:${col}:${dark ? 1 : 0}`, 12, dark ? 18 : 6, (c, br) => {
          if (dark) { c.shadowBlur = 11 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawHeart(c, br, col, 1)
        }) : null
        if (sp) drawCachedSprite(sp, bp.size, alpha)
        else {
          if (dark) { ctx.shadowBlur = 11; ctx.shadowColor = pal.glow }
          drawHeart(ctx, bp.size, col, alpha)
        }
      } else if (bp.kind === 'petal') {
        const sp = canUseSprites ? getSprite(`bpetal:${col}:${dark ? 1 : 0}`, 14, dark ? 18 : 6, (c, br) => {
          if (dark) { c.shadowBlur = 11 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawSakuraPetal(c, br, col, pal.rose, 1, false)
        }) : null
        if (sp) drawCachedSprite(sp, bp.size, alpha)
        else {
          if (dark) { ctx.shadowBlur = 11; ctx.shadowColor = pal.glow }
          drawSakuraPetal(ctx, bp.size, col, pal.rose, alpha, false)
        }
      } else if (bp.kind === 'feather') {
        const sp = canUseSprites ? getSprite(`bfeather:${pal.pearl}:${dark ? 1 : 0}`, 22, dark ? 20 : 12, (c, br) => {
          if (dark) { c.shadowBlur = 11 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawAngelFeather(c, br, pal.pearl, pal.featherStroke, 1, false)
        }) : null
        if (sp) drawCachedSprite(sp, bp.size * 1.15, alpha)
        else {
          if (dark) { ctx.shadowBlur = 11; ctx.shadowColor = pal.glow }
          drawAngelFeather(ctx, bp.size * 1.15, pal.pearl, pal.featherStroke, alpha, false)
        }
      } else {
        const sp = canUseSprites ? getSprite(`bstar:${col}:${dark ? 1 : 0}`, 10, dark ? 18 : 8, (c, br) => {
          if (dark) { c.shadowBlur = 11 * SPRITE_SCALE; c.shadowColor = pal.glow }
          drawFourStar(c, br, col, 1)
        }) : null
        if (sp) drawCachedSprite(sp, bp.size * 0.85, alpha)
        else {
          if (dark) { ctx.shadowBlur = 11; ctx.shadowColor = pal.glow }
          drawFourStar(ctx, bp.size * 0.85, col, alpha)
        }
      }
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
    if (!shouldRun()) {
      stopLoop()
      ctx.clearRect(0, 0, width, height)
      return
    }
    if (reducedMotion()) {
      stopLoop()
      tier = 3
      renderFrame(0.016)
      return
    }
    if (tier === 3) tier = 0
    if (rafId && !document.hidden) return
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
    const r = cachedRect || canvas.getBoundingClientRect?.()
    if (r && !cachedRect && r.width > 0 && r.height > 0) cachedRect = r
    const lx = r ? clientX - r.left : clientX
    const ly = r ? clientY - r.top : clientY
    if (lx < 0 || ly < 0 || lx > width || ly > height) return
    const kinds = ['heart', 'petal', 'star', 'heart', 'petal', 'star', 'feather', 'heart', 'petal']
    for (let i = 0; i < 9; i++) {
      const a = (Math.PI * 2 * i) / 9 + (Math.random() - 0.5) * 0.4
      const spd = 40 + Math.random() * 34
      spawnBurstSlot(lx, ly, Math.cos(a) * spd, Math.sin(a) * spd - 18, 6.5 + Math.random() * 3.0, 1.15 + Math.random() * 0.5, kinds[i], i, 32)
    }
  }

  function triggerMagicCast() {
    if (!shouldRun() || tier >= 3 || reducedMotion()) return
    boost = 1
    const w = Math.max(width, 320)
    const h = Math.max(height, 320)
    const kinds = [
      'heart', 'feather', 'petal', 'star', 'petal', 'heart', 'feather', 'star',
      'petal', 'heart', 'feather', 'petal', 'heart', 'star', 'feather', 'petal',
    ]
    for (let i = 0; i < 16; i++) {
      const bx = w * (0.14 + Math.random() * 0.72)
      const by = h - 8 - Math.random() * 36
      spawnBurstSlot(bx, by, (Math.random() - 0.5) * 32, -(64 + Math.random() * 58), 8.5 + Math.random() * 4.5, 2.3 + Math.random() * 1.0, kinds[i], i, -12)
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
      spriteCache.clear()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      canvas.remove()
    },
  }
}
