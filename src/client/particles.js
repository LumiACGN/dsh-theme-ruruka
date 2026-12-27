/**
 * Edition-matched magical-girl manga particles (Canvas 2D object pool).
 *   - Mountable directly INSIDE [class*='centerCol'] so it never drifts or overlaps sidebar.
 *   - Auto-pauses when panelPage (Plugins/Automations) or focusMode is active.
 *   - Shapes: 4-point magical star, ruby heart, diamond sparkle, drifting wand-dust mote.
 */

export function createParticles({ prefs }) {
  let disposed = false
  let rafId = 0
  let lastTime = 0
  let width = 0
  let height = 0
  let tier = 0
  const MAX_POOL = 48
  const activeCount = 38
  const frameSamples = []

  const canvas = document.createElement('canvas')
  canvas.className = 'ruruka-particles-canvas'
  canvas.dataset.rurukaOwned = 'true'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext ? canvas.getContext('2d') : null

  if (!ctx || !document.body) {
    return { element: canvas, mountInto() {}, sync() {}, burst() {}, dispose() { canvas.remove() } }
  }
  document.body.append(canvas)

  const pool = new Array(MAX_POOL)
  for (let i = 0; i < MAX_POOL; i++) {
    pool[i] = { x: 0, y: 0, vx: 0, vy: 0, size: 3, life: 0, maxLife: 7, rot: 0, vrot: 0, kind: 0, phase: 0 }
  }

  function reducedMotion() {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  }

  function palette() {
    const ed = prefs.runtime.edition
    if (ed === 'gothic') return { a: '217, 167, 74', b: '224, 48, 116', c: '176, 148, 224', d: '240, 232, 250' }
    if (ed === 'duotone') return { a: '116, 50, 204', b: '204, 34, 104', c: '96, 202, 168', d: '189, 164, 222' }
    return { a: '22, 20, 26', b: '176, 25, 87', c: '196, 152, 66', d: '112, 198, 166' }
  }

  function resetPt(pt, randomY = false) {
    pt.x = Math.random() * width
    pt.y = randomY ? Math.random() * height : -14
    pt.vx = (Math.random() - 0.5) * 14
    pt.vy = 10 + Math.random() * 18
    pt.size = 2.6 + Math.random() * 3.6
    pt.life = randomY ? Math.random() * 6 : 0
    pt.maxLife = 6.5 + Math.random() * 4.5
    pt.rot = Math.random() * Math.PI * 2
    pt.vrot = (Math.random() - 0.5) * 1.4
    pt.kind = Math.floor(Math.random() * 4) // 0=star, 1=heart, 2=diamond, 3=dot
    pt.phase = Math.random() * Math.PI * 2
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

  function drawStar(r) {
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.45)
    ctx.quadraticCurveTo(0, 0, r * 1.45, 0)
    ctx.quadraticCurveTo(0, 0, 0, r * 1.45)
    ctx.quadraticCurveTo(0, 0, -r * 1.45, 0)
    ctx.quadraticCurveTo(0, 0, 0, -r * 1.45)
    ctx.fill()
  }

  function drawHeart(r) {
    ctx.beginPath()
    ctx.moveTo(0, r * 0.6)
    ctx.bezierCurveTo(-r * 1.2, -r * 0.2, -r * 0.7, -r * 1.1, 0, -r * 0.35)
    ctx.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.2, -r * 0.2, 0, r * 0.6)
    ctx.fill()
  }

  function drawDiamond(r) {
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.15)
    ctx.lineTo(r * 0.72, 0)
    ctx.lineTo(0, r * 1.15)
    ctx.lineTo(-r * 0.72, 0)
    ctx.closePath()
    ctx.fill()
  }

  function shouldRun() {
    const p = prefs.getSnapshot()
    return !disposed && p.particlesEnabled && !p.focusMode && !prefs.runtime.panelPage
  }

  function renderFrame(dt) {
    const pal = palette()
    ctx.clearRect(0, 0, width, height)
    const count = tier >= 2 ? 16 : tier === 1 ? 24 : activeCount
    const nowS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001

    for (let i = 0; i < count; i++) {
      const pt = pool[i]
      pt.life += dt
      if (pt.life >= pt.maxLife || pt.y > height + 24 || pt.x < -24 || pt.x > width + 24) resetPt(pt, false)
      const norm = pt.life / pt.maxLife
      const twinkle = 0.72 + 0.28 * Math.sin(nowS * 2.6 + pt.phase)
      const alpha = Math.min(norm / 0.15, 1) * Math.min((1 - norm) / 0.35, 1) * 0.65 * twinkle
      pt.x += (pt.vx + Math.sin(nowS * 0.8 + pt.phase) * 8) * dt
      pt.y += pt.vy * dt
      pt.rot += pt.vrot * dt

      ctx.save()
      ctx.translate(pt.x, pt.y)
      ctx.rotate(pt.rot)
      if (pt.kind === 0) {
        ctx.fillStyle = `rgba(${pal.a}, ${alpha.toFixed(3)})`
        drawStar(pt.size)
      } else if (pt.kind === 1) {
        ctx.fillStyle = `rgba(${pal.b}, ${(alpha * 0.92).toFixed(3)})`
        drawHeart(pt.size)
      } else if (pt.kind === 2) {
        ctx.fillStyle = `rgba(${pal.c}, ${(alpha * 0.85).toFixed(3)})`
        drawDiamond(pt.size)
      } else {
        ctx.fillStyle = `rgba(${pal.d}, ${(alpha * 0.78).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2)
        ctx.fill()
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

  function burst(clientX, clientY) {
    if (!shouldRun() || tier >= 3 || reducedMotion()) return
    const r = canvas.getBoundingClientRect?.()
    const lx = r ? clientX - r.left : clientX
    const ly = r ? clientY - r.top : clientY
    if (lx < 0 || ly < 0 || lx > width || ly > height) return
    for (let i = 0; i < 6; i++) {
      const pt = pool[Math.floor(Math.random() * activeCount)]
      const a = (Math.PI * 2 * i) / 6 + Math.random() * 0.35
      pt.x = lx; pt.y = ly
      pt.vx = Math.cos(a) * 44; pt.vy = Math.sin(a) * 44 - 14
      pt.life = 0.2; pt.maxLife = 1.5; pt.kind = i % 2 === 0 ? 0 : 1
    }
  }

  const onResize = () => { if (!disposed) { resize(); if (reducedMotion()) renderFrame(0.016) } }
  const onVis = () => { if (document.hidden) stopLoop(); else startLoop() }
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)

  resize()
  for (let i = 0; i < activeCount; i++) resetPt(pool[i], true)
  startLoop()

  return {
    element: canvas,
    mountInto,
    sync() { if (!disposed) { resize(); startLoop() } },
    burst,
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
