"""Paints the "My Girl" title as sign-painter's lettering, in the hand of the Kool Skool wordmark.

assets/img/mygirl-1600.webp / mygirl-900.webp   cream brush script with a dry-brush drag, a red drop shade
                                                and the tapered underscore the wordmark carries.

The letters start as Kaushan Script (OFL). The dry-brush texture is made, not faked with a filter: the
direction of every stroke is read from the glyphs (structure tensor of the distance field), noise is
dragged along those directions (line integral convolution) so the gaps run with the brush, and the paint
thins toward the edges of each stroke the way a loaded brush does.

usage: python3 tools/lettering.py ["My Girl"]
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates

TEXT = sys.argv[1] if len(sys.argv) > 1 else 'My Girl'
FONTS = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/fonts'
R = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render'
rng = np.random.default_rng(1990)
FS = 620                                   # font size in px on the master
PAD = 150
TILT = 5.0                                 # degrees the baseline climbs

font = ImageFont.truetype(f'{FONTS}/KaushanScript-Regular.ttf', FS)
probe = ImageDraw.Draw(Image.new('L', (10, 10)))
l, t, r, b = probe.textbbox((0, 0), TEXT, font=font)
W0, H0 = r - l + PAD * 2, b - t + PAD * 2 + int(FS * 0.30)
flat = Image.new('L', (W0, H0), 0)
d = ImageDraw.Draw(flat)
ox, oy = PAD - l, PAD - t
d.text((ox, oy), TEXT, font=font, fill=255)
base_y = oy + font.getmetrics()[0]                     # the baseline

# ---- the underscore: one stroke of the same brush, loaded on the right, lifting off to the left
gl = probe.textbbox((0, 0), TEXT.split(' ')[0] + ' ', font=font)[2] if ' ' in TEXT else 0
x_r = ox + r - l + FS * 0.02                           # under the tail of the last letter
x_l = ox + gl * 0.20                                   # runs back under most of the title
ts = np.linspace(0, 1, 260)
p0 = np.array([x_r, base_y + FS * 0.115]); p1 = np.array([x_r - (x_r - x_l) * 0.45, base_y + FS * 0.20]); p2 = np.array([x_l, base_y + FS * 0.105])
cx = (1 - ts) ** 2 * p0[0] + 2 * (1 - ts) * ts * p1[0] + ts ** 2 * p2[0]
cy = (1 - ts) ** 2 * p0[1] + 2 * (1 - ts) * ts * p1[1] + ts ** 2 * p2[1]
width = FS * 0.052 * (np.sin(np.pi * np.clip(ts * 0.9 + 0.08, 0, 1)) ** 0.55) * (1 - 0.82 * ts ** 1.6)
tx = np.gradient(cx); ty = np.gradient(cy); nrm = np.hypot(tx, ty); nxv, nyv = -ty / nrm, tx / nrm
poly = [(cx[i] + nxv[i] * width[i], cy[i] + nyv[i] * width[i]) for i in range(len(ts))] + [(cx[i] - nxv[i] * width[i], cy[i] - nyv[i] * width[i]) for i in range(len(ts) - 1, -1, -1)]
d.polygon(poly, fill=255)

flat = flat.rotate(TILT, resample=Image.BICUBIC, expand=True)
m = np.asarray(flat).astype(np.float32) / 255
H, W = m.shape
inside = m > 0.5
dt = distance_transform_edt(inside).astype(np.float32)

# ---- which way each stroke runs: the distance field climbs across a stroke, so the brush ran at right angles to its gradient
gs = gaussian_filter(dt, 2.0)
gy, gx = np.gradient(gs)
jxx, jyy, jxy = gaussian_filter(gx * gx, 9), gaussian_filter(gy * gy, 9), gaussian_filter(gx * gy, 9)
across = 0.5 * np.arctan2(2 * jxy, jxx - jyy)
along = across + np.pi / 2
ux, uy = np.cos(along), np.sin(along)

# ---- drag noise along the strokes
noise = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), (0.9, 0.9))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
acc = noise.copy(); wsum = 1.0
STEPS, STEP = 30, 2.2
for sgn in (1, -1):
    px, py = xx.copy(), yy.copy()
    for k in range(1, STEPS + 1):
        vx = map_coordinates(ux, [py, px], order=1, mode='nearest'); vy = map_coordinates(uy, [py, px], order=1, mode='nearest')
        # the orientation is only known up to a half turn: keep marching the way we were going
        flip = np.where(vx * (sgn * np.cos(along)) + vy * (sgn * np.sin(along)) < 0, -1.0, 1.0)
        px += sgn * flip * vx * STEP; py += sgn * flip * vy * STEP
        wgt = 1 - k / (STEPS + 1)
        acc += wgt * map_coordinates(noise, [py, px], order=1, mode='nearest'); wsum += wgt
drag = acc / wsum
drag = (drag - drag[inside].mean()) / (drag[inside].std() + 1e-6)
# a coarser drag as well: the split of the bristles
noise2 = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 2.4)
acc2 = noise2.copy(); wsum = 1.0
for sgn in (1, -1):
    px, py = xx.copy(), yy.copy()
    for k in range(1, 22):
        vx = map_coordinates(ux, [py, px], order=1, mode='nearest'); vy = map_coordinates(uy, [py, px], order=1, mode='nearest')
        flip = np.where(vx * (sgn * np.cos(along)) + vy * (sgn * np.sin(along)) < 0, -1.0, 1.0)
        px += sgn * flip * vx * 4.0; py += sgn * flip * vy * 4.0
        wgt = 1 - k / 22
        acc2 += wgt * map_coordinates(noise2, [py, px], order=1, mode='nearest'); wsum += wgt
split = acc2 / wsum
split = (split - split[inside].mean()) / (split[inside].std() + 1e-6)

# ---- how much paint: full in the belly of a stroke, starved toward its edges, starved a little more by chance
half = gaussian_filter(np.where(inside, dt, 0), 14) / (gaussian_filter(inside.astype(np.float32), 14) + 1e-6) * 2.0   # local half-width, roughly
belly = np.clip(dt / (0.55 * half + 1.0), 0, 1)
load = 0.92 * belly + 0.52                               # paint available
load += 0.10 * gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 60) / 0.01 * 0.01
thresh = 0.80 * np.clip(drag, -3, 3) + 0.62 * np.clip(split, -3, 3)
cover = 1 / (1 + np.exp(-(load * 3.4 - 1.42 + thresh) * 2.4))
# ragged edges: the outline itself wanders with the bristles
near = gaussian_filter(m, 3.0) > 0.04                     # only the outline wanders; nothing is painted out in the open
edge = gaussian_filter(m, 1.2) + 0.11 * np.clip(drag, -3, 3) * np.exp(-dt / 5.0) * near
shape = np.clip((edge - 0.42) / 0.16, 0, 1)
alpha = shape * (0.10 + 0.90 * cover)
alpha = np.clip(alpha * 1.04, 0, 1)

# ---- paint colour: warm ivory, a little deeper low down, streaked with the drag; a soft roundness from the top-left
yn = np.clip((yy - yy[inside].min()) / (yy[inside].max() - yy[inside].min()), 0, 1)
top_c = np.array([0xfb, 0xf4, 0xe2], np.float32) / 255; bot_c = np.array([0xea, 0xd6, 0xa8], np.float32) / 255
col = top_c[None, None, :] * (1 - yn[..., None] ** 1.2) + bot_c[None, None, :] * (yn[..., None] ** 1.2)
col *= (1 + 0.035 * drag + 0.03 * split)[..., None]
gy1, gx1 = np.gradient(gaussian_filter(dt, 1.5))
relief = np.clip((gx1 * 0.55 + gy1 * 0.75), -1, 1) * np.exp(-dt / 7.0)
col *= (1 + 0.16 * relief)[..., None]
col = np.clip(col, 0, 1)

# ---- the drop shade: the same letters, solid, set down and to the right in the house red, and a soft shadow under all of it
SX, SY = int(FS * 0.020), int(FS * 0.026)
solid = np.clip((gaussian_filter(m, 1.0) - 0.4) / 0.2, 0, 1)
shade = np.roll(np.roll(solid, SY, axis=0), SX, axis=1)
red = np.array([0xc9, 0x24, 0x1b], np.float32) / 255
red_deep = np.array([0x7d, 0x12, 0x0d], np.float32) / 255
shade_col = red[None, None, :] * (1 - 0.35 * yn[..., None]) + red_deep[None, None, :] * (0.35 * yn[..., None])
soft = np.roll(np.roll(gaussian_filter(solid, 16), int(FS * 0.03), axis=0), int(FS * 0.016), axis=1) * 0.55
soft2 = gaussian_filter(solid, 44) * 0.35

# composite, back to front, keeping alpha
out_a = np.clip(soft2 + soft * (1 - soft2), 0, 1)
out_rgb = np.zeros((H, W, 3), np.float32)
out_rgb = out_rgb * (1 - shade[..., None]) + shade_col * shade[..., None]
out_a = shade + out_a * (1 - shade)
out_rgb = out_rgb * (1 - alpha[..., None]) + col * alpha[..., None]
out_a = alpha + out_a * (1 - alpha)

img = Image.fromarray((np.dstack([np.clip(out_rgb, 0, 1), np.clip(out_a, 0, 1)]) * 255 + 0.5).astype(np.uint8), 'RGBA')
bbox = Image.fromarray((np.clip(out_a, 0, 1) * 255).astype(np.uint8)).point(lambda v: 255 if v > 10 else 0).getbbox()
img = img.crop((max(0, bbox[0] - 8), max(0, bbox[1] - 8), min(W, bbox[2] + 8), min(H, bbox[3] + 8)))
slug = ''.join(ch for ch in TEXT.lower() if ch.isalnum())
for w in (1600, 900):
    h = round(img.height * w / img.width)
    img.resize((w, h), Image.LANCZOS).save(f'assets/img/{slug}-{w}.webp', 'WEBP', quality=90, method=6)
print(slug, img.size, 'ratio', round(img.width / img.height, 4))

# a look on the stage photo's tones
test = Image.new('RGBA', (img.width + 200, img.height + 200), (26, 16, 12, 255))
test.alpha_composite(img, (100, 100))
test.convert('RGB').resize((test.width // 2, test.height // 2), Image.LANCZOS).save(f'{R}/{slug}-test.png')
