/**
 * Composable Zero-Clip Manga Stage mounted INSIDE [class*='centerCol'].
 * Replaces the fixed stretched 1920x1080 image with:
 *   1. Infinite-resolution CSS halftone wash + paper texture
 *   2. Crisp inline SVG speedlines & subtle rotating magic rings
 *   3. Individually positioned high-DPI manga panel DOM cards using 13 distinct
 *      Ruruka artworks (zero duplication across all 7 visible slots!)
 *   4. Bottom-left editorial chapter card + bottom-right Wand & Ice Cream sticker
 *
 * Because every panel is placed with responsive clamp()/percentages inside
 * centerCol, NOTHING is ever clipped regardless of sidebar width or window size!
 */

import {
  SVG_SPEEDLINES,
  SVG_MAGIC_CIRCLE,
  SVG_MAGIC_WAND,
  SVG_ICE_CREAM,
  SVG_SFX_KIRA,
  SVG_SFX_DOKI,
  SVG_SFX_SHUWA,
} from './svg-assets.js'

const SCENE_LAYOUTS = {
  mix: { hero: 'blush', lt: 'carousel', lm: 'loreve', lb: 'pop', rt: 'glance', rb: 'butterfly', sb: 'bun' },
  nap: { hero: 'nap', lt: 'swing', lm: 'bun', lb: 'daily', rt: 'sunset', rb: 'pink', sb: 'icecream' },
  starlight: { hero: 'blush', lt: 'swing', lm: 'carousel', lb: 'loreve', rt: 'sunset', rb: 'butterfly', sb: 'pop' },
  daily: { hero: 'nap', lt: 'daily', lm: 'icecream', lb: 'bun', rt: 'glance', rb: 'pink', sb: 'pop' },
  pink: { hero: 'blush', lt: 'pink', lm: 'pop', lb: 'bun', rt: 'sunset', rb: 'glance', sb: 'daily' },
  icecream: { hero: 'nap', lt: 'icecream', lm: 'daily', lb: 'bun', rt: 'carousel', rb: 'swing', sb: 'pop' },
  // Legacy compatibility aliases (zero duplication!)
  blush: { hero: 'blush', lt: 'pink', lm: 'loreve', lb: 'pop', rt: 'sunset', rb: 'glance', sb: 'bun' },
  carousel: { hero: 'nap', lt: 'carousel', lm: 'swing', lb: 'loreve', rt: 'glance', rb: 'butterfly', sb: 'daily' },
  loreve: { hero: 'blush', lt: 'loreve', lm: 'butterfly', lb: 'pop', rt: 'swing', rb: 'pink', sb: 'icecream' },
}

const EDITION_META = {
  duotone: { ep: 'EP.01 · 紫晶樱粉双色刊', sub: '4K · AMETHYST 15° × SAKURA 75°' },
  manuscript: { ep: 'EP.02 · 魔法彩漫绘本刊', sub: 'FULL COLOR · 精细漫线 · 柔和网点' },
  gothic: { ep: 'EP.03 · 暗夜星晶哥特刊', sub: 'OBSIDIAN · 鎏金魔法阵 · 彩漫高光' },
}

