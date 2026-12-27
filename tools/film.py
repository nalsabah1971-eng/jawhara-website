#!/usr/bin/env python3
"""
The films: one for the homepage (every tower in turn) and one for each tower's own row of photographs.
Takes come from the company's public Instagram reels (media/instagram/edl.json), steadied and restored by tools/video_sr.py into media/enhanced/video.
A tower's own film is in colour, like its page; in the homepage film the takes outside are printed in black and white, like the rows of towers, and rooms stay in colour. 30 fps footage plays at 24: every frame is an original one and the
camera moves a quarter slower. Silk Tower has no reel: its film is a slow move over three of its photographs.
    python3 tools/film.py --models <dir>      -> public/media/video/<name>-1080.mp4, -720.mp4, -poster.webp and src/data/film.json
"""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parent.parent; SRC, SR, OUT = ROOT / "media/originals/instagram", ROOT / "media/enhanced/video", ROOT / "public/media/video"
J, H, D, P, I, C, W = "DHq-LQjM6j2", "DJFNbcAMwtB", "DIwRw_OsGfz", "DIHOxgBsBV0", "DIWeD_9sicK", "DHTt4wMsi2A", "DQreUZmjKNi"
IN = True  # a room: colour
SILK = [("silk-tower/photo-crown", 1.0, 1.14, .5, .3), ("silk-tower/photo-curves", 1.12, 1.0, .36, .3), ("silk-tower/photo-corner", 1.0, 1.1, .56, .3)]
# tower: takes (reel, from, to[, a room]); the homepage film takes the ones named in HOME
FILMS = {
    "al-jawhara-tower": [(J, .1, 2.2), (J, 2.55, 4.55), (J, 11.95, 14.45, IN)],
    "shaikha-tower": [(H, 30.15, 32.45), (H, .05, 1.75), (H, 3.45, 5.5), (H, 27.5, 29.6)],
    "downtown-tower": [(D, 17.0, 18.3), (D, 27.05, 29.25)],
    "pearl-tower-1": [(I, 23.3, 24.85), (P, 1.95, 3.65, IN), (P, 11.15, 12.95, IN), (P, .05, 1.85)],
    "pearl-tower-2": [(C, 24.4, 28.35), (P, 29.25, 31.3), (C, .05, 1.3)],
    "silk-tower": SILK,
    "salwa-tower": [(W, 1.1, 2.3), (W, 34.6, 37.0), (W, 27.5, 30.2, IN), (W, 2.95, 4.05)],
}
HOME = {"al-jawhara-tower": (0, 1), "shaikha-tower": (0, 1), "downtown-tower": (0, 1), "pearl-tower-1": (0, 1, 2), "pearl-tower-2": (0,), "silk-tower": (0, 1), "salwa-tower": (0, 1, 2)}
X, FPS, SIZE = .4, 24, (1080, 1920)
PRINT = "colorchannelmixer=.62:.36:.02:0:.62:.36:.02:0:.62:.36:.02:0,curves=all='0/0 .06/.02 .3/.25 .62/.64 .92/.98 1/1',lutrgb=r='18+val*220/255':g='18+val*217/255':b='17+val*211/255'"

ROOM, DAY = 'eq=contrast=1.04:saturation=1.04:gamma=1.04', 'eq=contrast=1.04:saturation=.92:gamma=1.03'

def run(*a):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)
length = lambda p: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)
X264 = ("-an", "-c:v", "libx264", "-pix_fmt", "yuv420p")

def restored(reel, a, b, tmp):
    f = SR / f"{reel}_{a}_{b}.mp4"
    if not f.exists():
        from video_sr import sr_clip
        raw, trf, still = tmp / "raw.mp4", tmp / "t.trf", tmp / "still.mp4"
        run("-ss", a, "-i", SRC / f"{reel}.mp4", "-t", round(b - a, 3), *X264, "-crf", 10, raw); run("-i", raw, "-vf", f"vidstabdetect=shakiness=4:accuracy=12:result={trf}", "-f", "null", "-")
        run("-i", raw, "-vf", f"vidstabtransform=input={trf}:smoothing=14:zoom=2:optzoom=0:interpol=bicubic", *X264, "-crf", 10, still); sr_clip(still, f, MODELS)
    return f

