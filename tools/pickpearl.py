"""Cuts the white pearl Kool Skool pick out of the guitar photograph, for the pick in Craig's room backstage.

assets/img/pick-pearl.webp   the pick itself: pearl celluloid, the red Kool Skool lettering

It lies in the fur of the guitar case in assets/campaign/masters/guitar.jpg (the 4K master), to the left of the red one
that tools/pickreal.py cuts, and all of it shows. The pearl and the red lettering are segmented, the outer radius is read
all the way round from the middle, and a smooth closed curve (a handful of harmonics) is fitted to it, so stray strands of
fur and the stitching above it do not notch the outline. The cut runs just inside the rim, and the pick is stood upright.

usage: python3 tools/pickpearl.py [path/to/guitar.jpg]
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else 'assets/campaign/masters/guitar.jpg'
BOX = (560, 3640, 1800, 4860)               # where the pearl pick lies in the 4096 x 5120 master
OUT_W = 520

im = Image.open(SRC).convert('RGB').crop(BOX)
a = np.asarray(im).astype(np.float32) / 255
H, W = a.shape[:2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
lum = (r + g + b) / 3
sat = (a.max(2) - a.min(2)) / np.maximum(a.max(2), 1e-3)

pearl = (lum > 0.42) & (sat < 0.42)                         # cream celluloid: light and not strongly coloured
red = (r > 0.3) & (r > 1.6 * g) & (r > 1.6 * b)             # the lettering
m = ndi.binary_opening(pearl, iterations=5)                 # drops the stitching and loose strands
lab, n = ndi.label(m)
m = lab == (1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))))
m = ndi.binary_fill_holes(ndi.binary_closing(m | (red & ndi.binary_dilation(m, iterations=30)), iterations=10))
m = ndi.binary_opening(m, iterations=6)
lab, n = ndi.label(m)
m = lab == (1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))))

cy, cx = ndi.center_of_mass(m)
N = 1440
th = np.linspace(0, 2 * np.pi, N, endpoint=False)
rr = np.arange(0, max(H, W), 0.5)
rad = np.zeros(N, np.float32)
for i, t in enumerate(th):
    xs = np.clip((cx + rr * np.cos(t)).astype(int), 0, W - 1)
    ys = np.clip((cy + rr * np.sin(t)).astype(int), 0, H - 1)
    inside = m[ys, xs]
    rad[i] = rr[np.nonzero(inside)[0].max()] if inside.any() else 0
rad = ndi.median_filter(rad, 25, mode='wrap')
K = 10
A = np.stack([np.ones(N)] + [f(k * th) for k in range(1, K + 1) for f in (np.cos, np.sin)], 1)
coef = np.linalg.lstsq(A, rad, rcond=None)[0]
fit = A @ coef - 7                                           # just inside the rim
print('outline fit: worst gap %.1f px, mean %.1f px' % (np.abs(A @ coef - rad).max(), np.abs(A @ coef - rad).mean()))

S = 3                                                        # draw the outline large, then shrink: a soft, even edge
poly = [((cx + fit[i] * np.cos(th[i])) * S, (cy + fit[i] * np.sin(th[i])) * S) for i in range(N)]
mask = Image.new('L', (W * S, H * S), 0)
ImageDraw.Draw(mask).polygon(poly, fill=255)
mask = mask.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))
out = im.convert('RGBA'); out.putalpha(mask)
# it lies at a lean in the case: stand it up, tip straight down, like the red one
low = (th > np.radians(30)) & (th < np.radians(120))        # the tip is the corner that points down the picture, not one of the shoulders
tip = np.degrees(th[int(np.argmax(np.where(low, ndi.uniform_filter1d(fit, 41, mode='wrap'), 0)))])
print('tip found at %.0f degrees' % tip)
out = out.rotate(tip - 90, resample=Image.BICUBIC, expand=True)
out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
out = out.resize((OUT_W, round(out.height * OUT_W / out.width)), Image.LANCZOS)
dst = sys.argv[2] if len(sys.argv) > 2 else 'assets/img/pick-pearl.webp'
out.save(dst, 'WEBP', quality=88, method=6)
print(dst, out.size)
