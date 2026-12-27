# Custom Fonts Placeholder (`assets/fonts/`)

This plugin ships with a graceful 3-layer offline font stack using system fonts:
- **Display (Serif)**: `Cormorant Garamond`, `Georgia`, `Noto Serif SC`, `Source Han Serif SC`, `Songti SC`
- **UI & Body (Sans)**: `HarmonyOS Sans SC`, `MiSans`, `PingFang SC`, `Microsoft YaHei UI`, `Segoe UI Variable`
- **Code (Mono)**: `JetBrains Mono`, `Cascadia Code`, `Fira Code`, `Consolas`

To load local custom fonts (no external CDN requests required):
1. Drop `.woff2` files into this folder (e.g. `CormorantGaramond-SemiBold.woff2`, `LXGWWenKai-Regular.woff2`, `JetBrainsMono-Regular.woff2`).
2. Register matching `@font-face` rules in `theme/styles/base.css` with `font-display: swap`.
3. Rebuild with `node scripts/build.mjs`.
