// Xe của người chơi kiểu đồ chơi: xe đạp / xe đạp điện / xe máy 50cc (học sinh tự đi) và xe chở học sinh (người thân / tài xế lái).
// Gốc = tâm xe trên mặt đất, đầu xe hướng −z (quy ước của game).

import { useCallback, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PED_LOOKS, studentLook } from "../chars/looks";
import type { Toy, ToyLook } from "../chars/toy";
import { bakedGroup, seatToy } from "../chars/toyTraffic";
import { toyBicycle, toyCar, toyScooter, toyUnderbone, type ToyVehicle } from "../chars/toyVehicles";
import type { ShellEntry } from "../shells";
import { GlbShell } from "./GlbShell";
import { pedalLegs, supportLeg } from "../chars/pedal";

type Helmet = "ok" | "loose" | "none";
const STUDENT_HELMET = "#F5C431";

// Codex — bắt đầu: bộ nhớ tạm dùng chung cho IK tay, tránh tạo Vector3/Quaternion mỗi khung hình.
const IK_DOWN = new THREE.Vector3(0, -1, 0);
const IK_S = new THREE.Vector3();
const IK_T = new THREE.Vector3();
const IK_D = new THREE.Vector3();
const IK_BEND = new THREE.Vector3();
const IK_ELBOW = new THREE.Vector3();
const IK_FOREARM = new THREE.Vector3();
const IK_INV = new THREE.Quaternion();

