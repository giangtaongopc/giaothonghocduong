// Tính sẵn vùng mù hình học (đặc tả Doc/promptvungmumoi.md – GĐ2: xe container) → hình SVG + báo cáo số liệu.
//   npm run vision:compute            (mặc định: container)
//   npm run vision:compute -- xe-tai  (một xe khác – GĐ3)
// Kiểm hội tụ theo đặc tả 3.4: mật độ tia mặc định N và 2N, diện tích vùng mù phải đổi < 2% → dừng với mã lỗi nếu không đạt.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MIRROR_SETUPS, PERSON_IDS, PERSONS, SPEC_VERSION, VISION_VEHICLES, type MirrorSetup, type VisionVehicleId } from "../src/game/vision/specs";
import { ALGO_VERSION, blindArea, classify, STATE, traceVision, type VisionMap } from "../src/game/vision/trace";
import { visionSvg } from "../src/game/vision/svg";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "vung-mu");
mkdirSync(OUT, { recursive: true });
const id = (process.argv[2] ?? "container") as VisionVehicleId;
const spec = VISION_VEHICLES[id];
if (!spec) throw new Error(`Không có xe ${id}`);
const CELL = 0.2;
const N = 256;
const SETUPS: MirrorSetup[] = ["a", "b", "c", "d"];
const f = (x: number, d = 1) => x.toLocaleString("vi-VN", { maximumFractionDigits: d, minimumFractionDigits: d });

/** Diện tích mù chia theo hướng so với cabin (m²): trước (v > 0), trái / phải (ngang thân xe), sau (sau đuôi xe). */
function byZone(m: VisionMap, st: Uint8Array) {
  const z = { truoc: 0, trai: 0, phai: 0, sau: 0 };
  const g = m.grid;
  const L = spec.dims.length.v;
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      if (st[j * g.nu + i] !== STATE.BLIND) continue;
      const u = g.u0 + (i + 0.5) * g.cell;
      const v = g.v0 + (j + 0.5) * g.cell;
      const k = v > 0 ? "truoc" : v < -L ? "sau" : u < 0 ? "trai" : "phai";
      z[k] += g.cell * g.cell;
    }
  return z;
}

const lines: string[] = [];
const conv: string[] = [];
let ok = true;
const t0 = Date.now();
for (const person of PERSON_IDS) {
  const m = traceVision(spec, person, { cell: CELL, mirrorSamples: N });
  const m2 = traceVision(spec, person, { cell: CELL, mirrorSamples: N * 2 });
  for (const s of SETUPS) {
    const st = classify(m, s);
    const z = byZone(m, st);
    const strict = blindArea(classify(m, s, "chat"), m.grid);
    lines.push(
      `| ${PERSONS[person].name} | (${s}) ${MIRROR_SETUPS[s].label} | ${f(blindArea(st, m.grid))} | ${f(z.truoc)} | ${f(z.trai)} | ${f(z.phai)} | ${f(z.sau)} | ${f(strict)} |`,
    );
    writeFileSync(join(OUT, `${id}-${person}-${s}.svg`), visionSvg(m, st, `${spec.name} · ${PERSONS[person].name} · (${s}) ${MIRROR_SETUPS[s].label}`, 12));
    const a = blindArea(st, m.grid);
    const b = blindArea(classify(m2, s), m2.grid);
    const d = Math.abs(a - b) / b;
    if (d >= 0.02) ok = false;
    conv.push(`| ${PERSONS[person].name} | (${s}) | ${f(a)} | ${f(b)} | ${f(d * 100, 2)}% ${d < 0.02 ? "✓" : "✗"} |`);
  }
  console.log(`${person}: ${m.ms} ms (N=${N}), ${m2.ms} ms (N=${2 * N}); tia gương ${m.rays.mirror.toLocaleString("vi-VN")}`);
}
const sec = (Date.now() - t0) / 1000;

const md = [
  `# Vùng mù hình học – ${spec.name} (GĐ2)`,
  "",
  `> Sinh tự động bởi \`npm run vision:compute -- ${id}\` · thông số ${SPEC_VERSION} · thuật toán ${ALGO_VERSION} · ô lưới ${f(CELL, 2)} m · ${N}×${N} điểm mẫu / gương · 7 điểm vùng mắt · thời gian ${f(sec, 0)} giây (gồm cả lần kiểm hội tụ ${2 * N}×${2 * N}).`,
  `> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±${spec.grid.side} m ngang, ${spec.grid.front} m trước mũi xe, ${spec.grid.rear} m sau đuôi.`,
  "",
  `## Diện tích vùng mù (m²)`,
  "",
  `| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |`,
  `|---|---|---|---|---|---|---|---|`,
  ...lines,
  "",
  `Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.`,
  "",
  `## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)`,
  "",
  `| Người | Cấu hình | N = ${N} | N = ${2 * N} | Chênh lệch |`,
  `|---|---|---|---|---|`,
  ...conv,
  "",
  `Kết luận: ${ok ? "**ĐẠT** ở mọi tổ hợp." : "**CHƯA ĐẠT** – tăng mật độ tia."}`,
  "",
  `## Hình`,
  "",
  ...PERSON_IDS.flatMap((p) => SETUPS.map((s) => `- ${PERSONS[p].name} (${s}): \`docs/vung-mu/${id}-${p}-${s}.svg\``)),
  "",
].join("\n");
writeFileSync(join(OUT, `${id}-bao-cao.md`), md);
console.log(`docs/vung-mu/${id}-bao-cao.md – ${f(sec, 0)} giây, hội tụ ${ok ? "ĐẠT" : "CHƯA ĐẠT"}`);
if (!ok) process.exit(1);
