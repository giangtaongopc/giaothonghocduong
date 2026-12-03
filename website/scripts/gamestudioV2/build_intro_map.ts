/**
 * Dữ liệu cho màn mở đầu GameStudio V2 (Trái Đất → Việt Nam → TP.HCM → phố đi bộ Nguyễn Huệ) – một tệp nhỏ, vẽ bằng Canvas 2D.
 *
 *   npx --yes vite-node scripts/gamestudioV2/build_intro_map.ts -- <ne_50m_land.geojson> <ne_10m_minor_islands.geojson>  *     <ne_50m_admin_0_boundary_lines_land.geojson> <vn-borders.json>
 *   (vn-borders.json sinh bằng scripts/gamestudioV2/extract_vn_borders.py từ bản trích OSM Việt Nam)
 *
 * Nguồn:
 * - Đất liền: Natural Earth 1:50m "land" (PUBLIC DOMAIN, naturalearthdata.com).
 * - Biên giới quốc gia: biên giới Việt Nam – Trung Quốc / Lào / Campuchia và ranh giới 34 tỉnh/thành (từ 01/7/2025) lấy từ OSM
 *   (ODbL); các nước khác: Natural Earth 1:50m boundary lines land (public domain) THEO GÓC NHÌN VIỆT NAM (cột FCLASS_VN), chỉ
 *   vẽ "International boundary" – bỏ đoạn tranh chấp / giới tuyến / chưa xác định. Chỉ ranh giới trên đất liền, không vẽ trên biển.
 *   Tệp gốc tải về ngoài repo (không commit); tệp sinh ra giản lược mạnh, vùng Đông Nam Á giữ chi tiết hơn.
 * - Thành phố: public/journey/tdn/graph.json (đường) + overview.json (mặt nước, cây xanh) – © OpenStreetMap contributors (ODbL),
 *   toạ độ đông/bắc (m) tính từ trường Trần Đại Nghĩa; chỉ giữ đường lớn, giản lược.
 * Không dùng ảnh vệ tinh hay ảnh bản đồ của bên thứ ba.
 */
import fs from "node:fs";
import path from "node:path";
import { decodeGraph } from "../../src/journey/route";

type P = [number, number];

const landPath = process.argv.slice(2).find((a) => a.endsWith("land.geojson"));
const islandsPath = process.argv.slice(2).find((a) => a.endsWith("minor_islands.geojson"));
if (!landPath || !islandsPath) throw new Error("Cần ne_50m_land.geojson và ne_10m_minor_islands.geojson");
const neLinesPath = process.argv.slice(2).find((a) => a.endsWith("boundary_lines_land.geojson"));
const vnBordersPath = process.argv.slice(2).find((a) => a.endsWith("vn-borders.json"));
if (!neLinesPath || !vnBordersPath) throw new Error("Cần ne_50m_admin_0_boundary_lines_land.geojson và vn-borders.json");

/** Cắt vòng (kinh/vĩ độ) theo hình chữ nhật – Sutherland–Hodgman. */
function clipRect(ring: P[], x0: number, y0: number, x1: number, y1: number): P[] {
  let out = ring;
  const edges: [(p: P) => boolean, (a: P, b: P) => P][] = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ];
  for (const [inside, cut] of edges) {
    const inp = out;
    out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i];
      const b = inp[(i + 1) % inp.length];
      if (inside(a)) out.push(a);
      if (inside(a) !== inside(b)) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}
/** Ô 10° – đa giác lớn (Á – Âu…) chia nhỏ để khi chiếu quả cầu, phần vượt qua mép chỉ sai trong một ô nhỏ sát mép. */
const CELL = 10;

