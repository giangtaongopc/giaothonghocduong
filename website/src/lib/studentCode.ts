// Mã học sinh dạng HN-ND-7A2-05 = mã tỉnh (2 chữ) - mã trường (2–4 chữ) - lớp (bắt đầu bằng số, tối đa 8 chữ/số) - số thứ tự (01–99).
// Đăng nhập: gõ hoa/thường, có hay không có dấu gạch đều được ("hnnd7a205").
// Tài khoản Supabase của học sinh dùng email NỘI BỘ dựng từ mã (không phải email thật, không gửi thư).
// Phải khớp supabase/functions/manage-students/index.ts (test kiểm tra).

import { foldVi } from "./text";

export const STUDENT_EMAIL_DOMAIN = "hocsinh.invalid";
const CLASS_CODE_RE = /^[0-9][A-Z0-9]{0,7}$/;
const LOGIN_RE = /^([A-Z]{2})([A-Z]{2,4})([0-9][A-Z0-9]{0,7})([0-9]{2})$/;

/** "7A2" → "7A2", "7/2" → "72", "10 a3" → "10A3"; null nếu không bắt đầu bằng số hoặc dài quá. */
export function classCode(className: string): string | null {
  const c = foldVi(className).toUpperCase().replace(/[^A-Z0-9]/g, "");
  return CLASS_CODE_RE.test(c) ? c : null;
}

export function buildStudentCode(provinceCode: string, schoolCode: string, cls: string, n: number): string {
  return `${provinceCode}-${schoolCode}-${cls}-${String(n).padStart(2, "0")}`;
}

/** Mã học sinh gõ vào → mã chuẩn + email nội bộ để đăng nhập; null nếu sai dạng.
 *  Có dấu gạch / khoảng trắng: tách 4 phần, số thứ tự 1 chữ số tự thêm 0 ("HN-ND-7A2-5" = "HN-ND-7A2-05").
 *  Không có dấu gạch: tách theo quy tắc (mã trường chỉ có chữ, lớp bắt đầu bằng số, số thứ tự 2 chữ số cuối). */
export function parseLoginCode(input: string): { code: string; email: string } | null {
  const parts = foldVi(input).toUpperCase().split(/[\s\-–—_.]+/).filter(Boolean);
  let m: string[] | null = null;
  if (parts.length === 4) {
    const [p, s, c, n] = parts;
    if (/^[A-Z]{2}$/.test(p) && /^[A-Z]{2,4}$/.test(s) && CLASS_CODE_RE.test(c) && /^[0-9]{1,2}$/.test(n) && Number(n) >= 1)
      m = [p, s, c, n.padStart(2, "0")];
  } else if (parts.length === 1) {
    const r = LOGIN_RE.exec(parts[0]);
    if (r) m = [r[1], r[2], r[3], r[4]];
  }
  if (!m) return null;
  return { code: m.join("-"), email: `${m.join("").toLowerCase()}@${STUDENT_EMAIL_DOMAIN}` };
}

/** Email nội bộ của tài khoản học sinh (không hiện cho ai xem). */
export function isStudentEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);
}

/** Năm học theo giờ Việt Nam: từ 01/8 tính sang năm học mới (để kịp cấp tài khoản trước khai giảng). */
export function currentSchoolYear(now = new Date()): string {
  const vn = new Date(now.getTime() + 7 * 3600 * 1000);
  const y = vn.getUTCFullYear();
  const start = vn.getUTCMonth() >= 7 ? y : y - 1; // tháng 8 = 7
  return `${start}-${start + 1}`;
}

export function shiftSchoolYear(year: string, delta: number): string {
  const start = Number(year.slice(0, 4)) + delta;
  return `${start}-${start + 1}`;
}

// Tiền tố loại trường bỏ đi khi gợi ý mã (dài trước, ngắn sau)
const SCHOOL_PREFIXES = [
  "trung hoc pho thong",
  "trung hoc co so",
  "pho thong dan toc noi tru",
  "pho thong dan toc ban tru",
  "tieu hoc va trung hoc co so",
  "tieu hoc",
  "lien cap",
  "pho thong",
  "ptdtbt",
  "ptdtnt",
  "th thcs",
  "thcs thpt",
  "thpt",
  "thcs",
  "th",
  "truong",
];

/** Gợi ý mã trường 2–4 chữ từ tên: "THCS Nguyễn Du" → ND, "THPT Lê Quý Đôn" → LQD; tránh mã đã có trong tỉnh. */
export function suggestSchoolCode(name: string, taken: Iterable<string> = []): string {
  const used = new Set([...taken].map((t) => t.toUpperCase()));
  let s = foldVi(name).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  for (let changed = true; changed; ) {
    changed = false;
    if (s.startsWith("truong ")) {
      s = s.slice(7);
      changed = true;
    }
    for (const p of SCHOOL_PREFIXES) {
      if (s.startsWith(`${p} `)) {
        s = s.slice(p.length + 1);
        changed = true;
        break;
      }
    }
  }
  const words = s.split(" ").filter((w) => /^[a-z]/.test(w));
  const letters = words.join("").toUpperCase();
  let base = words.map((w) => w[0]).join("").toUpperCase().slice(0, 4);
  if (base.length < 2) base = (letters.slice(0, 2) || "TR").padEnd(2, "X");

  const candidates = [base];
  // Thêm chữ tiếp theo của từ cuối (ND → NDU), rồi A–Z
  const last = words[words.length - 1]?.toUpperCase() ?? "";
  if (base.length < 4) for (const ch of last.slice(1)) if (/[A-Z]/.test(ch)) candidates.push(base + ch);
  if (base.length < 4) for (let c = 65; c <= 90; c++) candidates.push(base + String.fromCharCode(c));
  for (const c of candidates) if (!used.has(c)) return c;
  return base;
}

const PASSWORD_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // bỏ ký tự dễ nhầm: 0 O 1 I L

/** Mật khẩu ban đầu chung cho cả lớp: 8 ký tự dễ đọc, dễ chép lên bảng. */
export function randomInitialPassword(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => PASSWORD_ALPHABET[b % PASSWORD_ALPHABET.length]).join("");
}
