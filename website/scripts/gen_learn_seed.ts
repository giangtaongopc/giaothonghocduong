// Ghi dữ liệu gốc (nội dung học tập trong code) vào migration 042 và 064, giữa hai dòng "-- SEED:BEGIN" / "-- SEED:END".
// Chạy: npm run learn:seed   (vite-node – hiểu đường dẫn "@/")
// Test supabase/tests/learnContent.test.ts kiểm phần seed trong migration khớp code – sửa nội dung trong code thì chạy lại.
//  * 042: dữ liệu gốc lần đầu (tạo bảng + seed).
//  * 064: cùng phần seed – chạy lại trên DB đã có để cập nhật nội dung khi code đổi (mục quản trị đã sửa giữ nguyên).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedSql } from "../src/learn/seedSql";

for (const name of ["042_learn_content.sql", "064_learn_reseed.sql"]) {
  const FILE = fileURLToPath(new URL(`../supabase/migrations/${name}`, import.meta.url));
  const src = readFileSync(FILE, "utf8").replace(/\r\n/g, "\n");
  const a = src.indexOf("-- SEED:BEGIN\n");
  const b = src.indexOf("-- SEED:END");
  if (a < 0 || b < a) throw new Error(`Không thấy -- SEED:BEGIN / -- SEED:END trong ${name}`);
  writeFileSync(FILE, src.slice(0, a + "-- SEED:BEGIN\n".length) + seedSql() + src.slice(b));
  console.log("Đã ghi seed vào", FILE);
}
