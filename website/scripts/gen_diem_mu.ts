// THOÁT ĐIỂM MÙ – sinh bản công khai cho web từ ngân hàng tình huống của chủ dự án.
//   npm run diem-mu:gen            (đọc src/data/diem-mu/ngan-hang-v4_2.json)
//   npm run diem-mu:gen -- <tệp>   (đọc tệp khác, ví dụ bản thử)
// Đầu vào: ngân hàng gốc + boi-canh.json + anh.json. Đầu ra: src/data/diem-mu/thoat-diem-mu.gen.json (KHÔNG sửa tay).
// Có lỗi → không ghi tệp. Kiểm thêm: tệp ảnh khai trong anh.json phải có thật trong public/ và ≤ 150 KB.

import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildNganHang } from "../src/diemMu/build.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = resolve(root, "src/data/diem-mu");
const src = resolve(process.argv[2] ?? resolve(dataDir, "ngan-hang-v4_2.json"));
const out = resolve(dataDir, "thoat-diem-mu.gen.json");

const readJson = (p: string, fallback?: unknown) => {
  if (!existsSync(p)) {
    if (fallback !== undefined) return fallback;
    console.error(`Không thấy tệp: ${p}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));
};

const res = buildNganHang(readJson(src), readJson(resolve(dataDir, "boi-canh.json"), {}), readJson(resolve(dataDir, "anh.json"), {}));
const MAX_ANH = 150 * 1024;
for (const t of res.data?.tinh_huong ?? []) {
  if (!t.anh) continue;
  const p = resolve(root, "public", "." + t.anh.url);
  if (!existsSync(p)) res.errors.push(`${t.id}: không thấy tệp ảnh public${t.anh.url}`);
  else if (statSync(p).size > MAX_ANH) res.errors.push(`${t.id}: ảnh ${Math.round(statSync(p).size / 1024)} KB > 150 KB`);
  if (!t.anh.nguon || !t.anh.giay_phep) res.errors.push(`${t.id}: ảnh thiếu nguồn hoặc giấy phép`);
}

for (const w of res.warnings) console.warn("  nhắc: " + w);
if (res.errors.length || !res.data) {
  for (const e of res.errors) console.error("  LỖI: " + e);
  console.error(`\n${res.errors.length} lỗi – chưa ghi ${out}`);
  process.exit(1);
}
writeFileSync(out, JSON.stringify(res.data, null, 1) + "\n");
const d = res.data;
console.log(
  `Đã ghi ${out}\n  ${d.phien_ban} · ${d.tinh_huong.length} tình huống · ${d.nhom.length} nhóm · ` +
    `${d.tinh_huong.filter((t) => t.anh).length} có ảnh · ${d.tinh_huong.filter((t) => t.boi_canh).length} có bối cảnh · ${res.warnings.length} nhắc`,
);
