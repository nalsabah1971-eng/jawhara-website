#!/usr/bin/env python3
"""
Cuts each tower out of its own photograph for the skyline (src/stage).

The outline is traced by hand on the photograph (OUTLINE, in its pixels). Every long edge is then fitted as one straight line to the real
edge of the building, and the crown, with its steps and rails, is settled by GrabCut. Nothing is painted, extended or straightened: where the picture ends or another building begins, the tower ends.
Reads media/level|natural, writes media/cut/<slug>.png (transparent, at the size of the photograph) and prints the numbers the stage needs.
    python3 tools/cutout.py [slug …]        needs opencv, numpy
"""
import json, os, sys
import cv2
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "media")

# band: how far the traced line may move to meet the edge. hard: stretches where it may not (two towers of one colour touch there).
OUTLINE = {
    "al-jawhara-tower": dict(photo="al-jawhara-tower/photo-avenue", crown=420, band=9, points=[
        (1339, 9), (1470, 105), (1473, 75), (1480, 115), (1583, 204), (1583, 239), (1574, 248), (1597, 1500), (1590, 1512), (1016, 1530), (1032, 1400),
        (1051, 1239), (1081, 998), (1084, 965), (1108, 895), (1114, 746), (1129, 516), (1144, 401), (1144, 344), (1187, 281), (1255, 212), (1299, 181), (1313, 126), (1324, 92)]),
    "shaikha-tower": dict(photo="shaikha-tower/exterior-twin-signage", crown=1010, band=9, points=[
        (950, 508), (1221, 534), (1221, 683), (1316, 683), (1339, 668), (1561, 691), (1561, 950), (1584, 960), (1567, 994), (1581, 2880), (1593, 4262), (746, 4262), (741, 1000), (743, 844)]),
    "downtown-tower": dict(photo="downtown-tower/exterior-street", crown=690, band=8, points=[
        (530, 56), (551, 7), (947, 215), (947, 127), (1012, 143), (1014, 75), (1144, 144), (1198, 546), (1220, 647), (1275, 900), (1333, 1300), (1492, 2200), (1640, 3130),
        (112, 3130), (202, 2506), (274, 1872), (360, 1152), (443, 676), (394, 658)]),
    "pearl-tower-2": dict(photo="pearl-towers/exterior-street", crown=690, band=8, points=[
        (785, 285), (916, 198), (934, 230), (1163, 93), (1198, 122), (1317, 297), (1385, 403), (1411, 388), (1443, 435), (1446, 512), (1456, 577), (1456, 669), (1467, 824),
        (1482, 1114), (1496, 1491), (1520, 2000), (1533, 2251), (1557, 2716), (1576, 3064), (1585, 3215), (567, 3215), (654, 2035), (770, 400)]),
    "pearl-tower-1": dict(photo="pearl-towers/photo-dusk", crown=236, band=8, points=[
        (1188, 129), (1249, 108), (1276, 139), (1306, 143), (1408, 118), (1633, 27), (1643, 78), (1656, 92), (1694, 592), (1731, 1143), (1776, 1633), (1816, 2196), (1165, 2196), (1173, 1429), (1180, 816), (1184, 224)]),
    "silk-tower": dict(photo="silk-tower/exterior-street-a", crown=352, band=8, points=[
        (630, 4), (927, 4), (1207, 205), (1270, 700), (1310, 1008), (1382, 1613), (1498, 2391), (1560, 2850), (45, 2690), (202, 1987), (360, 1008), (392, 700), (454, 345)]),
    "salwa-tower": dict(photo="salwa-tower/photo-palms", crown=830, band=8, points=[
        (1083, 391), (1157, 413), (1157, 655), (1169, 661), (1162, 672), (1173, 1310), (1181, 1976), (789, 1976), (780, 806), (760, 816), (770, 796), (905, 591), (905, 570), (925, 560), (925, 504),
        (941, 494), (992, 484), (992, 464), (1052, 447), (1058, 403)]),
}


def photo(name):
    for d in ("level", "natural", "enhanced"):
        for e in ("jpg", "png"):
            f = os.path.join(ROOT, d, f"{name}.{e}")
            if os.path.exists(f):
                return cv2.imread(f)
    raise SystemExit(f"no photograph for {name}: run enhance.py, natural.py and level.py first")


