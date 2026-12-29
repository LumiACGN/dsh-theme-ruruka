/**
 * Token layer engine supporting the 3 curated Moria Ruruka manga editions:
 *   - dual       (auto: Light -> manuscript, Dark -> gothic)
 *   - manuscript (Light · G-pen B&W + ruby heart pop)
 *   - gothic     (Dark  · Obsidian + antique gold + ruby pop)
 *   - duotone    (Light · Amethyst × Magenta risograph)
 *
 * Also drives edition-matched seamless SVG lace tile CSS variables.
 * Strictly safe for DSH 0.4.0-rc.1:
 *  - NEVER calls ctx.theme.setTheme() or mutates ui-theme.preference.
 *  - Uses overrideTokens with { light, dark } pairs (immune to adopt()).
 */

import {
  SVG_LACE_TILE_DATA_URI,
  SVG_MINI_WAND_URI,
  SVG_MINI_ICECREAM_URI,
  SVG_MINI_LACE_TRIM_URI,
  SVG_MINI_MAGIC_CIRCLE_URI,
  SVG_MINI_SPELL_DONE_URI,
  SVG_MINI_SPELL_WAIT_URI,
  SVG_MINI_SPELL_ERR_URI,
  SVG_BUBBLE_WATERMARK_URI,
  SVG_BUBBLE_TAIL_CHARM_URI,
  SVG_GRIMOIRE_CLOSED_URI,
  SVG_GRIMOIRE_OPEN_URI,
  SVG_GRIMOIRE_BURST_URI,
  SVG_SHEET_WATERMARK_URI,
} from './svg-assets.js'

const LACE_PALETTE = {
  duotone: { color: '#8A70B8', accent: '#DF5A94', fill: '#FFFFFF', gold: '#D4A456', shaft: '#8E63D4', mint: '#6ED4B6', berry: '#E676A8' },
  manuscript: { color: '#6E5680', accent: '#C83A76', fill: '#FFFFFF', gold: '#D09B46', shaft: '#7A54B8', mint: '#62CE9E', berry: '#E26296' },
  gothic: { color: '#D9A74A', accent: '#E03074', fill: '#191624', gold: '#D9A74A', shaft: '#9B64E6', mint: '#5ECBA6', berry: '#E8548C' },
}

const ROOT_ATTRS = [
  'data-ruruka-edition',
  'data-ruruka-scheme',
  'data-ruruka-phase',
  'data-ruruka-scene',
  'data-ruruka-composer-mode',
  'data-ruruka-panels',
  'data-ruruka-sidebar-ornament',
  'data-ruruka-sidebar-size',
  'data-ruruka-particles',
  'data-ruruka-focus',
  'data-ruruka-rail',
  'data-ruruka-narrow',
  'data-ruruka-flanks-crowded',
  'data-ruruka-busy',
  'data-ruruka-panel-page',
  'data-ruruka-subtab',
]

