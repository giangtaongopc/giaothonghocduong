// Ghi đáp án câu hỏi cuối bài vào migration 079 (giữa -- LK:BEGIN / -- LK:END). Hàm gốc ở 048 – đã chạy trên DB, không sửa nữa;
// thêm/đổi câu hỏi sau khi 079 đã chạy thì tạo migration mới và đổi đường dẫn ở đây + supabase/tests/badges.test.ts.
import { readFileSync, writeFileSync } from "node:fs";
import { lessonKeysSql } from "../src/badges/lessonKeys";

const file = new URL("../supabase/migrations/079_lesson_keys_di_bo.sql", import.meta.url);
const sql = readFileSync(file, "utf8");
const out = sql.replace(/-- LK:BEGIN\n[\s\S]*?-- LK:END/, `-- LK:BEGIN\n${lessonKeysSql()}\n-- LK:END`);
writeFileSync(file, out);
console.log(out === sql ? "lesson_keys: không đổi" : "lesson_keys: đã cập nhật");
