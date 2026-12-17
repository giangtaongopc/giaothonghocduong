// Người đi bộ trong tình huống: chỉ gọi "học sinh" khi bối cảnh có trường học (cổng trường, bãi xe trường, xe đưa đón…);
// ngoài bối cảnh đó là người lớn đi đường bình thường – gọi "người đi bộ"/"người qua đường", mô hình người lớn không ba lô.
// Chủ dự án yêu cầu 17/12/2026. Ngân hàng gốc giữ nguyên; chỉ đổi chữ lúc hiển thị (thuần TS, không ngẫu nhiên).

const TRUONG = /cổng trường|bãi trường|sân trường|trường học|tan học|tan trường|đưa đón/i;

/** Văn bản (tên, mô tả, giải thích…) có nhắc tới bối cảnh trường học không. */
export const coBoiCanhTruong = (...chu: string[]) => TRUONG.test(chu.join(" "));

/** Đổi cách gọi học sinh → người đi bộ. `nhanSim`: chữ trong mô phỏng ("Bạn (người qua đường)"). */
export function doiHocSinh(x: string, nhanSim = false): string {
  return (
    x
      .replace(/học sinh đi bộ/g, nhanSim ? "người qua đường" : "người đi bộ")
      .replace(/Học sinh đi bộ/g, nhanSim ? "Người qua đường" : "Người đi bộ")
      .replace(/(?<!đưa đón |trường )học sinh/g, "người đi bộ")
      .replace(/Học sinh/g, "Người đi bộ")
      // "em" (chỉ người đi bộ) → "người đó"; giữ nguyên "trẻ em"
      .replace(/(^|[\s(])(?<![Tt]rẻ\s)em(?=[\s,.;)]|$)/g, "$1người đó")
  );
}

/** Đổi mọi chuỗi trong một đối tượng (sâu) bằng hàm f. */
export function doiMoiChuoi<T>(o: T, f: (s: string) => string): T {
  return JSON.parse(JSON.stringify(o), (_k, v) => (typeof v === "string" ? f(v) : v)) as T;
}
