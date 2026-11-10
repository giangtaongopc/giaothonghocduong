// Sinh docs/vung-mu-thong-so.md TỪ src/game/vision/specs.ts (một nguồn sự thật – không chép tay bảng số).
//   npm run vision:specs-doc
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  checkVehicle,
  flattenParams,
  LIMITS,
  MIRROR_SETUPS,
  PERSON_IDS,
  PERSONS,
  SOURCES,
  SPEC_VERSION,
  VISIBLE_RULES,
  VISION_VEHICLE_IDS,
  VISION_VEHICLES,
  type P,
  type SourceId,
} from "../src/game/vision/specs.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const f = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const KIND: Record<string, string> = {
  catalogue: "Catalogue",
  "quy-chuan": "Quy chuẩn",
  "van-ban": "Văn bản",
  "nghien-cuu": "Nghiên cứu",
  "gia-dinh": "**GIẢ ĐỊNH**",
};
const src = (s: SourceId) => `${KIND[SOURCES[s].kind]} \`${s}\``;
const p = (x: P) => `${f(x.v)} <sub>${x.s}</sub>`;

const L: string[] = [];
L.push(`# Vùng mù hình học – bảng thông số xe và người bị khuất`);
L.push("");
L.push(
  `> Tự sinh từ \`src/game/vision/specs.ts\` (phiên bản **${SPEC_VERSION}**) bằng \`npm run vision:specs-doc\` – sửa số ở file .ts rồi chạy lại, **không sửa tay file này**.`,
);
L.push(
  `> Đặc tả: \`Doc/promptvungmumoi.md\`, giai đoạn 1 (chưa tính vùng mù). Đơn vị: mét, độ. Toạ độ cục bộ: u sang phải, v về phía trước (âm = sau cản trước), z lên trên; gốc tại tâm cản trước trên mặt đường; tài xế ngồi bên trái.`,
);
L.push("");

const all = VISION_VEHICLE_IDS.flatMap((id) => flattenParams(VISION_VEHICLES[id]).map((x) => ({ ...x, id })));
const persons = PERSON_IDS.flatMap((id) => flattenParams(PERSONS[id]).map((x) => ({ ...x, id })));
const count = (arr: { s: SourceId }[], kind: string) => arr.filter((x) => SOURCES[x.s].kind === kind).length;
L.push(`## Tóm tắt`);
L.push("");
L.push(`| | Tổng số thông số | Có nguồn văn bản / catalogue | **Còn là giả định** |`);
L.push(`|---|---|---|---|`);
L.push(`| 6 loại xe | ${all.length} | ${all.length - count(all, "gia-dinh")} | **${count(all, "gia-dinh")}** |`);
L.push(`| 3 loại người | ${persons.length} | ${persons.length - count(persons, "gia-dinh")} | **${count(persons, "gia-dinh")}** |`);
L.push("");
L.push(
  `Kiểm tra tự động (\`checkVehicle\`): ${VISION_VEHICLE_IDS.map((id) => `${id} ${checkVehicle(VISION_VEHICLES[id]).length ? "❌" : "✓"}`).join(" · ")} – không vượt trần TT 12/2025 (dài ≤ ${f(LIMITS.length)} m, rộng ≤ ${f(LIMITS.width)} m, cao ≤ ${f(LIMITS.height)} m; xe chở công te nơ ≤ ${f(LIMITS.heightContainer)} m), mắt trong cabin và cao hơn táp-lô, nhô trước + chiều dài cơ sở + nhô sau = chiều dài.`,
);
L.push("");

L.push(`## Danh mục nguồn`);
L.push("");
L.push(`| Mã | Loại | Tên | Chi tiết |`);
L.push(`|---|---|---|---|`);
for (const [id, s] of Object.entries(SOURCES)) L.push(`| \`${id}\` | ${KIND[s.kind]} | ${s.title} | ${s.detail} |`);
L.push("");

