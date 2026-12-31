/**
 * Interactive Composer Visibility Modes:
 *   - persistent : full ornate composer always visible (default)
 *   - capsule    : in active chat, empty unfocused composer collapses into a
 *                  charming magical manga pill; clicking expands it instantly
 *   - scroll     : in active chat, scrolling up through history smoothly hides
 *                  the composer; scrolling down / bottom / focusing brings it back
 *
 * Strictly attribute-driven on [data-composer-seat] and cleans up completely
 * on dispose() with zero leftover attributes, listeners, or timers.
 */

const SEAT_SELECTOR = '[data-composer-seat]'
const INPUT_SELECTOR = '[data-composer-input]'
const SCROLL_SELECTOR = '[data-conversation-scroll]'
const POPOVER_SELECTOR = [
  '[role="menu"]',
  '[role="listbox"]',
  '[role="dialog"]',
  '[aria-modal="true"]',
  '[data-radix-popper-content-wrapper]',
  '[data-floating-ui-portal]',
].join(',')

const CAPSULE_ATTR = 'data-ruruka-composer-capsule'
const HIDDEN_ATTR = 'data-ruruka-composer-hidden'

export function createComposerModes({ prefs }) {
  let disposed = false
  let lastScrollTop = 0
  let scrollRafId = 0
  let pendingScrollTarget = null
  let armedSeats = new Set()
  const trackedSeats = new Set()

  function getSeats() {
    return [...(document.querySelectorAll?.(SEAT_SELECTOR) || [])]
  }

  function isEmptyInput(seat) {
    const input = seat.querySelector?.(INPUT_SELECTOR)
    if (!input) return true
    const txt = (input.value ?? input.textContent ?? '').replace(/\u200B/g, '').trim()
    return txt.length === 0
  }

  function hasOpenPopover(seat) {
    if (seat.querySelector?.('[aria-expanded="true"]')) return true
    const pops = document.querySelectorAll?.(POPOVER_SELECTOR) || []
    for (const pop of pops) {
      if (pop.getAttribute?.('data-state') === 'open') return true
      if (!pop.hidden && pop.getAttribute?.('aria-modal') === 'true') return true
    }
    return false
  }

  function isFocused(seat) {
    const active = document.activeElement
    return Boolean(active && seat.contains?.(active))
  }

  function setAttr(seat, attr, on) {
    if (on) {
      trackedSeats.add(seat)
      if (seat.getAttribute?.(attr) !== '1') seat.setAttribute?.(attr, '1')
    } else if (seat.hasAttribute?.(attr)) {
      seat.removeAttribute?.(attr)
    }
  }

  function clearAll() {
    for (const seat of trackedSeats) {
      seat.removeAttribute?.(CAPSULE_ATTR)
      seat.removeAttribute?.(HIDDEN_ATTR)
    }
    trackedSeats.clear()
    armedSeats.clear()
  }

  function sync() {
    if (disposed) return
    const mode = prefs.getSnapshot().composerMode || 'persistent'
    const activeChat = prefs.runtime.phase === 'active' && !prefs.runtime.panelPage

    if (!activeChat || mode === 'persistent') {
      clearAll()
      return
    }

    const seats = getSeats()
    if (mode === 'capsule') {
      for (const seat of seats) {
        setAttr(seat, HIDDEN_ATTR, false)
        const shouldCollapse = !armedSeats.has(seat) && isEmptyInput(seat) && !isFocused(seat) && !hasOpenPopover(seat)
        setAttr(seat, CAPSULE_ATTR, shouldCollapse)
      }
      return
    }

    if (mode === 'scroll') {
      for (const seat of seats) {
        setAttr(seat, CAPSULE_ATTR, false)
        if (isFocused(seat) || !isEmptyInput(seat) || hasOpenPopover(seat)) {
          setAttr(seat, HIDDEN_ATTR, false)
        }
      }
    }
  }

  function onPointerDown(e) {
    if (disposed) return
    const mode = prefs.getSnapshot().composerMode
    if (mode !== 'capsule' || prefs.runtime.phase !== 'active') return

    const seat = e.target?.closest?.(SEAT_SELECTOR)
    if (seat) {
      if (seat.getAttribute?.(CAPSULE_ATTR) === '1') {
        armedSeats.add(seat)
        setAttr(seat, CAPSULE_ATTR, false)
        const input = seat.querySelector?.(INPUT_SELECTOR)
        window.setTimeout(() => { input?.focus?.() }, 16)
      } else {
        armedSeats.add(seat)
      }
      return
    }

    // Clicked outside any composer or popover -> re-arm empty seats to collapse
    if (!e.target?.closest?.(POPOVER_SELECTOR) && !e.target?.closest?.('.ruruka-settings-drawer')) {
      armedSeats.clear()
      sync()
    }
  }

  function onFocusIn(e) {
    if (disposed) return
    const seat = e.target?.closest?.(SEAT_SELECTOR)
    if (seat) {
      armedSeats.add(seat)
      setAttr(seat, CAPSULE_ATTR, false)
      setAttr(seat, HIDDEN_ATTR, false)
    }
  }

  function onFocusOut() {
    if (disposed) return
    window.setTimeout(() => { if (!disposed) sync() }, 80)
  }

  function onInput(e) {
    if (disposed) return
    const seat = e.target?.closest?.(SEAT_SELECTOR)
    if (seat) {
      armedSeats.add(seat)
      setAttr(seat, CAPSULE_ATTR, false)
      setAttr(seat, HIDDEN_ATTR, false)
    }
  }

  function onScroll(e) {
    if (disposed) return
    if (prefs.getSnapshot().composerMode !== 'scroll' || prefs.runtime.phase !== 'active' || prefs.runtime.panelPage) return
    const target = e.target
    if (!target || typeof target.matches !== 'function' || !target.matches(SCROLL_SELECTOR)) return
    pendingScrollTarget = target
    if (scrollRafId) return
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = 0
      const tgt = pendingScrollTarget
      pendingScrollTarget = null
      if (disposed || !tgt) return
      const st = tgt.scrollTop || 0
      const distFromBottom = (tgt.scrollHeight || 0) - st - (tgt.clientHeight || 0)
      const delta = st - lastScrollTop
      lastScrollTop = st

      if (distFromBottom < 80 || delta > 14) {
        for (const seat of getSeats()) setAttr(seat, HIDDEN_ATTR, false)
      } else if (delta < -18 && distFromBottom > 180) {
        for (const seat of getSeats()) {
          if (!isFocused(seat) && isEmptyInput(seat) && !hasOpenPopover(seat)) {
            setAttr(seat, HIDDEN_ATTR, true)
          }
        }
      }
    })
  }

  function onKeyDown(e) {
    if (disposed || e.isComposing) return
    if (e.key === 'Escape' && prefs.getSnapshot().composerMode === 'capsule') {
      armedSeats.clear()
      window.setTimeout(() => { if (!disposed) sync() }, 40)
    }
  }

  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('focusout', onFocusOut, true)
  document.addEventListener('input', onInput, true)
  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  document.addEventListener('keydown', onKeyDown)

  return { sync, dispose() {
    if (disposed) return
    disposed = true
    if (scrollRafId) {
      window.cancelAnimationFrame(scrollRafId)
      scrollRafId = 0
    }
    pendingScrollTarget = null
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('focusin', onFocusIn, true)
    document.removeEventListener('focusout', onFocusOut, true)
    document.removeEventListener('input', onInput, true)
    document.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('keydown', onKeyDown)
    clearAll()
  } }
}
