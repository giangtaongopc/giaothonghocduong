// THOÁT ĐIỂM MÙ – sinh 7 mục bối cảnh cho web từ ngân hàng V4.3 của chủ dự án (trường boi_canh).
//   npm run diem-mu:boi-canh            (đọc ../nganhangthoatdiemmu/Sinh Tinh Huong Auto/Ngan_hang_diem_mu_V4_3.json)
//   npm run diem-mu:boi-canh -- <tệp>   (đọc tệp khác)
// Đầu ra: src/data/diem-mu/boi-canh.gen.json (KHÔNG sửa tay). Chỉ chép boi_canh – không chép trường đối chiếu luật nội bộ.
// Trên trang: mục nào có chữ trong database (/admin/thoat-diem-mu) thì dùng database, còn trống thì dùng bản này.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lamSachBoiCanh } from "../src/diemMu/boiCanhGoc.ts";
import { CHINH_LOI } from "../src/diemMu/chinhLoi.ts";
import { DA_BO } from "../src/diemMu/daBo.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(process.argv[2] ?? resolve(root, "../nganhangthoatdiemmu/Sinh Tinh Huong Auto/Ngan_hang_diem_mu_V4_3.json"));
const out = resolve(root, "src/data/diem-mu/boi-canh.gen.json");

if (!existsSync(src)) {
  console.error(`Không thấy tệp: ${src}`);
  process.exit(1);
}
const bank = JSON.parse(readFileSync(src, "utf8").replace(/^\uFEFF/, "")) as {
  phien_ban?: string;
  tinh_huong: { id: string; boi_canh?: Record<string, string> }[];
};
const theoId: Record<string, ReturnType<typeof lamSachBoiCanh>> = {};
for (const t of bank.tinh_huong) if (t.boi_canh && !(t.id in DA_BO)) theoId[t.id] = lamSachBoiCanh({ ...t.boi_canh, ...CHINH_LOI[t.id]?.boiCanh });
writeFileSync(out, JSON.stringify({ nguon: basename(src), phien_ban: bank.phien_ban ?? null, tinh_huong: theoId }, null, 1) + "\n");
console.log(`Đã ghi ${Object.keys(theoId).length} tình huống → ${out}`);
