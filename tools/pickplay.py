"""Renders the play button beside the "My Girl" title: a red Kool Skool pick laid on its side, so the pick
itself is the play arrow, lettered "Play" in the band's brush hand.

assets/img/pick-play.webp   ruby celluloid, the kind that glows at the rim, with a cream print

The outline is a 351-style pick built from three wide arcs (the sides bow out a little, as the real ones do)
with the shoulders rounded more than the tip. The plastic is shaded from its distance field: light gathers
at the rim, the bevel catches a highlight on the upper left, flakes float inside it.

usage: python3 tools/pickplay.py ["Play"]
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, distance_transform_edt

TEXT = sys.argv[1] if len(sys.argv) > 1 else 'Play'
FONTS = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/fonts'
R = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render'
rng = np.random.default_rng(351)

S = 1200                                    # the pick's width across the shoulders, in px on the master
PAD = 230
W, H = int(S * 1.27) + PAD * 2, S + PAD * 2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = (xx - PAD) / S - 0.5                    # 0 is half a shoulder-width in from the back edge
v = (yy - PAD) / S - 0.5                    # -0.5 .. 0.5 across the shoulders

# ---- the outline: three arcs through the corners of a triangle that points right
A, B, C = np.array([-0.5, -0.5]), np.array([-0.5, 0.5]), np.array([0.80, 0.0])
cen = (A + B + C) / 3


def bowed(p, q, radius):
    """a disc whose edge runs through p and q and bows away from the middle of the pick"""
    mid = (p + q) / 2
    chord = np.linalg.norm(q - p)
    n = np.array([-(q - p)[1], (q - p)[0]]) / chord
    if np.dot(cen - mid, n) < 0:
        n = -n
    c = mid + n * np.sqrt(radius ** 2 - (chord / 2) ** 2)
    return (u - c[0]) ** 2 + (v - c[1]) ** 2 <= radius ** 2


shape = bowed(A, B, 1.18) & bowed(B, C, 2.3) & bowed(C, A, 2.3)


def opened(mask, r):
    """round every corner to radius r (in px)"""
    core = distance_transform_edt(mask) > r
    return distance_transform_edt(~core) <= r


big, small = opened(shape, 0.235 * S), opened(shape, 0.085 * S)
pick = big | (small & (u > 0.2))                         # soft shoulders, a tighter tip
pick = gaussian_filter(pick.astype(np.float32), 2.0) > 0.5

d = distance_transform_edt(pick).astype(np.float32)      # px in from the edge
alpha = np.clip(gaussian_filter(pick.astype(np.float32), 1.2), 0, 1)
dn = d / S

# ---- the plastic
flake = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 15); flake /= flake.std()
flake2 = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 44); flake2 /= flake2.std()
veins = np.exp(-(flake / 0.16) ** 2)                      # the seams between the flakes read dark
mott = 0.5 + 0.5 * np.tanh(flake2 * 1.4)
deep = np.array([0x4a, 0x03, 0x06], np.float32) / 255
body = np.array([0xa6, 0x0e, 0x0e], np.float32) / 255
hot = np.array([0xff, 0x42, 0x28], np.float32) / 255
# deepest in the middle, where there is the most plastic to look through
depth = np.clip(dn / 0.30, 0, 1) ** 0.8
t = np.clip(0.78 - 0.46 * depth + 0.26 * (mott - 0.5) - 0.07 * veins, 0, 1)
col = deep[None, None, :] * (1 - t[..., None]) + body[None, None, :] * t[..., None]
# light gathers at the rim of translucent plastic
rim = np.exp(-dn / 0.026)
col = col * (1 - 0.8 * rim[..., None]) + hot[None, None, :] * (0.8 * rim[..., None])
glow = np.exp(-dn / 0.10) * 0.26
col += glow[..., None] * hot[None, None, :]
# the bevel: a rounded edge lit from the upper left
gy, gx = np.gradient(gaussian_filter(d, 3.0))
gl = np.hypot(gx, gy) + 1e-6
nx, ny = -gx / gl, -gy / gl                              # outward
edge = np.exp(-dn / 0.022)
lit = np.clip(nx * -0.62 + ny * -0.78, -1, 1)
col += (np.clip(lit, 0, 1) ** 1.6 * edge * 0.75)[..., None] * np.array([1.0, 0.86, 0.78], np.float32)
col *= (1 - np.clip(-lit, 0, 1) * edge * 0.55)[..., None]
# a soft window reflection lying across the upper half, and a faint one low on the right
band = np.exp(-((v + 0.20 + 0.16 * u) / 0.11) ** 2) * np.clip(1.2 - np.abs(u + 0.02) / 0.52, 0, 1) * np.clip(dn / 0.05, 0, 1)
col += (band * 0.20)[..., None] * np.array([1.0, 0.9, 0.85], np.float32)
band2 = np.exp(-((v - 0.30 + 0.25 * u) / 0.05) ** 2) * np.clip(1 - np.abs(u - 0.1) / 0.4, 0, 1) * np.clip(dn / 0.05, 0, 1)
col += (band2 * 0.07)[..., None]
# tiny sparks in the flake
spark = gaussian_filter((rng.random((H, W)) > 0.99992).astype(np.float32), 2.4) * 60
col += (np.clip(spark, 0, 1) * 0.32 * np.clip(dn / 0.04, 0, 1))[..., None] * np.array([1.0, 0.8, 0.7], np.float32)

# ---- the print: the word in the band's brush, cream, climbing like the title beside it
font = ImageFont.truetype(f'{FONTS}/KaushanScript-Regular.ttf', int(S * 0.39))
txt = Image.new('L', (W, H), 0)
dr = ImageDraw.Draw(txt)
l, tp, r_, b = dr.textbbox((0, 0), TEXT, font=font)
cx, cy = PAD + S * 0.515, PAD + S * 0.5
dr.text((cx - (l + r_) / 2, cy - (tp + b) / 2 - S * 0.012), TEXT, font=font, fill=255)
txt = txt.rotate(5.0, resample=Image.BICUBIC, center=(cx, cy))
m = np.asarray(txt).astype(np.float32) / 255
m = np.clip((gaussian_filter(m, 4.2) - 0.30) / 0.14, 0, 1)        # a little weight, so it holds at button size
# the ink sits on the plastic: a thin dark line under it, a hint of the flake through it
under = np.roll(np.roll(gaussian_filter(m, 3.0), 5, axis=0), 4, axis=1)
col *= (1 - 0.55 * np.clip(under - m, 0, 1))[..., None]
ink_top = np.array([0xfb, 0xf3, 0xdf], np.float32) / 255; ink_bot = np.array([0xec, 0xd9, 0xae], np.float32) / 255
ink = ink_top[None, None, :] * (1 - np.clip(v + 0.5, 0, 1)[..., None]) + ink_bot[None, None, :] * np.clip(v + 0.5, 0, 1)[..., None]
ink *= (1 + 0.03 * flake)[..., None]
col = col * (1 - (m * 0.97)[..., None]) + ink * (m * 0.97)[..., None]

out = np.dstack([np.clip(col, 0, 1), alpha])
img = Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')
bbox = Image.fromarray((alpha * 255).astype(np.uint8)).point(lambda p: 255 if p > 6 else 0).getbbox()
img = img.crop((bbox[0] - 6, bbox[1] - 6, bbox[2] + 6, bbox[3] + 6))
OUT_W = 384
img.resize((OUT_W, round(img.height * OUT_W / img.width)), Image.LANCZOS).save('assets/img/pick-play.webp', 'WEBP', quality=92, method=6)
print('pick-play', img.size, 'ratio', round(img.width / img.height, 4), '->', OUT_W, round(img.height * OUT_W / img.width))

# a look at the size it is used, on the stage photo's tones
test = Image.new('RGBA', (900, 420), (38, 24, 16, 255))
test.alpha_composite(img.resize((480, round(img.height * 480 / img.width)), Image.LANCZOS), (30, 20))
test.alpha_composite(img.resize((110, round(img.height * 110 / img.width)), Image.LANCZOS), (560, 60))
test.alpha_composite(img.resize((84, round(img.height * 84 / img.width)), Image.LANCZOS), (720, 70))
test.convert('RGB').save(f'{R}/pickplay-test.png')
