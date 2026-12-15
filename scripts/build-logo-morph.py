#!/usr/bin/env python3
"""
Builds the data for the homepage title that turns into the SINC logo (src/components/hero/).

  1. src/app/fonts/arimo-bold.woff2: Arimo Bold (SIL Open Font License), only the Latin characters.
     The homepage title uses it, so its letters look the same on every device and their exact
     outlines are known here.
  2. src/components/hero/logoShapes.ts: for S, I, & and C of that font and for S, I, N and C of the
     logo, each outline as the same number of points, in matching order. The page moves every
     point from the font letter to the logo letter. Plus the logo's badge and exact letter shapes.

The logo comes from public/images/brand/sinc-logo-header.webp, traced with potrace.
Run (needs Python 3 with fonttools, brotli, numpy, pillow and the potrace command):

  python3 scripts/build-logo-morph.py path/to/Arimo-Bold.ttf
"""

import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(ROOT, "public/images/brand/sinc-logo-header.webp")
FONT_OUT = os.path.join(ROOT, "src/app/fonts/arimo-bold.woff2")
TS_OUT = os.path.join(ROOT, "src/components/hero/logoShapes.ts")
N = 260  # points per outline
UPSCALE = 8  # the logo is traced at 8x its size
BLUR = 10  # smooths away the pixel steps of the small logo image before tracing


# ---------- outlines as dense point lists ----------

class FlattenPen(BasePen):
    """Collects each contour of a glyph as a dense list of points."""

    def __init__(self, glyphset):
        super().__init__(glyphset)
        self.contours, self.cur = [], []

    def _moveTo(self, p):
        self.cur = [p]

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for t in np.linspace(0, 1, 33)[1:]:
            u = 1 - t
            self.cur.append(tuple(u**3 * np.array(p0) + 3 * u * u * t * np.array(p1) + 3 * u * t * t * np.array(p2) + t**3 * np.array(p3)))

    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for t in np.linspace(0, 1, 25)[1:]:
            u = 1 - t
            self.cur.append(tuple(u * u * np.array(p0) + 2 * u * t * np.array(p1) + t * t * np.array(p2)))

    def _closePath(self):
        if len(self.cur) > 2:
            self.contours.append(np.array(self.cur, dtype=float))
        self.cur = []

    _endPath = _closePath


def area(c):
    x, y = c[:, 0], c[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)


def resample(c, n=N):
    """n points evenly spaced along the closed outline."""
    pts = np.vstack([c, c[:1]])
    seg = np.hypot(*np.diff(pts, axis=0).T)
    s = np.concatenate([[0], np.cumsum(seg)])
    t = np.linspace(0, s[-1], n, endpoint=False)
    return np.column_stack([np.interp(t, s, pts[:, 0]), np.interp(t, s, pts[:, 1])])


def clockwise(c):
    """Same direction for every outline (clockwise on screen, where y points down)."""
    return c if area(c) > 0 else c[::-1].copy()


def align(src, dst):
    """Rotates dst so that point i of src goes to point i of dst along the shortest paths,
    comparing the two shapes each scaled to a unit box."""
    def norm(c):
        lo, hi = c.min(0), c.max(0)
        return (c - (lo + hi) / 2) / np.maximum(hi - lo, 1e-9)
    a, b = norm(src), norm(dst)
    best = min(range(len(b)), key=lambda k: np.sum((a - np.roll(b, -k, axis=0)) ** 2))
    return np.roll(dst, -best, axis=0)


# ---------- the logo ----------

def parse_potrace(svg):
    """Subpaths of potrace's SVG (relative commands), as (dense points, exact path) in 8x pixels."""
    d = " ".join(re.findall(r'd="([^"]+)"', svg))
    toks = re.findall(r"[MmCcLlZz]|-?\d+(?:\.\d+)?", d)
    subs, cur, exact, i, cmd = [], [], [], 0, None
    pos = start = np.zeros(2)

    def to_px(p):  # potrace: translate(0,H) scale(0.1,-0.1)
        return np.array([p[0] * 0.1, H - p[1] * 0.1])

    while i < len(toks):
        t = toks[i]
        if t in "MmCcLlZz":
            cmd = t
            i += 1
            if t in "Zz":
                if cur:
                    subs.append((np.array(cur), " ".join(exact) + " Z"))
                cur, exact, pos = [], [], start.copy()
            continue
        nums = lambda k: np.array([float(x) for x in toks[i:i + k]])
        if cmd in "Mm":
            p = nums(2) + (pos if cmd == "m" else 0)
            i += 2
            pos = start = p
            cur, exact = [to_px(p)], [f"M{fmt(to_px(p))}"]
            cmd = "l" if cmd == "m" else "L"
        elif cmd in "Ll":
            p = nums(2) + (pos if cmd == "l" else 0)
            i += 2
            cur.append(to_px(p))
            exact.append(f"L{fmt(to_px(p))}")
            pos = p
        else:
            v = nums(6).reshape(3, 2) + (pos if cmd == "c" else 0)
            i += 6
            p0 = pos
            for tt in np.linspace(0, 1, 17)[1:]:
                u = 1 - tt
                cur.append(to_px(u**3 * p0 + 3 * u * u * tt * v[0] + 3 * u * tt * tt * v[1] + tt**3 * v[2]))
            exact.append("C" + " ".join(fmt(to_px(q)) for q in v))
            pos = v[2]
    return subs


