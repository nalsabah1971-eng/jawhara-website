#!/usr/bin/env python3
"""
The silver prints: every exterior photograph as one body of black-and-white work.
Colour photographs from phones, drones and brochures disagree about what blue is. This is the classic darkroom answer:
a red filter in front of the film, which deepens the sky and lets stone and steel stand out, then one printing paper for all.
Only tone changes. No pixel of a building is moved, added or removed. The colour photograph stays available in the lightbox.
Interiors have no print: the rooms stay in colour.
Usage:  python3 tools/silver.py [--only id ...]    graded, level or natural master -> media/silver/<id>.png, then `npm run media`
"""
import argparse
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
RED, SOFT, PLAIN = (0.86, 0.26, -0.12), (0.62, 0.36, 0.02), (0.34, 0.56, 0.10)
DEEP = (0.76, 0.30, -0.06)
# filter, black point %, white point %, gamma (>1 darker), local contrast
DEFAULT = (RED, 0.4, 99.5, 1.0, 0.22)
PRINTS = {
    **{f"riwaq/{t}": (RED, .3, 99.7, 1.0, .22) for t in ("al-jawhara-tower", "salwa-tower", "downtown-tower")},
    "riwaq/pearl-tower-1": (PLAIN, .3, 99.8, 1.25, .3), "riwaq/pearl-tower-2": (RED, .4, 99.6, 1.05, .24), "riwaq/silk-tower": (SOFT, .2, 99.7, 1.0, .24), "riwaq/shaikha-tower": (SOFT, .2, 99.2, 1.32, .26),
    "downtown-tower/photo-rooftop": (SOFT, .3, 99.6, 1.0, .24), "silk-tower/photo-corner": (SOFT, .2, 99.7, 1.0, .24), "shaikha-tower/photo-evening": (DEEP, .1, 99.8, .9, .25), "shaikha-tower/photo-twins": (SOFT, .2, 99.2, 1.32, .26),
    "al-jawhara-tower/photo-avenue": (RED, .4, 99.6, 1.06, .22), "al-jawhara-tower/photo-corner": (RED, .4, 99.6, 1.0, .2),
    "al-jawhara-tower/photo-palm": (RED, .4, 99.6, 1.0, .2), "al-jawhara-tower/photo-street": (SOFT, .4, 99.4, 1.05, .22),
    "al-jawhara-tower/photo-terrace": (SOFT, .3, 99.4, 1.1, .2), "al-jawhara-tower/ig-lattice-sea": (SOFT, .3, 99.6, .95, .25),
    "shaikha-tower/photo-crowns": (DEEP, .05, 99.8, .92, .25), "shaikha-tower/photo-skyline": (SOFT, .1, 99.6, .9, .25),
    "shaikha-tower/photo-white-face": (SOFT, .05, 99.9, .8, .22), "shaikha-tower/ig-crown": (PLAIN, .2, 99.7, 1.3, .26),
    "shaikha-tower/ig-facade-up": (RED, .4, 99.5, 1.0, .22),
    "downtown-tower/photo-gulf": (DEEP, .4, 99.4, 1.08, .2), "downtown-tower/photo-front": (RED, .4, 99.6, 1.0, .2),
    "downtown-tower/photo-arrival": (SOFT, .4, 99.6, 1.0, .2), "downtown-tower/exterior-terrace-signage": (SOFT, .3, 99.5, 1.0, .2), "downtown-tower/ig-entrance": (SOFT, .3, 99.4, 1.0, .2),
    "pearl-towers/photo-dusk": (PLAIN, .3, 99.8, 1.45, .3), "pearl-towers/photo-avenue": (RED, .4, 99.6, 1.12, .24),
    "pearl-towers/ig-beside-al-jawhara": (SOFT, .3, 99.5, 1.0, .22), "pearl-towers/ig-twin-podium": (SOFT, .2, 99.4, .95, .2),
    "pearl-towers/ig-pearls-coast": (PLAIN, .4, 99.6, 1.15, .25), "pearl-towers/ig-pearls-sea": (SOFT, .3, 99.6, 1.0, .22), "silk-tower/collage-crown-signage": (PLAIN, .3, 99.6, 1.2, .25),
    "pearl-towers/ig-twin-aerial": (PLAIN, .3, 99.6, 1.1, .25),
    "silk-tower/photo-curves": (DEEP, .1, 99.7, .92, .24), "silk-tower/photo-front": (SOFT, .2, 99.7, 1.0, .25), "silk-tower/exterior-street-a": (SOFT, .2, 99.7, 1.0, .22),
    "salwa-tower/ig-aerial-signage": (PLAIN, .4, 99.7, 1.35, .28), "salwa-tower/photo-up": (RED, .4, 99.6, 1.05, .2), "salwa-tower/photo-palms": (RED, .3, 99.7, .95, .2),
    "salwa-tower/photo-facade": (SOFT, .3, 99.7, 1.12, .24), "salwa-tower/photo-entrance": (PLAIN, .3, 99.5, 1.05, .2), "salwa-tower/ig-aerial-stadium": (PLAIN, .3, 99.6, 1.1, .22),
    "salwa-tower/ig-liberation": (SOFT, .3, 99.8, 1.2, .24),
    "salwa-tower/ig-city": (RED, .3, 99.7, 1.15, .24), "salwa-tower/ig-arcade": (SOFT, .2, 99.5, 1.0, .22), "salwa-tower/ig-shopfront": (SOFT, .2, 99.6, 1.0, .22),
    "al-jawhara-tower/ig-liberation": (SOFT, .3, 99.7, 1.0, .24), "al-jawhara-tower/ig-dome": (SOFT, .3, 99.7, 1.0, .24),
    "shaikha-tower/exterior-aerial-coast": (SOFT, .2, 99.6, 1.0, .24), "shaikha-tower/ig-gardens": (SOFT, .2, 99.6, 1.0, .24), "shaikha-tower/ig-car-park": (PLAIN, .3, 99.7, 1.35, .24),
    "downtown-tower/photo-whole": (RED, .4, 99.6, 1.0, .2), "downtown-tower/ig-base": (SOFT, .3, 99.6, 1.05, .22), "downtown-tower/ig-avenue": (SOFT, .3, 99.6, 1.05, .22), "downtown-tower/ig-car-park": (SOFT, .3, 99.6, 1.2, .22),
    "silk-tower/photo-crown": (PLAIN, .2, 99.7, 1.3, .26),
}
INK, PAPER = np.array([18, 18, 17], "f4"), np.array([238, 235, 228], "f4")
def _box(a, r):  # two passes of a box, by running sums
    r = max(1, int(r))
    for ax in (0, 1, 0, 1):
        p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode="edge").astype("f8").cumsum(ax)
        a = ((p[2 * r + 1:] - p[:-2 * r - 1]) if ax == 0 else (p[:, 2 * r + 1:] - p[:, :-2 * r - 1])).astype("f4") / (2 * r + 1)
    return a