export function createThemeEngine(ctx, { palettes, prefs, assets }) {
  const BASE_SOURCE = 'dsh-theme-ruruka:base'
  const noop = () => {}

  let disposed = false
  let applying = false
  let dropBase = noop
  let lastFp = ''
  let lastLaceEd = ''
  let confirmTimer = 0
  let confirmAttempts = 0

  function hostScheme(snapshot) {
    const s = snapshot?.active?.colorScheme
    if (s === 'light' || s === 'dark') return s
    if (document.body?.hasAttribute('data-ds-dark-theme')) return 'dark'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  function resolveEdition(preset, snapshot) {
    if (preset === 'manuscript' || preset === 'gothic' || preset === 'duotone') return preset
    return hostScheme(snapshot) === 'dark' ? 'gothic' : 'duotone'
  }

  function buildPairs(preset) {
    const keys = Object.keys(palettes.duotone)
    const pairs = {}
    if (preset === 'dual') {
      for (const k of keys) {
        pairs[k] = { light: palettes.duotone[k], dark: palettes.gothic[k] }
      }
      return pairs
    }
    const ed = palettes[preset] || palettes.duotone
    for (const k of keys) {
      pairs[k] = { light: ed[k], dark: ed[k] }
    }
    return pairs
  }

  function applyAttrs(p, edition) {
    const root = document.documentElement
    const scheme = edition === 'gothic' ? 'dark' : 'light'
    prefs.runtime.edition = edition
    prefs.runtime.resolvedScheme = scheme
    if (root) {
      root.dataset.rurukaEdition = edition
      root.dataset.rurukaScheme = scheme
      root.dataset.rurukaPhase = prefs.runtime.phase
      root.dataset.rurukaScene = p.scene || 'mix'
      root.dataset.rurukaComposerMode = p.composerMode || 'persistent'
      root.dataset.rurukaPanels = p.panelsEnabled ? '1' : '0'
      root.dataset.rurukaSidebarOrnament = p.sidebarOrnament ? '1' : '0'
      root.dataset.rurukaParticles = p.particlesEnabled ? '1' : '0'
      root.dataset.rurukaFocus = p.focusMode ? '1' : '0'
      if (edition !== lastLaceEd) {
        lastLaceEd = edition
        const lp = LACE_PALETTE[edition] || LACE_PALETTE.duotone
        root.style.setProperty('--rk-lace-tile', SVG_LACE_TILE_DATA_URI(lp.color, lp.accent, lp.fill))
        root.style.setProperty('--rk-icon-wand', SVG_MINI_WAND_URI(lp.color, lp.accent, lp.gold, lp.shaft))
        root.style.setProperty('--rk-icon-icecream', SVG_MINI_ICECREAM_URI(lp.color, lp.mint, lp.berry))
        root.style.setProperty('--rk-row-lace', SVG_MINI_LACE_TRIM_URI(lp.color, lp.accent))
        root.style.setProperty('--rk-icon-magic-circle', SVG_MINI_MAGIC_CIRCLE_URI(lp.color, lp.accent, lp.gold, lp.shaft))
        root.style.setProperty('--rk-icon-spell-done', SVG_MINI_SPELL_DONE_URI(lp.color, lp.accent, lp.gold, lp.mint))
        root.style.setProperty('--rk-icon-spell-wait', SVG_MINI_SPELL_WAIT_URI(lp.color, lp.accent, lp.gold))
        root.style.setProperty('--rk-icon-spell-err', SVG_MINI_SPELL_ERR_URI(lp.color, lp.accent, lp.gold))
        root.style.setProperty('--rk-bubble-watermark', SVG_BUBBLE_WATERMARK_URI(lp.color, lp.accent, lp.gold, lp.shaft))
        root.style.setProperty('--rk-bubble-tail', SVG_BUBBLE_TAIL_CHARM_URI(lp.color, lp.accent, lp.gold, lp.shaft))
        root.style.setProperty('--rk-icon-grimoire-closed', SVG_GRIMOIRE_CLOSED_URI(lp.color, lp.accent, lp.gold, lp.shaft, lp.fill))
        root.style.setProperty('--rk-icon-grimoire-open', SVG_GRIMOIRE_OPEN_URI(lp.color, lp.accent, lp.gold, lp.shaft, lp.fill))
        root.style.setProperty('--rk-icon-grimoire-burst', SVG_GRIMOIRE_BURST_URI(lp.accent, lp.gold, lp.shaft))
        root.style.setProperty('--rk-sheet-watermark', SVG_SHEET_WATERMARK_URI(lp.color, lp.accent, lp.gold, lp.shaft))
        if (assets?.bubbleChibi) {
          root.style.setProperty('--rk-bubble-chibi', `url("${assets.bubbleChibi}")`)
        }
      }
    }
    if (document.body) {
      document.body.setAttribute('data-dsh-ruruka', edition)
    }
  }

  function clearConfirm() {
    if (confirmTimer) {
      window.clearTimeout(confirmTimer)
      confirmTimer = 0
    }
  }

  function scheduleConfirm() {
    clearConfirm()
    if (disposed || confirmAttempts >= 5) return
    confirmTimer = window.setTimeout(() => {
      confirmTimer = 0
      if (disposed) return
      const brand = document.body?.style?.getPropertyValue?.('--dsw-alias-brand-primary') || ''
      if (brand.trim()) {
        confirmAttempts = 0
        return
      }
      confirmAttempts += 1
      lastFp = ''
      sync(ctx.theme?.getTheme?.())
      scheduleConfirm()
    }, 250)
  }

  function sync(snapshot) {
    if (disposed || applying) return
    const p = prefs.getSnapshot()
    const edition = resolveEdition(p.preset, snapshot)
    applyAttrs(p, edition)

    if (ctx.theme?.overrideTokens) {
      const fp = `edition:${p.preset}`
      if (fp !== lastFp) {
        lastFp = fp
        applying = true
        try {
          dropBase()
          dropBase = ctx.theme.overrideTokens(BASE_SOURCE, buildPairs(p.preset)) || noop
        } finally {
          applying = false
        }
        scheduleConfirm()
      }
    }
  }

  function setPhase(phase) {
    if (disposed) return
    const next = phase === 'hero' ? 'hero' : 'active'
    if (prefs.runtime.phase === next) return
    prefs.runtime.phase = next
    if (document.documentElement) document.documentElement.dataset.rurukaPhase = next
  }

  function dispose() {
    if (disposed) return
    disposed = true
    clearConfirm()
    applying = true
    try { dropBase() } finally { applying = false; dropBase = noop }
    const root = document.documentElement
    if (root) {
      for (const a of ROOT_ATTRS) root.removeAttribute(a)
      root.style.removeProperty('--ruruka-sidebar-w')
      root.style.removeProperty('--rk-lace-tile')
      root.style.removeProperty('--rk-icon-wand')
      root.style.removeProperty('--rk-icon-icecream')
      root.style.removeProperty('--rk-row-lace')
      root.style.removeProperty('--rk-icon-magic-circle')
      root.style.removeProperty('--rk-icon-spell-done')
      root.style.removeProperty('--rk-icon-spell-wait')
      root.style.removeProperty('--rk-icon-spell-err')
      root.style.removeProperty('--rk-bubble-chibi')
      root.style.removeProperty('--rk-bubble-watermark')
      root.style.removeProperty('--rk-bubble-tail')
      root.style.removeProperty('--rk-icon-grimoire-closed')
      root.style.removeProperty('--rk-icon-grimoire-open')
      root.style.removeProperty('--rk-icon-grimoire-burst')
      root.style.removeProperty('--rk-sheet-watermark')
    }
    if (document.body) {
      document.body.removeAttribute('data-dsh-ruruka')
      document.body.removeAttribute('data-ruruka-panel-page')
      document.body.removeAttribute('data-ruruka-subtab')
    }
  }

  return { sync, setPhase, dispose, isApplying: () => applying }
}
