import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { heSoLui } from "./camera";
import { chuGon } from "./engine";

const LE = { tren: 0.16, duoi: 0.27, ngang: 0.08 };
/** chiếu bằng máy ảnh three.js thật sau khi lùi theo hệ số */
const chieu = (may: number[], nhin: number[], k: number, tiLe: number, d: number[]) => {
  const l = new THREE.Vector3(...nhin);
  const cam = new THREE.PerspectiveCamera(45, tiLe, 0.5, 400);
  cam.position.set(may[0], may[1], may[2]).sub(l).multiplyScalar(k).add(l);
  cam.lookAt(l);
  cam.updateMatrixWorld();
  return new THREE.Vector3(...d).project(cam);
};

describe("lùi máy để xe không khuất sau thanh thời gian", () => {
  const may = [-20, 25, 0] as const;
  const nhin = [0, 0.5, 0] as const;
  it("xe ở giữa khung: giữ nguyên máy", () => expect(heSoLui(may, nhin, 45, 1.1, [[0, 0.6, 0]], LE)).toBe(1));
  it("xe sát mép dưới / mép bên / mép trên: lùi vừa đủ, xe vào phần nhìn thấy", () => {
    for (const d of [
      [-12, 0.6, 0],
      [0, 0.6, 14],
      [0, 0.6, -14],
      [16, 0.6, 3],
      [-9, 0.6, 9],
    ] as [number, number, number][]) {
      const k = heSoLui(may, nhin, 45, 1.1, [d], LE, 9);
      const q = chieu([...may], [...nhin], k, 1.1, d);
      expect(Math.abs(q.x)).toBeLessThanOrEqual(1 - 2 * LE.ngang + 1e-6);
      expect(q.y).toBeLessThanOrEqual(1 - 2 * LE.tren + 1e-6);
      expect(q.y).toBeGreaterThanOrEqual(-(1 - 2 * LE.duoi) - 1e-6);
    }
  });
  it("không lùi quá trần", () => expect(heSoLui(may, nhin, 45, 1.1, [[-19, 0.6, 30]], LE, 1.8)).toBe(1.8));
});

it("chữ sự kiện gọn trên điện thoại", () => expect(chuGon("Va chạm: Bạn (xe máy từ đường nhánh) và Ô tô, 26 km/h")).toBe("Va chạm: Bạn và Ô tô, 26 km/h"));
