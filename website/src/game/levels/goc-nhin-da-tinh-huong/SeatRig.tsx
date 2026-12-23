// "Ngồi vào xe khác" (xem lại tình huống): camera đặt ở mắt người lái của BẤT KỲ xe nào trong cảnh, gương chiếu hậu
// của xe đó vẽ bằng camera phụ đặt đúng vị trí, đúng hướng mặt gương trên xe (cùng phép tính gương với chế độ Lái xe –
// drive/mirrorRig.ts) → thấy chính xác người lái xe đó thấy gì trong gương lúc đó.
//  - Xe máy, xe đạp điện, xe đạp: buồng lái góc nhìn thứ nhất của chế độ Lái xe (tay lái, đồng hồ, gương trên tay lái).
//  - Ô tô, xe lớn: gương nằm ngoài tầm nhìn thẳng (người lái phải liếc sang) → ảnh từng gương hiện thành khung ở mép dưới
//    màn hình; ảnh vẫn là ảnh từ chính vị trí gương trên xe.
// Toạ độ khung xe: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, +X bên phải (như mô hình xe).

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { headingToRotY } from "../../components/three-utils";
import { BICYCLE_COCKPIT, MOTORBIKE_COCKPIT, type CockpitConfig } from "../../drive/cockpit";
import { LAYER_CAB_INSIDE } from "../../drive/DriverSeat";
import { flipHorizontally, makeMirrorCamera, mirrorAspect, mirrorFrame, type MirrorSpec, type V3 } from "../../drive/mirrorRig";
import { CockpitParts, updateCockpitDash, useMotorbikeCockpit } from "../../drive/MotorbikeRig";
import { renderMirrors, type MirrorView } from "../../drive/rigShared";
import type { RiderStyle } from "../../drive/riders";
import { HEAVY, type HeavyId } from "../../logic/heavy";
import type { ViewLayout } from "../layout";
import { useTx } from "@/i18n/tx";

/** Tư thế cản trước của xe đang ngồi (toạ độ mô phỏng: x Đông, y Bắc, theta = hướng đi). */
export interface SeatPose {
  x: number;
  y: number;
  theta: number;
  /** Cao độ mặt đường dưới xe (m) – cảnh có dốc cầu; mặc định 0. */
  z?: number;
  /** Người lái nghiêng người (ô tô) / quay đầu (ô tô, xe hai bánh – chỉ dùng yaw): dời mắt sang phải dx, ra sau dz (m), quay trái yaw (rad). */
  mat?: { dx: number; dz: number; yaw: number };
  /** Gương trái xe hai bánh chỉnh lệch ra ngoài, lên cao: 0 = đúng, 1 = lệch hẳn. */
  lechGuong?: number;
}

export type SeatKind = "xe-may" | "xe-dap-dien" | "xe-dap" | "o-to" | "xe-lon";

/** Ô tô con (lái bên trái): mắt người lái, 2 gương cửa + gương giữa trong xe. Thông số hình học trò chơi. */
const CAR_EYE: V3 = [-0.38, 1.18, 2.05];
const CAR_MIRRORS: MirrorSpec[] = [
  { id: "left", center: [-1.1, 1.0, 1.62], radius: 0.1, size: [0.2, 0.13], look: [-0.16, -0.04, 1], fov: 26, far: 90 },
  { id: "convex", center: [0, 1.3, 1.5], radius: 0.1, size: [0.27, 0.075], look: [0.04, -0.06, 1], fov: 22, far: 90, near: 0.6 },
  { id: "right", center: [1.1, 1.0, 1.62], radius: 0.1, size: [0.2, 0.13], look: [0.2, -0.04, 1], fov: 26, far: 90 },
];

const MIRROR_NAME: Record<MirrorSpec["id"], string> = { left: "Gương trái", right: "Gương phải", convex: "Gương giữa" };

export function seatName(kind: SeatKind, heavy?: HeavyId): string {
  if (kind === "xe-lon" && heavy) return HEAVY[heavy].name;
  return { "xe-may": "xe máy", "xe-dap-dien": "xe đạp điện", "xe-dap": "xe đạp", "o-to": "ô tô", "xe-lon": "xe lớn" }[kind];
}

