#!/usr/bin/env python3
"""Build Winterpaw Studio social profile images from official press-kit assets."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/workspace/winterpaw.studio")
OUT = Path("/workspace/winterpaw-social/profile")
PREV = Path("/tmp/wp-preview")

MARK_PATH = ROOT / "assets" / "winterpaw-mark.png"
HERO_PATH = ROOT / "assets" / "hero-games.webp"

JAKARTA = "/usr/share/fonts/truetype/sand-box/google/Plus Jakarta Sans/PlusJakartaSans-VariableFont_wght.ttf"

# Official tokens from brand.json / tokens.css
WHITE = (255, 255, 255)
EDITORIAL_WHITE = (255, 255, 255)
OBSIDIAN = (12, 16, 21)  # #0C1015
DEEP_NAVY = (16, 24, 36)  # #101824
ALPINE_PINE = (45, 122, 67)  # #2D7A43
ALPINE_BRIGHT = (62, 163, 91)  # #3EA35B
GLACIER = (79, 195, 247)  # #4FC3F7
TEXT = (240, 245, 250)  # #F0F5FA
TEXT_MUTED = (154, 167, 184)  # #9AA7B8
INK = (17, 21, 26)  # #11151A

MOTTO = "Built to Replay. Zero Bloat."
# Optical kern between "winterpaw" and ".studio" (Plus Jakarta has a loose "w." pair)
WORDMARK_JOIN_EM = -0.12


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
    """Draw text with em tracking. Anchor supports l/c/r + t/m/b."""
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


def wordmark_width(wp_font: ImageFont.FreeTypeFont, tracking: float = -0.03, join_em: float = WORDMARK_JOIN_EM) -> float:
    return text_width(wp_font, "winterpaw", tracking) + join_em * wp_font.size + text_width(wp_font, ".studio", tracking)


def draw_wordmark(
    im: Image.Image,
    xy: tuple[float, float],
    wp_font: ImageFont.FreeTypeFont,
    paw_fill,
    studio_fill,
    tracking: float = -0.03,
    join_em: float = WORDMARK_JOIN_EM,
    anchor: str = "lt",
    shadow: bool = False,
    shadow_color=(0, 0, 0, 160),
    shadow_radius: int = 6,
    shadow_offset: tuple[int, int] = (0, 2),
) -> None:
    x, y = xy
    width = wordmark_width(wp_font, tracking, join_em)
    ascent, descent = wp_font.getmetrics()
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

    def paint(target: Image.Image, ox: float, oy: float, paw, studio) -> None:
        d = ImageDraw.Draw(target)
        draw_tracked(d, (ox, oy), "winterpaw", wp_font, paw, tracking, "lt")
        paw_w = text_width(wp_font, "winterpaw", tracking) + join_em * wp_font.size
        draw_tracked(d, (ox + paw_w, oy), ".studio", wp_font, studio, tracking, "lt")

    if shadow:
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        paint(layer, x + shadow_offset[0], y + shadow_offset[1], shadow_color, shadow_color)
        layer = layer.filter(ImageFilter.GaussianBlur(shadow_radius))
        im.alpha_composite(layer)
        # a tighter second pass for glyph edges
        tight = Image.new("RGBA", im.size, (0, 0, 0, 0))
        paint(tight, x, y, (0, 0, 0, 90), (0, 0, 0, 90))
        tight = tight.filter(ImageFilter.GaussianBlur(2))
        im.alpha_composite(tight)

    paint(im, x, y, paw_fill, studio_fill)


def draw_motto(
    im: Image.Image,
    xy: tuple[float, float],
    motto_font: ImageFont.FreeTypeFont,
    fill,
    tracking: float = 0.02,
    anchor: str = "lt",
    shadow: bool = False,
    shadow_color=(0, 0, 0, 160),
    shadow_radius: int = 5,
    shadow_offset: tuple[int, int] = (0, 2),
) -> None:
    x, y = xy
    if shadow:
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        draw_tracked(d, (x + shadow_offset[0], y + shadow_offset[1]), MOTTO, motto_font, shadow_color, tracking, anchor)
        layer = layer.filter(ImageFilter.GaussianBlur(shadow_radius))
        im.alpha_composite(layer)
        tight = Image.new("RGBA", im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(tight)
        draw_tracked(d, (x, y), MOTTO, motto_font, (0, 0, 0, 90), tracking, anchor)
        tight = tight.filter(ImageFilter.GaussianBlur(2))
        im.alpha_composite(tight)
    d = ImageDraw.Draw(im)
    draw_tracked(d, (x, y), MOTTO, motto_font, fill, tracking, anchor)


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
    # If rounding left us 1px short, pad
    crop = resized.crop((left, top, left + tw, top + th))
    if crop.size != (tw, th):
        canvas = Image.new(im.mode, (tw, th))
        canvas.paste(crop, (0, 0))
        return canvas
    return crop


def scaled_mark(target_content_h: int) -> Image.Image:
    """Official transparent mark, scaled so the opaque bbox is target_content_h tall."""
    mark = Image.open(MARK_PATH).convert("RGBA")
    alpha = mark.split()[-1]
    bbox = alpha.getbbox()
    cropped = mark.crop(bbox)
    cw, ch = cropped.size
    scale = target_content_h / ch
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    return cropped.resize((nw, nh), Image.Resampling.LANCZOS)


def unsharp(im: Image.Image, radius: float = 1.2, percent: int = 80, threshold: int = 2) -> Image.Image:
    return im.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))


def rounded_rect(size: tuple[int, int], radius: int, fill) -> Image.Image:
    w, h = size
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, fill=fill)
    return img


# ---------------------------------------------------------------------------
# Avatar
# ---------------------------------------------------------------------------
def build_avatar() -> Image.Image:
    size = 800
    canvas = Image.new("RGBA", (size, size), EDITORIAL_WHITE + (255,))
    # Content height 620px => 90px margin top/bottom, safe for circle crop
    # (circle radius 400; ears/bandana sit 90px inside the rim)
    mark = unsharp(scaled_mark(620), radius=1.0, percent=60, threshold=2)
    mw, mh = mark.size
    x = (size - mw) // 2
    y = (size - mh) // 2
    canvas.alpha_composite(mark, (x, y))
    return canvas.convert("RGB")


def preview_avatar_circle(avatar: Image.Image) -> Image.Image:
    size = avatar.size[0]
    rgba = avatar.convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (30, 34, 40, 255))
    out.paste(rgba, (0, 0), mask)
    # ring
    d = ImageDraw.Draw(out)
    d.ellipse((1, 1, size - 2, size - 2), outline=(62, 163, 91, 255), width=3)
    return out


# ---------------------------------------------------------------------------
# X header 1500x500
# ---------------------------------------------------------------------------
def studio_top_bar(art: Image.Image, wp_size: int, motto_size: int, bar_h: int, accent_h: int = 5) -> Image.Image:
    """Full-width official studio band: wordmark + motto, always readable."""
    W, H = art.size
    MOTTO_LIGHT = (205, 216, 228, 255)  # lighter than body muted, still secondary
    bar = Image.new("RGBA", (W, bar_h), (0, 0, 0, 0))
    ImageDraw.Draw(bar).rectangle((0, 0, W, bar_h), fill=OBSIDIAN + (236,))
    ImageDraw.Draw(bar).rectangle((0, bar_h - accent_h, W, bar_h), fill=ALPINE_BRIGHT + (255,))
    art.alpha_composite(bar, (0, 0))

    wp = font(JAKARTA, wp_size, 800)
    motto_f = font(JAKARTA, motto_size, 550)
    gap = 36
    cluster_w = wordmark_width(wp, -0.03) + gap + text_width(motto_f, MOTTO, 0.02)
    # Vertically center typography in the bar above the accent line
    text_area_h = bar_h - accent_h
    cx = W / 2
    start_x = cx - cluster_w / 2
    draw_wordmark(
        art,
        (start_x, text_area_h / 2),
        wp,
        TEXT + (255,),
        ALPINE_BRIGHT + (255,),
        tracking=-0.03,
        anchor="lm",
        shadow=False,
    )
    motto_x = start_x + wordmark_width(wp, -0.03) + gap
    draw_motto(
        art,
        (motto_x, text_area_h / 2),
        motto_f,
        MOTTO_LIGHT,
        tracking=0.02,
        anchor="lm",
        shadow=False,
    )
    return art


def build_x_header(hero: Image.Image) -> Image.Image:
    W, H = 1500, 500
    # Slightly lower crop: the top bar covers the sky, so keep cabin + tower bases
    art = cover_crop(hero, W, H, focus=(0.50, 0.51)).convert("RGBA")
    studio_top_bar(art, wp_size=56, motto_size=24, bar_h=102, accent_h=5)
    return art.convert("RGB")


# ---------------------------------------------------------------------------
# Reddit banner 1920x384
# ---------------------------------------------------------------------------
def build_reddit_banner(hero: Image.Image) -> Image.Image:
    W, H = 1920, 384
    # Slightly lower crop so the top bar leaves cabin body + tower visible
    art = cover_crop(hero, W, H, focus=(0.50, 0.52)).convert("RGBA")
    studio_top_bar(art, wp_size=50, motto_size=22, bar_h=90, accent_h=5)
    return art.convert("RGB")


def ImageChops_and(a: Image.Image, b: Image.Image) -> Image.Image:
    from PIL import ImageChops

    return ImageChops.multiply(a, b)


# ---------------------------------------------------------------------------
# YouTube banner 2560x1440, safe area 1546x423 centered
# ---------------------------------------------------------------------------
def build_youtube_banner(hero: Image.Image, debug: bool = False) -> Image.Image:
    W, H = 2560, 1440
    safe_w, safe_h = 1546, 423
    safe_x = (W - safe_w) // 2  # 507
    safe_y = (H - safe_h) // 2  # 508

    art = cover_crop(hero, W, H, focus=(0.50, 0.50)).convert("RGBA")

    # Plaque inside the safe area: mark + wordmark + motto
    mark = unsharp(scaled_mark(230), radius=1.0, percent=55, threshold=2)
    mw, mh = mark.size
    wp = font(JAKARTA, 86, 800)
    motto_f = font(JAKARTA, 32, 550)
    wm_w = wordmark_width(wp, -0.03)
    motto_w = text_width(motto_f, MOTTO, 0.04)
    ascent_w, descent_w = wp.getmetrics()
    ascent_m, descent_m = motto_f.getmetrics()

    gap_mark = 40
    gap_text = 12
    text_col_w = max(wm_w, motto_w)
    text_col_h = (ascent_w + descent_w) + gap_text + (ascent_m + descent_m)
    content_h = max(mh, text_col_h)
    content_w = mw + gap_mark + text_col_w
    pad_x, pad_y = 56, 44
    box_w = int(content_w + pad_x * 2)
    box_h = int(content_h + pad_y * 2)
    # keep well inside safe area
    assert box_w < safe_w - 40, f"plaque too wide: {box_w} vs {safe_w}"
    assert box_h < safe_h - 40, f"plaque too tall: {box_h} vs {safe_h}"

    radius = 28
    box = rounded_rect((box_w, box_h), radius, OBSIDIAN + (230,))
    # frost glow behind the mark, painted onto the box
    glow = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    # mark will sit at pad_x, vertically centered
    mark_x = pad_x
    mark_y = (box_h - mh) // 2
    gx = mark_x + mw // 2
    gy = mark_y + int(mh * 0.42)
    # radial-ish glow via blurred circle
    blob = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    ImageDraw.Draw(blob).ellipse((gx - 160, gy - 140, gx + 160, gy + 140), fill=(*GLACIER, 95))
    blob = blob.filter(ImageFilter.GaussianBlur(42))
    box.alpha_composite(blob)
    # alpine accent bar at top, clipped
    accent = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    ImageDraw.Draw(accent).rectangle((0, 0, box_w, 6), fill=ALPINE_BRIGHT + (255,))
    accent.putalpha(ImageChops_and(accent.split()[-1], box.split()[-1]))
    box.alpha_composite(accent)
    border = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    ImageDraw.Draw(border).rounded_rectangle(
        (0, 0, box_w - 1, box_h - 1), radius=radius, outline=(255, 255, 255, 40), width=2
    )
    box.alpha_composite(border)

    # composite mark onto box
    box.alpha_composite(mark, (mark_x, mark_y))

    # center plaque in safe area
    bx = safe_x + (safe_w - box_w) // 2
    by = safe_y + (safe_h - box_h) // 2
    art.alpha_composite(box, (bx, by))

    # typography to the right of the mark, vertically centered in the plaque
    text_left = bx + pad_x + mw + gap_mark
    text_block_h = text_col_h
    text_top = by + (box_h - text_block_h) // 2
    draw_wordmark(
        art,
        (text_left, text_top),
        wp,
        TEXT + (255,),
        ALPINE_BRIGHT + (255,),
        tracking=-0.03,
        anchor="lt",
        shadow=False,
    )
    draw_motto(
        art,
        (text_left, text_top + ascent_w + descent_w + gap_text),
        motto_f,
        (205, 216, 228, 255),
        tracking=0.02,
        anchor="lt",
        shadow=False,
    )

    if debug:
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(overlay)
        d.rectangle((safe_x, safe_y, safe_x + safe_w - 1, safe_y + safe_h - 1), outline=(255, 220, 0, 255), width=4)
        art = Image.alpha_composite(art, overlay)

    return art.convert("RGB")


def preview_x_overlap(header: Image.Image) -> Image.Image:
    """Show typical X profile avatar overlap (bottom-left)."""
    vis = header.convert("RGBA")
    # At 1500x500 source, a ~133px display avatar on a ~598px-wide column
    # scales to roughly 330px, overlapping the bottom of the banner.
    r = 168  # radius of overlap circle in source pixels (approx)
    cx, cy = 200, 500 + 20  # slightly below the banner edge
    overlay = Image.new("RGBA", vis.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 40), outline=(255, 80, 80, 255), width=4)
    return Image.alpha_composite(vis, overlay).convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PREV.mkdir(parents=True, exist_ok=True)
    hero = Image.open(HERO_PATH).convert("RGB")

    avatar = build_avatar()
    avatar.save(OUT / "avatar-800.png", "PNG", optimize=True)
    preview_avatar_circle(avatar).save(PREV / "avatar-circle.png", "PNG")
    # also a dark-ui and light-ui check
    for name, bg in ("dark", (12, 16, 21)), ("light", (240, 242, 245)):
        board = Image.new("RGB", (880, 880), bg)
        board.paste(avatar, (40, 40))
        board.save(PREV / f"avatar-on-{name}.png", "PNG")

    xh = build_x_header(hero)
    xh.save(OUT / "x-header-1500x500.png", "PNG", optimize=True)
    preview_x_overlap(xh).save(PREV / "x-header-overlap.png", "PNG")

    rb = build_reddit_banner(hero)
    rb.save(OUT / "reddit-banner-1920x384.png", "PNG", optimize=True)

    yt = build_youtube_banner(hero, debug=False)
    yt.save(OUT / "youtube-banner-2560x1440.png", "PNG", optimize=True)
    build_youtube_banner(hero, debug=True).save(PREV / "youtube-safe-area.png", "PNG")

    for p in sorted(OUT.glob("*.png")):
        im = Image.open(p)
        print(f"{p.name}: {im.size} {im.mode} {p.stat().st_size} bytes")


if __name__ == "__main__":
    main()
