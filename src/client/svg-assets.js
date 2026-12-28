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
  <!-- Inner ruby satin folds -->
  <path d="M82 24C71 14 54 16 56 26C58 31 72 29 82 26Z" fill="var(--rk-accent)" opacity="0.82"/>
  <path d="M98 24C109 14 126 16 124 26C122 31 108 29 98 26Z" fill="var(--rk-accent)" opacity="0.82"/>
  <!-- Starry flanking pips -->
  <path d="M26 13l1.4 3.6L31 18l-3.6 1.4L26 23l-1.4-3.6L21 18l3.6-1.4Z" fill="var(--rk-accent)"/>
  <path d="M154 13l1.4 3.6L159 18l-3.6 1.4L154 23l-1.4-3.6L150 18l3.6-1.4Z" fill="var(--rk-accent)"/>
  <!-- Gold-rimmed heart jewel clasp -->
  <path d="M90 12L99 24L90 38L81 24Z" fill="var(--rk-gold)" stroke="var(--rk-border)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M90 32.5C82 27 81 20.5 85.8 19C87.9 18.4 89.4 19.8 90 21C90.6 19.8 92.1 18.4 94.2 19C99 20.5 98 27 90 32.5Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1.1"/>
  <circle cx="87.2" cy="22.6" r="1.4" fill="#FFFFFF" opacity="0.9"/>
</svg>`

/* Bottom Trim Symmetrical Crossed Wand & Star Crest */
export const SVG_BOTTOM_WAND_CREST = `<svg viewBox="0 0 180 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M22 36Q60 22 90 28Q120 22 158 36" stroke="var(--rk-gold)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <!-- Crossed slender wands -->
  <path d="M62 48L118 14" stroke="var(--rk-border)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M118 48L62 14" stroke="var(--rk-border)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M62 48L118 14" stroke="var(--rk-gold)" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M118 48L62 14" stroke="var(--rk-gold)" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Center faceted star badge -->
  <circle cx="90" cy="30" r="13" fill="var(--rk-card-bg)" stroke="var(--rk-border)" stroke-width="1.8"/>
  <circle cx="90" cy="30" r="9.5" stroke="var(--rk-gold)" stroke-width="1.2" stroke-dasharray="2.5 2"/>
  <path d="M90 19L92.9 27.1L101 30L92.9 32.9L90 41L87.1 32.9L79 30L87.1 27.1Z" fill="var(--rk-accent)" stroke="var(--rk-border)" stroke-width="1"/>
  <circle cx="90" cy="30" r="2.2" fill="#FFFFFF"/>
  <!-- Side tiny hearts -->
  <path d="M36 33c-3.2-2.4-3.6-5.2-1.7-5.8 1-.3 1.5.4 1.7.9.2-.5.7-1.2 1.7-.9 1.9.6 1.5 3.4-1.7 5.8Z" fill="var(--rk-accent)" opacity="0.86"/>
  <path d="M144 33c-3.2-2.4-3.6-5.2-1.7-5.8 1-.3 1.5.4 1.7.9.2-.5.7-1.2 1.7-.9 1.9.6 1.5 3.4-1.7 5.8Z" fill="var(--rk-accent)" opacity="0.86"/>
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

