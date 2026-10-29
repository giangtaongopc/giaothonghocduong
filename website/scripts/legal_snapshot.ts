// Tạo BẢN CHỤP KHO CĂN CỨ PHÁP LÝ cho mã nguồn từ tệp Excel (2 trang tính "Danh muc van ban", "Kho can cu" – cùng mẫu
// với trang quản trị /admin/kho-can-cu). Bản chụp dùng cho bước build (scripts/check_content_basis.ts kiểm mã căn cứ
// trong nội dung nằm trong code) và cho Thuật toán A / E (GĐ2–3).
//   npm run legal:snapshot -- "../Doc/Văn Bản luật/Kho_can_cu_phap_ly.xlsx"
// Tệp có lỗi (cùng quy tắc với máy chủ) → không ghi gì, in lỗi từng dòng.
// SECURITY: bản chụp CHỈ để script Node đọc – mã chạy trên trình duyệt không import tệp này (có căn cứ chưa đối chiếu).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LEGAL_ROW_ERROR_LABELS, legalRowsToKho, parseLegalWorkbook, validateLegalRows, vnToday } from "../src/lib/legal.ts";
import { readXlsxSheets } from "../src/lib/xlsxRead.ts";

export const SNAPSHOT_PATH = fileURLToPath(new URL("../src/content/legal/khoCanCu.json", import.meta.url));

function main(): void {
  const file = process.argv[2];
  if (!file) {
    console.error('Cách dùng: npm run legal:snapshot -- "<tệp Kho_can_cu_phap_ly.xlsx>"');
    process.exit(2);
  }
  const parsed = parseLegalWorkbook(readXlsxSheets(new Uint8Array(readFileSync(resolve(file)))));
  if (parsed.fileErrors.length) {
    console.error(`Tệp chưa đúng mẫu:\n  ${parsed.fileErrors.join("\n  ")}`);
    process.exit(1);
  }
  const errors = validateLegalRows(parsed.docs, parsed.provs);
  if (errors.length) {
    console.error(`${errors.length} lỗi – chưa ghi bản chụp:`);
    for (const e of errors)
      console.error(`  ${e.sheet === "docs" ? "Danh muc van ban" : "Kho can cu"} dòng ${e.row}, cột ${e.field}: ${LEGAL_ROW_ERROR_LABELS[e.code]}`);
    process.exit(1);
  }
  const kho = legalRowsToKho(parsed.docs, parsed.provs);
  const verified = kho.provisions.filter((p) => p.review_status === "verified").length;
  mkdirSync(dirname(SNAPSHOT_PATH), { recursive: true });
  writeFileSync(
    SNAPSHOT_PATH,
    `${JSON.stringify({ source: basename(file), generated_on: vnToday(), documents: kho.documents, provisions: kho.provisions }, null, 1)}\n`,
    "utf8",
  );
  console.log(`legal_snapshot: ${kho.documents.length} văn bản, ${kho.provisions.length} phiên bản căn cứ (${verified} đã đối chiếu) → ${SNAPSHOT_PATH}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
