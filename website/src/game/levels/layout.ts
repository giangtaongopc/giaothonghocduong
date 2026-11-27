// Bố cục màn chơi (dùng chung các màn): thanh trên cùng + bảng điều khiển (dưới cùng trên điện thoại, bên phải trên
// máy tính). Cảnh 3D/2D dùng các số này để đặt khung nhìn vào đúng phần màn hình còn trống.

export const TOP_BAR_PX = 64;
export const SIDE_PANEL_PX = 432; // 400px + lề
export const SHEET_FRACTION = 0.46; // bảng dưới chiếm tối đa 46% chiều cao

export interface ViewLayout {
  wide: boolean;
  /** Tỉ lệ bề ngang/chiều cao còn nhìn thấy. */
  visibleX: number;
  visibleY: number;
  /** Dịch khung hình (tỉ lệ) cho CameraRig. */
  offset: { x: number; y: number };
}

/**
 * `sheet`: phần chiều cao bảng dưới chiếm trên điện thoại (mặc định SHEET_FRACTION; 0 = bảng đã thu gọn).
 * `panel` = false: bảng bên phải đã thu gọn (máy tính bảng / máy tính) – cảnh dùng hết bề ngang; một số = bề rộng bảng
 * bên phải (px, kể cả lề) khi khác mặc định SIDE_PANEL_PX (vd. bảng hẹp trên điện thoại xoay ngang).
 */
export function viewLayout(width: number, height: number, sheet = SHEET_FRACTION, panel: boolean | number = true): ViewLayout {
  const wide = width >= 768;
  if (wide && !panel) {
    const visibleY = 1 - TOP_BAR_PX / height;
    return { wide, visibleX: 1, visibleY, offset: { x: 0, y: -TOP_BAR_PX / 2 / height } };
  }
  if (wide) {
    const side = typeof panel === "number" ? panel : SIDE_PANEL_PX;
    const visibleX = Math.max(0.3, (width - side) / width);
    const visibleY = 1 - TOP_BAR_PX / height;
    // Nội dung dịch sang trái (nhường chỗ bảng bên phải) và xuống dưới (nhường thanh trên)
    return { wide, visibleX, visibleY, offset: { x: -side / 2 / width, y: -TOP_BAR_PX / 2 / height } };
  }
  const top = TOP_BAR_PX / height;
  const visibleY = Math.max(0.3, 1 - sheet - top);
  // Tâm vùng trống nằm giữa thanh trên và mép bảng dưới
  const centerFromTop = top + visibleY / 2;
  return { wide, visibleX: 1, visibleY, offset: { x: 0, y: 0.5 - centerFromTop } };
}
