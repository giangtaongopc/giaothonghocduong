// Xe của người chơi kiểu đồ chơi: xe đạp / xe đạp điện / xe máy 50cc (học sinh tự đi) và xe chở học sinh (người thân / tài xế lái).
// Gốc = tâm xe trên mặt đất, đầu xe hướng −z (quy ước của game).

import { useCallback, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PED_LOOKS, studentLook } from "../chars/looks";
import type { ToyLook } from "../chars/toy";
import { bakedGroup, seatToy } from "../chars/toyTraffic";
import { toyBicycle, toyCar, toyScooter, toyUnderbone, type ToyVehicle } from "../chars/toyVehicles";
import type { ShellEntry } from "../shells";
import { GlbShell } from "./GlbShell";
import { pedalLegs } from "../chars/pedal";

type Helmet = "ok" | "loose" | "none";
const STUDENT_HELMET = "#F5C431";

function finish(v: ToyVehicle, shadows: boolean): ToyVehicle {
  v.root.rotation.y = Math.PI; // dựng hướng +z → quy ước −z
  v.root.traverse((o) => ((o as THREE.Mesh).castShadow = shadows));
  return v;
}

/**
 * Gom các bộ phận phía trước (bánh trước, phuộc, dè, tay lái, gương, đèn, giỏ) vào một khớp lái quay quanh trục đứng tại
 * pivotZ – mọi khối có tâm từ cutZ trở ra trước (toạ độ xe dựng: +z là đầu xe).
 */
function makeSteerable(v: ToyVehicle, cutZ: number, pivotZ: number): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, pivotZ);
  const box = new THREE.Box3();
  const c = new THREE.Vector3();
  for (const o of [...v.root.children]) {
    if (o.userData.rider) continue;
    box.setFromObject(o).getCenter(c);
    if (c.z < cutZ) continue;
    v.root.remove(o);
    o.position.z -= pivotZ;
    pivot.add(o);
  }
  v.root.add(pivot);
  return pivot;
}

/** Thông số hình của từng xe hai bánh người chơi: bán kính bánh (lăn), ranh giới phần lái, trục lái. */
const TWO_WHEEL = {
  bike: { r: 0.34, cutZ: 0.28, pivotZ: 0.38, lean: 0.15 },
  ebike: { r: 0.24, cutZ: 0.6 - 0.32, pivotZ: 0.6 - 0.15, lean: 0.08 },
  moto: { r: 0.29, cutZ: 0.63 - 0.32, pivotZ: 0.63 - 0.2, lean: 0.12 },
} as const;

/**
 * Học sinh đi xe đạp / xe đạp điện / xe máy 50cc: bánh lăn + giò đạp quay theo quãng đã đi, cụm tay lái + bánh trước xoay
 * theo góc lái, cả xe nghiêng vào cua (player.lean).
 */
