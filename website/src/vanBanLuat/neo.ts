// Neo của từng điều, khoản, điểm trong trang văn bản luật + đường dẫn từ chỗ trích dẫn tới đúng đoạn.

export const LUAT36 = "luat-36-2024";
export const goc = "/van-ban-luat";

/** "Điều 27"; mục của phụ lục thì "B.1". */
export const nhanDieu = (d: { so: string; nhan?: string }) => d.nhan ?? `Điều ${d.so}`;

/** "Hình C.1 - Biển số W.201 (a,b)" → ["W.201a", "W.201b"]. */
export function bienTrongTenHinh(t: string): string[] {
  return [...t.matchAll(/\b(DP|[PWRIS])\.\s?(\d{3})\s?(?:([a-z])\b|\(([a-z](?:, ?[a-z])*)\))?/g)].flatMap(([, nhom, so, chu, ds]) =>
    (ds ? ds.split(/, ?/) : [chu ?? ""]).map((c) => `${nhom}.${so}${c}`),
  );
}

const chu = (s: string) => s.replace("đ", "dd");

/** "Điều 27", "khoản 3, điểm b" → "dieu-27-khoan-3-diem-b" (nhiều điểm thì lấy điểm đầu). */
export function neoDieu(article: string, clause = ""): string {
  const d = article.match(/Điều (\d+[a-zđ]?)/)?.[1];
  if (!d) return "";
  const k = clause.match(/khoản (\d+[a-zđ]?)/)?.[1];
  const p = clause.match(/điểm ([a-zđ])/)?.[1];
  return `dieu-${chu(d)}${k ? `-khoan-${chu(k)}` : ""}${p ? `-diem-${chu(p)}` : ""}`;
}

/** Đường dẫn tới đúng chỗ của điều luật trong trang văn bản. */
export function duongDanLuat(slug: string, article?: string, clause?: string): string {
  const neo = article ? neoDieu(article, clause) : "";
  return `${goc}/${slug}${neo ? `#${neo}` : ""}`;
}

/** Tên văn bản xuất hiện trong câu chữ → trang văn bản (dùng cho ChuCoLuat). Nhận cả "Law 36/2024", "Decree 168/2024/NĐ-CP"… ở bản dịch. */
const NHAN_DIEN: readonly [string, RegExp][] = [
  [LUAT36, /(?<!\d)(?:Luật |Law )?36\/2024(?:\/QH15)?/],
  ["qcvn-41-2024", /QCVN 41:2024(?:\/BGTVT)?/],
  ["nghi-dinh-168-2024", /(?<!\d)(?:Nghị định |Decree )?168\/2024(?:\/NĐ-CP)?/],
  ["luat-duong-bo-35-2024", /(?<!\d)(?:Luật Đường bộ (?:số )?|Luật |Law )?35\/2024(?:\/QH15)?/],
  ["luat-duong-sat-95-2025", /(?<!\d)(?:Luật Đường sắt (?:số )?|Luật |Law )?95\/2025(?:\/QH15)?/],
  ["thong-tu-38-2024", /(?<!\d)(?:Thông tư |Circular )?38\/2024(?:\/TT-BGTVT)?/],
  ["nghi-dinh-151-2024", /(?<!\d)(?:Nghị định |Decree )?151\/2024(?:\/NĐ-CP)?/],
];
const MOI = new RegExp(NHAN_DIEN.map(([, r]) => `(${r.source})`).join("|"), "g");

export type ManhChu = string | { slug: string; chu: string };

/** Cắt câu thành chữ thường và các tên văn bản bấm được. */
export function tachTenLuat(text: string): ManhChu[] {
  const out: ManhChu[] = [];
  let cuoi = 0;
  for (const m of text.matchAll(MOI)) {
    const i = m.slice(1).findIndex((x) => x !== undefined);
    if (m.index > cuoi) out.push(text.slice(cuoi, m.index));
    out.push({ slug: NHAN_DIEN[i][0], chu: m[0] });
    cuoi = m.index + m[0].length;
  }
  if (cuoi < text.length) out.push(text.slice(cuoi));
  return out;
}
