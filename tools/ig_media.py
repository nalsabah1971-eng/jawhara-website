#!/usr/bin/env python3
"""
Jawhara media pipeline — Instagram footage (media/instagram/edl.json).

1. STILLS  Exact frames (or photo crops) are extracted losslessly into
           media/originals/<property>/<name>.png. They then go through the same
           Real-ESRGAN stage as every other photograph (tools/enhance.py).
2. LOOPS   Per-tower background loops: each segment is trimmed, stabilised (vid.stab,
           two-pass, gentle), denoised (hqdn3d), lightly graded and sharpened, then
           joined with short dissolves. No audio is kept.
3. FILM    The homepage film: the same treatment, hard cuts, plus chapters.json so
           the page can name the tower on screen as the film plays.

Outputs (public/media/video/): <name>-720.mp4 (H.264), <name>-720.webm (VP9),
<name>-540.mp4 (mobile), <name>-poster.webp, and src/data/video.manifest.json.

AI video super-resolution was not applied: running Real-ESRGAN on every frame of
~4 minutes of 720p footage is impractical on the CPU-only build machine and the
720p sources already match their on-screen size (portrait frames shown <= 720 CSS px wide).
"""
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "media/originals/instagram"
EDL = json.loads((ROOT / "media/instagram/edl.json").read_text())
OUT = ROOT / "public/media/video"
GRADE = "hqdn3d=1.2:1.2:3.5:3.5,eq=contrast=1.04:saturation=1.06:gamma=1.01,unsharp=5:5:0.35:5:5:0.0"

def run(*a):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)

def stills():
    for s in EDL["stills"]:
        dst = ROOT / "media/originals" / f"{s['id']}.png"
        if dst.exists(): continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        src = SRC / (s["src"] if "." in s["src"] else s["src"] + ".mp4")
        if src.suffix == ".mp4":
            run("-ss", s["t"], "-i", src, "-frames:v", "1", dst)
        else:
            im = Image.open(src).convert("RGB")
            if "crop" in s: im = im.crop(tuple(s["crop"]))
            im.save(dst)
        print("still", s["id"])

def segment(tmp: Path, i: int, src: str, a: float, b: float) -> Path:
    raw, trf, out = tmp / f"s{i}.mp4", tmp / f"s{i}.trf", tmp / f"s{i}-g.mp4"
    run("-ss", a, "-i", SRC / f"{src}.mp4", "-t", round(b - a, 3), "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", raw)
    run("-i", raw, "-vf", f"vidstabdetect=shakiness=4:accuracy=12:result={trf}", "-f", "null", "-")
    run("-i", raw, "-vf", f"vidstabtransform=input={trf}:smoothing=14:zoom=2:optzoom=0:interpol=bicubic,{GRADE},fps=30,format=yuv420p",
        "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", out)
    return out

def durations(paths):
    return [float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout) for p in paths]

def join(parts, dst, dissolve=0.0):
    if len(parts) == 1 or dissolve == 0:
        lst = dst.with_suffix(".txt"); lst.write_text("".join(f"file '{p}'\n" for p in parts))
        run("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", dst); return
    d = durations(parts); inputs = sum((["-i", p] for p in parts), []); chain, last, off = [], "[0:v]", 0.0
    for k in range(1, len(parts)):
        off += d[k - 1] - dissolve
        chain.append(f"{last}[{k}:v]xfade=transition=fade:duration={dissolve}:offset={off:.3f}[x{k}]"); last = f"[x{k}]"
    run(*inputs, "-filter_complex", ";".join(chain), "-map", last, "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", dst)

