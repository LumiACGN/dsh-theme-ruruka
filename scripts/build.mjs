#!/usr/bin/env node
/**
 * Zero-dependency bundler for @lumiacgn/dsh-theme-ruruka v0.4 (4K Pastel Manga Editions).
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const SKIN_CSS_ORDER = ['base.css', 'hud-chrome.css', 'boot.css', 'mascot.css']
const UI_CSS_ORDER = ['settings.css']

const JS_ORDER = [
  'svg-assets.js',
  'prefs.js',
  'theme-engine.js',
  'backdrop.js',
  'particles.js',
  'boot-intro.js',
  'audio-sfx.js',
  'composer-modes.js',
  'mascot.js',
  'dom-chrome.js',
  'settings-panel.js',
  'index.js',
]

const PANEL_ART_KEYS = [
  'blush', 'carousel', 'loreve', 'icecream',
  'pink', 'bun', 'glance', 'pop', 'daily',
  'sunset', 'nap', 'swing', 'butterfly',
]

const ASSET_MAP = {
  avatar: 'assets/images/ruruka-avatar.webp',
  bubbleChibi: 'assets/images/ruruka-bubble-chibi.webp',
  centerStandee: 'assets/images/ruruka-center-standee.webp',
  mascotPlatinumIdle: 'assets/mascot/platinum-idle.webp',
  mascotPlatinumCasting: 'assets/mascot/platinum-casting.webp',
  mascotPlatinumHappy: 'assets/mascot/platinum-happy.webp',
  mascotPlatinumDrag: 'assets/mascot/platinum-drag.webp',
  mascotPlatinumShy: 'assets/mascot/platinum-shy.webp',
  mascotPlatinumSleepy: 'assets/mascot/platinum-sleepy.webp',
}
const OPTIONAL_ASSET_MAP = {
  mascotShadowIdle: 'assets/mascot/shadow-idle.webp',
  mascotShadowCasting: 'assets/mascot/shadow-casting.webp',
  mascotShadowHappy: 'assets/mascot/shadow-happy.webp',
  mascotShadowDrag: 'assets/mascot/shadow-drag.webp',
  mascotShadowShy: 'assets/mascot/shadow-shy.webp',
  mascotShadowSleepy: 'assets/mascot/shadow-sleepy.webp',
}
for (const ed of ['duotone', 'manuscript', 'gothic']) {
  for (const art of PANEL_ART_KEYS) {
    ASSET_MAP[`${ed}_${art}`] = `assets/panels/${ed}-${art}.webp`
  }
}

function buildAssetRef(pkgName, relPath) {
  const full = path.join(ROOT, relPath)
  if (!fs.existsSync(full)) throw new Error(`Missing asset file: ${relPath}`)
  const hash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex').slice(0, 8)
  return `plugins/${pkgName}/${relPath.replace(/\\/g, '/')}?v=${hash}`
}

/**
 * Lossless, calc()-safe CSS minifier.
 * Strips comments and redundant whitespace outside quoted strings while
 * preserving spaces around '+' and '-' so calc(100% - 88px) never breaks.
 */
function minifyCss(css) {
  let out = ''
  let i = 0
  const len = css.length
  let inQuote = ''
  let pendingSpace = false

  while (i < len) {
    const ch = css[i]
    if (inQuote) {
      out += ch
      if (ch === '\\' && i + 1 < len) {
        out += css[i + 1]
        i += 2
        continue
      }
      if (ch === inQuote) inQuote = ''
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      if (pendingSpace && out.length > 0 && !'{};,:'.includes(out[out.length - 1])) out += ' '
      pendingSpace = false
      inQuote = ch
      out += ch
      i += 1
      continue
    }
    if (ch === '/' && css[i + 1] === '*') {
      i += 2
      while (i < len && !(css[i] === '*' && css[i + 1] === '/')) i += 1
      i += 2
      continue
    }
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f') {
      pendingSpace = true
      i += 1
      continue
    }
    if (ch === '{' || ch === '}' || ch === ';') {
      pendingSpace = false
      out += ch
      i += 1
      continue
    }
    if (ch === ',' || ch === ':') {
      if (pendingSpace && ch === ':') {
        // Preserve descendant combinator before pseudo-classes (e.g. `header :is(...)`)
        if (out.length > 0 && !'{};,'.includes(out[out.length - 1])) out += ' '
      }
      pendingSpace = false
      out += ch
      i += 1
      continue
    }
    if (pendingSpace && out.length > 0) {
      const prev = out[out.length - 1]
      if (prev !== '{' && prev !== '}' && prev !== ';' && prev !== ',' && prev !== ':') {
        out += ' '
      }
    }
    pendingSpace = false
    out += ch
    i += 1
  }
  return out.trim()
}

