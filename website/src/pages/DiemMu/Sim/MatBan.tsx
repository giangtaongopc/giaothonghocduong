// Góc máy "Mắt bạn": khung Toàn cảnh thu nhỏ ở góc trên bên trái (camera phụ vẽ chồng lên khung hình chính) + chọn
// buồng lái có gương thật cho vai người chơi (dùng lại SeatRig của "Góc nhìn đa tình huống": xe hai bánh thấy gương trên
// tay lái, ô tô thấy khung ảnh gương ở mép dưới).
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SeatKind } from "@/game/levels/goc-nhin-da-tinh-huong/SeatRig";
import type { HeavyId } from "@/game/logic/heavy";

/** Lớp three.js chỉ khung thu nhỏ thấy: chính chiếc xe hai bánh của bạn (máy chính đã có buồng lái thay). */
export const LOP_KHUNG_NHO = 5;

/** Lớp phủ trước mắt người lái (giọt nước, lóa…) vẽ sau khung chính, trước khung Toàn cảnh nhỏ. */
export interface LopPhu {
  scene: THREE.Scene;
  may: THREE.Camera;
  capNhat: () => void;
  bo: () => void;
}

/** Vai người chơi → buồng lái có gương; null = đi bộ (không gương). */
export function loaiGhe(type: string): SeatKind | null {
  if (type === "xe_may" || type === "xe_ga") return "xe-may";
  if (type === "xe_dap_dien") return "xe-dap-dien";
  if (type === "xe_dap") return "xe-dap";
  if (type === "o_to_con" || type === "o_to_suv" || type === "taxi") return "o-to";
  if (xeLonCua(type)) return "xe-lon";
  return null;
}

/** Vai người chơi là xe lớn → buồng lái xe lớn dùng chung (mắt tài xế + gương theo game/logic/heavy.ts). */
export function xeLonCua(type: string): HeavyId | undefined {
  if (type === "xe_buyt") return "xe-buyt";
  if (type === "xe_tai" || type === "xe_tai_nho") return "xe-tai";
  if (type === "xe_container") return "container";
  return undefined;
}

/** Mọi vật bên trong chỉ nằm ở lớp `lop` (máy chính không thấy). Kiểm tra lại định kỳ vì mô hình nướng sẵn có thể gắn sau. */
export function ChiLop({ lop, children }: { lop: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const tick = useRef(0);
  const dat = () => ref.current?.traverse((o) => o.layers.set(lop));
  useLayoutEffect(dat);
  useFrame(() => {
    if (++tick.current % 30 === 0) dat();
  });
  return <group ref={ref}>{children}</group>;
}

const VIEN = new THREE.Color("#FFFFFF");
const tmpMau = new THREE.Color();

/**
 * Vẽ khung hình chính rồi vẽ thêm khung Toàn cảnh thu nhỏ ở góc TRÊN BÊN TRÁI (viền trắng; chữ FPS đã dời sang cạnh nút góc máy) – không che tầm nhìn phía trước và gương. Dùng useFrame ưu tiên 1 nên
 * R3F không tự vẽ – thành phần này chỉ gắn khi đang ở góc "Mắt bạn".
 */
export function KhungNho({ may, phu }: { may: THREE.PerspectiveCamera; phu?: LopPhu }) {
  const { gl, scene, camera, size } = useThree();
  useLayoutEffect(() => {
    may.layers.enable(0);
    may.layers.enable(LOP_KHUNG_NHO);
  }, [may]);
  useFrame(() => {
    const W = size.width;
    const H = size.height;
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
    gl.render(scene, camera);
    if (phu) {
      phu.capNhat();
      gl.autoClear = false;
      gl.render(phu.scene, phu.may);
      gl.autoClear = true;
    }
    const w = Math.round(Math.min(W * 0.42, Math.max(140, W * 0.26)));
    const h = Math.round(w * 0.62);
    const le = 12;
    const vien = 3;
    const x = le;
    const y = H - h - le; // tính từ mép dưới → góc trên bên trái
    gl.getClearColor(tmpMau);
    const a = gl.getClearAlpha();
    gl.setScissorTest(true);
    gl.setScissor(x - vien, y - vien, w + 2 * vien, h + 2 * vien);
    gl.setViewport(x - vien, y - vien, w + 2 * vien, h + 2 * vien);
    gl.setClearColor(VIEN, 1);
    gl.clear(true, true, false);
    gl.setScissor(x, y, w, h);
    gl.setViewport(x, y, w, h);
    gl.setClearColor(tmpMau, a);
    if (may.aspect !== w / h) {
      may.aspect = w / h;
      may.updateProjectionMatrix();
    }
    // cảnh có thời tiết: khung nhỏ dùng sương nhẹ hơn mắt Bạn để người xem vẫn thấy các xe
    const f = scene.fog as THREE.Fog | null;
    const nho = scene.userData.suongNho as [number, number] | undefined;
    const cu = f && nho ? ([f.near, f.far] as const) : null;
    if (f && nho) [f.near, f.far] = nho;
    gl.render(scene, may);
    if (f && cu) [f.near, f.far] = cu;
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
  }, 1);
  return null;
}
