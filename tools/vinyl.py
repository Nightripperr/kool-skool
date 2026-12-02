"""Renders the record as two images.

assets/img/vinyl-disc.webp   the pressing itself, lit: grooves, track gaps, dead wax, the bead at the rim.
                             The light is fixed, so this layer never turns.
assets/img/vinyl-spin.webp   what turns with the record: the label and the dust on the surface.

Grooves are far finer than a pixel, so they are not drawn as lines. What a record shows is how the
groove walls throw light: two opposite wedges per lamp (the walls face in and out along the radius,
so they flash where the radius lines up with the lamp), broken into fine rings by the music cut into
them. Flat land between tracks and in the dead wax is a dark mirror instead.

usage: python3 tools/vinyl.py [SIZE]
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, gaussian_filter1d

OUT = int(sys.argv[1]) if len(sys.argv) > 1 else 1200
SS = 2
N = OUT * SS
rng = np.random.default_rng(1990)
FONTS = '/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/fonts'

c = (N - 1) / 2
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
dx, dy = xx - c, yy - c
RAD = N * 0.4985
r = np.hypot(dx, dy) / RAD
phi = np.arctan2(dy, dx)

# ---- the anatomy of a 12-inch side, as fractions of the radius
R_LABEL, R_DEAD, R_MUSIC, R_LEADIN, R_BEAD = 0.333, 0.345, 0.452, 0.957, 0.986
GAPS = [0.872, 0.786, 0.704, 0.611, 0.528]       # the bands between six songs
HOLE = 0.0238


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ring(x, at, w):
    return np.exp(-((x - at) / w) ** 2)


# ---- radial profiles, sampled finely and looked up by radius
M = 8192
rr = np.linspace(0, 1.02, M)
fine = gaussian_filter1d(rng.normal(0, 1, M), 0.7)
med = gaussian_filter1d(rng.normal(0, 1, M), 7); med /= med.std()
slow = gaussian_filter1d(rng.normal(0, 1, M), 60); slow /= slow.std()
loud = np.clip(0.55 + 0.22 * slow + 0.2 * med, 0.12, 1.0)        # how hard the groove is cut: loud passages scatter more
groove = np.clip(loud * (0.82 + 0.3 * fine), 0, 1.3)
music = ss(R_MUSIC - 0.002, R_MUSIC + 0.002, rr) * (1 - ss(R_LEADIN - 0.002, R_LEADIN + 0.002, rr))
gap = np.zeros(M)
for g in GAPS:
    gap = np.maximum(gap, ring(rr, g, 0.0028))
music_g = music * (1 - 0.86 * gap)
leadin = ss(R_LEADIN, R_LEADIN + 0.003, rr) * (1 - ss(R_BEAD - 0.003, R_BEAD, rr))
dead = ss(R_DEAD, R_DEAD + 0.003, rr) * (1 - ss(R_MUSIC - 0.003, R_MUSIC, rr))
bead = ss(R_BEAD - 0.002, R_BEAD + 0.002, rr)
# single grooves that cross the flat land: the lead-in spiral, the lead-out and the locked groove
lines = np.zeros(M)
for at in (0.9655, 0.9735, 0.9805, 0.435, 0.418, 0.397, 0.3725, 0.3708):
    lines = np.maximum(lines, ring(rr, at, 0.0011))
for g in GAPS:
    lines = np.maximum(lines, 0.8 * ring(rr, g + 0.0008, 0.0009))

ri = np.clip(r / 1.02 * (M - 1), 0, M - 1)
i0 = ri.astype(np.int32); f = ri - i0; i1 = np.minimum(i0 + 1, M - 1)


def look(a):
    a = a.astype(np.float32)
    return a[i0] * (1 - f) + a[i1] * f


groove_p, music_p, gap_p, lead_p, dead_p, bead_p, lines_p = map(look, (groove, music_g, gap * music, leadin, dead, bead, lines))


def wedge(az_deg, sigma_deg, mirror=0.8):
    """The pair of flashes a lamp at this azimuth makes on the groove walls."""
    out = np.zeros_like(phi)
    for off, k in ((0, 1.0), (np.pi, mirror)):
        d = np.angle(np.exp(1j * (phi - np.deg2rad(az_deg) - off)))
        s = np.deg2rad(sigma_deg)
        out += k * (0.86 * np.exp(-(d / s) ** 2) + 0.14 * np.exp(-np.abs(d) / (1.9 * s)))
    return out


# lamps: a soft key up and to the left, a narrow kicker from the right, a faint third
W1 = wedge(-122, 9.5, 0.7)
W2 = wedge(-30, 4.6, 0.5)
flash = 1.0 * W1 + 0.30 * W2
# a little eccentricity, as on any pressing: the rings breathe once per turn
ecc = 1 + 0.05 * np.cos(phi * 1 - 0.7) + 0.03 * np.cos(phi * 2 + 1.1)

lum = np.zeros((N, N), np.float32)
# the pressed vinyl: very dark, a touch lifted where grooves break the surface up
lum += 0.0045 + 0.007 * music_p * groove_p * (0.55 + 0.45 * (0.5 + 0.5 * np.cos(phi - np.deg2rad(-122))))
# groove walls flashing
lum += 0.50 * flash * music_p * np.clip(groove_p * ecc, 0, 1.4) ** 1.2
# the flat land is a dark mirror: it shows the lamps as broad soft reflections, and single grooves as bright threads
mirror = lead_p + dead_p + 0.9 * gap_p
env = 0.5 + 0.5 * np.cos(phi - np.deg2rad(-122))
lum += mirror * (0.004 + 0.022 * env ** 4 + 0.03 * W1)
lum += lines_p * (0.05 + 0.5 * flash) * (lead_p + dead_p + gap_p).clip(0, 1)
# the bead at the rim: a rolled edge that catches the key on its lit side
edge_out = np.clip((1.0 - r) / (1.0 - R_BEAD), 0, 1)
bead_n = np.sin(edge_out * np.pi)                       # the roll of the bead
lum += bead_p * bead_n * (0.03 + 0.42 * np.clip(np.cos(phi - np.deg2rad(-122)), 0, 1) ** 6 + 0.12 * np.clip(np.cos(phi - np.deg2rad(58)), 0, 1) ** 10)
# the label sits in a slight well; show its edge
lum += 0.06 * ring(r, R_DEAD - 0.004, 0.0025) * (0.4 + 0.6 * env)

# colour: the flash is a clean, faintly cool white with a breath of spectrum at its edges
col = np.repeat(lum[..., None], 3, axis=2)
d1 = np.angle(np.exp(1j * (phi - np.deg2rad(-122))))
d1b = np.angle(np.exp(1j * (phi - np.deg2rad(58))))
fringe = (np.tanh(d1 / np.deg2rad(11)) * np.exp(-(d1 / np.deg2rad(20)) ** 2) + np.tanh(d1b / np.deg2rad(11)) * np.exp(-(d1b / np.deg2rad(20)) ** 2))
tint = music_p * flash.clip(0, 1) * 0.10
col[..., 0] *= 1 + tint * fringe
col[..., 2] *= 1 - tint * fringe
col *= np.array([0.985, 1.0, 1.03], np.float32)

# film: bloom on the brightest of the flash, then a filmic shoulder
bloom = gaussian_filter(np.clip(lum - 0.22, 0, None), 7 * SS)
col += bloom[..., None] * 0.35
col = col * 1.7
col = col / (1 + col * 0.6)
srgb = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - 0.055)
srgb += rng.normal(0, 0.004, srgb.shape[:2])[..., None]

alpha = (1 - ss(1.0 - 1.5 / RAD, 1.0 + 0.5 / RAD, r)) * ss(HOLE - 0.6 / RAD, HOLE + 0.9 / RAD, r)
disc = np.dstack([np.clip(srgb, 0, 1), alpha])
img = Image.fromarray((disc * 255 + 0.5).astype(np.uint8), 'RGBA').resize((OUT, OUT), Image.LANCZOS)
img.save('assets/img/vinyl-disc.webp', 'WEBP', quality=90, method=6)
img.save('/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render/vinyl-disc.png')

# ------------------------------------------------------------------ the layer that turns: label and dust
spin = Image.new('RGBA', (N, N), (0, 0, 0, 0))
LR = R_LABEL * RAD                                          # label radius in px
lab_r = np.hypot(dx, dy) / LR
paper = gaussian_filter(rng.normal(0, 1, (N, N)).astype(np.float32), 0.8 * SS); paper /= paper.std()
blot = gaussian_filter(rng.normal(0, 1, (N, N)).astype(np.float32), 14 * SS); blot /= blot.std()
base = np.array([0xc4, 0x20, 0x18], np.float32) / 255
lab = base[None, None, :] * (1 + 0.035 * paper + 0.03 * blot)[..., None]
lab *= (1 - 0.16 * ss(0.86, 1.0, lab_r))[..., None]                       # ink thins toward the trim
lab *= (1 - 0.22 * ring(lab_r, 0.292, 0.012))[..., None]                  # the pressing ring
lab *= (1 + 0.10 * ring(lab_r, 0.318, 0.010))[..., None]
lab_a = (1 - ss(1.0 - 1.2 / LR, 1.0 + 0.6 / LR, lab_r)) * ss(HOLE * RAD / LR - 0.6 / LR, HOLE * RAD / LR + 0.9 / LR, lab_r)
lab_img = Image.fromarray((np.dstack([np.clip(lab, 0, 1), lab_a]) * 255 + 0.5).astype(np.uint8), 'RGBA')

ink = (0xf1, 0xe6, 0xcf)
d = ImageDraw.Draw(lab_img)
# a hairline ring inside the trim
for rad, wid, a in ((0.925, 1.6 * SS, 150), (0.905, 0.8 * SS, 90)):
    d.ellipse([c - rad * LR, c - rad * LR, c + rad * LR, c + rad * LR], outline=ink + (a,), width=max(1, int(wid)))
# the wordmark across the upper half
wm = Image.open('assets/img/wordmark-640.webp').convert('RGBA')
ww = int(LR * 1.36); wh = int(ww * wm.height / wm.width)
wm = wm.resize((ww, wh), Image.LANCZOS)
lab_img.alpha_composite(wm, (int(c - ww / 2), int(c - LR * 0.60)))


def font(size, weight=560):
    fnt = ImageFont.truetype(f'{FONTS}/InstrumentSans-wght.ttf', int(size))
    try:
        fnt.set_variation_by_axes([weight])
    except Exception:
        pass
    return fnt


def centred(text, y, size, weight=560, fill=ink + (235,), track=0.0):
    fnt = font(size, weight)
    if track:
        widths = [d.textlength(ch, font=fnt) for ch in text]
        total = sum(widths) + track * size * (len(text) - 1)
        x = c - total / 2
        for ch, w in zip(text, widths):
            d.text((x, y), ch, font=fnt, fill=fill); x += w + track * size
    else:
        w = d.textlength(text, font=fnt)
        d.text((c - w / 2, y), text, font=fnt, fill=fill)


def on_arc(text, radius, centre_deg, size, weight=520, track=0.16, fill=ink + (215,)):
    """Set text along the bottom of a circle, reading left to right."""
    fnt = font(size, weight)
    widths = [d.textlength(ch, font=fnt) + track * size for ch in text]
    total = sum(widths)
    ang = np.deg2rad(centre_deg) + total / 2 / radius          # start on the left, sweep clockwise on screen for a bottom arc
    for ch, w in zip(text, widths):
        a = ang - (w / 2) / radius
        gx, gy = c + radius * np.cos(a), c + radius * np.sin(a)
        tile = Image.new('RGBA', (int(size * 2.2), int(size * 2.2)), (0, 0, 0, 0))
        td = ImageDraw.Draw(tile)
        tw = td.textlength(ch, font=fnt)
        td.text((tile.width / 2 - tw / 2, tile.height / 2 - size * 0.62), ch, font=fnt, fill=fill)
        rot = tile.rotate(90 - np.rad2deg(a), resample=Image.BICUBIC)
        lab_img.alpha_composite(rot, (int(gx - rot.width / 2), int(gy - rot.height / 2)))
        ang -= w / radius


centred('MY GIRL', c + LR * 0.20, LR * 0.118, 640, track=0.2)
centred('SIDE ONE', c + LR * 0.385, LR * 0.058, 520, fill=ink + (200,), track=0.26)
left = font(LR * 0.058, 520)
d.text((c - LR * 0.78, c - LR * 0.03), '33 RPM', font=left, fill=ink + (205,))
tw = d.textlength('STEREO', font=left)
d.text((c + LR * 0.78 - tw, c - LR * 0.03), 'STEREO', font=left, fill=ink + (205,))
on_arc('KOOL SKOOL  ·  ST. LOUIS, MISSOURI  ·  1990', LR * 0.80, 90, LR * 0.052)
spin.alpha_composite(lab_img)

# dust and the odd hairline, so the eye can see the surface turn
dust = Image.new('RGBA', (N, N), (0, 0, 0, 0))
dd = ImageDraw.Draw(dust)
for _ in range(210):
    rad = np.sqrt(rng.uniform(R_DEAD ** 2, 0.97 ** 2)) * RAD
    a = rng.uniform(0, 2 * np.pi)
    x, y = c + rad * np.cos(a), c + rad * np.sin(a)
    s = rng.choice([0.5, 0.7, 0.9, 1.3, 1.9], p=[0.34, 0.3, 0.2, 0.12, 0.04]) * SS
    al = int(rng.uniform(30, 120))
    dd.ellipse([x - s, y - s, x + s, y + s], fill=(232, 228, 220, al))
for _ in range(9):
    rad = rng.uniform(0.5, 0.94) * RAD; a = rng.uniform(0, 2 * np.pi); ln = rng.uniform(0.02, 0.07) * RAD
    t = a + rng.uniform(-0.5, 0.5) + np.pi / 2
    x, y = c + rad * np.cos(a), c + rad * np.sin(a)
    dd.line([x, y, x + ln * np.cos(t), y + ln * np.sin(t)], fill=(230, 226, 218, int(rng.uniform(18, 44))), width=max(1, SS // 2))
dust = dust.filter(__import__('PIL.ImageFilter', fromlist=['GaussianBlur']).GaussianBlur(0.5 * SS))
spin.alpha_composite(dust)
spin = spin.resize((OUT, OUT), Image.LANCZOS)
spin.save('assets/img/vinyl-spin.webp', 'WEBP', quality=90, method=6)
spin.save('/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render/vinyl-spin.png')

# a composite on the site's oxblood, to look at
bg = Image.new('RGBA', (OUT, OUT), (60, 16, 13, 255))
bg.alpha_composite(img); bg.alpha_composite(spin)
bg.save('/tmp/claude-0/-home-claude/cec77200-a57b-5bcc-b14b-3385e77d7ba1/scratchpad/render/vinyl-comp.png')
print('ok', img.size)
