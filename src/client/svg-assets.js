/**
 * High-craft bespoke magical-girl manga vector assets for @lumiacgn/dsh-theme-ruruka v0.4.
 * All SVGs use CSS variables (--rk-ink, --rk-accent, --rk-accent-2, --rk-gold, --rk-mint,
 * --rk-berry, --rk-card-bg) so they adapt seamlessly across Manuscript / Gothic / Duotone!
 */

/* Ornate Amethyst & Gold Crescent Magic Wand (faithfully inspired by Image 6) */
export const SVG_MAGIC_WAND = `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g transform="rotate(-38 60 60)">
    <!-- Ambient star dust -->
    <path d="M26 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="var(--rk-accent)" opacity="0.9"/>
    <path d="M94 26l1.5 3.5 3.5 1.5-3.5 1.5L94 36l-1.5-3.5L89 31l3.5-1.5Z" fill="var(--rk-gold)" opacity="0.9"/>
    <circle cx="88" cy="48" r="2.2" fill="var(--rk-berry)" opacity="0.85"/>
    <circle cx="31" cy="52" r="1.8" fill="var(--rk-gold)" opacity="0.8"/>

    <!-- Wand handle shaft (amethyst & gold rings) -->
    <path d="M55 58L65 58L63 98L57 98Z" fill="var(--rk-wand-shaft, #6B46A8)" stroke="var(--rk-border)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M57.5 60L59.5 60L58.5 96L57.5 96Z" fill="rgba(255,255,255,0.38)"/>
    <rect x="53" y="69" width="14" height="4" rx="2" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.4"/>
    <rect x="54.5" y="83" width="11" height="3.5" rx="1.75" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.4"/>
    <!-- Faceted amethyst pommel gem -->
    <path d="M60 97L66 105L60 113L54 105Z" fill="var(--rk-wand-gem, #9A5CE6)" stroke="var(--rk-border)" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60 99L63 105L60 110L57 105Z" fill="rgba(255,255,255,0.35)"/>

    <!-- Golden wing guards -->
    <path d="M53 56C43 52 38 45 36 39C42 41 47 45 53 49Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M67 56C77 52 82 45 84 39C78 41 73 45 67 49Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- Ornate crescent & heart-crystal halo frame -->
    <circle cx="60" cy="34" r="20" fill="var(--rk-card-bg)" fill-opacity="0.72" stroke="var(--rk-wand-shaft, #6B46A8)" stroke-width="5.5"/>
    <circle cx="60" cy="34" r="20" stroke="var(--rk-border)" stroke-width="1.8"/>
    <circle cx="60" cy="34" r="14.5" stroke="var(--rk-gold)" stroke-width="1.6" stroke-dasharray="3 2.5"/>
    <!-- Inner golden star crystal core -->
    <path d="M60 16L63.8 29.5L77 34L63.8 38.5L60 52L56.2 38.5L43 34L56.2 29.5Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M60 23L62.8 31.2L71 34L62.8 36.8L60 45L57.2 36.8L49 34L57.2 31.2Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="60" cy="34" r="3.4" fill="#FFFFFF"/>

    <!-- Flowing pink satin ribbon bow below halo -->
    <path d="M56 54C46 47 36 52 38 61C40 67 49 63 56 58Z" fill="var(--rk-berry)" stroke="var(--rk-border)" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M64 54C74 47 84 52 82 61C80 67 71 63 64 58Z" fill="var(--rk-berry)" stroke="var(--rk-border)" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M55 59C48 68 42 74 37 81L44 79L46 84C51 76 55 69 58 61Z" fill="var(--rk-berry)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M65 59C72 68 78 74 83 81L76 79L74 84C69 76 65 69 62 61Z" fill="var(--rk-berry)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M60 51L65 56L60 62L55 56Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="60" cy="56.5" r="2.2" fill="#FFFFFF"/>
  </g>
</svg>`

/* Cute Manga Double-Scoop Mint & Berry Ice Cream Cone (faithfully inspired by Image 7) */
export const SVG_ICE_CREAM = `<svg viewBox="0 0 100 124" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g transform="rotate(10 50 62)">
    <!-- Sparkle accents -->
    <path d="M18 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="var(--rk-accent)" opacity="0.9"/>
    <path d="M84 36l1.6 4 4 1.6-4 1.6L84 51l-1.6-4-4-1.6 4-1.6Z" fill="var(--rk-gold)" opacity="0.92"/>
    <circle cx="78" cy="18" r="2.2" fill="var(--rk-mint)" opacity="0.9"/>

    <!-- Little wafer straw/spoon sticking out -->
    <path d="M35 28L23 11L28 8L40 25Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- Waffle cone body -->
    <path d="M27 64L73 64L53 113C51.8 116 48.2 116 47 113Z" fill="#E4B37A" stroke="var(--rk-border)" stroke-width="2" stroke-linejoin="round"/>
    <!-- Crisp comic crosshatch -->
    <g stroke="#9B6638" stroke-width="1.2" stroke-linecap="round" opacity="0.72">
      <path d="M33 66L61 93M41 66L65 86M50 66L68 78M37 78L56 101M42 91L52 108"/>
      <path d="M67 66L39 93M59 66L35 86M50 66L32 78M63 78L44 101M58 91L48 108"/>
    </g>
    <!-- Cyan/lilac scalloped paper sleeve -->
    <path d="M37 86L63 86L53 113C51.8 116 48.2 116 47 113Z" fill="#77C6CE" stroke="var(--rk-border)" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M36 86C39 82 43 82 46 86C49 82 51 82 54 86C57 82 61 82 64 86" stroke="var(--rk-border)" stroke-width="1.6" fill="#9CE0E6"/>

    <!-- Lower berry-pink scoop -->
    <path d="M25 58C24 44 35 38 50 38C65 38 76 44 75 58C77 61 75 66 70 66C66 66 64 63 60 66C56 69 52 64 47 67C42 69 38 64 33 66C26 67 23 62 25 58Z" fill="var(--rk-berry)" stroke="var(--rk-border)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 49C36 44 43 43 49 44" stroke="rgba(255,255,255,0.58)" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Choco sprinkles on berry scoop -->
    <circle cx="40" cy="56" r="1.4" fill="#FFF3FA"/>
    <circle cx="62" cy="54" r="1.5" fill="var(--rk-gold)"/>
    <circle cx="53" cy="58" r="1.3" fill="#FFF3FA"/>

    <!-- Upper mint-green scoop -->
    <path d="M29 36C29 21 38 14 50 14C62 14 71 21 71 36C74 39 72 44 66 44C62 44 59 41 55 44C50 47 45 41 40 44C34 46 27 42 29 36Z" fill="var(--rk-mint)" stroke="var(--rk-border)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M35 28C38 22 44 20 50 20" stroke="rgba(255,255,255,0.68)" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="59" cy="27" r="1.4" fill="var(--rk-border)" opacity="0.5"/>
    <circle cx="45" cy="34" r="1.3" fill="var(--rk-border)" opacity="0.45"/>
    <circle cx="63" cy="35" r="1.3" fill="#FFFFFF" opacity="0.8"/>

    <!-- Tiny glossy cherry / berry gem on top -->
    <circle cx="54" cy="14" r="5" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1.7"/>
    <circle cx="52.2" cy="12.2" r="1.5" fill="#FFFFFF" opacity="0.9"/>
  </g>
</svg>`

