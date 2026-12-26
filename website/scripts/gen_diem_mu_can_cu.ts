// THOÁT ĐIỂM MÙ – sinh căn cứ pháp luật cho web: đọc can-cu.json (tình huống → mã điều khoản, ĐỀ XUẤT chờ thẩm định) và TRÍCH NGUYÊN VĂN
// từ tệp Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt, chữ thật từ tệp .docx); mã "QCVN41:…" lấy ở TRICH_KHAC (canCu.ts).
//   npm run diem-mu:can-cu
// Đầu ra: src/data/diem-mu/can-cu.gen.json (KHÔNG sửa tay). Mã không có trong luật → lỗi, không ghi tệp.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseLuat, TRICH_KHAC, trichMa, type CanCuFile, type CanCuTinhHuong, type CanCuTrich } from "../src/diemMu/canCu.ts";
import { DA_BO } from "../src/diemMu/daBo.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LUAT = resolve(root, "../Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt");
const dir = resolve(root, "src/data/diem-mu");

if (!existsSync(LUAT)) {
  console.error(`Không thấy tệp luật: ${LUAT}`);
  process.exit(1);
}
const luat = parseLuat(readFileSync(LUAT, "utf8"));
// tình huống đã bỏ (src/diemMu/daBo.ts): giữ nguyên trong can-cu.json nhưng không đưa lên web
const map = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync(resolve(dir, "can-cu.json"), "utf8")) as Record<string, CanCuTinhHuong>).filter(([id]) => !(id in DA_BO)),
);
const bank = JSON.parse(readFileSync(resolve(dir, "ngan-hang-v4_2.json"), "utf8")) as { tinh_huong: { id: string }[] };
const ids = new Set(bank.tinh_huong.map((t) => t.id).filter((id) => !(id in DA_BO)));

const errors: string[] = [];
const trich: Record<string, CanCuTrich> = {};
for (const [id, v] of Object.entries(map)) {
  if (!ids.has(id)) errors.push(`${id}: không có trong ngân hàng tình huống`);
  for (const ma of [...v.sai, ...v.dung]) {
    if (trich[ma]) continue;
    const t = TRICH_KHAC[ma] ?? trichMa(luat, ma);
    if (!t) errors.push(`${id}: không trích được ${ma}`);
    else trich[ma] = t;
  }
}
for (const id of ids) if (!map[id]) errors.push(`${id}: chưa có trong can-cu.json`);
if (errors.length) {
  for (const e of errors) console.error("  LỖI: " + e);
  process.exit(1);
}

const sorted = Object.fromEntries(Object.entries(trich).sort(([a], [b]) => a.localeCompare(b, "vi", { numeric: true })));
const file: CanCuFile = { van_ban: "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15", trich: sorted, theo_tinh_huong: map };
writeFileSync(resolve(dir, "can-cu.gen.json"), JSON.stringify(file, null, 1) + "\n");
const used = new Set(Object.values(map).flatMap((v) => [...v.sai, ...v.dung]));
console.log(
  `Đã ghi can-cu.gen.json: ${Object.keys(map).length} tình huống, ${used.size} điều khoản khác nhau, ${Object.values(map).filter((v) => !v.sai.length && !v.dung.length).length} tình huống ngoài phạm vi`,
);
