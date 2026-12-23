#!/usr/bin/env python3
"""
The photographs as they were taken: media/originals + media/enhanced -> media/natural/<id>.jpg, then `npm run media`.
Colour, light and contrast come from the original file, untouched. Only the finest detail (edges, joints between panes) borrows
40% from the super-resolution master of tools/enhance.py, so that a picture shown larger than its file stays clean without looking drawn.
Usage:  python3 tools/natural.py [part of an id …]      rebuilds what is out of date, or every id that matches
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from enhance import prepare, ROOT, SRC, DST
OUT, DETAIL, RADIUS = ROOT / "media/natural", 0.4, 5
f = lambda im: np.asarray(im, "f4")
blur = lambda im: f(im.filter(ImageFilter.GaussianBlur(RADIUS)))

def build(job):
    path, only = job
    for name, im in prepare(path):
        master, out = DST / f"{name}.png", OUT / f"{name}.jpg"
        if not master.exists() or (only and not any(o in name for o in only)): continue
        if not only and out.exists() and out.stat().st_mtime > max(master.stat().st_mtime, path.stat().st_mtime): continue
        size = (im.width * 2, im.height * 2)
        o, e = im.resize(size, Image.LANCZOS), Image.open(master).convert("RGB").resize(size, Image.LANCZOS)
        low = blur(o); a = low + (1 - DETAIL) * (f(o) - low) + DETAIL * (f(e) - blur(e))
        out.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(np.clip(a + .5, 0, 255).astype("uint8")).save(out, quality=95, subsampling=0); print(name, size, flush=True)

if __name__ == "__main__":
    jobs = [(p, sys.argv[1:]) for p in sorted(SRC.rglob("*")) if p.suffix.lower() in (".png", ".jpeg", ".jpg") and p.parent.name not in ("branding", "instagram")]
    with ProcessPoolExecutor(4) as ex: list(ex.map(build, jobs))