/* Seamless repeatable SVG scalloped lace border strip (top edge) */
export const SVG_LACE_TILE_DATA_URI = (color = '#16141A', accent = '#B01957', fill = '#FFFFFF') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="28" viewBox="0 0 56 28">`
    + `<path d="M0 0h56v8c-4 0-6 14-14 14S32 8 28 8 22 22 14 22 4 8 0 8Z" fill="${fill}" fill-opacity="0.94" stroke="${color}" stroke-width="1.35"/>`
    + `<path d="M0 4h56" stroke="${accent}" stroke-width="1" stroke-dasharray="3 3"/>`
    + `<circle cx="14" cy="14" r="2.4" fill="${accent}" opacity="0.88"/>`
    + `<circle cx="42" cy="14" r="2.4" fill="${accent}" opacity="0.88"/>`
    + `<path d="M28 11l1.2 3 3 1.2-3 1.2L28 19l-1.2-3-3-1.2 3-1.2Z" fill="${color}" opacity="0.7"/>`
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

/* Center-stage celestial constellation, shooting stars & lower-half sparkles */
export const SVG_CENTER_CONSTELLATION = `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="rk-shoot-ur" x1="1080" y1="78" x2="770" y2="296" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="var(--rk-gold)" stop-opacity="0.88"/>
      <stop offset="38%" stop-color="var(--rk-accent)" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="var(--rk-accent-2)" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="rk-shoot-ll" x1="150" y1="772" x2="465" y2="562" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="var(--rk-accent)" stop-opacity="0.86"/>
      <stop offset="42%" stop-color="var(--rk-gold)" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="var(--rk-accent-2)" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="rk-shoot-lr" x1="1030" y1="690" x2="820" y2="808" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="var(--rk-accent-2)" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="var(--rk-berry)" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Delicate concentric celestial arcs framing center & lower stage -->
  <path d="M240 610A420 420 0 0 1 960 610" stroke="var(--rk-accent-2)" stroke-width="1" stroke-dasharray="4 8" stroke-opacity="0.28"/>
  <path d="M310 735A360 220 0 0 0 890 735" stroke="var(--rk-gold)" stroke-width="1.1" stroke-dasharray="3 7" stroke-opacity="0.34"/>
  <path d="M380 210A310 180 0 0 1 820 210" stroke="var(--rk-accent)" stroke-width="0.9" stroke-dasharray="2 8" stroke-opacity="0.24"/>

  <!-- Shooting star trails (upper-right, lower-left, subtle lower-right) -->
  <path d="M1080 78L770 296" stroke="url(#rk-shoot-ur)" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M1080 78L880 218" stroke="url(#rk-shoot-ur)" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>
  <path d="M770 296l4.2 10.6L784.8 311l-10.6 4.2L770 325.8l-4.2-10.6L755.2 311l10.6-4.2Z" fill="var(--rk-gold)" opacity="0.72"/>

  <path d="M150 772L465 562" stroke="url(#rk-shoot-ll)" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M465 562l3.8 9.2 9.2 3.8-9.2 3.8L465 588l-3.8-9.2L452 575l9.2-3.8Z" fill="var(--rk-accent)" opacity="0.66"/>

  <path d="M1030 690L820 808" stroke="url(#rk-shoot-lr)" stroke-width="1.6" stroke-linecap="round"/>

  <!-- Subtle constellation line segments across center & lower half -->
  <g stroke="var(--rk-accent-2)" stroke-width="0.85" stroke-opacity="0.24" stroke-dasharray="3 5">
    <path d="M356 260L424 198L486 244"/>
    <path d="M748 186L838 228L872 320"/>
    <path d="M332 618L416 694L514 662L600 762L688 674L796 712L868 624"/>
  </g>

  <!-- Faceted 4-point diamond stars (upper, middle & rich lower-center fill) -->
  <g opacity="0.62">
    <path d="M356 246l3.2 10.8L370 260l-10.8 3.2L356 274l-3.2-10.8L342 260l10.8-3.2Z" fill="var(--rk-accent)"/>
    <path d="M424 188l2.2 7.8L434 198l-7.8 2.2L424 208l-2.2-7.8L414 198l7.8-2.2Z" fill="var(--rk-gold)"/>
    <path d="M838 214l3.5 10.5L852 228l-10.5 3.5L838 242l-3.5-10.5L824 228l10.5-3.5Z" fill="var(--rk-berry)"/>
    <path d="M748 176l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="var(--rk-accent-2)"/>
    <path d="M294 420l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="var(--rk-gold)"/>
    <path d="M904 456l3.4 9.6 9.6 3.4-9.6 3.4-3.4 9.6-3.4-9.6-9.6-3.4 9.6-3.4Z" fill="var(--rk-accent)"/>
    <path d="M332 604l3.6 10.4L346 618l-10.4 3.6L332 632l-3.6-10.4L318 618l10.4-3.6Z" fill="var(--rk-accent-2)"/>
    <path d="M416 680l3.2 10.8L430 694l-10.8 3.2L416 708l-3.2-10.8L402 694l10.8-3.2Z" fill="var(--rk-gold)"/>
    <path d="M514 652l2.4 7.6 7.6 2.4-7.6 2.4-2.4 7.6-2.4-7.6-7.6-2.4 7.6-2.4Z" fill="var(--rk-berry)"/>
    <path d="M600 746l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="var(--rk-gold)"/>
    <path d="M688 662l2.8 9.2 9.2 2.8-9.2 2.8-2.8 9.2-2.8-9.2-9.2-2.8 9.2-2.8Z" fill="var(--rk-accent)"/>
    <path d="M796 698l3.6 10.4L810 712l-10.4 3.6L796 726l-3.6-10.4L782 712l10.4-3.6Z" fill="var(--rk-accent-2)"/>
    <path d="M868 612l2.8 9.2 9.2 2.8-9.2 2.8-2.8 9.2-2.8-9.2-9.2-2.8 9.2-2.8Z" fill="var(--rk-gold)"/>
    <path d="M476 792l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5Z" fill="var(--rk-accent)"/>
    <path d="M726 798l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5Z" fill="var(--rk-berry)"/>
  </g>

  <!-- Tiny crescent moon accents -->
  <path d="M398 518a14 14 0 1 0 16 18 11 11 0 1 1-16-18Z" fill="var(--rk-gold)" opacity="0.46"/>
  <path d="M826 362a11 11 0 1 0 12 14 8.5 8.5 0 1 1-12-14Z" fill="var(--rk-accent)" opacity="0.42"/>

  <!-- Scattered soft stardust dots across lower & center field -->
  <g opacity="0.52">
    <circle cx="486" cy="244" r="2.2" fill="var(--rk-accent)"/>
    <circle cx="600" cy="146" r="2.6" fill="var(--rk-gold)"/>
    <circle cx="664" cy="176" r="1.8" fill="var(--rk-berry)"/>
    <circle cx="534" cy="168" r="1.7" fill="var(--rk-accent-2)"/>
    <circle cx="322" cy="346" r="2.1" fill="var(--rk-gold)"/>
    <circle cx="872" cy="320" r="2.4" fill="var(--rk-accent-2)"/>
    <circle cx="276" cy="542" r="2.2" fill="var(--rk-berry)"/>
    <circle cx="924" cy="558" r="2.2" fill="var(--rk-gold)"/>
    <circle cx="364" cy="744" r="2.5" fill="var(--rk-accent)"/>
    <circle cx="456" cy="738" r="1.8" fill="var(--rk-accent-2)"/>
    <circle cx="552" cy="712" r="2.1" fill="var(--rk-gold)"/>
    <circle cx="648" cy="722" r="1.9" fill="var(--rk-berry)"/>
    <circle cx="748" cy="754" r="2.4" fill="var(--rk-accent-2)"/>
    <circle cx="838" cy="772" r="2.2" fill="var(--rk-gold)"/>
    <circle cx="530" cy="828" r="2.2" fill="var(--rk-accent-2)"/>
    <circle cx="676" cy="834" r="2.2" fill="var(--rk-accent)"/>
    <circle cx="602" cy="856" r="2.8" fill="var(--rk-gold)"/>
  </g>
</svg>`
