/**
 * Edition-aware 4-act WAAPI Boot Intro ("Grimoire Awakening" v0.4).
 * Enriched with corner filigree, crossed magic wand accents, and fast skippability.
 */

import {
  SVG_STARRY_CROWN,
  SVG_MAGIC_CIRCLE,
  SVG_SIDEBAR_CORNER,
  SVG_MAGIC_WAND,
  SVG_ICE_CREAM,
  SVG_SPEEDLINES,
  SVG_CENTER_BOW_CREST,
} from './svg-assets.js'

const PLAYED_SYMBOL = Symbol.for('dsh-theme-ruruka.played-boots')
const BOOT_KEY = 'dsh-theme-ruruka:boot:v4'

export function createBootIntro({ assets, prefs, sfx }) {
  let activeDispose = null

  function play({ force = false } = {}) {
    const p = prefs.getSnapshot()
    if (!force && !p.bootEnabled) return () => {}
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {}
    if (!force && window[PLAYED_SYMBOL]?.has?.(BOOT_KEY)) return () => {}
    if (!document.body) return () => {}

    if (activeDispose) activeDispose()
    window[PLAYED_SYMBOL] ??= new Set()
    window[PLAYED_SYMBOL].add(BOOT_KEY)

    const overlay = document.createElement('div')
    overlay.className = 'ruruka-boot'
    overlay.dataset.rurukaOwned = 'true'
    overlay.setAttribute('aria-hidden', 'true')
    overlay.innerHTML = `
      <div class="ruruka-boot-bg-speedlines">${SVG_SPEEDLINES}</div>
      <div class="ruruka-boot-aura"></div>
      <div class="ruruka-boot-frame">
        <div class="ruruka-boot-lace"></div>
        <div class="ruruka-boot-bow">${SVG_CENTER_BOW_CREST}</div>
        <span class="ruruka-boot-corner is-tl">${SVG_SIDEBAR_CORNER}</span>
        <span class="ruruka-boot-corner is-tr">${SVG_SIDEBAR_CORNER}</span>
        <span class="ruruka-boot-corner is-br">${SVG_SIDEBAR_CORNER}</span>
        <span class="ruruka-boot-corner is-bl">${SVG_SIDEBAR_CORNER}</span>
      </div>
      <div class="ruruka-boot-stage">
        <div class="ruruka-boot-ring-wrap">
          <div class="ruruka-boot-ring outer">${SVG_MAGIC_CIRCLE}</div>
          <div class="ruruka-boot-ring inner">${SVG_MAGIC_CIRCLE}</div>
          <div class="ruruka-boot-wand-l">${SVG_MAGIC_WAND}</div>
          <div class="ruruka-boot-ice-r">${SVG_ICE_CREAM}</div>
          <div class="ruruka-boot-emblem">${SVG_STARRY_CROWN}</div>
          <div class="ruruka-boot-portrait"><img src="${assets.avatar}" alt=""/></div>
        </div>
        <h1 class="ruruka-boot-title">MORIA RURUKA</h1>
        <p class="ruruka-boot-sub">✦ 魔法少女漫画刊 · 森亚露露卡 ✦</p>
        <div class="ruruka-boot-progress"><div class="ruruka-boot-progress-fill"></div></div>
      </div>
      <div class="ruruka-boot-curtain"></div>
      <button type="button" class="ruruka-boot-skip">跳过 · ESC</button>
    `
    document.body.append(overlay)

    const outer = overlay.querySelector('.ruruka-boot-ring.outer')
    const inner = overlay.querySelector('.ruruka-boot-ring.inner')
    const emblem = overlay.querySelector('.ruruka-boot-emblem')
    const portrait = overlay.querySelector('.ruruka-boot-portrait')
    const wandL = overlay.querySelector('.ruruka-boot-wand-l')
    const iceR = overlay.querySelector('.ruruka-boot-ice-r')
    const title = overlay.querySelector('.ruruka-boot-title')
    const sub = overlay.querySelector('.ruruka-boot-sub')
    const fill = overlay.querySelector('.ruruka-boot-progress-fill')
    const curtain = overlay.querySelector('.ruruka-boot-curtain')
    const skipBtn = overlay.querySelector('.ruruka-boot-skip')

    const anims = new Set()
    let finished = false
    let fadeTimer = 0

    function runAnim(el, keyframes, opts) {
      if (!el || typeof el.animate !== 'function') return Promise.resolve()
      const a = el.animate(keyframes, { fill: 'forwards', ...opts })
      anims.add(a)
      return a.finished.then(() => { anims.delete(a) }, () => { anims.delete(a) })
    }

    function cleanup() {
      if (finished) return
      finished = true
      if (fadeTimer) { window.clearTimeout(fadeTimer); fadeTimer = 0 }
      for (const a of anims) { try { a.cancel() } catch { /* ignore */ } }
      anims.clear()
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('visibilitychange', onVis)
      overlay.remove()
      if (activeDispose === cleanup) activeDispose = null
    }

    function onKey(e) {
      if (e.isComposing) return
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        e.stopPropagation()
        cleanup()
      }
    }

    function onVis() {
      for (const a of anims) {
        try { if (document.hidden) a.pause(); else a.play() } catch { /* ignore */ }
      }
    }

    skipBtn?.addEventListener('click', (e) => { e.stopPropagation(); cleanup() })
    overlay.addEventListener('pointerdown', () => cleanup())
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('visibilitychange', onVis)

    sfx?.play('boot')

    ;(async () => {
      runAnim(fill, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 2200, easing: 'ease-out' })
      await runAnim(emblem, [{ opacity: 0, transform: 'scale(0.86)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' })
      if (finished) return
      await Promise.all([
        runAnim(outer, [{ opacity: 0, transform: 'scale(0.76)' }, { opacity: 0.9, transform: 'scale(1)' }], { duration: 640 }),
        runAnim(inner, [{ opacity: 0, transform: 'scale(1.18)' }, { opacity: 0.72, transform: 'scale(1)' }], { duration: 640 }),
        runAnim(wandL, [{ opacity: 0, transform: 'translateX(-18px) rotate(-18deg)' }, { opacity: 1, transform: 'translateX(0) rotate(0deg)' }], { duration: 580 }),
        runAnim(iceR, [{ opacity: 0, transform: 'translateX(18px) rotate(18deg)' }, { opacity: 1, transform: 'translateX(0) rotate(0deg)' }], { duration: 580 }),
      ])
      if (finished) return
      await Promise.all([
        runAnim(emblem, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }),
        runAnim(portrait, [{ opacity: 0, transform: 'scale(0.84)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 540 }),
        runAnim(title, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 480, delay: 80 }),
        runAnim(sub, [{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 180 }),
      ])
      if (finished) return
      await runAnim(curtain, [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 0.85, transform: 'translateY(0%)' }, { opacity: 0, transform: 'translateY(-100%)' }], { duration: 560 })
      if (!finished) {
        runAnim(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 })
        fadeTimer = window.setTimeout(cleanup, 240)
      }
    })()

    activeDispose = cleanup
    return cleanup
  }

  return { play, dispose() { if (activeDispose) activeDispose() } }
}
