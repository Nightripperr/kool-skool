"""Renders a drop of red velvet house curtain to a WebP (assets/img/velvet.webp).

The curtain is modelled, not painted. Each horizontal slice of the cloth is a meander curve (the
direction of the cloth swings sinusoidally along its length, the way real drapery with fullness
hangs), so folds are round on the crest, tight in the valley and sometimes tuck behind their
neighbour. Every image row is resolved with a depth buffer, which gives true occlusion edges between
folds. Shading is a pile-fabric model: a dim diffuse body, a strong grazing-angle sheen (velvet is
dark where you look into the pile and glows where the surface turns away), horizon occlusion in the
valleys and soft cast shadows. The nap is textured in cloth coordinates so it bunches on the flanks.

usage: python3 tools/velvet.py [W H OUT SEED DENSITY]
The site uses two drops: velvet-l.webp (1600 1700 seed 7 density 1) and velvet-r.webp (seed 23).
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom

W = int(sys.argv[1]) if len(sys.argv) > 1 else 2200
H = int(sys.argv[2]) if len(sys.argv) > 2 else 1700
OUT = sys.argv[3] if len(sys.argv) > 3 else 'assets/img/velvet.webp'
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 7
rng = np.random.default_rng(SEED)
K = float(sys.argv[5]) if len(sys.argv) > 5 else W / 2200.0   # pixel density against the 2200-wide master


def smooth_noise(n, knots, lo, hi):
    """A smooth random curve of length n through `knots` random values in [lo, hi]."""
    v = rng.uniform(lo, hi, knots + 3)
    x = np.linspace(0, knots + 2, n)
    i = np.floor(x).astype(int).clip(0, knots + 1); t = x - i
    t = t * t * (3 - 2 * t)
    return v[i] * (1 - t) + v[i + 1] * t


# ---------------------------------------------------------------- the cloth, as a meander curve
FOLDS = 10.5 * W / (2200.0 * K)                  # folds across the drop: 10.5 across a 2200-wide master
N = int(W * 5)                                   # samples along the cloth per row
u = np.linspace(0, 1, N)
# fold wavelength wanders, so no two folds are the same width
lam = smooth_noise(N, 14, 0.62, 1.5)
phase0 = np.cumsum(1 / lam); phase0 = phase0 / phase0[-1] * FOLDS * 2 * np.pi
# how hard the cloth swings: 1.2 rad is a soft fold, 1.6 tucks behind its neighbour
swing0 = smooth_noise(N, 11, 1.12, 1.58)
# a second, smaller ripple riding on the big folds
rip_phase = np.cumsum(1 / smooth_noise(N, 30, 0.7, 1.4)); rip_phase = rip_phase / rip_phase[-1] * FOLDS * 2 * np.pi * 2.1
rip_amp = smooth_noise(N, 20, 0.0, 0.09)

rows = np.arange(H)
yn = rows / (H - 1)
# down the drop the folds wander a little and breathe; near the track they are pinched tighter
wander_a = gaussian_filter1d(rng.normal(0, 1, H), 260 * K * H / 1700) * 9.0
wander_b = gaussian_filter1d(rng.normal(0, 1, H), 120 * K * H / 1700) * 3.0
breathe = 1 + gaussian_filter1d(rng.normal(0, 1, H), 200 * K * H / 1700) * 1.2
skew = smooth_noise(N, 6, -1.0, 1.0)             # each fold leans its own way as it falls

zbuf = np.full((H, W), -1e9, np.float32)
tbuf = np.zeros((H, W), np.float32)              # direction of the cloth at the visible point
sbuf = np.zeros((H, W), np.float32)              # which bit of cloth is visible (0..1 along the cloth)
ds = 1.0
for r in rows:
    y = yn[r]
    ph = phase0 + 0.16 * wander_a[r] * skew + 0.1 * wander_b[r] + 0.35 * np.sin(2.2 * y + 5 * u)
    swing = swing0 * (0.985 + 0.03 * breathe[r]) * (1 + 0.05 * np.exp(-y / 0.07))
    theta = swing * np.sin(ph) + rip_amp * (0.6 + 0.4 * y) * np.sin(rip_phase + 1.3 * wander_b[r])
    x = np.cumsum(np.cos(theta)) * ds
    z = np.cumsum(np.sin(theta)) * ds
    sc = (W - 1) / (x[-1] - x[0])
    x = (x - x[0]) * sc; z = z * sc
    z -= np.interp(x, [0, W - 1], [np.mean(z[:N // 20]), np.mean(z[-N // 20:])])   # keep the drop square to the eye
    px = np.clip(np.round(x).astype(np.int32), 0, W - 1)
    order = np.argsort(z, kind='stable')         # nearest sample written last
    zbuf[r, px[order]] = z[order]
    tbuf[r, px[order]] = theta[order]
    sbuf[r, px[order]] = u[order]

# fill the odd pixel a row did not land on
holes = zbuf < -1e8
if holes.any():
    for arr in (zbuf, tbuf, sbuf):
        a = arr.copy(); a[holes] = np.nan
        idx = np.where(~holes, np.arange(W)[None, :], 0)
        np.maximum.accumulate(idx, axis=1, out=idx)
        arr[:] = np.take_along_axis(arr, idx, axis=1)

z = gaussian_filter(zbuf, (1.2, 0.6))
depth_scale = 1.0
# ---------------------------------------------------------------- normals
nx = -np.sin(tbuf); nz = np.cos(tbuf)
facing = nz < 0                                   # an edge-on sample; treat as grazing
nz = np.abs(nz)
ny = -np.gradient(z, axis=0) * 0.6                # image y runs down; a little vertical modelling
nrm = np.sqrt(nx * nx + ny * ny + nz * nz)
nx /= nrm; ny /= nrm; nz /= nrm
nx = gaussian_filter(nx, (1.5, 1.1)); ny = gaussian_filter(ny, (1.5, 1.1)); nz = gaussian_filter(nz, (1.5, 1.1))
nrm = np.sqrt(nx * nx + ny * ny + nz * nz); nx /= nrm; ny /= nrm; nz /= nrm


def horizon(zz, k, direction, reach):
    """Soft shadow: how far a point sits under the light's horizon (0 lit .. 1 shadowed), light from -x (direction=-1) or +x."""
    xs = np.arange(W, dtype=np.float32)[None, :]
    if direction < 0:
        ridge = np.maximum.accumulate(zz + k * xs, axis=1) - k * xs
    else:
        ridge = (np.maximum.accumulate((zz - k * xs)[:, ::-1], axis=1))[:, ::-1] + k * xs
    return np.clip((ridge - zz) / reach, 0, 1)


