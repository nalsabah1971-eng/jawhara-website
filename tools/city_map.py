#!/usr/bin/env python3
"""
Real district geometry for the city map.

Source: geoBoundaries gbOpen KWT ADM2 (from OpenStreetMap), Open Database License 1.0.
        https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/KWT/ADM2/geoBoundaries-KWT-ADM2.geojson
The site credits "© OpenStreetMap contributors" beside the map, as the licence requires.

Usage: python3 tools/city_map.py <file.geojson>   ->  src/data/city.json
"""
import json, math, sys
from pathlib import Path
WEST, EAST, NORTH, W, H = 47.952, 48.012, 29.3985, 1000, 800
SX = W / (EAST - WEST); SY = SX / math.cos(math.radians(29.375))
P = lambda q: ((q[0] - WEST) * SX, (NORTH - q[1]) * SY)

def simplify(pts, tol=0.7):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]; L = math.hypot(x2 - x1, y2 - y1)
    def dist(p): return math.hypot(p[0]-x1, p[1]-y1) if L == 0 else abs((x2-x1)*(y1-p[1]) - (x1-p[0])*(y2-y1)) / L
    i, d = max(((k, dist(p)) for k, p in enumerate(pts[1:-1], 1)), key=lambda t: t[1])
    return simplify(pts[:i+1], tol)[:-1] + simplify(pts[i:], tol) if d > tol else [pts[0], pts[-1]]

out = {"credit": "© OpenStreetMap contributors", "viewBox": [W, H], "land": [], "qibla": "", "sharq": ""}
for ft in json.load(open(sys.argv[1]))["features"]:
    g, n = ft["geometry"], ft["properties"]["shapeName"]
    for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]):
        pts = [P(q) for q in poly[0]]; xs, ys = zip(*pts)
        if max(xs) < -20 or min(xs) > W + 20 or max(ys) < -20 or min(ys) > H + 20 or max(xs) - min(xs) > 4000: continue
        d = "M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in simplify(pts)) + "Z"
        if n in ("Qibla", "Sharq"): out[n.lower()] = d
        else: out["land"].append(d)
dst = Path(__file__).resolve().parent.parent / "src/data/city.json"
dst.write_text(json.dumps(out, ensure_ascii=False)); print(dst, dst.stat().st_size, len(out["land"]))