def smooth(a, r, eps):  # guided by itself: small variation is smoothed away, edges stay, so nothing glows around a building
    m = _box(a, r); var = _box(a * a, r) - m * m; k = np.clip(var / (var + eps * eps), 0, 1)
    return _box(k, r) * a + _box(m * (1 - k), r)
def printed(im, spec=DEFAULT):
    mix, lo, hi, gamma, clarity = spec
    # the filter works on colour that has been smoothed a little: compressed skies carry blocks of colour that a red filter would show
    a = np.asarray(im.convert("YCbCr"), "f4") / 255; r = max(im.size) / 260
    y, cb, cr = a[..., 0], smooth(a[..., 1], r, .035) - 128 / 255, smooth(a[..., 2], r, .035) - 128 / 255
    a = np.stack([y + 1.402 * cr, y - .344136 * cb - .714136 * cr, y + 1.772 * cb], -1).clip(0, 1)
    a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    v = np.clip(a @ np.array(mix, "f4"), 2e-3, 1) ** (1 / 2.2)
    p0, p1 = np.percentile(v[::4, ::4], [lo, hi]); v = np.clip((v - p0) / (p1 - p0), 0, 1) ** gamma
    v = np.clip(v + clarity * (v - smooth(v, min(v.shape) / 40, .16)), 0, 1)
    v = .35 * v * v * (3 - 2 * v) + .65 * v
    g = np.random.default_rng(7).normal(0, 1, v.shape).astype("f4")
    v = np.clip(v + g * .011 * (1.15 - abs(v - .45)), 0, 1)  # a trace of grain keeps smooth skies from banding
    return Image.fromarray((INK + (PAPER - INK) * v[..., None]).clip(0, 255).astype("u1"))
def one(i):
    im = Image.open(next(f for d in ("overrides", "graded", "level", "natural") if (f := ROOT / f"media/{d}/{i}.jpg").exists())).convert("RGB"); im.thumbnail((3000, 3000), Image.LANCZOS)
    out = ROOT / f"media/silver/{i}.png"; out.parent.mkdir(parents=True, exist_ok=True); printed(im, PRINTS.get(i, DEFAULT)).save(out, compress_level=2); return i
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--only", nargs="*"); o = ap.parse_args()
    with ProcessPoolExecutor(3) as ex:
        for i in ex.map(one, o.only or PRINTS): print("print", i)