def encode(master: Path, name: str):
    OUT.mkdir(parents=True, exist_ok=True)
    run("-i", master, "-an", "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-profile:v", "high", "-crf", "23", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT / f"{name}-720.mp4")
    run("-i", master, "-an", "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", OUT / f"{name}-720.webm")
    run("-i", master, "-an", "-vf", "scale=540:960:flags=lanczos", "-c:v", "libx264", "-profile:v", "main", "-crf", "25", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT / f"{name}-540.mp4")
    run("-i", master, "-frames:v", "1", "-vf", "scale=720:1280", "-c:v", "libwebp", "-quality", "78", OUT / f"{name}-poster.webp")

def videos(only=None):
    manifest = {"loops": {}, "film": None, "intro": None, "hero": None}
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for slug, segs in EDL["loops"].items():
            if only and only != slug: continue
            parts = [segment(tmp, f"{slug}{i}", *s[:3]) for i, s in enumerate(segs)]
            if len(segs) == 1 and segs[0][3:] == ["pingpong"]:
                # one short shot: play it forward then backward, so the loop drifts with no visible seam
                rev = tmp / f"{slug}-rev.mp4"; run("-i", parts[0], "-vf", "reverse", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", rev)
                master = tmp / f"{slug}.mp4"; join([parts[0], rev], master)
            else:
                master = tmp / f"{slug}.mp4"; join(parts, master, dissolve=0.35)
            encode(master, slug)
            manifest["loops"][slug] = {"base": f"/media/video/{slug}", "duration": round(durations([master])[0], 2), "sources": sorted({EDL["posts"][s[0]]["url"] for s in segs})}
            print("loop", slug, manifest["loops"][slug]["duration"])
        if not only or only == "film":
            parts = [segment(tmp, f"film{i}", s[0], s[1], s[2]) for i, s in enumerate(EDL["film"])]
            master = tmp / "film.mp4"; join(parts, master); encode(master, "film")
            d, at, chapters = durations(parts), 0.0, []
            for s, dur in zip(EDL["film"], d):
                chapters.append({"slug": s[3], "start": round(at, 2), "end": round(at + dur, 2)}); at += dur
            manifest["film"] = {"base": "/media/video/film", "duration": round(at, 2), "chapters": chapters, "sources": sorted({EDL["posts"][s[0]]["url"] for s in EDL["film"]})}
            print("film", round(at, 2))
        for key in ("intro", "hero"):
            # Montages of aerial shots joined with short dissolves: "intro" is the opening sequence, "hero" the
            # homepage film. Chapter i starts where shot i is fully on screen (after the dissolve), so the
            # caption changes with the picture.
            if (only and only != key) or key not in EDL: continue
            X = 0.3
            parts = [segment(tmp, f"{key}{i}", s[0], s[1], s[2]) for i, s in enumerate(EDL[key])]
            master = tmp / f"{key}.mp4"; join(parts, master, dissolve=X); encode(master, key)
            d, at, chapters = durations(parts), 0.0, []
            for i, (s, dur) in enumerate(zip(EDL[key], d)):
                end = at + dur - (X if i < len(d) - 1 else 0)
                chapters.append({"slug": s[3], "start": round(at, 2), "end": round(end, 2)}); at = end
            manifest[key] = {"base": f"/media/video/{key}", "duration": round(durations([master])[0], 2), "chapters": chapters, "sources": sorted({EDL["posts"][s[0]]["url"] for s in EDL[key]})}
            print(key, manifest[key]["duration"])
    p = ROOT / "src/data/video.manifest.json"
    if only and p.exists():
        old = json.loads(p.read_text()); old["loops"].update(manifest["loops"]); manifest["film"] = manifest["film"] or old.get("film"); manifest["intro"] = manifest["intro"] or old.get("intro"); manifest["hero"] = manifest["hero"] or old.get("hero"); manifest = {**old, **manifest, "loops": old["loops"]}
    p.write_text(json.dumps(manifest, indent=2))

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--stills-only", action="store_true"); ap.add_argument("--only"); a = ap.parse_args()
    if not shutil.which("ffmpeg"): sys.exit("ffmpeg is required")
    stills()
    if not a.stills_only: videos(a.only)
