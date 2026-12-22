#!/usr/bin/env python3
"""
The homepage film: only the aerial takes, from the clips already on the site (public/media/video/<name>-1080.mp4).
30 fps footage is played at 24 fps, so every frame is an original one and the camera moves a quarter slower; takes dissolve.
Also measures the colour at the left edge of each take: the section behind the film takes that colour (components/Film.tsx).
"""
import json, subprocess
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent; V = ROOT / "public/media/video"
TAKES = [("al-jawhara-aerial", "al-jawhara-tower", 0, 3.75), ("pearl-tower-2", "pearl-tower-2", 1.1, 4.45), ("shaikha-tower", "shaikha-tower", 1.65, 5.3),
         ("salwa-tower", "salwa-tower", 0, 1.8), ("downtown-tower", "downtown-tower", 0, 1.35), ("pearl-tower-2", "pearl-tower-1", 5.05, 6.5)]
X, K = 0.6, 30 / 24
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)
ins, f, chapters, t = [], [], [], 0.0
for i, (src, slug, a, b) in enumerate(TAKES):
    ins += ["-ss", a, "-t", b - a, "-i", V / f"{src}-1080.mp4"]
    f.append(f"[{i}:v]setpts={K}*(PTS-STARTPTS),fps=24,eq=saturation=0.92:contrast=1.02,format=yuv420p,settb=AVTB[v{i}]")
    d = (b - a) * K
    chapters.append(dict(slug=slug, start=round(t + (X / 2 if i else 0), 2), end=round(t + d - (X / 2 if i < len(TAKES) - 1 else 0), 2)))
    if i: f.append(f"[{'x' + str(i-1) if i > 1 else 'v0'}][v{i}]xfade=transition=fade:duration={X}:offset={t:.3f}[x{i}]")
    t += d - X
total = t + X
run(*ins, "-filter_complex", ";".join(f), "-map", f"[x{len(TAKES)-1}]", "-an", "-c:v", "libx264", "-crf", 12, "-preset", "fast", "/tmp/film-master.mp4")
for w, crf in ((1080, 21), (720, 22), (540, 24)):
    run("-i", "/tmp/film-master.mp4", "-vf", f"scale={w}:-2:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", crf, "-pix_fmt", "yuv420p", "-movflags", "+faststart", V / f"film-{w}.mp4")
for w in (1080, 720):
    run("-i", "/tmp/film-master.mp4", "-vf", f"scale={w}:-2:flags=lanczos", "-c:v", "libvpx-vp9", "-crf", 31, "-b:v", 0, "-row-mt", 1, "-cpu-used", 3, V / f"film-{w}.webm")
run("-ss", 0.2, "-i", "/tmp/film-master.mp4", "-frames:v", 1, "-c:v", "libwebp", "-quality", 84, V / "film-poster.webp")
for c in chapters:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str((c["start"] + c["end"]) / 2), "-i", "/tmp/film-master.mp4", "-frames:v", "1", "-vf", "scale=108:192", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(192, 108, 3)
    c["edge"] = ["#%02x%02x%02x" % tuple(np.median(a[r0:r1, :12].reshape(-1, 3), axis=0).astype(int)) for r0, r1 in ((0, 48), (72, 120), (150, 192))]
m = ROOT / "src/data/video.manifest.json"; j = json.loads(m.read_text())
j["film"] = {**j["film"], "duration": round(total, 2), "chapters": chapters, "sources": sorted({s for x in TAKES for s in j["loops"][x[0]]["sources"]})}
m.write_text(json.dumps(j, indent=1, ensure_ascii=False)); print(total, json.dumps(chapters))
