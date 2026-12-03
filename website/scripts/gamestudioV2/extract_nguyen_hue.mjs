// Trích vùng phố đi bộ Nguyễn Huệ từ ô dữ liệu Hành trình (public/journey/tdn, © OpenStreetMap contributors – ODbL;
// nhà bổ sung từ Overture Maps nếu ô có) → public/gs2/maps/nguyen-hue.json cho GameStudio V2 (V8.8 ART-04).
//
// Hệ toạ độ ra: gốc = trung điểm trục phố đi bộ, trục +Z dọc phố hướng về Trụ sở UBND TP.HCM, +X sang phải khi nhìn về UBND.
// Đơn vị mét. Không thêm chi tiết suy đoán: chỉ lấy hình học có trong dữ liệu; thông số thiếu (độ cao nhà) ghi "inferred".
//
// Chạy: node scripts/gamestudioV2/extract_nguyen_hue.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const TDN = path.join(ROOT, "public/journey/tdn");
const OUT = path.join(ROOT, "public/gs2/maps/nguyen-hue.json");
const index = JSON.parse(fs.readFileSync(path.join(TDN, "index.json"), "utf8"));
const unit = index.unit ?? 0.1;

function pts(q) {
  const out = [];
  let x = 0,
    y = 0;
  for (let i = 0; i + 1 < q.length; i += 2) {
    x += q[i];
    y += q[i + 1];
    out.push([x * unit, y * unit]);
  }
  return out;
}

// Vùng lấy (toạ độ gốc trường, mét): trục Nguyễn Huệ từ Lê Thánh Tôn tới Tôn Đức Thắng + hai dãy nhà (CORE),
// v2 (THÀNH PHỐ GĐ2): mở lên phía bắc tới quá trường Trần Đại Nghĩa (gốc toạ độ) 150 m.
// Hệ toạ độ địa phương vẫn tính chỉ từ CORE để mọi toạ độ nhiệm vụ cũ (world/slice.ts) giữ nguyên.
const CORE = { x0: -260, x1: 520, y0: -820, y1: -200 };
const BOX = { x0: -260, x1: 520, y0: -820, y1: 150 };
const inRect =
  (R) =>
  ([x, y]) =>
    x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
const inBox = inRect(BOX);
const inCore = inRect(CORE);

const roads = new Map(),
  buildings = new Map(),
  parts = new Map(),
  areas = new Map(),
  nodes = new Map();
for (const f of fs.readdirSync(TDN)) {
  if (!/^-?\d+_-?\d+\.json$/.test(f)) continue;
  const t = JSON.parse(fs.readFileSync(path.join(TDN, f), "utf8"));
  const take = (arr, map, kind) => {
    for (const r of arr ?? []) {
      if (map.has(r.id)) continue;
      const p = r.q ? pts(r.q) : r.p ? [[r.p[0] * unit, r.p[1] * unit]] : [];
      if (!p.length || !p.some(inBox)) continue;
      const { q, n, p: _p, h, src, ...rest } = r;
      map.set(r.id, { ...rest, kind: rest.kind ?? kind, pts: p, ...(h ? { holes: h.map(pts) } : {}) });
    }
  };
  take(t.r, roads, "road");
  take(t.b, buildings, "building");
  take(t.p, parts, "part");
  take(t.a, areas, "area");
  take(t.n, nodes, "node");
}

// Trục phố: các đoạn "Nguyễn Huệ" → hồi quy hướng chính (PCA).
const nh = [...roads.values()].filter((r) => r.name === "Nguyễn Huệ" && r.pts.some(inCore)).flatMap((r) => r.pts);
if (!nh.length) throw new Error("Không thấy đường Nguyễn Huệ trong dữ liệu");
const cx = nh.reduce((s, p) => s + p[0], 0) / nh.length,
  cy = nh.reduce((s, p) => s + p[1], 0) / nh.length;
let sxx = 0,
  syy = 0,
  sxy = 0;
