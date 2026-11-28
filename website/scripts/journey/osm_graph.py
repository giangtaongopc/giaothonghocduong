# Mạng đường gọn cho cả vùng R km quanh trường (chỉ nút giao + đoạn nối) – web dùng để tìm đường nhà → trường,
# chọn nhà ngẫu nhiên và tua nhanh dọc tuyến. Chạy trên máy người làm (pyosmium), KHÔNG chạy trên web.
#
#   PYTHONIOENCODING=utf-8 D:\osm-tools\venv\Scripts\python scripts/journey/osm_graph.py \
#       --src D:\Dosm-data\hcm-tdn-11km.osm.pbf --lat 10.77926 --lon 106.70127 --radius 10000 \
#       --out public/journey/tdn/graph.json
#
# Định dạng: n = toạ độ nút (dm, mã hoá chênh lệch), e = [u, v, dài (dm), loại, một chiều] phẳng (một chiều = 1: chỉ u→v),
# g = hình dạng đoạn đã giản lược (điểm giữa, dm, mã hoá chênh lệch so với nút u), s = chỉ số nút có đèn tín hiệu gần.
# Loại đường trùng danh sách CLASSES (khớp classInfo trong src/journey/roadnet.ts). © OpenStreetMap contributors (ODbL).
import argparse, json, math
import osmium

ap = argparse.ArgumentParser()
ap.add_argument("--src", required=True)
ap.add_argument("--lat", type=float, required=True)
ap.add_argument("--lon", type=float, required=True)
ap.add_argument("--radius", type=float, default=10000)
ap.add_argument("--out", required=True)
a = ap.parse_args()

KX = 111320 * math.cos(math.radians(a.lat))
KY = 110574
LIM = a.radius + 400
CLASSES = ["trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street"]


def cls_of(h):
    if h in CLASSES:
        return CLASSES.index(h)
    if h and h.endswith("_link") and h[:-5] in CLASSES:
        return CLASSES.index(h[:-5])
    return None


def dm(lat, lon):
    return (round((lon - a.lon) * KX * 10), round((lat - a.lat) * KY * 10))


ways = []  # (node ids, coords, cls, oneway)
signals = set()
use = {}


class H(osmium.SimpleHandler):
    def node(self, n):
        if n.tags.get("highway") == "traffic_signals":
            signals.add(n.id)

    def way(self, w):
        t = w.tags
        c = cls_of(t.get("highway"))
        if c is None or t.get("area") == "yes":
            return
        try:
            pts = [(nd.ref, dm(nd.lat, nd.lon)) for nd in w.nodes]
        except osmium.InvalidLocationError:
            return
        if len(pts) < 2 or min(math.hypot(p[0] / 10, p[1] / 10) for _, p in pts) > LIM:
            return
        ow = t.get("oneway")
        oneway = 1 if ow in ("yes", "true", "1") or t.get("junction") == "roundabout" else (-1 if ow == "-1" else 0)
        if oneway == -1:
            pts.reverse()
            oneway = 1
        ways.append(([r for r, _ in pts], [p for _, p in pts], c, oneway))
        for i, (r, _) in enumerate(pts):
            use[r] = use.get(r, 0) + (2 if i in (0, len(pts) - 1) else 1)


H().apply_file(a.src, locations=True, idx="flex_mem")


def simplify(pts, tol):
    # Douglas–Peucker (dm)
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        ax, ay = pts[i]
        bx, by = pts[j]
        L = math.hypot(bx - ax, by - ay) or 1
        best, bi = 0, -1
        for k in range(i + 1, j):
            px, py = pts[k]
            d = abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L
            if d > best:
                best, bi = d, k
        if best > tol:
            keep[bi] = True
            stack += [(i, bi), (bi, j)]
    return [p for p, k in zip(pts, keep) if k]


index = {}
coords = []


def nid(ref, p):
    i = index.get(ref)
    if i is None:
        i = index[ref] = len(coords)
        coords.append(p)
    return i


edges = []
geoms = []
sig_nodes = set()
for refs, pts, c, ow in ways:
    start = 0
    for k in range(1, len(refs)):
        if k == len(refs) - 1 or use.get(refs[k], 0) >= 2:
            seg = pts[start : k + 1]
            length = sum(math.hypot(seg[i + 1][0] - seg[i][0], seg[i + 1][1] - seg[i][1]) for i in range(len(seg) - 1))
            u = nid(refs[start], pts[start])
            v = nid(refs[k], pts[k])
            if u != v and length > 0:
                edges.append([u, v, round(length), c, ow])
                mid = simplify(seg, 20)[1:-1]
                g = []
                px, py = pts[start]
                for x, y in mid:
                    g += [x - px, y - py]
                    px, py = x, y
                geoms.append(g)
                # đèn tín hiệu nằm trên đoạn, cách đầu mút dưới 25 m → gắn cho đầu mút đó
                acc = 0
                for i in range(start, k + 1):
                    if i > start:
                        acc += math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
                    if refs[i] in signals:
                        if acc <= 250:
                            sig_nodes.add(u)
                        if length - acc <= 250:
                            sig_nodes.add(v)
            start = k

flat = []
px = py = 0
for x, y in coords:
    flat += [x - px, y - py]
    px, py = x, y
out = {
    "source": "© OpenStreetMap contributors (ODbL)",
    "center": {"lat": a.lat, "lon": a.lon},
    "unit": 0.1,
    "classes": CLASSES,
    "n": flat,
    "e": [x for e in edges for x in e],
    "g": geoms,
    "s": sorted(sig_nodes),
}
with open(a.out, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(f"nút {len(coords)}, đoạn {len(edges)}, nút có đèn {len(sig_nodes)}")