/* Gothic-Magical Double Ribbon Bow + Faceted Heart Gem Crest */
export const SVG_CENTER_BOW_CREST = `<svg viewBox="0 0 180 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Lace wings -->
  <path d="M12 24C28 24 44 16 58 26C44 34 28 32 12 24Z" fill="var(--rk-card-bg)" fill-opacity="0.85" stroke="var(--rk-border)" stroke-width="1.6"/>
  <path d="M168 24C152 24 136 16 122 26C136 34 152 32 168 24Z" fill="var(--rk-card-bg)" fill-opacity="0.85" stroke="var(--rk-border)" stroke-width="1.6"/>
  <!-- Outer bow tails -->
  <path d="M78 30C66 40 54 46 42 52L52 44L48 39C60 35 69 30 78 26Z" fill="var(--rk-bow-dark, #261C34)" stroke="var(--rk-border)" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M102 30C114 40 126 46 138 52L128 44L132 39C120 35 111 30 102 26Z" fill="var(--rk-bow-dark, #261C34)" stroke="var(--rk-border)" stroke-width="1.7" stroke-linejoin="round"/>
  <!-- Main gothic ribbon loops -->
  <path d="M86 24C69 6 42 9 46 27C49 38 72 34 86 28Z" fill="var(--rk-bow-dark, #261C34)" stroke="var(--rk-gold)" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M94 24C111 6 138 9 134 27C131 38 108 34 94 28Z" fill="var(--rk-bow-dark, #261C34)" stroke="var(--rk-gold)" stroke-width="1.9" stroke-linejoin="round"/>
  <!-- Inner ruby satin folds + specular silk sheen -->
  <path d="M82 24C71 14 54 16 56 26C58 31 72 29 82 26Z" fill="var(--rk-accent)" opacity="0.82"/>
  <path d="M98 24C109 14 126 16 124 26C122 31 108 29 98 26Z" fill="var(--rk-accent)" opacity="0.82"/>
  <path d="M55 18C61 13 71 13 78 19" stroke="rgba(255,255,255,0.48)" stroke-width="1.35" stroke-linecap="round"/>
  <path d="M125 18C119 13 109 13 102 19" stroke="rgba(255,255,255,0.48)" stroke-width="1.35" stroke-linecap="round"/>
  <!-- Starry flanking pips -->
  <path d="M26 13l1.4 3.6L31 18l-3.6 1.4L26 23l-1.4-3.6L21 18l3.6-1.4Z" fill="var(--rk-accent)"/>
  <path d="M154 13l1.4 3.6L159 18l-3.6 1.4L154 23l-1.4-3.6L150 18l3.6-1.4Z" fill="var(--rk-accent)"/>
  <!-- Gold-rimmed heart jewel clasp with fine facet highlights -->
  <path d="M90 12L99 24L90 38L81 24Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M90 15L96.2 24L90 34.5L83.8 24Z" stroke="rgba(255,255,255,0.42)" stroke-width="0.7" fill="none"/>
  <path d="M90 32.5C82 27 81 20.5 85.8 19C87.9 18.4 89.4 19.8 90 21C90.6 19.8 92.1 18.4 94.2 19C99 20.5 98 27 90 32.5Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1.1"/>
  <circle cx="87.2" cy="22.6" r="1.4" fill="#FFFFFF" opacity="0.92"/>
  <circle cx="92.8" cy="27.2" r="0.8" fill="rgba(255,255,255,0.68)"/>
</svg>`

/* Intricate Baroque-Manga Sidebar Corner Filigree */
export const SVG_SIDEBAR_CORNER = `<svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Crisp manga crop-mark double angle -->
  <path d="M5 48V12C5 8 8 5 12 5H48" stroke="var(--rk-border)" stroke-width="1.8" stroke-linecap="square"/>
  <path d="M10 42V17C10 13 13 10 17 10H42" stroke="var(--rk-accent)" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Baroque lace curl scroll -->
  <path d="M10 26C16 26 20 22 20 17C20 14 23 12 26 14" stroke="var(--rk-gold)" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M26 10C26 16 22 20 17 20C14 20 12 23 14 26" stroke="var(--rk-gold)" stroke-width="1.4" stroke-linecap="round"/>
  <!-- Corner diamond star gem -->
  <path d="M12 12L17 14.5L19.5 19.5L14.5 17Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="0.9"/>
  <circle cx="9.5" cy="9.5" r="2.2" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="0.9"/>
  <circle cx="34" cy="10" r="1.4" fill="var(--rk-accent)"/>
  <circle cx="10" cy="34" r="1.4" fill="var(--rk-accent)"/>
</svg>`

