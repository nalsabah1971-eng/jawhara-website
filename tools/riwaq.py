#!/usr/bin/env python3
"""
One sky for all the exterior photographs, and the seven pictures of the riwaq (src/components/Riwaq.tsx).
What is done: the open sky is graded to one common blue (its clouds and light stay), exposure is matched, and where a photograph ends close above
a tower its plain sky is continued upwards. The buildings and the streets are never redrawn, straightened or moved.
    python3 tools/riwaq.py [slug | photograph id …]     → media/graded/…      then: npm run media        (needs tools/cutout.py to have run)
"""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cutout import photo, ROOT

TOP, HORIZON = np.array([108, 70, 38.]), np.array([205, 172, 138.])  # BGR, the common sky
# above: sky added over the photograph (share of its height). keep: how much of the photograph's own sky colour stays. gain: exposure.
EVEN = dict(above=0, keep=.15, gain=1.0, warm=1.0)
# Taken through a car window: its reflections in the open sky are smoothed away (glare: boxes, in shares of the picture) and its green tint is taken out.
TWINS = dict(keep=.1, gain=1.06, warm=1.1, green=.97, glare=[(.70, 0, 1, .74)], fringe=3)
# photo: the photograph. mask: the outline of the tower (media/cut) that the sky may not touch. above: sky added over the photograph, as a share of its height.
# keep: how much of the photograph's own sky colour stays. gain, warm: exposure. trim: left, top, right, bottom.
LOOK = {
    "al-jawhara-tower": dict(photo="al-jawhara-tower/photo-avenue", mask=1, trim=(.2, .002, .01, 0), above=.10, keep=.15, gain=1.0, warm=1.0),
    "shaikha-tower": dict(photo="shaikha-tower/photo-twins", trim=(.004, .004, .004, .004), above=0, **TWINS),
    "downtown-tower": dict(photo="downtown-tower/photo-whole", trim=(.004, .004, .004, .12), above=.05, keep=.15, gain=1.0, warm=1.0),
    "pearl-tower-1": dict(photo="pearl-towers/photo-dusk", mask=1, trim=(.12, 0, 0, 0), above=.09, keep=.12, gain=1.08, warm=1.03),
    "pearl-tower-2": dict(photo="pearl-towers/photo-avenue", trim=(.004, .006, .004, .004), clouds=.45, above=.06, keep=.12, gain=1.04, warm=1.0),
    "silk-tower": dict(photo="silk-tower/exterior-street-a", mask=1, above=0, keep=.15, gain=1.06, warm=1.03),
    "salwa-tower": dict(photo="salwa-tower/photo-palms", mask=1, trim=(.02, .04, .02, .08), tight=1, above=0, keep=.2, gain=1.04, warm=1.0),
}
# Light walls in full sun that a sky mask would take for sky: outlined by hand, in shares of the picture.
KEEP = {"silk-tower/photo-front": [(.30, 0), (.297, .02), (.217, .15), (.187, .40), (.128, .78), (.108, 1), (.733, 1), (.70, .55), (.665, .35), (.638, .1), (.48, 0)]}


OTHERS = """al-jawhara-tower/photo-avenue al-jawhara-tower/photo-corner al-jawhara-tower/photo-palm downtown-tower/ig-entrance downtown-tower/photo-arrival downtown-tower/photo-front downtown-tower/photo-whole salwa-tower/ig-city
downtown-tower/photo-rooftop pearl-towers/ig-beside-al-jawhara pearl-towers/photo-avenue pearl-towers/photo-dusk salwa-tower/photo-facade salwa-tower/photo-palms salwa-tower/photo-up
shaikha-tower/photo-crowns shaikha-tower/photo-evening shaikha-tower/photo-skyline shaikha-tower/photo-twins shaikha-tower/photo-white-face shaikha-tower/ig-facade-up
silk-tower/photo-corner silk-tower/photo-curves silk-tower/photo-front""".split()


