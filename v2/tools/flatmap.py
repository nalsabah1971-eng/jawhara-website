"""The flat map shown where the 3D model cannot run: public/stills/plan.webp, from public/model/."""
import json, numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
M = Path(__file__).parent.parent / "public"; d = json.loads((M / "model/city.json").read_text()); x0, y0, x1, y1 = d["frame"]; K = 0.42
W, H = int((x1 - x0) * K), int((y1 - y0) * K); m = np.asarray(Image.open(M / "model/ground.webp").convert("RGB").resize((W, H)), float) / 255
c = np.array([221, 216, 205.]) * np.ones((H, W, 1))
for ch, col, k in ((2, (201, 205, 182), .8), (0, (188, 184, 175), .95), (1, (112, 151, 160), 1)): a = (m[..., ch:ch + 1] * k); c = c * (1 - a) + np.array(col, float) * a
im = Image.fromarray(c.astype("uint8")); dr = ImageDraw.Draw(im)
def poly(p, fill): dr.polygon([((x - x0) * K, (y - y0) * K) for x, y in p], fill=fill)
for r in d["b"]:
    x, y = r[1] / 2, r[2] / 2; p = [(x, y)]
    for i in range(3, len(r), 2): x += r[i] / 2; y += r[i + 1] / 2; p.append((x, y))
    if len(p) > 2: poly([(a + 5, b + 6) for a, b in p], (170, 166, 157)); poly(p, (240, 236, 228))
for o in d["own"].values(): poly(list(zip(o["p"][::2], o["p"][1::2])), (31, 106, 134))
im.save(M / "stills/plan.webp", quality=78, method=6)
