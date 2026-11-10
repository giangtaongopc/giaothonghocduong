// GĐ3 vùng mù hình học: vùng quét khi rẽ (6 xe) + phân tích độ nhạy + so sánh định tính với hình minh hoạ chính thống.
//   npm run vision:gd3  → docs/vung-mu/gd3-bao-cao.md + docs/vung-mu/<xe>-quet-<re-phai|quay-dau>.svg
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SPEC_VERSION, VISION_VEHICLE_IDS, VISION_VEHICLES, type VehicleSpec } from "../src/game/vision/specs";
import { ALGO_VERSION, classify, directSees, STATE, traceVision, type TraceOptions, type VisionMap } from "../src/game/vision/trace";
import { buildScene, type V3 } from "../src/game/vision/scene";
import { minTurnRadius, sweep, sweepSvg, type Maneuver } from "../src/game/vision/sweep";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "vung-mu");
mkdirSync(OUT, { recursive: true });
const f = (x: number, d = 1) => x.toLocaleString("vi-VN", { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (a: number, b: number) => (b === 0 ? (a === 0 ? 0 : Infinity) : ((a - b) / b) * 100);
const sp = (x: number) => (Number.isFinite(x) ? `${x >= 0 ? "+" : ""}${f(x, 1)}%` : "mới xuất hiện");
const t0 = Date.now();
const L: string[] = [];

// ------------------------------------------------------------------------------------------------ 1. vùng quét
L.push(`# Vùng mù hình học – GĐ3: 6 loại xe, vùng quét khi rẽ, độ nhạy, so sánh định tính`);
L.push("");
L.push(
  `> Sinh tự động bởi \`npm run vision:gd3\` · thông số ${SPEC_VERSION} · thuật toán ${ALGO_VERSION}. **Mô hình hình học gần đúng, minh hoạ giáo dục; mọi thông số còn là giả định.** Vùng mù chi tiết từng xe: \`docs/vung-mu/<xe>-bao-cao.md\` (\`npm run vision:compute -- <xe>\`).`,
);
L.push("");
L.push(`## 1. Vùng quét khi rẽ (đặc tả mục 5)`);
L.push("");
L.push(
  `Bán kính quay = bán kính nhỏ nhất của tâm cầu sau theo góc lái tối đa (chiều dài cơ sở / tan góc lái) – trường hợp quét nhiều nhất. Vùng quét = phần thân xe đi qua NGOÀI hành lang của đầu xe (rộng bằng thân xe, dọc theo đường đi tâm cản trước).`,
);
L.push("");
L.push(
  `| Xe | Bán kính quay (m) | Rẽ phải 90° – phía trong cua: diện tích (m²) / cắt vào sâu (m) | Rẽ phải – phía ngoài cua: m² / văng ra (m) | Quay đầu – trong: m² / sâu (m) | Quay đầu – ngoài: m² / m |`,
);
L.push(`|---|---|---|---|---|---|`);
for (const id of VISION_VEHICLE_IDS) {
  const s = VISION_VEHICLES[id];
  const r: Record<Maneuver, ReturnType<typeof sweep>> = { "re-phai": sweep(s, "re-phai"), "quay-dau": sweep(s, "quay-dau") };
  for (const m of ["re-phai", "quay-dau"] as Maneuver[])
    writeFileSync(join(OUT, `${id}-quet-${m}.svg`), sweepSvg(r[m], `${s.name} · ${m === "re-phai" ? "rẽ phải 90°" : "quay đầu"} · R = ${f(r[m].radius)} m`, 9));
  const c = (x: ReturnType<typeof sweep>) => [`${f(x.inner)} / ${f(x.innerDepth, 2)}`, `${f(x.outer)} / ${f(x.outerDepth, 2)}`];
  L.push(`| ${s.name} | ${f(minTurnRadius(s))} | ${[...c(r["re-phai"]), ...c(r["quay-dau"])].join(" | ")} |`);
}
L.push("");
L.push(
  `Hình: \`docs/vung-mu/<xe>-quet-re-phai.svg\`, \`…-quet-quay-dau.svg\` (cam chấm: phía trong cua; tím gạch: phía ngoài cua; nét đứt xanh: đường đi tâm cản trước).`,
);
L.push("");

// ------------------------------------------------------------------------------------------------ 2. độ nhạy
const OPT: TraceOptions = { cell: 0.25, mirrorSamples: 128 };
function zones(spec: VehicleSpec, m: VisionMap, st: Uint8Array) {
  const z = { truoc: 0, trai: 0, phai: 0, sau: 0, frontLen: 0 };
  const g = m.grid;
  const Lv = spec.dims.length.v;
  const hw = spec.dims.width.v / 2;
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      if (st[j * g.nu + i] !== STATE.BLIND) continue;
      const u = g.u0 + (i + 0.5) * g.cell;
      const v = g.v0 + (j + 0.5) * g.cell;
      const k = v > 0 ? "truoc" : v < -Lv ? "sau" : u < 0 ? "trai" : "phai";
      z[k] += g.cell * g.cell;
    }
  // chiều dài vùng mù trước mũi xe: trong bề rộng xe, đi từ cản trước ra tới ô thấy được đầu tiên (lấy cột dài nhất)
  for (let i = 0; i < g.nu; i++) {
    const u = g.u0 + (i + 0.5) * g.cell;
    if (Math.abs(u) > hw) continue;
    let len = 0;
    for (let j = Math.ceil(-g.v0 / g.cell); j < g.nv; j++) {
      if (st[j * g.nu + i] !== STATE.BLIND) break;
      len = g.v0 + (j + 1) * g.cell;
    }
    z.frontLen = Math.max(z.frontLen, len);
  }
  return z;
}
const VARIANTS: [string, TraceOptions][] = [
  ["Mắt cao +10 cm", { eyeShift: [0, 0, 0.1] }],
  ["Mắt thấp −10 cm", { eyeShift: [0, 0, -0.1] }],
  ["Ghế lệch sang phải +10 cm", { eyeShift: [0.1, 0, 0] }],
  ["Ghế lệch sang trái −10 cm", { eyeShift: [-0.1, 0, 0] }],
  ["Ghế dịch lên trước +10 cm", { eyeShift: [0, 0.1, 0] }],
  ["Ghế dịch ra sau −10 cm", { eyeShift: [0, -0.1, 0] }],
  ["Gương xoay +5°", { mirrorYawDeg: 5 }],
  ["Gương xoay −5°", { mirrorYawDeg: -5 }],
];
L.push(`## 2. Phân tích độ nhạy (đặc tả 8.5) – người đi xe máy, ô ${f(OPT.cell!, 2)} m, ${OPT.mirrorSamples}×${OPT.mirrorSamples} mẫu / gương`);
L.push("");
L.push(`Thay đổi so với thông số gốc (%). Cột (a) chỉ gương chính, (b) thêm gương cầu lồi. "Dài trước" = chiều dài vùng mù trước mũi xe.`);
L.push("");
const sens: Record<string, number[]> = {};
const qual: string[] = [];
for (const id of VISION_VEHICLE_IDS) {
  const s = VISION_VEHICLES[id];
  const base = traceVision(s, "xe-may", OPT);
  const za = zones(s, base, classify(base, "a"));
  const zb = zones(s, base, classify(base, "b"));
  const tot = (z: typeof za) => z.truoc + z.trai + z.phai + z.sau;
  L.push(`### ${s.name}`);
  L.push("");
  L.push(
    `Gốc: (a) tổng ${f(tot(za))} m² (trước ${f(za.truoc)}, trái ${f(za.trai)}, phải ${f(za.phai)}, sau ${f(za.sau)}), dài trước ${f(za.frontLen, 2)} m · (b) tổng ${f(tot(zb))} m², hai bên ${f(zb.trai + zb.phai)} m².`,
  );
  L.push("");
  L.push(`| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |`);
  L.push(`|---|---|---|---|---|---|---|`);
  for (const [label, o] of VARIANTS) {
    const m = traceVision(s, "xe-may", { ...OPT, ...o });
    const a = zones(s, m, classify(m, "a"));
    const b = zones(s, m, classify(m, "b"));
    const row = [
      pct(tot(a), tot(za)),
      pct(a.truoc, za.truoc),
      pct(a.phai, za.phai),
      pct(a.trai, za.trai),
      pct(a.frontLen, za.frontLen),
      pct(b.trai + b.phai, zb.trai + zb.phai),
    ];
    (sens[label] ??= []).push(...row.filter(Number.isFinite).map(Math.abs));
    L.push(`| ${label} | ${row.map(sp).join(" | ")} |`);
  }
  L.push("");

  // so sánh định tính (đặc tả 8.6): phải rộng hơn trái; sát mũi xe mù; sát cửa phải mù; sau đuôi mù
  const sc = buildScene(s);
  const seen = (P: V3) => sc.eyes.some((e) => directSees(sc, e, P));
  const st = classify(base, "a");
  const at = (u: number, v: number) => {
    const g = base.grid;
    const i = Math.floor((u - g.u0) / g.cell);
    const j = Math.floor((v - g.v0) / g.cell);
    return st[j * g.nu + i];
  };
  const hw = s.dims.width.v / 2;
  const cabMid = -(s.cab.front.v + s.cab.back.v) / 2;
  qual.push(
    `| ${s.name} | ${za.phai > za.trai ? "✓" : "✗"} (${f(za.phai)} / ${f(za.trai)}) | ${!seen([0, 0.3, 1.0]) ? "✓" : "✗"} | ${at(hw + 0.3, cabMid) === STATE.BLIND ? "✓" : "✗ thấy"} | ${at(-hw - 0.3, cabMid) === STATE.BLIND ? "mù" : "thấy"} | ${at(0, -s.dims.length.v - 1) === STATE.BLIND ? "✓" : "✗"} | ${f(za.frontLen, 2)} m |`,
  );
  console.log(`${id}: xong độ nhạy (${Math.round((Date.now() - t0) / 1000)} s)`);
}
L.push(`### Thông số ảnh hưởng mạnh nhất (trung bình |thay đổi| trên 6 xe và các chỉ số)`);
L.push("");
L.push(`| Thay đổi | Trung bình | Lớn nhất |`);
L.push(`|---|---|---|`);
const rank = Object.entries(sens)
  .map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, Math.max(...v)] as const)
  .sort((a, b) => b[1] - a[1]);
