// Kiểu dữ liệu chung của mô phỏng giao thông. Thuần TypeScript – không phụ thuộc React/three.

export type VehicleType = "motorbike" | "car" | "bus" | "truck" | "container";

export const VEHICLE_TYPES: readonly VehicleType[] = ["motorbike", "car", "bus", "truck", "container"];

/** Ý định tại nút giao (dùng từ GĐ2). */
export type Intent = "straight" | "left" | "right";

export type Signal = "none" | "left" | "right";

/**
 * drive  – chạy theo làn;
 * signal – đã bật xi nhan, chờ đủ thời gian và khoảng trống mới lượn;
 * change – đang lượn sang làn / làn con mới.
 */
export type DriveState = "drive" | "signal" | "change";

/** "ai": máy tính điều khiển; "player": người chơi điều khiển (mô phỏng không tự cập nhật vị trí). */
export type Controller = "ai" | "player";
