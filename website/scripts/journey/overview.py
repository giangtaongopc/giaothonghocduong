# Bản đồ toàn cảnh cho màn mở đầu "nhìn từ vệ tinh" của "Hành trình đến trường": mặt nước + cây xanh cả vùng 10 km,
# giản lược mạnh (một tệp nhỏ) – đường phố lấy từ graph.json. Dữ liệu © OpenStreetMap contributors · Overture Maps (ODbL).
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/overview.py
#       --base D:\Dosm-data\overture-base-tdn-10km.parquet --tiles public/journey/tdn

import argparse
import json
import math
import os

import duckdb
from shapely import wkb
from shapely.geometry import Point
from shapely.ops import unary_union
from shapely import transform as shp_transform

ap = argparse.ArgumentParser()
ap.add_argument("--base", default=r"D:\Dosm-data\overture-base-tdn-10km.parquet")
ap.add_argument("--tiles", default="public/journey/tdn")
ap.add_argument("--tol", type=float, default=12.0, help="m – độ giản lược")
a = ap.parse_args()

with open(os.path.join(a.tiles, "index.json"), encoding="utf-8") as f:
    index = json.load(f)
LAT, LON = index["center"]["lat"], index["center"]["lon"]
R = index["radius"] + 600
KX = 111320 * math.cos(math.radians(LAT))
KY = 110574
disk = Point(0, 0).buffer(R, 64)

rows = duckdb.connect().execute(f"SELECT layer, subtype, class, wkb FROM read_parquet('{a.base}')").fetchall()
groups = {"water": [], "green": []}
for layer, subtype, cls, g in rows:
    kind = "water" if layer == "water" else ("green" if (subtype in ("park", "recreation", "grass", "cemetery") or cls in ("park", "garden")) else None)
    if not kind:
        continue
    geom = shp_transform(wkb.loads(bytes(g)), lambda c: [((x - LON) * KX, (y - LAT) * KY) for x, y in c])
    if not geom.is_valid:
        geom = geom.buffer(0)
    if geom.area < (4000 if kind == "green" else 600):
        continue
    groups[kind].append(geom)

out = {"source": "© OpenStreetMap contributors · Overture Maps Foundation (ODbL)", "radius": index["radius"]}
for kind, geoms in groups.items():
    merged = unary_union(geoms).intersection(disk).simplify(a.tol, preserve_topology=True)
    polys = list(merged.geoms) if hasattr(merged, "geoms") else [merged]
    rings = []
    for p in polys:
        if p.is_empty or p.geom_type != "Polygon" or p.area < 1500:
            continue
        ring = [[round(x), round(y)] for x, y in list(p.exterior.coords)[:-1]]
        holes = [[[round(x), round(y)] for x, y in list(h.coords)[:-1]] for h in p.interiors if h.length > 80]
        rings.append({"o": ring, **({"h": holes} if holes else {})})
    out[kind] = rings
    print(kind, len(rings), "vùng")

path = os.path.join(a.tiles, "overview.json")
with open(path, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(path, os.path.getsize(path) // 1024, "KB")
