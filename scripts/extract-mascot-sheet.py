#!/usr/bin/env python3
"""
Reusable 2x2 chroma-key chibi mascot sheet slicer & QA renderer.
Modelled directly after the verified v0.6.2 physics chroma-key unmix & despill
pipeline: zero green halo on both light and dark themes, tight baseline alignment
across idle/casting/happy/drag poses, and compact RGBA WebP output.
"""
from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

POSES = [
    ("idle", 0, 0),
    ("casting", 1, 0),
    ("happy", 0, 1),
    ("drag", 1, 1),
]


def smoothstep(lo: float, hi: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - lo) / (hi - lo), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def clamp_green_after_resize(im: Image.Image) -> Image.Image:
    arr = np.array(im.convert("RGBA"), dtype=np.uint8)
    r, g, b, a = arr[..., 0], arr[..., 1], arr[..., 2], arr[..., 3]
    g_clamped = np.minimum(g, np.maximum(r, b))
    arr[..., 1] = np.where(a > 0, g_clamped, 0)
    arr[..., 0] = np.where(a > 0, r, 0)
    arr[..., 2] = np.where(a > 0, b, 0)
    return Image.fromarray(arr, "RGBA")


def keep_largest_component(alpha: np.ndarray, thresh: int = 28, pose_name: str = "") -> np.ndarray:
    mask = alpha > thresh
    h, w = mask.shape
    visited = np.zeros((h, w), dtype=bool)
    comps: list[tuple[int, list[tuple[int, int]]]] = []
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not visited[y, x]:
                q = deque([(y, x)])
                visited[y, x] = True
                comp = [(y, x)]
                while q:
                    cy, cx = q.popleft()
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            q.append((ny, nx))
                            comp.append((ny, nx))
                comps.append((len(comp), comp))

    if not comps:
        return np.zeros_like(alpha)

    comps.sort(key=lambda item: item[0], reverse=True)
    main_size, main_coords = comps[0]
    out_alpha = np.zeros_like(alpha)
    kept_islands = 1
    dropped_sizes: list[int] = []

    ys, xs = zip(*main_coords)
    out_alpha[np.array(ys), np.array(xs)] = alpha[np.array(ys), np.array(xs)]

    for sz, coords in comps[1:]:
        # Preserve only substantial detached body/accessory parts (> 4% of main body);
        # prune tiny floating chroma specks/sparkles.
        if sz >= max(120, int(main_size * 0.04)):
            kept_islands += 1
            cys, cxs = zip(*coords)
            out_alpha[np.array(cys), np.array(cxs)] = alpha[np.array(cys), np.array(cxs)]
        else:
            dropped_sizes.append(sz)

    # Restore soft anti-aliased fringe (alpha 1..thresh) adjacent to kept pixels
    kept_bin = (out_alpha > 0).astype(np.uint8) * 255
    near_kept = np.array(Image.fromarray(kept_bin, "L").filter(ImageFilter.MaxFilter(5)), dtype=np.uint8) > 127
    out_alpha = np.where((alpha > 0) & (alpha <= thresh) & near_kept, alpha, out_alpha)

    if dropped_sizes:
        print(f"  [{pose_name}] kept {kept_islands} island(s) (main={main_size}px), dropped {len(dropped_sizes)} speck(s): {dropped_sizes[:10]}")
    else:
        print(f"  [{pose_name}] kept {kept_islands} island(s) (main={main_size}px), 0 specks dropped")
    return out_alpha


