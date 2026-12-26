#!/usr/bin/env python3
"""
Photographs supplied by Jawhara in December 2026 (one Word file per tower).
Copies the chosen pictures into media/originals/<tower>/photo-*.jpg, trimmed only where the file carries something
that is not the scene: a logo watermark, a video player's button, a letting banner with old telephone numbers.
Usage: python3 tools/client_photos.py <dir with Jawhara_Tower/image1.jpeg …>   then tools/enhance.py and npm run media
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps
SRC, DST = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / "media/originals"
# id: (file, left, top, right, bottom) as fractions kept
PICK = {  # downtown-tower/photo-whole came on its own, as sent; silk-tower/photo-crown is the lower middle part of general/portfolio-collage
  "al-jawhara-tower/photo-avenue": ("Jawhara_Tower/image10", 0, 0, .765, 1),
  "al-jawhara-tower/photo-palm": ("Jawhara_Tower/image2", .12, 0, .765, 1),
  "al-jawhara-tower/photo-street": ("Jawhara_Tower/image1", 0, 0, 1, .9),
  "al-jawhara-tower/photo-corner": ("Jawhara_Tower/image5", .07, 0, 1, 1),
  "al-jawhara-tower/photo-terrace": ("Jawhara_Tower/image4", 0, 0, 1, 1),
  "shaikha-tower/photo-skyline": ("Shaikha_Tower/image2", 0, 0, 1, .995),
  "shaikha-tower/photo-crowns": ("Shaikha_Tower/image5", 0, .01, 1, .99),
  "shaikha-tower/photo-white-face": ("Shaikha_Tower/image6", .02, .01, .98, .99),
  "shaikha-tower/photo-evening": ("Shaikha_Tower/image4", 0, 0, 1, .855),
  "shaikha-tower/photo-twins": ("Shaikha_Tower/image7", 0, 0, 1, .985),
  "downtown-tower/photo-rooftop": ("Downtown_Tower/image1", 0, 0, 1, .89),
  "downtown-tower/photo-front": ("Downtown_Tower/image3", 0, 0, 1, 1),
  "downtown-tower/photo-gulf": ("Downtown_Tower/image4", 0, 0, 1, 1),
  "downtown-tower/photo-arrival": ("Downtown_Tower/image5", 0, 0, 1, 1),
  "pearl-towers/photo-avenue": ("Perl/image1", .1, 0, 1, 1),
  "pearl-towers/photo-dusk": ("Perl/image2", 0, 0, 1, .735),
  "silk-tower/photo-curves": ("Silk_Tower/image3", 0, 0, 1, .675),
  "silk-tower/photo-corner": ("Silk_Tower/image1", 0, 0, 1, .575),
  "silk-tower/photo-front": ("Silk_Tower/image2", .18, 0, .84, .60),
  "salwa-tower/photo-palms": ("Salwa_Tower/image2", 0, 0, 1, 1),
  "salwa-tower/photo-facade": ("Salwa_Tower/image3", .14, 0, 1, .95),
  "salwa-tower/photo-up": ("Salwa_Tower/image4", 0, 0, 1, .9),
  "salwa-tower/photo-entrance": ("Salwa_Tower/image5", 0, 0, .655, .96),
}
for i, (f, l, t, r, b) in PICK.items():
    im = ImageOps.exif_transpose(Image.open(SRC / (f + ".jpeg"))).convert("RGB"); w, h = im.size
    out = DST / (i + ".jpg"); out.parent.mkdir(parents=True, exist_ok=True)
    im = im.crop((int(l*w), int(t*h), int(r*w), int(b*h))); im.save(out, quality=95, subsampling=0); print(i, im.size)
