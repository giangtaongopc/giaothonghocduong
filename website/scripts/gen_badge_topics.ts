// Ghi tên chủ đề huy hiệu lấy từ code vào migration 049 (giữa -- TN:BEGIN / -- TN:END).
import { readFileSync, writeFileSync } from "node:fs";
import { codeTopicNamesSql } from "../src/badges/topicNames";

const file = new URL("../supabase/migrations/049_badge_topics.sql", import.meta.url);
const sql = readFileSync(file, "utf8");
const out = sql.replace(/-- TN:BEGIN\n[\s\S]*?-- TN:END/, `-- TN:BEGIN\n${codeTopicNamesSql()}\n-- TN:END`);
writeFileSync(file, out);
console.log(out === sql ? "badge_code_names: không đổi" : "badge_code_names: đã cập nhật");
