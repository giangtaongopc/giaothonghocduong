// ẢNH LỚP CHẨN ĐOÁN (Việc 2) – trước (bản đồ ở git HEAD) / sau (thuật toán hiện tại).
//   npx vite-node scripts/vision_debug.ts [xe] [người]  → docs/vung-mu/chan-doan/<xe>-<người>-{truoc,sau}.svg
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { debugSvg, statesSvg } from "../src/game/vision/debugSvg";
import { traceVision } from "../src/game/vision/trace";
import { VISION_VEHICLES, type PersonId, type VisionVehicleId } from "../src/game/vision/specs";
import { VisionTable, type VisionDataFile } from "../src/game/vision/visionData";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const id = (process.argv[2] ?? "container") as VisionVehicleId;
const person = (process.argv[3] ?? "xe-may") as PersonId;
const spec = VISION_VEHICLES[id];
const OUT = join(ROOT, "docs", "vung-mu", "chan-doan");
mkdirSync(OUT, { recursive: true });
const map = traceVision(spec, person, { cell: 0.25, mirrorSamples: 256 });
const { svg, edge } = debugSvg(spec, person, map, "SAU khi sửa – lớp chẩn đoán");
writeFileSync(join(OUT, `${id}-${person}-sau.svg`), svg);
try {
  const raw = execSync(`git show HEAD:website/src/game/vision/data/${id}.json`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();
  const t = new VisionTable(JSON.parse(raw) as VisionDataFile);
  writeFileSync(
    join(OUT, `${id}-${person}-truoc.svg`),
    statesSvg(spec, person, t.grid, t.states(person, "a"), "TRƯỚC khi sửa", `Thuật toán ${t.file.algoVersion}, thông số ${t.file.specVersion}.`),
  );
} catch (e) {
  console.warn("không đọc được bản đồ cũ từ git:", (e as Error).message);
}
console.log(`→ docs/vung-mu/chan-doan/${id}-${person}-{truoc,sau}.svg; ô mù chạm biên: ${edge}`);
