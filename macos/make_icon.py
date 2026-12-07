"""Draw the Bio Arcade icon (a DNA double helix on a dark teal arcade screen) -> AppIcon.icns.
   python make_icon.py OUT.icns   |   python make_icon.py --png OUT.png [size]   (needs Pillow)"""
import math, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter

TEAL, AMBER, VIOLET, PINK = (63, 224, 197), (255, 198, 92), (177, 140, 255), (255, 111, 174)


def draw(size):
    s = size * 4; u = s / 64
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    tile = Image.new("RGBA", (s, s)); td = ImageDraw.Draw(tile)
    a, b = (14, 52, 58), (5, 18, 22)
    for i in range(2 * s):
        t = i / (2 * s); td.line((i, 0, 0, i), fill=tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)) + (255,), width=2)
    mask = Image.new("L", (s, s), 0); ImageDraw.Draw(mask).rounded_rectangle((3*u, 3*u, 61*u, 61*u), radius=int(13.5*u), fill=255)
    img.paste(tile, (0, 0), mask)
    # glow layer for the helix
    glow = Image.new("RGBA", (s, s), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    d = ImageDraw.Draw(img)
    cx, top, bot, amp = 32, 11, 53, 11
    def pt(y, phase):
        return (cx + amp * math.sin((y - top) / (bot - top) * 2.2 * math.pi + phase)) * u, y * u
    # rungs
    for i in range(9):
        y = top + 2.5 + i * (bot - top - 5) / 8
        p1, p2 = pt(y, 0), pt(y, math.pi)
        col = [TEAL, AMBER, VIOLET, PINK][i % 4]
        d.line((p1, p2), fill=col + (230,), width=int(2.2 * u))
    for phase, col in ((0, TEAL), (math.pi, AMBER)):
        pts = [pt(top + (bot - top) * k / 80, phase) for k in range(81)]
        gd.line(pts, fill=col + (150,), width=int(6 * u), joint="curve")
        d.line(pts, fill=col + (255,), width=int(3.2 * u), joint="curve")
    glow = glow.filter(ImageFilter.GaussianBlur(3 * u))
    out = Image.alpha_composite(Image.new("RGBA", (s, s), (0, 0, 0, 0)), img)
    gm = Image.new("RGBA", (s, s), (0, 0, 0, 0)); gm.paste(glow, (0, 0), mask)
    out = Image.alpha_composite(img, gm)
    d2 = ImageDraw.Draw(out)
    for phase, col in ((0, TEAL), (math.pi, AMBER)):
        pts = [pt(top + (bot - top) * k / 80, phase) for k in range(81)]
        d2.line(pts, fill=col + (255,), width=int(3.2 * u), joint="curve")
    # little "play" triangle, arcade style
    d2.polygon([(46*u, 44*u), (46*u, 54*u), (55*u, 49*u)], fill=(234, 255, 251, 255))
    return out.resize((size, size), Image.LANCZOS)


def main(out):
    with tempfile.TemporaryDirectory() as tmp:
        iconset = os.path.join(tmp, "AppIcon.iconset"); os.mkdir(iconset)
        for base in (16, 32, 128, 256, 512):
            draw(base).save(os.path.join(iconset, f"icon_{base}x{base}.png")); draw(base*2).save(os.path.join(iconset, f"icon_{base}x{base}@2x.png"))
        subprocess.run(["iconutil", "-c", "icns", iconset, "-o", out], check=True)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--png": draw(int(sys.argv[3]) if len(sys.argv) > 3 else 512).save(sys.argv[2])
    else: main(sys.argv[1] if len(sys.argv) > 1 else "AppIcon.icns")
