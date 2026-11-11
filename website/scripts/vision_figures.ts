// 6 HÌNH CHO THUYẾT MINH (đặc tả mục 9): mỗi xe một hình, cấu hình gương chuẩn, người đi xe máy.
//   npm run vision:figures → docs/vung-mu/hinh/<xe>.svg (bản PNG 2x xuất bằng trình duyệt – xem docs/vung-mu-phuong-phap.md)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { figureSvg } from "../src/game/vision/figure";
import { VISION_VEHICLES, type VisionVehicleId } from "../src/game/vision/specs";
import { VisionTable, type VisionDataFile } from "../src/game/vision/visionData";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "vung-mu", "hinh");
mkdirSync(OUT, { recursive: true });
for (const id of Object.keys(VISION_VEHICLES) as VisionVehicleId[]) {
  const t = new VisionTable(JSON.parse(readFileSync(join(ROOT, "src", "game", "vision", "data", `${id}.json`), "utf8")) as VisionDataFile);
  writeFileSync(join(OUT, `${id}.svg`), figureSvg(id, t) + "\n");
  console.log(`→ docs/vung-mu/hinh/${id}.svg`);
}
