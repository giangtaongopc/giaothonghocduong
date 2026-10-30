// Báo cáo nghiệm thu Thuật toán E (GĐ3): khớp bộ kiểm tra Chương VI, ma trận độ phủ quy tắc × câu, kiểm tra đột biến,
// kiểm tra ngẫu nhiên diện rộng, thời gian giải. Chạy: npm run algo:yield [-- <số cảnh ngẫu nhiên>] → ghi
// ../Doc/kiem-dinh-thuat-toan-E.md và .json (Doc/ không đưa lên git).
import { writeFileSync } from "node:fs";
import { CHUONG6 } from "../supabase/functions/_shared/algo/yield/chuong6.ts";
import { evaluateAll } from "../supabase/functions/_shared/algo/yield/evaluate.ts";
import { sampleYieldScene } from "../supabase/functions/_shared/algo/yield/generate.ts";
import { activeRules, RULES, RULESET_VERSION } from "../supabase/functions/_shared/algo/yield/rules.ts";
import { solve } from "../supabase/functions/_shared/algo/yield/solve.ts";
import { generateYieldQuestion } from "../supabase/functions/_shared/algo/yield/question.ts";

const N = Number(process.argv[2] ?? 100000);
const ASK: Record<string, string> = { "thu-tu": "thứ tự", "di-truoc": "đi trước", nhuong: "phải nhường", cuoi: "đi cuối" };
const CAUSE: Record<string, string> = {
  khop: "khớp",
  "khong-du-xac-dinh": "luật không đủ xác định",
  "khac-dap-an": "khác đáp án",
  "nhieu-phuong-an": "nhiều phương án cùng khớp",
};

const base = evaluateAll(CHUONG6);
const withRePhai = evaluateAll(CHUONG6, { enable: ["DX-RE-PHAI-TRUOC-RE-TRAI"] });
const withBoth = evaluateAll(CHUONG6, { enable: ["DX-RE-PHAI-TRUOC-RE-TRAI", "DX-DA-VAO-NUT"] });
const ok = (rs: typeof base) => rs.filter((r) => r.match).length;

const active = activeRules();
const coverage = active.map((r) => ({ code: r.code, cases: base.filter((x) => x.solution.edges.some((e) => e.rule === r.code)).map((x) => x.so) }));
const basePick = base.map((r) => r.pick);
const mutation = active.map((r) => {
  const m = evaluateAll(CHUONG6, { disable: [r.code] });
  return { code: r.code, broken: m.filter((x, i) => x.pick !== basePick[i]).map((x) => x.so) };
});

const stat: Record<string, { n: number; khong: number; xe: number }> = {};
const t0 = performance.now();
for (let i = 1; i <= N; i++) {
  const s = sampleYieldScene(i);
  const r = solve(s);
  if (r.status === "khong-hop-le") throw new Error(`cảnh ${i} không hợp lệ: ${r.errors.join("; ")}`);
  stat[s.kind] ??= { n: 0, khong: 0, xe: 0 };
  stat[s.kind].n++;
  stat[s.kind].xe += s.vehicles.length;
  if (r.status === "khong-du-xac-dinh") stat[s.kind].khong++;
}
const msPer = (performance.now() - t0) / N;

const L: string[] = [];
L.push(`# Kiểm định Thuật toán E – máy suy luận nhường đường (GĐ3)`, "");
L.push(
  `Bảng quy tắc ${RULESET_VERSION}, sinh ${new Date().toISOString().slice(0, 10)}. Mô tả ${CHUONG6.length} câu: Claude 30/10/2026 – CHƯA có người soát.`,
  "",
);
L.push(`## 1. Bộ kiểm tra chính thức Chương VI (bộ 600 câu, Cục CSGT 2025)`, "");
L.push(`- Chỉ quy tắc CÓ CĂN CỨ: **khớp ${ok(base)}/${base.length}**`);
L.push(`- Bật thêm đề xuất "rẽ phải trước rẽ trái" (chưa có căn cứ): khớp ${ok(withRePhai)}/${base.length}`);
L.push(`- Bật thêm cả "xe đã vào nơi giao nhau đi trước" (chưa có căn cứ): khớp ${ok(withBoth)}/${base.length}`, "");
L.push(`| Câu | Hỏi | Máy chọn | Đáp án | Kết quả | Quy tắc đã dùng |`, `|---|---|---|---|---|---|`);
for (const r of base) {
  const c = CHUONG6.find((x) => x.so === r.so)!;
  L.push(`| ${r.so} | ${ASK[c.ask]} | ${r.pick === null ? "–" : r.pick + 1} | ${r.answer + 1} | ${CAUSE[r.cause]} | ${r.solution.rulesUsed.join(", ")} |`);
}
L.push("", "### Câu lệch – nguyên nhân", "");
for (const r of base.filter((x) => !x.match)) {
  const c = CHUONG6.find((x) => x.so === r.so)!;
  L.push(`- **Câu ${r.so}** (${CAUSE[r.cause]}): ${r.solution.proof.slice(-2).join(" ")}${c.note ? ` _Ghi chú mô tả: ${c.note}_` : ""}`);
}
L.push("", `## 2. Bảng quy tắc`, "");
L.push(
  `Pha tín hiệu (xét TRƯỚC khi xếp thứ tự – xe không được phép đi ở pha này thì "phải chờ"): hiệu lệnh người điều khiển (Luật 36 Điều 11 khoản 3; xe ưu tiên cũng phải theo – Điều 27 khoản 4) → đèn đỏ / vàng (Điều 11 khoản 4; xe ưu tiên điểm a–d được đi không phụ thuộc đèn). Nút có đèn thì không xét biển đường ưu tiên (QCVN 41 Điều 8).`,
  "",
);
L.push(`| Tầng | Mã | Tên | Trạng thái | Căn cứ |`, `|---|---|---|---|---|`);
for (const r of [...RULES].sort((a, b) => a.tier - b.tier))
  L.push(`| ${r.tier} | ${r.code} | ${r.name} | ${r.status} | ${r.basis.map((b) => b.label).join("; ") || "CHƯA CÓ"} |`);
