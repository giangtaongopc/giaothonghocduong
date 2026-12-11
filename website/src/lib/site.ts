export const SITE = {
  name: "Giao Thông Học Đường",
  tagline: "Đi học an toàn – hiểu đúng điểm mù xe lớn",
  mascot: "Bảo",
  /** Dự án do học sinh / nhà trường thực hiện – không phải trang của cơ quan nhà nước. */
  owner: "Dự án học sinh",
  facebook: "https://www.facebook.com/giaothonghocduongofficial/",
} as const;

/** Phiên bản Chính sách dữ liệu + Điều khoản đang áp dụng – khớp app_settings.privacy_version (migration 022),
 *  ghi vào bằng chứng phụ huynh đồng ý. Đổi nội dung chính sách → tăng phiên bản ở cả hai nơi. */
export const PRIVACY_VERSION = "2026-12-07";