def fmt(p, k=1 / UPSCALE):
    return f"{p[0] * k - PAD:.1f} {p[1] * k - PAD:.1f}"


img = Image.open(LOGO).convert("RGBA")
LW, LH = img.size
PAD = 6  # transparent border, so the blur doesn't bend the outline where the logo touches the image edge
H = (LH + 2 * PAD) * UPSCALE
with tempfile.TemporaryDirectory() as tmp:
    padded = Image.new("L", (LW + 2 * PAD, LH + 2 * PAD), 0)
    padded.paste(img.getchannel("A"), (PAD, PAD))
    alpha = padded.resize(((LW + 2 * PAD) * UPSCALE, (LH + 2 * PAD) * UPSCALE), Image.BICUBIC).filter(ImageFilter.GaussianBlur(BLUR))
    m = np.array(alpha) >= 128
    Image.fromarray(np.where(m, 0, 255).astype(np.uint8)).convert("1").save(f"{tmp}/logo.pbm")
    subprocess.run(["potrace", f"{tmp}/logo.pbm", "-s", "-o", f"{tmp}/logo.svg", "-t", "40", "-a", "1.3", "-O", "1.5"], check=True)
    subs = parse_potrace(open(f"{tmp}/logo.svg").read())

subs = [(pts / UPSCALE - PAD, d) for pts, d in subs]
subs.sort(key=lambda s: -abs(area(s[0])))
badge, letters = subs[0], sorted(subs[1:], key=lambda s: s[0][:, 0].mean())
assert len(letters) == 4, f"expected the 4 letters S I N C in the logo, found {len(letters)}"


def mirror_corner(c):
    """The logo image cuts the badge off at the bottom, so its rounded bottom-right corner meets the
    bottom edge at an angle. The badge is point-symmetric (turned 180 degrees it is the same shape), and
    its top-left corner is complete: rebuild the bottom-right corner as that corner, turned around."""
    c = resample(c, 2400)  # evenly spaced, about 0.6 px apart
    n = len(c)
    top, bottom = c[:, 1].min(), c[:, 1].max()
    flat = c[:, 1] > bottom - 1.5
    c[flat, 1] = float(np.median(c[flat & (c[:, 0] < np.median(c[flat, 0])), 1]))  # level bottom line
    bottom = c[:, 1].max()
    h = bottom - top
    mid = np.abs(c[:, 1] - (top + h / 2)) < h * 0.2  # the straight middle of both sides
    xm = np.median(c[mid, 0])
    side = lambda sel: np.polyfit(c[sel, 1], c[sel, 0], 1)  # x = s * y + a
    (sl, al), (sr, ar) = side(mid & (c[:, 0] < xm)), side(mid & (c[:, 0] > xm))
    s_ = (sl + sr) / 2
    cy = (top + bottom) / 2
    cx = (al + ar) / 2 + s_ * cy  # the centre that turns the left side onto the right side
    # The top-left corner: everything near the top-left, up to well into the straight parts.
    tl = (c[:, 1] < top + 0.55 * h) & (c[:, 0] < sl * c[:, 1] + al + 0.3 * (ar - al))
    turned = np.column_stack([2 * cx - c[:, 0], 2 * cy - c[:, 1]])
    br = (turned[:, 1] < top + 0.55 * h) & (turned[:, 0] < sl * turned[:, 1] + al + 0.3 * (ar - al))
    # Both are one stretch of the outline. Walk it from the end of the old corner stretch.
    def stretch(mask):
        idx = np.where(mask)[0]
        start = next(i for i in idx if not mask[(i - 1) % n])
        k = 0
        while mask[(start + k) % n]:
            k += 1
        return [(start + j) % n for j in range(k)]
    old = stretch(br)  # the bottom-right corner as it is
    new = (2 * np.array([cx, cy]) - c[stretch(tl)])  # the top-left corner, turned (same direction)
    keep = [(old[-1] + 1 + j) % n for j in range(n - len(old))]
    # The two sides aren't perfectly symmetric in the image: leave out a few px at both joins, so the
    # outline runs straight across them, then even out what is left of the step.
    trim = 16
    out = np.vstack([c[keep[trim:-trim]], new[trim:-trim]])
    out = resample(out, 2400)
    for _ in range(3):
        out = (np.roll(out, 1, axis=0) + 2 * out + np.roll(out, -1, axis=0)) / 4
    return out


