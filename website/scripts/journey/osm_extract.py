# Trích dữ liệu OSM quanh một tâm (toạ độ mét cục bộ: x hướng Đông, y hướng Bắc, gốc = tâm) cho game
# "My journey to school". Chạy trên máy người làm (pyosmium), KHÔNG chạy trên web.
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/osm_extract.py \
#       --src D:\Dosm-data\hcm-tdn-11km.osm.pbf --lat 10.77926 --lon 106.70127 --radius 420 \
#       --out public/journey/tdn-core.json
#
# Dữ liệu © OpenStreetMap contributors (ODbL) – tệp xuất ra cũng theo ODbL, phải ghi nguồn khi hiển thị.
import argparse, json, math
import osmium

ap = argparse.ArgumentParser()
ap.add_argument("--src", required=True)
ap.add_argument("--lat", type=float, required=True)
ap.add_argument("--lon", type=float, required=True)
ap.add_argument("--radius", type=float, default=420)
ap.add_argument("--out", required=True)
ap.add_argument("--name", default="")
a = ap.parse_args()

KX = 111320 * math.cos(math.radians(a.lat))
KY = 110574
R = a.radius


def xy(lat, lon):
    return [round((lon - a.lon) * KX, 2), round((lat - a.lat) * KY, 2)]


ROAD_TAGS = ("highway", "name", "oneway", "lanes", "lanes:forward", "lanes:backward", "maxspeed", "sidewalk", "junction", "surface", "bridge", "tunnel", "layer", "service", "footway", "crossing", "area")
roads, buildings, parts, areas, nodes = [], [], [], [], []
BUILDING_TAGS = ("building", "building:part", "building:levels", "building:min_level", "height", "min_height", "building:colour", "building:material", "roof:colour", "roof:shape", "name", "amenity", "shop", "tourism", "historic")


class H(osmium.SimpleHandler):
    def node(self, n):
        t = n.tags
        if not n.location.valid():
            return
        p = xy(n.location.lat, n.location.lon)
        if math.hypot(*p) > R:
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
        if kind:
            rec = {"id": n.id, "kind": kind, "p": p}
            for k in ("crossing", "name", "crossing:signals", "entrance", "shelter", "bench"):
                if t.get(k):
                    rec[k.replace(":", "_")] = t.get(k)
            nodes.append(rec)

    def way(self, w):
        t = w.tags
        try:
            pts = [(nd.ref, nd.lat, nd.lon) for nd in w.nodes]
        except osmium.InvalidLocationError:
            return
        if len(pts) < 2:
            return
        loc = [xy(la, lo) for _, la, lo in pts]
        if min(math.hypot(*p) for p in loc) > R:
            return
        if t.get("highway"):
            rec = {"id": w.id, "nodes": [r for r, _, _ in pts], "pts": loc}
            for k in ROAD_TAGS:
                if t.get(k):
                    rec[k.replace(":", "_")] = t.get(k)
            roads.append(rec)
        elif (t.get("building") or t.get("building:part")) and pts[0][0] == pts[-1][0]:
            # nhà (building) và khối 3D của nhà (building:part – tháp, khối nhô; theo Simple 3D Buildings của OSM)
            rec = {"id": w.id, "pts": loc[:-1]}
            for k in BUILDING_TAGS:
                if t.get(k):
                    rec[k.replace(":", "_")] = t.get(k)
            (buildings if t.get("building") else parts).append(rec)
        elif pts[0][0] == pts[-1][0] and (t.get("amenity") in ("school", "kindergarten", "marketplace", "parking") or t.get("leisure") in ("park", "pitch", "playground") or t.get("landuse") in ("grass", "recreation_ground", "retail", "commercial")):
            rec = {"id": w.id, "pts": loc[:-1], "kind": t.get("amenity") or t.get("leisure") or t.get("landuse")}
            if t.get("name"):
                rec["name"] = t.get("name")
            areas.append(rec)


H().apply_file(a.src, locations=True, idx="flex_mem")
out = {
    "source": "© OpenStreetMap contributors (ODbL)",
    "name": a.name,
    "center": {"lat": a.lat, "lon": a.lon},
    "radius": R,
    "roads": roads,
    "buildings": buildings,
    "parts": parts,
    "areas": areas,
    "nodes": nodes,
}
with open(a.out, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(f"roads {len(roads)} buildings {len(buildings)} parts {len(parts)} areas {len(areas)} nodes {len(nodes)} → {a.out}")
