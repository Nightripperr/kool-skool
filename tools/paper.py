"""Renders the mouth of the paper inner sleeve: the sliver of it that shows past the cover's edge.

assets/img/sleeve-edge.webp   the front sheet, with its thumb cut, and the soft shadow it lays on the record

Aged, uncoated paper: a warm off-white with long fibres, a faint mottle, foxing toward the trim and a
lighter worn line where the sheet has been handled.

usage: python3 tools/paper.py
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

rng = np.random.default_rng(33)
SS = 2
H = 1400 * SS
PAPER = 104 * SS            # how much sheet shows
SHADOW = 76 * SS            # room for the shadow it casts
W = PAPER + SHADOW
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
yn = yy / (H - 1)

# ---- the sheet's right-hand edge: nearly straight, with a shallow thumb cut half way down
edge = PAPER - 1.2 * SS + 0.9 * SS * np.sin(yn * 9.0 + 0.7) * 0.4 + gaussian_filter(rng.normal(0, 1, (H, 1)).astype(np.float32), (40 * SS, 0)) * 2.4 * SS
CUT_R = 0.118 * H           # radius of the thumb cut
CUT_DEPTH = 34 * SS
cy = 0.5 * H
dyc = yy - cy
chord = np.sqrt(np.clip(CUT_R ** 2 - dyc ** 2, 0, None))
# a circle whose centre sits to the right of the edge, biting CUT_DEPTH into the sheet
cut = np.clip(chord - (CUT_R - CUT_DEPTH), 0, None)
edge_front = edge - cut
inside_front = np.clip((edge_front - xx) / (0.9 * SS) + 0.5, 0, 1)
inside_back = np.clip((edge + 2.5 * SS - xx) / (0.9 * SS) + 0.5, 0, 1)
ends = np.clip(yy / (1.4 * SS), 0, 1) * np.clip((H - 1 - yy) / (1.4 * SS), 0, 1)


def sheet(seed, tone):
    r = np.random.default_rng(seed)
    grain = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), 0.7 * SS); grain /= grain.std()
    mott = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), 26 * SS); mott /= mott.std()
    cloud = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), 90 * SS); cloud /= cloud.std()
    # fibres: short strokes at random angles, a touch lighter or darker than the sheet
    fib = np.zeros((H, W), np.float32)
    n = 2600
    fx = r.uniform(0, W, n); fy = r.uniform(0, H, n); fa = r.normal(np.pi / 2, 0.9, n); fl = r.uniform(5, 22, n) * SS; fv = r.normal(0, 1, n)
    for x0, y0, a, ln, v in zip(fx, fy, fa, fl, fv):
        t = np.linspace(-0.5, 0.5, int(ln))
        px = np.clip((x0 + t * ln * np.cos(a)).astype(int), 0, W - 1); py = np.clip((y0 + t * ln * np.sin(a)).astype(int), 0, H - 1)
        fib[py, px] += v
    fib = gaussian_filter(fib, 0.6 * SS); fib /= fib.std() + 1e-6
    base = np.array([0xef, 0xe4, 0xcc], np.float32) / 255 * tone
    lum = 1 + 0.018 * grain + 0.022 * mott + 0.02 * cloud + 0.016 * fib
    col = base[None, None, :] * lum[..., None]
    # foxing: the trim yellows and darkens, more at the corners
    d_edge = np.clip((edge - xx) / (60 * SS), 0, 1)
    d_ends = np.minimum(yn, 1 - yn) / 0.05
    age = (1 - d_edge) ** 2.2 * 0.5 + np.clip(1 - d_ends, 0, 1) ** 2 * 0.45
    col *= (1 - age[..., None] * np.array([0.07, 0.13, 0.27], np.float32)[None, None, :])
    return col


front = sheet(5, 1.0)
back = sheet(9, 0.86)
# the front sheet's edge catches a little light; just inside it the paper is worn pale from being handled
rim = np.exp(-((edge_front - xx - 0.8 * SS) / (0.9 * SS)) ** 2)
worn = np.exp(-((edge_front - xx - 7 * SS) / (5 * SS)) ** 2)
front = front * (1 + 0.05 * worn[..., None]) + rim[..., None] * 0.07
# the cover it comes out of shades the sheet nearest it
front *= (0.62 + 0.38 * np.clip(xx / (44 * SS), 0, 1) ** 0.7)[..., None]
back *= (0.5 + 0.5 * np.clip(xx / (60 * SS), 0, 1) ** 0.7)[..., None]

# the shadow the front sheet lays on the record beyond its edge
sh = gaussian_filter(inside_front * ends, (7 * SS, 7 * SS))
sh = np.roll(sh, int(5 * SS), axis=1)
sh2 = np.roll(gaussian_filter(inside_front * ends, (20 * SS, 20 * SS)), int(14 * SS), axis=1)
shadow = np.clip(0.62 * sh + 0.34 * sh2, 0, 1) * (1 - inside_front)

a_front = inside_front * ends
rgb = front * a_front[..., None]                               # premultiplied paper over a black shadow
alpha = a_front + (1 - a_front) * shadow * 0.9
out = np.dstack([np.where(alpha[..., None] > 1e-4, rgb / np.maximum(alpha[..., None], 1e-4), 0), alpha])
img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
img.save('assets/img/sleeve-edge.webp', 'WEBP', quality=90, method=6)

# the back sheet, a shade darker: only used for the test picture below, where it shows through the thumb cut
a_back = inside_back * ends
outb = np.dstack([np.clip(back, 0, 1), a_back])
imgb = Image.fromarray((outb * 255 + 0.5).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)

R = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render'
bg = Image.new('RGBA', img.size, (24, 22, 22, 255)); bg.alpha_composite(imgb); bg.alpha_composite(img)
bg.crop((0, 380, 180, 1020)).resize((540, 1920), Image.LANCZOS).save(R + '/paper-test.png')
print('ok', img.size)