/* Seamless repeatable SVG double-scallop eyelet lace border strip (top/header/composer edges) */
export const SVG_LACE_TILE_DATA_URI = (color = '#16141A', accent = '#B01957', fill = '#FFFFFF') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="28" viewBox="0 0 56 28">`
    + `<path d="M0 0h56v8c-4 0-6 14-14 14S32 8 28 8 22 22 14 22 4 8 0 8Z" fill="${fill}" fill-opacity="0.95" stroke="${color}" stroke-width="1.35"/>`
    + `<path d="M2 6c4.2 0 6.2 12.2 12 12.2S21.8 6 28 6s8.2 12.2 14 12.2S49.8 6 54 6" fill="none" stroke="${color}" stroke-width="0.65" stroke-opacity="0.45" stroke-dasharray="1.8 2"/>`
    + `<path d="M0 3.8h56" stroke="${accent}" stroke-width="0.95" stroke-dasharray="3 3"/>`
    + `<circle cx="14" cy="14" r="2.6" fill="${accent}" opacity="0.88"/>`
    + `<circle cx="14" cy="14" r="1" fill="${fill}" opacity="0.9"/>`
    + `<circle cx="42" cy="14" r="2.6" fill="${accent}" opacity="0.88"/>`
    + `<circle cx="42" cy="14" r="1" fill="${fill}" opacity="0.9"/>`
    + `<circle cx="8" cy="10" r="1" fill="${color}" opacity="0.55"/>`
    + `<circle cx="20" cy="10" r="1" fill="${color}" opacity="0.55"/>`
    + `<circle cx="36" cy="10" r="1" fill="${color}" opacity="0.55"/>`
    + `<circle cx="48" cy="10" r="1" fill="${color}" opacity="0.55"/>`
    + `<path d="M28 10.6l1.3 3.1 3.1 1.3-3.1 1.3L28 19.4l-1.3-3.1-3.1-1.3 3.1-1.3Z" fill="${color}" opacity="0.72"/>`
    + `<circle cx="28" cy="24.2" r="1.15" fill="${accent}" opacity="0.6"/>`
    + `<circle cx="14" cy="25.2" r="1.3" fill="${fill}" stroke="${color}" stroke-width="0.65" opacity="0.9"/>`
    + `<circle cx="42" cy="25.2" r="1.3" fill="${fill}" stroke="${color}" stroke-width="0.65" opacity="0.9"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Crisp Vector Manga SFX Stamps */
export const SVG_SFX_KIRA = `<svg viewBox="0 0 180 62" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <text x="90" y="42" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="30" letter-spacing="1" fill="var(--rk-card-bg)" stroke="var(--rk-border)" stroke-width="7" paint-order="stroke fill">キラッ★</text>
  <text x="90" y="42" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="30" letter-spacing="1" fill="var(--rk-accent)">キラッ★</text>
</svg>`

export const SVG_SFX_DOKI = `<svg viewBox="0 0 180 62" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <text x="90" y="42" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="30" letter-spacing="1" fill="#FFFFFF" stroke="var(--rk-border)" stroke-width="7" paint-order="stroke fill">ドキッ♥</text>
  <text x="90" y="42" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="30" letter-spacing="1" fill="var(--rk-berry)">ドキッ♥</text>
</svg>`

export const SVG_SFX_SHUWA = `<svg viewBox="0 0 180 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <text x="90" y="38" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="24" letter-spacing="1" fill="#FFFFFF" stroke="var(--rk-border)" stroke-width="6" paint-order="stroke fill">シュワッ✦</text>
  <text x="90" y="38" text-anchor="middle" font-family="'Meiryo','Yu Gothic','Microsoft YaHei',sans-serif" font-weight="900" font-size="24" letter-spacing="1" fill="var(--rk-mint)">シュワッ✦</text>
</svg>`

export const SVG_SPEEDLINES = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g stroke="currentColor" stroke-linecap="round">
    ${Array.from({ length: 56 }, (_, i) => {
      const a = (i / 56) * Math.PI * 2
      const r0 = 280 + (i % 5) * 36
      const r1 = 980
      const x1 = (800 + Math.cos(a) * r0).toFixed(1)
      const y1 = (380 + Math.sin(a) * r0).toFixed(1)
      const x2 = (800 + Math.cos(a) * r1).toFixed(1)
      const y2 = (380 + Math.sin(a) * r1).toFixed(1)
      const sw = (i % 4 === 0 ? 2.6 : i % 2 === 0 ? 1.5 : 0.9)
      const op = (i % 3 === 0 ? 0.22 : 0.12)
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${sw}" stroke-opacity="${op}"/>`
    }).join('')}
  </g>
</svg>`

export const SVG_STARRY_CROWN = `<svg viewBox="0 0 180 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M14 42C44 20 72 14 90 14C108 14 136 20 166 42" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M34 32L42 18L50 28" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M130 28L138 18L146 32" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M74 16L90 4L106 16" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M90 18L97 29L90 44L83 29L90 18Z" fill="var(--rk-accent)" stroke="currentColor" stroke-width="1.2"/>
  <path d="M42 26L44.2 31L49.2 33.2L44.2 35.4L42 40.4L39.8 35.4L34.8 33.2L39.8 31L42 26Z" fill="currentColor"/>
  <path d="M138 26L140.2 31L145.2 33.2L140.2 35.4L138 40.4L135.8 35.4L130.8 33.2L135.8 31L138 26Z" fill="currentColor"/>
