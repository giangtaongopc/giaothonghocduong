// Tìm kiếm tiếng Việt không cần gõ dấu: "nghe an" khớp "Nghệ An", "dak lak" khớp "Đắk Lắk".

export function foldVi(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Mọi từ trong ô tìm kiếm đều có trong chuỗi (không phân biệt dấu, hoa/thường, thứ tự từ). */
export function matchesQuery(text: string, query: string): boolean {
  const q = foldVi(query);
  if (!q) return true;
  const t = foldVi(text);
  return q.split(" ").every((w) => t.includes(w));
}

const viCollator = new Intl.Collator("vi");

/** Sắp xếp theo bảng chữ cái tiếng Việt. */
export const compareVi = (a: string, b: string) => viCollator.compare(a, b);