function validateCss(css, { requireBackdrop = false } = {}) {
  const stripped = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
  let depth = 0
  for (let i = 0; i < stripped.length; i++) {
    if (stripped[i] === '{') depth += 1
    else if (stripped[i] === '}') depth -= 1
    if (depth < 0) throw new Error('Unbalanced closing brace in CSS bundle')
  }
  if (depth !== 0) throw new Error(`Unbalanced opening braces (depth=${depth}) in CSS bundle`)
  if (/,\s*\{/.test(stripped)) throw new Error('Malformed CSS selector ",{" detected')
  if (requireBackdrop && (!stripped.includes('-webkit-backdrop-filter') || !stripped.includes('backdrop-filter'))) {
    throw new Error('CSS bundle must include both -webkit-backdrop-filter and backdrop-filter')
  }
}

function stripModuleSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=(?:const|let|var|function|async\s+function)\b)/gm, '')
    .trim()
}

function main() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  const palettes = {
    manuscript: JSON.parse(fs.readFileSync(path.join(ROOT, 'theme/tokens-manuscript.json'), 'utf8')),
    gothic: JSON.parse(fs.readFileSync(path.join(ROOT, 'theme/tokens-gothic.json'), 'utf8')),
    duotone: JSON.parse(fs.readFileSync(path.join(ROOT, 'theme/tokens-duotone.json'), 'utf8')),
  }
  const presets = JSON.parse(fs.readFileSync(path.join(ROOT, 'theme/presets.json'), 'utf8'))

  const assetRefs = {}
  for (const [k, rel] of Object.entries(ASSET_MAP)) assetRefs[k] = buildAssetRef(pkg.name, rel)
  for (const [k, rel] of Object.entries(OPTIONAL_ASSET_MAP)) {
    const full = path.join(ROOT, rel)
    if (fs.existsSync(full)) assetRefs[k] = buildAssetRef(pkg.name, rel)
  }
  const mascotHasShadow = Boolean(
    assetRefs.mascotShadowIdle
    && assetRefs.mascotShadowCasting
    && assetRefs.mascotShadowHappy
    && assetRefs.mascotShadowDrag,
  )

  const skinCssText = minifyCss(SKIN_CSS_ORDER.map((f) => `/* --- ${f} --- */\n` + fs.readFileSync(path.join(ROOT, 'theme/styles', f), 'utf8')).join('\n\n'))
  const uiCssText = minifyCss(UI_CSS_ORDER.map((f) => `/* --- ${f} --- */\n` + fs.readFileSync(path.join(ROOT, 'theme/styles', f), 'utf8')).join('\n\n'))
  validateCss(skinCssText, { requireBackdrop: true })
  validateCss(uiCssText)

  const jsParts = JS_ORDER.map((f) => `// --- ${f} ---\n` + stripModuleSyntax(fs.readFileSync(path.join(ROOT, 'src/client', f), 'utf8'))).join('\n\n')

  const bundle = `// Generated by scripts/build.mjs — edit src/client/ and theme/ instead.
window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

    const PLUGIN_VERSION = ${JSON.stringify(pkg.version)};
    const resolveAsset = (ref) => (typeof require?.asset === 'function' ? require.asset(ref) : ref);
    const ASSET_REFS = ${JSON.stringify(assetRefs)};
    const ASSETS = { mascotHasShadow: ${JSON.stringify(mascotHasShadow)} };
    for (const [k, ref] of Object.entries(ASSET_REFS)) {
      ASSETS[k] = resolveAsset(ref);
    }
    const PALETTES = ${JSON.stringify(palettes)};
    const PRESETS = ${JSON.stringify(presets)};
    const SKIN_CSS_TEXT = ${JSON.stringify(skinCssText)};
    const UI_CSS_TEXT = ${JSON.stringify(uiCssText)};

${jsParts.split('\n').map((l) => (l ? '    ' + l : '')).join('\n')}

    const plugin = createRurukaPlugin({
      skinCssText: SKIN_CSS_TEXT,
      uiCssText: UI_CSS_TEXT,
      palettes: PALETTES,
      presets: PRESETS,
      assets: ASSETS,
      version: PLUGIN_VERSION,
    });

    exports.name = plugin.name;
    exports.isPlugin = true;
    exports.inject = plugin.inject;
    exports.apply = plugin.apply;
    return module.exports;
  },
});
`
  new vm.Script(bundle, { filename: 'lib/client.js' })
  const outPath = path.join(ROOT, 'lib/client.js')
  const prev = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : ''
  if (prev === bundle) {
    console.log('lib/client.js unchanged (skipped write).')
    return
  }
  const tmp = outPath + '.tmp'
  fs.writeFileSync(tmp, bundle, 'utf8')
  fs.renameSync(tmp, outPath)
  const kb = Buffer.byteLength(bundle, 'utf8') / 1024
  console.log(`Built lib/client.js (${kb.toFixed(1)} KB / ${(kb / 1024).toFixed(2)} MB) — CSS & JS syntax validated.`)
}

main()