</svg>`

export const SVG_MAGIC_CIRCLE = `<svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="160" cy="160" r="146" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.58"/>
  <circle cx="160" cy="160" r="134" stroke="currentColor" stroke-width="1.1" stroke-dasharray="6 6" stroke-opacity="0.82"/>
  <circle cx="160" cy="160" r="106" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.72"/>
  <polygon points="160,26 276,227 44,227" stroke="currentColor" stroke-width="1" stroke-opacity="0.55" fill="none"/>
  <polygon points="160,294 44,93 276,93" stroke="currentColor" stroke-width="1" stroke-opacity="0.55" fill="none"/>
  <circle cx="160" cy="26" r="4.5" fill="var(--rk-accent)"/>
  <circle cx="160" cy="294" r="4.5" fill="currentColor"/>
  <circle cx="276" cy="227" r="3.5" fill="var(--rk-gold)"/>
  <circle cx="44" cy="227" r="3.5" fill="var(--rk-gold)"/>
</svg>`

export const SVG_DIAMOND_STAR = `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M8 1L9.9 6.1L15 8L9.9 9.9L8 15L6.1 9.9L1 8L6.1 6.1L8 1Z" fill="currentColor"/>
</svg>`

/* Compact crisp 24x24 Magic Wand icon (selected sidebar session row) */
export const SVG_MINI_WAND_URI = (stroke = '#6A4E94', accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    + `<g transform="rotate(-38 12 12)">`
    + `<rect x="10.6" y="11" width="2.8" height="9" rx="1" fill="${shaft}" stroke="${stroke}" stroke-width="1"/>`
    + `<path d="M12 19.6l1.7 1.9L12 23.2l-1.7-1.7Z" fill="${shaft}" stroke="${stroke}" stroke-width="0.9"/>`
    + `<circle cx="12" cy="7" r="4.4" fill="#FFF8FE" stroke="${shaft}" stroke-width="1.6"/>`
    + `<circle cx="12" cy="7" r="4.4" stroke="${stroke}" stroke-width="0.8"/>`
    + `<path d="M12 3.4l1 2.7 2.6.9-2.6.9-1 2.7-1-2.7-2.6-.9 2.6-.9Z" fill="${gold}" stroke="${stroke}" stroke-width="0.6"/>`
    + `<circle cx="12" cy="7" r="1.2" fill="${accent}"/>`
    + `<path d="M11 11.4c-2.6-1.4-4.2-.2-3.7 1.5.4 1.3 2.1.7 3.7-.3ZM13 11.4c2.6-1.4 4.2-.2 3.7 1.5-.4 1.3-2.1.7-3.7-.3Z" fill="${accent}" stroke="${stroke}" stroke-width="0.8"/>`
    + `<circle cx="12" cy="11.6" r="1.2" fill="${gold}" stroke="${stroke}" stroke-width="0.7"/>`
    + `</g>`
    + `<path d="M19.5 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" fill="${accent}"/>`
    + `<circle cx="5" cy="5.5" r="1" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Compact crisp 20x24 Mint & Berry Ice Cream Cone icon (unselected sidebar session row) */
export const SVG_MINI_ICECREAM_URI = (stroke = '#765D94', mint = '#6ED4B6', berry = '#E676A8') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 24" fill="none">`
    + `<g transform="rotate(8 10 12)">`
    + `<path d="M5.6 12.6h8.8L10.6 21.8c-.3.6-.9.6-1.2 0Z" fill="#E4B37A" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>`
    + `<path d="M7.6 16.5h4.8l-1.8 5.2c-.3.6-.9.6-1.2 0Z" fill="#82CFD6" stroke="${stroke}" stroke-width="0.9"/>`
    + `<circle cx="10" cy="11.2" r="4.5" fill="${berry}" stroke="${stroke}" stroke-width="1"/>`
    + `<circle cx="10" cy="6.6" r="4.0" fill="${mint}" stroke="${stroke}" stroke-width="1"/>`
    + `<path d="M7.8 5.6c.6-1 1.6-1.4 2.6-1.3" stroke="rgba(255,255,255,0.8)" stroke-width="1.2" stroke-linecap="round"/>`
    + `<circle cx="11.2" cy="2.9" r="1.4" fill="${berry}" stroke="${stroke}" stroke-width="0.8"/>`
    + `</g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Delicate 24x6 micro lace & star strip for selected session card bottom edge */
export const SVG_MINI_LACE_TRIM_URI = (stroke = '#8B76AE', accent = '#DF5A94') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="6" viewBox="0 0 24 6" fill="none">`
    + `<path d="M0 5.5c2-3.8 4-3.8 6 0 2-3.8 4-3.8 6 0 2-3.8 4-3.8 6 0 2-3.8 4-3.8 6 0" stroke="${stroke}" stroke-width="0.9" stroke-opacity="0.78"/>`
    + `<circle cx="3" cy="4.2" r="0.9" fill="${accent}" opacity="0.85"/>`
    + `<circle cx="15" cy="4.2" r="0.9" fill="${accent}" opacity="0.85"/>`
    + `<path d="M9 2.2l.6 1.2 1.2.6-1.2.6L9 5.8 8.4 4.6 7.2 4l1.2-.6Z" fill="${accent}" opacity="0.9"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Spinning 24x24 Magical-Girl Hexagram Circle (sidebar loading / casting state) */
export const SVG_MINI_MAGIC_CIRCLE_URI = (stroke = '#8B76AE', accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    + `<circle cx="12" cy="12" r="10.2" stroke="${shaft}" stroke-width="1.3" stroke-dasharray="2.4 1.8"/>`
    + `<circle cx="12" cy="12" r="7.8" stroke="${gold}" stroke-width="1"/>`
    + `<polygon points="12,3.8 19.1,16.1 4.9,16.1" stroke="${accent}" stroke-width="1" fill="none"/>`
    + `<polygon points="12,20.2 4.9,7.9 19.1,7.9" stroke="${shaft}" stroke-width="1" fill="none"/>`
    + `<circle cx="12" cy="12" r="2.2" fill="${accent}" stroke="${stroke}" stroke-width="0.7"/>`
    + `<circle cx="12" cy="12" r="0.9" fill="#FFFFFF"/>`
    + `<circle cx="12" cy="1.8" r="1" fill="${gold}"/>`
    + `<circle cx="12" cy="22.2" r="1" fill="${accent}"/>`
    + `<circle cx="1.8" cy="12" r="0.9" fill="${accent}"/>`
    + `<circle cx="22.2" cy="12" r="0.9" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Radiant 24x24 Magic Cast Complete Crystal Star Burst (replaces plain green dot) */
