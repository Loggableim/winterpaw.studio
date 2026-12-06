#!/usr/bin/env python3
"""Build Parcel Blast and CEO EMPIRE social profile images from official assets."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

SCRIPT_DIR = Path(__file__).resolve().parent
if (SCRIPT_DIR.parents[2] / "assets" / "games").is_dir():
    ROOT = SCRIPT_DIR.parents[2]
    OUT = SCRIPT_DIR
else:
    ROOT = Path("/workspace/winterpaw.studio")
    OUT = SCRIPT_DIR
PREV = Path("/tmp/wp-games-preview")

PB_LOGO = ROOT / "assets" / "games" / "parcel-blast" / "logo.webp"
PB_HERO = ROOT / "assets" / "games" / "parcel-blast" / "duell.webp"
CE_HERO = ROOT / "assets" / "games" / "ceo-empire" / "hero.webp"

JAKARTA = "/usr/share/fonts/truetype/sand-box/google/Plus Jakarta Sans/PlusJakartaSans-VariableFont_wght.ttf"
JETBRAINS = "/usr/share/fonts/truetype/sand-box/google/JetBrains Mono/JetBrainsMono-VariableFont_wght.ttf"

# Official tokens from brand.json / tokens.css
OBSIDIAN = (12, 16, 21)  # #0C1015
DEEP_NAVY = (16, 24, 36)  # #101824
ALPINE_BRIGHT = (62, 163, 91)  # #3EA35B
GLACIER = (79, 195, 247)  # #4FC3F7
TEXT = (240, 245, 250)  # #F0F5FA
MOTTO_LIGHT = (205, 216, 228)

# Parcel Blast site theme-color and colours sampled from the official logo
PB_NIGHT = (9, 14, 30)  # #090e1e
PB_GOLD = (244, 159, 21)
PB_GOLD_BRIGHT = (252, 180, 0)

# Official Parcel Blast logo position in the 2560×1440 cover-crop of duell.webp
# (scale 1440/760, horizontally centred). Used only to hide the original mark
# so a safe-area-sized copy can sit inside YouTube's 1546×423 window.
PB_YT_LOGO_BOX = (932, 36, 1641, 521)


def font(path: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(path, size=size)
    f.set_variation_by_axes([weight])
    return f


def text_width(font_obj: ImageFont.FreeTypeFont, text: str, tracking: float = 0.0) -> float:
    if not text:
        return 0.0
    base = font_obj.getlength(text)
    if len(text) > 1 and tracking:
        base += tracking * font_obj.size * (len(text) - 1)
    return base


def draw_tracked(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font_obj: ImageFont.FreeTypeFont,
    fill,
    tracking: float = 0.0,
    anchor: str = "lt",
) -> None:
    x, y = xy
    width = text_width(font_obj, text, tracking)
    ascent, descent = font_obj.getmetrics()
    height = ascent + descent
    ax, ay = anchor[0], anchor[1]
    if ax == "c":
        x -= width / 2
    elif ax == "r":
        x -= width
    if ay == "m":
        y -= height / 2
    elif ay == "b":
        y -= height
    cursor = x
    for i, ch in enumerate(text):
        draw.text((cursor, y), ch, font=font_obj, fill=fill)
        cursor += font_obj.getlength(ch) + (tracking * font_obj.size if i < len(text) - 1 else 0)


def text_with_shadow(
    im: Image.Image,
    xy: tuple[float, float],
    text: str,
    font_obj: ImageFont.FreeTypeFont,
    fill,
    tracking: float = 0.0,
    anchor: str = "lt",
) -> None:
    """Draw tracked text with a tight dark shadow so it stays readable on key art."""
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for ox, oy in ((0, 2), (0, 3), (1, 3), (-1, 3), (0, 4)):
        draw_tracked(d, (xy[0] + ox, xy[1] + oy), text, font_obj, (0, 0, 0, 210), tracking, anchor)
    im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(3)))
    draw_tracked(ImageDraw.Draw(im), xy, text, font_obj, fill, tracking, anchor)


def cover_crop(im: Image.Image, tw: int, th: int, focus: tuple[float, float] = (0.5, 0.5)) -> Image.Image:
    sw, sh = im.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    cx, cy = nw * focus[0], nh * focus[1]
    left = int(round(cx - tw / 2))
    top = int(round(cy - th / 2))
    left = max(0, min(left, nw - tw))
    top = max(0, min(top, nh - th))
    crop = resized.crop((left, top, left + tw, top + th))
    if crop.size != (tw, th):
        canvas = Image.new(im.mode, (tw, th))
        canvas.paste(crop, (0, 0))
        return canvas
    return crop


def unsharp(im: Image.Image, radius: float = 1.2, percent: int = 80, threshold: int = 2) -> Image.Image:
    return im.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))


def crop_visible(im: Image.Image, pad: int = 0) -> Image.Image:
    rgba = im.convert("RGBA")
    bbox = rgba.getchannel("A").getbbox()
    if not bbox:
        return rgba
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(rgba.width, r + pad)
    b = min(rgba.height, b + pad)
    return rgba.crop((l, t, r, b))


def scale_to_height(im: Image.Image, height: int) -> tuple[int, int]:
    w, h = im.size
    scale = height / h
    return max(1, int(round(w * scale))), max(1, int(round(h * scale)))


def scaled_logo(height: int) -> Image.Image:
    src = crop_visible(Image.open(PB_LOGO))
    return unsharp(src.resize(scale_to_height(src, height), Image.Resampling.LANCZOS), radius=0.9, percent=50, threshold=2)


def scale_logo_inside_circle(logo: Image.Image, size: int, safe_radius: int, alpha_cut: int = 16) -> Image.Image:
    """Scale a transparent logo so every visible pixel sits inside a centred circle."""
    src = crop_visible(logo)
    lw, lh = src.size
    lo, hi = 0.1, min(size / lw, size / lh)
    best = lo
    cx = cy = size / 2.0
    for _ in range(16):
        mid = (lo + hi) / 2
        nw, nh = max(1, int(round(lw * mid))), max(1, int(round(lh * mid)))
        trial = src.resize((nw, nh), Image.Resampling.LANCZOS)
        alpha = trial.getchannel("A")
        ox, oy = (size - nw) // 2, (size - nh) // 2
        step = max(1, min(nw, nh) // 200)
        fits = True
        for y in range(0, nh, step):
            for x in range(0, nw, step):
                if alpha.getpixel((x, y)) <= alpha_cut:
                    continue
                dx = (ox + x + 0.5) - cx
                dy = (oy + y + 0.5) - cy
                if dx * dx + dy * dy > safe_radius * safe_radius:
                    fits = False
                    break
            if not fits:
                break
        if fits:
            best = mid
            lo = mid
        else:
            hi = mid
    nw, nh = max(1, int(round(lw * best))), max(1, int(round(lh * best)))
    return src.resize((nw, nh), Image.Resampling.LANCZOS)


def radial_glow(size: tuple[int, int], center: tuple[int, int], radius: int, color, blur: int = 40) -> Image.Image:
    w, h = size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx, cy = center
    ImageDraw.Draw(layer).ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=color)
    return layer.filter(ImageFilter.GaussianBlur(blur))


def top_bar(art: Image.Image, bar_h: int, accent, accent_h: int = 5, fill=None) -> Image.Image:
    W, _ = art.size
    if fill is None:
        fill = OBSIDIAN + (255,)
    bar = Image.new("RGBA", (W, bar_h), (0, 0, 0, 0))
    ImageDraw.Draw(bar).rectangle((0, 0, W, bar_h), fill=fill)
    ImageDraw.Draw(bar).rectangle((0, bar_h - accent_h, W, bar_h), fill=accent if len(accent) == 4 else accent + (255,))
    art.alpha_composite(bar, (0, 0))
    return art


def cover_region(art: Image.Image, box: tuple[int, int, int, int], color, core_pad: int = 28, grow: int = 80, feather: int = 56) -> Image.Image:
    """Hide a rectangular region with a fully opaque core and a feathered rim."""
    W, H = art.size
    l, t, r, b = box

    def paint(mask: Image.Image, rect, fill: int) -> None:
        ImageDraw.Draw(mask).rounded_rectangle(rect, radius=90, fill=fill)

    core = Image.new("L", (W, H), 0)
    paint(core, (l - core_pad, t - core_pad, r + core_pad, b + core_pad), 255)
    outer = Image.new("L", (W, H), 0)
    paint(outer, (l - grow, t - grow, r + grow, b + grow), 255)
    alpha = ImageChops.lighter(core, outer.filter(ImageFilter.GaussianBlur(feather)))
    layer = Image.new("RGBA", (W, H), color + (255,))
    layer.putalpha(alpha)
    out = art.copy()
    out.alpha_composite(layer)
    return out


def preview_avatar_circle(avatar: Image.Image, ring=ALPINE_BRIGHT) -> Image.Image:
    size = avatar.size[0]
    rgba = avatar.convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (30, 34, 40, 255))
    out.paste(rgba, (0, 0), mask)
    ImageDraw.Draw(out).ellipse((1, 1, size - 2, size - 2), outline=ring + (255,), width=3)
    return out


def preview_x_overlap(header: Image.Image) -> Image.Image:
    vis = header.convert("RGBA")
    r = 168
    cx, cy = 200, 500 + 20
    overlay = Image.new("RGBA", vis.size, (0, 0, 0, 0))
    ImageDraw.Draw(overlay).ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 40), outline=(255, 80, 80, 255), width=4)
    return Image.alpha_composite(vis, overlay).convert("RGB")


def save_png(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "PNG", optimize=True, compress_level=9)


# ---------------------------------------------------------------------------
# Parcel Blast
# ---------------------------------------------------------------------------
def build_pb_avatar() -> Image.Image:
    size = 800
    canvas = Image.new("RGBA", (size, size), PB_NIGHT + (255,))
    glow = radial_glow((size, size), (size // 2, size // 2 + 10), 260, (*PB_GOLD, 70), blur=48)
    canvas.alpha_composite(glow)
    # Safe radius 360 leaves 40px inside the circle rim
    logo = unsharp(scale_logo_inside_circle(Image.open(PB_LOGO), size, safe_radius=360), radius=0.9, percent=55, threshold=2)
    mw, mh = logo.size
    canvas.alpha_composite(logo, ((size - mw) // 2, (size - mh) // 2))
    return canvas.convert("RGB")


def build_pb_x_header(hero: Image.Image) -> Image.Image:
    W, H = 1500, 500
    # Lower crop: keep both boards and the flying parcels. The official logo
    # already printed on the key art is hidden by the opaque top bar and redrawn there.
    art = cover_crop(hero, W, H, focus=(0.50, 0.62)).convert("RGBA")
    bar_h, accent_h = 114, 5
    top_bar(art, bar_h=bar_h, accent=PB_GOLD_BRIGHT, accent_h=accent_h, fill=PB_NIGHT + (255,))

    logo = scaled_logo(88)
    lw, lh = logo.size
    kicker_f = font(JETBRAINS, 20, 500)
    kicker = "1v1 ARCADE PUZZLE  ·  LIVE PROTOTYPE"
    gap = 28
    cluster_w = lw + gap + text_width(kicker_f, kicker, 0.08)
    text_area_h = bar_h - accent_h
    start_x = (W - cluster_w) / 2
    ly = int(round((text_area_h - lh) / 2))
    art.alpha_composite(logo, (int(round(start_x)), ly))
    draw_tracked(
        ImageDraw.Draw(art),
        (start_x + lw + gap, text_area_h / 2),
        kicker,
        kicker_f,
        MOTTO_LIGHT + (255,),
        tracking=0.08,
        anchor="lm",
    )
    return art.convert("RGB")


def build_pb_youtube_banner(hero: Image.Image, debug: bool = False) -> Image.Image:
    W, H = 2560, 1440
    safe_w, safe_h = 1546, 423
    safe_x = (W - safe_w) // 2
    safe_y = (H - safe_h) // 2

    # The official key art already carries a large logo, but that mark sits
    # almost entirely above YouTube's safe area. Cover it with a warehouse-
    # matched fill, then place a compact official logo + kicker inside the window
    # so the title stays visible on every device while leaving the VS intact.
    art = cover_crop(hero, W, H, focus=(0.50, 0.50)).convert("RGBA")
    art = cover_region(art, PB_YT_LOGO_BOX, color=(14, 22, 42), core_pad=28, grow=80, feather=56)

    logo = scaled_logo(190)
    lw, lh = logo.size
    kicker_f = font(JETBRAINS, 26, 500)
    kicker = "1v1 ARCADE PUZZLE  ·  LIVE PROTOTYPE"
    pad_top = 14
    gap = 10

    bx = W // 2
    by = safe_y + pad_top
    # Soft drop shadow so the emblem reads against the flying parcels
    sh = Image.new("RGBA", (lw + 60, lh + 60), (0, 0, 0, 0))
    alpha = logo.split()[-1]
    sh_c = Image.new("RGBA", logo.size, (0, 0, 0, 180))
    sh_c.putalpha(alpha.point(lambda a: int(a * 0.65)))
    sh.paste(sh_c, (30, 34), sh_c)
    art.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)), (bx - sh.size[0] // 2, by - 24))
    art.alpha_composite(logo, (bx - lw // 2, by))
    text_with_shadow(
        art,
        (bx, by + lh + gap),
        kicker,
        kicker_f,
        MOTTO_LIGHT + (255,),
        tracking=0.08,
        anchor="ct",
    )

    # Keep the whole typography block inside the safe area
    ascent_k, descent_k = kicker_f.getmetrics()
    block_bottom = by + lh + gap + ascent_k + descent_k
    assert by >= safe_y, "logo starts above the safe area"
    assert block_bottom <= safe_y + safe_h, f"kicker overflows safe area: {block_bottom} vs {safe_y + safe_h}"
    kicker_w = text_width(kicker_f, kicker, 0.08)
    assert kicker_w <= safe_w - 80, f"kicker too wide: {kicker_w}"

    if debug:
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(overlay).rectangle(
            (safe_x, safe_y, safe_x + safe_w - 1, safe_y + safe_h - 1), outline=(255, 220, 0, 255), width=4
        )
        art = Image.alpha_composite(art, overlay)
    return art.convert("RGB")


# ---------------------------------------------------------------------------
# CEO EMPIRE — no official game logo; clean wordmark from brand fonts
# ---------------------------------------------------------------------------
def ceo_wordmark_block(
    ceo_size: int,
    empire_size: int,
    kicker_size: int,
    tracking_ceo: float = -0.04,
    tracking_emp: float = 0.12,
    tracking_kick: float = 0.18,
    include_kicker: bool = True,
) -> Image.Image:
    """Stacked CEO / EMPIRE wordmark with optional status kicker."""
    ceo_f = font(JAKARTA, ceo_size, 800)
    emp_f = font(JAKARTA, empire_size, 800)
    kick_f = font(JETBRAINS, kicker_size, 500)
    ceo, emp, kick = "CEO", "EMPIRE", "IN DEVELOPMENT"
    ceo_w = text_width(ceo_f, ceo, tracking_ceo)
    emp_w = text_width(emp_f, emp, tracking_emp)
    kick_w = text_width(kick_f, kick, tracking_kick) if include_kicker else 0
    ascent_c, descent_c = ceo_f.getmetrics()
    ascent_e, descent_e = emp_f.getmetrics()
    ascent_k, descent_k = kick_f.getmetrics()
    rule_h = max(4, ceo_size // 22)
    rule_gap = max(10, ceo_size // 12)
    kick_gap = max(16, ceo_size // 8)
    text_w = max(ceo_w, emp_w, kick_w)
    rule_w = int(round(max(ceo_w, emp_w) * 0.72))
    height = (ascent_c + descent_c) + rule_gap + rule_h + rule_gap + (ascent_e + descent_e)
    if include_kicker:
        height += kick_gap + (ascent_k + descent_k)
    pad = 8
    canvas = Image.new("RGBA", (int(text_w) + pad * 2, int(height) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)
    cx = canvas.width / 2
    y = pad
    draw_tracked(d, (cx, y), ceo, ceo_f, TEXT + (255,), tracking_ceo, "ct")
    y += ascent_c + descent_c + rule_gap
    d.rectangle((cx - rule_w / 2, y, cx + rule_w / 2, y + rule_h), fill=ALPINE_BRIGHT + (255,))
    y += rule_h + rule_gap
    draw_tracked(d, (cx, y), emp, emp_f, ALPINE_BRIGHT + (255,), tracking_emp, "ct")
    if include_kicker:
        y += ascent_e + descent_e + kick_gap
        draw_tracked(d, (cx, y), kick, kick_f, MOTTO_LIGHT + (255,), tracking_kick, "ct")
    return canvas


def build_ce_avatar() -> Image.Image:
    size = 800
    canvas = Image.new("RGBA", (size, size), DEEP_NAVY + (255,))
    canvas.alpha_composite(radial_glow((size, size), (size // 2, size // 2), 280, (*ALPINE_BRIGHT, 50), blur=52))
    canvas.alpha_composite(radial_glow((size, size), (size // 2, size // 2 - 40), 180, (*GLACIER, 28), blur=60))

    # Render close to the target size so type stays crisp (no official logo exists).
    mark = ceo_wordmark_block(ceo_size=158, empire_size=116, kicker_size=26, include_kicker=True)
    mw, mh = mark.size
    target_w, target_h = 620, 560
    scale = min(target_w / mw, target_h / mh)
    if abs(scale - 1.0) > 0.02:
        nw, nh = max(1, int(round(mw * scale))), max(1, int(round(mh * scale)))
        mark = unsharp(mark.resize((nw, nh), Image.Resampling.LANCZOS), radius=0.7, percent=40, threshold=2)
        mw, mh = mark.size
    canvas.alpha_composite(mark, ((size - mw) // 2, (size - mh) // 2))
    return canvas.convert("RGB")


def build_ce_x_header(hero: Image.Image) -> Image.Image:
    W, H = 1500, 500
    # Slightly higher crop so the rooftop terrace stays under the bar's edge
    art = cover_crop(hero, W, H, focus=(0.50, 0.42)).convert("RGBA")
    bar_h, accent_h = 102, 5
    top_bar(art, bar_h=bar_h, accent=ALPINE_BRIGHT, accent_h=accent_h, fill=OBSIDIAN + (255,))

    title_f = font(JAKARTA, 52, 800)
    kicker_f = font(JETBRAINS, 18, 500)
    ceo, emp, kicker = "CEO ", "EMPIRE", "IN DEVELOPMENT"
    ceo_w = text_width(title_f, ceo, -0.04)
    emp_w = text_width(title_f, emp, 0.06)
    title_w = ceo_w + emp_w
    gap = 36
    kicker_w = text_width(kicker_f, kicker, 0.18)
    cluster_w = title_w + gap + kicker_w
    text_area_h = bar_h - accent_h
    start_x = (W - cluster_w) / 2
    d = ImageDraw.Draw(art)
    draw_tracked(d, (start_x, text_area_h / 2), ceo, title_f, TEXT + (255,), -0.04, "lm")
    draw_tracked(d, (start_x + ceo_w, text_area_h / 2), emp, title_f, ALPINE_BRIGHT + (255,), 0.06, "lm")
    draw_tracked(d, (start_x + title_w + gap, text_area_h / 2), kicker, kicker_f, MOTTO_LIGHT + (255,), 0.18, "lm")
    return art.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PREV.mkdir(parents=True, exist_ok=True)
    pb_dir = OUT / "parcelblast"
    ce_dir = OUT / "ceoempire"
    pb_dir.mkdir(parents=True, exist_ok=True)
    ce_dir.mkdir(parents=True, exist_ok=True)

    pb_hero = Image.open(PB_HERO).convert("RGB")
    ce_hero = Image.open(CE_HERO).convert("RGB")

    pb_av = build_pb_avatar()
    save_png(pb_av, pb_dir / "avatar-800.png")
    preview_avatar_circle(pb_av, ring=PB_GOLD_BRIGHT).save(PREV / "pb-avatar-circle.png", "PNG")
    for name, bg in ("dark", OBSIDIAN), ("light", (240, 242, 245)):
        board = Image.new("RGB", (880, 880), bg)
        board.paste(pb_av, (40, 40))
        board.save(PREV / f"pb-avatar-on-{name}.png", "PNG")

    pb_x = build_pb_x_header(pb_hero)
    save_png(pb_x, pb_dir / "x-header-1500x500.png")
    preview_x_overlap(pb_x).save(PREV / "pb-x-header-overlap.png", "PNG")

    pb_yt = build_pb_youtube_banner(pb_hero, debug=False)
    save_png(pb_yt, pb_dir / "youtube-banner-2560x1440.png")
    build_pb_youtube_banner(pb_hero, debug=True).save(PREV / "pb-youtube-safe-area.png", "PNG")

    ce_av = build_ce_avatar()
    save_png(ce_av, ce_dir / "avatar-800.png")
    preview_avatar_circle(ce_av, ring=ALPINE_BRIGHT).save(PREV / "ce-avatar-circle.png", "PNG")
    for name, bg in ("dark", OBSIDIAN), ("light", (240, 242, 245)):
        board = Image.new("RGB", (880, 880), bg)
        board.paste(ce_av, (40, 40))
        board.save(PREV / f"ce-avatar-on-{name}.png", "PNG")

    ce_x = build_ce_x_header(ce_hero)
    save_png(ce_x, ce_dir / "x-header-1500x500.png")
    preview_x_overlap(ce_x).save(PREV / "ce-x-header-overlap.png", "PNG")

    print(f"ROOT={ROOT}")
    print(f"OUT={OUT}")
    print("Outputs:")
    for p in sorted(list(pb_dir.glob("*.png")) + list(ce_dir.glob("*.png"))):
        im = Image.open(p)
        print(f"  {p.name}: {im.size} {im.mode} {p.stat().st_size} bytes")


if __name__ == "__main__":
    main()
