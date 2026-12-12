// BẢNG MÀU CHUNG của các cảnh chơi 3D (phong cách low-poly tô màu phẳng có viền). Sửa màu ở đây, không rải mã màu
// mới trong từng cảnh. Trang xem xe chi tiết (vehicles3d/, explode/) giữ vật liệu thật, không dùng bảng này.

export const TOON = {
  /** Viền quanh xe và người: xanh than đậm. */
  ink: "#1C2440",
  /** Mặt đường: xám ấm. */
  asphalt: "#5A5650",
  asphaltDark: "#4E4A45",
  /** Vạch kẻ: trắng và vàng đậm hơn để nổi trên nền xám ấm. */
  line: "#FFFFFF",
  lineYellow: "#FFB800",
  /** Cỏ / đất trống: xanh tươi. */
  grass: "#7CC35A",
  grassLight: "#A6D97E",
  sidewalk: "#D9CDB8",
  /** Trời: đỉnh xanh dịu → chân trời gần trắng ấm. */
  skyTop: "#7EC8F2",
  skyHorizon: "#EAF6FB",
} as const;

/** Mỗi loại xe một màu bão hoà cố định (cảnh có nhãn A/B/C và sơ đồ 2D). Xe ưu tiên giữ màu thật để học sinh nhận ra. */
export const VEHICLE_COLOR = {
  motorbike: "#FF5A1F", // xe máy: đỏ cam
  car: "#1F7BFF", // xe con: xanh dương
  truck: "#FFC21A", // xe tải: vàng
  bus: "#1FB35A", // xe buýt / xe khách: xanh lá
  ebike: "#B04BE0", // xe đạp, xe đạp điện: tím
} as const;

/** Màu theo mã loại xe dùng trong Thuật toán E / Tình huống. */
export function colorOfKind(kind: string): string {
  switch (kind) {
    case "mo-to":
    case "xe-gan-may":
    case "xe-may-dien":
    case "xe-may":
      return VEHICLE_COLOR.motorbike;
    case "xe-dap":
    case "xe-dap-dien":
    case "xich-lo":
      return VEHICLE_COLOR.ebike;
    case "xe-tai":
    case "xe-bon":
    case "xe-container":
      return VEHICLE_COLOR.truck;
    case "xe-khach":
    case "xe-buyt":
      return VEHICLE_COLOR.bus;
    case "xe-cong-an":
      return "#2B3140";
    case "xe-quan-su":
      return "#4B5D2A";
    case "xe-chua-chay":
      return "#D7262B";
    case "xe-cuu-thuong":
      return "#F5F6F8";
    default:
      return VEHICLE_COLOR.car;
  }
}

/** Ánh sáng chung: một đèn bán cầu ấm + một đèn mặt trời. */
export const LIGHT = {
  hemiSky: "#FFF3DC",
  hemiGround: "#8FAE6E",
  hemiIntensity: 1.35,
  sun: "#FFFFFF",
  sunIntensity: 1.6,
} as const;
