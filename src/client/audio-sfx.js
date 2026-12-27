/**
 * Lightweight zero-dependency Web Audio API magical-girl SFX synthesizer.
 * Lazily unlocks on first user gesture; cleanly closes AudioContext on dispose().
 */

export function createAudioSfx({ prefs }) {
  let audioCtx = null
  let disposed = false

  function ensureCtx() {
    if (disposed) return null
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    if (!audioCtx) {
      try { audioCtx = new AC() } catch { return null }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
    prefs.runtime.audioUnlocked = audioCtx.state === 'running'
    return audioCtx
  }

  function tone(ctx, freq, delay, dur, peak, type = 'sine', slideTo = null) {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.02, dur * 0.25))
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur + 0.03)
  }

  function play(ev) {
    if (disposed || !prefs.getSnapshot().sfxEnabled) return
    const ctx = ensureCtx()
    if (!ctx || ctx.state !== 'running') return
    const g = 0.055

    if (ev === 'boot') {
      [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => tone(ctx, f, i * 0.08, 0.55, g * (0.9 - i * 0.08), 'triangle'))
    } else if (ev === 'send') {
      tone(ctx, 783.99, 0, 0.1, g * 0.9, 'sine', 1046.5)
      tone(ctx, 1174.66, 0.04, 0.14, g * 0.7, 'triangle')
    } else if (ev === 'reply-done') {
      tone(ctx, 880, 0, 0.24, g * 0.75, 'sine')
      tone(ctx, 1318.5, 0.08, 0.32, g * 0.6, 'triangle')
    } else if (ev === 'theme-toggle') {
      const notes = prefs.runtime.resolvedScheme === 'dark' ? [659.25, 523.25, 392.0] : [523.25, 659.25, 783.99]
      notes.forEach((f, i) => tone(ctx, f, i * 0.06, 0.2, g * 0.65, 'sine'))
    } else if (ev === 'panel-toggle') {
      tone(ctx, 460, 0, 0.08, g * 0.45, 'sine', 640)
    } else {
      tone(ctx, 980, 0, 0.035, g * 0.4, 'sine', 760)
    }
  }

  const onGesture = () => {
    ensureCtx()
    window.removeEventListener('pointerdown', onGesture, true)
    window.removeEventListener('keydown', onGesture, true)
  }
  window.addEventListener('pointerdown', onGesture, true)
  window.addEventListener('keydown', onGesture, true)

  return {
    play,
    dispose() {
      if (disposed) return
      disposed = true
      window.removeEventListener('pointerdown', onGesture, true)
      window.removeEventListener('keydown', onGesture, true)
      if (audioCtx) {
        try { audioCtx.close() } catch { /* ignore */ }
        audioCtx = null
      }
    },
  }
}
