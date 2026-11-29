# Mặt nước (sông, kênh, hồ) + loại đất (khu dân cư, công viên, cỏ, nghĩa trang…) từ lớp "base" của Overture Maps (dữ liệu
# gốc OpenStreetMap, đã ghép sẵn vùng nhiều mảnh như sông Sài Gòn) → ghép vào các ô bản đồ public/journey/tdn.
# Mỗi vùng được CẮT theo từng ô 400 m (đỡ lặp dữ liệu vùng lớn ở nhiều ô); bản ghi trong "a": kind, q (vòng ngoài),
# h (các lỗ – vd. cù lao), src "ovb", id riêng mỗi mảnh. Chạy lại nhiều lần không trùng (xoá bản ghi "ovb" cũ trước).
# Dữ liệu © OpenStreetMap contributors · Overture Maps Foundation (ODbL).
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/overture_base.py --tiles public/journey/tdn

import argparse
import glob
import json
import math
import os
import time
from collections import Counter

import duckdb
from shapely import box, wkb
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import transform

ap = argparse.ArgumentParser()
ap.add_argument("--release", default="2026-11-18.0")
ap.add_argument("--tiles", default="public/journey/tdn")
ap.add_argument("--cache", default=r"D:\Dosm-data\overture-base-tdn-10km.parquet")
a = ap.parse_args()

with open(os.path.join(a.tiles, "index.json"), encoding="utf-8") as f:
    index = json.load(f)
LAT, LON = index["center"]["lat"], index["center"]["lon"]
T = index["tile"]
R = index["radius"] + T
KX = 111320 * math.cos(math.radians(LAT))
KY = 110574

# ---- tải (một lần, lưu đệm) ----
if not os.path.exists(a.cache):
    dlat = R / 111320.0
    dlon = R / (111320.0 * math.cos(math.radians(LAT)))
    xmin, xmax, ymin, ymax = LON - dlon, LON + dlon, LAT - dlat, LAT + dlat
    con = duckdb.connect()
    con.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
    con.execute("SET s3_region='us-west-2'; SET s3_access_key_id=''; SET s3_secret_access_key='';")
    base = f"s3://overturemaps-us-west-2/release/{a.release}/theme=base"
    where = f"bbox.xmin < {xmax} AND bbox.xmax > {xmin} AND bbox.ymin < {ymax} AND bbox.ymax > {ymin}"
    t0 = time.time()
    con.execute(
        f"""
        COPY (
          SELECT 'water' AS layer, subtype, class, names.primary AS name, ST_AsWKB(geometry) AS wkb
          FROM read_parquet('{base}/type=water/*', hive_partitioning = 0)
          WHERE {where} AND ST_GeometryType(geometry) IN ('POLYGON', 'MULTIPOLYGON')
          UNION ALL
          SELECT 'land_use', subtype, class, names.primary, ST_AsWKB(geometry)
          FROM read_parquet('{base}/type=land_use/*', hive_partitioning = 0)
          WHERE {where} AND ST_GeometryType(geometry) IN ('POLYGON', 'MULTIPOLYGON')
        ) TO '{a.cache}' (FORMAT parquet, COMPRESSION zstd)
        """
    )
    print(f"tải xong sau {time.time() - t0:.0f} s")

con = duckdb.connect()
rows = con.execute(f"SELECT layer, subtype, class, name, wkb FROM read_parquet('{a.cache}')").fetchall()


def kind_of(layer, subtype, cls):
    """Loại vùng game vẽ (màu nền). None = bỏ qua."""
    if layer == "water":
        return "water"
    s, c = subtype or "", cls or ""
    if s in ("park", "recreation") or c in ("park", "garden", "playground", "dog_park", "village_green"):
        return "park"
    if s == "grass" or c in ("grass", "meadow", "greenfield"):
        return "grass"
    if s in ("cemetery",):
        return "cemetery"
    if s == "residential":
        return "residential"
    if s in ("education", "medical", "religious", "entertainment"):
        return "civic"
    if s in ("developed",) and c in ("commercial", "retail"):
        return "commercial"
    if s == "developed" and c == "industrial":
        return "industrial"
    if s in ("horticulture", "agriculture") or c in ("farmland", "orchard", "plant_nursery"):
        return "farm"
    if s == "protected" or c in ("forest", "wood"):
        return "wood"
    return None


def to_dm(x, y, z=None):
    return ((x - LON) * KX * 10, (y - LAT) * KY * 10)


def flat(pts):
    out = []
    px = py = 0
    for x, y in pts:
        xi, yi = int(round(x)), int(round(y))
        out += [xi - px, yi - py]
        px, py = xi, yi
    return out


def ring(coords):
    pts = list(coords)[:-1]
    return pts if len(pts) >= 3 else None


# ---- đọc các ô, xoá bản ghi "ovb" cũ ----
tiles = {}
for path in glob.glob(os.path.join(a.tiles, "*_*.json")):
    i, j = map(int, os.path.basename(path)[:-5].split("_"))
    with open(path, encoding="utf-8") as f:
        t = json.load(f)
    t["a"] = [r for r in t.get("a", []) if r.get("src") != "ovb"]
    tiles[(i, j)] = t

stats = Counter()
nid = 3_000_000_000
for layer, subtype, cls, name, g in rows:
    kind = kind_of(layer, subtype, cls)
    if not kind:
        stats["bỏ: " + layer + "/" + (subtype or "?")] += 1
        continue
    geom = transform(to_dm, wkb.loads(bytes(g)))
    if not geom.is_valid:
        geom = geom.buffer(0)
    if geom.is_empty:
        continue
    minx, miny, maxx, maxy = geom.bounds
    for i in range(math.floor(minx / 10 / T), math.floor(maxx / 10 / T) + 1):
        for j in range(math.floor(miny / 10 / T), math.floor(maxy / 10 / T) + 1):
            if (i, j) not in tiles:
                continue
            # cắt theo ô (dư 0,5 m để các mảnh liền nhau không hở khe)
            cell = box(i * T * 10 - 5, j * T * 10 - 5, (i + 1) * T * 10 + 5, (j + 1) * T * 10 + 5)
            piece = geom.intersection(cell)
            if piece.is_empty:
                continue
            polys = [piece] if isinstance(piece, Polygon) else [p for p in getattr(piece, "geoms", []) if isinstance(p, Polygon)]
            for p in polys:
                p = p.simplify(5, preserve_topology=True)  # 0,5 m
                if p.is_empty or p.area < 400:  # < 4 m²
                    continue
                outer = ring(p.exterior.coords)
                if not outer:
                    continue
                nid += 1
                rec = {"id": nid, "kind": kind, "q": flat(outer), "src": "ovb"}
                holes = [flat(h) for h in (ring(r.coords) for r in p.interiors) if h]
                if holes:
                    rec["h"] = holes
                if name and kind in ("park", "water"):
                    rec["name"] = name
                tiles[(i, j)]["a"].append(rec)
                stats["thêm: " + kind] += 1

total = 0
for (i, j), t in tiles.items():
    body = {k: v for k, v in t.items() if v}
    s = json.dumps(body, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(a.tiles, f"{i}_{j}.json"), "w", encoding="utf-8") as f:
        f.write(s)
    total += len(s.encode("utf-8"))
print(f"{len(tiles)} ô, {total / 1e6:.1f} MB")
for k, v in sorted(stats.items(), key=lambda kv: -kv[1])[:30]:
    print(f"  {k}: {v}")
