"""Cuts the red Kool Skool pick out of the guitar photograph, for the play button beside "My Girl".

assets/img/pick-kool.webp   the pick itself: ruby tortoiseshell, lit rim, the cream Kool Skool lettering

The pick lies in the fur of the guitar case in assets/campaign/masters/guitar.jpg (the 4K master), with its tip
tucked under the fur. So the outline is not taken pixel by pixel:

- the red is segmented and its outer radius is read all the way round from the middle of the pick;
- the directions that run into the fur are left out, and a smooth curve (a pick's outline is a rounded triangle: a
  handful of harmonics describe it) is fitted to the rest, which also carries the two sides on down to the tip;
- the cut runs just inside the lit rim; the hidden tip is painted in from the pick's own edge: the colours the rim
  shows on either side, laid along the new outline, over the pick's own tortoiseshell mirrored down from above.

usage: python3 tools/pickreal.py [path/to/guitar.jpg]
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else 'assets/campaign/masters/guitar.jpg'
BOX = (1664, 3766, 2596, 4754)              # where the red pick lies in the 4096 x 5120 master
FUR_Y = 838                                 # below this row (in the crop) the fur is in front of the pick
OUT_W = 520
R = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render'

im = Image.open(SRC).convert('RGB').crop(BOX)
a = np.asarray(im).astype(np.float32) / 255
H, W = a.shape[:2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---- the red of the pick (the lettering and the dark veins inside it are closed up afterwards)
red = (r > 0.22) & (r > 1.55 * g) & (r > 1.55 * b)
red = ndi.binary_opening(red, iterations=2)
lab, n = ndi.label(red)
red = lab == (1 + int(np.argmax(ndi.sum(red, lab, range(1, n + 1)))))
red = ndi.binary_fill_holes(ndi.binary_closing(red, iterations=6))

# ---- its outline as a radius for every direction from the middle
cy, cx = ndi.center_of_mass(red & (yy < FUR_Y))
N = 1440
th = np.linspace(0, 2 * np.pi, N, endpoint=False)
rad = np.zeros(N, np.float32)
ok = np.zeros(N, bool)
rr = np.arange(0, max(H, W), 0.5)
for i, t in enumerate(th):
    xs = np.clip((cx + rr * np.cos(t)).astype(int), 0, W - 1)
    ys = np.clip((cy + rr * np.sin(t)).astype(int), 0, H - 1)
    inside = red[ys, xs]
    if inside.any():
        j = np.nonzero(inside)[0].max()
        rad[i] = rr[j]
        ok[i] = ys[j] < FUR_Y - 6           # the edge was really seen here, not hidden by the fur
rad = np.where(ok, ndi.median_filter(rad, 15, mode='wrap'), rad)

# a smooth closed curve through the directions that were seen: harmonics by least squares, the high ones held down
K = 9
cols = [np.ones(N)] + [f(k * th) for k in range(1, K + 1) for f in (np.cos, np.sin)]
A = np.stack(cols, 1)
pen = np.diag([0.0] + [0.02 * k ** 3 for k in range(1, K + 1) for _ in (0, 1)])
coef = np.linalg.solve(A[ok].T @ A[ok] + pen * ok.sum() / 400, A[ok].T @ rad[ok])
rad_s = (A @ coef).astype(np.float32) - 3.5        # just inside the lit rim, clear of the fur
ang = np.mod(np.arctan2(yy - cy, xx - cx), 2 * np.pi)
dist = np.hypot(xx - cx, yy - cy)
edge_r = np.interp(ang, np.append(th, 2 * np.pi), np.append(rad_s, rad_s[0]))
depth = edge_r - dist                                # how far inside the outline, in px
alpha = ndi.gaussian_filter(np.clip(depth + 0.5, 0, 1), 0.6)
inside = depth > 0

# ---- the tip the fur hides. Seen = the pick's own pixels; the rest of the outline is painted.
seen = inside & red & (yy < FUR_Y - 4)
seen = ndi.binary_erosion(seen, iterations=2) | (seen & (depth > 12))
need = inside & ~seen
# the colours of the rim as you go in from the edge, read from the seen sides just above the fur
gap = ~ok
lo, hi = th[gap].min(), th[gap].max()               # the hidden arc (it does not wrap: it points down)
prof = []
for sector in ((ang > lo - 0.45) & (ang < lo - 0.04), (ang > hi + 0.04) & (ang < hi + 0.45)):
    p = np.zeros((70, 3), np.float32)
    for d in range(70):
        m = sector & seen & (depth >= d) & (depth < d + 1)
        p[d] = a[m].mean(0) if m.sum() > 5 else (p[d - 1] if d else a[seen].mean(0))
    prof.append(ndi.gaussian_filter1d(p, 1.2, axis=0))
w_side = np.clip((ang - lo) / max(hi - lo, 1e-3), 0, 1)[..., None]          # 0 at one side of the arc, 1 at the other
d_i = np.clip(depth, 0, 69).astype(int)
rim_paint = prof[0][d_i] * (1 - w_side) + prof[1][d_i] * w_side
mirror = a[np.clip((2 * (FUR_Y - 6) - yy).astype(int), 0, H - 1), xx.astype(int)]   # the tortoiseshell from just above
deep = np.clip((depth - 18) / 22, 0, 1)[..., None]
paint = rim_paint * (1 - deep) + (0.55 * mirror + 0.45 * rim_paint) * deep
soft = ndi.gaussian_filter(need.astype(np.float32), 2.2)[..., None]
soft = np.where(need[..., None], np.maximum(soft, 0.85), soft)
a = a * (1 - soft) + paint * soft

# ---- stand it upright (it lies a few degrees round in the case), trim, and size it
out = Image.fromarray((np.clip(np.dstack([a, alpha]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
tip_t = th[np.argmax(np.where(np.abs(th - np.pi / 2) < 0.8, rad_s, 0))]      # the tip: the far point of the lower arc
lean = np.degrees(tip_t) - 90.0                     # > 0: the tip swings toward the left, so the pick leans clockwise
out = out.rotate(lean, resample=Image.BICUBIC, center=(cx, cy))
out = out.crop(out.getchannel('A').point(lambda p: 255 if p > 8 else 0).getbbox())
pad = 6
canvas = Image.new('RGBA', (out.width + pad * 2, out.height + pad * 2), (0, 0, 0, 0))
canvas.alpha_composite(out, (pad, pad))
h = round(canvas.height * OUT_W / canvas.width)
final = canvas.resize((OUT_W, h), Image.LANCZOS)
final.save('assets/img/pick-kool.webp', 'WEBP', quality=93, method=6)
print('pick-kool', canvas.size, '->', final.size, 'lean', round(float(lean), 2), 'hidden arc', round(float(np.degrees(hi - lo)), 1), 'deg, painted px', int(need.sum()))

# a look at the sizes it is used, on the stage photograph's tones
test = Image.new('RGBA', (1100, 640), (34, 22, 15, 255))
test.alpha_composite(final, (30, 20))
for i, w in enumerate((236, 118, 84)):
    test.alpha_composite(final.resize((w, round(h * w / OUT_W)), Image.LANCZOS), (600 if i == 0 else 600 + i * 150, 40 if i == 0 else 340))
test.convert('RGB').save(f'{R}/pickreal-test.png')
