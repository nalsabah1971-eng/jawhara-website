#!/usr/bin/env python3
"""
Massing of Kuwait City for the 3D model, from the folder that ../../tools/city_data.py downloads.
Overture Maps 2026-12-16.0 / OpenStreetMap (ODbL). Same frame as city_map.py: 1 unit = 1 m, turned 42 degrees, bay at the top.
Heights: from the map where it has them; otherwise number of floors x 3.6; otherwise a low neutral block, marked 0 in "k".
Out: v2/public/model/city.json, v2/public/model/ground.webp (R = streets, G = sea, B = green)
"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import shape, box, Point
from shapely.ops import unary_union
from shapely.affinity import affine_transform
SRC, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
LAT0, LNG0, T, W, H = 29.3757, 47.9806, math.radians(42), 4600, 2500
KX, KY = 111320*math.cos(math.radians(LAT0)), 110850
c, s = math.cos(T), math.sin(T)
A = [KX*c, KY*s, KX*s, -KY*c, 0, 0]; A[4] = 2150-(A[0]*LNG0+A[1]*LAT0); A[5] = H/2-(A[2]*LNG0+A[3]*LAT0)
F = box(-300, -200, W+300, H+300)
def load(n):
    for f in json.loads((SRC/f"{n}.geojson").read_text())["features"]: yield affine_transform(shape(f["geometry"]), A), f["properties"]
def parts(g, k): return [g] if g.geom_type == k else [p for q in getattr(g, "geoms", []) for p in parts(q, k)]
OWN = {"al-jawhara-tower": (29.36820, 47.97014), "shaikha-tower": (29.36954, 47.97088), "downtown-tower": (29.37856, 47.99070), "salwa-tower": (29.36754, 47.97651),
       "pearl-tower-1": (29.36712, 47.96990), "pearl-tower-2": (29.36703, 47.96986), "silk-tower": (29.38383, 47.98867)}
at = {k: affine_transform(Point(b, a), A) for k, (a, b) in OWN.items()}
# Two landmarks of the skyline whose shafts the map lacks: a plain upright of the published height, for orientation only.
KNOWN = [("Al Hamra Tower", 29.37905, 47.99310, 412, 26, 4), ("Liberation Tower", 29.36824, 47.97501, 372, 9, 10)]

sea = unary_union([g.buffer(0) for g, p in load("water") if p.get("subtype") in ("ocean","sea","physical","bay") and "Polygon" in g.geom_type]).intersection(F)
out, own = [], {}
for g, p in load("building"):
    if not g.intersects(F): continue
    h = p.get("height") or (p.get("num_floors") or 0)*3.6; k = 1 if h else 0; name = ((p.get("names") or {}).get("primary") or "")
    for poly in parts(g, "Polygon"):
        if poly.area < 45: continue
        slug = next((k2 for k2 in ("al-jawhara-tower","shaikha-tower","downtown-tower","salwa-tower") if poly.buffer(3).contains(at[k2])), None)
        q = poly.simplify(1.2); xy = [round(v*2)/2 for pt in list(q.exterior.coords)[:-1] for v in pt]
        if slug: own[slug] = {"h": round(h), "p": [round(v, 1) for pt in list(poly.simplify(.3).exterior.coords)[:-1] for v in pt]}; continue
        hh = h or (7 + min(9, math.sqrt(poly.area)/6) + (hash((round(poly.centroid.x), round(poly.centroid.y))) % 5))
        d = [int(round(xy[0]*2)), int(round(xy[1]*2))]
        for i in range(2, len(xy)): d.append(int(round((xy[i]-xy[i-2])*2)))
        out.append([round(hh), *d])
for n, a, b, h, r, sides in KNOWN:
    q = affine_transform(Point(b, a), A); pt = [(q.x+r*math.cos(math.tau*(i+.5)/sides), q.y+r*math.sin(math.tau*(i+.5)/sides)) for i in range(sides)]
    xy = [round(v*2) for p in pt for v in p]; out.append([h, xy[0], xy[1], *[xy[i]-xy[i-2] for i in range(2, len(xy))]])
W2, H2 = 2048, 1184; X0, Y0, X1, Y1 = F.bounds; sx, sy = W2/(X1-X0), H2/(Y1-Y0); SS = 2
def im(): return Image.new("L", (W2*SS, H2*SS), 0)
px = lambda co: [((x-X0)*sx*SS, (y-Y0)*sy*SS) for x, y in co]
R, G, B = im(), im(), im(); dr = ImageDraw.Draw(R)
WID = {"motorway": 26, "trunk": 24, "primary": 20, "secondary": 15, "tertiary": 11, "residential": 7, "unclassified": 7, "living_street": 6}
for g, p in load("segment"):
    if p.get("subtype") == "road" and p.get("class") in WID and g.intersects(F):
        for l in parts(g.intersection(F), "LineString"): dr.line(px(l.coords), fill=255, width=max(1, round(WID[p["class"]]*sx*SS)), joint="curve")
def fill(img, g):
    d = ImageDraw.Draw(img)
    for p in parts(g, "Polygon"):
        if p.is_empty or p.area < 4: continue
        d.polygon(px(p.exterior.coords), fill=255)
        for i in p.interiors: d.polygon(px(i.coords), fill=0)
fill(G, sea)
for g, p in load("land_use"):
    if p.get("class") in ("park","garden","grass","cemetery") and "Polygon" in g.geom_type: fill(B, g.intersection(F))
o = ROOT/"public/model"; o.mkdir(parents=True, exist_ok=True)
Image.merge("RGB", [i.resize((W2, H2), Image.LANCZOS) for i in (R, G, B)]).save(o/"ground.webp", quality=86)
(o/"city.json").write_text(json.dumps({"frame": [X0, Y0, X1, Y1], "at": {k: [round(p.x, 1), round(p.y, 1)] for k, p in at.items()}, "own": own, "b": out}, separators=(",", ":")))
print(len(out), "blocks", (o/"city.json").stat().st_size, (o/"ground.webp").stat().st_size, {k: (v["h"], v["p"]) for k, v in own.items()}, at)
