// Xe của người chơi kiểu đồ chơi: xe đạp / xe đạp điện (học sinh tự đi) và xe chở học sinh (người thân / tài xế lái).
// Gốc = tâm xe trên mặt đất, đầu xe hướng −z (quy ước của game).

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PED_LOOKS, studentLook } from "../chars/looks";
import type { ToyLook } from "../chars/toy";
import { bakedGroup, seatToy } from "../chars/toyTraffic";
import { toyBicycle, toyCar, toyScooter, type ToyVehicle } from "../chars/toyVehicles";

type Helmet = "ok" | "loose" | "none";
const STUDENT_HELMET = "#F5C431";

function finish(v: ToyVehicle, shadows: boolean): ToyVehicle {
  v.root.rotation.y = Math.PI; // dựng hướng +z → quy ước −z
  v.root.traverse((o) => ((o as THREE.Mesh).castShadow = shadows));
  return v;
}

/** Học sinh đi xe đạp / xe đạp điện: bánh lăn + giò đạp quay theo quãng đã đi. */
export function PlayerBike({ mode, helmet, player, shadows }: { mode: "bike" | "ebike"; helmet: Helmet; player: { phase: number }; shadows: boolean }) {
  const bike = useMemo(() => {
    const v = mode === "bike" ? toyBicycle("#2E86AB") : toyScooter("#4F6D7A", true);
    seatToy(v, studentLook({ helmet: helmet === "none" ? null : STUDENT_HELMET }), 0, "high", mode === "bike" ? 0.15 : 0.08);
    return finish(v, shadows);
  }, [mode, helmet, shadows]);
  useFrame(() => {
    // pha bước của xe đạp tăng 1,6 / m (player.ts)
    const dist = player.phase / 1.6;
    const r = mode === "bike" ? 0.34 : 0.24;
    for (const w of bike.wheels) w.rotation.x = dist / r;
    if (bike.crank) bike.crank.rotation.x = mode === "bike" ? dist * 2.2 : 0;
  });
  return <primitive object={bike.root} />;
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