def occlusion(zz):
    """Horizon occlusion from a handful of distances either side."""
    occ = np.zeros_like(zz)
    for sgn in (-1, 1):
        best = np.zeros_like(zz)
        for d in (3, 6, 12, 24, 48, 96, 160):
            d = max(1, int(d * K))
            sh = np.roll(zz, sgn * d, axis=1)
            if sgn > 0: sh[:, :d] = zz[:, :d]
            else: sh[:, -d:] = zz[:, -d:]
            best = np.maximum(best, (sh - zz) / d)
        occ += best / np.sqrt(1 + best * best)    # sine of the horizon angle
    return np.clip(1 - 0.5 * occ, 0, 1)


ao = occlusion(z) ** 1.15
ao = gaussian_filter(ao, 1.0)

V = np.array([0, 0, 1.0])
LIGHTS = [  # direction (x right, y up, z to the eye), strength, shadow softness
    (np.array([-0.66, 0.40, 0.64]), 1.00, 30.0),  # the key: a warm wash from house left, in front and above
    (np.array([0.58, 0.10, 0.81]), 0.20, 46.0),   # a low fill from house right
]
ALPHA = 0.5                                       # pile roughness for the sheen lobe
diffuse = np.zeros((H, W), np.float32)
sheen = np.zeros((H, W), np.float32)
for L, power, soft in LIGHTS:
    L = L / np.linalg.norm(L)
    nl = np.clip(nx * L[0] - ny * L[1] + nz * L[2], 0, 1)          # ny is in image space (down), light y is up
    k = L[2] / max(1e-3, abs(L[0]))
    sh = horizon(z, k, -1 if L[0] < 0 else 1, soft * K)
    lit = 1 - 0.7 * (sh * sh * (3 - 2 * sh))
    hvec = L + V; hvec /= np.linalg.norm(hvec)
    nh = np.clip(nx * hvec[0] - ny * hvec[1] + nz * hvec[2], 0, 1)
    sin_h = np.sqrt(np.clip(1 - nh * nh, 0, 1))
    D = (2 + 1 / ALPHA) * sin_h ** (1 / ALPHA) / (2 * np.pi)
    Vis = 1 / (4 * (nl + nz - nl * nz) + 1e-3)
    diffuse += power * lit * nl
    sheen += power * lit * D * Vis * nl