for (const [x, y] of nh) {
  sxx += (x - cx) ** 2;
  syy += (y - cy) ** 2;
  sxy += (x - cx) * (y - cy);
}
let ang = 0.5 * Math.atan2(2 * sxy, sxx - syy); // hướng trục chính
let dir = [Math.cos(ang), Math.sin(ang)];
// hướng +Z = về phía UBND
const ubnd = [...buildings.values()].find((b) => /Trụ sở Ủy ban nhân dân Thành phố/.test(b.name ?? ""));
if (ubnd) {
  const u = ubnd.pts.reduce((s, p) => [s[0] + p[0] / ubnd.pts.length, s[1] + p[1] / ubnd.pts.length], [0, 0]);
  if ((u[0] - cx) * dir[0] + (u[1] - cy) * dir[1] < 0) dir = [-dir[0], -dir[1]];
}
// toạ độ địa phương: z dọc trục (về UBND), x = TRÁI khi nhìn +Z (nhìn từ trên: trái của hướng dir là (−dir.y, dir.x)).
// three.js dùng hệ tay phải, Y lên: đứng nhìn về +Z thì +X nằm bên TRÁI màn hình. Bản v2 cũ lấy x = phải → cả phố bị lật
// gương (xe trông như đi bên trái). Sửa 03/12/2026 (v3).
const left = [-dir[1], dir[0]];
const toLocal = ([x, y]) => {
  const dx = x - cx,
    dy = y - cy;
  return [+(dx * left[0] + dy * left[1]).toFixed(2) || 0, +(dx * dir[0] + dy * dir[1]).toFixed(2)];
};
const conv = (o) => ({ ...o, pts: o.pts.map(toLocal), ...(o.holes ? { holes: o.holes.map((h) => h.map(toLocal)) } : {}) });

const LEVEL_H = 3.4;
const out = {
  source: "© OpenStreetMap contributors (ODbL) – trích từ public/journey/tdn; nhà bổ sung Overture Maps (CDLA-Permissive-2.0) nếu có trong ô",
  generator: "scripts/gamestudioV2/extract_nguyen_hue.mjs v3",
  frame: {
    note: "Gốc = trung điểm các điểm đường Nguyễn Huệ; +Z dọc phố về Trụ sở UBND TP.HCM; +X bên trái khi nhìn về UBND (hệ tay phải của three.js, Y lên – không lật gương); mét",
    originFromSchool: [+cx.toFixed(2), +cy.toFixed(2)],
    axisEastNorth: [+dir[0].toFixed(5), +dir[1].toFixed(5)],
    // Trường THPT chuyên Trần Đại Nghĩa = gốc toạ độ của dữ liệu public/journey/tdn (10.77926, 106.70127)
    schoolLocal: toLocal([0, 0]),
  },
  levelHeightInferred: LEVEL_H,
  roads: [...roads.values()].map(conv),
  buildings: [...buildings.values()].map(conv),
  parts: [...parts.values()].map(conv),
  areas: [...areas.values()].map(conv),
  nodes: [...nodes.values()].map(conv),
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out));
const kinds = (arr, key) =>
  Object.entries(arr.reduce((m, o) => ((m[o[key] ?? "?"] = (m[o[key] ?? "?"] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14);
console.log("roads", out.roads.length, kinds(out.roads, "highway"));
console.log("buildings", out.buildings.length, "parts", out.parts.length, "areas", out.areas.length, kinds(out.areas, "kind"));
console.log("nodes", out.nodes.length, kinds(out.nodes, "kind"));
console.log(
  "axis deg (east=0)",
  ((Math.atan2(dir[1], dir[0]) * 180) / Math.PI).toFixed(1),
  "origin",
  out.frame.originFromSchool,
  "bytes",
  fs.statSync(OUT).size,
);
const named = out.buildings.filter((b) => b.name).map((b) => `${b.name} @${b.pts[0]}`);
console.log(named.slice(0, 30).join("\n"));
