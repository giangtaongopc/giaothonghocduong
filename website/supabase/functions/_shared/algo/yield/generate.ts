// THUẬT TOÁN E – SINH CẢNH NGẪU NHIÊN CÓ HẠT GIỐNG (đặc tả E8, phần lấy mẫu). Dùng cho kiểm tra diện rộng và (GĐ4) sinh
// câu hỏi: lấy mẫu nút giao (loại, nhánh, đường ưu tiên, biển, đèn theo pha hợp lệ) → 2–6 xe (loại, xe ưu tiên với xác
// suất nhỏ, nhánh, hướng đi) → kiểm tra hợp lệ. Không Math.random – chỉ PRNG có hạt giống.

import { rngFor, type Seed } from "../prng.ts";
import type { Arm, EmergencyClass, JunctionKind, Move, Scene, Vehicle, VehicleKind } from "./scene.ts";

export interface GenOptions {
  minVehicles?: number;
  maxVehicles?: number;
  /** Xác suất mỗi xe là xe ưu tiên đang làm nhiệm vụ. */
  pEmergency?: number;
}

const KINDS: readonly VehicleKind[] = ["xe-con", "xe-tai", "xe-khach", "mo-to", "xe-gan-may", "xe-dap"];
const EMERGENCY: readonly [VehicleKind, EmergencyClass][] = [
  ["xe-chua-chay", "a"],
  ["xe-cong-an", "b"],
  ["xe-quan-su", "b"],
  ["xe-cuu-thuong", "c"],
];
export const LABEL: Record<VehicleKind, string> = {
  "xe-con": "Xe con",
  "xe-tai": "Xe tải",
  "xe-khach": "Xe khách",
  "xe-buyt": "Xe buýt",
  "mo-to": "Xe mô tô",
  "xe-gan-may": "Xe gắn máy",
  "xe-dap": "Xe đạp",
  "xe-dap-dien": "Xe đạp điện",
  "xe-may-dien": "Xe máy điện",
  "xich-lo": "Xích lô",
  "xe-bon": "Xe bồn",
  "xe-container": "Xe container",
  "xe-cong-an": "Xe công an đi làm nhiệm vụ khẩn cấp",
  "xe-quan-su": "Xe quân sự đi làm nhiệm vụ khẩn cấp",
  "xe-chua-chay": "Xe chữa cháy đi làm nhiệm vụ chữa cháy",
  "xe-cuu-thuong": "Xe cứu thương đi làm nhiệm vụ cấp cứu",
};

export function sampleYieldScene(seed: Seed, opt: GenOptions = {}): Scene {
  const r = rngFor(seed, "e:nut");
  const kind: JunctionKind = r.pick(["nga-ba", "nga-tu", "nga-tu", "vong-xuyen"] as const);
  const rot = r.pick([0, 90, 180, 270]);
  const base = kind === "nga-ba" ? [0, 180, 270] : kind === "vong-xuyen" ? [0, 90, 180, 270] : [0, 90, 180, 270];
  const names = ["dong", "bac", "tay", "nam"];
  let arms: Arm[] = base.map((a) => ({ id: names[a / 90], angle: (a + rot) % 360 }));

  // điều khiển: đèn (ngã tư) | đường ưu tiên | không báo hiệu
  const ctl = kind === "vong-xuyen" ? "vong" : r.pick(["den", "uu-tien", "khong"] as const);
  let ringSigned: boolean | undefined;
  if (ctl === "den" && kind === "nga-tu") {
    const green = r.int(2); // trục Đông – Tây hay Bắc – Nam xanh
    arms = arms.map((a) => ({ ...a, light: (names.indexOf(a.id) % 2 === green ? "xanh" : "do") as Arm["light"] }));
  } else if (ctl === "uu-tien" || (ctl === "den" && kind === "nga-ba")) {
    // đường ưu tiên: hai nhánh đối diện (trục chính); nhánh còn lại W.208 hoặc R.122
    const mainAxis: readonly string[] =
      kind === "nga-ba"
        ? ["dong", "tay"]
        : r.pick([
            ["dong", "tay"],
            ["bac", "nam"],
          ]);
    const minorSign = r.pick(["W.208", "W.208", "R.122"]);
    arms = arms.map((a) => ({ ...a, signs: mainAxis.includes(a.id) ? [kind === "nga-ba" ? "W.207b" : "I.401"] : [minorSign] }));
  } else if (ctl === "vong") ringSigned = r.next() < 0.6;

  const rv = rngFor(seed, "e:xe");
  const n = (opt.minVehicles ?? 2) + rv.int((opt.maxVehicles ?? 5) - (opt.minVehicles ?? 2) + 1);
  const vehicles: Vehicle[] = [];
  const usedArms = new Map<string, number>();
  // chia xe ra các nhánh khác nhau trước (câu hỏi có nhiều hướng), hết nhánh mới xếp hàng chờ
  const armOrder = rv.shuffle(arms);
  for (let i = 0; i < n; i++) {
    const arm = armOrder[i % armOrder.length];
    const q = usedArms.get(arm.id) ?? 0;
    usedArms.set(arm.id, q + 1);
    let k: VehicleKind;
    let emergency: EmergencyClass | undefined;
    if (rv.next() < (opt.pEmergency ?? 0.08)) [k, emergency] = rv.pick(EMERGENCY);
    else k = rv.pick(KINDS);
    const exits = arms.filter((a) => a.id !== arm.id);
    const exit = rv.pick(exits);
    vehicles.push({ id: `x${i + 1}`, kind: k, label: `${LABEL[k]} ${i + 1}`, arm: arm.id, exit: exit.id, queue: q, ...(emergency ? { emergency } : {}) });
  }
  return { kind, arms, vehicles, ...(ringSigned !== undefined ? { ringSigned } : {}) };
}

/** Xoay cả cảnh một góc (độ) – kiểm tra biến hình. */
export function rotateScene(s: Scene, deg: number): Scene {
  return {
    ...s,
    arms: s.arms.map((a) => ({ ...a, angle: (((a.angle + deg) % 360) + 360) % 360 })),
    officer: s.officer ? { ...s.officer, facing: ((s.officer.facing ?? 0) + deg) % 360 } : undefined,
  };
}

export const MOVES: readonly Move[] = ["thang", "trai", "phai", "quay-dau"];
