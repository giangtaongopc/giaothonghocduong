# Ghép nhà Overture Maps vào các ô bản đồ đã sinh bởi osm_tiles.py (chạy SAU osm_tiles.py; chạy lại nhiều lần không trùng).
# Giữ nguyên nhà OSM của ô; chỉ thêm nhà Overture ở chỗ OSM chưa vẽ (chồng lên nhà OSM > 30 % diện tích thì bỏ), và các
# nhà OSM dạng nhiều mảnh (relation) mà osm_tiles.py chưa lấy. Bản ghi thêm có "src": "ov", id âm.
# Dữ liệu © Overture Maps Foundation (ODbL) – gồm OpenStreetMap, Microsoft / Google Open Buildings…; phải ghi nguồn.
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/overture_merge.py \
#       --src D:\Dosm-data\overture-tdn-10km.parquet --tiles public/journey/tdn

import argparse
import glob
import json
import math
import os
from collections import Counter

import duckdb
from shapely import STRtree, wkb
from shapely.geometry import Polygon

ap = argparse.ArgumentParser()
ap.add_argument("--src", default=r"D:\Dosm-data\overture-tdn-10km.parquet")
ap.add_argument("--tiles", default="public/journey/tdn")
ap.add_argument("--min-area", type=float, default=12.0, help="m² – bỏ chòi / mái che nhỏ")
ap.add_argument("--overlap", type=float, default=0.3)
ap.add_argument("--base", default=r"D:\Dosm-data\overture-base-tdn-10km.parquet", help="mặt nước (overture_base.py) – bỏ nhà dò từ ảnh nằm trên sông / hồ")
a = ap.parse_args()

index_path = os.path.join(a.tiles, "index.json")
with open(index_path, encoding="utf-8") as f:
    index = json.load(f)
LAT, LON = index["center"]["lat"], index["center"]["lon"]
T = index["tile"]
LIM = index["radius"] + T
KX = 111320 * math.cos(math.radians(LAT))
KY = 110574


def dm(lon, lat):
    return (round((lon - LON) * KX * 10), round((lat - LAT) * KY * 10))


def unflat(q):
    out = []
    x = y = 0
    for i in range(0, len(q), 2):
        x += q[i]
        y += q[i + 1]
        out.append((x, y))
    return out


def flat(pts):
    out = []
    px = py = 0
    for x, y in pts:
        out += [x - px, y - py]
        px, py = x, y
    return out


def tkey(xdm, ydm):
    return (math.floor(xdm / 10 / T), math.floor(ydm / 10 / T))


# ---- đọc các ô, bỏ bản ghi Overture cũ, gom nhà OSM ----
tiles = {}
osm_polys = []
for path in glob.glob(os.path.join(a.tiles, "*_*.json")):
    i, j = map(int, os.path.basename(path)[:-5].split("_"))
    with open(path, encoding="utf-8") as f:
        t = json.load(f)
    t["b"] = [b for b in t.get("b", []) if b.get("src") != "ov"]
    tiles[(i, j)] = t
    for b in t["b"] + t.get("p", []):
        pts = unflat(b.get("q", []))
        if len(pts) >= 3:
            p = Polygon(pts)
            if not p.is_valid:
                p = p.buffer(0)
            if not p.is_empty:
                osm_polys.append(p)
tree = STRtree(osm_polys)
print(f"{len(tiles)} ô, {len(osm_polys)} nhà / khối OSM")

# mặt nước: nhà dò từ ảnh vệ tinh (Google / Microsoft) có tâm trên sông / hồ thường là tàu thuyền, bè → bỏ
water = []
if os.path.exists(a.base):
    from shapely.ops import transform as _tf

    for (g,) in duckdb.connect().execute(f"SELECT wkb FROM read_parquet('{a.base}') WHERE layer = 'water'").fetchall():
        w = _tf(lambda x, y, z=None: ((x - LON) * KX * 10, (y - LAT) * KY * 10), wkb.loads(bytes(g)))
        water.append(w if w.is_valid else w.buffer(0))
wtree = STRtree(water) if water else None
print(f"{len(water)} vùng nước")

con = duckdb.connect()
rows = con.execute(
    f"SELECT wkb, height, num_floors, roof_shape, roof_color, facade_color, class, name, dataset, record_id FROM read_parquet('{a.src}')"
).fetchall()
stats = Counter()
nid = 0
for g, height, floors, roof_shape, roof_color, facade_color, cls, name, dataset, record_id in rows:
    geom = wkb.loads(bytes(g))
    if dataset == "OpenStreetMap" and record_id and str(record_id).startswith("w"):
        stats["bỏ: OSM way (đã có)"] += 1
        continue
    polys = list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]
    for poly in polys:
        ext = [dm(x, y) for x, y in poly.exterior.coords]
        if len(ext) < 4:
            continue
        p = Polygon(ext)
        if not p.is_valid:
            p = p.buffer(0)
            if p.geom_type != "Polygon":
                continue
        A = p.area / 100  # dm² → m²
        if A < a.min_area:
            stats["bỏ: nhỏ"] += 1
            continue
        c = p.centroid
        if math.hypot(c.x / 10, c.y / 10) > LIM:
            stats["bỏ: ngoài vòng"] += 1
            continue
        if wtree is not None and dataset != "OpenStreetMap" and any(water[k].contains(c) for k in wtree.query(c)):
            stats["bỏ: trên mặt nước"] += 1
            continue
        # chồng lên nhà OSM sẵn có → bỏ
        hit = False
        for k in tree.query(p):
            q = osm_polys[k]
            if p.intersection(q).area > a.overlap * min(p.area, q.area):
                hit = True
                break
        if hit:
            stats["bỏ: trùng OSM"] += 1
            continue
        s = p.simplify(3, preserve_topology=True)  # 0,3 m
        pts = [(int(x), int(y)) for x, y in list(s.exterior.coords)[:-1]]
        if len(pts) < 3:
            continue
        nid += 1
        rec = {"id": -nid, "q": flat(pts), "building": cls or "yes", "src": "ov"}
        if height:
            rec["height"] = f"{height:.1f}"
        if floors:
            rec["building_levels"] = str(int(floors))
        if roof_shape:
            rec["roof_shape"] = roof_shape
        if roof_color:
            rec["roof_colour"] = roof_color
        if facade_color:
            rec["building_colour"] = facade_color
        if name:
            rec["name"] = name
        key = tkey(c.x, c.y)
        if key not in tiles:
            tiles[key] = {"b": []}
        tiles[key].setdefault("b", []).append(rec)
        stats["thêm: " + (dataset or "?")] += 1

total = 0
for (i, j), t in tiles.items():
    body = {k: v for k, v in t.items() if v}
    s = json.dumps(body, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(a.tiles, f"{i}_{j}.json"), "w", encoding="utf-8") as f:
        f.write(s)
    total += len(s.encode("utf-8"))
index["tiles"] = sorted([list(k) for k in tiles.keys()])
index["source"] = "© OpenStreetMap contributors (ODbL) · Overture Maps Foundation (ODbL)"
with open(index_path, "w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
print(f"{len(tiles)} ô, {total / 1e6:.1f} MB")
for k, v in sorted(stats.items()):
    print(f"  {k}: {v}")
