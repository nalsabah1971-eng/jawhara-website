#!/usr/bin/env python3
"""
The colour photographs, for the pages of the towers: the light of the day they were taken in, lightly balanced so that they belong together.
What is done: exposure is evened a little, colours stronger than life (phone and Instagram blues) are calmed, a tint of the whole picture is taken out.
No sky is replaced and no pixel of a building is moved. The seven pictures of the rows (riwaq/…) keep the frame of their black-and-white print:
where that frame begins above the photograph, the photograph's own sky is continued.
    python3 tools/colour.py [photograph id …]     → media/colour/<id>.jpg      then: npm run media
"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cutout import photo, ROOT
from riwaq import LOOK, OTHERS
from silver import PRINTS

# most: how strong a colour may get (Lab chroma). blue: how far a cyan cast moves back to blue. a, b: tint taken out (Lab). gain: exposure. sat: overall strength.
EVEN = dict(most=44, blue=0, a=0, b=0, gain=1.0, sat=.94)
SHAIKHA = dict(blue=.7, most=40)
TWINS = dict(a=5, b=0, gain=1.15, sat=1.2, blue=.5, glare=[(.70, 0, 1, .70)])
TUNE = {
    "shaikha-tower/photo-crowns": SHAIKHA, "shaikha-tower/photo-evening": SHAIKHA, "shaikha-tower/photo-white-face": SHAIKHA, "shaikha-tower/photo-skyline": dict(blue=.4, most=42),
    "shaikha-tower/exterior-aerial-coast": dict(blue=.3), "shaikha-tower/photo-twins": TWINS, "pearl-towers/ig-beside-al-jawhara": dict(blue=.35, most=38),
    "pearl-towers/photo-dusk": dict(gain=1.05), "pearl-towers/photo-avenue": dict(b=-2, gain=1.03, most=40), "downtown-tower/photo-gulf": dict(blue=.3, most=38, sat=.85),
    "al-jawhara-tower/ig-liberation": dict(most=48), "al-jawhara-tower/ig-dome": dict(most=48),
}


def balance(im, look):
    f = im.astype(np.float32) / 255 * look["gain"]
    lab = cv2.cvtColor(np.clip(f, 0, 1), cv2.COLOR_BGR2LAB)
    L, a, b = cv2.split(lab)
    lo, hi = np.percentile(L[::4, ::4], [.3, 99.7]); lo, hi = min(lo, 6), max(hi, 92); L = np.clip((L - lo) / (hi - lo), 0, 1) * 98.5
    w = np.clip(L / 30, 0, 1); a, b = a + look["a"] * w, b + look["b"] * w
    c, h = np.hypot(a, b) * look["sat"], np.arctan2(b, a)
    if look["blue"]:  # hue in degrees: cyan 200-250, a clear sky 262
        d = np.degrees(h) % 360; k = np.clip((d - 185) / 20, 0, 1) * np.clip((262 - d) / 8, 0, 1); h = np.radians(d + (262 - d) * k * look["blue"])
    d = np.degrees(h) % 360; h = np.radians(d - np.clip(d - 270, 0, None) * np.clip((330 - d) / 25, 0, 1) * .75)  # strong blues turn violet when they are calmed: they stay blue
    knee = look["most"] * .6; room = look["most"] - knee
    c = np.where(c > knee, knee + room * (1 - np.exp(-(c - knee) / room)), c)
    out = cv2.cvtColor(np.dstack([L, c * np.cos(h), c * np.sin(h)]).astype(np.float32), cv2.COLOR_LAB2BGR)
    return np.clip(out * 255, 0, 255)


def above(im, up, clouds):
    """The photograph's own sky, continued: the even course of colour along its top edge. A cloudy sky is mirrored and softened instead."""
    W = im.shape[1]; x = np.linspace(-1, 1, W); edge = np.median(im[2:14], 0); ok = np.ones(W, bool); t = np.linspace(1, 0, up)[:, None, None]  # 1 at the top
    if clouds:
        band = cv2.resize(im[:up][::-1], (W // 6, up // 6), interpolation=cv2.INTER_AREA); roof = cv2.dilate((band[..., 2] > band[..., 0] + 2).astype(np.uint8), np.ones((9, 9)))  # warm stone is a roof: only sky is mirrored
        band = cv2.resize(cv2.inpaint(np.clip(band, 0, 255).astype(np.uint8), roof, 9, cv2.INPAINT_TELEA), (W, up), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        return np.vstack([cv2.GaussianBlur(band, (0, 0), W / 300) * (1 - t) + cv2.GaussianBlur(band, (0, 0), W / 50) * t, im])
    for _ in range(6):  # a mast or a roof that reaches the edge is no sky: it drops out of the fit
        fit = np.stack([np.polyval(np.polyfit(x[ok], edge[ok, c], 3), x) for c in range(3)], 1); off = np.abs(edge - fit).max(1); ok = off < max(4, 2 * np.median(off))
    rest = cv2.GaussianBlur(np.where(ok[:, None], edge - fit, 0)[None].astype(np.float32), (0, 0), W / 80)
    return np.vstack([fit[None].astype(np.float32) + rest * (1 - t), im])


def make(name):
    if name.startswith("riwaq/"):
        fit = LOOK[name[6:]]; src = fit["photo"]; im = photo(src); k = min(1, 3000 / im.shape[0]); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        l, t, r, b = [int(v * n) for v, n in zip(fit.get("trim", (0, 0, 0, 0)), (im.shape[1], im.shape[0]) * 2)]; im = im[t:im.shape[0] - b, l:im.shape[1] - r]; up = int(im.shape[0] * fit["above"])
    else: src, up, im = name, 0, photo(name); im = im[3:-3, 3:-3] if name in OTHERS else im
    look = {**EVEN, **TUNE.get(src, {})}; out = balance(im, look); H, W = out.shape[:2]
    for x0, y0, x1, y1 in look.get("glare", []):  # reflections of a car window in the open sky
        m = np.zeros((H, W), np.float32); m[:int(y1 * H), int(x0 * W):] = 1; m = cv2.GaussianBlur(m, (0, 0), W / 50)[..., None]
        out = out * (1 - m) + cv2.GaussianBlur(cv2.resize(cv2.medianBlur(cv2.resize(out, (W // 8, H // 8), interpolation=cv2.INTER_AREA).astype(np.uint8), 61), (W, H)).astype(np.float32), (0, 0), W / 60) * m
    if up: out = above(out, up, "clouds" in fit)
    out = np.clip(out + np.random.default_rng(3).normal(0, .8, out.shape[:2])[..., None], 0, 255).astype(np.uint8)
    f = os.path.join(ROOT, "colour", f"{name}.jpg"); os.makedirs(os.path.dirname(f), exist_ok=True); cv2.imwrite(f, out, [cv2.IMWRITE_JPEG_QUALITY, 95]); return name, out.shape[1::-1]


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(make, sys.argv[1:] or PRINTS): print(*r)
