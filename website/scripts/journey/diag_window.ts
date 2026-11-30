// Chẩn đoán: thời gian dựng một cửa sổ bản đồ (tải ô → mạng làn → lớp mặt đất → bộ đồ họa phố) tại vài điểm.
// Chạy: npx vite-node scripts/journey/diag_window.ts
import { readFileSync } from "node:fs";
import { assembleWindow, decodeTile, tilesAround, type RawTile, type TileIndex } from "../../src/journey/tiles";
import { buildJourneyMap } from "../../src/journey/world";
import { buildLayout } from "../../src/journey/layout";
import { buildStreetKit } from "../../src/journey/kit/frontage";

const base = "public/journey/tdn";
const index = JSON.parse(readFileSync(`${base}/index.json`, "utf8")) as TileIndex;
const R = 420;
for (const [name, cx, cy] of [
  ["trung tâm", 40, -30],
  ["dân cư dày", -1800, 900],
  ["Quận 4", 900, -1400],
  ["Bình Thạnh", 1500, 2400],
] as const) {
  let t = performance.now();
  const tiles = tilesAround(index, cx, cy, R).map((k) => decodeTile(JSON.parse(readFileSync(`${base}/${k}.json`, "utf8")) as RawTile, index.unit));
  const data = assembleWindow(index, tiles, cx, cy, R);
  const tLoad = performance.now() - t;
  t = performance.now();
  const map = buildJourneyMap(data);
  const tMap = performance.now() - t;
  t = performance.now();
  const layout = buildLayout(data, map.rn, map.walk);
  const tLay = performance.now() - t;
  t = performance.now();
  const kit = buildStreetKit(data, map.rn);
  const tKit = performance.now() - t;
  console.log(
    `${name}: nhà ${data.buildings.length}, đường ${data.roads.length} | tải ô ${tLoad.toFixed(0)} ms · mạng làn ${tMap.toFixed(0)} ms · mặt đất ${tLay.toFixed(0)} ms · bộ đồ họa phố ${tKit.toFixed(0)} ms (căn mặt tiền ${kit.lots.length}, khối ${kit.backs.length})`,
  );
}
