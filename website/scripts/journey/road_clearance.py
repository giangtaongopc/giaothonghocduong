# Dọn nhà đè lên đường trong các ô bản đồ (chạy SAU overture_merge.py; chạy lại nhiều lần được).
# Game vẽ lòng đường theo số làn mặc định (src/journey/roadnet.ts laneCounts / widthsOf) + vỉa hè 3 m mỗi bên
# (layout.ts SIDEWALK) – rộng hơn nhiều con đường thật ở TP.HCM, nên đường viền nhà thật (OSM / Overture) lấn vào đường game.
# Với mỗi nhà: trừ đi hành lang đường (lòng đường + vỉa hè; hẻm "service" không vỉa hè).
#   * phần bị đè ≥ 50 % diện tích → bỏ cả nhà (công trình trên cao như ga metro trên cao, nhà nhận nhầm từ ảnh vệ tinh);
#   * còn lại: giữ phần ngoài hành lang (≥ 12 m²); nhà bị cắt thành nhiều mảnh → mảnh đầu giữ id, mảnh sau id âm riêng.
# Khối 3D building:part ("p") không đụng tới (đã có chiều cao / khối cụ thể theo OSM).
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/road_clearance.py --tiles public/journey/tdn

import argparse
import glob
import json
import math
import os
from collections import Counter

from shapely import STRtree
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

ap = argparse.ArgumentParser()
ap.add_argument("--tiles", default="public/journey/tdn")
ap.add_argument("--sidewalk", type=float, default=3.0)
ap.add_argument("--drop", type=float, default=0.5, help="bỏ cả nhà khi phần bị đè ≥ tỉ lệ này")
ap.add_argument("--min-area", type=float, default=12.0)
a = ap.parse_args()

# số làn mặc định theo loại đường (roadnet.ts BASE: hai chiều mỗi chiều / một chiều)
BASE = {"trunk": (3, 3), "primary": (2, 3), "secondary": (2, 3), "tertiary": (1, 2), "unclassified": (1, 2), "residential": (1, 2), "living_street": (1, 1)}


def class_info(h):
    if h in BASE:
        return BASE[h]
    if h.endswith("_link") and h[:-5] in BASE:
        return (1, 1)
    return None


def widths(n):
    return [3.5] if n <= 1 else [3.25] * (n - 1) + [3.0]


def to_int(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


def clamp(n, lo, hi):
    return max(lo, min(hi, n))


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
        xi, yi = int(round(x)), int(round(y))
        out += [xi - px, yi - py]
        px, py = xi, yi
    return out


# ---- đọc ô ----
tiles = {}
roads = {}
for path in glob.glob(os.path.join(a.tiles, "*_*.json")):
    with open(path, encoding="utf-8") as f:
        t = json.load(f)
    tiles[path] = t
    for r in t.get("r", []):
        roads[r["id"]] = r

# ---- hành lang đường (đơn vị dm như trong ô) ----
corr = []
for r in roads.values():
    pts = unflat(r.get("q", []))
    if len(pts) < 2:
        continue
    h = r.get("highway", "")
    c = class_info(h)
    line = LineString(pts)
    if c:
        oneway = r.get("oneway") in ("yes", "-1", "true", "1") or r.get("junction") == "roundabout"
        tot = to_int(r.get("lanes"))
        if oneway:
            n = clamp(tot, 1, 4) if tot else c[1]
            half = sum(widths(n)) / 2
        else:
            f, b = to_int(r.get("lanes_forward")), to_int(r.get("lanes_backward"))
            if f and b:
                nf, nb = clamp(f, 1, 3), clamp(b, 1, 3)
            elif tot:
                nf, nb = clamp(math.ceil(tot / 2), 1, 3), clamp(tot // 2, 1, 3)
            else:
                nf = nb = c[0]
            half = max(sum(widths(nf)), sum(widths(nb)))
        corr.append(line.buffer((half + a.sidewalk) * 10, quad_segs=4))
    elif h == "service" and r.get("area") != "yes":
        w = 3 if r.get("service") == "alley" else 4
        corr.append(line.buffer(w / 2 * 10, quad_segs=4))
tree = STRtree(corr)
print(f"{len(tiles)} ô, {len(roads)} đường, {len(corr)} hành lang")

stats = Counter()
split_id = -20_000_000
for path, t in tiles.items():
    out = []
    for b in t.get("b", []):
        pts = unflat(b.get("q", []))
        if len(pts) < 3:
            out.append(b)
            continue
        p = Polygon(pts)
        if not p.is_valid:
            p = p.buffer(0)
        if p.is_empty or p.area <= 0:
            out.append(b)
            continue
        hits = [corr[i] for i in tree.query(p) if corr[i].intersects(p)]
        if not hits:
            out.append(b)
            continue
        cut = p.intersection(unary_union(hits)).area
        if cut < 50:  # < 0,5 m² – không đáng kể
            out.append(b)
            continue
        src = "Overture" if b.get("src") == "ov" else "OSM"
        if cut >= a.drop * p.area:
            stats[f"{src}: bỏ cả nhà"] += 1
            continue
        rest = p.difference(unary_union(hits))
        parts = [g for g in (rest.geoms if hasattr(rest, "geoms") else [rest]) if g.geom_type == "Polygon" and g.area / 100 >= a.min_area]
        if not parts:
            stats[f"{src}: bỏ (còn quá nhỏ)"] += 1
            continue
        parts.sort(key=lambda g: -g.area)
        stats[f"{src}: cắt bớt"] += 1
        for k, g in enumerate(parts):
            g = g.simplify(2, preserve_topology=True)
            ring = list(g.exterior.coords)[:-1]
            if len(ring) < 3:
                continue
            rec = dict(b)
            rec["q"] = flat(ring)
            if k > 0:
                split_id -= 1
                rec["id"] = split_id
                stats["mảnh tách thêm"] += 1
            out.append(rec)
    t["b"] = out

total = 0
for path, t in tiles.items():
    s = json.dumps({k: v for k, v in t.items() if v}, ensure_ascii=False, separators=(",", ":"))
    with open(path, "w", encoding="utf-8") as f:
        f.write(s)
    total += len(s.encode("utf-8"))
print(f"{total / 1e6:.1f} MB")
for k, v in sorted(stats.items()):
    print(f"  {k}: {v}")
