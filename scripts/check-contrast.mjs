#!/usr/bin/env node
/**
 * Automated WCAG 2.1 AA/AAA contrast gate for all 3 Ruruka manga editions:
 *   - manuscript (Light · G-pen B&W + ruby heart)
 *   - gothic     (Dark  · Obsidian + antique gold + ruby pop)
 *   - duotone    (Light · Amethyst × Magenta risograph)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const REQUIRED_TOKENS = [
  '--dsw-alias-bg-base',
  '--dsw-alias-bg-layer-1',
  '--dsw-alias-brand-primary',
  '--dsw-alias-label-primary',
  '--dsw-alias-label-primary-foreground',
  '--dsw-alias-label-secondary',
  '--dsw-alias-label-tertiary',
  '--dsw-alias-border-l2',
  '--dsw-alias-border-l3',
  '--dsw-alias-state-error-primary',
  '--dsw-alias-state-success-primary',
  '--dsw-alias-state-warn-primary',
]

function parseColor(str) {
  if (!str || typeof str !== 'string') return null
  const s = str.trim()
  if (s.startsWith('#')) {
    let hex = s.slice(1)
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('') + 'ff'
    else if (hex.length === 4) hex = hex.split('').map((c) => c + c).join('')
    else if (hex.length === 6) hex += 'ff'
    if (hex.length !== 8) return null
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: parseInt(hex.slice(6, 8), 16) / 255,
    }
  }
  const rgba = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(s)
  if (rgba) {
    return { r: Number(rgba[1]), g: Number(rgba[2]), b: Number(rgba[3]), a: rgba[4] !== undefined ? Number(rgba[4]) : 1 }
  }
  return null
}

function composite(fg, bg) {
  const a = fg.a + bg.a * (1 - fg.a)
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 }
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  }
}

function luminance(c) {
  const lin = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
}

function contrastRatio(c1, c2) {
  const l1 = luminance(c1)
  const l2 = luminance(c2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

const WHITE_BACK = { r: 255, g: 255, b: 255, a: 1 }
const DARK_BACK = { r: 10, g: 8, b: 16, a: 1 }

function checkTheme(name, tokens) {
  const errors = []
  const rows = []
  for (const key of REQUIRED_TOKENS) {
    if (!(key in tokens) || typeof tokens[key] !== 'string' || !tokens[key].trim()) {
      errors.push(`[${name}] missing/invalid required token ${key}`)
    }
  }
  for (const [k, v] of Object.entries(tokens)) {
    if (typeof v !== 'string') errors.push(`[${name}] non-string token ${k}`)
  }
  if (tokens['--dsw-alias-bg-base'] !== 'transparent') {
    errors.push(`[${name}] --dsw-alias-bg-base must be "transparent"`)
  }

  const pairs = [
    { fg: '--dsw-alias-label-primary', bg: '--dsw-alias-bg-layer-1', min: 7.0, label: 'primary on layer-1 (AAA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-alias-bg-layer-2', min: 7.0, label: 'primary on layer-2 (AAA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-specific-bubble', min: 7.0, label: 'primary on bubble (AAA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-alias-card-fill', min: 7.0, label: 'primary on card-fill (AAA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-specific-sidebar-fill', min: 7.0, label: 'primary on sidebar (AAA)' },
    { fg: '--dsw-alias-label-secondary', bg: '--dsw-alias-bg-layer-1', min: 4.5, label: 'secondary on layer-1 (AA)' },
    { fg: '--dsw-alias-label-tertiary', bg: '--dsw-alias-bg-layer-1', min: 4.5, label: 'tertiary on layer-1 (AA)' },
    { fg: '--dsw-alias-label-primary-foreground', bg: '--dsw-alias-brand-primary', min: 4.5, label: 'btn-fg on brand (AA)' },
    { fg: '--dsw-alias-brand-text', bg: '--dsw-alias-bg-layer-1', min: 4.5, label: 'brand-text on layer-1 (AA)' },
    { fg: '--dsw-alias-link', bg: '--dsw-alias-bg-layer-1', min: 4.5, label: 'link on layer-1 (AA)' },
    { fg: '--dsw-alias-state-business-primary', bg: '--dsw-alias-bg-layer-1', min: 4.5, label: 'accent on layer-1 (AA)' },
    { fg: '--dsw-alias-state-success-primary', bg: '--dsw-alias-bg-layer-2', min: 4.5, label: 'success on layer-2 (AA)' },
    { fg: '--dsw-alias-state-warn-primary', bg: '--dsw-alias-bg-layer-2', min: 4.5, label: 'warn on layer-2 (AA)' },
    { fg: '--dsw-alias-state-error-primary', bg: '--dsw-alias-bg-layer-2', min: 4.5, label: 'error on layer-2 (AA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-alias-markdown-code-block', min: 7.0, label: 'primary on code-block (AAA)' },
    { fg: '--dsw-alias-toast-label', bg: '--dsw-alias-toast-bg', min: 7.0, label: 'toast label on bg (AAA)' },
    { fg: '--dsw-alias-label-primary', bg: '--dsw-specific-input-major', min: 7.0, label: 'primary on composer (AAA)' },
  ]

  for (const p of pairs) {
    const fg = parseColor(tokens[p.fg])
    const bgRaw = parseColor(tokens[p.bg])
    if (!fg || !bgRaw) {
      errors.push(`[${name}] unparseable ${p.fg} / ${p.bg}`)
      continue
    }
    const bgW = composite(bgRaw, WHITE_BACK)
    const bgD = composite(bgRaw, DARK_BACK)
    const rW = contrastRatio(composite(fg, bgW), bgW)
    const rD = contrastRatio(composite(fg, bgD), bgD)
    const worst = Math.min(rW, rD)
    const pass = worst >= p.min
    rows.push({ label: p.label, rW: rW.toFixed(2), rD: rD.toFixed(2), min: p.min.toFixed(1), pass })
    if (!pass) errors.push(`[${name}] FAIL ${p.label}: worst=${worst.toFixed(2)}:1 (white=${rW.toFixed(2)}, dark=${rD.toFixed(2)}, min=${p.min})`)
  }

  console.log(`\n=== ${name} (${Object.keys(tokens).length} tokens) ===`)
  for (const r of rows) {
    console.log(`  [${r.pass ? 'PASS' : 'FAIL'}] ${r.label.padEnd(28)} white=${r.rW.padStart(5)}:1  dark=${r.rD.padStart(5)}:1  (min ${r.min}:1)`)
  }
  return errors
}

const editions = ['manuscript', 'gothic', 'duotone']
const loaded = {}
for (const ed of editions) {
  loaded[ed] = JSON.parse(fs.readFileSync(path.join(ROOT, `theme/tokens-${ed}.json`), 'utf8'))
}

const keyErrs = []
const baseKeys = Object.keys(loaded.manuscript).sort()
for (const ed of ['gothic', 'duotone']) {
  for (const k of baseKeys) if (!(k in loaded[ed])) keyErrs.push(`Key ${k} missing in ${ed}`)
  for (const k of Object.keys(loaded[ed])) if (!(k in loaded.manuscript)) keyErrs.push(`Extra key ${k} in ${ed}`)
}

const errs = [...keyErrs, ...editions.flatMap((ed) => checkTheme(`ruruka-${ed}`, loaded[ed]))]
if (errs.length) {
  console.error('\nErrors:')
  for (const e of errs) console.error('  ✗ ' + e)
  process.exit(1)
}
console.log('\nAll 3 manga editions (51 contrast assertions) PASSED.')
