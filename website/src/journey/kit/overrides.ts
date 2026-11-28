// Thông tin bổ sung cho công trình có thật mà OSM KHÔNG ghi – lấy từ ảnh / mô tả người dùng cung cấp (ghi rõ nguồn).
// Tách riêng khỏi dữ liệu OSM để biết chỗ nào là dữ liệu, chỗ nào là bổ sung.

export interface BasementRamp {
  /** Phía của lối xuống hầm so với cửa vào, khi đứng ngoài nhìn vào cửa. */
  side: "left" | "right";
  /** Khoảng cách từ cửa vào tới đầu dốc, dọc theo mặt tiền (m). */
  offset: number;
  length: number;
  width: number;
  /** Độ sâu cuối dốc (m dưới mặt đất). */
  depth: number;
}

export interface LandmarkOverride {
  name: string;
  /** Nguồn của phần bổ sung. */
  source: string;
  /** Chữ trên các cửa ở lối vào chính (theo ảnh). */
  entranceSigns?: string[];
  basementRamp?: BasementRamp;
}

/** Theo mã way OSM của tòa nhà. Số đo dốc hầm là ƯỚC LƯỢNG theo mô tả (OSM không có). */
export const LANDMARK_OVERRIDES: Record<number, LandmarkOverride> = {
  1217481835: {
    name: "Vincom Center Đồng Khởi",
    source: "Ảnh và mô tả người dùng gửi 28/11/2026: lối vào phía đường Lý Tự Trọng có 3 cửa (Shopping mall, Apartment, Office), bên trái là lối xuống hầm",
    entranceSigns: ["SHOPPING MALL", "APARTMENT", "OFFICE"],
    basementRamp: { side: "left", offset: 9, length: 20, width: 6.5, depth: 3.6 },
  },
};
