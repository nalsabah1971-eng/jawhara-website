#!/usr/bin/env python3
"""
The plan of Kuwait City: every building, street and the coastline, from open map data
(Overture Maps 2026-12-16.0, which includes OpenStreetMap; ODbL: © OpenStreetMap contributors, Overture Maps Foundation).
The plan is turned 42° so that the line from Al-Qibla to Sharq lies level and Kuwait Bay lies along the top.
Input:  a folder with building/segment/water/land_use .geojson (tools/city_data.py downloads them)
Output: public/media/map/plan.svg   1 unit = 1 metre, origin at the top left
        src/data/city.json          size, and the position of every tower, landmark and street name in the same units
"""
import json, math, sys
from pathlib import Path
from shapely.geometry import shape, box, Point
from shapely.ops import unary_union
from shapely.affinity import affine_transform
SRC, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
LAT0, LNG0, TURN, W, H = 29.3757, 47.9806, math.radians(42), 4600, 2500
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110850
c, s = math.cos(TURN), math.sin(TURN)
# x east, y north (m) -> turned clockwise, y down, origin top left
A = [KX*c, KY*s, KX*s, -KY*c, 0, 0]
A[4] = 2150 - (A[0]*LNG0 + A[1]*LAT0); A[5] = H/2 - (A[2]*LNG0 + A[3]*LAT0)
FRAME = box(0, 0, W, H)
def load(n):
    for f in json.loads((SRC / f"{n}.geojson").read_text())["features"]:
        yield affine_transform(shape(f["geometry"]), A), f["properties"]
def at(lat, lng): p = affine_transform(Point(lng, lat), A); return [round(p.x), round(p.y)]
def polys(g):
    if g.is_empty: return []
    return [g] if g.geom_type == "Polygon" else [p for q in getattr(g, "geoms", []) for p in polys(q)]
def lines(g):
    if g.is_empty: return []
    return [g] if g.geom_type == "LineString" else [p for q in getattr(g, "geoms", []) for p in lines(q)]
def d(coords, close=True):
    pts = [(round(x), round(y)) for x, y in coords]; out = f"M{pts[0][0]} {pts[0][1]}"; p = pts[0]
    for q in pts[1:-1] if close else pts[1:]:
        if q != p: out += f"l{q[0]-p[0]} {q[1]-p[1]}".replace(" -", "-"); p = q
    return out + ("z" if close else "")
def area(gs, tol, least=0): return "".join(d(r.coords) for g in gs for p in polys(g.simplify(tol)) if p.area > least for r in [p.exterior, *p.interiors])

TOWERS = {  # lat, lng, how the position is known
  "al-jawhara-tower": (29.36820, 47.97014, "building"), "shaikha-tower": (29.36954, 47.97088, "building"),
  "downtown-tower": (29.37856, 47.99070, "building"), "salwa-tower": (29.36754, 47.97651, "building"),
  "pearl-tower-1": (29.36712, 47.96990, "street"), "pearl-tower-2": (29.36703, 47.96986, "street"), "silk-tower": (29.38383, 47.98867, "street"),
}
MARKS = json.loads((ROOT / "tools/city_marks.json").read_text())

def street(m):
    """Name lies on its own street: nearest point of the named road, turned to run along it."""
    here = affine_transform(Point(m["near"][1], m["near"][0]), A)
    ln = min((l for g, p in load("segment") if ((p.get("names") or {}).get("primary") or "") == m["road"] for l in lines(g)), key=here.distance)
    k = ln.project(here); a, b = ln.interpolate(max(0, k - 25)), ln.interpolate(min(ln.length, k + 25)); q = ln.interpolate(k)
    t = math.degrees(math.atan2(b.y - a.y, b.x - a.x)); t = t - 180 if t > 90 else t + 180 if t < -90 else t
    return {"name": m["name"], "at": [round(q.x), round(q.y)], "turn": round(t)}

sea = unary_union([g.buffer(0) for g, p in load("water") if p.get("subtype") in ("ocean", "sea", "physical", "bay") and "Polygon" in g.geom_type]).intersection(FRAME)
green = [g.intersection(FRAME) for g, p in load("land_use") if p.get("class") in ("park", "garden", "grass", "cemetery") and "Polygon" in g.geom_type]
WIDTH = {"motorway": 26, "trunk": 24, "primary": 20, "secondary": 15, "tertiary": 11, "residential": 7, "unclassified": 7, "living_street": 6}
roads = {}
for g, p in load("segment"):
    if p.get("subtype") == "road" and p.get("class") in WIDTH and g.intersects(FRAME):
        roads.setdefault(WIDTH[p["class"]], []).extend(lines(g.intersection(FRAME).simplify(1.5)))
own, rest = {}, []
for g, p in load("building"):
    if not g.intersects(FRAME): continue
    slug = next((k for k, (la, ln, how) in TOWERS.items() if how == "building" and g.buffer(3).contains(affine_transform(Point(ln, la), A))), None)
    if slug: own[slug] = area([g], .4)
    else: rest.append(g.intersection(FRAME))
tall = [g for g in rest]
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">', f'<path fill="#571517" d="M0 0h{W}v{H}H0z"/>',
       f'<path fill="#4f1214" d="{area(green, 2, 300)}"/>']
for w, ls in sorted(roads.items()):
    svg.append(f'<path fill="none" stroke="#451012" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" d="{"".join(d(l.coords, False) for l in ls)}"/>')
svg += [f'<path fill="#260a0b" fill-rule="evenodd" d="{area([sea], 1.5)}"/>', f'<path fill="#6b2220" fill-rule="evenodd" d="{area(rest, 1, 50)}"/>', "</svg>"]
out = ROOT / "public/media/map"; out.mkdir(parents=True, exist_ok=True); (out / "plan.svg").write_text("".join(svg))
(ROOT / "src/data/city.json").write_text(json.dumps({"w": W, "h": H,
  "towers": {k: {"at": at(la, ln), "exact": how == "building", "shape": own.get(k, "")} for k, (la, ln, how) in TOWERS.items()},
  "landmarks": [{"name": m["name"], "at": at(*m["at"]), "left": m.get("left", False)} for m in MARKS["landmarks"]],
  "streets": [street(m) for m in MARKS["streets"]]}, ensure_ascii=False, indent=1))
print({k: at(a, b) for k, (a, b, _) in TOWERS.items()}, list(own), (out / "plan.svg").stat().st_size, sea.area/1e6)