def extract_full_sheet(src_path: Path) -> Image.Image:
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im, dtype=np.float32)

    corners = np.concatenate([
        arr[:24, :24].reshape(-1, 3),
        arr[:24, -24:].reshape(-1, 3),
        arr[-24:, :24].reshape(-1, 3),
        arr[-24:, -24:].reshape(-1, 3),
    ], axis=0)
    bg_r, bg_g, bg_b = np.median(corners, axis=0)
    print(f"Sheet {im.size[0]}x{im.size[1]} | chroma backdrop median RGB=({bg_r:.1f}, {bg_g:.1f}, {bg_b:.1f})")
    if bg_g < 180.0 or bg_g < bg_r + 60.0 or bg_g < bg_b + 60.0:
        raise ValueError(f"Input image does not look like a pure green screen backdrop: RGB=({bg_r:.1f}, {bg_g:.1f}, {bg_b:.1f})")

    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    rb_max = np.maximum(r, b)
    g_excess = g - rb_max

    # Tight physics matte [8, 92] matching v0.6.2 standee extraction
    alpha = 1.0 - smoothstep(8.0, 92.0, g_excess)

    # Knock out dark olive/green thin slivers trapped between hair/ribbons
    is_olive_gap = (g > 18.0) & (g_excess > 16.0) & (r < 140.0) & (b < 140.0)
    alpha = np.where(is_olive_gap, np.minimum(alpha, np.clip((38.0 - g_excess) / 22.0, 0.0, 1.0)), alpha)
    alpha = np.where((g > 120.0) & (g_excess > 85.0), 0.0, alpha)

    bg_bin = (alpha < 0.96).astype(np.uint8) * 255
    near_edge = np.array(Image.fromarray(bg_bin, "L").filter(ImageFilter.MaxFilter(5)), dtype=np.uint8) > 127

    a_safe = np.maximum(alpha, 0.22)
    edge_blend = np.clip((0.995 - alpha) / 0.995, 0.0, 1.0)
    r_unmix = np.clip((r - (1.0 - alpha) * bg_r) / a_safe, 0.0, 255.0)
    b_unmix = np.clip((b - (1.0 - alpha) * bg_b) / a_safe, 0.0, 255.0)

    r_out = r * (1.0 - edge_blend * 0.78) + r_unmix * (edge_blend * 0.78)
    b_out = b * (1.0 - edge_blend * 0.78) + b_unmix * (edge_blend * 0.78)

    rb_out_max = np.maximum(r_out, b_out)
    rb_out_min = np.minimum(r_out, b_out)
    g_edge_cap = 0.88 * rb_out_max + 0.12 * rb_out_min
    g_out = np.where(near_edge, np.minimum(g, g_edge_cap), np.minimum(g, rb_out_max))

    a_u8 = np.clip(np.round(alpha * 255.0), 0, 255).astype(np.uint8)
    keep_rgb = a_u8 > 0
    out = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    out[..., 0] = np.where(keep_rgb, np.clip(np.round(r_out), 0, 255).astype(np.uint8), 0)
    out[..., 1] = np.where(keep_rgb, np.clip(np.round(g_out), 0, 255).astype(np.uint8), 0)
    out[..., 2] = np.where(keep_rgb, np.clip(np.round(b_out), 0, 255).astype(np.uint8), 0)
    out[..., 3] = a_u8
    return Image.fromarray(out, "RGBA")


def find_optimal_splits(rgba: Image.Image) -> tuple[int, int]:
    alpha = np.array(rgba, dtype=np.uint8)[..., 3]
    h, w = alpha.shape
    x_lo, x_hi = int(w * 0.38), int(w * 0.62)
    y_lo, y_hi = int(h * 0.38), int(h * 0.62)

    col_sums = alpha[:, x_lo:x_hi].sum(axis=0)
    row_sums = alpha[y_lo:y_hi, :].sum(axis=1)

    # Prefer the center of the widest minimum-alpha gutter
    col_min = col_sums.min()
    col_cands = np.where(col_sums <= col_min + 255 * 2)[0]
    split_x = x_lo + int(np.median(col_cands))

    row_min = row_sums.min()
    row_cands = np.where(row_sums <= row_min + 255 * 2)[0]
    split_y = y_lo + int(np.median(row_cands))

    print(f"Optimal splits: split_x={split_x} (gutter alpha={int(col_min)}), split_y={split_y} (gutter alpha={int(row_min)})")
    return split_x, split_y


def process_quadrant(rgba: Image.Image, box: tuple[int, int, int, int], pose: str, size: int) -> Image.Image:
    crop = rgba.crop(box)
    arr = np.array(crop, dtype=np.uint8)
    cleaned_alpha = keep_largest_component(arr[..., 3], thresh=28, pose_name=pose)
    arr[..., 3] = cleaned_alpha
    # Zero out RGB for newly removed specks
    arr[..., 0] = np.where(cleaned_alpha > 0, arr[..., 0], 0)
    arr[..., 1] = np.where(cleaned_alpha > 0, arr[..., 1], 0)
    arr[..., 2] = np.where(cleaned_alpha > 0, arr[..., 2], 0)

    ys, xs = np.where(cleaned_alpha > 8)
    if len(ys) == 0:
        raise ValueError(f"Quadrant '{pose}' is empty after chroma-key extraction!")
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    tight = Image.fromarray(arr[y0:y1, x0:x1], "RGBA")

    # Normalize visual height consistently across poses on a 280x280 canvas
    scale_ref = size / 280.0
    max_w = int(round(260 * scale_ref))
    target_h = int(round((244 if pose == "drag" else 252) * scale_ref))
    tw, th = tight.size
    ratio = min(max_w / tw, target_h / th)
    nw = max(1, int(round(tw * ratio)))
    nh = max(1, int(round(th * ratio)))
    resized = tight.resize((nw, nh), Image.Resampling.LANCZOS)
    resized = clamp_green_after_resize(resized)

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bottom_pad = int(round((18 if pose == "drag" else 10) * scale_ref))
    px = (size - nw) // 2
    py = max(0, size - bottom_pad - nh)
    canvas.paste(resized, (px, py), resized)
    return canvas


