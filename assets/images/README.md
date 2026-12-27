# Image & Panel Assets (`assets/`)

- `plugin-icon.webp` — 192×192 plugin icon (`< 32 KiB`, compatible with DSH plugin-market indexes)
- `images/ruruka-avatar.webp` — 320×320 portrait crop used by the switcher launcher, drawer header, and boot intro
- `panels/{duotone,manuscript,gothic}-{blush,carousel,loreve,icecream}.webp` — 12 crisp 4K-grade master manga panels (4 artworks × 3 editions)
- `previews/{duotone,manuscript,gothic}.webp` — 960×540 spread thumbnails for `skin.json` and `README.md`

### Replacing Artwork
1. Place `blush.jpg`, `carousel.jpg`, `loreve.jpg`, and `icecream.jpg` into a folder (e.g. `./raw-sources/`).
2. Run `python scripts/generate-manga-art.py --source-dir ./raw-sources`.
3. Rebuild and verify:
   ```bash
   node scripts/build.mjs
   node scripts/check-contrast.mjs
   node scripts/verify-plugin.mjs
   ```