L.push(`## Kích thước, cabin, mắt tài xế, động học`);
L.push("");
const rows: [string, (id: (typeof VISION_VEHICLE_IDS)[number]) => string][] = [
  [
    "Dài × rộng × cao",
    (id) => {
      const d = VISION_VEHICLES[id].dims;
      return `${p(d.length)} × ${p(d.width)} × ${p(d.height)}`;
    },
  ],
  [
    "Thân sau cabin: rộng, nóc, gầm",
    (id) => {
      const b = VISION_VEHICLES[id].body;
      return `${p(b.width)}, ${p(b.top)}, ${p(b.bottom)}`;
    },
  ],
  [
    "Cabin: mép trước – mép sau (lùi)",
    (id) => {
      const c = VISION_VEHICLES[id].cab;
      return `${p(c.front)} – ${p(c.back)}`;
    },
  ],
  [
    "Cabin: nửa rộng, sàn, nóc",
    (id) => {
      const c = VISION_VEHICLES[id].cab;
      return `${p(c.halfWidth)}, ${p(c.floor)}, ${p(c.roof)}`;
    },
  ],
  [
    "Mép táp-lô / nắp capo (cao, lùi)",
    (id) => {
      const c = VISION_VEHICLES[id].cab;
      return `${p(c.dash.z)}, ${p(c.dash.back)}`;
    },
  ],
  ["Mép trên kính chắn gió", (id) => p(VISION_VEHICLES[id].cab.windshieldTop)],
  [
    "Cột A (rộng, sâu)",
    (id) => {
      const a = VISION_VEHICLES[id].cab.pillarA;
      return `${p(a.width)}, ${p(a.depth)}`;
    },
  ],
  [
    "Cột B (lùi, rộng)",
    (id) => {
      const b = VISION_VEHICLES[id].cab.pillarB;
      return `${p(b.back)}, ${p(b.width)}`;
    },
  ],
  [
    "Kính cửa: bệ trái / phải, mép trên, mép sau",
    (id) => {
      const w = VISION_VEHICLES[id].cab.sideWindow;
      return `${p(w.sillLeft)} / ${p(w.sillRight)}, ${p(w.top)}, ${p(w.back)}`;
    },
  ],
  ["Tâm vùng mắt (u, v, z)", (id) => VISION_VEHICLES[id].eye.center.map(p).join(", ")],
  [
    "Bán kính vùng mắt (ngang, dọc, trước–sau)",
    (id) => {
      const r = VISION_VEHICLES[id].eye.radius;
      return `${p(r.lateral)}, ${p(r.vertical)}, ${p(r.foreAft)}`;
    },
  ],
  ["Quay đầu tối đa / nửa góc nhìn (°)", (id) => `${p(VISION_VEHICLES[id].eye.headYawMaxDeg)} / ${p(VISION_VEHICLES[id].eye.fieldHalfDeg)}`],
  [
    "Nhô trước, chiều dài cơ sở, nhô sau",
    (id) => {
      const k = VISION_VEHICLES[id].kinematics;
      return `${p(k.frontOverhang)}, ${p(k.wheelbase)}, ${p(k.rearOverhang)}`;
    },
  ],
  ["Góc lái tối đa (°)", (id) => p(VISION_VEHICLES[id].kinematics.maxSteerDeg)],
  [
    "Rơ moóc: chốt kéo lùi, dài, chốt → trục, gập tối đa",
    (id) => {
      const k = VISION_VEHICLES[id].kinematics;
      return k.trailerLength ? `${p(k.kingpinBack!)}, ${p(k.trailerLength)}, ${p(k.kingpinToTrailerAxle!)}, ${p(k.maxArticulationDeg!)}°` : "–";
    },
  ],
  [
    "Lưới tính: ± ngang, trước, sau, ô",
    (id) => {
      const gr = VISION_VEHICLES[id].grid;
      return `±${f(gr.side)}, ${f(gr.front)}, ${f(gr.rear)}, ${f(gr.cell)}`;
    },
  ],
];
L.push(`| Thông số | ${VISION_VEHICLE_IDS.map((id) => VISION_VEHICLES[id].name).join(" | ")} |`);
L.push(`|---|${VISION_VEHICLE_IDS.map(() => "---").join("|")}|`);
for (const [label, fn] of rows) L.push(`| ${label} | ${VISION_VEHICLE_IDS.map(fn).join(" | ")} |`);
L.push("");
L.push(`<sub>Chữ nhỏ sau mỗi số là mã nguồn (bảng Danh mục nguồn).</sub>`);
L.push("");

