// Chạy công cụ Thuật toán A (src/scenarioA/tools.run.test.ts) qua Vitest – cần engine giao thông nên không chạy thẳng
// bằng Node được. Kết quả ghi vào thư mục Doc/ của dự án (không đưa lên git).
//   node scripts/scenario_tool.mjs validate [số hạt giống]
//   node scripts/scenario_tool.mjs bank <mã mẫu> [số câu]
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const [task, a, b] = process.argv.slice(2);
const day = new Date().toISOString().slice(0, 10);
const doc = fileURLToPath(new URL("../../Doc/", import.meta.url));
const env = { ...process.env, SCEN_TASK: task };
if (task === "validate") {
  env.SCEN_SEEDS = a ?? "1000";
  env.SCEN_OUT = `${doc}kiem-dinh-thuat-toan-A`;
} else if (task === "bank" && a) {
  env.SCEN_TEMPLATE = a;
  env.SCEN_COUNT = b ?? "200";
  env.SCEN_OUT = `${doc}kho-cau-sinh-san/${a}-${day}.json`;
} else {
  console.error("Cách dùng: validate [số hạt giống] | bank <mã mẫu> [số câu]");
  process.exit(2);
}
const vitest = fileURLToPath(new URL("../node_modules/vitest/vitest.mjs", import.meta.url));
const r = spawnSync(process.execPath, [vitest, "run", "src/scenarioA/tools.run.test.ts"], { env, stdio: "inherit" });
if (r.status === 0) console.log(`Đã ghi: ${env.SCEN_OUT}`);
process.exit(r.status ?? 1);
