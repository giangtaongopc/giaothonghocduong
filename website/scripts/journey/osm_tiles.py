# Cắt dữ liệu OSM vùng R km quanh trường thành các ô vuông (mặc định 400 m) cho game "My journey to school" – web chỉ
# tải các ô quanh học sinh. Chạy trên máy người làm (pyosmium), KHÔNG chạy trên web.
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/osm_tiles.py \
#       --src D:\Dosm-data\hcm-tdn-11km.osm.pbf --lat 10.77926 --lon 106.70127 --radius 10000 \
#       --out public/journey/tdn
#
# Định dạng ô (gọn): toạ độ số nguyên đơn vị dm (0,1 m) so với tâm, mảng phẳng mã hoá chênh lệch [x0,y0,dx1,dy1,…];
# id nút của đường cũng mã hoá chênh lệch. Đường / khu vực có mặt ở mọi ô mà khung bao của nó chạm (web bỏ trùng theo id);
# nhà, khối nhà và điểm thuộc ô chứa trọng tâm. Dữ liệu © OpenStreetMap contributors (ODbL) – phải ghi nguồn khi hiển thị.
import argparse, json, math, os
import osmium

ap = argparse.ArgumentParser()
ap.add_argument("--src", required=True)
ap.add_argument("--lat", type=float, required=True)
ap.add_argument("--lon", type=float, required=True)
ap.add_argument("--radius", type=float, default=10000)
ap.add_argument("--tile", type=float, default=400)
ap.add_argument("--out", required=True)
ap.add_argument("--name", default="")
a = ap.parse_args()

KX = 111320 * math.cos(math.radians(a.lat))
KY = 110574
R = a.radius
T = a.tile
# dư một ô quanh vòng tròn để cửa sổ mô phỏng ở mép vẫn đủ dữ liệu
LIM = R + T


def dm(lat, lon):
    return (round((lon - a.lon) * KX * 10), round((lat - a.lat) * KY * 10))


def flat(pts):
    out = []
    px = py = 0
    for x, y in pts:
        out += [x - px, y - py]
        px, py = x, y
    return out


def delta(ids):
    out = []
    p = 0
    for i in ids:
        out.append(i - p)
        p = i
    return out


def tkey(xdm, ydm):
    return (math.floor(xdm / 10 / T), math.floor(ydm / 10 / T))


tiles = {}


def tile(k):
    t = tiles.get(k)
    if t is None:
        t = tiles[k] = {"r": [], "b": [], "p": [], "a": [], "n": []}
    return t


def bbox_keys(pts):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    i0, j0 = tkey(min(xs), min(ys))
    i1, j1 = tkey(max(xs), max(ys))
    return [(i, j) for i in range(i0, i1 + 1) for j in range(j0, j1 + 1)]


def inside(pts):
    return min(math.hypot(x / 10, y / 10) for x, y in pts) <= LIM


ROAD_TAGS = ("highway", "name", "oneway", "lanes", "lanes:forward", "lanes:backward", "maxspeed", "sidewalk", "junction", "surface", "bridge", "tunnel", "layer", "service", "footway", "crossing", "area")
BUILDING_TAGS = ("building", "building:part", "building:levels", "building:min_level", "height", "min_height", "building:colour", "building:material", "roof:colour", "roof:shape", "name", "amenity", "shop", "tourism", "historic")
stats = {"roads": 0, "buildings": 0, "parts": 0, "areas": 0, "nodes": 0}


def tags(t, keys):
    rec = {}
    for k in keys:
        v = t.get(k)
        if v:
            rec[k.replace(":", "_")] = v
    return rec


class H(osmium.SimpleHandler):
    def node(self, n):
        t = n.tags
        if not n.location.valid() or len(t) == 0:
            return
        p = dm(n.location.lat, n.location.lon)
        if math.hypot(p[0] / 10, p[1] / 10) > LIM:
            return
        kind = None
        h = t.get("highway")
        if h in ("traffic_signals", "crossing", "bus_stop", "street_lamp", "stop", "give_way"):
            kind = h
        elif t.get("public_transport") == "platform" and t.get("bus") == "yes":
            kind = "bus_stop"
        elif t.get("amenity") in ("school", "kindergarten", "marketplace", "police", "fire_station", "fuel"):
            kind = t.get("amenity")
        elif t.get("entrance") or t.get("amenity") == "parking_entrance":
            kind = "parking_entrance" if t.get("amenity") == "parking_entrance" else "entrance"
        if not kind:
            return
        rec = {"id": n.id, "kind": kind, "p": list(p)}
        rec.update(tags(t, ("crossing", "name", "crossing:signals", "entrance", "shelter", "bench")))
        tile(tkey(*p))["n"].append(rec)
        stats["nodes"] += 1

    def way(self, w):
        t = w.tags
        hw = t.get("highway")
        bld = t.get("building") or t.get("building:part")
        area_kind = t.get("amenity") if t.get("amenity") in ("school", "kindergarten", "marketplace", "parking") else None
        area_kind = area_kind or (t.get("leisure") if t.get("leisure") in ("park", "pitch", "playground") else None)
        area_kind = area_kind or (t.get("landuse") if t.get("landuse") in ("grass", "recreation_ground", "retail", "commercial") else None)
        if not (hw or bld or area_kind):
            return
        try:
            pts = [(nd.ref, nd.lat, nd.lon) for nd in w.nodes]
        except osmium.InvalidLocationError:
            return
        if len(pts) < 2:
            return
        loc = [dm(la, lo) for _, la, lo in pts]
        if not inside(loc):
            return
        closed = pts[0][0] == pts[-1][0]
        if hw:
            rec = {"id": w.id, "n": delta([r for r, _, _ in pts]), "q": flat(loc)}
            rec.update(tags(t, ROAD_TAGS))
            for k in bbox_keys(loc):
                tile(k)["r"].append(rec)
            stats["roads"] += 1
        elif bld and closed:
            rec = {"id": w.id, "q": flat(loc[:-1])}
            rec.update(tags(t, BUILDING_TAGS))
            cx = sum(p[0] for p in loc[:-1]) / (len(loc) - 1)
            cy = sum(p[1] for p in loc[:-1]) / (len(loc) - 1)
            tile(tkey(cx, cy))["b" if t.get("building") else "p"].append(rec)
            stats["buildings" if t.get("building") else "parts"] += 1
        elif area_kind and closed:
            rec = {"id": w.id, "q": flat(loc[:-1]), "kind": area_kind}
            if t.get("name"):
                rec["name"] = t.get("name")
            for k in bbox_keys(loc):
                tile(k)["a"].append(rec)
            stats["areas"] += 1


H().apply_file(a.src, locations=True, idx="flex_mem")
os.makedirs(a.out, exist_ok=True)
index = []
total = 0
for (i, j), t in sorted(tiles.items()):
    body = {k: v for k, v in t.items() if v}
    s = json.dumps(body, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(a.out, f"{i}_{j}.json"), "w", encoding="utf-8") as f:
        f.write(s)
    total += len(s.encode("utf-8"))
    index.append([i, j])
meta = {
    "source": "© OpenStreetMap contributors (ODbL)",
    "name": a.name,
    "center": {"lat": a.lat, "lon": a.lon},
    "radius": R,
    "tile": T,
    "unit": 0.1,
    "tiles": index,
}
with open(os.path.join(a.out, "index.json"), "w", encoding="utf-8") as f:
    json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
print(f"{len(index)} ô, {total / 1e6:.1f} MB; {stats}")
