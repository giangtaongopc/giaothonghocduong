// Ghi dữ liệu gốc (nội dung học tập trong code) vào migration 042, giữa hai dòng "-- SEED:BEGIN" / "-- SEED:END".
// Chạy: npm run learn:seed   (vite-node – hiểu đường dẫn "@/")
// Test supabase/tests/learnContent.test.ts kiểm phần seed trong migration khớp code – sửa nội dung trong code thì chạy lại.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedSql } from "../src/learn/seedSql";

const FILE = fileURLToPath(new URL("../supabase/migrations/042_learn_content.sql", import.meta.url));
const src = readFileSync(FILE, "utf8");
const a = src.indexOf("-- SEED:BEGIN\n");
const b = src.indexOf("-- SEED:END");
if (a < 0 || b < a) throw new Error("Không thấy -- SEED:BEGIN / -- SEED:END trong migration 042");
writeFileSync(FILE, src.slice(0, a + "-- SEED:BEGIN\n".length) + seedSql() + src.slice(b));
console.log("Đã ghi seed vào", FILE);