L.push(`## Gương và camera`);
L.push("");
L.push(
  `Cấu hình so sánh (đặc tả 3.5): ${Object.entries(MIRROR_SETUPS)
    .map(([k, m]) => `**(${k})** ${m.label}`)
    .join("; ")}.`,
);
L.push("");
for (const id of VISION_VEHICLE_IDS) {
  const s = VISION_VEHICLES[id];
  L.push(`### ${s.name}`);
  L.push("");
  L.push(`| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |`);
  L.push(`|---|---|---|---|---|---|---|`);
  for (const m of s.mirrors)
    L.push(
      `| ${m.id} | ${m.cls} | ${m.shape === "flat" ? "phẳng" : "cầu lồi"} | ${m.radius ? p(m.radius) : "–"} | ${m.center.map(p).join(", ")} | ${p(m.size[0])} × ${p(m.size[1])} | (${m.aim.join(", ")}) |`,
    );
  const c = s.camera;
  L.push(`| ${c.id} (camera) | camera | – | – | ${c.pos.map(p).join(", ")} | góc nhìn ${p(c.hFovDeg)}° × ${p(c.vFovDeg)}° | (${c.dir.join(", ")}) |`);
  L.push("");
}

L.push(`## Người bị khuất (cột đứng tại mỗi ô lưới)`);
L.push("");
L.push(`| Loại | Khoảng cao | Điểm đặc trưng |`);
L.push(`|---|---|---|`);
for (const id of PERSON_IDS) {
  const q = PERSONS[id];
  L.push(`| ${q.name} | ${p(q.hMin)} – ${p(q.hMax)} | ${q.points.map((x) => `${x.label} ${p(x.z)}`).join("; ")} |`);
}
L.push("");
L.push(
  `**Tiêu chí "tài xế nhìn thấy"** (cấu hình): mặc định thấy đỉnh đầu / mũ HOẶC ≥ ${VISIBLE_RULES.macDinh.minShare * 100}% điểm đặc trưng; tiêu chí chặt: thấy đỉnh đầu VÀ ≥ ${VISIBLE_RULES.chat.minShare * 100}% điểm – GĐ2 báo cả hai để chọn.`,
);
L.push("");

L.push(`## Việc cần làm để thay giả định (theo mức ảnh hưởng dự kiến – GĐ3 đo độ nhạy để xác nhận)`);
L.push("");
L.push(
  `1. **Mắt tài xế (cao, lùi, sang trái) + mép táp-lô / nắp capo** của từng xe – quyết định vùng mù phía trước. Nguồn: catalogue (chiều cao cabin, ghế), hoặc đo trên xe thật.`,
);
L.push(
  `2. **Vị trí, cỡ, bán kính cong, góc chỉnh của gương** – quyết định vùng mù hai bên. Nguồn: văn bản về gương chiếu hậu ô tô của Việt Nam (nếu có) / UN ECE R46; catalogue phụ tùng gương.`,
);
L.push(
  `3. **Kích thước bao, chiều dài cơ sở, nhô trước – sau** của mẫu xe phổ biến (đầu kéo, tải thùng, trộn, bồn, buýt, giường nằm) – catalogue nhà sản xuất.`,
);
L.push(`4. **Chiều cao học sinh đi bộ / đi xe đạp / đi xe máy** – số liệu nhân trắc học trẻ em Việt Nam, chiều cao yên xe phổ biến.`);
L.push(`5. **Góc lái, góc gập tối đa** (cho vùng quét khi rẽ – GĐ3) – catalogue (bán kính quay vòng nhỏ nhất).`);
L.push("");
L.push(
  `**Mâu thuẫn cần chọn:** chế độ lái 3D dùng xe tải thùng 8,6 × 2,4 m (heavy.ts), trang chuyên đề 2D dùng xe tải nhẹ 6,2 × 2,0 m (bigVehicles.ts). Bảng này lấy xe 8,6 m; khi có catalogue sẽ thống nhất một mẫu cho cả hai nơi.`,
);
L.push("");

writeFileSync(join(ROOT, "docs", "vung-mu-thong-so.md"), L.join("\n"));
console.log(`docs/vung-mu-thong-so.md: ${all.length + persons.length} thông số, ${count(all, "gia-dinh") + count(persons, "gia-dinh")} giả định`);
