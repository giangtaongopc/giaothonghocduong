// Ghi đáp án câu hỏi cuối bài vào migration 048 (giữa -- LK:BEGIN / -- LK:END).
import { readFileSync, writeFileSync } from "node:fs";
import { lessonKeysSql } from "../src/badges/lessonKeys";

const file = new URL("../supabase/migrations/048_badges.sql", import.meta.url);
const sql = readFileSync(file, "utf8");
const out = sql.replace(/-- LK:BEGIN\n[\s\S]*?-- LK:END/, `-- LK:BEGIN\n${lessonKeysSql()}\n-- LK:END`);
writeFileSync(file, out);
console.log(out === sql ? "lesson_keys: không đổi" : "lesson_keys: đã cập nhật");