interface Props {
  kind: SeatKind;
  heavy?: HeavyId;
  poseRef: { current: SeatPose };
  layout: ViewLayout;
  mirrorRes: number;
  /** Số gương vẽ lại mỗi khung hình (máy yếu: 1 – các gương thay phiên). */
  perFrame?: number;
  /** Màu sơn buồng lái xe hai bánh (mặc định vàng của chế độ Lái xe). */
  paint?: string;
  /** Đồng hồ xe hai bánh (tốc độ + xi nhan, người gọi cập nhật mỗi khung hình); bỏ trống thì đồng hồ đứng yên. */
  dashRef?: { current: DongHo };
  /** Ô tô: không hiện khung gương giữa (cảnh cột A – khung gương che mất người đi bộ phía trước). */
  anGuongGiua?: boolean;
}

/** Trạng thái đồng hồ buồng lái: km/h, xi nhan đang bật, nhịp nháy đang sáng. */
export interface DongHo {
  kmh: number;
  signal: "left" | "right" | "off";
  on: boolean;
}

export function SeatRig(props: Props) {
  if (props.kind === "xe-may" || props.kind === "xe-dap-dien" || props.kind === "xe-dap") return <RiderSeat {...props} />;
  return <CabinSeat {...props} />;
}

// ---------------------------------------------------------------------------------------------------------------
// Xe hai bánh: buồng lái của chế độ Lái xe
// ---------------------------------------------------------------------------------------------------------------

const RIDER: Record<"xe-may" | "xe-dap-dien" | "xe-dap", { cockpit: CockpitConfig; style: RiderStyle; dash: "analog" | "digital" | "none" }> = {
  "xe-may": { cockpit: MOTORBIKE_COCKPIT, style: "moped", dash: "analog" },
  "xe-dap-dien": { cockpit: MOTORBIKE_COCKPIT, style: "ebike", dash: "digital" },
  // Xe đạp của người đi đường trong màn này có MỘT gương bên trái (ActorModels.BicycleModel)
  "xe-dap": { cockpit: { ...BICYCLE_COCKPIT, mirrors: [MOTORBIKE_COCKPIT.mirrors[0]] }, style: "bicycle", dash: "none" },
};

const TRUC_Y = new THREE.Vector3(0, 1, 0);
const TRUC_X = new THREE.Vector3(1, 0, 0);

/** Bề ngang tối thiểu nhìn thấy khi ngồi xe hai bánh (độ): đủ rộng cho cả gương trên tay lái, kể cả màn hình dọc. */
const RIDER_MIN_HFOV = 80;

