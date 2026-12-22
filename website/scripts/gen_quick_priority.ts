// Ghi dữ liệu Điều 27 (nguyên văn – src/quick/priorityData.ts) vào migration 084, giữa "-- P27:BEGIN" / "-- P27:END".
// Chạy: npm run quick:priority   (vite-node – hiểu đường dẫn "@/")
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { priorityDataSql } from "../src/quick/priorityData";

const FILE = fileURLToPath(new URL("../supabase/migrations/084_dieu27_den_uu_tien.sql", import.meta.url));
const src = readFileSync(FILE, "utf8");
const a = src.indexOf("-- P27:BEGIN\n");
const b = src.indexOf("-- P27:END");
if (a < 0 || b < a) throw new Error("Không thấy -- P27:BEGIN / -- P27:END trong migration 084");
writeFileSync(FILE, src.slice(0, a + "-- P27:BEGIN\n".length) + priorityDataSql() + src.slice(b));
console.log("Đã ghi dữ liệu Điều 27 vào", FILE);