def sky_mask(im, tower):
    """Everything open to the sky from the top of the picture."""
    k = 900 / im.shape[0]
    s = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    t = cv2.resize(tower, (s.shape[1], s.shape[0]), interpolation=cv2.INTER_AREA) > 60
    f = cv2.bilateralFilter(s, 7, 30, 5).astype(np.float32)
    b, g, r = cv2.split(f)
    lum = f.mean(2)
    edge = cv2.magnitude(cv2.Sobel(lum, cv2.CV_32F, 1, 0), cv2.Sobel(lum, cv2.CV_32F, 0, 1))
    ok = (b > r - 6) & (lum > 62) & (edge < 42) & ~t
    ok = cv2.erode(ok.astype(np.uint8), np.ones((3, 3)))
    n, lab = cv2.connectedComponents(ok)
    seeds = np.unique(lab[2:6][ok[2:6] > 0])
    m = np.isin(lab, seeds[seeds > 0])
    gc = np.full(m.shape, cv2.GC_PR_BGD, np.uint8)
    gc[m] = cv2.GC_PR_FGD
    gc[cv2.erode(m.astype(np.uint8), np.ones((9, 9))) > 0] = cv2.GC_FGD
    gc[cv2.dilate(m.astype(np.uint8), np.ones((13, 13))) == 0] = cv2.GC_BGD
    gc[t] = cv2.GC_BGD
    cv2.grabCut(s, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    m = ((gc == 1) | (gc == 3)).astype(np.float32)
    m = cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)
    m = cv2.ximgproc.guidedFilter(im, m, 14, 60.) if hasattr(cv2, "ximgproc") else cv2.GaussianBlur(m, (0, 0), 1.6)
    return np.clip(m, 0, 1) * (1 - tower / 255.)


def tight(m, a):
    """Beside the roof the outline of the tower is exact and the sky open: the sky begins where the outline ends, with nothing left between them."""
    near = cv2.dilate((a > 8).astype(np.uint8), np.ones((121, 121), np.uint8)); near[int(a.shape[0] * .3):] = 0
    near = cv2.GaussianBlur(near.astype(np.float32), (0, 0), 12)
    return m * (1 - near) + (1 - cv2.GaussianBlur(a, (0, 0), .8) / 255.) * near


