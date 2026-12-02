"""Cuts the man's jacket out of the album cover so the record can slide out from inside it.

assets/img/cover-jacket.webp   the cover's own pixels for everything that sits in front of the record:
                               the jacket body, the hand, the folded-back lapel. Laid exactly over the cover.
assets/img/cover-shade.webp    the shadow the jacket's edge throws on the record as it comes out.

The opening is found from the art itself: the red lining (and the lettering on it) is segmented, and the
jacket is whatever lies to the left of the lining on each row, plus the lapel flap above it.

usage: python3 tools/jacket.py
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = 'assets/img/cover-600.webp'
im = Image.open(SRC).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(-1), a.min(-1)
sat = (mx - mn) / (mx + 1e-6)

# ---- the lining: saturated true red (the hand is orange-brown, a few degrees of hue away), plus the cream letters it carries
hsv = np.asarray(im.convert('HSV')).astype(np.float32) / 255
hue, sv, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
red = ((hue < 0.022) | (hue > 0.955)) & (sv > 0.55) & (val > 0.2)
cream = (mx > 0.55) & (sat < 0.49) & (r > g) & (g > b * 0.95)
# the hand that holds the lapel: skin tones inside the box it occupies in the art
yy0, xx0 = np.mgrid[0:H, 0:W]
# the lettering is cream: far less saturated than skin, and where it meets the red its edge is far brighter
hand = (hue > 0.022) & (hue < 0.13) & (val > 0.2) & (val < 0.8) & (sv > 0.5) & (xx0 > 112) & (xx0 < 262) & (yy0 > 158) & (yy0 < 302)
# nothing below and to the right of the knuckles is hand: that is the lining, and the K lettered on it
K1, K2 = (254.0, 240.0), (204.0, 293.0)
knuckle_side = (xx0 - K1[0]) * -(K2[1] - K1[1]) + (yy0 - K1[1]) * (K2[0] - K1[0])
hand &= knuckle_side > 0
hand = ndi.binary_fill_holes(ndi.binary_closing(hand, iterations=5))
lab, n = ndi.label(hand)
hand = lab == (1 + int(np.argmax(ndi.sum(hand, lab, range(1, n + 1)))))
hand = ndi.binary_dilation(hand, iterations=2) & (knuckle_side > -150)
red &= ~hand
cloth = ndi.binary_closing(red, iterations=3)
cloth = ndi.binary_fill_holes(cloth | (cream & ndi.binary_dilation(red, iterations=14) & ~hand))
lab, n = ndi.label(cloth)
cloth = lab == (1 + int(np.argmax(ndi.sum(cloth, lab, range(1, n + 1)))))
cloth = ndi.binary_fill_holes(ndi.binary_closing(cloth, iterations=4)) & ~hand
cloth = ndi.binary_opening(cloth, iterations=3)                       # drop any thread of red that strays into the jacket

# ---- the left edge of the lining on every row: the jacket's opening
ys = np.arange(H)
left = np.full(H, np.nan)
for y in ys:
    row = np.nonzero(cloth[y])[0]
    if len(row):
        left[y] = row.min()
top, bot = int(np.nanargmin(np.where(np.isnan(left), np.inf, ys))), int(np.nanargmax(np.where(np.isnan(left), -np.inf, ys)))
good = ~np.isnan(left)
left[:top] = left[top]
# below the hem the jacket's edge keeps its slope
slope = (left[bot] - left[bot - 40]) / 40.0
for y in range(bot + 1, H):
    left[y] = left[bot] + slope * (y - bot)
left = ndi.median_filter(left, 5)
left = ndi.gaussian_filter1d(left, 0.8)

xs = np.arange(W)[None, :]
yy = ys[:, None]
jacket = ((xs < left[:, None]) & (yy >= 60)) | hand
# the lapel flap, folded back over the top of the lining (traced from the art, in 600-px cover units)
FLAP_TOP = ((283, 10), (408, 69))          # its upper edge
FLAP_SIDE = ((408, 69), (392, 98))         # its short right-hand edge
k_top = (FLAP_TOP[1][0] - FLAP_TOP[0][0]) / (FLAP_TOP[1][1] - FLAP_TOP[0][1])
k_side = (FLAP_SIDE[1][0] - FLAP_SIDE[0][0]) / (FLAP_SIDE[1][1] - FLAP_SIDE[0][1])
jacket |= (yy < 10) & (xs < 283)
jacket |= (yy >= 10) & (yy < 69) & (xs < 283 + (yy - 10) * k_top)
jacket |= (yy >= 69) & (yy < 99) & (xs < 408 + (yy - 69) * k_side) & ~cloth
jacket = ndi.binary_opening(jacket, iterations=1)

alpha = ndi.gaussian_filter(jacket.astype(np.float32), 0.75)
alpha = np.clip((alpha - 0.3) / 0.4, 0, 1)
out = np.dstack([a, alpha])
Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save('assets/img/cover-jacket.webp', 'WEBP', quality=92, method=6)

# ---- the shadow the edge throws to the right and a little down, onto whatever slides out from under it
sh = ndi.gaussian_filter(jacket.astype(np.float32), 5.0)
sh = np.roll(np.roll(sh, 6, axis=1), 2, axis=0)
sh2 = ndi.gaussian_filter(jacket.astype(np.float32), 16.0)
sh2 = np.roll(sh2, 14, axis=1)
shade = np.clip(0.62 * sh + 0.34 * sh2, 0, 0.8) * (1 - alpha * 0.0)
shade_img = np.zeros((H, W, 4), np.float32)
shade_img[..., 3] = shade
Image.fromarray((shade_img * 255 + 0.5).astype(np.uint8), 'RGBA').save('assets/img/cover-shade.webp', 'WEBP', quality=80, method=6)

# ---- a look: the cover, a record part way out, the shade, the jacket on top
R = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render'
disc = Image.open('assets/img/vinyl-disc.webp').convert('RGBA'); spin = Image.open('assets/img/vinyl-spin.webp').convert('RGBA')
disc.alpha_composite(spin)
D = int(W * 0.96)
disc = disc.resize((D, D), Image.LANCZOS)
frames = []
for off in (-0.62, -0.42, -0.2, 0.12):
    base = Image.open(SRC).convert('RGBA')
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ox = int((W - D) / 2 + off * W)
    layer.alpha_composite(disc, (max(ox, 0), int((H - D) / 2)), (max(-ox, 0), 0))
    sh_im = Image.open('assets/img/cover-shade.webp').convert('RGBA')
    # the shade only lands on the record
    la = np.asarray(layer).astype(np.float32) / 255; sa = np.asarray(sh_im).astype(np.float32) / 255
    la[..., :3] *= (1 - sa[..., 3:4])
    layer = Image.fromarray((la * 255 + 0.5).astype(np.uint8), 'RGBA')
    base.alpha_composite(layer)
    base.alpha_composite(Image.open('assets/img/cover-jacket.webp').convert('RGBA'))
    frames.append(base)
sheet = Image.new('RGB', (W * 4 + 30, H), (40, 12, 10))
for i, f in enumerate(frames):
    sheet.paste(f.convert('RGB'), (i * (W + 10), 0))
sheet.save(R + '/jacket-test.png')
Image.fromarray((np.dstack([np.full((H, W, 3), 0.5), alpha]) * 255).astype(np.uint8), 'RGBA').save(R + '/jacket-alpha.png')
print('ok', top, bot)
