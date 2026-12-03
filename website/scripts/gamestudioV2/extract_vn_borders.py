"""Tách ranh giới đất liền cho màn mở đầu GameStudio V2 từ bản trích OSM Việt Nam (Geofabrik vietnam-latest.osm.pbf).

  D:\\osm-tools\\venv\\Scripts\\python -I scripts/gamestudioV2/extract_vn_borders.py <vietnam-latest.osm.pbf> <ra.json>

Ra: {"vn": [[lon, lat], ...][], "prov": [...][], "count": số tỉnh/thành}
- vn   : biên giới đất liền Việt Nam – Trung Quốc / Lào / Campuchia (way thuộc cả quan hệ admin_level=2 của VN và nước láng giềng).
- prov : ranh giới giữa các tỉnh/thành (way thuộc ≥ 2 quan hệ admin_level=4 có ISO3166-2 "VN-…"); bản OSM sau 01/7/2025 có 34
         tỉnh/thành – script dừng nếu số khác 34 (bản trích cũ chưa cập nhật sáp nhập).
Bỏ way trên biển (maritime=yes) và đường bờ biển (natural=coastline). © OpenStreetMap contributors (ODbL).
Tệp pbf và tệp ra nằm ngoài repo; build_intro_map.ts đọc tệp ra để giản lược + mã hoá vào public/gs2/intro/intro-map.json.
"""

import json
import sys

import osmium

sys.stdout.reconfigure(encoding="utf-8")
src, dst = sys.argv[1], sys.argv[2]
VN_ID = 49915
NEIGHBORS = {"KH", "LA", "CN"}


class Rels(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.vn = set()
        self.neighbor = set()
        self.prov_count = {}
        self.provinces = []

    def relation(self, r):
        t = r.tags
        if t.get("boundary") != "administrative":
            return
        ways = [m.ref for m in r.members if m.type == "w"]
        if t.get("admin_level") == "2":
            if r.id == VN_ID:
                self.vn.update(ways)
            elif t.get("ISO3166-1") in NEIGHBORS:
                self.neighbor.update(ways)
        elif t.get("admin_level") == "4" and (t.get("ISO3166-2") or "").startswith("VN-"):
            self.provinces.append(t.get("name"))
            for w in set(ways):
                self.prov_count[w] = self.prov_count.get(w, 0) + 1


rels = Rels()
rels.apply_file(src)
if len(rels.provinces) != 34:
    sys.exit(f"Số tỉnh/thành trong bản trích = {len(rels.provinces)} (cần 34 sau 01/7/2025) – tải bản OSM mới hơn.")
border_ids = rels.vn & rels.neighbor
prov_ids = {w for w, c in rels.prov_count.items() if c >= 2} - border_ids
want = border_ids | prov_ids


class Ways(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.ways = {}

    def way(self, w):
        if w.id not in want:
            return
        if w.tags.get("maritime") == "yes" or w.tags.get("natural") == "coastline":
            return
        try:
            self.ways[w.id] = ([n.ref for n in w.nodes], [(round(n.lon, 5), round(n.lat, 5)) for n in w.nodes])
        except osmium.InvalidLocationError:
            pass


ways = Ways()
ways.apply_file(src, locations=True, idx="flex_mem")


def stitch(ids):
    """Nối các way chung đầu mút (nút có đúng 2 way) thành đường dài."""
    segs = [ways.ways[i] for i in ids if i in ways.ways]
    ends = {}
    for k, (nodes, _) in enumerate(segs):
        for e in (nodes[0], nodes[-1]):
            ends.setdefault(e, []).append(k)
    used = [False] * len(segs)
    out = []

    def extend(nodes, pts):
        while True:
            e = nodes[-1]
            cand = [k for k in ends.get(e, []) if not used[k]]
            if len(ends.get(e, [])) != 2 or len(cand) != 1:
                return nodes, pts
            k = cand[0]
            used[k] = True
            n2, p2 = segs[k]
            if n2[0] != e:
                n2, p2 = n2[::-1], p2[::-1]
            nodes, pts = nodes + n2[1:], pts + p2[1:]

    for k, (nodes, pts) in enumerate(segs):
        if used[k]:
            continue
        used[k] = True
        nodes, pts = extend(list(nodes), list(pts))
        nodes, pts = extend(nodes[::-1], pts[::-1])
        out.append(pts)
    return out


res = {"vn": stitch(border_ids), "prov": stitch(prov_ids), "count": len(rels.provinces), "provinces": sorted(rels.provinces)}
with open(dst, "w", encoding="utf-8") as f:
    json.dump(res, f, ensure_ascii=False)
print("tỉnh/thành", res["count"], "· biên giới", len(res["vn"]), "đường,", sum(map(len, res["vn"])), "điểm · ranh tỉnh", len(res["prov"]), "đường,", sum(map(len, res["prov"])), "điểm")
