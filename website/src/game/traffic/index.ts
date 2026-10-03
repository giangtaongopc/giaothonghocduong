// Mô phỏng giao thông – điểm vào chung. Toàn bộ thư mục này là TypeScript thuần
// (không React/three/DOM), test bằng Vitest và có thể chạy phía server sau này.

export * from "./types";
export * from "./specs";
export * from "./network";
export * from "./idm";
export * from "./obb";
export * from "./vehicle";
export * from "./occupancy";
export * from "./laneChange";
export * from "./sim";
export * from "./invariants";
export * from "./player";
export { STRAIGHT_ROAD, ROAD_LENGTH, LANE_WIDTH } from "./maps/straightRoad";
export * from "./signals";
export * from "./junction";
export { INTERSECTION, makeIntersection, IX_HALF, ARM_LENGTH } from "./maps/intersection";