for (const [k, avg, mx] of rank) L.push(`| ${k} | ${f(avg)}% | ${f(mx)}% |`);
L.push("");

L.push(`## 3. So sánh định tính với hình minh hoạ chính thống (đặc tả 8.6) – cấu hình (a) chỉ gương chính, người đi xe máy`);
L.push("");
L.push(
  `| Xe | Bên phải mù rộng hơn bên trái (phải / trái m²) | Sát mũi xe (0,3 m, cao 1 m) mù | Sát cửa phụ bên phải mù | Sát cửa tài xế bên trái | Sau đuôi mù | Dài vùng mù trước mũi xe |`,
);
L.push(`|---|---|---|---|---|---|---|`);
L.push(...qual);
L.push("");
L.push(
  `Ghi chú: hình minh hoạ chính thống (khuyến cáo của Cục CSGT – chờ người dùng gửi bản gốc để đối chiếu nguyên văn) vẽ 4 vùng: trước mũi xe, hai bên (bên phải lớn hơn), sau đuôi. Mô hình cho đúng các đặc điểm này ở cấu hình chỉ có gương chính; khi thêm gương cầu lồi (giả định bán kính 0,4 m) vùng mù hai bên gần như biến mất – điểm khác lớn nhất, phụ thuộc thông số gương chưa có nguồn.`,
);
L.push("");
L.push(`Thời gian chạy: ${f((Date.now() - t0) / 1000, 0)} giây.`);
writeFileSync(join(OUT, "gd3-bao-cao.md"), L.join("\n"));
console.log(`docs/vung-mu/gd3-bao-cao.md – ${Math.round((Date.now() - t0) / 1000)} s`);
