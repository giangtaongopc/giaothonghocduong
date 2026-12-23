// Trang bị của xe làm hạn chế tầm nhìn (nhóm 10 – SceneActor.trangBi): hành lý che kính sau, hàng cồng kềnh trên xe máy, cột A trong góc
// "Mắt bạn"; kèm tư thế mắt người lái (nghiêng người nhìn quanh cột A) và độ lệch gương cho buồng lái có gương (SeatRig).
// Khung xe: gốc tâm xe trên mặt đường, X về trước, Y lên, Z sang PHẢI. Kích thước đồ đạc là số giả định (docs/diem-mu/van-de-du-lieu.md).
import { useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { LAYER_CAB_INSIDE } from "@/game/drive/DriverSeat";
import type { SeatPose } from "@/game/levels/goc-nhin-da-tinh-huong/SeatRig";
import { poseOf, trangBiConLoi, tuTheNguoiLai } from "@/diemMu/scene/engine";
import { hienCotA, MAT_LAI, mucNghieng, NGHIENG, R_DAU, tiaCotA } from "@/diemMu/scene/cotA";
import { MAU_MU } from "@/diemMu/scene/tamNhin";
import type { Scene, SceneActor, VariantId } from "@/diemMu/scene/types";

type V3 = [number, number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const em = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

function Kien({ p, s, mau, rz = 0, day = false }: { p: V3; s: V3; mau: string; rz?: number; day?: boolean }) {
  return (
    <group position={p} rotation={[0, 0, rz]}>
      <RoundedBox args={s} radius={Math.min(...s) * 0.16} smoothness={2}>
        <meshLambertMaterial color={mau} />
      </RoundedBox>
      {day && (
        // dây chằng vòng quanh kiện
        <>
          {[-s[2] * 0.28, s[2] * 0.28].map((z) => (
            <mesh key={z} position={[0, 0, z]}>
              <boxGeometry args={[s[0] + 0.02, s[1] + 0.02, 0.03]} />
              <meshLambertMaterial color="#2B3140" />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

/** Hai trạng thái chồng nhau, mỗi khung hình chỉ hiện một: còn vướng / đã xếp gọn. */
function HaiTrangThai({ actor, variant, layT, vuong, gon }: { actor: SceneActor; variant: VariantId; layT: () => number; vuong: ReactNode; gon: ReactNode }) {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame(() => {
    const con = trangBiConLoi(actor, variant, layT());
    if (a.current) a.current.visible = con;
    if (b.current) b.current.visible = !con;
  });
  return (
    <>
      <group ref={a}>{vuong}</group>
      <group ref={b} visible={false}>
        {gon}
      </group>
    </>
  );
}

const VALI: [number, string][] = [
  [-0.49, "#C2410C"],
  [0, "#1D4ED8"],
  [0.49, "#B45309"],
];

/** Đồ đạc vẽ ngoài xe; `trongXe`: máy quay đang ở ghế lái (thân xe ẩn) → thêm khối hành lý mà gương giữa soi thấy. */
export function DoDac3D({ actor, variant, layT, trongXe }: { actor: SceneActor; variant: VariantId; layT: () => number; trongXe: boolean }) {
  const loai = actor.trangBi?.loai;
  if (loai === "hanh_ly")
    return (
      <>
        {/* ngồi ghế lái thì mô hình xe ẩn: dựng lại hai hông + cột sau để gương ngoài soi thấy hông xe che bớt phía sau như thật */}
        {trongXe &&
          [-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[-1.15, 0.68, s * 0.93]}>
                <boxGeometry args={[2.5, 0.72, 0.04]} />
                <meshLambertMaterial color={actor.color ?? "#64748b"} />
              </mesh>
              <mesh position={[-1.2, 1.34, s * 0.92]}>
                <boxGeometry args={[2.4, 0.64, 0.04]} />
                <meshLambertMaterial color={actor.color ?? "#64748b"} />
              </mesh>
            </group>
          ))}
        <HaiTrangThai
          actor={actor}
          variant={variant}
          layT={layT}
          vuong={
            trongXe
              ? VALI.map(([z, m], i) => <Kien key={z} p={[-0.25, 1.17 + 0.02 * i, z * 1.13]} s={[0.4, 0.8, 0.55]} mau={m} />)
              : // vali ép sát mặt trong kính sau (kính nghiêng ~47°) – nhìn từ ngoài thấy kín cả ô kính
                VALI.map(([z, m]) => <Kien key={z} p={[-1.42, 1.44, z]} s={[0.66, 0.16, 0.46]} mau={m} rz={0.82} />)
          }
          gon={trongXe ? VALI.map(([z, m]) => <Kien key={z} p={[-0.6, 0.72, z * 1.1]} s={[0.4, 0.36, 0.5]} mau={m} />) : null}
        />
      </>
    );
  if (loai === "hang_cong_kenh")
    return (
      <HaiTrangThai
        actor={actor}
        variant={variant}
        layT={layT}
        // rộng 1,4 m, đỉnh 2,1 m: che hai gương + đèn sau (Luật 36 Điều 33 khoản 5: mỗi bên giá đèo không quá 0,3 m, cao không quá 2 m)
        vuong={
          <>
            <Kien p={[-0.78, 1.02, 0]} s={[0.62, 0.78, 1.4]} mau="#C89B62" day />
            <Kien p={[-0.76, 1.76, 0.05]} s={[0.56, 0.68, 1.2]} mau="#B98650" day />
          </>
        }
        gon={
          <>
            <Kien p={[-0.76, 1.0, 0]} s={[0.46, 0.32, 0.58]} mau="#C89B62" day />
          </>
        }
      />
    );
  return null;
}

/** Tia nhìn từ mắt người lái qua cột A, dốc xuống mặt đường – nối liền với vùng khuất vẽ trên đường; vẽ đè lên thân xe cho thấy rõ gốc tia. */
export function TiaCotA3D({
  scene,
  variant,
  actor,
  layT,
  children,
}: {
  scene: Scene;
  variant: VariantId;
  actor: SceneActor;
  layT: () => number;
  children?: ReactNode;
}) {
  const mat = useRef<THREE.Mesh>(null);
  const nhan = useRef<THREE.Group>(null);
  const ca = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3).setUsage(THREE.DynamicDrawUsage));
    return g;
  }, []);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  useFrame(() => {
    if (ca.current) ca.current.visible = hienCotA(actor, variant, layT());
    const {
      mat: [ex, ey],
      goc,
    } = tiaCotA(mucNghieng(scene, variant, actor, layT()));
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    p.setXYZ(0, ex, 1.25, -ey);
    goc.forEach((g, i) => p.setXYZ(i + 1, ex + R_DAU * Math.cos(g), 0.06, -(ey + R_DAU * Math.sin(g))));
    p.needsUpdate = true;
    mat.current?.position.set(ex, 1.25, -ey);
    const g = (goc[0] + goc[1]) / 2;
    nhan.current?.position.set(ex + 8 * Math.cos(g), 0.3, -(ey + 8 * Math.sin(g)));
  });
  return (
    <group ref={ca}>
      <mesh geometry={geo} renderOrder={7} frustumCulled={false}>
        <meshBasicMaterial color={MAU_MU} transparent opacity={0.6} depthTest={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={mat} renderOrder={8}>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshBasicMaterial color="#FFC20E" transparent depthTest={false} />
      </mesh>
      <group ref={nhan}>{children}</group>
    </group>
  );
}

/** Vị trí hai cột A theo mắt người lái: khớp vùng khuất trong dữ liệu (scripts/diem-mu-canh/nhom10.ts COT_A: 27° trái, 57° phải). */
const MAT = { x: MAT_LAI[0], z: -MAT_LAI[1] };
const COT = [
  { goc: 27, xa: 0.8, rong: 0.084 },
  { goc: -57, xa: 1.3, rong: 0.136 },
];
/** Cột A + mép trên kính trước + mép táp-lô – chỉ máy quay ở ghế lái thấy (lớp LAYER_CAB_INSIDE). */
export function CotA3D() {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    g.current?.traverse((o) => o.layers.set(LAYER_CAB_INSIDE));
  });
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3A4252" }), []);
  const vien = useMemo(() => new THREE.MeshBasicMaterial({ color: "#262C38" }), []);
  return (
    <group ref={g}>
      {COT.map(({ goc, xa, rong }) => {
        const r = (goc * Math.PI) / 180;
        const p: V3 = [MAT.x + xa * Math.cos(r), 1.2, MAT.z - xa * Math.sin(r)];
        return (
          <group key={goc} position={p} rotation={[0, r, 0.12]}>
            <mesh material={mat}>
              <boxGeometry args={[0.05, 1.5, rong]} />
            </mesh>
            <mesh material={vien} position={[-0.03, 0, -rong / 2 + 0.012]}>
              <boxGeometry args={[0.02, 1.5, 0.024]} />
            </mesh>
          </group>
        );
      })}
      <mesh material={mat} position={[0.84, 1.66, 0]}>
        <boxGeometry args={[0.1, 0.1, 1.6]} />
      </mesh>
      <mesh material={vien} position={[1.0, 0.72, 0]}>
        <boxGeometry args={[0.5, 0.1, 2.4]} />
      </mesh>
    </group>
  );
}

const HAI_BANH = new Set(["xe_may", "xe_ga", "xe_dap", "xe_dap_dien"]);
/**
 * Tư thế mắt / gương của Bạn lúc t. Cột A: khi rẽ thì nhìn theo hướng rẽ (quay 16°); trong sự kiện "nhin" nghiêng người sang phải + nhích
 * ra trước để nhìn quanh cột. Gương lệch: 1 = lệch hẳn, về 0 trong 2 s chỉnh gương.
 */
export function tuTheMat(scene: Scene, variant: VariantId, actor: SceneActor, t: number): Pick<SeatPose, "mat" | "lechGuong"> {
  const tb = actor.trangBi;
  // xe hai bánh: sự kiện nhin / nhin_hai_ben → mắt quay theo đầu người lái
  const mat = { dx: 0, dz: 0, yaw: HAI_BANH.has(actor.type) ? tuTheNguoiLai(scene, variant, actor, t).quayDau : 0 };
  if (tb?.loai === "guong_lech") return { mat, lechGuong: 1 - em((t - ((tb.xong?.[variant] ?? Infinity) - 2)) / 2) };
  if (tb?.loai !== "cot_a") return { mat };
  const e = scene.variants[variant].events.find((x) => x.type === "nhin" && x.by === actor.id);
  const re = em(Math.abs(poseOf(scene, variant, actor, t).h) / 0.35);
  const het = e?.den === undefined ? 1 : 1 - em((t - e.den) / 0.8);
  const nghieng = mucNghieng(scene, variant, actor, t);
  return { mat: { dx: NGHIENG.phai * nghieng, dz: -NGHIENG.truoc * nghieng, yaw: 0.28 * re * het } };
}

/** Người lái đang ở ngoài xe (xuống xếp hàng): ẩn phần người trên xe hai bánh. */
export function useVangNguoi(co: boolean, vang: () => boolean, day: RefObject<THREE.Group | null>, trong: RefObject<THREE.Group | null>) {
  useFrame(() => {
    if (!co) return;
    const v = vang();
    if (day.current) day.current.visible = !v;
    if (trong.current) trong.current.visible = v;
  });
}