function RiderSeat({ kind, poseRef, layout, mirrorRes, perFrame, paint, dashRef }: Props) {
  const r = RIDER[kind as keyof typeof RIDER];
  const { gl, scene, camera, size } = useThree();
  const ck = useMotorbikeCockpit(r.cockpit, mirrorRes, { style: r.style, dash: r.dash, paint });
  const group = useRef<THREE.Group>(null);
  const anchor = useRef<THREE.Object3D>(null);
  const next = useRef(0);
  const tmpScale = useMemo(() => new THREE.Vector3(), []);
  const guongDung = useMemo(() => ck.views.map((v) => v.camQuat.clone()), [ck.views]);
  const tmpQ = useMemo(() => ({ y: new THREE.Quaternion(), x: new THREE.Quaternion() }), []);
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const prev = cam.fov;
    const aspect = size.width / Math.max(size.height, 1);
    // Chỉ phần màn hình không bị bảng che (layout.visibleX) mới nhìn thấy được → cần góc ngang lớn hơn tương ứng
    const minH = Math.max(r.cockpit.minHFov, RIDER_MIN_HFOV);
    const tanH = Math.tan(THREE.MathUtils.degToRad(minH) / 2) / Math.max(0.3, layout.visibleX);
    const needV = (2 * Math.atan(tanH / aspect) * 180) / Math.PI;
    cam.fov = Math.min(Math.max(r.cockpit.fov, needV), 100);
    cam.updateProjectionMatrix();
    return () => {
      cam.fov = prev;
      cam.updateProjectionMatrix();
    };
  }, [camera, size.width, size.height, r.cockpit, layout.visibleX]);
  useFrame(() => {
    const g = group.current;
    const a = anchor.current;
    if (!g || !a) return;
    const p = poseRef.current;
    g.position.set(p.x, p.z ?? 0, -p.y);
    g.rotation.set(0, headingToRotY(p.theta), 0);
    a.position.set(...r.cockpit.eye);
    a.rotation.set(THREE.MathUtils.degToRad(r.cockpit.pitch), p.mat?.yaw ?? 0, 0, "YXZ");
    g.updateMatrixWorld(true);
    a.matrixWorld.decompose(camera.position, camera.quaternion, tmpScale);
    camera.updateMatrixWorld(true);
    if (p.lechGuong !== undefined && ck.views[0]) {
      // gương trái lệch: quay hướng nhìn ra ngoài (sang trái) và lên cao – chỉ thấy nhà bên đường, không thấy làn phía sau
      tmpQ.y.setFromAxisAngle(TRUC_Y, -0.75 * p.lechGuong);
      tmpQ.x.setFromAxisAngle(TRUC_X, 0.22 * p.lechGuong);
      ck.views[0].camQuat.copy(tmpQ.y).multiply(guongDung[0]).multiply(tmpQ.x);
    }
    next.current = renderMirrors(gl, scene, g, ck.views, perFrame ?? ck.views.length, next.current);
    if (dashRef) updateCockpitDash(ck, dashRef.current.kmh, dashRef.current.signal, dashRef.current.on);
  });
  return (
    <group ref={group}>
      <object3D ref={anchor} />
      <CockpitParts ck={ck} />
    </group>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Ô tô, xe lớn: mắt người lái + khung ảnh gương ở mép dưới màn hình
// ---------------------------------------------------------------------------------------------------------------

function CabinSeat({ kind, heavy, poseRef, layout, mirrorRes, perFrame, dashRef, anGuongGiua }: Props) {
  const tx = useTx("gocNhin");
  const { gl, scene, camera } = useThree();
  const cfg = useMemo(() => {
    if (kind === "xe-lon" && heavy) {
      const c = HEAVY[heavy].cabin;
      return { eye: c.eye as V3, pitch: c.pitch, mirrors: [...c.mirrors] as MirrorSpec[], mid: "Gương cầu lồi" };
    }
    return { eye: CAR_EYE, pitch: -6, mirrors: CAR_MIRRORS, mid: "Gương giữa" };
  }, [kind, heavy]);
  const fbo0 = useFBO(mirrorRes, mirrorRes, { samples: 0 });
  const fbo1 = useFBO(mirrorRes, mirrorRes, { samples: 0 });
  const fbo2 = useFBO(mirrorRes, mirrorRes, { samples: 0 });
  const mirrors = useMemo(
    () =>
      cfg.mirrors.slice(0, 3).map((m, i) => {
        const cam = makeMirrorCamera(m, cfg.eye);
        const fbo = [fbo0, fbo1, fbo2][i];
        flipHorizontally(fbo.texture);
        const view: MirrorView = { cam, fbo, center: m.center, camQuat: mirrorFrame(m, cfg.eye).camera };
        return { spec: m, view, aspect: mirrorAspect(m) };
      }),
    [cfg, fbo0, fbo1, fbo2],
  );
  const views = useMemo(() => mirrors.map((m) => m.view), [mirrors]);
  // Khung ảnh gương: mặt phẳng đặt trước camera (lớp chỉ camera chính thấy, vẽ đè lên cảnh)
  const panels = useMemo(
    () =>
      mirrors.map((m) => ({
        frame: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#1F2A44", depthTest: false, toneMapped: false })),
        img: new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: m.view.fbo.texture, color: "#E6E9EE", depthTest: false, toneMapped: false }),
        ),
        label: new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            map: labelTexture(tx(m.spec.id === "convex" ? cfg.mid : MIRROR_NAME[m.spec.id])),
            transparent: true,
            depthTest: false,
            toneMapped: false,
          }),
        ),
        id: m.spec.id,
        aspect: m.aspect,
      })),
    [mirrors, cfg.mid, tx],
  );
  // Đèn báo xi nhan trên táp-lô (chỉ khi người gọi cấp dashRef): hai mũi tên xanh hai bên phía trên màn hình, nháy theo nhịp
  const muiTen = useMemo(
    () =>
      dashRef
        ? ([1, -1] as const).map(
            (huong) =>
              new THREE.Mesh(
                new THREE.PlaneGeometry(1, 1),
                new THREE.MeshBasicMaterial({ map: arrowTexture(huong), transparent: true, depthTest: false, toneMapped: false }),
              ),
          )
        : [],
    [dashRef],
  );
  useEffect(() => {
    for (const m of muiTen) {
      m.layers.set(LAYER_CAB_INSIDE);
      m.renderOrder = 999;
      m.frustumCulled = false;
      scene.add(m);
    }
    return () => {
      for (const m of muiTen) {
        scene.remove(m);
        m.geometry.dispose();
        (m.material as THREE.MeshBasicMaterial).map?.dispose?.();
        (m.material as THREE.Material).dispose();
      }
    };
  }, [muiTen, scene]);
  useEffect(() => {
    for (const p of panels) {
      if (anGuongGiua && p.id === "convex") continue;
      for (const [mesh, order] of [
        [p.frame, 998],
        [p.img, 999],
        [p.label, 999],
      ] as const) {
        mesh.layers.set(LAYER_CAB_INSIDE);
        mesh.renderOrder = order;
        mesh.frustumCulled = false;
        scene.add(mesh);
      }
    }
    const cam = camera as THREE.PerspectiveCamera;
    cam.layers.enable(LAYER_CAB_INSIDE);
    const prev = cam.fov;
    cam.fov = 62;
    cam.updateProjectionMatrix();
    return () => {
      for (const p of panels) {
        for (const mesh of [p.frame, p.img, p.label]) {
          scene.remove(mesh);
          mesh.geometry.dispose();
          (mesh.material as THREE.MeshBasicMaterial).map?.dispose?.();
          (mesh.material as THREE.Material).dispose();
        }
      }
      cam.layers.disable(LAYER_CAB_INSIDE);
      cam.fov = prev;
      cam.updateProjectionMatrix();
    };
  }, [panels, scene, camera]);

  const group = useRef<THREE.Group>(null);
  const anchor = useRef<THREE.Object3D>(null);
  const next = useRef(0);
  const tmp = useMemo(() => ({ s: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }), []);
  useFrame(() => {
    const g = group.current;
    const an = anchor.current;
    if (!g || !an) return;
    const p = poseRef.current;
    g.position.set(p.x, p.z ?? 0, -p.y);
    g.rotation.set(0, headingToRotY(p.theta), 0);
    an.position.set(cfg.eye[0] + (p.mat?.dx ?? 0), cfg.eye[1], cfg.eye[2] + (p.mat?.dz ?? 0));
    an.rotation.set(THREE.MathUtils.degToRad(cfg.pitch), p.mat?.yaw ?? 0, 0, "YXZ");
    g.updateMatrixWorld(true);
    an.matrixWorld.decompose(camera.position, camera.quaternion, tmp.s);
    camera.updateMatrixWorld(true);
    next.current = renderMirrors(gl, scene, g, views, perFrame ?? views.length, next.current);

    // Đặt khung gương trong vùng màn hình còn trống (toạ độ chuẩn hoá NDC), cách camera 1 m
    const wide = layout.wide;
    const top = wide ? 1 - layout.visibleY : 0.5 - layout.offset.y - layout.visibleY / 2;
    const x0 = -1;
    const x1 = -1 + 2 * layout.visibleX;
    const yTop = 1 - 2 * top;
    const y0 = yTop - 2 * layout.visibleY;
    const w = x1 - x0;
    const h = yTop - y0;
    const cam = camera as THREE.PerspectiveCamera;
    for (const pn of panels) {
      // Ô dành cho từng gương (NDC): gương hai bên ở hai góc dưới, gương giữa / cầu lồi ở giữa phía trên; ảnh vừa khít ô theo tỉ lệ gương
      const isMid = pn.id === "convex";
      const bw = w * (isMid ? 0.3 : 0.26);
      const bh = h * (isMid ? 0.24 : 0.42);
      let ndcW = bw;
      let ndcH = (ndcW * (cam.aspect || 1)) / pn.aspect;
      if (ndcH > bh) {
        ndcH = bh;
        ndcW = (ndcH * pn.aspect) / (cam.aspect || 1);
      }
      const nx = pn.id === "left" ? x0 + w * 0.03 + bw / 2 : pn.id === "right" ? x1 - w * 0.03 - bw / 2 : (x0 + x1) / 2;
      const ny = isMid ? yTop - h * 0.12 - bh / 2 : y0 + h * 0.05 + bh / 2;
      tmp.a.set(nx - ndcW / 2, ny - ndcH / 2, 0.2).unproject(cam);
      tmp.b.set(nx + ndcW / 2, ny + ndcH / 2, 0.2).unproject(cam);
      const center = tmp.a.clone().add(tmp.b).multiplyScalar(0.5);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
      const d = tmp.b.clone().sub(tmp.a);
      const sw = Math.abs(d.dot(right));
      const sh = Math.abs(d.dot(up));
      for (const [mesh, k] of [
        [pn.frame, 1.08],
        [pn.img, 1],
      ] as const) {
        mesh.position.copy(center);
        mesh.quaternion.copy(cam.quaternion);
        const border = k > 1 ? Math.min(sw, sh) * 0.07 : 0;
        mesh.scale.set(sw + border, sh + border, 1);
        mesh.updateMatrixWorld(true);
      }
      // Nhãn tên gương ngay trên khung
      const lw = Math.max(sw * 0.8, sh * 0.32);
      const lh = lw / 4;
      pn.label.position.copy(center).addScaledVector(up, sh / 2 + sh * 0.04 + lh / 2);
      pn.label.quaternion.copy(cam.quaternion);
      pn.label.scale.set(lw, lh, 1);
      pn.label.updateMatrixWorld(true);
    }
    // mũi tên xi nhan hai bên gương giữa (góc trên trái có khung toàn cảnh thu nhỏ); tắt = mờ, bật = sáng nháy
    if (dashRef && muiTen.length) {
      const d = dashRef.current;
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      for (const [i, m] of muiTen.entries()) {
        const laTrai = i === 0;
        const nx = (x0 + x1) / 2 + (laTrai ? -1 : 1) * w * 0.2;
        const ny = yTop - h * 0.2;
        tmp.a.set(nx, ny, 0.2).unproject(cam);
        tmp.b.set(nx + w * 0.07, ny, 0.2).unproject(cam);
        const sz = Math.abs(tmp.b.clone().sub(tmp.a).dot(right));
        m.position.copy(tmp.a);
        m.quaternion.copy(cam.quaternion);
        m.scale.set(sz, sz, 1);
        m.updateMatrixWorld(true);
        const bat = d.signal === (laTrai ? "left" : "right");
        (m.material as THREE.MeshBasicMaterial).opacity = bat && d.on ? 1 : 0.22;
      }
    }
  });
  return (
    <group ref={group}>
      <object3D ref={anchor} />
    </group>
  );
}

/** Mũi tên đèn báo xi nhan (huong 1 = trái, −1 = phải): mũi tên xanh lá trên nền tròn tối. */
function arrowTexture(huong: 1 | -1): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(20,26,40,0.85)";
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(64, 64);
    if (huong === -1) ctx.scale(-1, 1);
    ctx.fillStyle = "#2FE36B";
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(-6, -32);
    ctx.lineTo(-6, -14);
    ctx.lineTo(38, -14);
    ctx.lineTo(38, 14);
    ctx.lineTo(-6, 14);
    ctx.lineTo(-6, 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Nhãn chữ trắng trên nền xanh than (tên gương). */
function labelTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(31,42,68,0.92)";
    ctx.beginPath();
    ctx.roundRect(8, 6, 240, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 33);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