def grade(im, a, look):
    m = sky_mask(im, a); m = (tight(m, a) if look.get("tight") else m)[..., None]
    if look.get("corner"):  # the file has rounded corners: they are sky
        c = int(im.shape[1] * look["corner"] * 2); m[:c, :c] = 1; m[:c, -c:] = 1; im = im.copy(); im[:c, :c] = im[c, :c][None]; im[:c, -c:] = im[c, -c:][None]
    H, W = im.shape[:2]
    for x0, y0, x1, y1 in look.get("glare", []): m[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1
    up = int(H * look["above"])
    f = im.astype(np.float32)
    # The new sky keeps the light of the old one: its brightness relative to its own smooth course.
    lum = f.mean(2)
    w = m[..., 0]
    row = np.array([(lum[y] * w[y]).sum() / max(w[y].sum(), 1) if w[y].sum() > W * .03 else np.nan for y in range(H)])
    idx = np.where(~np.isnan(row))[0]
    row = np.interp(np.arange(H), idx, row[idx])
    half = H // 12; row = np.convolve(np.pad(row, half, "edge"), np.ones(2 * half + 1) / (2 * half + 1), "valid")
    rel = np.clip(lum / row[:, None], .55, 1.6) ** .85
    for x0, y0, x1, y1 in look.get("glare", []):
        g = np.zeros((H, W), np.float32); g[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1; g = cv2.GaussianBlur(g, (0, 0), W / 60); rel = rel * (1 - g) + g
    if "clouds" in look: rel = 1 + (np.maximum(rel, .8) - 1) * look["clouds"] + .06
    low = idx[-1]
    def common(y):  # y in rows of the finished picture
        t = np.clip((y / (low + up)), 0, 1)[:, None] ** 1.15
        return TOP * (1 - t) + HORIZON * t
    new = common(np.arange(H) + up)[:, None, :] * rel[..., None]
    sky = new * (1 - look["keep"]) + f * look["keep"]
    body = 255 * (np.clip(f / 255 * look["gain"], 0, 1))
    body[..., 2] *= look["warm"]; body[..., 1] *= look.get("green", 1); body = np.minimum(body, 255)
    if look.get("fringe"):  # a line of the old, brighter sky along the edges is brought down to the new one
        near = cv2.GaussianBlur(cv2.dilate((m[..., 0] > .5).astype(np.float32), np.ones((look["fringe"] * 2 + 1,) * 2)), (0, 0), 1)[..., None]
        body = body * (1 - near) + np.minimum(body, cv2.GaussianBlur(sky, (0, 0), 6) * 1.2) * near
    out = body * (1 - m) + sky * m
    if up:
        edge, clear, xs = out[4:12].mean(0), np.where(m[2:14, :, 0].min(0) > .97)[0], np.arange(W)  # only from columns that are open sky
        edge = np.stack([np.interp(xs, clear, edge[clear, c]) for c in range(3)], 1)
        t = np.linspace(0, 1, up)[:, None, None] ** .8
        add = common(np.arange(up))[:, None, :] * (1 - t) + cv2.GaussianBlur(edge[None], (0, 0), 25) * t
        out = np.vstack([add, out]); a = np.vstack([np.zeros((up, W), np.uint8), a]); m = np.vstack([np.ones((up, W, 1)), m])
    out = np.clip(out + np.random.default_rng(3).normal(0, 1.2, out.shape[:2])[..., None] * m, 0, 255).astype(np.uint8)
    return out, a, m


def make(slug):
    look = LOOK[slug]
    im = photo(look["photo"])
    k = min(1, 3000 / im.shape[0])
    im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    a = np.zeros(im.shape[:2], np.uint8)
    if look.get("mask"):
        box = json.load(open(os.path.join(ROOT, "cut", f"{slug}.json"))); cut = cv2.imread(os.path.join(ROOT, "cut", f"{slug}.png"), cv2.IMREAD_UNCHANGED)
        whole = np.zeros(box["of"][::-1], np.uint8); whole[box["y"]:box["y"] + box["h"], box["x"]:box["x"] + box["w"]] = cut[..., 3]
        a = cv2.resize(whole, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA)
    l, t0, q, b0 = [int(v * n) for v, n in zip(look.get("trim", (0, 0, 0, 0)), (im.shape[1], im.shape[0]) * 2)]
    im, a = im[t0:im.shape[0] - b0, l:im.shape[1] - q], a[t0:im.shape[0] - b0, l:im.shape[1] - q]
    out, a, m = grade(im, a, look)
    f = os.path.join(ROOT, "graded", "riwaq", f"{slug}.jpg"); os.makedirs(os.path.dirname(f), exist_ok=True)
    cv2.imwrite(f, out, [cv2.IMWRITE_JPEG_QUALITY, 95])
    xs = np.where(a > 128)[1]
    print(slug, out.shape[1::-1], "axis", round((xs.min() + xs.max()) / 2 / out.shape[1], 3) if len(xs) else "see picture")


def even(name):
    """Any other photograph taken outside, with the same sky → media/graded, which tools/build-media.mjs prefers."""
    im = photo(name)
    im = im[3:-3, 3:-3]
    a = np.zeros(im.shape[:2], np.uint8)
    if name in KEEP:
        cv2.fillPoly(a, [np.array([(x * im.shape[1], y * im.shape[0]) for x, y in KEEP[name]], np.int32)], 255)
    out, _, m = grade(im, a, {**EVEN, **TWINS} if name == "shaikha-tower/photo-twins" else EVEN)
    f = os.path.join(ROOT, "graded", f"{name}.jpg"); os.makedirs(os.path.dirname(f), exist_ok=True)
    cv2.imwrite(f, out, [cv2.IMWRITE_JPEG_QUALITY, 95]); print(name, f"{m.mean():.2f}")


if __name__ == "__main__":
    for s in sys.argv[1:] or [*LOOK, *OTHERS]:
        make(s) if s in LOOK else even(s)