def moving(shot, out, look):
    """A slow, even move over a photograph: drawn in floating point, so that nothing trembles."""
    import cv2, numpy as np
    name, z0, z1, x, y = shot; im = cv2.imread(str(next(f for d in ("colour", "natural") if (f := ROOT / f"media/{d}/{name}.jpg").exists()))); h, w = im.shape[:2]; n = int(3.4 * FPS); k = max(SIZE[0] / w, SIZE[1] / h)
    if k < .8: im = cv2.resize(im, None, fx=k * 1.3, fy=k * 1.3, interpolation=cv2.INTER_AREA); h, w = im.shape[:2]; k = max(SIZE[0] / w, SIZE[1] / h)
    enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{SIZE[0]}x{SIZE[1]}", "-r", str(FPS), "-i", "-", "-vf", look, *X264, "-crf", "10", str(out)], stdin=subprocess.PIPE)
    for i in range(n):
        s = k * (z0 + (z1 - z0) * i / (n - 1)); M = np.float32([[s, 0, (SIZE[0] - w * s) * x], [0, s, (SIZE[1] - h * s) * y]]); enc.stdin.write(cv2.warpAffine(im, M, SIZE, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).tobytes())
    enc.stdin.close(); enc.wait()

def take(t, out, tmp, look):
    if t in SILK: return moving(t, out, look if look == PRINT else 'null')
    run("-i", restored(*t[:3], tmp), "-vf", f"hqdn3d=.8:.8:3:3,{ROOM if len(t) > 3 else look},setpts=PTS*30/{FPS},fps={FPS}", *X264, "-crf", 10, out)

def join(parts, name):
    """Dissolves the takes into each other and writes the files for the web. Returns the length and where each take has fully arrived."""
    d = [length(p) for p in parts]; at, off, last, chain = [0], 0, "[0:v]", []
    for k in range(1, len(parts)): off += d[k - 1] - X; chain.append(f"{last}[{k}:v]xfade=transition=fade:duration={X}:offset={off:.3f}[x{k}]"); last = f"[x{k}]"; at.append(off + X)
    src = sum((["-i", p] for p in parts), []); OUT.mkdir(parents=True, exist_ok=True)
    for w, h, crf in ((1080, 1920, 26), (720, 1280, 25)):
        run(*src, "-filter_complex", ";".join([*chain, f"{last}scale={w}:{h}:flags=lanczos,format=yuv420p[v]"]), "-map", "[v]", "-an", "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", crf, "-g", 48, "-movflags", "+faststart", OUT / f"{name}-{w}.mp4")
    run("-i", OUT / f"{name}-1080.mp4", "-frames:v", 1, "-vf", "scale=720:-2:flags=lanczos", "-c:v", "libwebp", "-quality", 80, OUT / f"{name}-poster.webp")
    return round(sum(d) - X * (len(d) - 1), 2), at

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--models", required=True); ap.add_argument("--restore", action="store_true", help="only the slow step: restore the takes"); o = ap.parse_args(); MODELS = Path(o.models)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        if o.restore:
            for ts in FILMS.values():
                for x in ts: x in SILK or restored(*x[:3], tmp)
            sys.exit()
        parts = {}
        for slug, ts in FILMS.items(): parts[slug] = [tmp / f"{slug}{i}.mp4" for i in range(len(ts))]; [take(x, p, tmp, DAY) for x, p in zip(ts, parts[slug])]
        own = {slug: join(ps, slug)[0] for slug, ps in parts.items()}
        order = [(slug, tmp / f"home-{slug}{i}.mp4") for slug, use in HOME.items() for i in use]
        for slug, use in HOME.items():
            for i in use: take(FILMS[slug][i], tmp / f"home-{slug}{i}.mp4", tmp, PRINT); whole, at = join([p for _, p in order], "towers")
        chapters = {}
        for (slug, _), a in zip(order, at): chapters.setdefault(slug, round(a, 2))
        (ROOT / "src/data/film.json").write_text(json.dumps({"length": whole, "chapters": [{"slug": s, "at": a} for s, a in chapters.items()], "own": own}, indent=1) + "\n"); print(whole, chapters, own)
