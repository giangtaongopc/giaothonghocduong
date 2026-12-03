import type { StartOptionId } from "./lobbyModel";

/** Nhịp độ gameplay của vertical slice, không phải thông số pháp lý hay kỹ thuật phương tiện. */
export const MOVEMENT_SPEED: Record<StartOptionId, number> = {
  walk: 2.4,
  bike: 3.5,
  ebike: 4.2,
  // xe gắn máy chỉ dắt trong phố đi bộ (tốc độ đi bộ dắt xe)
  moto: 1.6,
};

export function movementSpeed(option: StartOptionId): number {
  return MOVEMENT_SPEED[option];
}
