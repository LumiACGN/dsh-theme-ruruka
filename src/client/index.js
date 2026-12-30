/**
 * Main client orchestrator for @lumiacgn/dsh-theme-ruruka v0.4 (DSH-Adapted Manga Edition).
 * Supports instant 1-click "native" mode that completely unmounts all skin CSS,
 * token overrides, DOM ornaments, particles, and attributes — restoring 100% pure
 * official DSH with zero restart required.
 */

import { createPrefsStore } from './prefs.js'
import { createThemeEngine } from './theme-engine.js'
import { createBackdrop } from './backdrop.js'
import { createParticles } from './particles.js'
import { createBootIntro } from './boot-intro.js'
import { createAudioSfx } from './audio-sfx.js'
import { createComposerModes } from './composer-modes.js'
import { createMascot } from './mascot.js'
import { createDomChrome } from './dom-chrome.js'
import { createSettingsPanel } from './settings-panel.js'

export function createRurukaPlugin({ skinCssText, uiCssText, palettes, presets, assets, version }) {
  function mount(ctx) {
    let disposed = false
    let skin = null
    let lastActivePreset = 'dual'

    // Keep switcher UI stylesheet mounted so user can toggle back from native mode anytime
    const uiStyle = document.createElement('style')
    uiStyle.id = 'dsh-theme-ruruka-ui-style'
    uiStyle.dataset.rurukaOwned = 'true'
    uiStyle.textContent = uiCssText
    document.head.append(uiStyle)

    const prefs = createPrefsStore(presets)
    if (prefs.getSnapshot().preset !== 'native') {
      lastActivePreset = prefs.getSnapshot().preset
    }
    const sfx = createAudioSfx({ prefs })
    const bootIntro = createBootIntro({ assets, prefs, sfx })

    function mountSkin() {
      if (disposed || skin) return
      const skinStyle = document.createElement('style')
      skinStyle.id = 'dsh-theme-ruruka-style'
      skinStyle.dataset.rurukaOwned = 'true'
      skinStyle.textContent = skinCssText
      document.head.append(skinStyle)

      const themeEngine = createThemeEngine(ctx, { palettes, prefs, assets })
      themeEngine.sync(ctx.theme?.getTheme?.())
      const backdrop = createBackdrop({ assets, prefs })
      const particles = createParticles({ prefs })
      const composerModes = createComposerModes({ prefs })
      const mascot = createMascot({ assets, prefs, settingsPanel, sfx })
      const domChrome = createDomChrome({ ctx, assets, prefs, themeEngine, backdrop, particles, composerModes, mascot, sfx })

      const offTheme = typeof ctx.on === 'function'
        ? ctx.on('theme/change', (snapshot) => {
          if (disposed || themeEngine.isApplying()) return
          const prevEd = prefs.runtime.edition
          themeEngine.sync(snapshot)
          if (prefs.runtime.edition !== prevEd) {
            backdrop.sync()
            particles.sync()
            domChrome.refresh()
            settingsPanel.syncInPlace()
          }
        })
        : () => {}

      skin = { skinStyle, themeEngine, backdrop, particles, composerModes, mascot, domChrome, offTheme }
    }

    function unmountSkin() {
      if (!skin) return
      const s = skin
      skin = null
      if (typeof s.offTheme === 'function') s.offTheme()
      bootIntro.dispose()
      s.domChrome.dispose()
      s.mascot.dispose()
      s.composerModes.dispose()
      s.particles.dispose()
      s.backdrop.dispose()
      s.themeEngine.dispose()
      s.skinStyle.remove()
      prefs.runtime.edition = 'native'
    }

    const settingsPanel = createSettingsPanel({
      assets,
      presets,
      prefs,
      bootIntro,
      sfx,
      version,
      getLastActivePreset: () => lastActivePreset,
    })

    const unsubPrefs = prefs.subscribe((snap) => {
      if (disposed) return
      if (snap.preset === 'native') {
        unmountSkin()
        settingsPanel.syncInPlace()
        return
      }
      lastActivePreset = snap.preset
      if (!skin) {
        mountSkin()
      } else {
        skin.themeEngine.sync(ctx.theme?.getTheme?.())
        skin.backdrop.sync()
        skin.composerModes.sync()
        skin.particles.sync()
        skin.mascot.sync()
        skin.domChrome.refresh()
      }
      settingsPanel.syncInPlace()
    })

    const onReplay = (e) => {
      if (disposed || prefs.getSnapshot().preset === 'native') return
      if (e?.detail?.id && e.detail.id !== 'dsh-theme-ruruka' && e.detail.id !== '@lumiacgn/dsh-theme-ruruka') return
      bootIntro.play({ force: true })
    }
    window.addEventListener('dsh-theme-ruruka:replay', onReplay)
    window.addEventListener('dsh-theme:replay', onReplay)

    if (prefs.getSnapshot().preset !== 'native') {
      mountSkin()
      settingsPanel.syncInPlace()
      bootIntro.play({ force: false })
    } else {
      prefs.runtime.edition = 'native'
      settingsPanel.syncInPlace()
    }

    return () => {
      if (disposed) return
      disposed = true
      window.removeEventListener('dsh-theme-ruruka:replay', onReplay)
      window.removeEventListener('dsh-theme:replay', onReplay)
      unsubPrefs()
      settingsPanel.dispose()
      unmountSkin()
      bootIntro.dispose()
      sfx.dispose()
      prefs.dispose()
      uiStyle.remove()
    }
  }

  return {
    name: '@lumiacgn/dsh-theme-ruruka',
    isPlugin: true,
    inject: ['theme', 'layout'],
    apply(ctx) {
      ctx.effect(() => {
        let drop = () => {}
        const start = () => { drop = mount(ctx) }
        if (document.body && document.head) {
          start()
          return () => drop()
        }
        document.addEventListener('DOMContentLoaded', start, { once: true })
        return () => {
          document.removeEventListener('DOMContentLoaded', start)
          drop()
        }
      }, '@lumiacgn/dsh-theme-ruruka: runtime')
    },
  }
}