export const SVG_MINI_SPELL_DONE_URI = (stroke = '#765D94', accent = '#DF5A94', gold = '#D4A456', mint = '#6ED4B6') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    + `<circle cx="12" cy="12" r="8.8" fill="${mint}" fill-opacity="0.22" stroke="${mint}" stroke-width="0.9" stroke-dasharray="2 2"/>`
    + `<path d="M12 2.8l2.2 6.4 6.4 2.2-6.4 2.2L12 20l-2.2-6.4L3.4 11.4l6.4-2.2Z" fill="${mint}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>`
    + `<path d="M12 6.4l1.3 3.7 3.7 1.3-3.7 1.3L12 16.4l-1.3-3.7L7 11.4l3.7-1.3Z" fill="${gold}"/>`
    + `<circle cx="12" cy="11.4" r="1.6" fill="#FFFFFF"/>`
    + `<path d="M19.2 4.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" fill="${accent}"/>`
    + `<circle cx="4.8" cy="18.6" r="1.1" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Enchanted 24x24 Star-Bell Charm (waiting for answer / confirmation — replaces plain yellow dot) */
export const SVG_MINI_SPELL_WAIT_URI = (stroke = '#765D94', accent = '#DF5A94', gold = '#D4A456') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    + `<path d="M12 3.2c-3.4 0-5.6 2.8-5.6 6.4 0 2.9-.8 4.9-2.2 6.4h15.6c-1.4-1.5-2.2-3.5-2.2-6.4 0-3.6-2.2-6.4-5.6-6.4Z" fill="${gold}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<path d="M8.8 7.4c.5-1.6 1.7-2.6 3.2-2.6" stroke="rgba(255,255,255,0.75)" stroke-width="1.2" stroke-linecap="round"/>`
    + `<circle cx="12" cy="18" r="2.2" fill="${accent}" stroke="${stroke}" stroke-width="1"/>`
    + `<path d="M12 3.2L9.4 1.6l.6 2.8ZM12 3.2l2.6-1.6-.6 2.8Z" fill="${accent}" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>`
    + `<path d="M19.5 4.8l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z" fill="${accent}"/>`
    + `<circle cx="4.4" cy="6.6" r="1" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Ruby 24x24 Warning Crystal Star (error / interrupted spell — replaces plain red dot) */
export const SVG_MINI_SPELL_ERR_URI = (stroke = '#765D94', accent = '#C83E80', gold = '#D4A456') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    + `<path d="M12 2.4l8.4 9.6L12 21.6 3.6 12Z" fill="${accent}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<path d="M12 5.4l5.4 6.6-5.4 6.6-5.4-6.6Z" fill="rgba(255,255,255,0.2)"/>`
    + `<rect x="11" y="7.4" width="2" height="6.2" rx="1" fill="#FFFFFF"/>`
    + `<circle cx="12" cy="16.1" r="1.2" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Delicate 88x56 low-opacity interior watermark for user speech bubbles (tiara + teardrop gem + mini butterfly) */
export const SVG_BUBBLE_WATERMARK_URI = (stroke = '#8B76AE', accent = '#DF5A94', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="56" viewBox="0 0 88 56" fill="none" opacity="0.24">`
    /* Signature bat-star tiara arc */
    + `<path d="M8 38C22 28 38 25 48 27C58 25 70 28 80 37" stroke="${shaft}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M22 31l4-8 4 6 6-4 2 5M68 31l-3-7-5 5-5-3-2 4" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round"/>`
    /* Forehead amethyst teardrop gem */
    + `<path d="M48 31c3.5 4.8 4.2 8.2 0 11.4-4.2-3.2-3.5-6.6 0-11.4Z" fill="${shaft}" stroke="${gold}" stroke-width="1.1"/>`
    /* Tiny fluttering butterfly silhouette */
    + `<path d="M70 14c-4.5-4.5-9.5-1-6 4.2 2.4 3.4 5.2 1.8 6 0 .8 1.8 3.6 3.4 6 0 3.5-5.2-1.5-8.7-6-4.2Z" fill="${accent}"/>`
    + `<path d="M70 19c-2 2.2-3.5 5-1.4 6 1.2.5 1.4-1.2 1.4-2.2 0 1 .2 2.7 1.4 2.2 2.1-1 .6-3.8-1.4-6Z" fill="${shaft}" opacity="0.85"/>`
    /* Twin delicate sparkle stars */
    + `<path d="M18 18l1.2 3.2L22.4 22l-3.2 1.2L18 26.4l-1.2-3.2L13.6 22l3.2-1.2Z" fill="${gold}"/>`
    + `<path d="M56 12l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" fill="${accent}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Crisp 40x34 Amethyst & Sakura Butterfly Ribbon Tail Charm (bottom-right of user speech bubble) */
export const SVG_BUBBLE_TAIL_CHARM_URI = (stroke = '#765D94', accent = '#DF5A94', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="34" viewBox="0 0 40 34" fill="none">`
    /* Flowing sakura ribbon tails */
    + `<path d="M18 17c-4 6-8 10-12 14l4.5-1 1.2 3c3.5-4.5 6.2-9 8.3-14Z" fill="${accent}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<path d="M22 17c4 6 8 10 12 14l-4.5-1-1.2 3c-3.5-4.5-6.2-9-8.3-14Z" fill="${shaft}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
    /* Upper butterfly wings */
    + `<path d="M19 15C13 4 4 7 6 15c1.5 5 8 4 13 2Z" fill="${shaft}" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round"/>`
    + `<path d="M21 15C27 4 36 7 34 15c-1.5 5-8 4-13 2Z" fill="${accent}" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round"/>`
    /* Translucent inner shimmer dots */
    + `<circle cx="11.5" cy="12" r="2" fill="rgba(255,255,255,0.6)"/>`
    + `<circle cx="28.5" cy="12" r="2" fill="rgba(255,255,255,0.6)"/>`
    /* Lower mini wings */
    + `<path d="M18 17c-5 2-8 6-5 8.5 2.5 2 5.5-.5 6.5-5Z" fill="${accent}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="M22 17c5 2 8 6 5 8.5-2.5 2-5.5-.5-6.5-5Z" fill="${shaft}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>`
    /* Center golden heart-diamond jewel clasp */
    + `<path d="M20 11.4l4 4.6-4 5-4-5Z" fill="${gold}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<circle cx="20" cy="15.8" r="1.5" fill="#FFFFFF"/>`
    /* Tiny sparkle */
    + `<path d="M35 5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" fill="${gold}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Closed 24x24 Amethyst & Gold Magical Grimoire (collapsed workspace folder icon) */
export const SVG_GRIMOIRE_CLOSED_URI = (stroke = '#6A4E94', accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4', fill = '#FFF8FC') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    /* Soft sakura ribbon bookmark peeking from bottom */
    + `<path d="M13.5 18.8v3.6l1.4-1.2 1.4 1.2v-3.6Z" fill="${accent}" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>`
    /* Back cover & cream page edge block */
    + `<rect x="4.5" y="3.2" width="15" height="16.4" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.15"/>`
    + `<path d="M6 17.5h12.2v1.6H6c-.8 0-1.2-.3-1.2-.8s.4-.8 1.2-.8Z" fill="${fill}" stroke="${stroke}" stroke-width="0.8"/>`
    + `<path d="M8.5 18.2h8.8" stroke="${gold}" stroke-width="0.7" stroke-dasharray="1.5 1.2"/>`
    /* Hardcover front board */
    + `<rect x="4.2" y="2.6" width="14.2" height="15.2" rx="1.8" fill="${shaft}" stroke="${stroke}" stroke-width="1.2"/>`
    /* Amethyst spine & golden ribs */
    + `<path d="M6.8 2.6v15.2" stroke="${stroke}" stroke-width="1"/>`
    + `<path d="M4.2 6h2.6M4.2 10.2h2.6M4.2 14.4h2.6" stroke="${gold}" stroke-width="1.2" stroke-linecap="round"/>`
    /* Golden corner clasps */
    + `<path d="M15.6 2.6h2.2c.4 0 .6.2.6.6v2.2M18.4 15v2.2c0 .4-.2.6-.6.6h-2.2" stroke="${gold}" stroke-width="1.35" stroke-linecap="round"/>`
    /* Inner gold border hairline */
    + `<rect x="8.2" y="4.5" width="8.5" height="11.4" rx="1" stroke="${gold}" stroke-width="0.8" stroke-opacity="0.82"/>`
    /* Center ruby-pink heart/star jewel seal */
    + `<path d="M12.45 6.4l1.15 2.75 2.75 1.15-2.75 1.15-1.15 2.75-1.15-2.75-2.75-1.15 2.75-1.15Z" fill="${gold}" stroke="${stroke}" stroke-width="0.65" stroke-linejoin="round"/>`
    + `<path d="M12.45 12.1c-1.5-1.1-1.7-2.2-.8-2.6.4-.2.7.1.8.3.1-.2.4-.5.8-.3.9.4.7 1.5-.8 2.6Z" fill="${accent}"/>`
    + `<circle cx="12.1" cy="9.9" r="0.55" fill="#FFFFFF" opacity="0.9"/>`
    /* Tiny sparkle above book */
    + `<path d="M19.8 1.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5Z" fill="${accent}"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Opened 24x24 Glowing Magical Grimoire (expanded workspace folder icon) */
export const SVG_GRIMOIRE_OPEN_URI = (stroke = '#6A4E94', accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4', fill = '#FFF8FC') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">`
    /* Soft magical aura glow behind floating star */
    + `<circle cx="12" cy="6.2" r="4.8" fill="${gold}" fill-opacity="0.22"/>`
    /* Open hardcover outer boards */
    + `<path d="M1.8 8.8c0-.8.5-1.3 1.3-1.4 3.1-.3 6.2.4 8.9 2.1 2.7-1.7 5.8-2.4 8.9-2.1.8.1 1.3.6 1.3 1.4v9.4c0 .7-.5 1.2-1.2 1.3-3.2.2-6.3.7-9 2.3-2.7-1.6-5.8-2.1-9-2.3-.7-.1-1.2-.6-1.2-1.3Z" fill="${shaft}" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>`
    /* Golden outer clasp corners */
    + `<path d="M1.8 16.5v1.6c0 .7.5 1.2 1.2 1.3h1.8M22.2 16.5v1.6c0 .7-.5 1.2-1.2 1.3h-1.8" stroke="${gold}" stroke-width="1.2" stroke-linecap="round"/>`
    /* Arched twin cream parchment pages */
    + `<path d="M3.2 8.9c2.8-.7 6.1-.1 8.8 1.9v9.1c-2.6-1.6-5.9-2.2-8.8-1.6Z" fill="${fill}" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>`
    + `<path d="M20.8 8.9c-2.8-.7-6.1-.1-8.8 1.9v9.1c2.6-1.6 5.9-2.2 8.8-1.6Z" fill="${fill}" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>`
    /* Tiny golden & lilac rune lines on pages */
    + `<path d="M4.8 11.4c1.6-.2 3.3.1 4.9.8M4.8 13.5c1.7-.2 3.5.1 5.1.8M4.8 15.6c1.5-.2 2.9 0 4.3.6" stroke="${shaft}" stroke-width="0.8" stroke-linecap="round" stroke-opacity="0.78"/>`
    + `<path d="M19.2 11.4c-1.6-.2-3.3.1-4.9.8M19.2 13.5c-1.7-.2-3.5.1-5.1.8M19.2 15.6c-1.5-.2-2.9 0-4.3.6" stroke="${gold}" stroke-width="0.8" stroke-linecap="round" stroke-opacity="0.9"/>`
    /* Center pink ribbon bookmark draping down crease */
    + `<path d="M11.3 10.8h1.4v10.2l-.7-.8-.7.8Z" fill="${accent}"/>`
    /* Floating glowing 4-point star crystal spark above spine */
    + `<path d="M12 1.8l1.25 3.15 3.15 1.25-3.15 1.25L12 10.6l-1.25-3.15L7.6 6.2l3.15-1.25Z" fill="${gold}" stroke="${stroke}" stroke-width="0.65" stroke-linejoin="round"/>`
    + `<circle cx="12" cy="6.2" r="1.25" fill="${accent}"/>`
    + `<circle cx="11.7" cy="5.85" r="0.5" fill="#FFFFFF"/>`
    /* Flanking micro sparkles */
    + `<circle cx="6.2" cy="5.4" r="0.9" fill="${accent}" opacity="0.85"/>`
    + `<circle cx="17.8" cy="5.0" r="0.85" fill="${gold}" opacity="0.9"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Radial 36x36 Starlight & Sakura Burst for grimoire page-flip animation */
export const SVG_GRIMOIRE_BURST_URI = (accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">`
    + `<circle cx="18" cy="18" r="11" stroke="${gold}" stroke-width="1" stroke-dasharray="3 2.5" stroke-opacity="0.85"/>`
    + `<circle cx="18" cy="18" r="15.2" stroke="${shaft}" stroke-width="0.7" stroke-opacity="0.45"/>`
    + `<path d="M18 1.6l1.1 2.9 2.9 1.1-2.9 1.1L18 9.6l-1.1-2.9L14 5.6l2.9-1.1Z" fill="${gold}"/>`
    + `<path d="M30.2 7.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" fill="${accent}"/>`
    + `<path d="M5.8 7.8l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z" fill="${shaft}"/>`
    + `<path d="M29.4 25.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z" fill="${gold}"/>`
    + `<path d="M6.4 25.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z" fill="${accent}"/>`
    + `<circle cx="18" cy="31.5" r="1.2" fill="${accent}" opacity="0.8"/>`
    + `<circle cx="32.4" cy="18" r="1.1" fill="${gold}" opacity="0.85"/>`
    + `<circle cx="3.6" cy="18" r="1.1" fill="${shaft}" opacity="0.8"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* Embossed Grimoire Watermark (crescent moon + magic circle + constellation + sakura petals) */
export const SVG_SIDEBAR_WATERMARK = `<svg viewBox="0 0 220 340" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Thin celestial orbit rings -->
  <circle cx="110" cy="168" r="92" stroke="currentColor" stroke-width="1" stroke-dasharray="4 6" stroke-opacity="0.72"/>
  <circle cx="110" cy="168" r="76" stroke="var(--rk-gold)" stroke-width="0.9" stroke-opacity="0.65"/>
  <circle cx="110" cy="168" r="56" stroke="var(--rk-accent)" stroke-width="0.7" stroke-dasharray="2 5" stroke-opacity="0.55"/>
  <!-- Upper & lower compass spires -->
  <path d="M110 24v46M110 266v46M20 168h22M178 168h22" stroke="currentColor" stroke-width="0.85" stroke-linecap="round" stroke-opacity="0.5"/>
  <path d="M110 14l4 10-4 4-4-4Z" fill="var(--rk-gold)" fill-opacity="0.75"/>
  <path d="M110 324l4-10-4-4-4 4Z" fill="var(--rk-accent)" fill-opacity="0.7"/>
  <!-- Delicate crescent moon cradled inside the circle -->
  <path d="M126 116a52 52 0 1 0 30 88 42 42 0 1 1-30-88Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.25" stroke-opacity="0.75"/>
  <!-- Fine constellation arc connecting diamond stars -->
  <path d="M46 106L74 88L108 102L144 74L176 96" stroke="var(--rk-gold)" stroke-width="0.8" stroke-dasharray="2 3" stroke-opacity="0.7"/>
  <path d="M52 246L88 262L134 250L170 228" stroke="var(--rk-accent)" stroke-width="0.8" stroke-dasharray="2 3" stroke-opacity="0.65"/>
  <!-- Star gems -->
  <path d="M74 80l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="var(--rk-gold)" fill-opacity="0.85"/>
  <path d="M144 68l1.6 4.4 4.4 1.6-4.4 1.6L144 80l-1.6-4.4L138 74l4.4-1.6Z" fill="var(--rk-accent)" fill-opacity="0.8"/>
  <path d="M106 164l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="currentColor" fill-opacity="0.55"/>
  <path d="M88 256l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="var(--rk-gold)" fill-opacity="0.8"/>
  <circle cx="46" cy="106" r="2.2" fill="var(--rk-accent)" fill-opacity="0.7"/>
  <circle cx="176" cy="96" r="2" fill="var(--rk-gold)" fill-opacity="0.75"/>
  <circle cx="170" cy="228" r="2.2" fill="currentColor" fill-opacity="0.65"/>
  <!-- Floating sakura petal silhouettes -->
  <path d="M62 146c-5-7-12-4-10 3 2 5 7 7 11 4 4-3 3-8-1-7Z" fill="var(--rk-accent)" fill-opacity="0.34" transform="rotate(-18 58 148)"/>
  <path d="M164 140c-4-6-10-4-9 2 1 5 6 6 10 4 3-2 2-7-1-6Z" fill="var(--rk-accent)" fill-opacity="0.30" transform="rotate(24 162 142)"/>
  <path d="M148 214c-4-5-9-3-8 2 1 4 5 5 8 3 3-2 2-6 0-5Z" fill="var(--rk-accent-2)" fill-opacity="0.32" transform="rotate(-32 146 216)"/>
  <path d="M66 226c-4-5-9-3-8 2 1 4 5 5 8 3 3-2 2-6 0-5Z" fill="var(--rk-gold)" fill-opacity="0.32" transform="rotate(16 64 228)"/>