L.push(
  "",
  `## 3. Ma trận độ phủ (quy tắc × câu chính thức) + kiểm tra đột biến`,
  "",
  `| Quy tắc | Câu dùng quy tắc | Bỏ quy tắc thì câu đổi kết quả | Kiểm chứng |`,
  `|---|---|---|---|`,
);
for (const c of coverage) {
  const m = mutation.find((x) => x.code === c.code)!;
  L.push(`| ${c.code} | ${c.cases.join(", ") || "–"} | ${m.broken.join(", ") || "–"} | ${m.broken.length ? "đã kiểm chứng" : "CẦN THẨM ĐỊNH"} |`);
}
L.push(
  "",
  `## 4. Kiểm tra ngẫu nhiên diện rộng (${N.toLocaleString("vi-VN")} cảnh)`,
  "",
  `| Loại nút | Số cảnh | Xe / cảnh | "Không đủ xác định" |`,
  `|---|---|---|---|`,
);
for (const [k, v] of Object.entries(stat)) L.push(`| ${k} | ${v.n} | ${(v.xe / v.n).toFixed(1)} | ${((100 * v.khong) / v.n).toFixed(1)}% |`);
L.push("", `Thời gian giải trung bình: ${(msPer * 1000).toFixed(0)} µs / cảnh (Node, máy phát triển). Không lỗi, không treo.`, "");

// ── Sinh câu hỏi (GĐ4) ───────────────────────────────────────────────────────────────────────────────────────────
const NQ = 10000;
let made = 0;
let tries = 0;
const asks: Record<string, number> = {};
const mis: Record<string, number> = {};
const bs: number[] = [];
const tq = performance.now();
for (let i = 1; i <= NQ; i++) {
  const q = generateYieldQuestion(i);
  if (!q) continue;
  made++;
  tries += q.tries;
  asks[q.ask] = (asks[q.ask] ?? 0) + 1;
  bs.push(q.difficulty.b);
  for (const o of q.options) if (o.misconception) mis[o.misconception] = (mis[o.misconception] ?? 0) + 1;
}
const qMs = (performance.now() - tq) / NQ;
const nDis = Object.values(mis).reduce((a, b) => a + b, 0);
bs.sort((a, b) => a - b);
L.push(`## 5. Sinh câu hỏi bằng E (${NQ.toLocaleString("vi-VN")} hạt giống)`, "");
L.push(`- Sinh được ${made}/${NQ} câu (${((100 * made) / NQ).toFixed(1)}%), trung bình ${(tries / made).toFixed(2)} lần thử, ${qMs.toFixed(2)} ms / câu.`);
L.push(
  `- Dạng câu: ${Object.entries(asks)
    .map(([k, v]) => `${k} ${v}`)
    .join(", ")}.`,
);
L.push(`- Độ khó tiên nghiệm b: thấp nhất ${bs[0]}, trung vị ${bs[Math.floor(bs.length / 2)]}, cao nhất ${bs[bs.length - 1]}.`, "");
L.push(`| Phương án nhiễu | Số lần | Tỉ lệ |`, `|---|---|---|`);
for (const [k, v] of Object.entries(mis).sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} | ${((100 * v) / nDis).toFixed(1)}% |`);
L.push("");
L.push(`## 6. Căn cứ còn thiếu`, "");
L.push(
  `- "Rẽ phải trước rẽ trái" khi hai xe ngược chiều cùng chuyển hướng (câu 496, 517, 534): Luật 36 Điều 15 khoản 3 buộc xe chuyển hướng nhường xe đi ngược chiều – khi CẢ HAI cùng chuyển hướng thì văn bản không phân định.`,
);
L.push(
  `- "Xe đã vào nơi giao nhau được đi trước" (câu 493 – xe con A đi trước cả xe cứu thương): chưa thấy nguyên văn trong Luật 36 / QCVN 41 (chỉ có với đèn vàng – Điều 11 khoản 4 điểm b, đèn chữ thập đỏ – QCVN 41 mục 6.2.4).`,
);
L.push(
  `- R.122 "Dừng lại" (QCVN 41 D.1 b) buộc cả xe ưu tiên dừng, trong khi Luật 36 Điều 27 khoản 4 chỉ buộc xe ưu tiên theo "biển báo hiệu tạm thời" – bảng quy tắc hiện đặt xe ưu tiên trên biển (chưa có câu chính thức kiểm chứng tình huống này).`,
);
writeFileSync(new URL("../../Doc/kiem-dinh-thuat-toan-E.md", import.meta.url), L.join("\n") + "\n");
writeFileSync(
  new URL("../../Doc/kiem-dinh-thuat-toan-E.json", import.meta.url),
  JSON.stringify(
    {
      version: RULESET_VERSION,
      base: base.map(({ solution, ...r }) => ({ ...r, layers: solution.layers, rules: solution.rulesUsed })),
      ok: { base: ok(base), rePhai: ok(withRePhai), both: ok(withBoth) },
      coverage,
      mutation,
      random: { n: N, stat, msPer },
    },
    null,
    1,
  ),
);
console.log(`khớp ${ok(base)}/${base.length} (đề xuất: ${ok(withRePhai)}, ${ok(withBoth)}); ${N} cảnh ngẫu nhiên, ${(msPer * 1000).toFixed(0)} µs/cảnh`);
