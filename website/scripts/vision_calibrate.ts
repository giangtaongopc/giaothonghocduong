// HIỆU CHỈNH GƯƠNG 6 XE theo QCVN 33:2024/BGTVT Phụ lục A + mục 2.1.3.2 (src/game/vision/calibrate.ts):
//   npm run vision:calibrate   → src/game/vision/data/mirrorCalibration.ts + docs/vung-mu/hieu-chinh-guong.md
// Sau đó: npm run vision:specs-doc && npm run vision:export (thông số đổi → tính lại bản đồ).
// Hiệu chỉnh luôn xuất phát từ hướng GIẢ ĐỊNH ban đầu (defaultAim) nên chạy lại cho cùng kết quả.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildScene } from "../src/game/vision/scene";
import { calibrateMirrorRadius, HORIZON, type Calibration } from "../src/game/vision/calibrate";
import { VISION_VEHICLES, type VisionVehicleId } from "../src/game/vision/specs";
import { MIRROR_CALIBRATION } from "../src/game/vision/data/mirrorCalibration";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLS: Record<string, string> = { main: "II (chính)", wide: "IV (góc rộng)", close: "V (quan sát gần)", front: "VI (phía trước)" };
const pct = (x: number) => `${Math.round(x * 100)}%`;

// "-- <xe>": chỉ hiệu chỉnh một xe, giữ nguyên kết quả các xe khác
const only = process.argv[2] as VisionVehicleId | undefined;
const result: Record<string, Record<string, { aim: number[]; radius: number | null; coverage: number }>> = only
  ? (JSON.parse(JSON.stringify(MIRROR_CALIBRATION)) as typeof result)
  : {};
const rows: string[] = [];
for (const id of (only ? [only] : Object.keys(VISION_VEHICLES)) as VisionVehicleId[]) {
  const spec = VISION_VEHICLES[id];
  const sc = buildScene(spec, { eyeCenterOnly: true });
  result[id] = {};
  for (const m of spec.mirrors) {
    const t0 = Date.now();
    const c: Calibration = calibrateMirrorRadius(sc, m, m.defaultAim, 30, 2);
    result[id][m.id] = { aim: c.aim, radius: c.radius, coverage: Math.round(c.coverage * 1000) / 1000 };
    rows.push(
      `| ${spec.name} | ${m.id} | ${CLS[m.cls]} | ${c.radius === null ? "phẳng" : `${c.radius.toLocaleString("vi-VN")} m`} | ${pct(c.coverageBefore)} | ${pct(c.coverage)} ${c.coverage >= 1 ? "✓" : "✗ KHÔNG ĐẠT"} | ${c.dYawDeg}° / ${c.dPitchDeg}° | ${c.points} |`,
    );
    console.log(`${id}/${m.id}: r=${c.radius ?? "phẳng"} ${pct(c.coverageBefore)}→${pct(c.coverage)} (${Date.now() - t0} ms)`);
  }
}

const body = `// SINH TỰ ĐỘNG bằng npm run vision:calibrate (scripts/vision_calibrate.ts) – KHÔNG sửa tay.
// Hiệu chỉnh gương theo QCVN 33:2024/BGTVT Phụ lục A (phạm vi quan sát) + mục 2.1.3.2 (bán kính cong tối thiểu).
export interface MirrorCal {
  aim: [number, number, number];
  radius: number | null;
  coverage: number;
}
export const MIRROR_CALIBRATION: Partial<Record<string, Record<string, MirrorCal>>> = ${JSON.stringify(result, null, 2)};
`;
writeFileSync(join(ROOT, "src", "game", "vision", "data", "mirrorCalibration.ts"), body);

mkdirSync(join(ROOT, "docs", "vung-mu"), { recursive: true });
writeFileSync(
  join(ROOT, "docs", "vung-mu", "hieu-chinh-guong.md"),
  `# Hiệu chỉnh gương theo QCVN 33:2024/BGTVT

Sinh tự động bằng \`npm run vision:calibrate\` – không sửa tay.

**Căn cứ:** QCVN 09:2024/BGTVT Phụ lục C mục C.1 (xe phải lắp ít nhất 02 gương chính loại II hoặc III; loại I, IV, V, VI tuỳ chọn) và mục C.3 (phạm vi quan sát của gương lắp trên xe phải phù hợp Phụ lục A của QCVN 33:2024/BGTVT); QCVN 33:2024/BGTVT mục 2.1.3.1–2.1.3.2 (gương phẳng hoặc lồi; r ≥ 1200 mm loại II, ≥ 300 mm loại IV–V, ≥ 200 mm loại VI) và Phụ lục A.

**Cách làm:** với mỗi gương, thử các bán kính cong cho phép từ ít cong tới cong nhất (gương loại II: phẳng, 3 m, 2 m, 1,5 m, 1,2 m). Với mỗi bán kính, xoay hướng chỉnh giả định ±30° (ngang, dọc) bước 2° và kiểm từng điểm mặt đường bắt buộc có thấy qua gương từ tâm vùng mắt hay không (có tính thân xe che khuất). Chọn **gương ít cong nhất** có hướng thấy trọn vùng bắt buộc ("gương yếu nhất còn đạt quy chuẩn" – vùng mù lớn nhất có thể, nghiêng về phía an toàn cho học sinh); trong các hướng đạt, chọn hướng ở giữa vùng đạt.

**Giả định cách lấy mẫu:** "tới đường chân trời" lấy tới ${HORIZON} m sau điểm mắt; dải 4,5 m của gương loại IV lấy từ 1,5 m tới 10 m sau điểm mắt (chỗ bắt đầu dải 15 m); "điểm mắt quan sát" = tâm vùng mắt. Vị trí lắp và cỡ mặt gương vẫn là giả định (lớn hơn cỡ tối thiểu Bảng 1 QCVN 33).

| Xe | Gương | Loại (QCVN 33) | Bán kính cong | Thấy vùng bắt buộc – hướng giả định | Sau hiệu chỉnh | Xoay ngang / dọc | Số điểm |
|---|---|---|---|---|---|---|---|
${rows.join("\n")}

Gương KHÔNG ĐẠT giữ hướng giả định (specs.ts) – cần vị trí / cỡ gương thật (catalogue).
`,
);
console.log("→ src/game/vision/data/mirrorCalibration.ts, docs/vung-mu/hieu-chinh-guong.md");
