// THOÁT ĐIỂM MÙ – sinh bản công khai cho web từ ngân hàng tình huống của chủ dự án.
//   npm run diem-mu:gen            (đọc src/data/diem-mu/ngan-hang-v4_2.json)
//   npm run diem-mu:gen -- <tệp>   (đọc tệp khác, ví dụ bản thử)
// Đầu ra: src/data/diem-mu/thoat-diem-mu.gen.json (KHÔNG sửa tay). Có lỗi → không ghi tệp.
// Ảnh / nguồn tham khảo / bối cảnh quản lý trong database (migration 082, /admin/thoat-diem-mu), không qua script này.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildNganHang } from "../src/diemMu/build.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = resolve(root, "src/data/diem-mu");
const src = resolve(process.argv[2] ?? resolve(dataDir, "ngan-hang-v4_2.json"));
const out = resolve(dataDir, "thoat-diem-mu.gen.json");

if (!existsSync(src)) {
  console.error(`Không thấy tệp: ${src}`);
  process.exit(1);
}
const res = buildNganHang(JSON.parse(readFileSync(src, "utf8").replace(/^﻿/, "")));
for (const w of res.warnings) console.warn("  nhắc: " + w);
if (res.errors.length || !res.data) {
  for (const e of res.errors) console.error("  LỖI: " + e);
  console.error(`\n${res.errors.length} lỗi – chưa ghi ${out}`);
  process.exit(1);
}
writeFileSync(out, JSON.stringify(res.data, null, 1) + "\n");
const d = res.data;
console.log(`Đã ghi ${out}\n  ${d.phien_ban} · ${d.tinh_huong.length} tình huống · ${d.nhom.length} nhóm · ${res.warnings.length} nhắc`);
