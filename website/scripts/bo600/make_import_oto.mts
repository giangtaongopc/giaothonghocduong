// Tạo tệp nhập kho đề cho 135 câu bộ 600 CHƯA nạp ở đợt 016 (câu ô tô, xe tải, vận tải, cấu tạo – sửa chữa) – chạy từ website/:
//   node --experimental-strip-types --no-warnings scripts/bo600/make_import_oto.mts
// Nguồn: Doc/Văn Bản luật/_text/2262_600cau.json (Công văn 2262/CSGT-P5 – bộ 600 câu, đáp án theo bản gốc).
// Câu đã có trong Doc/Bộ đề/nhap-kho-bo-600.xlsx thì bỏ qua. Định dạng y hệt make_import.py, thêm nhãn 'o-to' (SQL 080).
// Chủ dự án quyết định 12/12/2026: nạp đủ 600 câu, câu ô tô có nhãn riêng, học sinh mặc định không gặp.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { buildXlsx, type XlsxCell } from "../../src/lib/xlsx.ts";
import { readXlsxSheets } from "../../src/lib/xlsxRead.ts";

const DOC = "../Doc";
const OUT = `${DOC}/Bộ đề/BO600-THEM-135-CAU-O-TO.xlsx`;
const HEAD = [
  "Mã câu",
  "Phần",
  "Dạng câu",
  "Đề",
  "Đáp án A",
  "Đáp án B",
  "Đáp án C",
  "Đáp án D",
  "Đáp án đúng",
  "Giải thích",
  "Hình / video",
  "Đọc đề",
  "Trả lời",
  "Độ khó",
  "Nhãn",
  "Loại căn cứ",
  "Văn bản",
  "Câu số (bộ 600)",
  "Cơ quan ban hành",
  "Ngày đối chiếu",
  "Người đối chiếu",
  "Trạng thái",
];

interface Q600 {
  so: number;
  chuong: string;
  hoi: string;
  y: string[];
  dung: string[];
  hinh: string[];
  liet: boolean;
}

const old = readXlsxSheets(new Uint8Array(readFileSync(`${DOC}/Bộ đề/nhap-kho-bo-600.xlsx`)))[0].rows;
const col = old[0].indexOf("Câu số (bộ 600)");
const done = new Set(
  old
    .slice(1)
    .filter((r) => r[0])
    .map((r) => Number(r[col])),
);
const all: Q600[] = JSON.parse(readFileSync(`${DOC}/Văn Bản luật/_text/2262_600cau.json`, "utf8"));
const images = new Set(readdirSync(`${DOC}/Bộ đề/img`));

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const dropNo = (s: string) => clean(s).replace(/^\d+\s*\.\s*/, "");

/** Lỗi tách chữ đã biết trong tệp JSON (đối chiếu bản gốc Công văn 2262): ý 4 dính vào ý 3. */
function options(q: Q600): string[] {
  const raw = q.y.flatMap((x) => clean(x).split(/\s+(?=[2-4]\s*\.\s+[A-ZĐÂĂÊÔƠƯ])/));
  return raw.map(dropNo);
}

// Nhãn chủ đề theo từ khoá (chỉ để giáo viên lọc; câu ô tô không vào huy hiệu chủ đề).
const TOPIC: [RegExp, string][] = [
  [/vượt/i, "vuot-xe"],
  [/tốc độ|khoảng cách an toàn/i, "toc-do"],
  [/nhường đường|nơi giao nhau|đi trước/i, "nhuong-duong"],
  [/dừng xe|đỗ xe/i, "dung-do-xe"],
  [/cháy|cứu hộ|cứu nạn/i, "pccc"],
  [/rượu|bia|nồng độ cồn|ma túy|chất kích thích/i, "ruou-bia"],
  [/đường sắt/i, "duong-sat"],
  [/ưu tiên/i, "xe-uu-tien"],
  [/văn hóa|đạo đức/i, "van-hoa-gt"],
];

const rows: XlsxCell[][] = [];
const stat: Record<string, number> = {};
for (const q of all) {
  if (done.has(q.so)) continue;
  const ch = q.chuong.split(".")[0].replace("CHƯƠNG", "").trim();
  const [part, kind] = ch === "V" ? [1, "biển đầy đủ"] : ch === "VI" ? [2, "tình huống"] : [4, "hình an toàn"];
  const prompt = clean(q.hoi).replace(/(\s\d)+\s*$/, "");
  const opts = options(q);
  if (opts.length < 2 || opts.length > 4) throw new Error(`Câu ${q.so}: ${opts.length} đáp án`);
  if (q.dung.length !== 1) throw new Error(`Câu ${q.so}: ${q.dung.length} đáp án đúng`);
  const correct = opts.indexOf(dropNo(q.dung[0]));
  if (correct < 0) throw new Error(`Câu ${q.so}: không khớp đáp án đúng`);
  const no = String(q.so).padStart(3, "0");
  const img = q.hinh.length === 0 ? "" : [`c${no}_1.jpeg`, `c${no}_1.png`].find((f) => images.has(f));
  if (img === undefined) throw new Error(`Câu ${q.so}: thiếu hình`);
  if ((part === 1 || part === 2) && !img) throw new Error(`Câu ${q.so}: phần ${part} cần hình`);
  if (q.hinh.length > 1) throw new Error(`Câu ${q.so}: nhiều hình – cần ghép`);
  const text = `${prompt} ${opts.join(" ")}`;
  const tags = ["bo-600", "o-to", ...(part === 1 ? ["bien-bao"] : part === 2 ? ["sa-hinh"] : [])];
  for (const [re, slug] of TOPIC) if (re.test(text) && !tags.includes(slug)) tags.push(slug);
  const total = opts.reduce((n, o) => n + o.length, 0);
  const read = part === 1 ? 5 : part === 2 ? 8 : Math.min(12, Math.max(5, Math.ceil(prompt.length / 20)));
  const answer = part === 1 ? 30 : part === 2 ? 40 : total < 200 ? 30 : total < 600 ? 45 : 60;
  const right = opts[correct].replace(/[ .]+$/, "");
  rows.push([
    `B600-${no}`,
    part,
    kind,
    prompt,
    ...[...opts, "", "", "", ""].slice(0, 4),
    "ABCD"[correct],
    `Đáp án đúng: ${right}. (Câu ${q.so} – Bộ 600 câu hỏi sát hạch, Cục CSGT 2025)`,
    img,
    read,
    answer,
    3,
    tags.join(", "),
    "khuyến cáo",
    "Bộ 600 câu hỏi sát hạch (Cục CSGT, 2025)",
    q.so,
    "Cục Cảnh sát giao thông – Bộ Công an",
    "12/12/2026",
    "Quản trị – nhập nguyên văn bộ 600 câu (không duyệt lại)",
    "chờ duyệt",
  ]);
  stat[`Phần ${part}`] = (stat[`Phần ${part}`] ?? 0) + 1;
}
writeFileSync(OUT, buildXlsx("Câu hỏi", HEAD, rows));
console.log(OUT, rows.length, "câu", stat);
console.log(
  "hình cần chọn cùng tệp:",
  rows
    .map((r) => r[10])
    .filter(Boolean)
    .join(" "),
);
