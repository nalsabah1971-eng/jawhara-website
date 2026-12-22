"""The flat map shown where the 3D model cannot run: public/stills/plan.webp, from public/model/."""
import json, numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
M = Path(__file__).parent.parent / "public"; d = json.loads((M / "model/city.json").read_text()); x0, y0, x1, y1 = d["frame"]; K = 0.42
W, H = int((x1 - x0) * K), int((y1 - y0) * K); m = np.asarray(Image.open(M / "model/ground.webp").convert("RGB").resize((W, H)), float) / 255
c = np.array([226, 210, 180.]) * np.ones((H, W, 1))
for ch, col, k in ((2, (140, 172, 108), .92), (0, (150, 148, 146), .9), (1, (72, 168, 184), 1)): a = (m[..., ch:ch + 1] * k); c = c * (1 - a) + np.array(col, float) * a
im = Image.fromarray(c.astype("uint8")); dr = ImageDraw.Draw(im)
def poly(p, fill): dr.polygon([((x - x0) * K, (y - y0) * K) for x, y in p], fill=fill)
for n, r in enumerate(d["b"]):
    x, y = r[1] / 2, r[2] / 2; p = [(x, y)]
    for i in range(3, len(r), 2): x += r[i] / 2; y += r[i + 1] / 2; p.append((x, y))
    if len(p) > 2: poly([(a + 5, b + 6) for a, b in p], (178, 160, 130)); poly(p, ((246, 241, 230), (236, 222, 194), (250, 248, 243), (222, 198, 162), (150, 182, 202))[n * 7 % 5 if r[0] > 20 else n * 7 % 4])
for o in d["own"].values(): poly(list(zip(o["p"][::2], o["p"][1::2])), (36, 89, 166))
im.save(M / "stills/plan.webp", quality=78, method=6)
