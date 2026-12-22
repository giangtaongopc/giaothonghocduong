// Kho văn bản luật đọc trên web (/van-ban-luat): dữ liệu tách từ tệp Word của văn bản bằng scripts/gen_van_ban_luat.ts, không chép tay.

/** Một đoạn trong điều luật: khoản, điểm hoặc đoạn văn thường. */
export interface Doan {
  c: "k" | "d" | "p";
  /** neo trong trang, vd. "dieu-27-khoan-3-diem-a" (đoạn thường không có) */
  id?: string;
  /** nguyên văn, gồm cả số khoản / chữ cái điểm */
  t: string;
  /** căn cứ sửa đổi, vd. "Sửa đổi theo khoản 4 Điều 7 Luật số 118/2025/QH15" */
  sua?: string;
  /** nguyên văn trước khi sửa (rỗng = nội dung bổ sung mới; không có = đoạn nối tiếp, chữ cũ nằm ở đoạn đầu của chỗ sửa) */
  cu?: string[];
}

export interface Dieu {
  /** "27", "98a" */
  so: string;
  id: string;
  ten: string;
  doan: Doan[];
}

export interface Chuong {
  id: string;
  /** "Chương II" hoặc "Chương II – Mục 1" */
  so: string;
  ten: string;
  dieu: Dieu[];
}

export interface VanBan {
  slug: string;
  chuong: Chuong[];
  /** chú thích đánh số của văn bản hợp nhất: [n] → nội dung */
  chuThich?: Record<string, string[]>;
}