def as_path(c):
    c = resample(c, 1400)
    return "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in c) + "Z"


smoothed = mirror_corner(badge[0])
badge = (smoothed, as_path(smoothed))

# The badge's slant: its left side, between 25% and 75% of the height.
b = badge[0]
top, bot = b[:, 1].min(), b[:, 1].max()
def left_x(y):
    band = b[np.abs(b[:, 1] - y) < (bot - top) * 0.03]
    return band[:, 0].min()
y1, y2 = top + (bot - top) * 0.25, top + (bot - top) * 0.75
slant = (left_x(y1) - left_x(y2)) / (y2 - y1)  # x moves right by this much per pixel up

# ---------- the font ----------

font = TTFont(sys.argv[1])
upm = font["head"].unitsPerEm
gs = font.getGlyphSet()
cmap = font.getBestCmap()


def glyph(ch):
    pen = FlattenPen(gs)
    gs[cmap[ord(ch)]].draw(pen)
    # em units, y down, origin on the baseline at the pen position
    return [np.column_stack([c[:, 0], -c[:, 1]]) / upm for c in pen.contours]


src = {ch: glyph(ch) for ch in "SI&C"}
pairs = []  # (font outlines, logo letter)
for ch, (pts, exact) in zip("SI&C", letters):
    dst = clockwise(resample(pts))
    outs = sorted(src[ch], key=lambda c: -abs(area(c)))
    main = clockwise(resample(outs[0]))
    pairs.append({
        "from": [main] + [resample(c) for c in outs[1:]],  # extra outlines (holes of &) shrink away
        "to": align(main, dst),
        "exact": exact,
    })

# ---------- write ----------

opts = Options()
opts.flavor = "woff2"
opts.layout_features = ["kern", "liga", "calt"]
sub = Subsetter(opts)
sub.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x20AC])
f2 = TTFont(sys.argv[1])
sub.subset(f2)
os.makedirs(os.path.dirname(FONT_OUT), exist_ok=True)
f2.flavor = "woff2"
f2.save(FONT_OUT)


def nums(c, k):
    return "[" + ",".join(str(int(round(v * k))) for v in c.ravel()) + "]"


hh = font["hhea"]
out = [
    "// Generated by scripts/build-logo-morph.py. Do not edit by hand.",
    "// Font letters (Arimo Bold) and SINC logo letters, each as the same number of points in matching order.",
    "",
    f"/** Points per outline. */\nexport const POINTS = {N};",
    f"/** The logo's size in pixels (public/images/brand/sinc-logo-header.webp). */\nexport const LOGO_W = {LW};\nexport const LOGO_H = {LH};",
    f"/** The badge's slant: it leans right by this many pixels per pixel of height. */\nexport const SLANT = {slant:.4f};",
    f"/** The logo's letters: their cap height in logo pixels. */\nexport const LOGO_CAP = {max(p['to'][:, 1].max() for p in pairs) - min(p['to'][:, 1].min() for p in pairs):.2f};",
    f"/** Arimo Bold's cap height, in em. */\nexport const FONT_CAP = {font['OS/2'].sCapHeight / upm:.4f};",
    f"/** The badge, as an SVG path in logo pixels. */\nexport const BADGE = \"{badge[1]}\";",
    f"/** The badge's bounding box in logo pixels: x, y, width, height. */\nexport const BADGE_BOX = [{b[:, 0].min():.1f}, {b[:, 1].min():.1f}, {b[:, 0].max() - b[:, 0].min():.1f}, {b[:, 1].max() - b[:, 1].min():.1f}] as const;",
    "",
    "export type LetterShape = {",
    "  /** Outlines of the font letter, in 1/1000 em, y down from the baseline. The first one becomes the logo letter, the others shrink away. */",
    "  from: number[][];",
    "  /** The logo letter, in 1/10 logo pixel, point i matching point i of from[0]. */",
    "  to: number[];",
    "  /** The logo letter's exact outline, as an SVG path in logo pixels. */",
    "  exact: string;",
    "};",
    "",
    "/** S, I, & → N, and C, in that order. */",
    "export const LETTERS: LetterShape[] = [",
]
for p in pairs:
    out.append("  {")
    out.append("    from: [" + ", ".join(nums(c, 1000) for c in p["from"]) + "],")
    out.append("    to: " + nums(p["to"], 10) + ",")
    out.append(f"    exact: \"{p['exact']}\",")
    out.append("  },")
out.append("];")
os.makedirs(os.path.dirname(TS_OUT), exist_ok=True)
open(TS_OUT, "w").write("\n".join(out) + "\n")
print(f"slant {slant:.3f}, hhea {hh.ascent}/{hh.descent}, {os.path.getsize(TS_OUT)//1024} KB data, font {os.path.getsize(FONT_OUT)//1024} KB")
