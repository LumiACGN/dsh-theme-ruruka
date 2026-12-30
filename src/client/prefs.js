/**
 * Versioned localStorage prefs (v4) for @lumiacgn/dsh-theme-ruruka.
 * Gracefully migrates v3 preferences and stores preset, scene, composer mode,
 * and 6 clean visual toggles.
 */

const STORAGE_KEY = 'dsh-theme-ruruka:prefs:v4'
const LEGACY_KEY = 'dsh-theme-ruruka:prefs:v3'
const VALID_PRESETS = new Set(['dual', 'manuscript', 'gothic', 'duotone', 'native'])
const VALID_SCENES = new Set(['mix', 'nap', 'starlight', 'daily', 'pink', 'icecream', 'blush', 'carousel', 'loreve'])
const VALID_COMPOSER_MODES = new Set(['persistent', 'capsule', 'scroll'])
const VALID_LAUNCHER_MODES = new Set(['capsule', 'mascot'])
const VALID_TRANSFORM_MODES = new Set(['auto', 'manual', 'platinum', 'shadow'])
const VALID_MASCOT_FORMS = new Set(['platinum', 'shadow'])
const BOOL_KEYS = ['panelsEnabled', 'sidebarOrnament', 'particlesEnabled', 'bootEnabled', 'sfxEnabled', 'focusMode']

export function createPrefsStore(presetsConfig) {
  const defaults = { ...presetsConfig.defaults }
  const listeners = new Set()

  const runtime = {
    edition: 'manuscript',       // 'manuscript' | 'gothic' | 'duotone'
    resolvedScheme: 'light',
    phase: 'hero',               // 'hero' | 'active'
    panelPage: false,            // true on Plugins / Automations / non-chat panel pages
    subTab: false,               // true on Trajectory / Stats conversation subtabs
    busy: false,
    globalSessionState: 'idle',  // 'idle' | 'casting' | 'awaiting' | 'done' | 'error'
    narrow: false,
    flanksCrowded: false,
    sidebarSize: 'wide',         // 'wide' | 'narrow' | 'rail'
    audioUnlocked: false,
    fpsTier: 0,
  }

  function sanitize(raw) {
    const out = { ...defaults }
    if (!raw || typeof raw !== 'object') return out
    if (raw.preset === 'duotone') out.preset = 'dual'
    else if (VALID_PRESETS.has(raw.preset)) out.preset = raw.preset
    if (VALID_SCENES.has(raw.scene)) out.scene = raw.scene
    if (VALID_COMPOSER_MODES.has(raw.composerMode)) out.composerMode = raw.composerMode
    if (VALID_LAUNCHER_MODES.has(raw.launcherMode)) out.launcherMode = raw.launcherMode
    if (VALID_TRANSFORM_MODES.has(raw.mascotTransformMode)) out.mascotTransformMode = raw.mascotTransformMode
    if (VALID_MASCOT_FORMS.has(raw.mascotForm)) out.mascotForm = raw.mascotForm
    for (const k of BOOL_KEYS) {
      if (typeof raw[k] === 'boolean') out[k] = raw[k]
    }
    return out
  }

  function readStorage() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        return sanitize(parsed?.data ?? parsed)
      }
      const old = window.localStorage?.getItem(LEGACY_KEY)
      if (old) {
        const parsed = JSON.parse(old)
        return sanitize(parsed?.data ?? parsed)
      }
      return { ...defaults }
    } catch {
      return { ...defaults }
    }
  }

  let current = readStorage()

  function save() {
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 4, data: current }))
    } catch { /* ignore quota */ }
  }

  function notify() {
    const snap = { ...current }
    for (const fn of listeners) {
      try { fn(snap) } catch { /* isolate */ }
    }
  }

  return {
    defaults,
    runtime,
    getSnapshot: () => ({ ...current }),
    update(patch) {
      let changed = false
      const next = { ...current }
      for (const [k, v] of Object.entries(patch || {})) {
        if (!Object.hasOwn(defaults, k)) continue
        if (next[k] !== v) {
          next[k] = v
          changed = true
        }
      }
      if (!changed) return
      current = sanitize(next)
      save()
      notify()
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    dispose() {
      listeners.clear()
    },
  }
}
