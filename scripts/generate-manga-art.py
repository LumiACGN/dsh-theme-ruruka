#!/usr/bin/env python3
"""Generate 4K-crisp COLORFUL/PASTEL Moria Ruruka manga master panels for DSH 0.4.x.

Produces 39 high-resolution master WebP panels (13 artworks x 3 colorful editions):
  - duotone    (Default Light: airy lilac paper, soft 15° amethyst x 75° sakura-pink
                fine halftones, silky thin plum-lavender linework, luminous highlights)
  - manuscript (Full-Color Pastel Anime-Manga — preserves full golden hair, amethyst
                eyes, mint & berry ice cream, stained glass, with delicate plum linework)
  - gothic     (Rich Midnight Amethyst Dark — deep obsidian-plum base with full vibrant
                jewel colors, glowing highlights, and fine dark-manga screentone)

Plus 1 crisp 320x320 avatar and 3 960x540 composite preview cards.
"""
from __future__ import annotations

import argparse
import math
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SRC_DIR = REPO_ROOT / "raw-sources"

SOURCE_BASES: List[str] = [
    "blush",      # STRICT upper crop y <= 0.415
    "carousel",
    "loreve",
    "icecream",
    "pink",       # cleaned retouch version
    "bun",
    "glance",
    "pop",
    "daily",      # pre-transformation daily Ruruka
    "sunset",     # STRICT safe SFW upper portrait crop
    "nap",        # 16:9 widescreen hero
    "swing",      # watermark-cropped
    "butterfly",
]

VALID_EXTS: Tuple[str, ...] = (".png", ".jpg", ".jpeg", ".webp")

PANELS_DIR = REPO_ROOT / "assets" / "panels"
WALLS_DIR = REPO_ROOT / "assets" / "wallpapers"
IMAGES_DIR = REPO_ROOT / "assets" / "images"
PREVIEWS_DIR = REPO_ROOT / "assets" / "previews"

# Relative crop boxes (x0, y0, x1, y1) — zero stray text/watermarks, strictly safe framing
CROPS: Dict[str, Tuple[float, float, float, float]] = {
    "blush": (0.04, 0.00, 0.96, 0.412),     # CRITICAL SAFETY: NEVER exceed y1 = 0.415!
    "carousel": (0.00, 0.00, 1.00, 0.66),
    "loreve": (0.22, 0.16, 0.80, 0.62),     # Pure stained-glass side profile, zero text
    "icecream": (0.02, 0.02, 0.98, 0.71),   # Face + bow + full mint/berry ice cream cone
    "pink": (0.04, 0.02, 0.98, 0.78),
    "bun": (0.00, 0.00, 1.00, 0.96),
    "glance": (0.00, 0.00, 1.00, 0.68),
    "pop": (0.00, 0.00, 1.00, 1.00),
    "daily": (0.00, 0.00, 1.00, 0.94),
    "sunset": (0.04, 0.00, 0.96, 0.435),    # Safe upper portrait crop: face, hair, tiara, shoulders, heart necklace
    "nap": (0.00, 0.00, 1.00, 1.00),
    "swing": (0.22, 0.03, 0.985, 0.78),     # Crops out top-left watermark
    "butterfly": (0.00, 0.00, 1.00, 0.88),
}

# Role-tuned retina master resolutions (1 master file per artwork per edition)
PANEL_SIZES: Dict[str, Tuple[int, int]] = {
    "blush": (1120, 616),
    "nap": (1120, 616),
    "carousel": (620, 728),
    "icecream": (620, 728),
    "glance": (620, 728),
    "pink": (620, 728),
    "swing": (620, 740),
    "butterfly": (640, 760),
    "loreve": (620, 650),
    "pop": (620, 620),
    "sunset": (620, 640),
    "daily": (600, 680),
    "bun": (560, 640),
}


def rgb_to_gray(rgb: np.ndarray) -> np.ndarray:
    return (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]).astype(np.float32)