def snap(gray, pts, reach):
    """Long sides of the outline, moved on to the straight edge that is really there (RANSAC on the gradient across the side)."""
    gx, gy = cv2.Scharr(gray, cv2.CV_32F, 1, 0), cv2.Scharr(gray, cv2.CV_32F, 0, 1)
    n, H, W = len(pts), *gray.shape
    lines = [None] * n
    rng = np.random.default_rng(7)
    for i in range(n):
        a, b = pts[i].astype(float), pts[(i + 1) % n].astype(float)
        d = b - a
        L = np.hypot(*d)
        if L < 200 or abs(d[1]) < abs(d[0]) * 0.8:
            continue
        d /= L
        nrm = np.array([-d[1], d[0]])
        cand = []
        for t in np.arange(6, L - 6, 4):
            q = a + d * t
            o = np.arange(-reach, reach + 1)
            X, Y = np.round(q[0] + nrm[0] * o).astype(int), np.round(q[1] + nrm[1] * o).astype(int)
            ok = (X >= 0) & (Y >= 0) & (X < W) & (Y < H)
            g = np.zeros(len(o))
            g[ok] = np.abs(gx[Y[ok], X[ok]] * nrm[0] + gy[Y[ok], X[ok]] * nrm[1])
            for j in np.argsort(g)[-4:]:
                if g[j] > 60:
                    cand.append((t, o[j], min(g[j], 900.0)))
        if len(cand) < 20:
            continue
        c = np.array(cand)
        best, score = None, 0
        for _ in range(1500):
            p, q = c[rng.integers(len(c))], c[rng.integers(len(c))]
            if abs(p[0] - q[0]) < L * 0.35:
                continue
            m = (q[1] - p[1]) / (q[0] - p[0])
            if abs(m) > 0.03:
                continue
            k = p[1] - m * p[0]
            inl = np.abs(c[:, 1] - m * c[:, 0] - k) < 1.6
            v = (c[inl, 2] ** 0.5).sum() * (1 - 0.35 * abs(k + m * L / 2) / reach)
            if v > score:
                best, score = inl, v
        if best is None:
            continue
        m, k = np.polyfit(c[best, 0], c[best, 1], 1)
        lines[i] = (a + nrm * k, a + d * L + nrm * (k + m * L))
        print("   side", i, "moved", round(k, 1), round(k + m * L, 1), "inliers", int(best.sum()), "of", len(np.unique(c[:, 0])), file=sys.stderr)
    out = pts.astype(float).copy()
    for i in range(n):
        p, q = lines[i - 1], lines[i]
        if p and q:
            A = np.array([p[1] - p[0], q[0] - q[1]]).T
            u = np.linalg.solve(A, q[0] - p[0]) if abs(np.linalg.det(A)) > 1e3 else None
            x = p[0] + (p[1] - p[0]) * u[0] if u is not None else None
            out[i] = x if x is not None and np.hypot(*(x - pts[i])) < 60 else (p[1] + q[0]) / 2
        elif p:
            out[i] = p[1]
        elif q:
            out[i] = q[0]
    return out


def cut(slug, o):
    im = photo(o["photo"])
    pts = np.array(o["points"], np.int32)
    x0, y0 = np.maximum(pts.min(0) - 40, 0)
    x1, y1 = np.minimum(pts.max(0) + 40, [im.shape[1], im.shape[0]])
    im = im[y0:y1, x0:x1]
    pts = pts - [x0, y0]
    b = o["band"]
    pts = snap(cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 1.6), pts, o.get("reach", 16))
    poly = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(poly, [np.round(pts * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    line, poly = poly, np.where(poly > 127, 255, 0).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1))
    edge = cv2.copyMakeBorder(poly, 60, 60, 60, 60, cv2.BORDER_REPLICATE)  # the frame of the photograph is not an edge of the tower
    inner = cv2.erode(edge, k)[60:-60, 60:-60]
    outer = cv2.dilate(poly, k)
    mask = np.where(inner > 0, cv2.GC_FGD, np.where(outer == 0, cv2.GC_BGD, np.where(poly > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD))).astype(np.uint8)
    # Colour models of the building and its background differ along the edge, so the line is settled one stretch at a time.
    H = im.shape[0]
    out = np.zeros_like(poly)
    step = 260
    for y in range(0, min(H, int(o["crown"] - y0) + 80), step):
        a, z = max(0, y - 60), min(H, y + step + 60)
        m = mask[a:z].copy()
        if (m == cv2.GC_FGD).any() and (m == cv2.GC_BGD).any():
            try:
                cv2.grabCut(im[a:z], m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
            except cv2.error:
                pass
        r = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        out[y:min(H, y + step)] = r[y - a:y - a + min(step, H - y)]
    crown = int(o["crown"] - y0)  # below the crown the building is its straight edges
    out[crown:] = line[crown:]
    # one piece, no crumbs, a line as straight as the building's
    n, lab, st, _ = cv2.connectedComponentsWithStats((out > 127).astype(np.uint8))
    out = np.where(lab == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
    s = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    out = cv2.morphologyEx(cv2.morphologyEx(out, cv2.MORPH_CLOSE, s), cv2.MORPH_OPEN, s)
    soft = cv2.GaussianBlur(cv2.copyMakeBorder(out, 40, 40, 40, 40, cv2.BORDER_REPLICATE), (0, 0), 3.2)[40:-40, 40:-40].astype(np.float32) / 255
    alpha = np.clip((soft - 0.6) / 0.28, 0, 1)  # a hair inside the edge, so that no sky stays on it
    # colour of the edge from inside the building
    solid = (alpha > 0.995).astype(np.uint8)
    solid = cv2.erode(solid, np.ones((3, 3), np.uint8))
    _, idx = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(solid)
    look = np.zeros((idx.max() + 1, 2), np.int32)
    look[idx[ys, xs]] = np.stack([ys, xs], 1)
    near = look[idx]
    rgb = np.where(solid[..., None] > 0, im, im[near[..., 0], near[..., 1]])
    ys, xs = np.nonzero(alpha > 0.02)
    Y0, Y1, X0, X1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    res = np.dstack([rgb, (alpha * 255).round().astype(np.uint8)])[Y0:Y1, X0:X1]
    os.makedirs(os.path.join(ROOT, "cut"), exist_ok=True)
    cv2.imwrite(os.path.join(ROOT, "cut", slug + ".png"), res)
    box = {"photo": o["photo"], "of": [int(photo(o["photo"]).shape[1]), int(photo(o["photo"]).shape[0])], "x": int(x0 + X0), "y": int(y0 + Y0), "w": int(res.shape[1]), "h": int(res.shape[0])}
    json.dump(box, open(os.path.join(ROOT, "cut", slug + ".json"), "w")); print(slug, box)


if __name__ == "__main__":
  for slug in sys.argv[1:] or OUTLINE:
    cut(slug, OUTLINE[slug])
