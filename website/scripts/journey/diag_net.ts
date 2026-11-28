// Chẩn đoán mạng làn sinh từ OSM (chạy: npx vite-node scripts/journey/diag_net.ts [bán kính] [giây])
import { readFileSync } from "node:fs";
import { buildNetwork } from "../../src/game/traffic/network";
import { TrafficSim } from "../../src/game/traffic/sim";
import type { OsmData } from "../../src/journey/osm";
import { buildRoadNet } from "../../src/journey/roadnet";

const R = Number(process.argv[2] ?? 330);
const SEC = Number(process.argv[3] ?? 60);
const data = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;
let t = performance.now();
const rn = buildRoadNet(data, { radius: R });
console.log(
  `buildRoadNet ${(performance.now() - t).toFixed(0)} ms: ${rn.edges.length} cạnh, ${rn.junctions.length} nút (${rn.junctions.filter((j) => j.signalized).length} có đèn), ${rn.config.lanes!.length} làn`,
);
for (const j of rn.junctions)
  console.log(`  ${j.id} half ${j.half.toFixed(1)} arms ${j.arms.length} ${j.signalized ? "ĐÈN" : ""} @ ${j.center.x.toFixed(0)},${j.center.y.toFixed(0)}`);
t = performance.now();
const net = buildNetwork(rn.config);
console.log(`buildNetwork ${(performance.now() - t).toFixed(0)} ms, entries ${net.entries.length}`);
t = performance.now();
const sim = new TrafficSim(net, { seed: 7, targetCount: 70, checkInvariants: process.argv[4] === "check" });
console.log(`new TrafficSim ${(performance.now() - t).toFixed(0)} ms`);
for (let s = 0; s < SEC; s += 10) {
  t = performance.now();
  sim.warmup(10);
  console.log(
    `t=${s + 10}s: ${(performance.now() - t).toFixed(0)} ms, xe ${sim.vehicles.length}, ${JSON.stringify({ ...sim.stats, minGap: +sim.stats.minGap.toFixed(2) })}`,
  );
}
// Xe đứng im lâu dù đèn xanh / không có đèn
const stuck = sim.vehicles.filter((v) => v.stoppedGreen > 20);
console.log(`\n${stuck.length} xe kẹt:`);
for (const v of stuck.slice(0, 25)) {
  console.log(
    `  #${v.id} ${v.type} lane ${v.lane.id} s ${v.s.toFixed(1)}/${v.lane.length.toFixed(1)} jn ${v.lane.junction ?? "-"} next ${v.nextLane?.id ?? "-"} res ${v.res ? v.res.path.conn.id : "-"} gap ${v.gapLimit.toFixed(1)} waitT ${v.waitT.toFixed(1)} stopped ${v.stoppedGreen.toFixed(0)}`,
  );
}
