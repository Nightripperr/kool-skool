"""Renders a drop of red velvet house curtain to a WebP, in the site red.

Pleats are a heightfield (wide, soft, irregular, gathered a little at the track). Shading is a velvet
model: Lambert from a front key, an asperity sheen where the pile turns away from the eye, occlusion
in the folds. Colour comes from a saturated ramp (deep fold -> brand red -> hot red -> pile glow) so
the lit cloth IS the brand red and nothing goes muddy.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

W = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
H = int(sys.argv[2]) if len(sys.argv) > 2 else 1800
OUT = sys.argv[3] if len(sys.argv) > 3 else 'velvet.webp'
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 5
KEY = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0        # overall brightness of the key light
rng = np.random.default_rng(SEED)

xs = np.arange(W, dtype=np.float32)
yn = (np.arange(H, dtype=np.float32) / H)[:, None]

# ---- pleats: smooth random spacing, a slow S down each drop, tighter at the track
knots = rng.uniform(0.55, 1.6, 8)
period = 400 * np.interp(xs, np.linspace(0, W, len(knots)), knots)
theta0 = 2 * np.pi * np.cumsum(1 / period)
theta = theta0[None, :] / (0.94 + 0.08 * yn) + 0.18 * np.sin(yn * 2.2 + 0.6) + 0.05 * np.sin(yn * 7.0 + 2.0) * yn
arch = np.abs(np.sin(theta / 2))
amp = 105 * (0.72 + 0.28 * np.interp(xs, np.linspace(0, W, 6), rng.uniform(0, 1, 6)))[None, :]
h = arch ** 0.62 * amp
h = gaussian_filter(h.astype(np.float32), 5.0)

dhdx = np.gradient(h, axis=1)
dhdy = np.gradient(h, axis=0)
nz = 1.0 / np.sqrt(dhdx ** 2 + dhdy ** 2 + 1.0)
nx, ny = -dhdx * nz, -dhdy * nz

# ---- light: a front key a little high and house-right, plus the pile's rim glow
L = np.array([0.5, 0.36, 0.79], np.float32); L /= np.linalg.norm(L)
diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
sheen = (1 - nz) ** 1.6
hn = (h - h.min()) / (h.max() - h.min())
ao = 0.22 + 0.78 * hn ** 1.1
shift = np.roll(h, 40, axis=1)                          # the pleat on the lit side shadows the fold
shadow = gaussian_filter(1 - 0.45 * np.clip((shift - h) / 30, 0, 1), 4.0)
light = (KEY * (0.08 + 0.92 * diff ** 2.0) * ao + 0.78 * sheen * (0.35 + 0.65 * diff) * (0.6 + 0.4 * ao)) * shadow
light = np.clip(light, 0, 1.3)

# ---- colour ramp (sRGB): fold -> brand red -> hot -> pile glow
stops = np.array([0.0, 0.3, 0.62, 0.9, 1.08, 1.3], np.float32)
cols = np.array([[0x26, 0x03, 0x02], [0x6e, 0x0d, 0x09], [0xb3, 0x1e, 0x16], [0xd4, 0x29, 0x1e], [0xee, 0x4c, 0x3e], [0xff, 0x9a, 0x88]], np.float32) / 255
col = np.stack([np.interp(light, stops, cols[:, c]) for c in range(3)], axis=-1)

# ---- pile: fine nap, a slow crush, a broad wash
nap = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 16, W)).astype(np.float32)).resize((W, H), Image.BILINEAR))
grain = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32)).resize((W, H), Image.BILINEAR))
crush = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 170, W // 170)).astype(np.float32)).resize((W, H), Image.BICUBIC))
broad = np.asarray(Image.fromarray(rng.normal(0, 1, (3, 5)).astype(np.float32)).resize((W, H), Image.BICUBIC))
col *= (1 + 0.04 * nap + 0.02 * grain + 0.045 * crush + 0.04 * broad)[..., None]

# ---- the drop: a shadow under the track, weight at the hem, the wash a little above centre
vert = 0.74 + 0.26 * np.clip(yn / 0.09, 0, 1) ** 0.8
vert = vert * (1 - 0.26 * np.clip((yn - 0.86) / 0.14, 0, 1) ** 1.3)
vert = vert * (0.93 + 0.1 * np.exp(-((yn - 0.42) / 0.3) ** 2))
col *= vert[..., None]

img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8))
img.save(OUT, 'WEBP', quality=84, method=6)
print(OUT, img.size)