/** Đặt hai bàn tay vào hai đầu ghi-đông bằng IK hai đoạn; chỉ thay khớp vai/khuỷu của mô hình hiển thị. */
function gripHandlebar(kid: Toy, vehicle: ToyVehicle, steer: number, pivotZ: number, halfWidth: number): void {
  vehicle.root.updateMatrixWorld(true);
  const [upper, lower] = kid.armLen;
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const localX = side * halfWidth;
    const localZ = vehicle.bar.z - pivotZ;
    const c = Math.cos(steer);
    const s = Math.sin(steer);
    IK_T.set(localX * c + localZ * s, vehicle.bar.y, -localX * s + localZ * c + pivotZ);
    vehicle.root.localToWorld(IK_T);

    const shoulder = kid.joints.sh[i];
    const body = shoulder.parent!;
    body.worldToLocal(IK_T);
    IK_S.copy(shoulder.position);
    IK_D.subVectors(IK_T, IK_S);
    const rawDistance = IK_D.length() || 1e-6;
    const distance = Math.min(upper + lower - 1e-4, Math.max(Math.abs(upper - lower) + 1e-4, rawDistance));
    IK_D.multiplyScalar(1 / rawDistance);

    const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
    const lift = Math.sqrt(Math.max(0, upper * upper - along * along));
    IK_BEND.set(0, 0, 1).addScaledVector(IK_D, -IK_D.z);
    if (IK_BEND.lengthSq() < 1e-6) IK_BEND.set(side, 0, 0).addScaledVector(IK_D, -side * IK_D.x);
    IK_BEND.normalize();
    IK_ELBOW.copy(IK_S).addScaledVector(IK_D, along).addScaledVector(IK_BEND, lift);

    IK_FOREARM.subVectors(IK_ELBOW, IK_S).normalize();
    shoulder.quaternion.setFromUnitVectors(IK_DOWN, IK_FOREARM);
    IK_FOREARM.subVectors(IK_T, IK_ELBOW).normalize();
    IK_INV.copy(shoulder.quaternion).invert();
    IK_FOREARM.applyQuaternion(IK_INV);
    kid.joints.el[i].quaternion.setFromUnitVectors(IK_DOWN, IK_FOREARM);
  }
}
// Codex — kết thúc.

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
  player: { phase: number; travel: number; support: number; steer: number; lean: number };
  shadows: boolean;
  /** Vỏ .glb thay thân xe đồ chơi (học sinh đồ chơi vẫn ngồi trên xe; xe vẫn nghiêng, nhưng không quay bánh / tay lái). */
  shell?: ShellEntry;
}) {
  const rig = useMemo(() => {
    const P = TWO_WHEEL[mode];
    const v = mode === "bike" ? toyBicycle("#2E86AB") : mode === "ebike" ? toyScooter("#4F6D7A", true) : toyUnderbone("#C8102E");
    // Codex — bắt đầu: chân người đạp dùng tỷ lệ cơ thể thật để với tới bàn đạp; các nhân vật khác giữ tỷ lệ đồ chơi.
    const pedalLegRatio = mode === "bike" || mode === "ebike" ? 0.65 : 0.3;
    const kid = seatToy(v, studentLook({ helmet: helmet === "none" ? null : STUDENT_HELMET }), 0, "high", P.lean, pedalLegRatio);
    // Codex — kết thúc: tỷ lệ chân riêng cho người đạp xe.
    kid.root.userData.rider = true;
    const steer = makeSteerable(v, P.cutZ, P.pivotZ);
    finish(v, shadows);
    // nghiêng quanh trục dọc xe sát mặt đường
    const roll = new THREE.Group();
    roll.add(v.root);
    // bàn đạp hai bên (khối dẹt rộng ≥ 8 cm trong cụm giò đạp) – chân trái / phải bám theo bằng IK
    const pedals = (v.crank?.children ?? []).filter((o) => (((o as THREE.Mesh).geometry as THREE.BoxGeometry | undefined)?.parameters?.width ?? 0) >= 0.08);
    // Codex — bắt đầu: giữ tư thế ngồi gốc để mỗi khung hình có thể pha sang chân chống đất mà không tích luỹ góc.
    const legBase = kid.joints.hp.map((hp, i) => ({
      hx: hp.rotation.x,
      hz: hp.rotation.z,
      kx: kid.joints.kn[i].rotation.x,
      // Codex — bắt đầu: lưu cả góc cổ chân để bỏ tư thế chống đất ở khung hình kế tiếp.
      fx: kid.joints.ft?.[i]?.rotation.x ?? 0,
      fz: kid.joints.ft?.[i]?.rotation.z ?? 0,
      // Codex — kết thúc.
    }));
    // Codex — kết thúc.
    return { v, steer, roll, kid, pedals, legBase };
  }, [mode, helmet, shadows]);
  // vỏ .glb đã tải xong: ẩn thân xe đồ chơi (giữ học sinh); đang tải / lỗi: hiện lại xe đồ chơi
  const onShell = useCallback(
    (ok: boolean) => {
      for (const o of rig.v.root.children) if (!o.userData.rider) o.visible = !ok;
    },
    [rig],
  );
  useFrame(() => {
    // Codex — bắt đầu: bánh xe dùng quãng lăn có dấu; xe máy và chuyển động lùi cũng quay bánh đúng chiều.
    const dist = player.travel;
    // Codex — kết thúc.
    const P = TWO_WHEEL[mode];
    for (const w of rig.v.wheels) w.rotation.x = dist / P.r;
    // Codex — bắt đầu: xe đạp và xe đạp điện đều quay giò theo nhịp đạp; xe máy 50cc không quay.
    if (rig.v.crank) rig.v.crank.rotation.x = mode === "moto" ? 0 : dist * 2.2;
    // Codex — kết thúc: đúng loại phương tiện có bàn đạp.
    // xe dựng hướng +z rồi quay π: góc lái dương (rẽ trái) → quay khớp lái theo chiều dương quanh trục đứng
    rig.steer.rotation.y = player.steer;
    // đầu xe hướng −z: nghiêng trái (lean > 0) = quay dương quanh trục z
    rig.roll.rotation.z = player.lean;
    // Codex — bắt đầu: người lái phản ứng với tay lái và độ nghiêng thay vì giữ nguyên tư thế ngồi.
    // Đây là lớp hình ảnh, không làm thay đổi vật lý xe hay vị trí bàn chân do IK quyết định.
    rig.kid.joints.body.rotation.x = P.lean + Math.abs(player.lean) * 0.12;
    rig.kid.joints.body.rotation.z = -player.lean * 0.28;
    rig.kid.joints.head.rotation.z = player.lean * 0.1;
    gripHandlebar(rig.kid, rig.v, player.steer, P.pivotZ, mode === "bike" ? 0.29 : 0.25);
    // Codex — kết thúc.
    for (let i = 0; i < rig.legBase.length; i++) {
      rig.kid.joints.hp[i].rotation.x = rig.legBase[i].hx;
      rig.kid.joints.hp[i].rotation.z = rig.legBase[i].hz;
      rig.kid.joints.kn[i].rotation.x = rig.legBase[i].kx;
      if (rig.kid.joints.ft?.[i]) {
        rig.kid.joints.ft[i].rotation.x = rig.legBase[i].fx;
        rig.kid.joints.ft[i].rotation.z = rig.legBase[i].fz;
      }
    }
    // chân đạp theo bàn đạp (chars/pedal.ts) – bàn chân luôn đặt trên bàn đạp
    if (rig.pedals.length === 2) {
      rig.roll.updateMatrixWorld(true);
      pedalLegs(rig.kid, rig.pedals);
    }
    // Codex — bắt đầu: khi đứng/lùi, chân trái rời bàn đạp/gác chân và chống thật xuống mặt đất.
    supportLeg(rig.kid, rig.roll, 0, player.support);
    // Codex — kết thúc.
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