export function PlayerBike({
  mode,
  helmet,
  player,
  shadows,
  shell,
}: {
  mode: "bike" | "ebike" | "moto";
  helmet: Helmet;
  player: { phase: number; steer: number; lean: number };
  shadows: boolean;
  /** Vỏ .glb thay thân xe đồ chơi (học sinh đồ chơi vẫn ngồi trên xe; xe vẫn nghiêng, nhưng không quay bánh / tay lái). */
  shell?: ShellEntry;
}) {
  const rig = useMemo(() => {
    const P = TWO_WHEEL[mode];
    const v = mode === "bike" ? toyBicycle("#2E86AB") : mode === "ebike" ? toyScooter("#4F6D7A", true) : toyUnderbone("#C8102E");
    const kid = seatToy(v, studentLook({ helmet: helmet === "none" ? null : STUDENT_HELMET }), 0, "high", P.lean);
    kid.root.userData.rider = true;
    const steer = makeSteerable(v, P.cutZ, P.pivotZ);
    finish(v, shadows);
    // nghiêng quanh trục dọc xe sát mặt đường
    const roll = new THREE.Group();
    roll.add(v.root);
    // bàn đạp hai bên (khối dẹt rộng ≥ 8 cm trong cụm giò đạp) – chân trái / phải bám theo bằng IK
    const pedals = (v.crank?.children ?? []).filter((o) => (((o as THREE.Mesh).geometry as THREE.BoxGeometry | undefined)?.parameters?.width ?? 0) >= 0.08);
    return { v, steer, roll, kid, pedals };
  }, [mode, helmet, shadows]);
  // vỏ .glb đã tải xong: ẩn thân xe đồ chơi (giữ học sinh); đang tải / lỗi: hiện lại xe đồ chơi
  const onShell = useCallback(
    (ok: boolean) => {
      for (const o of rig.v.root.children) if (!o.userData.rider) o.visible = !ok;
    },
    [rig],
  );
  useFrame(() => {
    // pha bước của xe hai bánh tăng 1,6 / m (player.ts)
    const dist = player.phase / 1.6;
    const P = TWO_WHEEL[mode];
    for (const w of rig.v.wheels) w.rotation.x = dist / P.r;
    if (rig.v.crank) rig.v.crank.rotation.x = mode === "bike" ? dist * 2.2 : 0;
    // xe dựng hướng +z rồi quay π: góc lái dương (rẽ trái) → quay khớp lái theo chiều dương quanh trục đứng
    rig.steer.rotation.y = player.steer;
    // đầu xe hướng −z: nghiêng trái (lean > 0) = quay dương quanh trục z
    rig.roll.rotation.z = player.lean;
    // chân đạp theo bàn đạp (chars/pedal.ts) – bàn chân luôn đặt trên bàn đạp
    if (rig.pedals.length === 2) {
      rig.roll.updateMatrixWorld(true);
      pedalLegs(rig.kid, rig.pedals);
    }
  });
  return <primitive object={rig.roll}>{shell && <GlbShell entry={shell} length={rig.v.length} shadows={shadows} onReady={onShell} />}</primitive>;
}

/** Vai người lái theo lựa chọn "Hôm nay ai đưa em đi học?" (minh họa). */
function driverLook(driver: string, helmet: string | undefined): ToyLook {
  const base =
    driver === "Mẹ"
      ? PED_LOOKS[4]
      : driver === "Ông"
        ? PED_LOOKS[10]
        : driver === "Bà"
          ? PED_LOOKS[11]
          : driver === "Anh / chị"
            ? PED_LOOKS[18]
            : driver === "Bố"
              ? PED_LOOKS[5]
              : { ...PED_LOOKS[8], box: undefined, shirt: "#3D5A80" };
  return { ...base, helmet, nonla: false, backpack: undefined, tie: undefined };
}
const DRIVER_HELMET: Record<string, string> = { Mẹ: "#E9839B", Bố: "#2F5D8C", Ông: "#8A5A3C", Bà: "#6E5A8C", "Anh / chị": "#3BAA6E" };

/**
 * Xe chở học sinh: xe máy (học sinh ngồi sau) hoặc ô tô (học sinh ngồi ghế sau bên phải). Khối học sinh có
 * userData.student – cảnh ẩn / hiện theo lúc em đã lên xe và góc nhìn.
 */
export function CarrierToy({ type, driver, helmet, shadows }: { type: "motorbike" | "car"; driver: string; helmet: Helmet; shadows: boolean }) {
  // gộp xe + người lái thành vài lưới; học sinh gộp riêng (ẩn / hiện theo lúc lên xe, góc nhìn)
  const root = useMemo(() => {
    const parent = driver !== "Tài xế";
    const moto = type === "motorbike";
    const v = moto ? toyScooter(parent ? "#E85D4A" : "#4A6FA5") : toyCar(parent ? "#F2F2EE" : "#3F5E8C", parent ? "suv" : "sedan");
    seatToy(v, driverLook(driver, moto ? (DRIVER_HELMET[driver] ?? "#E8E8E8") : undefined), 0, "low", moto ? 0.12 : 0);
    const kidHolder: ToyVehicle = { ...v, root: new THREE.Group() };
    seatToy(kidHolder, studentLook({ helmet: moto && helmet !== "none" ? STUDENT_HELMET : null }), moto ? 1 : 2, "low", moto ? 0.05 : 0);
    const g = new THREE.Group();
    const kid = bakedGroup(kidHolder, shadows);
    kid.userData.student = true;
    g.add(bakedGroup(v, shadows), kid);
    return g;
  }, [type, driver, helmet, shadows]);
  return <primitive object={root} />;
}
