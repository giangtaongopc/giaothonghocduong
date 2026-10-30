// Công cụ dòng lệnh của Thuật toán A (chạy qua Vitest vì cần engine giao thông – xem scripts/scenario_tool.mjs):
//   npm run scenario:validate [-- 1000]                → kiểm định mọi mẫu (A8), ghi báo cáo JSON + Markdown
//   npm run scenario:bank -- <mã mẫu> <số câu>          → sinh kho câu (hạt giống ngẫu nhiên an toàn), ghi tệp JSON để nhập
// Chạy bình thường (npm test) thì bỏ qua.
import { randomInt } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { it } from "vitest";
import { TEMPLATES, templateById } from "../../supabase/functions/_shared/algo/templates/index.ts";
import { buildBank, validateTemplate, type ValidationReport } from "./generate";

const TASK = process.env.SCEN_TASK;
const OUT = process.env.SCEN_OUT ?? "";

function markdown(reps: ValidationReport[]): string {
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const rows = reps.map(
    (r) =>
      `| ${r.template}@${r.version} | ${r.seeds} | ${pct(r.successRate)} | ${r.failures.constraint + r.failures.param}/${r.failures.slot}/${r.failures.invariant}/${r.failures.counterfactual} | ${pct(r.counterfactualRejectRate)} | ${r.distinct} | ${r.answerPositions.join(" / ")} | ${r.difficulty.min}…${r.difficulty.max} (tb ${r.difficulty.mean}) | ${r.avgMs} ms | ${r.pass ? "ĐẠT" : "CHƯA ĐẠT"} |`,
  );
  return [
    "# Báo cáo kiểm định mẫu tình huống – Thuật toán A",
    "",
    `Engine ${reps[0]?.engine}, tạo lúc ${new Date().toISOString()}. Mỗi mẫu chạy hạt giống liên tiếp; ngưỡng duyệt ${pct(reps[0]?.threshold ?? 0.99)}.`,
    "Thất bại: ràng buộc / khe / bất biến / phản chứng. Phản chứng = lựa chọn đúng không an toàn hoặc lựa chọn sai không nguy hiểm rõ rệt.",
    "",
    "| Mẫu | Hạt giống | Thành công | Thất bại (r/k/b/p) | Loại do phản chứng | Biến thể khác nhau | Vị trí đáp án đúng | Độ khó (logit) | Thời gian sinh | Kết luận |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
    "## Kết quả mô phỏng từng lựa chọn (trên các biến thể đã qua bất biến)",
    ...reps.flatMap((r) => [
      "",
      `### ${r.template}`,
      ...Object.entries(r.outcomes).map(([k, o]) => `- ${k}: an toàn ${o.safe}, nguy hiểm ${o.danger}, chưa rõ ${o.unclear}`),
      Object.keys(r.counterfactualFailures).length ? `- Bị loại: ${JSON.stringify(r.counterfactualFailures)}` : "- Không biến thể nào bị loại do phản chứng",
      Object.keys(r.invariantFailures).length ? `- Bất biến hỏng: ${JSON.stringify(r.invariantFailures)}` : "- Không biến thể nào hỏng bất biến",
    ]),
    "",
  ].join("\n");
}

it.runIf(TASK === "validate")(
  "kiểm định mọi mẫu",
  async () => {
    const seeds = Number(process.env.SCEN_SEEDS ?? 1000);
    const reps: ValidationReport[] = [];
    for (const t of TEMPLATES) reps.push(await validateTemplate(t, { seeds }));
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(`${OUT}.json`, JSON.stringify(reps, null, 2));
    writeFileSync(`${OUT}.md`, markdown(reps));
  },
  3_600_000,
);

it.runIf(TASK === "bank")(
  "sinh kho câu",
  async () => {
    const t = templateById(process.env.SCEN_TEMPLATE ?? "");
    if (!t) throw new Error(`Không có mẫu ${process.env.SCEN_TEMPLATE}`);
    // SECURITY: hạt giống kho câu lấy từ bộ sinh ngẫu nhiên an toàn của hệ điều hành (không đoán trước được)
    const batch = await buildBank(t, { count: Number(process.env.SCEN_COUNT ?? 200), startSeed: randomInt(0, 2 ** 32 - 1) });
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, JSON.stringify(batch));
  },
  3_600_000,
);
