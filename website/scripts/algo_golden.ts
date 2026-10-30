// Nghiệm thu GĐ2 "cùng hạt giống ra cùng tình huống": so mã băm của bộ sinh số + biến thể Thuật toán A với bảng chuẩn
// supabase/functions/_shared/algo/golden.json. Chạy được ở cả Node và Deno (môi trường của Edge Function):
//   npm run algo:golden                                   (Node)
//   npx -y deno@2.8.3 run --allow-read scripts/algo_golden.ts   (Deno)
//   npm run algo:golden -- --write                        ghi lại bảng chuẩn (chỉ khi CỐ Ý đổi engine – tăng ENGINE_VERSION)
// Trình duyệt: mở /scripts/algo-check.html khi chạy `npm run dev`.
import { compareGolden, goldenDigests } from "../supabase/functions/_shared/algo/golden.ts";
import golden from "../supabase/functions/_shared/algo/golden.json" with { type: "json" };

// deno-lint-ignore no-explicit-any
const g = globalThis as any;
const args: string[] = g.Deno ? g.Deno.args : g.process.argv.slice(2);
const runtime = g.Deno ? `Deno ${g.Deno.version.deno}` : `Node ${g.process.version}`;
const got = goldenDigests();
if (args.includes("--write")) {
  const fs = await import("node:fs");
  fs.writeFileSync(new URL("../supabase/functions/_shared/algo/golden.json", import.meta.url), JSON.stringify(got, null, 2) + "\n");
  console.log(`${runtime}: đã ghi ${Object.keys(got).length} mã băm`);
} else {
  const bad = compareGolden(golden as Record<string, string>, got);
  console.log(`${runtime}: ${Object.keys(got).length - bad.length}/${Object.keys(got).length} mã băm khớp bảng chuẩn`);
  if (bad.length > 0) {
    console.log("Lệch:", bad.join(", "));
    if (g.Deno) g.Deno.exit(1);
    else g.process.exit(1);
  }
}
