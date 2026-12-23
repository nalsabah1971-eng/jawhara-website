#!/usr/bin/env python3
"""
Levels a photograph the way a shift lens would: media/natural -> media/level/<id>.jpg, then `npm run media`.
It re-aims the camera about its own position (a pure rotation, H = K R K^-1), which cannot move, add or remove any part of a building: walls that
lean because the camera was tilted stand straighter, nothing is stretched. Only part of the tilt is taken out, so towers still rise away from the eye.
The angles are in media/catalog.json: "level": { "roll": degrees, "pitch": degrees, "at": [x, y] }  (at: which part of the picture to keep, 0…1).
Usage:  python3 tools/level.py [part of an id …]
"""
import json, sys
from pathlib import Path
import cv2, numpy as np
ROOT = Path(__file__).resolve().parent.parent
FOCAL = 26 / 43.27  # a phone's main camera: 26 mm on a full-frame diagonal of 43.27 mm

def largest(mask, ratio):
    """The largest upright window of the picture's own proportions that holds no empty corner."""
    s = cv2.integral((mask == 0).astype("u1")); H, W = mask.shape
    lo, hi, best = 0.4, 1.0, None
    while hi - lo > 0.004:
        k = (lo + hi) / 2; h = int(H * k); w = min(int(h * ratio), W); ys, xs = np.arange(0, H - h + 1, 2), np.arange(0, W - w + 1, 2)
        if not len(ys) or not len(xs): hi = k; continue
        e = s[np.ix_(ys + h, xs + w)] - s[np.ix_(ys, xs + w)] - s[np.ix_(ys + h, xs)] + s[np.ix_(ys, xs)]
        ok = np.argwhere(e == 0)
        if len(ok): best = (k, [(int(xs[j]), int(ys[i]), w, h) for i, j in ok]); lo = k
        else: hi = k
    return best

def level(im, roll=0, pitch=0, at=(0.5, 0)):
    h, w = im.shape[:2]; f = FOCAL * np.hypot(w, h); K = np.array([[f, 0, w / 2], [0, f, h / 2], [0, 0, 1]])
    r, p = np.radians(roll), np.radians(pitch)
    Rz = np.array([[np.cos(r), -np.sin(r), 0], [np.sin(r), np.cos(r), 0], [0, 0, 1]]); Rx = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]])
    H = K @ Rx @ Rz @ np.linalg.inv(K)
    c = cv2.perspectiveTransform(np.array([[[0, 0], [w, 0], [w, h], [0, h]]], "f8"), H)[0]; lo, hi = c.min(0), c.max(0)
    size = tuple(np.ceil(hi - lo).astype(int)); T = np.array([[1, 0, -lo[0]], [0, 1, -lo[1]], [0, 0, 1]])
    out = cv2.warpPerspective(im, T @ H, size, flags=cv2.INTER_LANCZOS4)
    q = 600 / max(size); m = cv2.warpPerspective(np.full((h, w), 255, "u1"), np.diag([q, q, 1]) @ T @ H, (int(size[0] * q), int(size[1] * q)), flags=cv2.INTER_NEAREST); m = cv2.erode(m, np.ones((3, 3), "u1"), borderValue=0)
    k, wins = largest(m, w / h)
    x, y, a, b = min(wins, key=lambda v: abs(v[0] / max(1, m.shape[1] - v[2]) - at[0]) + abs(v[1] / max(1, m.shape[0] - v[3]) - at[1]))
    x, y, a, b = [int(v / q) for v in (x, y, a, b)]
    return out[y:y + b, x:x + a]

if __name__ == "__main__":
    for name, meta in json.loads((ROOT / "media/catalog.json").read_text())["assets"].items():
        if "level" not in meta or (sys.argv[1:] and not any(a in name for a in sys.argv[1:])): continue
        src, out = ROOT / f"media/natural/{name}.jpg", ROOT / f"media/level/{name}.jpg"
        im = level(cv2.imread(str(src)), **meta["level"]); out.parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(str(out), im, [cv2.IMWRITE_JPEG_QUALITY, 95, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, 0x111111]); print(name, im.shape[1], im.shape[0], flush=True)
