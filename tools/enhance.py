#!/usr/bin/env python3
"""
Jawhara media pipeline — stage 1: AI enhancement.

Reads   media/originals/<property>/<asset>.(png|jpeg)   (never modified)
Writes  media/enhanced/<property>/<asset>.png           (lossless masters)

What actually happens to each photograph:
  1. Real-ESRGAN super-resolution (realesr-general-x4v3, SRVGGNetCompact) at 4x,
     blended 50/50 with its "wdn" denoise twin (DNI) to remove JPEG artefacts and
     noise without the over-smoothed look.
  2. Lanczos down-sampling of the 4x result to a master whose long edge is <= 4320px
     (super-sampling: cleaner edges than a direct 2x model).
  3. A conservative, global colour grade (levels, soft contrast curve, slight
     vibrance, mild unsharp mask). Nothing is generated, in-painted or re-drawn:
     the model is a restoration network, not a diffusion model, so it cannot add
     floors, windows or landmarks.

Usage:  python3 tools/enhance.py --models <dir with the two .pth files>
Weights: https://github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.5.0
"""
import argparse, json, sys, time
from pathlib import Path
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, DST = ROOT / "media/originals", ROOT / "media/enhanced"
MAX_EDGE = 4320

class SRVGGNetCompact(nn.Module):
    def __init__(self, nf=64, nconv=32, scale=4):
        super().__init__()
        self.scale = scale
        body = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nconv):
            body += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        body.append(nn.Conv2d(nf, 3 * scale * scale, 3, 1, 1))
        self.body = nn.ModuleList(body)
        self.up = nn.PixelShuffle(scale)
    def forward(self, x):
        out = x
        for m in self.body: out = m(out)
        return self.up(out) + F.interpolate(x, scale_factor=self.scale, mode="nearest")

def load_model(models: Path, denoise=0.5):
    a = torch.load(models / "realesr-general-x4v3.pth", map_location="cpu")["params"]
    b = torch.load(models / "realesr-general-wdn-x4v3.pth", map_location="cpu")["params"]
    sd = {k: denoise * a[k] + (1 - denoise) * b[k] for k in a}
    net = SRVGGNetCompact(); net.load_state_dict(sd, strict=True); net.eval()
    return net

@torch.no_grad()
def upscale(net, img: np.ndarray, tile=480, pad=16) -> np.ndarray:
    h, w, _ = img.shape
    x = torch.from_numpy(img).permute(2, 0, 1).unsqueeze(0).float() / 255.0
    out = torch.zeros(1, 3, h * 4, w * 4)
    for y0 in range(0, h, tile):
        for x0 in range(0, w, tile):
            y1, x1 = min(y0 + tile, h), min(x0 + tile, w)
            py0, px0, py1, px1 = max(y0 - pad, 0), max(x0 - pad, 0), min(y1 + pad, h), min(x1 + pad, w)
            o = net(x[:, :, py0:py1, px0:px1])
            out[:, :, y0*4:y1*4, x0*4:x1*4] = o[:, :, (y0-py0)*4:(y0-py0)*4+(y1-y0)*4, (x0-px0)*4:(x0-px0)*4+(x1-x0)*4]
    return (out.clamp(0, 1)[0].permute(1, 2, 0).numpy() * 255 + 0.5).astype(np.uint8)

def grade(im: Image.Image, strength=0.6) -> Image.Image:
    a = np.asarray(im).astype(np.float32) / 255.0
    lum = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lo, hi = np.percentile(lum, 0.4), np.percentile(lum, 99.7)
    lo, hi = lo * strength, 1 - (1 - hi) * strength          # partial levels stretch
    a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1)
    s = a * a * (3 - 2 * a)                                   # smoothstep S-curve
    a = a * 0.82 + s * 0.18
    lum = (a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))[..., None]
    sat = np.abs(a - lum).max(axis=2, keepdims=True)
    a = lum + (a - lum) * (1 + 0.10 * (1 - sat))             # vibrance: lift muted colours only
    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=45, threshold=2))

def prepare(path: Path):
    """Returns list of (name, RGB image) — handles source-specific cropping."""
    im = Image.open(path)
    stem = path.stem
    if stem == "poster-profile-cover":       # drop the baked-in drop shadow frame
        alpha = np.asarray(im.split()[-1]); ys, xs = np.where(alpha > 250)
        im = im.crop((xs.min() + 4, ys.min() + 4, xs.max() - 3, ys.max() - 3))
    if im.mode == "RGBA":
        box = im.getbbox(); im = im.crop(box)
        bg = Image.new("RGB", im.size, (0, 0, 0)); bg.paste(im, mask=im.split()[-1]); im = bg
    im = im.convert("RGB")
    if stem == "interior-reception":          # trim the rounded-corner mask edge
        im = im.crop((6, 6, im.width - 6, im.height - 6))
    if stem == "portfolio-collage":           # identity of each tile established by visible signage
        xs, ys = [0, 592, 1287, im.width], [0, 1038, im.height]
        names = [["downtown-tower/collage-terrace-signage", "silk-tower/collage-crown-signage", "shaikha-tower/collage-crown-signage"],
                 ["salwa-tower/collage-aerial-signage", "pearl-towers/collage-aerial-signage", "kuwait-city/qibla-dome-tower"]]
        g = 4
        return [(names[r][c], im.crop((xs[c] + g, ys[r] + g, xs[c+1] - g, ys[r+1] - g))) for r in range(2) for c in range(3)]
    return [(f"{path.parent.name}/{stem}", im)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--models", required=True); ap.add_argument("--only"); ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    torch.set_num_threads(4)
    net = load_model(Path(args.models))
    report = []
    for path in sorted(SRC.rglob("*")):
        if path.suffix.lower() not in (".png", ".jpeg", ".jpg") or path.parent.name in ("branding", "instagram"): continue
        if args.only and args.only not in str(path): continue
        for name, im in prepare(path):
            out = DST / f"{name}.png"
            if out.exists() and not args.force and out.stat().st_mtime >= path.stat().st_mtime:
                prev = DST / "enhance-report.json"
                old = {r["id"]: r for r in json.loads(prev.read_text())} if prev.exists() else {}
                if name in old: report.append(old[name]); continue
            t = time.time()
            sr = Image.fromarray(upscale(net, np.asarray(im)))
            k = min(1.0, MAX_EDGE / max(sr.size))
            if k < 1: sr = sr.resize((round(sr.width * k), round(sr.height * k)), Image.LANCZOS)
            sr = grade(sr)
            out.parent.mkdir(parents=True, exist_ok=True); sr.save(out, optimize=False, compress_level=3)
            report.append(dict(id=name, source=str(path.relative_to(ROOT)), sourceSize=list(im.size), enhancedSize=list(sr.size),
                               process=["real-esrgan general-x4v3 (dni 0.5) 4x", f"lanczos supersample x{k:.2f}", "global grade", "unsharp"]))
            print(f"{name}: {im.size} -> {sr.size} in {time.time()-t:.0f}s", flush=True)
    dst = DST / "enhance-report.json"  # --only keeps the entries of every other picture
    kept = {r["id"]: r for r in json.loads(dst.read_text())} if dst.exists() else {}
    dst.write_text(json.dumps(list({**kept, **{r["id"]: r for r in report}}.values()), indent=2))

if __name__ == "__main__":
    sys.exit(main())