def measure_green_spill(im: Image.Image) -> tuple[int, float]:
    arr = np.array(im.convert("RGBA"), dtype=np.float32)
    mask = arr[..., 3] > 16
    if not mask.any():
        return 0, 0.0
    ge = arr[..., 1][mask] - np.maximum(arr[..., 0][mask], arr[..., 2][mask])
    return int((ge > 1.0).sum()), float(ge.max())


def render_qa_sheet(pose_images: list[tuple[str, Image.Image]], size: int, preview_path: Path) -> None:
    pad = 24
    label_h = 34
    cols = len(pose_images)
    w = pad + cols * (size + pad)
    row_h = size + label_h + pad
    h = pad + row_h * 2 + 12

    sheet = Image.new("RGBA", (w, h), (248, 242, 252, 255))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()

    # Row 0: Pastel light background; Row 1: Dark gothic background
    themes = [
        ("LIGHT (#F8F2FC)", (248, 242, 252, 255), (120, 74, 178, 255), (210, 180, 232, 255)),
        ("DARK (#151022)", (21, 16, 34, 255), (235, 210, 248, 255), (96, 68, 138, 255)),
    ]

    for r_idx, (title, bg, fg, line_col) in enumerate(themes):
        ry = pad + r_idx * row_h
        draw.rectangle([0, ry - pad // 2, w, ry + size + label_h + pad // 2], fill=bg)
        baseline_y = ry + size - int(round(10 * (size / 280.0)))
        draw.line([(pad // 2, baseline_y), (w - pad // 2, baseline_y)], fill=line_col, width=1)
        for c_idx, (pose, pim) in enumerate(pose_images):
            cx = pad + c_idx * (size + pad)
            # Subtle tile frame
            draw.rectangle([cx - 1, ry - 1, cx + size, ry + size], outline=line_col, width=1)
            sheet.alpha_composite(pim, (cx, ry))
            lbl = f"{pose} | {title}"
            draw.text((cx + 6, ry + size + 8), lbl, fill=fg, font=font)

    preview_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.convert("RGB").save(preview_path, "PNG")
    print(f"Saved QA sheet: {preview_path} ({w}x{h})")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Path to 2x2 #00FF00 chroma-key image")
    parser.add_argument("--prefix", required=True, choices=["platinum", "shadow"])
    parser.add_argument("--out-dir", required=True, help="Directory for output WebP files")
    parser.add_argument("--preview", required=True, help="Path for light/dark QA contact sheet PNG")
    parser.add_argument("--size", type=int, default=280)
    args = parser.parse_args()

    src_path = Path(args.input)
    out_dir = Path(args.out_dir)
    preview_path = Path(args.preview)
    out_dir.mkdir(parents=True, exist_ok=True)

    rgba = extract_full_sheet(src_path)
    split_x, split_y = find_optimal_splits(rgba)
    w, h = rgba.size

    pose_images: list[tuple[str, Image.Image]] = []
    total_bytes = 0
    for pose, col, row in POSES:
        x0 = 0 if col == 0 else split_x
        x1 = split_x if col == 0 else w
        y0 = 0 if row == 0 else split_y
        y1 = split_y if row == 0 else h
        pim = process_quadrant(rgba, (x0, y0, x1, y1), pose, args.size)
        out_path = out_dir / f"{args.prefix}-{pose}.webp"
        pim.save(out_path, "WEBP", quality=92, method=6)
        fsize = out_path.stat().st_size
        total_bytes += fsize
        spill_px, max_ge = measure_green_spill(pim)
        opaque_px = int((np.array(pim)[..., 3] > 16).sum())
        print(f"  -> {out_path.name}: {pim.size[0]}x{pim.size[1]} | {fsize / 1024:.1f} KB | opaque={opaque_px}px | spill_px={spill_px} | max_ge={max_ge:.1f}")
        pose_images.append((pose, pim))

    print(f"Total {args.prefix} set size: {total_bytes / 1024:.1f} KB")
    render_qa_sheet(pose_images, args.size, preview_path)


if __name__ == "__main__":
    main()
