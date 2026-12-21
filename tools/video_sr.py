#!/usr/bin/env python3
"""
Jawhara media pipeline: AI super-resolution for video.

Every frame of a (stabilised, ungraded) 720x1280 clip goes through the same Real-ESRGAN network as the
photographs (realesr-general-x4v3 blended 50/50 with its denoising twin, see tools/enhance.py). The 4x
result (2880x5120) is downsampled with an anti-aliased bicubic filter to a 1080x1920 master. The network is a
restoration model, not a generative one: it sharpens and cleans what is in the frame and cannot add floors,
windows or landmarks. Inference runs in bfloat16 on the CPU (AMX), which matches float32 output to within a
fraction of one 8-bit level on a test frame and is about 4x faster.
"""
import subprocess, sys, time
from pathlib import Path
import numpy as np, torch, torch.nn.functional as F

sys.path.insert(0, str(Path(__file__).resolve().parent))
from enhance import load_model  # noqa: E402

W, H = 1080, 1920
_net = None

def net(models: Path):
    global _net
    if _net is None:
        torch.set_num_threads(4)
        _net = load_model(models).to(memory_format=torch.channels_last)
    return _net

def probe(src: Path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,r_frame_rate",
                          "-of", "csv=p=0", str(src)], capture_output=True, text=True).stdout.strip().split(",")
    return int(out[0]), int(out[1]), out[2]

@torch.inference_mode()
def sr_clip(src: Path, dst: Path, models: Path):
    m = net(models)
    w, h, rate = probe(src)
    dec = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", str(src), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    dst.parent.mkdir(parents=True, exist_ok=True)
    enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", rate, "-i", "-",
                            "-an", "-c:v", "libx264", "-crf", "10", "-preset", "medium", "-pix_fmt", "yuv420p", str(dst)], stdin=subprocess.PIPE)
    n, t0 = 0, time.time()
    while True:
        buf = dec.stdout.read(w * h * 3)
        if len(buf) < w * h * 3: break
        x = torch.frombuffer(bytearray(buf), dtype=torch.uint8).view(h, w, 3).permute(2, 0, 1)[None].float().div(255)
        with torch.autocast("cpu", dtype=torch.bfloat16):
            y = m(x.contiguous(memory_format=torch.channels_last))
        y = F.interpolate(y.float(), size=(H, W), mode="bicubic", antialias=True, align_corners=False)
        enc.stdin.write((y.clamp(0, 1)[0].permute(1, 2, 0).mul(255).add(0.5).to(torch.uint8)).numpy().tobytes())
        n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    if enc.returncode or n == 0: sys.exit(f"video SR failed for {src}")
    print(f"  sr {dst.name}: {n} frames in {time.time() - t0:.0f}s", flush=True)
    return dst
