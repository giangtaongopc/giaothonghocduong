// 6 ĐIỂM THỬ CÓ ĐÁP ÁN cho xe container (người dùng giao 11/11/2026 – sửa lỗi mô hình vùng mù, Việc 1). Đáp án theo nguyên
// lý hình học + hình minh hoạ của Cục CSGT; toạ độ tính từ thông số xe (không ghi cứng số).
import type { PersonId, VehicleSpec } from "./specs";

export interface TestPoint {
  id: string;
  label: string;
  u: number;
  v: number;
  person: PersonId;
  expectSeen: boolean;
}

export function CONTAINER_TEST_POINTS(s: VehicleSpec): TestPoint[] {
  const cabSide = s.cab.halfWidth.v;
  const bodySide = s.dims.width.v / 2;
  const seatV = s.eye.center[1].v; // ngang ghế (ghế phụ cùng hàng ghế lái)
  const cabBack = -s.cab.back.v;
  const L = s.dims.length.v;
  return [
    { id: "P1a", label: "sát cửa phải cabin 0,5 m, ngang ghế phụ", u: cabSide + 0.5, v: seatV, person: "xe-may", expectSeen: false },
    { id: "P1b", label: "sát cửa phải cabin 1 m, ngang ghế phụ", u: cabSide + 1, v: seatV, person: "xe-may", expectSeen: false },
    { id: "P2", label: "trước mũi xe 1 m, giữa", u: 0, v: 1, person: "xe-may", expectSeen: false },
    { id: "P3", label: "trẻ em đi bộ trước mũi xe 2 m, giữa", u: 0, v: 2, person: "di-bo", expectSeen: false },
    { id: "P4", label: "ngang cabin bên trái, cách thân 6 m", u: -(bodySide + 6), v: seatV, person: "xe-may", expectSeen: true },
    // làn bên phải: tâm làn kế bên (làn 3,5 m – mép thân xe + nửa làn)
    { id: "P5", label: "làn bên phải, sau đuôi cabin 15 m", u: bodySide + 1.75, v: cabBack - 15, person: "xe-may", expectSeen: true },
    { id: "P6", label: "sau đuôi rơ moóc 2 m, giữa", u: 0, v: -L - 2, person: "xe-may", expectSeen: false },
  ];
}
