#!/usr/bin/env python3
"""Newsreader (OFL) at its largest optical size, light weights, Latin only: 132 KB -> about 30 KB. pip install fonttools brotli"""
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
f = TTFont("node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2")
f = instancer.instantiateVariableFont(f, {"opsz": 72, "wght": (200, 400)})
o = subset.Options(); o.layout_features = ["kern", "liga", "lnum", "pnum", "ccmp", "mark", "locl"]
s = subset.Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7f), 0xa0, 0xa9, 0xb2, 0xb7, 0xd7, 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026]); s.subset(f)
f.flavor = "woff2"; f.save("src/fonts/newsreader-display.woff2")
