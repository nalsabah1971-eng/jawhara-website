#!/usr/bin/env python3
"""
Downloads the open map data of central Kuwait City for tools/city_map.py.
Source: Overture Maps release 2026-12-16.0 on its public S3 bucket (needs pyarrow and shapely).
Usage:  python3 tools/city_data.py <folder>     then  python3 tools/city_map.py <folder>
"""
import json, os, sys
from pathlib import Path
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
from shapely import wkb
from shapely.geometry import mapping
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
W, S, E, N = 47.955, 29.355, 48.012, 29.40
opt = {"proxy_options": os.environ["HTTPS_PROXY"]} if os.environ.get("HTTPS_PROXY") else {}
if os.environ.get("SSL_CERT_FILE"): opt["tls_ca_file_path"] = os.environ["SSL_CERT_FILE"]
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", **opt)
near = (pc.field("bbox", "xmin") < E) & (pc.field("bbox", "xmax") > W) & (pc.field("bbox", "ymin") < N) & (pc.field("bbox", "ymax") > S)
def plain(o):
    if o is None or isinstance(o, (str, int, float, bool)): return o
    if isinstance(o, dict): return {k: plain(v) for k, v in o.items()}
    return [plain(x) for x in o] if isinstance(o, (list, tuple)) else str(o)
for theme, kind in [("buildings", "building"), ("transportation", "segment"), ("base", "water"), ("base", "land_use")]:
    rows = ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={theme}/type={kind}/", filesystem=s3, format="parquet").to_table(filter=near).to_pylist()
    feats = [{"type": "Feature", "geometry": mapping(wkb.loads(r.pop("geometry"))), "properties": plain(r)} for r in rows]
    (OUT / f"{kind}.geojson").write_text(json.dumps({"type": "FeatureCollection", "features": feats}, ensure_ascii=False)); print(kind, len(feats))
