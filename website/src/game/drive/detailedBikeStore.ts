// Kho mô hình xe hai bánh chi tiết đã nướng cho dòng xe nền (detailedBikes.tsx nướng, vehicleModels.ts dùng).
// Tách riêng, không nhập component React → vehicleModels.ts / test chạy Node không kéo theo mô hình 3D.

import { useSyncExternalStore } from "react";
import type * as THREE from "three";

export interface DetailedBike {
  paint: THREE.BufferGeometry;
  fixed: THREE.BufferGeometry;
  /** Vỏ viền hoạt hình (phình theo pháp tuyến). */
  hull: THREE.BufferGeometry;
  /** Bóng xi nhan phía PHẢI (x dương) trên mô hình này, khung dòng xe nền (mũi xe z = 0, thân về +Z). */
  lamps: { front: [number, number, number]; rear: [number, number, number] };
}

const baked = new Map<string, DetailedBike>();
let version = 0;
const subs = new Set<() => void>();

/** Mô hình chi tiết đã nướng của một kiểu xe (null khi chưa có – dùng khối hộp cũ tạm thời). */
export function detailedBike(style: string): DetailedBike | null {
  return baked.get(style) ?? null;
}

export function hasDetailedBike(style: string): boolean {
  return baked.has(style);
}

export function setDetailedBike(style: string, b: DetailedBike): void {
  baked.set(style, b);
  version++;
  for (const f of subs) f();
}

/** Số phiên bản: đổi mỗi khi có thêm kiểu xe nướng xong (để cảnh dựng lại InstancedMesh). */
export function useDetailedBikesVersion(): number {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => version,
  );
}
