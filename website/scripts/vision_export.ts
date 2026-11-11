// GĐ5 – XUẤT DỮ LIỆU TÍNH SẴN cho web (trang chuyên đề, 3 màn chơi, thuật toán A): mỗi xe một tệp
// src/game/vision/data/<xe>.json gồm trạng thái từng ô (thân xe / thấy trực tiếp / qua gương / qua camera / mù) cho
// 3 loại người × 4 cấu hình gương, nén theo dải (RLE). Web KHÔNG dò tia lúc chạy – chỉ tra bảng (visionData.ts).
//   npm run vision:export               (cả 6 xe)
//   npm run vision:export -- xe-buyt    (một xe)
// Hội tụ đã kiểm ở GĐ2–3 (N 256 → 512 < 0,4%); ở đây dùng N = 256, ô 0,25 m.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PERSON_IDS, SPEC_VERSION, VISION_VEHICLES, type MirrorSetup, type VisionVehicleId } from "../src/game/vision/specs";
import { ALGO_VERSION, blindArea, classify, traceVision } from "../src/game/vision/trace";
import { encodeStates, STANDARD_SETUP, TOPIC_PERSON, VisionTable, zonesForFile, type VisionDataFile, type ZonesFile } from "../src/game/vision/visionData";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "game", "vision", "data");
mkdirSync(OUT, { recursive: true });
const CELL = 0.25;
const N = 256;
const SETUPS: MirrorSetup[] = ["a", "b", "c", "d"];
const arg = process.argv[2];
// "-- zones": chỉ dựng lại zones.json từ các tệp đã có (khi đổi STANDARD_SETUP)
const ids = (arg === "zones" ? [] : arg ? [arg] : Object.keys(VISION_VEHICLES)) as VisionVehicleId[];

for (const id of ids) {
  const spec = VISION_VEHICLES[id];
  if (!spec) throw new Error(`Không có xe ${id}`);
  const t0 = Date.now();
  const file: VisionDataFile = {
    id,
    specVersion: SPEC_VERSION,
    algoVersion: ALGO_VERSION,
    mirrorSamples: N,
    grid: null as unknown as VisionDataFile["grid"],
    persons: {} as VisionDataFile["persons"],
    areas: {} as VisionDataFile["areas"],
  };
  for (const person of PERSON_IDS) {
    const m = traceVision(spec, person, { cell: CELL, mirrorSamples: N });
    file.grid = m.grid;
    file.persons[person] = {} as Record<MirrorSetup, string>;
    file.areas[person] = {} as Record<MirrorSetup, number>;
    for (const s of SETUPS) {
      const st = classify(m, s);
      file.persons[person][s] = encodeStates(st);
      file.areas[person][s] = Math.round(blindArea(st, m.grid) * 10) / 10;
    }
    console.log(`${id} · ${person}: ${m.ms} ms`);
  }
  const path = join(OUT, `${id}.json`);
  writeFileSync(path, JSON.stringify(file) + "\n");
  console.log(`→ ${path} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

// ---- zones.json: đa giác 4 vùng (người TOPIC_PERSON) theo cấu hình chuẩn – nạp đồng bộ ở bigVehicles.ts. Hình minh hoạ CẠNH THẲNG
// (kiểu tam giác, người dùng duyệt 11/11): rút gọn sai số TOL = 0,45 m, không bo góc (ROUND = 0 lần Chaikin). Test twoModes.test.ts
// bảo đảm mọi điểm lệch so với bảng tra chính xác đều nằm sát viền (≤ 0,5 m).
const TOL = Number(process.env.ZTOL ?? 0.45);
const ROUND = Number(process.env.ZROUND ?? 0);
const zones: ZonesFile = { setup: STANDARD_SETUP, person: TOPIC_PERSON, tol: TOL, vehicles: {} as ZonesFile["vehicles"] };
for (const id of Object.keys(VISION_VEHICLES) as VisionVehicleId[]) {
  const path = join(OUT, `${id}.json`);
  if (!existsSync(path)) throw new Error(`Thiếu ${path} – chạy npm run vision:export`);
  const t = new VisionTable(JSON.parse(readFileSync(path, "utf8")) as VisionDataFile);
  if (t.file.specVersion !== SPEC_VERSION || t.file.algoVersion !== ALGO_VERSION) throw new Error(`${id}.json đã cũ (thông số / thuật toán đổi) – xuất lại`);
  zones.vehicles[id] = zonesForFile(t, TOPIC_PERSON, STANDARD_SETUP, TOL, ROUND);
}
writeFileSync(join(OUT, "zones.json"), JSON.stringify(zones) + "\n");
console.log(`→ zones.json (cấu hình ${STANDARD_SETUP})`);