export function createBackdrop({ assets, prefs }) {
  let disposed = false
  let lastKey = ''
  let auroraTimer = 0

  const stage = document.createElement('div')
  stage.className = 'ruruka-stage'
  stage.dataset.rurukaOwned = 'true'
  stage.setAttribute('aria-hidden', 'true')

  const tone = document.createElement('div')
  tone.className = 'ruruka-stage-tone'

  const speedlines = document.createElement('div')
  speedlines.className = 'ruruka-stage-speedlines'
  speedlines.innerHTML = SVG_SPEEDLINES

  const aura = document.createElement('div')
  aura.className = 'ruruka-stage-aura'

  const rings = document.createElement('div')
  rings.className = 'ruruka-stage-magic-rings'
  rings.innerHTML = `
    <div class="ruruka-ring is-center">${SVG_MAGIC_CIRCLE}</div>
    <div class="ruruka-ring is-center-inner">${SVG_MAGIC_CIRCLE}</div>
    <div class="ruruka-ring is-left">${SVG_MAGIC_CIRCLE}</div>
    <div class="ruruka-ring is-right">${SVG_MAGIC_CIRCLE}</div>
  `

  const centerFigure = document.createElement('div')
  centerFigure.className = 'ruruka-center-figure'
  const centerImg = document.createElement('img')
  centerImg.alt = ''
  centerImg.decoding = 'async'
  centerImg.draggable = false
  centerImg.src = assets.centerStandee || ''
  centerFigure.append(centerImg)

  const magicAurora = document.createElement('div')
  magicAurora.className = 'ruruka-magic-aurora'

  const panelsWrap = document.createElement('div')
  panelsWrap.className = 'ruruka-stage-panels'

  function makePanel(slotClass, sfxHtml = '') {
    const card = document.createElement('figure')
    card.className = `ruruka-panel ${slotClass}`
    const img = document.createElement('img')
    img.alt = ''
    img.decoding = 'async'
    img.draggable = false
    card.append(img)
    if (sfxHtml) {
      const sfx = document.createElement('span')
      sfx.className = 'ruruka-panel-sfx'
      sfx.innerHTML = sfxHtml
      card.append(sfx)
    }
    return { card, img }
  }

  const pHero = makePanel('is-hero')
  const heroSfxRight = document.createElement('span')
  heroSfxRight.className = 'ruruka-hero-sfx is-right'
  heroSfxRight.innerHTML = SVG_SFX_KIRA
  const heroSfxLeft = document.createElement('span')
  heroSfxLeft.className = 'ruruka-hero-sfx is-left'
  heroSfxLeft.innerHTML = SVG_SFX_DOKI
  pHero.card.append(heroSfxRight, heroSfxLeft)

  const pLT = makePanel('is-left-top')
  const pLM = makePanel('is-left-mid')
  const pLB = makePanel('is-left-bottom')
  const pRT = makePanel('is-right-top', SVG_SFX_SHUWA)
  const pRB = makePanel('is-right-bottom', SVG_SFX_DOKI)

  const chapterCard = document.createElement('div')
  chapterCard.className = 'ruruka-chapter-card'
  chapterCard.innerHTML = `
    <div class="ruruka-chapter-ep">EP.01 · 紫晶樱粉双色刊</div>
    <div class="ruruka-chapter-title">MORIA RURUKA</div>
    <div class="ruruka-chapter-sub">4K · AMETHYST 15° × SAKURA 75°</div>
  `
  const epEl = chapterCard.querySelector('.ruruka-chapter-ep')
  const subEl = chapterCard.querySelector('.ruruka-chapter-sub')

  const propEmblem = document.createElement('div')
  propEmblem.className = 'ruruka-prop-emblem'
  propEmblem.innerHTML = `
    <span class="ruruka-prop-wand">${SVG_MAGIC_WAND}</span>
    <span class="ruruka-prop-icecream">${SVG_ICE_CREAM}</span>
  `

  const leftFlank = document.createElement('div')
  leftFlank.className = 'ruruka-flank is-left'
  leftFlank.append(pLT.card, pLM.card, pLB.card, chapterCard)

  const rightFlank = document.createElement('div')
  rightFlank.className = 'ruruka-flank is-right'
  rightFlank.append(pRT.card, pRB.card)

  panelsWrap.append(leftFlank, rightFlank, pHero.card, propEmblem)
  stage.append(tone, speedlines, aura, rings, centerFigure, panelsWrap, magicAurora)

  function mountInto(container) {
    if (disposed || !container) return
    if (stage.parentElement !== container) {
      if (typeof container.prepend === 'function') container.prepend(stage)
      else container.append(stage)
    }
  }

  function resolveAsset(edition, art) {
    const key = `${edition}_${art}`
    return assets[key] || assets[`${edition}_blush`] || assets.avatar
  }

  function sync() {
    if (disposed) return
    const edition = prefs.runtime.edition || 'duotone'
    const scene = prefs.getSnapshot().scene || 'mix'
    const key = `${edition}:${scene}`
    if (key === lastKey) return
    lastKey = key

    const layout = SCENE_LAYOUTS[scene] || SCENE_LAYOUTS.mix
    pHero.img.src = resolveAsset(edition, layout.hero)
    pLT.img.src = resolveAsset(edition, layout.lt)
    pLM.img.src = resolveAsset(edition, layout.lm)
    pLB.img.src = resolveAsset(edition, layout.lb)
    pRT.img.src = resolveAsset(edition, layout.rt)
    pRB.img.src = resolveAsset(edition, layout.rb)

    const meta = EDITION_META[edition] || EDITION_META.duotone
    if (epEl) epEl.textContent = meta.ep
    if (subEl) subEl.textContent = meta.sub
  }

  function getSidebarArt() {
    const scene = prefs.getSnapshot().scene || 'mix'
    return (SCENE_LAYOUTS[scene] || SCENE_LAYOUTS.mix).sb || 'bun'
  }

  function triggerAurora() {
    if (disposed || prefs.getSnapshot().focusMode || prefs.runtime.panelPage) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    magicAurora.classList.remove('is-active')
    void magicAurora.offsetWidth
    magicAurora.classList.add('is-active')
    if (auroraTimer) window.clearTimeout(auroraTimer)
    auroraTimer = window.setTimeout(() => {
      auroraTimer = 0
      magicAurora.classList.remove('is-active')
    }, 2450)
  }

  function dispose() {
    if (disposed) return
    disposed = true
    if (auroraTimer) {
      window.clearTimeout(auroraTimer)
      auroraTimer = 0
    }
    stage.remove()
  }

  if (document.body) mountInto(document.body)
  sync()
  return { element: stage, mountInto, sync, getSidebarArt, triggerAurora, dispose }
}