# the rim the pile shows to the eye whatever the light: brightest where the surface turns edge-on
rim = (1 - nz) ** 2.2
sheen = sheen + 0.10 * rim * (0.3 + 0.7 * diffuse)

# ---------------------------------------------------------------- the nap, in cloth coordinates
TEX = 4096
nap_fine = gaussian_filter1d(rng.normal(0, 1, (6, TEX)), 1.2, axis=1)
nap_wide = gaussian_filter1d(rng.normal(0, 1, (4, TEX)), 9.0, axis=1)
si = np.clip((sbuf * (TEX - 1)), 0, TEX - 1)
i0 = np.floor(si).astype(np.int32); f = si - i0; i1 = np.minimum(i0 + 1, TEX - 1)
nap = np.zeros((H, W), np.float32)
ycol = yn[:, None]
for j in range(6):
    w = 0.5 + 0.5 * np.cos(2 * np.pi * (ycol * (1.3 + j * 0.9) + j * 0.37))
    nap += w * (nap_fine[j][i0] * (1 - f) + nap_fine[j][i1] * f)
for j in range(4):
    w = 0.5 + 0.5 * np.cos(2 * np.pi * (ycol * (0.5 + j * 0.45) + j * 0.61))
    nap += 1.4 * w * (nap_wide[j][i0] * (1 - f) + nap_wide[j][i1] * f)
nap /= nap.std() + 1e-6
crush = zoom(rng.normal(0, 1, (H // 110 + 2, 40)), (H / (H // 110 + 2), TEX / 40), order=3)[:H, :]
crush = np.take_along_axis(crush, i0.clip(0, crush.shape[1] - 1), axis=1) if crush.shape[0] == H else 0
grain = rng.normal(0, 1, (H, W)).astype(np.float32)
# the pile itself: a fine fuzz, slightly taller than wide, and a soft mottle where the pile lies different ways
pile = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), (1.1 * K, 0.55 * K)); pile /= pile.std()
mottle = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), (9 * K, 5 * K)); mottle /= mottle.std()

sheen = sheen * (1 + 0.055 * nap + 0.16 * crush + 0.11 * pile + 0.08 * mottle)
diffuse = diffuse * (1 + 0.02 * nap + 0.05 * crush + 0.045 * pile + 0.03 * mottle)

# ---------------------------------------------------------------- colour, in linear light
def lin(hexcol):
    c = np.array([int(hexcol[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

BODY = lin('#b3170f')            # the pile seen square on, lit
DEEP = lin('#3a0403')            # what is left in the folds
GLOW = lin('#ff4a36')            # the sheen: the same red, lifted
AMB = 0.06
col = (DEEP[None, None, :] * AMB + BODY[None, None, :] * (0.9 * diffuse)[..., None] + GLOW[None, None, :] * (1.25 * sheen)[..., None])
col *= (0.06 + 0.94 * ao)[..., None]

# the house: brightest a little above centre, a shadow under the border at the top, weight at the hem
wash = 0.72 + 0.42 * np.exp(-((ycol - 0.40) / 0.36) ** 2)
wash *= 0.35 + 0.65 * np.clip(ycol / 0.085, 0, 1) ** 0.7
wash *= 1 - 0.45 * np.clip((ycol - 0.80) / 0.20, 0, 1) ** 1.6
xcol = (np.arange(W) / (W - 1))[None, :]
wash = wash * (0.86 + 0.2 * np.exp(-((xcol - 0.46) / 0.42) ** 2))
col *= wash[..., None]


# ---------------------------------------------------------------- the camera
lum = col @ np.array([0.2126, 0.7152, 0.0722], np.float32)
bloom = gaussian_filter(np.clip(lum - 0.32, 0, None), 18 * K)
col += GLOW[None, None, :] * (0.55 * bloom)[..., None]
col = col * 1.55
col = col / (1 + col * 0.42)                       # a soft shoulder so the sheen rolls off instead of clipping
srgb = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - 0.055)
srgb *= (1 + 0.014 * grain)[..., None]
img = Image.fromarray((np.clip(srgb, 0, 1) * 255 + 0.5).astype(np.uint8))
if OUT.lower().endswith('.webp'):
    img.save(OUT, 'WEBP', quality=88, method=6)
else:
    img.save(OUT)
print(OUT, img.size)