</svg>`

/* Compact 64x24 Pastel-Gothic Ribbon Bow pinned atop the bottom sidebar sticker frame */
export const SVG_STICKER_RIBBON_BOW = `<svg viewBox="0 0 64 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Ribbon tails -->
  <path d="M27 13c-5 4-9 7-13 9l4-1 1 2.2c3.5-3 6.5-6 9-9.2Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1" stroke-linejoin="round"/>
  <path d="M37 13c5 4 9 7 13 9l-4-1-1 2.2c-3.5-3-6.5-6-9-9.2Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1" stroke-linejoin="round"/>
  <!-- Outer satin loops -->
  <path d="M29 11C21 2 9 4 11 12c1.2 4.8 11 3.6 18 1Z" fill="var(--rk-bow-dark, #4A3070)" stroke="var(--rk-gold)" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M35 11C43 2 55 4 53 12c-1.2 4.8-11 3.6-18 1Z" fill="var(--rk-bow-dark, #4A3070)" stroke="var(--rk-gold)" stroke-width="1.2" stroke-linejoin="round"/>
  <!-- Inner berry highlights -->
  <path d="M27 11c-5-4-12-3-11 1.4.8 2.2 6.2 1.8 11 .4Z" fill="var(--rk-accent)" opacity="0.86"/>
  <path d="M37 11c5-4 12-3 11 1.4-.8 2.2-6.2 1.8-11 .4Z" fill="var(--rk-accent)" opacity="0.86"/>
  <!-- Golden diamond clasp & heart center -->
  <path d="M32 6l4.6 5.4L32 17l-4.6-5.6Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1" stroke-linejoin="round"/>
  <path d="M32 14.2c-3-2-3.3-4.2-1.5-4.8.7-.2 1.2.3 1.5.7.3-.4.8-.9 1.5-.7 1.8.6 1.5 2.8-1.5 4.8Z" fill="var(--rk-accent)"/>
  <circle cx="31.1" cy="10.8" r="0.7" fill="#FFFFFF" opacity="0.9"/>
</svg>`

/* Delicate 260x260 Stationery Corner Embossed Watermark (for reading sheets & right pane) */
export const SVG_SHEET_WATERMARK_URI = (stroke = '#8B76AE', accent = '#C83E80', gold = '#D4A456', shaft = '#8E63D4') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none">`
    /* Outer delicate dashed halo arc */
    + `<circle cx="152" cy="152" r="102" stroke="${shaft}" stroke-width="1.1" stroke-dasharray="5 7" stroke-opacity="0.75"/>`
    + `<circle cx="152" cy="152" r="84" stroke="${gold}" stroke-width="0.95" stroke-opacity="0.65"/>`
    + `<circle cx="152" cy="152" r="62" stroke="${accent}" stroke-width="0.75" stroke-dasharray="2.5 6" stroke-opacity="0.55"/>`
    /* Subtle compass crosshair tips */
    + `<path d="M152 34v22M152 248v10M34 152h22M248 152h10" stroke="${stroke}" stroke-width="0.9" stroke-linecap="round" stroke-opacity="0.48"/>`
    + `<path d="M152 24l3.5 9-3.5 3.5-3.5-3.5Z" fill="${gold}" fill-opacity="0.72"/>`
    /* Crescent moon resting inside the circle */
    + `<path d="M168 98a56 56 0 1 0 32 94 45 45 0 1 1-32-94Z" fill="${shaft}" fill-opacity="0.16" stroke="${stroke}" stroke-width="1.2" stroke-opacity="0.7"/>`
    /* Fine constellation arc connecting diamond stars */
    + `<path d="M58 122L92 92L134 108L178 72L218 98" stroke="${gold}" stroke-width="0.85" stroke-dasharray="2.5 3.5" stroke-opacity="0.72"/>`
    + `<path d="M92 92l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2Z" fill="${gold}" fill-opacity="0.82"/>`
    + `<path d="M178 66l1.7 4.5 4.5 1.7-4.5 1.7-1.7 4.5-1.7-4.5-4.5-1.7 4.5-1.7Z" fill="${accent}" fill-opacity="0.78"/>`
    + `<path d="M138 148l2.8 7.5 7.5 2.8-7.5 2.8-2.8 7.5-2.8-7.5-7.5-2.8 7.5-2.8Z" fill="${shaft}" fill-opacity="0.55"/>`
    + `<circle cx="58" cy="122" r="2.2" fill="${accent}" fill-opacity="0.65"/>`
    + `<circle cx="218" cy="98" r="2" fill="${gold}" fill-opacity="0.7"/>`
    /* 3 gentle sakura petal silhouettes */
    + `<path d="M94 184c-5-7-13-4-11 3 2 6 8 8 12 4 4-3 3-9-1-7Z" fill="${accent}" fill-opacity="0.34" transform="rotate(-20 90 186)"/>`
    + `<path d="M204 134c-4.5-6-11-3.5-9.5 2.5 1.5 5 6.5 6.5 10.5 4 3.5-2.5 2.5-7.5-1-6.5Z" fill="${accent}" fill-opacity="0.30" transform="rotate(24 202 136)"/>`
    + `<path d="M188 214c-4.5-5.5-10.5-3.5-9 2 1.5 4.5 6 6 9.5 3.5 3.5-2 2.5-6.5-.5-5.5Z" fill="${gold}" fill-opacity="0.34" transform="rotate(-32 186 216)"/>`
    + `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