/** Douglas–Peucker (vòng khép kín: bỏ điểm lặp cuối trước khi giản lược). */
function simplify(input: P[], tol: number): P[] {
  const closed = input.length > 2 && input[0][0] === input[input.length - 1][0] && input[0][1] === input[input.length - 1][1];
  const pts = closed ? input.slice(0, -1) : input;
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const L = Math.hypot(dx, dy) || 1e-12;
    let best = -1;
    let bi = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L;
      if (d > best) {
        best = d;
        bi = i;
      }
    }
    if (best > tol) {
      keep[bi] = 1;
      stack.push([a, bi], [bi, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

const area = (r: P[]) => {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return Math.abs(s / 2);
};
const q = (v: number, d: number) => Math.round(v * d) / d;

// ---------------------------------------------------------------- đất liền
const SEA = { x0: 96, x1: 124, y0: 0, y1: 26 };
const inSea = (r: P[]) => r.some(([x, y]) => x >= SEA.x0 && x <= SEA.x1 && y >= SEA.y0 && y <= SEA.y1);
const gj = JSON.parse(fs.readFileSync(landPath, "utf-8")) as { features: { geometry: { type: string; coordinates: unknown } }[] };
const land: P[][][] = [];
for (const f of gj.features) {
  const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as P[][][];
  for (const poly of polys) {
    const sea = inSea(poly[0]);
    const tol = sea ? 0.03 : 0.2;
    const minArea = sea ? 0.004 : 2;
    const rings = poly
      .map((r, i) => ({ r: simplify(r, tol), i }))
      .filter(({ r, i }) => r.length >= 4 && (i > 0 || area(r) >= minArea))
      .map(({ r }) => r.map(([x, y]) => [q(x, sea ? 100 : 10), q(y, sea ? 100 : 10)] as P));
    if (!rings.length || area(rings[0]) < minArea) continue;
    const xs = rings[0].map((p) => p[0]);
    const ys = rings[0].map((p) => p[1]);
    const [bx0, bx1, by0, by1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (bx1 - bx0 <= CELL && by1 - by0 <= CELL) {
      land.push(rings);
      continue;
    }
    for (let cx = Math.floor(bx0 / CELL) * CELL; cx < bx1; cx += CELL)
      for (let cy = Math.floor(by0 / CELL) * CELL; cy < by1; cy += CELL) {
        const part = rings.map((r) => clipRect(r, cx, cy, cx + CELL, cy + CELL).map(([x, y]) => [q(x, 1000), q(y, 1000)] as P)).filter((r) => r.length >= 3);
        if (part.length && part[0].length >= 3 && area(part[0]) > 1e-6) land.push(part);
      }
  }
}

// ---------------------------------------------------------------- Hoàng Sa, Trường Sa (Natural Earth 10m minor islands, public domain)
// Lấy tâm các đảo nằm trong khung hai quần đảo; vẽ thành chấm có kích thước tối thiểu để luôn nhìn thấy khi thu nhỏ.
const HS = { x0: 111, x1: 113.2, y0: 15.6, y1: 17.3 };
const TS = { x0: 111.5, x1: 116.5, y0: 6.5, y1: 12 };
const isl = JSON.parse(fs.readFileSync(islandsPath, "utf-8")) as typeof gj;
const islands: { hs: P[]; ts: P[] } = { hs: [], ts: [] };
for (const f of isl.features) {
  const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as P[][][];
  for (const poly of polys) {
    const r = poly[0];
    const c: P = [q(r.reduce((a, p) => a + p[0], 0) / r.length, 1000), q(r.reduce((a, p) => a + p[1], 0) / r.length, 1000)];
    const inBox = (b: typeof HS) => c[0] >= b.x0 && c[0] <= b.x1 && c[1] >= b.y0 && c[1] <= b.y1;
    if (inBox(HS)) islands.hs.push(c);
    else if (inBox(TS)) islands.ts.push(c);
  }
}

// ---------------------------------------------------------------- ranh giới đất liền (kinh/vĩ độ × 1e4, mảng phẳng chênh lệch)
const B_SCALE = 1e4;
const encodeDeg = (ls: P[][]) =>
  ls
    .filter((l) => l.length >= 2)
    .map((l) => {
      const r = l.map(([x, y]) => [Math.round(x * B_SCALE), Math.round(y * B_SCALE)] as P);
      const o: number[] = [r[0][0], r[0][1]];
      for (let i = 1; i < r.length; i++) o.push(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
      return o;
    });
const vnB = JSON.parse(fs.readFileSync(vnBordersPath, "utf-8")) as { vn: P[][]; prov: P[][]; count: number };
if (vnB.count !== 34) throw new Error(`vn-borders.json có ${vnB.count} tỉnh/thành (cần 34)`);
const vnLines = vnB.vn.map((l) => simplify(l, 0.002));
const provLines = vnB.prov.map((l) => simplify(l, 0.003));
// lưới 0,25° các điểm biên giới VN (OSM) – bỏ đoạn Natural Earth trùng (tránh hai nét lệch nhau)
const near = new Set<string>();
for (const l of vnB.vn) for (const [x, y] of l) near.add(`${Math.round(x * 4)},${Math.round(y * 4)}`);
const nearVn = ([x, y]: P) => {
  const gx = Math.round(x * 4);
  const gy = Math.round(y * 4);
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (near.has(`${gx + dx},${gy + dy}`)) return true;
  return false;
};
const neB = JSON.parse(fs.readFileSync(neLinesPath, "utf-8")) as {
  features: { properties: Record<string, string | null>; geometry: { type: string; coordinates: unknown } }[];
};
const intlLines: P[][] = [];
let skippedDisputed = 0;
for (const f of neB.features) {
  const cls = f.properties.FCLASS_VN ?? f.properties.FEATURECLA;
  if (cls !== "International boundary (verify)") {
    skippedDisputed++;
    continue;
  }
  const parts = (f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates) as P[][];
  for (const l of parts) {
    if (l.filter(nearVn).length > l.length * 0.5) continue;
    intlLines.push(simplify(l, 0.03));
  }
}
const borders = { scale: B_SCALE, intl: encodeDeg(intlLines), vn: encodeDeg(vnLines), prov: encodeDeg(provLines) };

// ---------------------------------------------------------------- thành phố (m, đông/bắc từ trường)
const tdn = "public/journey/tdn";
const raw = JSON.parse(fs.readFileSync(path.join(tdn, "graph.json"), "utf-8"));
const g = decodeGraph(raw);
const index = JSON.parse(fs.readFileSync(path.join(tdn, "index.json"), "utf-8")) as { center: { lat: number; lon: number }; radius: number };
const ov = JSON.parse(fs.readFileSync(path.join(tdn, "overview.json"), "utf-8")) as {
  water: { o: P[]; h?: P[][] }[];
  green: { o: P[]; h?: P[][] }[];
};
const MAJOR = new Set(["trunk", "primary"]);
const MID = new Set(["secondary"]);
/** Mã hoá gọn: mỗi đường = mảng phẳng [x0, y0, dx1, dy1, …] (m, số nguyên). */
const flat = (ls: P[][]) =>
  ls.map((l) => {
    const o: number[] = [l[0][0], l[0][1]];
    for (let i = 1; i < l.length; i++) o.push(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    return o;
  });
const lines = (keep: Set<string>, tol: number): P[][] => {
  const out: P[][] = [];
  for (let e = 0; e < g.eu.length; e++) {
    if (!keep.has(g.classes[g.ecls[e]])) continue;
    const pts: P[] = [[g.xs[g.eu[e]], g.ys[g.eu[e]]], ...g.egeo[e].map((p) => [p.x, p.y] as P), [g.xs[g.ev[e]], g.ys[g.ev[e]]]];
    out.push(simplify(pts, tol).map(([x, y]) => [Math.round(x), Math.round(y)] as P));
  }
  return out;
};
/** Nối các đoạn cạnh thành đường dài (nút bậc 2 nối liền) rồi giản lược – bớt kích thước tệp. */
const stitch = (segs: P[][], tol: number): P[][] => {
  const key = (p: P) => `${Math.round(p[0])},${Math.round(p[1])}`;
  const ends = new Map<string, number[]>();
  segs.forEach((l, i) => {
    for (const k of [key(l[0]), key(l[l.length - 1])]) ends.set(k, [...(ends.get(k) ?? []), i]);
  });
  const used = new Uint8Array(segs.length);
  const out: P[][] = [];
  const extend = (line: P[]) => {
    for (;;) {
      const k = key(line[line.length - 1]);
      const c = (ends.get(k) ?? []).filter((i) => !used[i]);
      if ((ends.get(k) ?? []).length !== 2 || c.length !== 1) return line;
      const i = c[0];
      used[i] = 1;
      const l = key(segs[i][0]) === k ? segs[i] : [...segs[i]].reverse();
      line = [...line, ...l.slice(1)];
    }
  };
  segs.forEach((l, i) => {
    if (used[i]) return;
    used[i] = 1;
    let line = extend([...l]);
    line = extend([...line].reverse());
    out.push(simplify(line, tol));
  });
  return out;
};
const polys = (list: { o: P[]; h?: P[][] }[], minArea: number) =>
  list.filter((p) => area(p.o) >= minArea).map((p) => [p.o, ...(p.h ?? [])].map((r) => simplify(r, 10).map(([x, y]) => [Math.round(x), Math.round(y)] as P)));

const out = {
  source:
    "Đất liền: Natural Earth 1:50m land + 1:10m minor islands (Hoàng Sa, Trường Sa) (public domain). Biên giới: Natural Earth 1:50m boundary lines land theo góc nhìn Việt Nam (public domain) + biên giới Việt Nam và ranh giới 34 tỉnh/thành © OpenStreetMap contributors (ODbL). Thành phố: © OpenStreetMap contributors (ODbL) qua public/journey/tdn. Sinh bởi scripts/gamestudioV2/build_intro_map.ts",
  generator: "gs2-intro v1",
  center: index.center,
  /** nhãn chữ (vị trí nhãn gần đúng, chỉ để đặt chữ – không phải toạ độ đo đạc) */
  labels: [
    // "Việt Nam": neo ngay ngoài bờ biển miền Trung (Quảng Ngãi), chữ chạy ra Biển Đông – không đè lên lãnh thổ nước láng giềng;
    // chật (điện thoại, nhìn xa) thì thử ngoài khơi Phú Yên / Khánh Hòa
    {
      text: "Việt Nam",
      lon: 109.3,
      lat: 15.1,
      level: 0,
      align: "left",
      alts: [
        [109.7, 13.1],
        [109.6, 12.0],
      ],
    },
    { text: "Quần đảo Hoàng Sa (Việt Nam)", lon: 112.0, lat: 16.5, level: 1 },
    { text: "Quần đảo Trường Sa (Việt Nam)", lon: 114.2, lat: 10.0, level: 1 },
    { text: "Biển Đông", lon: 113.6, lat: 12.8, level: 2 },
    { text: "TP. Hồ Chí Minh", lon: index.center.lon, lat: index.center.lat, level: 3 },
  ],
  land,
  islands,
  borders,
  city: {
    radius: index.radius,
    major: flat(stitch(lines(MAJOR, 8), 8)),
    mid: flat(stitch(lines(MID, 10), 10)),
    water: polys(ov.water, 4000).map(flat),
    green: polys(ov.green, 6000).map(flat),
  },
};
fs.mkdirSync("public/gs2/intro", { recursive: true });
const file = "public/gs2/intro/intro-map.json";
fs.writeFileSync(file, JSON.stringify(out));
console.log(
  file,
  (fs.statSync(file).size / 1024).toFixed(0),
  "KB · land",
  land.length,
  "· HS",
  islands.hs.length,
  "· TS",
  islands.ts.length,
  "· major",
  out.city.major.length,
  "· mid",
  out.city.mid.length,
  "· biên giới",
  borders.intl.length,
  "+",
  borders.vn.length,
  "(bỏ",
  skippedDisputed,
  "đoạn tranh chấp/chưa xác định) · ranh tỉnh",
  borders.prov.length,
);