def rgb_to_hsv_180(rgb: np.ndarray) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Vectorized RGB [0..255] -> HSV (H in 0..180, S/V in 0..255)."""
    arr = rgb.astype(np.float32) / 255.0
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    diff = mx - mn
    h = np.zeros_like(mx)
    nz = diff > 1e-6
    rm = nz & (mx == r)
    gm = nz & (mx == g)
    bm = nz & (mx == b)
    h[rm] = (60.0 * ((g[rm] - b[rm]) / diff[rm]) + 360.0) % 360.0
    h[gm] = (60.0 * ((b[gm] - r[gm]) / diff[gm]) + 120.0) % 360.0
    h[bm] = (60.0 * ((r[bm] - g[bm]) / diff[bm]) + 240.0) % 360.0
    s = np.where(mx > 1e-6, diff / np.maximum(mx, 1e-6), 0.0)
    return h * 0.5, s * 255.0, mx * 255.0


def hsv_180_to_rgb(h: np.ndarray, s: np.ndarray, v: np.ndarray) -> np.ndarray:
    h6 = (h * 2.0) / 60.0
    sn = np.clip(s / 255.0, 0.0, 1.0)
    vn = np.clip(v / 255.0, 0.0, 1.0)
    c = vn * sn
    x = c * (1.0 - np.abs((h6 % 2.0) - 1.0))
    m = vn - c
    sector = np.floor(h6).astype(np.int32) % 6
    r = np.zeros_like(vn)
    g = np.zeros_like(vn)
    b = np.zeros_like(vn)
    for k, (rv, gv, bv) in enumerate(
        [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)]
    ):
        msk = sector == k
        r[msk] = rv[msk] if isinstance(rv, np.ndarray) else 0.0
        g[msk] = gv[msk] if isinstance(gv, np.ndarray) else 0.0
        b[msk] = bv[msk] if isinstance(bv, np.ndarray) else 0.0
    return np.clip(np.stack([r + m, g + m, b + m], axis=-1) * 255.0, 0, 255).astype(np.uint8)


def gauss_blur(arr: np.ndarray, radius: float) -> np.ndarray:
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="L")
    return np.array(im.filter(ImageFilter.GaussianBlur(radius=radius)), dtype=np.float32)


def halftone_pattern(
    h: int,
    w: int,
    gray_01: np.ndarray,
    cell: float = 6.8,
    angle_deg: float = 15.0,
    min_r: float = 0.0,
    max_r: float = 0.48,
) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rad = math.radians(angle_deg)
    c, s = math.cos(rad), math.sin(rad)
    u = (xx * c + yy * s) / cell
    v = (-xx * s + yy * c) / cell
    du = np.abs(u - np.round(u))
    dv = np.abs(v - np.round(v))
    dist = np.sqrt(du * du + dv * dv)
    darkness = np.clip(1.0 - gray_01, 0.0, 1.0)
    dot_r = min_r + (max_r - min_r) * np.sqrt(darkness)
    return np.clip((dot_r - dist) / 0.14 + 0.5, 0.0, 1.0)


def extract_fine_lines(rgb: np.ndarray, blur_r: float = 4.2, c_val: float = 7.4) -> np.ndarray:
    """Silky delicate comic pen lines — thin, crisp, zero chunky black blobs."""
    gray = rgb_to_gray(rgb)
    local_mean = gauss_blur(gray, blur_r)
    adapt = np.clip((local_mean - gray - c_val) / 6.5, 0.0, 1.0)
    g1 = gauss_blur(gray, 0.7)
    g2 = gauss_blur(gray, 1.9)
    dog = np.clip((g2 - g1 - 4.4) / 10.5, 0.0, 1.0)
    return np.clip(np.maximum(adapt * 0.68, dog * 0.96), 0.0, 1.0)


def crop_cover_4k(
    img: Image.Image,
    rel_box: Tuple[float, float, float, float],
    target_w: int,
    target_h: int,
    bias_y: float = 0.22,
) -> np.ndarray:
    sw, sh = img.size
    cx0, cy0, cx1, cy1 = (
        int(round(sw * rel_box[0])),
        int(round(sh * rel_box[1])),
        int(round(sw * rel_box[2])),
        int(round(sh * rel_box[3])),
    )
    region = img.crop((cx0, cy0, cx1, cy1))
    rw, rh = region.size
    src_r = rw / max(1, rh)
    dst_r = target_w / max(1, target_h)
    if src_r > dst_r:
        nw = int(round(rh * dst_r))
        x0 = (rw - nw) // 2
        region = region.crop((x0, 0, x0 + nw, rh))
    else:
        nh = int(round(rw / dst_r))
        y0 = int(round((rh - nh) * bias_y))
        y0 = max(0, min(rh - nh, y0))
        region = region.crop((0, y0, rw, y0 + nh))

    resized = region.resize((target_w, target_h), Image.Resampling.LANCZOS)
    resized = ImageEnhance.Contrast(resized).enhance(1.06)
    resized = resized.filter(ImageFilter.UnsharpMask(radius=1.2, percent=125, threshold=2))
    return np.array(resized, dtype=np.uint8)


def render_duotone(rgb: np.ndarray) -> np.ndarray:
    """Airy 4K pastel Amethyst 15° x Sakura-Pink 75° duotone manga."""
    h, w = rgb.shape[:2]
    paper = np.array([250.0, 247.0, 253.0], dtype=np.float32)
    ink_col = np.array([98.0, 82.0, 122.0], dtype=np.float32)      # Silky plum-lavender linework
    violet = np.array([146.0, 108.0, 220.0], dtype=np.float32)     # Soft pastel amethyst
    sakura = np.array([232.0, 114.0, 166.0], dtype=np.float32)     # Soft sakura-pink
    mint_soft = np.array([124.0, 214.0, 188.0], dtype=np.float32)  # Delicate pastel mint accent

    gray = rgb_to_gray(rgb) / 255.0
    hv, sv, vv = rgb_to_hsv_180(rgb)
    tone = np.clip((gray - 0.12) / 0.80, 0.0, 1.0)

    # Fine 15° amethyst halftone for cool/mid shadows
    cool_mask = np.clip(1.0 - np.abs(hv - 138.0) / 62.0, 0.0, 1.0)
    v_dots = halftone_pattern(h, w, np.clip(tone + 0.10, 0.0, 1.0), cell=6.8, angle_deg=15.0, max_r=0.47)
    v_cov = np.where(tone > 0.89, 0.0, v_dots * (0.34 + 0.56 * cool_mask))

    # Fine 75° sakura-pink halftone for blush, ribbons, eyes, berry scoop & warm accents
    warm_mask = np.clip(1.0 - np.minimum(hv, 180.0 - hv) / 48.0, 0.0, 1.0) * np.clip(sv / 92.0, 0.0, 1.0)
    m_dots = halftone_pattern(h, w, np.clip(1.0 - warm_mask * 0.80, 0.0, 1.0), cell=6.8, angle_deg=75.0, max_r=0.48)
    m_cov = np.where(warm_mask < 0.08, 0.0, m_dots * 0.72)

    # Subtle pastel mint for ice cream scoop & aqua highlights
    mint_mask = ((hv >= 54) & (hv <= 96) & (sv >= 50) & (vv >= 110)).astype(np.float32) * 255.0
    mint_mask = np.clip(gauss_blur(mint_mask, 1.4) / 255.0, 0.0, 1.0)

    # Combine onto airy lilac paper with vibrant pastel amethyst/sakura clarity for 4K fullscreen
    out = paper[None, None, :].copy()
    out = out * (1.0 - v_cov[..., None] * 0.60) + violet[None, None, :] * (v_cov[..., None] * 0.60)
    out = out * (1.0 - m_cov[..., None] * 0.64) + sakura[None, None, :] * (m_cov[..., None] * 0.64)
    out = out * (1.0 - mint_mask[..., None] * 0.52) + mint_soft[None, None, :] * (mint_mask[..., None] * 0.52)

    # Keep delicate soft blush / eye warmth peeking through
    eye_glow = np.clip(((hv >= 145) | (hv <= 10)).astype(np.float32) * (sv - 80.0) / 110.0, 0.0, 1.0)
    out = out * (1.0 - eye_glow[..., None] * 0.28) + rgb.astype(np.float32) * (eye_glow[..., None] * 0.28)

    # Silky thin plum-lavender comic ink lines
    lines = extract_fine_lines(rgb, blur_r=4.0, c_val=7.2)
    out = out * (1.0 - lines[..., None] * 0.86) + ink_col[None, None, :] * (lines[..., None] * 0.86)

    # Subtle airy pastel veil (10% lift toward paper — crisp and vivid on 4K!)
    out = out * 0.90 + paper[None, None, :] * 0.10
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def render_color_manga(rgb: np.ndarray) -> np.ndarray:
    """Full-color luminous pastel anime-manga illustration (replaces B&W manuscript!)."""
    h, w = rgb.shape[:2]
    ivory = np.array([250.0, 246.0, 242.0], dtype=np.float32)
    ink_plum = np.array([62.0, 46.0, 76.0], dtype=np.float32)
    base = rgb.astype(np.float32)

    # Gentle saturation polish + luminous warm-ivory lift
    hv, sv, vv = rgb_to_hsv_180(rgb)
    polished = hsv_180_to_rgb(
        hv,
        np.clip(sv * 1.08, 0.0, 255.0),
        np.clip(vv * 1.04 + 6.0, 0.0, 255.0),
    ).astype(np.float32)
    out = polished * 0.86 + ivory[None, None, :] * 0.14

    # Ultra-subtle 45° pastel halftone ONLY in mid-shadows for tactile manga charm
    gray = rgb_to_gray(rgb) / 255.0
    dots = halftone_pattern(h, w, gray, cell=7.2, angle_deg=45.0, max_r=0.40)
    shadow_band = np.clip((0.76 - gray) / 0.36, 0.0, 1.0) * np.clip((gray - 0.18) / 0.25, 0.0, 1.0)
    out = out * (1.0 - (dots * shadow_band)[..., None] * 0.10) + ink_plum[None, None, :] * ((dots * shadow_band)[..., None] * 0.10)

    # Delicate fine warm-plum 4K comic line enhancement
    lines = extract_fine_lines(rgb, blur_r=4.2, c_val=7.6)
    out = out * (1.0 - lines[..., None] * 0.40) + ink_plum[None, None, :] * (lines[..., None] * 0.40)
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def render_gothic(rgb: np.ndarray, replace_white_bg: bool = False) -> np.ndarray:
    """Rich midnight obsidian-amethyst dark manga preserving full vibrant jewel colors!"""
    h, w = rgb.shape[:2]
    deep_bg = np.array([20.0, 17.0, 30.0], dtype=np.float32)
    ink_dark = np.array([16.0, 12.0, 24.0], dtype=np.float32)
    lavender_hi = np.array([196.0, 174.0, 236.0], dtype=np.float32)

    hv, sv, vv = rgb_to_hsv_180(rgb)
    # Keep vibrant original color palette, slightly deeper mood + glowing saturation
    rich = hsv_180_to_rgb(
        hv,
        np.clip(sv * 1.18, 0.0, 255.0),
        np.clip(vv * 0.88, 0.0, 255.0),
    ).astype(np.float32)
    out = rich * 0.88 + deep_bg[None, None, :] * 0.12

    # Fine dark-manga 45° screentone texture strictly in darker regions
    gray = rgb_to_gray(rgb) / 255.0
    dots = halftone_pattern(h, w, 1.0 - gray, cell=7.0, angle_deg=45.0, max_r=0.40)
    dark_band = np.clip((0.55 - gray) / 0.35, 0.0, 1.0)
    out = out * (1.0 - (dots * dark_band)[..., None] * 0.16) + lavender_hi[None, None, :] * ((dots * dark_band)[..., None] * 0.16)

    # Crisp thin dark-plum G-pen contours
    lines = extract_fine_lines(rgb, blur_r=4.2, c_val=7.2)
    out = out * (1.0 - lines[..., None] * 0.50) + ink_dark[None, None, :] * (lines[..., None] * 0.50)

    # Replace pure-white studio backdrop ONLY on blush (never touch specular lights on full-scene art!)
    if replace_white_bg:
        is_orig_bg = (rgb.min(axis=2) > 243) & (sv < 16)
        out = np.where(is_orig_bg[..., None], deep_bg[None, None, :], out)
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


EDITIONS = {
    "duotone": render_duotone,
    "manuscript": render_color_manga,
    "gothic": render_gothic,
}


def save_webp(img: Image.Image, dest: Path, quality: int = 76) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    save_img = img if img.mode == "RGBA" else img.convert("RGB")
    save_img.save(dest, format="WEBP", quality=quality, method=6)
    sz = dest.stat().st_size
    print(f"wrote {dest.relative_to(REPO_ROOT)}  ({save_img.width}x{save_img.height}, {sz / 1024:.1f} KB)")
    return sz


def build_preview_spread(edition: str, panel_imgs: Dict[str, Image.Image]) -> None:
    w, h = 960, 540
    bg_map = {
        "duotone": (250, 247, 253),
        "manuscript": (250, 246, 242),
        "gothic": (20, 17, 30),
    }
    border_map = {
        "duotone": (139, 118, 174),
        "manuscript": (107, 82, 114),
        "gothic": (217, 167, 74),
    }
    sh_a = (232, 138, 180) if edition == "duotone" else ((196, 94, 140) if edition == "manuscript" else (224, 48, 116))
    sh_b = (179, 148, 226) if edition == "duotone" else ((140, 98, 186) if edition == "manuscript" else (142, 92, 214))

    canvas = Image.new("RGB", (w, h), bg_map[edition])
    d = ImageDraw.Draw(canvas)
    dot_col = (232, 222, 246) if edition == "duotone" else ((234, 226, 218) if edition == "manuscript" else (42, 34, 62))
    for yy in range(8, h, 14):
        for xx in range(8 + ((yy // 14) % 2) * 7, w, 14):
            d.ellipse([xx - 1, yy - 1, xx + 1, yy + 1], fill=dot_col)

    def place(key: str, box: Tuple[int, int, int, int], sh_col, bw: int = 3) -> None:
        x0, y0, x1, y1 = box
        d.rectangle([x0 + 5, y0 + 5, x1 + 5, y1 + 5], fill=sh_col)
        d.rectangle([x0, y0, x1, y1], fill=border_map[edition])
        im = panel_imgs[key].resize((x1 - x0 - bw * 2, y1 - y0 - bw * 2), Image.Resampling.LANCZOS)
        canvas.paste(im, (x0 + bw, y0 + bw))

    place("carousel", (28, 36, 206, 262), sh_a)
    place("loreve", (28, 286, 206, 484), sh_b)
    place("blush", (236, 30, 724, 298), sh_b)
    place("glance", (754, 36, 932, 262), sh_a)
    place("butterfly", (754, 286, 932, 484), sh_a)
    card_bg = (30, 25, 44) if edition == "gothic" else (255, 255, 255)
    d.rectangle([282, 376, 686, 466], fill=sh_b)
    d.rectangle([278, 372, 682, 462], fill=card_bg, outline=border_map[edition], width=2)
    save_webp(canvas, PREVIEWS_DIR / f"{edition}.webp", quality=82)


def build_bubble_peeker(bun_img: Image.Image) -> int:
    """Create transparent die-cut peeking Ruruka sticker resting flush on chat bubbles."""
    w, h = bun_img.size
    crop_h = int(h * 0.538)
    crop = bun_img.crop((0, 0, w, crop_h)).convert("RGB")
    arr = np.array(crop, dtype=np.float32)
    ch, cw = arr.shape[:2]
    gray = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]

    gx = np.abs(np.diff(gray, axis=1, prepend=gray[:, :1]))
    gy = np.abs(np.diff(gray, axis=0, prepend=gray[:1, :]))
    edge = np.hypot(gx, gy)
    barrier = (gray < 138) | (edge > 28)

    bg_mask = np.zeros((ch, cw), dtype=bool)
    for y in range(ch):
        for x in range(cw):
            r, g, b = arr[y, x]
            gr = gray[y, x]
            mx = max(r, g, b)
            mn = min(r, g, b)
            sat = (mx - mn) / max(mx, 1.0)
            if x > 640 and 140 <= y <= 192 and sat < 0.42:
                bg_mask[y, x] = True
                continue
            if not barrier[y, x]:
                if gr > 205 and sat < 0.20 and b < r + 8:
                    bg_mask[y, x] = True
                elif y < 235 and gr > 125 and sat < 0.38 and r >= g - 4 and g >= b - 10 and (r - b) < 72:
                    bg_mask[y, x] = True

    visited = np.zeros((ch, cw), dtype=bool)
    q: deque[Tuple[int, int]] = deque()
    seeds = [(0, x) for x in range(cw)]
    for y in range(min(ch, 540)):
        seeds.append((y, 0))
        seeds.append((y, cw - 1))
    for sx, sy in [
        (cw - 12, 210), (cw - 12, 40), (12, 40),
        (int(cw * 0.22), 20), (int(cw * 0.10), 20), (int(cw * 0.85), 30),
        (110, 45), (175, 40), (260, 20), (80, 15),
    ]:
        if 0 <= sy < ch and 0 <= sx < cw and bg_mask[sy, sx]:
            seeds.append((sy, sx))

    for sy, sx in seeds:
        if 0 <= sy < ch and 0 <= sx < cw and bg_mask[sy, sx] and not visited[sy, sx]:
            visited[sy, sx] = True
            q.append((sy, sx))

    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < ch and 0 <= nx < cw and not visited[ny, nx] and bg_mask[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    visited[145:188, 650:cw] = np.where(gray[145:188, 650:cw] > 85, True, visited[145:188, 650:cw])

    alpha = (~visited).astype(np.float32) * 255.0
    a_arr = np.array(Image.fromarray(alpha.astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float32)
    a_arr = np.clip((a_arr - 95.0) * 2.2, 0, 255)
    dilated = np.array(Image.fromarray(a_arr.astype(np.uint8), "L").filter(ImageFilter.MaxFilter(15)), dtype=np.float32)
    dilated = np.array(Image.fromarray(dilated.astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(radius=1.0)), dtype=np.float32)
    dilated = np.clip((dilated - 85.0) * 2.1, 0, 255)

    border_col = np.array([255.0, 250.0, 255.0], dtype=np.float32)
    af = a_arr[..., None] / 255.0
    comp_rgb = arr * af + border_col * (1.0 - af)
    comp_a = np.maximum(a_arr, dilated)

    rgba = np.dstack([np.clip(comp_rgb, 0, 255).astype(np.uint8), np.clip(comp_a, 0, 255).astype(np.uint8)])
    out_full = Image.fromarray(rgba, "RGBA")
    ys, xs = np.where(rgba[..., 3] > 24)
    x0, x1 = max(0, int(xs.min())), min(cw, int(xs.max()) + 1)
    y0 = max(0, int(ys.min()))
    out_trim = out_full.crop((x0, y0, x1, ch))
    tw = 220
    th = max(1, round(out_trim.height * (tw / out_trim.width)))
    final = out_trim.resize((tw, th), Image.Resampling.LANCZOS)
    return save_webp(final, IMAGES_DIR / "ruruka-bubble-chibi.webp", quality=88)


def resolve_source(src_dir: Path, name: str) -> Path:
    for ext in VALID_EXTS:
        cand = src_dir / f"{name}{ext}"
        if cand.exists():
            return cand
    raise FileNotFoundError(f"Missing source artwork '{name}' ({'/'.join(VALID_EXTS)}) in {src_dir}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 39 retina pastel manga WebP panels from 13 source illustrations.")
    parser.add_argument("--source-dir", type=Path, default=DEFAULT_SRC_DIR, help="Directory containing source illustrations")
    args = parser.parse_args()

    sources = {name: resolve_source(args.source_dir, name) for name in SOURCE_BASES}

    # Clean old panel & wallpaper files (preserve bespoke generated stickers/standees)
    PANELS_DIR.mkdir(parents=True, exist_ok=True)
    for d in (PANELS_DIR, WALLS_DIR, IMAGES_DIR, PREVIEWS_DIR):
        if d.exists():
            for f in d.glob("*.webp"):
                if d == IMAGES_DIR and f.name in ("ruruka-bubble-chibi.webp", "ruruka-center-standee.webp"):
                    continue
                f.unlink()

    loaded = {name: Image.open(path).convert("RGB") for name, path in sources.items()}

    # Crisp 320x320 full-color avatar from blush upper face crop (strictly y <= 0.40)
    blush = loaded["blush"]
    bw, bh = blush.size
    avatar = (
        blush.crop((int(bw * 0.25), int(bh * 0.015), int(bw * 0.80), int(bh * 0.40)))
        .resize((320, 320), Image.Resampling.LANCZOS)
        .filter(ImageFilter.UnsharpMask(radius=1.0, percent=110, threshold=2))
    )
    total_bytes = save_webp(avatar, IMAGES_DIR / "ruruka-avatar.webp", quality=84)
    chibi_dest = IMAGES_DIR / "ruruka-bubble-chibi.webp"
    if chibi_dest.exists():
        chibi_sz = chibi_dest.stat().st_size
        total_bytes += chibi_sz
        print(f"kept bespoke {chibi_dest.relative_to(REPO_ROOT)}  ({chibi_sz / 1024:.1f} KB)")
    else:
        total_bytes += build_bubble_peeker(loaded["bun"])

    for edition, render_fn in EDITIONS.items():
        print(f"\n--- Edition: {edition} ---")
        preview_imgs: Dict[str, Image.Image] = {}
        q = 68 if edition == "duotone" else 72
        for name, img in loaded.items():
            pw, ph = PANEL_SIZES[name]
            rgb_4k = crop_cover_4k(img, CROPS[name], pw, ph, bias_y=0.22)
            rendered = render_fn(rgb_4k, replace_white_bg=(name in ("blush", "glance"))) if edition == "gothic" else render_fn(rgb_4k)
            styled = Image.fromarray(rendered, "RGB")
            total_bytes += save_webp(styled, PANELS_DIR / f"{edition}-{name}.webp", quality=q)
            preview_imgs[name] = styled
        build_preview_spread(edition, preview_imgs)

    print(f"\nTotal embedded WebP footprint (39 master panels + avatar): {total_bytes / 1024:.1f} KB")


if __name__ == "__main__":
    main()
