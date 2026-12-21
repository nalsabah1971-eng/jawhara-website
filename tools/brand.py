#!/usr/bin/env python3
"""Brand assets from the profile logo: AI-upscaled lockup, keyed transparent versions, and an alpha mask of the feather mark."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from enhance import load_model, upscale, ROOT

net = load_model(Path(sys.argv[1]))
im = Image.open(ROOT / "media/originals/branding/logo-lockup.png").convert("RGBA")
bg = Image.new("RGB", im.size, (232, 228, 216)); bg.paste(im, mask=im.split()[-1])
sr = upscale(net, np.asarray(bg)).astype(np.float32)                      # 4x
paper = np.array([232, 228, 216], np.float32)
dist = np.abs(sr - paper).max(axis=2)
alpha = np.clip((dist - 10) / 38, 0, 1)
# un-premultiply against the paper colour so edges stay gold, not grey
rgb = np.clip((sr - paper * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 1e-3), 0, 255)
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
out = ROOT / "public/brand"; out.mkdir(parents=True, exist_ok=True)
full = Image.fromarray(rgba)
ys, xs = np.where(alpha > 0.1)
full = full.crop((xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8))
full.save(out / "lockup.png")
# the feather mark = everything above the wordmark: find the first empty row band below the mark
a = np.asarray(full)[..., 3]
rows = (a > 40).sum(axis=1)
gap = next(y for y in range(int(len(rows) * 0.4), len(rows)) if rows[y] == 0)
mark = full.crop((0, 0, full.width, gap))
mxs = np.where((np.asarray(mark)[..., 3] > 25).any(axis=0))[0]
mark = mark.crop((mxs.min() - 6, 0, mxs.max() + 6, mark.height))
mark.save(out / "mark.png")
m = Image.new("RGBA", mark.size, (255, 255, 255, 0)); m.putalpha(mark.split()[-1]); m.save(out / "mark-mask.png")
for name, size in (("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)):
    c = Image.new("RGB", (size, size), (11, 22, 38)); k = size * 0.7 / mark.height
    mm = mark.resize((round(mark.width * k), round(mark.height * k)), Image.LANCZOS)
    c.paste(mm, ((size - mm.width) // 2, (size - mm.height) // 2), mm); c.save(out / name)
print("brand:", full.size, mark.size)
