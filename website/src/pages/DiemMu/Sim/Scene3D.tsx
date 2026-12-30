// Cảnh 3D phát lại một tình huống Thoát Điểm Mù từ dữ liệu mô phỏng sẵn (scenes.json). Position = (x, độ cao, −y), rotation.y = h.
// Xe máy dùng mô hình Sa hình, ô tô dùng Sedan của vehicles3d, người = trụ + cầu; loại chưa có mô hình thì dựng hộp L×W×H theo vocab.
// Không vẽ lại theo React mỗi khung: mọi thứ chuyển động tự đọc đồng hồ chung (layT) trong useFrame và đặt vị trí bằng mệnh lệnh.
// Khối tĩnh (nền, vạch, nhà, cây, biển) gộp theo màu bằng GopKhoi. Không dùng đèn điểm bật/tắt (tránh biên dịch lại shader).
import { dien } from "@/diemMu/dien";
import type { Tx } from "@/i18n/tx";
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { ToonLights, ToonSky } from "@/game/components/Toon";
import { Scooter, type Blink, type TuThe } from "@/game/components/Scooter";
import { BakedNhieu } from "@/game/components/Baked";
import { RiderAssembly } from "@/game/components/RiderModel";
import { Pedestrian } from "@/game/components/StreetProps";
import { RIDE_FIT, type Ride } from "@/game/drive/riderPose";
import { Sedan, Van } from "@/vehicles3d/models";
import { chonHuongMay, heSoLui, type DatMay, type VatChe } from "@/diemMu/scene/camera";
import {
  caoDo,
  gocDoc,
  dangLui,
  ghiNhan,
  diCungTaiXe,
  dangPhanh,
  gonDinh,
  laNguoiDiBo,
  hienXe,
  laTau,
  phaDen,
  trongKhung,
  quanSat,
  poseOf,
  quyDaoConLai,
  thoiDiemVaCham,
  tuTheNguoiLai,
  denKhanCap,
  nhayDen,
  xiNhan,
  xiNhanGhi,
} from "@/diemMu/scene/engine";
import type { DenTinHieu as DenTinHieuData, Pt, Scene, SceneActor, SceneObject, TrailerDef, VariantId, Vocab } from "@/diemMu/scene/types";
import { DAI_XE_QUET, LOP_HIEN_DU, MAU_CHE, MAU_MU, MAU_QUET, hinhThang, ngoaiQuangNhin, tamNhinVe, type LopHien, type Khoang } from "@/diemMu/scene/tamNhin";
import { GopKhoi } from "../GopKhoi";
import { BienCaoToc, laBienCaoToc, VatTheoLuc } from "./CaoToc";
import { RaoDay } from "./RaoDay";
import { NuiXa, TaLuy, VachNui } from "./NuiDeo";
import { CongNhan, DaRoi, DongDat, MayXuc } from "./SatLo";
import { XeCuuHo } from "./SuCo";
import { BienCheo, CanChan, ChoiGac, DauMay, DenNgang, DuongRay, ToaTau } from "./DuongSat";
import { Bo, DoNguoiChan, DongRom, HangCay, MayGat, MayKeo, RoMoocLua, TayGio } from "./NongThon";
import { SeatRig, type DongHo, type SeatPose } from "@/game/levels/goc-nhin-da-tinh-huong/SeatRig";
import { CotA3D, DoDac3D, TiaCotA3D, tuTheMat, useVangNguoi } from "./TrangBi3D";
import { ChiLop, KhungNho, LOP_KHUNG_NHO, loaiGhe, xeLonCua } from "./MatBan";
import { laTangHam } from "@/diemMu/scene/ham";
import { HamCuaCanh, useLopNui } from "./Ham";
import { CotHam, HINH_PHU, TangHamCuaCanh } from "./TangHam";
import { CauBo, ContainerChong, XeNangCont } from "./CangBien";
import { CongNhaMay, KienHang, XeNang } from "./NhaMay";
import { MoiTruong3D, troiCua, useLopPhu } from "./MoiTruong3D";
import { RigidVehicleBody, type RigidVehicleId } from "@/game/components/BigVehicles";
import type { Signal } from "@/game/components/Truck";
import { Signs3D } from "@/signs/Signs3D";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import type { SignSpot } from "@/signs/place";

export type GocMay = "toan-canh" | "tren-cao" | "theo-sau" | "nguoi-lai" | "tu-do";

export interface Canh3DProps {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  goc: GocMay;
  /** Thời điểm hiện tại (giây), đọc mỗi khung hình */
  layT: () => number;
  onPerf?: (fps: number, calls: number) => void;
  /** lớp vùng đang hiện (nút trong chú giải) */
  hien?: LopHien;
  /** thanh thời gian + nút nằm đè lên khung (điện thoại, toàn màn hình): máy lùi vừa đủ để xe không khuất sau chúng */
  phu?: boolean;
  tx: Tx;
}

/** Bộ dịch cho chữ nằm sâu trong cảnh (nhãn cột A). */
const DichCtx = createContext<Tx>(dien);

const MAU_VACH: Record<string, string> = { yellow: "#F2C200", white: "#FFFFFF", red: "#E5383B" };
export const LA_NGUOI = laNguoiDiBo;
/** Màu vệt quỹ đạo: bạn = xanh dương, xe/người nguy hiểm = cam, xe khác = xám */
export const MAU_QUY_DAO: Record<SceneActor["role"], string> = { player: "#2563EB", hazard: "#F08C00", traffic: "#6B7280", obstacle: "#6B7280" };
/** Mặt tiền nhà: màu theo thứ tự (không ngẫu nhiên) cho phố đỡ đơn điệu */
const MAU_NHA = ["#F4E1C1", "#E9C6A5", "#D8E6EA", "#F2D3D9", "#E2E8C9", "#EFE3D0"];
const MAU_MAI_HIEN = ["#C0392B", "#2E86AB", "#E67E22", "#27AE60", "#8E44AD"];

// ───────────────────────── Nền cảnh (tĩnh) ─────────────────────────
function shapeOf(poly: Pt[]) {
  const s = new THREE.Shape();
  poly.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return s;
}

function useDispose<T extends { dispose(): void }>(o: T): T {
  useEffect(() => () => o.dispose(), [o]);
  return o;
}

/** Vạch kẻ đường: dải phẳng dọc đường gấp khúc; vạch đứt 3 m vạch – 6 m trống (vạch ngựa vằn: 0,5 m – 0,5 m). */
function Vach({ m, y, z }: { m: Scene["markings"][number]; y: number; z?: (x: number, y: number) => number }) {
  const geo = useDispose(
    useMemo(() => {
      const pts = gonDinh(m.pts);
      const pos: number[] = [];
      const [on, off] = m.style === "dashed" ? [3, 6] : m.style === "zebra" ? [0.5, 0.5] : [Infinity, 0];
      const w = m.style === "stop" ? Math.max(m.w, 0.4) : m.w;
      let acc = 0;
      const P = (x: number, yy: number) => [x, z ? z(x, yy) : 0, -yy];
      const quad0 = (a: Pt, b: Pt) => {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const l = Math.hypot(dx, dy) || 1;
        const nx = (-dy / l) * (w / 2);
        const ny = (dx / l) * (w / 2);
        pos.push(...P(a[0] + nx, a[1] + ny), ...P(a[0] - nx, a[1] - ny), ...P(b[0] + nx, b[1] + ny));
        pos.push(...P(a[0] - nx, a[1] - ny), ...P(b[0] - nx, b[1] - ny), ...P(b[0] + nx, b[1] + ny));
      };
      // có dốc cầu: chia đoạn ≤ 1 m để vạch bám mặt dốc
      const quad = (a: Pt, b: Pt) => {
        const n = z ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))) : 1;
        for (let k = 0; k < n; k++)
          quad0([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n]);
      };
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (!len) continue;
        if (on === Infinity) {
          quad(a, b);
          continue;
        }
        const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
        let s = 0;
        while (s < len - 1e-6) {
          const ph = acc % (on + off);
          const dl = Math.min(len - s, ph < on ? on - ph : on + off - ph);
          if (ph < on) quad([a[0] + d[0] * s, a[1] + d[1] * s], [a[0] + d[0] * (s + dl), a[1] + d[1] * (s + dl)]);
          s += dl;
          acc += dl;
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      return g;
    }, [m, z]),
  );
  return (
    <mesh geometry={geo} position={[0, y, 0]}>
      <meshLambertMaterial color={MAU_VACH[m.color] ?? "#fff"} />
    </mesh>
  );
}

function Khoi({ p, s, mau, r = 0 }: { p: [number, number, number]; s: [number, number, number]; mau: string; r?: number }) {
  return (
    <mesh position={p} rotation={[0, r, 0]}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}

/**
 * Nhà xưởng / kho khu công nghiệp: vách tôn sóng (gân dọc), dải cửa lấy sáng sát mái, cửa cuốn lớn ở hai mặt dài, mái tôn
 * dốc nhẹ hai phía. Hình khối minh hoạ, không theo nhà máy thật nào.
 */
function NhaXuong({ o }: { o: SceneObject }) {
  const h = Math.max(o.h, 4);
  const nodes: ReactNode[] = [];
  for (const sg of [1, -1] as const) {
    const z = sg * (o.w / 2 + 0.05);
    for (let x = -o.l / 2 + 0.75; x < o.l / 2 - 0.5; x += 1.5)
      nodes.push(<Khoi key={`g${sg}${x}`} p={[x, h * 0.42, z]} s={[0.12, h * 0.84, 0.08]} mau="#9AA8B5" />);
    nodes.push(<Khoi key={`s${sg}`} p={[0, h - 0.7, sg * (o.w / 2 + 0.07)]} s={[o.l * 0.9, 0.7, 0.06]} mau="#9CC3D5" />);
    nodes.push(<Khoi key={`c${sg}`} p={[o.l * 0.18, 2.4, sg * (o.w / 2 + 0.09)]} s={[5, 4.8, 0.08]} mau="#6B7785" />);
    nodes.push(<Khoi key={`v${sg}`} p={[o.l * 0.18, 4.95, sg * (o.w / 2 + 0.15)]} s={[5.4, 0.3, 0.3]} mau="#4A5563" />);
  }
  const doc = Math.atan2(1.2, o.w / 2);
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, h / 2, 0]} s={[o.l, h, o.w]} mau="#C9D3DC" />
      <Khoi p={[0, 0.4, 0]} s={[o.l + 0.06, 0.8, o.w + 0.06]} mau="#8D99AE" />
      {[1, -1].map((sg) => (
        <mesh key={sg} position={[0, h + 0.6, (sg * o.w) / 4]} rotation={[sg * doc, 0, 0]}>
          <boxGeometry args={[o.l + 0.6, 0.15, Math.hypot(o.w / 2, 1.2) + 0.4]} />
          <meshLambertMaterial color="#5D7287" />
        </mesh>
      ))}
      {nodes}
    </group>
  );
}

/** Bảng tên phẳng gắn trên vật (nhà hàng, cổng chào): chữ vẽ lên canvas, nhìn được hai mặt không ngược chữ. */
function BangTen({ chu, rong, cao, nen }: { chu: string; rong: number; cao: number; nen: string }) {
  const mat = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = Math.round((1024 * cao) / rong);
    const g = cv.getContext("2d")!;
    g.fillStyle = nen;
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#FFFFFF";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = cv.height * 0.68;
    g.font = `800 ${px}px system-ui, "Segoe UI", sans-serif`;
    px *= Math.min(1, (cv.width * 0.9) / g.measureText(chu).width);
    g.font = `800 ${px}px system-ui, "Segoe UI", sans-serif`;
    g.fillText(chu, cv.width / 2, cv.height * 0.54);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t });
  }, [chu, rong, cao, nen]);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return (
    <>
      <Khoi p={[0, 0, 0]} s={[rong + 0.2, cao + 0.2, 0.14]} mau="#F1F5F9" />
      {[0, Math.PI].map((r) => (
        <mesh key={r} position={[0, 0, r ? -0.09 : 0.09]} rotation={[0, r, 0]} material={mat}>
          <planeGeometry args={[rong, cao]} />
        </mesh>
      ))}
    </>
  );
}

/** Bảng tên của nhà hàng / cổng chào – vẽ ngoài GopKhoi (gộp khối theo màu làm mất chữ). */
function BangTenVat({ o }: { o: SceneObject }) {
  if (!o.label) return null;
  if (o.kieu === "nha_hang")
    return (
      <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
        <group position={[0, Math.max(o.h, 3.6) + 1.05, o.w / 2 - 0.2]}>
          <BangTen chu={o.label} rong={9.5} cao={1.3} nen="#1D6F42" />
        </group>
      </group>
    );
  if (o.kieu === "cong_truong")
    return (
      <group position={[o.x + ((o.rong ?? 5) + o.l) / 2, o.h + 0.85, -o.y]}>
        <BangTen chu={o.label} rong={Math.min(6, (o.rong ?? 5) + 0.6)} cao={0.95} nen="#1D4E89" />
      </group>
    );
  return (
    <group position={[o.x, o.h - 0.75, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <BangTen chu={o.label} rong={6.6} cao={0.95} nen="#1D6F42" />
    </group>
  );
}

/** Nhà hàng trạm dừng nghỉ: một tầng, mặt kính + cửa ra vào quay về phía −y, mái hiên có cột, bảng tên trên mái. Hình minh hoạ. */
function NhaHang({ o }: { o: SceneObject }) {
  const h = Math.max(o.h, 3.6);
  const z = o.w / 2;
  const cot: number[] = [];
  for (let x = -o.l / 2 + 0.4; x <= o.l / 2; x += (o.l - 0.8) / 5) cot.push(x);
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, h / 2, 0]} s={[o.l, h, o.w]} mau="#F3E3C3" />
      <Khoi p={[0, h + 0.15, 0]} s={[o.l + 0.5, 0.3, o.w + 0.5]} mau="#B5533C" />
      <Khoi p={[0, 1.55, z + 0.04]} s={[o.l * 0.92, 2.2, 0.08]} mau="#9CC3D5" />
      {cot.slice(1, -1).map((x) => (
        <Khoi key={"k" + x} p={[x, 1.55, z + 0.08]} s={[0.12, 2.2, 0.08]} mau="#FFFFFF" />
      ))}
      {/* cửa ra vào mở sẵn, chỗ người đi bộ bước ra */}
      <Khoi p={[o.l * 0.27, 1.25, z + 0.1]} s={[2.2, 2.5, 0.08]} mau="#3B4252" />
      <Khoi p={[0, 3.05, z + 0.6]} s={[o.l, 0.16, 1.3]} mau="#B5533C" />
      {cot.map((x) => (
        <Khoi key={"c" + x} p={[x, 1.5, z + 1.1]} s={[0.16, 3, 0.16]} mau="#FFFFFF" />
      ))}
    </group>
  );
}

/** Cổng chào vào bãi: trụ tại (x, y) và trụ đối xứng qua y = 0 (vật riêng trong cảnh), xà ngang + bảng tên bắc giữa hai trụ. */
function CongChao({ o }: { o: SceneObject }) {
  return (
    <group position={[o.x, 0, 0]}>
      <Khoi p={[0, o.h / 2, -o.y]} s={[o.l, o.h, o.w]} mau="#B5533C" />
      <Khoi p={[0, o.h, 0]} s={[o.l, 0.3, 2 * Math.abs(o.y) + o.w]} mau="#B5533C" />
    </group>
  );
}

/** Cổng trường: xà + bảng tên bắc từ trụ này sang trụ kia (cách nhau `rong` theo +x), hai trụ là hai vật riêng trong cảnh. */
function CongTruong({ o }: { o: SceneObject }) {
  const giua = o.x + ((o.rong ?? 5) + o.l) / 2;
  return (
    <>
      <Khoi p={[o.x, o.h / 2, -o.y]} s={[o.l, o.h, o.w]} mau="#E2B04A" />
      <Khoi p={[giua, o.h + 0.1, -o.y]} s={[(o.rong ?? 5) + 2 * o.l + 0.4, 0.3, o.w + 0.2]} mau="#B5533C" />
    </>
  );
}

/** Dãy phòng học: tường vàng, hành lang mỗi tầng có lan can, cửa sổ xanh, mái ngói đỏ. Hình minh hoạ, không theo trường thật nào. Mặt trước quay ra +y (phía đường). */
function TruongHoc({ o }: { o: SceneObject }) {
  const tang = Math.max(1, Math.round(o.h / 3.4));
  const nodes: ReactNode[] = [];
  for (let f = 0; f < tang; f++) {
    const y = f * 3.4;
    nodes.push(<Khoi key={`hl${f}`} p={[0, y + 3.3, o.w / 2 + 0.7]} s={[o.l, 0.2, 1.6]} mau="#FFF6DC" />);
    if (f) nodes.push(<Khoi key={`lc${f}`} p={[0, y + 0.5, o.w / 2 + 1.4]} s={[o.l, 0.9, 0.12]} mau="#E2B04A" />);
    for (let x = -o.l / 2 + 2; x < o.l / 2; x += 4) {
      nodes.push(<Khoi key={`s${f}${x}`} p={[x, y + 1.7, o.w / 2 + 0.05]} s={[2, 1.3, 0.1]} mau="#4C8FA8" />);
      nodes.push(<Khoi key={`c${f}${x}`} p={[x + 2, y + 1.65, o.w / 2 + 1.4]} s={[0.22, 3.3, 0.22]} mau="#FFF6DC" />);
    }
  }
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot + Math.PI, 0]}>
      <Khoi p={[0, (tang * 3.4) / 2, 0]} s={[o.l, tang * 3.4, o.w]} mau="#F2D27A" />
      <Khoi p={[0, tang * 3.4 + 0.25, 0.4]} s={[o.l + 0.8, 0.5, o.w + 2.6]} mau="#B5533C" />
      {nodes}
    </group>
  );
}

/** Sạp chợ / xe đẩy hàng: bàn hàng có thùng rau quả, bốn cọc, mái bạt màu; xe đẩy thêm bánh xe + tay đẩy (phía −x). */
const MAU_HANG = ["#E5533D", "#F2B134", "#5BA84A", "#8E4B9E", "#F08C4A", "#3F8F5F"];
function Sap({ o, i }: { o: SceneObject; i: number }) {
  const day = o.kieu === "xe_day";
  const mai = o.mau ?? "#F08C00";
  const ban = day ? 0.95 : 0.8;
  const n = Math.max(2, Math.floor(o.l / 0.6));
  const b = o.l / n;
  // xe đẩy chất hàng cao gần tới mái (che kín em nhỏ); sạp thì một lớp thùng thấp
  const cao = day ? 0.6 : 0.28;
  const maiY = day ? 1.95 : 2.35;
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, (day ? 0.25 : 0) + (ban - (day ? 0.25 : 0)) / 2, 0]} s={[o.l, ban - (day ? 0.25 : 0), o.w]} mau={day ? "#DDE3E8" : "#A47148"} />
      {Array.from({ length: n }, (_, k) =>
        [-1, 1].map((s) => (
          <Khoi
            key={`${k}${s}`}
            p={[-o.l / 2 + b * (k + 0.5), ban + cao / 2, (s * o.w) / 4]}
            s={[b * 0.88, cao, o.w * 0.44]}
            mau={MAU_HANG[(k * 2 + (s > 0 ? 1 : 0) + i) % MAU_HANG.length]}
          />
        )),
      )}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => <Khoi key={`t${sx}${sz}`} p={[sx * (o.l / 2 - 0.05), maiY / 2, sz * (o.w / 2 - 0.05)]} s={[0.06, maiY, 0.06]} mau="#6B7785" />),
      )}
      <Khoi p={[0, maiY + 0.06, 0]} s={[o.l + 0.4, 0.12, o.w + 0.5]} mau={mai} />
      <Khoi p={[0, maiY + 0.16, 0]} s={[o.l * 0.7, 0.1, o.w * 0.6]} mau="#FFFFFF" />
      {day && (
        <>
          {[-0.55, 0.55].flatMap((x) =>
            [-1, 1].map((s) => (
              <mesh key={`b${x}${s}`} position={[x, 0.25, s * (o.w / 2 + 0.03)]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.25, 0.25, 0.08, 14]} />
                <meshLambertMaterial color="#22262C" />
              </mesh>
            )),
          )}
          <Khoi p={[-o.l / 2 - 0.3, 0.95, 0]} s={[0.06, 0.06, o.w * 0.9]} mau="#22262C" />
          {[-1, 1].map((s) => (
            <Khoi key={"tay" + s} p={[-o.l / 2 - 0.15, 0.95, s * o.w * 0.4]} s={[0.32, 0.05, 0.05]} mau="#22262C" />
          ))}
        </>
      )}
    </group>
  );
}

/** Đám đông: từng người đứng trong khung l × w (vị trí cố định theo số thứ tự, không ngẫu nhiên), nửa người lớn nửa học sinh. */
const MAU_AO = ["#5B7DB1", "#C8553D", "#E9C46A", "#6A994E", "#B388B0"];
function DamDong({ o, i }: { o: SceneObject; i: number }) {
  const hang = Math.max(1, Math.round(o.w / 0.8));
  const cot = Math.max(1, Math.round(o.l / 0.75));
  const ds: ReactNode[] = [];
  for (let a = 0; a < cot; a++)
    for (let b = 0; b < hang; b++) {
      const k = a * 7 + b * 3 + i;
      const lon = k % 3 !== 0;
      ds.push(
        <group
          key={`${a}-${b}`}
          position={[-o.l / 2 + (o.l * (a + 0.5)) / cot + 0.1 * Math.sin(k * 2.3), 0, -o.w / 2 + (o.w * (b + 0.5)) / hang + 0.08 * Math.cos(k * 1.7)]}
          scale={lon ? 1.03 : 0.86}
        >
          <Pedestrian rotationY={k * 1.9} nguoiLon={lon} ao={MAU_AO[(a * 3 + b) % MAU_AO.length]} />
        </group>,
      );
    }
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {ds}
    </group>
  );
}

/** Các hàng xe máy / xe đạp dựng sát nhau, đầu quay ra +y – mô hình xe có sẵn (không người lái); cả cảnh mỗi loại xe hai màu, vẽ gộp. */
const MAU_XE_DO = ["#C0392B", "#2E86AB"];
function HangXeDo({ scene }: { scene: Scene }) {
  const nhom = useMemo(() => {
    const out = new Map<string, { ride: Ride; mau: string; choDat: THREE.Matrix4[] }>();
    for (const o of scene.objects) {
      if (o.kind !== "moto_row") continue;
      const ride: Ride = o.kieu === "xe_dap" ? "xe-dap" : XE_HAI_BANH.xe_may;
      const n = Math.max(1, Math.floor(o.l / (ride === "xe-dap" ? 0.7 : 0.9)));
      const goc = new THREE.Matrix4().makeRotationY(o.rot).setPosition(o.x, 0, -o.y);
      for (let k = 0; k < n; k++) {
        const mau = MAU_XE_DO[(k * k) % 3 ? 0 : 1];
        const e = out.get(ride + mau) ?? { ride, mau, choDat: [] };
        // mô hình gốc quay đầu về +x → +90° để đầu xe hướng ra +y, thêm chút nghiêng vì dựng chân chống
        e.choDat.push(goc.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 + 0.12).setPosition(-o.l / 2 + (o.l * (k + 0.5)) / n, 0, 0)));
        out.set(ride + mau, e);
      }
    }
    return [...out.values()];
  }, [scene]);
  return (
    <>
      {nhom.map((g) => (
        <BakedNhieu key={g.ride + g.mau} id={`${g.ride}|${g.mau}|chi-xe`} choDat={g.choDat}>
          <RiderAssembly ride={g.ride} color={g.mau} helmetColor="#FFC20E" chiXe />
        </BakedNhieu>
      ))}
    </>
  );
}

/** Nhà phố: thân + dải cửa kính mỗi tầng ở cả 4 mặt, tầng trệt có cửa hàng + mái hiên, gờ mái. */
function Nha({ o, i }: { o: SceneObject; i: number }) {
  const h = Math.max(o.h, 3);
  const tang = Math.max(1, Math.floor(h / 3.2));
  const mau = MAU_NHA[i % MAU_NHA.length];
  const hien = MAU_MAI_HIEN[i % MAU_MAI_HIEN.length];
  // mặt: [trục pháp tuyến, dấu, chiều dài mặt]
  const mat: ["x" | "z", 1 | -1, number][] = [
    ["z", 1, o.l],
    ["z", -1, o.l],
    ["x", 1, o.w],
    ["x", -1, o.w],
  ];
  const nodes: ReactNode[] = [];
  mat.forEach(([ax, sg, dai], k) => {
    const off = (ax === "z" ? o.w : o.l) / 2 + 0.06;
    const at = (y: number, ra = 0): [number, number, number] => (ax === "z" ? [0, y, sg * (off + ra)] : [sg * (off + ra), y, 0]);
    const sz = (len: number, cao: number, day: number): [number, number, number] => (ax === "z" ? [len, cao, day] : [day, cao, len]);
    // tầng trệt: cửa hàng tối + mái hiên (chỉ mặt đủ rộng)
    if (dai >= 5) {
      nodes.push(<Khoi key={`c${k}`} p={at(1.25)} s={sz(dai * 0.86, 2.3, 0.1)} mau="#3B4252" />);
      nodes.push(<Khoi key={`h${k}`} p={at(2.75, 0.45)} s={sz(dai * 0.9, 0.14, 1)} mau={hien} />);
    }
    for (let f = 1; f < tang; f++) nodes.push(<Khoi key={`k${k}-${f}`} p={at(3.2 * f + 1.6)} s={sz(dai * 0.84, 1.25, 0.1)} mau="#9CC3D5" />);
  });
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, h / 2, 0]} s={[o.l, h, o.w]} mau={mau} />
      <Khoi p={[0, h + 0.15, 0]} s={[o.l + 0.3, 0.3, o.w + 0.3]} mau="#8D99AE" />
      {nodes}
    </group>
  );
}

function Cay({ o }: { o: SceneObject }) {
  const h = Math.max(o.h, 2);
  const r = Math.max(1, Math.min(o.l, o.w) / 2);
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]}>
      <mesh position={[0, h * 0.22, 0]}>
        <cylinderGeometry args={[0.18, 0.26, h * 0.44, 7]} />
        <meshLambertMaterial color="#7A5230" />
      </mesh>
      <mesh position={[0, h * 0.62, 0]} scale={[1, (h * 0.42) / r, 1]}>
        <icosahedronGeometry args={[r, 1]} />
        <meshLambertMaterial color="#3E8E41" flatShading />
      </mesh>
    </group>
  );
}

/** Nhà chờ xe buýt kiểu phổ biến ở đô thị Việt Nam: khung ống xanh, mái che, vách sau, ghế dài; mặt hở quay ra đường (+y). */
function NhaChoXeBuyt({ o }: { o: SceneObject }) {
  const { l, w } = o;
  const h = Math.max(o.h, 2.4);
  const khung = "#5B9BD5";
  const cot: [number, number][] = [
    [-l / 2 + 0.1, w / 2 - 0.1],
    [l / 2 - 0.1, w / 2 - 0.1],
    [-l / 2 + 0.1, -w / 2 + 0.25],
    [l / 2 - 0.1, -w / 2 + 0.25],
  ];
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {cot.map(([x, z], k) => (
        <mesh key={k} position={[x, h / 2, z]}>
          <cylinderGeometry args={[0.05, 0.05, h, 8]} />
          <meshLambertMaterial color={khung} />
        </mesh>
      ))}
      {/* mái che nghiêng nhẹ ra phía đường, vành xanh đậm */}
      <group position={[0, h + 0.05, -0.1]} rotation={[-0.12, 0, 0]}>
        <Khoi p={[0, 0, 0]} s={[l + 0.3, 0.08, w + 0.5]} mau="#3A7BC8" />
        <Khoi p={[0, -0.09, -(w + 0.5) / 2 + 0.04]} s={[l + 0.3, 0.18, 0.08]} mau="#2F64A8" />
      </group>
      {/* vách sau: khung xanh + tấm bảng sáng màu */}
      <Khoi p={[0, h * 0.5 + 0.15, w / 2 - 0.08]} s={[l - 0.3, h * 0.62, 0.05]} mau="#E9EEF2" />
      <Khoi p={[0, h * 0.5 + 0.15 + h * 0.31, w / 2 - 0.08]} s={[l - 0.2, 0.08, 0.08]} mau={khung} />
      <Khoi p={[0, 0.5, w / 2 - 0.08]} s={[l - 0.2, 0.08, 0.08]} mau={khung} />
      {/* bảng sơ đồ tuyến ở đầu nhà chờ */}
      <Khoi p={[-l / 2 + 0.75, 1.3, w / 2 - 0.14]} s={[1.0, 1.1, 0.04]} mau="#8FD3C8" />
      {/* ghế dài */}
      <Khoi p={[0.6, 0.45, w / 2 - 0.4]} s={[l * 0.6, 0.06, 0.4]} mau={khung} />
      <Khoi p={[0.6, 0.22, w / 2 - 0.4]} s={[l * 0.6, 0.44, 0.06]} mau="#4A86C2" />
    </group>
  );
}

/** Biển tam giác cảnh báo đặt sau xe hỏng: khung tam giác đỏ rỗng dựng đứng trên chân đế, mặt quay về phía xe chạy tới + nhãn. */
const TAM_GIAC = (() => {
  const s = new THREE.Shape([new THREE.Vector2(-0.32, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0, 0.56)]);
  s.holes.push(new THREE.Path([new THREE.Vector2(-0.17, 0.085), new THREE.Vector2(0, 0.385), new THREE.Vector2(0.17, 0.085)]));
  return new THREE.ShapeGeometry(s);
})();
const MAT_TAM_GIAC = new THREE.MeshBasicMaterial({ color: "#F02D2D", side: THREE.DoubleSide });
function TamGiac({ o }: { o: SceneObject }) {
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, 0.03, 0]} s={[0.5, 0.06, 0.24]} mau="#2B3140" />
      <mesh geometry={TAM_GIAC} material={MAT_TAM_GIAC} position={[0, 0.06, 0]} />
      {o.label && (
        <group position={[-1.8, 0.6, 0]}>
          <NhanChu chu={o.label} nen="#FFFFFF" chuMau="#1F2A44" co={0.022} thuTu={9} />
        </group>
      )}
    </group>
  );
}

function Vat({ o, vocab, i }: { o: SceneObject; vocab: Vocab; i: number }) {
  const d = vocab.objects[o.kind];
  const mau = d?.color ?? "#adb5bd";
  const cao = Math.max(o.h || d?.h || 1, 0.05);
  const geo = useMemo(
    () => (o.shape === "poly" && o.poly && !o.kieu ? new THREE.ExtrudeGeometry(shapeOf(o.poly), { depth: cao, bevelEnabled: false }) : null),
    [o, cao],
  );
  useEffect(() => () => geo?.dispose(), [geo]);
  if (geo)
    return (
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshLambertMaterial color={mau} />
      </mesh>
    );
  if (o.kieu === "sut_lun")
    return (
      <TheoDoc o={o}>
        <SutLun o={o} />
      </TheoDoc>
    );
  if (o.kieu === "da_roi") return <DaRoi o={o} i={i} />;
  if (o.kieu === "dong_dat") return <DongDat o={o} />;
  if (o.kieu === "vach_nui") return <VachNui o={o} />;
  if (o.kieu === "ta_luy") return <TaLuy o={o} />;
  if (o.kieu === "nui_xa") return <NuiXa o={o} />;
  if (o.kieu === "pha") return <Pha o={o} />;
  if (o.kieu === "cot_ham") return <CotHam o={o} />;
  if (o.kieu === "cau_bo") return <CauBo o={o} />;
  if (o.kieu === "kien_hang") return <KienHang o={o} />;
  if (o.kieu === "cong_nha_may") return <CongNhaMay o={o} />;
  if (o.kind === "container_stack") return <ContainerChong o={o} />;
  if (o.kieu === "cau_son") return <LanCanSon o={o} />;
  if (o.kieu === "mo_cau") return <MoCau o={o} />;
  if (o.kieu === "bui_ram") return <BuiRam o={o} i={i} />;
  if (o.kieu === "duong_ray") return <DuongRay o={o} />;
  if (o.kieu === "choi_gac") return <ChoiGac o={o} />;
  if (o.kieu === "bien_cheo") return <BienCheo o={o} />;
  if (o.kieu === "dong_rom") return <DongRom o={o} />;
  if (o.kieu === "hang_cay") return <HangCay o={o} i={i} />;
  if (o.kind === "guardrail" && o.shape === "box") return <LanCan o={o} mau={mau} />;
  if (o.kieu === "nha_hang") return <NhaHang o={o} />;
  if (o.kieu === "cong") return <CongChao o={o} />;
  if (o.kieu === "cong_truong") return <CongTruong o={o} />;
  if (o.kieu === "truong") return <TruongHoc o={o} />;
  if (o.kind === "stall") return <Sap o={{ ...o, h: cao }} i={i} />;
  if (o.kind === "crowd") return <DamDong o={o} i={i} />;
  if (o.kind === "building" && o.shape === "box") return o.kieu === "xuong" ? <NhaXuong o={o} /> : <Nha o={o} i={i} />;
  if (o.kind === "bus_shelter") return <NhaChoXeBuyt o={o} />;
  if (o.kind === "tree" || o.kind === "bush") return <Cay o={{ ...o, h: cao }} />;
  if (o.shape === "cyl") {
    const r = Math.max(o.l, o.w) / 2;
    return (
      <mesh position={[o.x, cao / 2, -o.y]}>
        <cylinderGeometry args={[r, r, cao, 10]} />
        <meshLambertMaterial color={mau} />
      </mesh>
    );
  }
  if (o.kind === "wall")
    return (
      <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
        <Khoi p={[0, cao / 2, 0]} s={[o.l, cao, o.w]} mau={mau} />
        <Khoi p={[0, cao + 0.06, 0]} s={[o.l + 0.1, 0.12, o.w + 0.12]} mau="#8D99AE" />
      </group>
    );
  return <Khoi p={[o.x, (o.z0 ?? 0) + cao / 2, -o.y]} s={[o.l, cao, o.w]} mau={mau} r={o.rot} />;
}

/** Biển báo: cột + mặt biển (W = tam giác vàng viền đỏ, R.122 = bát giác đỏ, R = tròn xanh, P = tròn trắng viền đỏ). */
function BienBao({ s }: { s: Scene["signs"][number] }) {
  const c = s.code.toUpperCase();
  const tamGiac = c.startsWith("W");
  const dung = c.startsWith("R.122");
  const vien = tamGiac || c.startsWith("P") || dung ? "#D62828" : "#1D4ED8";
  const nen = tamGiac ? "#FFD60A" : dung ? "#D62828" : c.startsWith("R") ? "#1D4ED8" : "#FFFFFF";
  const doan = tamGiac ? 3 : dung ? 8 : 20;
  return (
    <group position={[s.x, 0, -s.y]} rotation={[0, s.facing ?? 0, 0]}>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.5, 6]} />
        <meshLambertMaterial color="#9AA5B1" />
      </mesh>
      <group position={[0.06, 2.55, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh rotation={[0, tamGiac ? Math.PI / 2 : 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.03, doan]} />
          <meshLambertMaterial color={vien} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[0, tamGiac ? Math.PI / 2 : 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.03, doan]} />
          <meshLambertMaterial color={nen} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Mặt nền theo dốc cầu (hình chữ nhật thẳng trục): lưới chia 1 m theo x, cao độ `caoDo`; vỉa hè nổi thêm 15 cm. Thành bên:
 * taluy đắp kín xuống đất (đa giác không phải chữ nhật: mảnh đường khoét chỗ sụt trên đoạn dốc đều, chỉ vẽ mặt trên), riêng đoạn `terrain.gam` (trên sông) chỉ là dầm cầu dày 0,8 m để nhìn được gầm cầu.
 */
function MatDoc({ g, scene, mau }: { g: Scene["ground"][number]; scene: Scene; mau: string }) {
  const geo = useDispose(
    useMemo(() => {
      if (g.poly.length !== 4) {
        const f = new THREE.ShapeGeometry(shapeOf(g.poly)).rotateX(-Math.PI / 2);
        const v = f.getAttribute("position");
        for (let i = 0; i < v.count; i++) v.setY(i, caoDo(scene, v.getX(i), -v.getZ(i)) + g.z);
        f.computeVertexNormals();
        return f;
      }
      const xs = g.poly.map((p) => p[0]);
      const ys = g.poly.map((p) => p[1]);
      const [xa, xb, ya, yb] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const nang = g.kind === "sidewalk" ? 0.15 : 0;
      const gam = scene.terrain?.gam;
      const chan = scene.terrain?.nuoc ?? 0; // chân nền dốc: mặt đất, hoặc mặt nước thấp hơn bờ (bến phà)
      const n = Math.max(1, Math.ceil(xb - xa));
      const pos: number[] = [];
      const z = (x: number) => caoDo(scene, x, (ya + yb) / 2) + nang + g.z;
      const day = (x: number) => (gam && x > gam[0] && x < gam[1] ? Math.max(chan, z(x) - 0.8 - nang) : chan);
      for (let k = 0; k < n; k++) {
        const x0 = xa + ((xb - xa) * k) / n;
        const x1 = xa + ((xb - xa) * (k + 1)) / n;
        const [a0, a1] = [z(x0), z(x1)];
        // mặt trên
        pos.push(x0, a0, -ya, x1, a1, -ya, x1, a1, -yb, x0, a0, -ya, x1, a1, -yb, x0, a0, -yb);
        // hai thành bên (nhìn từ ngoài)
        for (const [yy, ngoai] of [
          [ya, -1],
          [yb, 1],
        ] as const) {
          const [d0, d1] = [day(x0), day(x1)];
          if (ngoai < 0) pos.push(x0, d0, -yy, x1, d1, -yy, x1, a1, -yy, x0, d0, -yy, x1, a1, -yy, x0, a0, -yy);
          else pos.push(x0, d0, -yy, x1, a1, -yy, x1, d1, -yy, x0, d0, -yy, x0, a0, -yy, x1, a1, -yy);
        }
        // đáy dầm trên sông
        if (gam && x0 >= gam[0] && x1 <= gam[1])
          pos.push(x0, day(x0), -ya, x0, day(x0), -yb, x1, day(x1), -yb, x0, day(x0), -ya, x1, day(x1), -yb, x1, day(x1), -ya);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      return geo;
    }, [g, scene]),
  );
  return (
    <mesh geometry={geo}>
      <meshLambertMaterial color={mau} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Lan can / hộ lan (hộp dài l theo hướng rot): cột 2 m một cột + thanh ngang; theo cao độ `z0` và dốc `doc`. */
function LanCan({ o, mau }: { o: SceneObject; mau: string }) {
  const h = Math.max(o.h, 0.6);
  const cot = Math.max(2, Math.round(o.l / 2) + 1);
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
      <group rotation={[0, 0, o.doc ?? 0]}>
        <Khoi p={[0, h - 0.18, 0]} s={[o.l, 0.3, Math.min(o.w, 0.12)]} mau={mau} />
        {Array.from({ length: cot }, (_, k) => (
          <Khoi key={k} p={[-o.l / 2 + (o.l * k) / (cot - 1), (h - 0.1) / 2, 0]} s={[0.12, h - 0.1, 0.12]} mau="#868E96" />
        ))}
      </group>
    </group>
  );
}

/** Lan can cầu nông thôn: gờ thấp sơn đỏ trắng xen kẽ, trụ trắng đầu đỏ, hai thanh ngang mảnh – nhìn xuyên qua được. */
function LanCanSon({ o }: { o: SceneObject }) {
  const n = Math.max(2, Math.round(o.l / 0.5));
  const L = o.l / Math.cos(o.doc ?? 0); // theo dốc thì đoạn dài hơn một chút, nối khít nhau
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
      <group rotation={[0, 0, o.doc ?? 0]}>
        {Array.from({ length: n }, (_, k) => (
          <Khoi key={k} p={[-L / 2 + (L * (k + 0.5)) / n, 0.12, 0]} s={[L / n, 0.3, o.w]} mau={k % 2 ? "#F8F9FA" : "#E03131"} />
        ))}
        {[0.56, 0.84].map((y) => (
          <Khoi key={y} p={[0, y, 0]} s={[L, 0.06, 0.06]} mau="#CED4DA" />
        ))}
      </group>
      {/* trụ dựng đứng ở đầu mỗi đoạn */}
      <group position={[-o.l / 2, -Math.tan(o.doc ?? 0) * (o.l / 2), 0]}>
        <Khoi p={[0, o.h / 2 - 0.05, 0]} s={[0.17, o.h - 0.1, 0.17]} mau="#F8F9FA" />
        <Khoi p={[0, o.h - 0.04, 0]} s={[0.21, 0.1, 0.21]} mau="#E03131" />
      </group>
    </group>
  );
}

/** Mố cầu: bệ trắng thấp cuối lan can, bảng tên viền đỏ (minh hoạ, không theo cầu thật nào). */
function MoCau({ o }: { o: SceneObject }) {
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Khoi p={[0, 0.25, 0]} s={[o.l, 0.5, o.w]} mau="#F8F9FA" />
      <Khoi p={[0, (o.h + 0.5) / 2, 0]} s={[o.l, o.h - 0.5, o.w * 0.9]} mau="#E03131" />
      <Khoi p={[0, (o.h + 0.5) / 2, 0]} s={[o.l - 0.3, o.h - 0.8, o.w]} mau="#5C2E1A" />
      {[-0.13, 0.13].map((y) => (
        <Khoi key={y} p={[0, (o.h + 0.5) / 2 + y, 0]} s={[o.l * (y > 0 ? 0.6 : 0.4), 0.09, o.w + 0.02]} mau="#E8C15A" />
      ))}
    </group>
  );
}

/** Bụi cây rậm sát đất: vài khối lá chồng nhau lấp kín hộp l × w × h. */
function BuiRam({ o, i }: { o: SceneObject; i: number }) {
  const la: [number, number, number, number][] = [
    [0, 0.5, 0, 1],
    [-0.27, 0.36, 0.2, 0.72],
    [0.27, 0.38, -0.2, 0.76],
    [0.22, 0.3, 0.24, 0.6],
    [-0.24, 0.3, -0.24, 0.6],
  ];
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {la.map(([x, y, z, k], j) => (
        <mesh key={j} position={[x * o.l, y * o.h, z * o.w]} rotation={[0, i + j, 0]} scale={[(o.l / 2) * k, (o.h / 2) * k, (o.w / 2) * k]}>
          <icosahedronGeometry args={[1, 1]} />
          <meshLambertMaterial color={["#3E8E41", "#4C9F45", "#357A38"][(i + j) % 3]} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Đặt hình vẽ theo toạ độ cảnh lên đoạn dốc đều: nâng `z0` và nghiêng `doc` quanh x = o.x (BM084). */
function TheoDoc({ o, children }: { o: SceneObject; children: ReactNode }) {
  if (!o.z0 && !o.doc) return <>{children}</>;
  return (
    <group position={[o.x, o.z0 ?? 0, 0]} rotation={[0, 0, o.doc ?? 0]}>
      <group position={[-o.x, 0, 0]}>{children}</group>
    </group>
  );
}

/** Mép đường sụt: vách đất đứng quanh miệng hố (lớp nhựa sẫm trên cùng), đáy đất dốc ra sông, mảng nhựa vỡ nằm nghiêng, vết nứt quanh miệng. */
function SutLun({ o }: { o: SceneObject }) {
  const p = o.poly!;
  const [nhua, dat, day] = useMemo(() => {
    const vach = (a: number, b: number) => {
      const pos: number[] = [];
      for (let i = 0; i + 1 < p.length; i++) {
        const [[x0, y0], [x1, y1]] = [p[i], p[i + 1]];
        pos.push(x0, a, -y0, x1, a, -y1, x1, b, -y1, x0, a, -y0, x1, b, -y1, x0, b, -y0);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      return g;
    };
    const f = new THREE.ShapeGeometry(shapeOf(p)).rotateX(-Math.PI / 2);
    const v = f.getAttribute("position");
    const ys = p.map((q) => q[1]);
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    for (let i = 0; i < v.count; i++) v.setY(i, -0.98 + (0.45 * (-v.getZ(i) - y0)) / (y1 - y0));
    f.computeVertexNormals();
    return [vach(-0.18, 0.02), vach(-1.1, -0.18), f];
  }, [p]);
  useEffect(() => () => [nhua, dat, day].forEach((g) => g.dispose()), [nhua, dat, day]);
  const xs = p.map((q) => q[0]);
  const l = Math.max(...xs) - Math.min(...xs);
  return (
    <>
      {(
        [
          [nhua, "#2F3338"],
          [dat, "#7A5637"],
          [day, "#96703F"],
        ] as const
      ).map(([g, m]) => (
        <mesh key={m} geometry={g}>
          <meshLambertMaterial color={m} side={THREE.DoubleSide} flatShading />
        </mesh>
      ))}
      {/* mảng nhựa vỡ trượt xuống hố */}
      {(
        [
          [-0.26, -0.55, 0.1, 1.5, 0.5],
          [0.06, -0.6, 0.55, 1.8, -0.35],
          [0.3, -0.62, -0.1, 1.2, 0.8],
        ] as const
      ).map(([k, y, z, dai, r]) => (
        <group key={k} position={[o.x + k * l, y, -o.y + z]} rotation={[0.45, r, 0.12]}>
          <Khoi p={[0, 0, 0]} s={[dai, 0.14, 0.9]} mau="#4A4F55" />
        </group>
      ))}
      {/* vết nứt lan ra quanh miệng hố */}
      {p.slice(2, -2).map(([x, y], i) => (
        <group key={i} position={[x, 0.036, -y - 0.42]} rotation={[0, (x / l) * 1.6 + (i % 2 ? 0.5 : -0.4), 0]}>
          <Khoi p={[0, 0, 0]} s={[0.06, 0.012, 0.8]} mau="#1F2226" />
          <Khoi p={[0.12, 0, -0.42]} s={[0.36, 0.012, 0.05]} mau="#1F2226" />
        </group>
      ))}
    </>
  );
}

/** Phà sông: hai mạn có lan can, lối hành khách hai bên có mái + ghế, buồng lái trên cao, cửa phà hai đầu. Hình minh hoạ, không theo phà thật nào. */
function Pha({ o }: { o: SceneObject }) {
  const { l, w } = o;
  const LOI = 1.3; // bề rộng lối hành khách
  const cot = Math.max(3, Math.round(l / 8));
  const buong = l / 2 - 6; // buồng lái gần đuôi, xa cầu dẫn
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
      {/* thân phà dưới sàn, vệt sơn đỏ sát nước */}
      <Khoi p={[0, -0.22, 0]} s={[l, 0.4, w + 0.3]} mau="#2F5D8A" />
      <Khoi p={[0, -0.36, 0]} s={[l + 0.02, 0.12, w + 0.32]} mau="#C0392B" />
      {[-1, 1].map((ben) => (
        <group key={ben} position={[0, 0, ben * (w / 2)]}>
          <Khoi p={[0, 0.5, 0]} s={[l, 1, 0.1]} mau="#F1F3F5" />
          <Khoi p={[0, 1.04, 0]} s={[l, 0.09, 0.14]} mau="#2F5D8A" />
          {/* mái che nửa phía đuôi (nửa trước để trống cho dễ thấy người) + cột + ghế dài, vạch vàng ngăn với chỗ xe */}
          <Khoi p={[l * 0.25 - 0.6, 2.45, -ben * (LOI / 2)]} s={[l * 0.5 - 2, 0.08, LOI + 0.1]} mau="#4C8C5B" />
          {Array.from({ length: cot }, (_, k) => (
            <Khoi key={k} p={[0.6 + ((l / 2 - 2.4) * k) / (cot - 1), 1.7, 0]} s={[0.09, 1.5, 0.09]} mau="#E9ECEF" />
          ))}
          <Khoi p={[1.5, 0.42, -ben * 0.22]} s={[l - 10, 0.07, 0.3]} mau="#B08968" />
          <Khoi p={[0, 0.03, -ben * LOI]} s={[l - 1, 0.02, 0.12]} mau="#F2C230" />
        </group>
      ))}
      {/* buồng lái đặt trên cao phía một mạn, chừa trống khoang xe */}
      <group position={[buong, 0, w / 2 - LOI / 2]}>
        <Khoi p={[0, 1.7, 0]} s={[2.4, 1.6, LOI - 0.1]} mau="#F8F9FA" />
        <Khoi p={[0, 3.5, 0]} s={[3, 2, LOI + 0.7]} mau="#F8F9FA" />
        <Khoi p={[0, 3.75, 0]} s={[3.06, 0.75, LOI + 0.76]} mau="#3B5B76" />
        <Khoi p={[0, 4.58, 0]} s={[3.5, 0.14, LOI + 1.1]} mau="#C0392B" />
      </group>
    </group>
  );
}

/** Thân thuyền nhìn từ trên: đuôi vuông, mũi nhọn; đùn theo chiều cao rồi đặt nằm. */
function ThanThuyen({ L, W, cao, y, mau }: { L: number; W: number; cao: number; y: number; mau: string }) {
  const geo = useDispose(
    useMemo(() => {
      const s = new THREE.Shape();
      s.moveTo(-L / 2, -W * 0.4);
      s.lineTo(L * 0.22, -W / 2);
      s.quadraticCurveTo(L * 0.42, -W * 0.36, L / 2, 0);
      s.quadraticCurveTo(L * 0.42, W * 0.36, L * 0.22, W / 2);
      s.lineTo(-L / 2, W * 0.4);
      s.closePath();
      return new THREE.ExtrudeGeometry(s, { depth: cao, bevelEnabled: false }).rotateX(-Math.PI / 2);
    }, [L, W, cao]),
  );
  return (
    <mesh geometry={geo} position={[0, y, 0]}>
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}

/** Ghe gỗ gắn máy: thân gỗ mũi nhọn, lòng ghe sẫm, người lái đứng phía đuôi, máy đuôi tôm. */
function Ghe({ L, W, mau }: { L: number; W: number; mau: string }) {
  return (
    <group>
      <ThanThuyen L={L} W={W} cao={0.6} y={-0.12} mau={mau} />
      <ThanThuyen L={L * 0.88} W={W * 0.78} cao={0.03} y={0.48} mau="#5B3A21" />
      {[-0.05, 0.2].map((k) => (
        <Khoi key={k} p={[L * k, 0.54, 0]} s={[0.25, 0.06, W * 0.86]} mau="#C99A5B" />
      ))}
      <Khoi p={[-L / 2 + 0.25, 0.75, 0]} s={[0.5, 0.35, 0.35]} mau="#343A40" />
      <group position={[-L / 2 - 0.6, 0.35, 0]} rotation={[0, 0, 0.42]}>
        <Khoi p={[0, 0, 0]} s={[1.7, 0.06, 0.06]} mau="#868E96" />
      </group>
      <group position={[-L * 0.27, 0.5, 0]}>
        <Pedestrian rotationY={-Math.PI / 2} nguoiLon ao="#F76707" />
      </group>
    </group>
  );
}

/** Tàu hàng sông: thân thép mũi nhọn, vệt đỏ mớn nước, nắp hầm hàng, buồng lái ở đuôi. H = đỉnh thân + hàng. */
function TauHang({ L, W, H, mau }: { L: number; W: number; H: number; mau: string }) {
  const mep = H * 0.5;
  return (
    <group>
      <ThanThuyen L={L} W={W + 0.04} cao={0.5} y={-0.1} mau="#A5302A" />
      <ThanThuyen L={L} W={W} cao={mep - 0.4} y={0.4} mau={mau} />
      <ThanThuyen L={L * 0.95} W={W * 0.9} cao={0.04} y={mep} mau="#ADB5BD" />
      {/* hầm hàng chở đầy, phủ bạt */}
      <Khoi p={[L * 0.05, (mep + H) / 2, 0]} s={[L * 0.56, H - mep, W * 0.76]} mau="#7A8B6F" />
      {[-0.18, -0.04, 0.1, 0.24].map((k) => (
        <Khoi key={k} p={[L * k + L * 0.02, (mep + H) / 2 + 0.03, 0]} s={[0.18, H - mep + 0.04, W * 0.78]} mau="#5F6F57" />
      ))}
      <Khoi p={[-L * 0.37, mep + 1.5, 0]} s={[L * 0.15, 3, W * 0.72]} mau="#F8F9FA" />
      <Khoi p={[-L * 0.37, mep + 2.3, 0]} s={[L * 0.152, 0.7, W * 0.73]} mau="#33506B" />
      <Khoi p={[-L * 0.37, mep + 3.08, 0]} s={[L * 0.17, 0.16, W * 0.8]} mau="#C0392B" />
    </group>
  );
}

const NenTinh = memo(function NenTinh({ scene, vocab }: { scene: Scene; vocab: Vocab }) {
  // `facing` trong dữ liệu = hướng đi của dòng xe mà biển phục vụ → mặt biển nhìn ngược lại; cỡ biển đường đô thị (hệ số 1)
  const bienQcvn = useMemo<SignSpot[]>(
    () => scene.signs.filter((s) => s.code in QCVN41).map((s) => ({ codes: [s.code as SignCode], x: s.x, y: s.y, face: (s.facing ?? 0) + Math.PI, factor: 1 })),
    [scene],
  );
  const ground = useMemo(() => scene.ground.map((g) => ({ ...g, poly: gonDinh(g.poly) })), [scene]);
  const [x0, y0, x1, y1] = scene.bounds;
  const vachY = Math.min(ground.length, 6) * 0.004 + 0.012;
  const zVach = useMemo(() => (scene.terrain ? (x: number, y: number) => caoDo(scene, x, y) : undefined), [scene]);
  return (
    <>
      {/* nền cỏ ngoài phố, rộng hơn khung cảnh */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, (scene.terrain?.nuoc ?? 0) - 0.05, -(y0 + y1) / 2]}>
        <planeGeometry args={[x1 - x0 + 300, y1 - y0 + 300]} />
        <meshLambertMaterial color="#9CC977" />
      </mesh>
      <GopKhoi>
        {ground.map((g, i) =>
          g.doc && scene.terrain ? (
            <MatDoc key={i} g={g} scene={scene} mau={vocab.ground[g.kind] ?? "#999"} />
          ) : g.kind === "sidewalk" ? (
            // vỉa hè nổi 15 cm có bó vỉa
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, g.z, 0]}>
              <extrudeGeometry args={[shapeOf(g.poly), { depth: 0.15, bevelEnabled: false }]} />
              <meshLambertMaterial color={vocab.ground[g.kind] ?? "#c8c2b4"} />
            </mesh>
          ) : (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, Math.min(i, 5) * 0.004 + g.z, 0]}>
              <shapeGeometry args={[shapeOf(g.poly)]} />
              <meshLambertMaterial color={vocab.ground[g.kind] ?? "#999"} />
            </mesh>
          ),
        )}
        {scene.markings.map((m, i) => (
          <Vach key={i} m={m} y={vachY} z={zVach} />
        ))}
        {scene.objects.map((o, i) =>
          o.kind === "cau_vuot" ||
          o.kind === "triangle" ||
          o.kind === "moto_row" ||
          o.kieu === "rao_day" ||
          o.kieu === "khoi_che" ||
          o.kieu === "ham" ||
          laTangHam(o) ||
          o.kieu === "den_ngang" ||
          o.kieu === "can_chan" ? null : (
            <Vat key={i} o={o} vocab={vocab} i={i} />
          ),
        )}
        {scene.signs
          .filter((s) => !(s.code in QCVN41) && !laBienCaoToc(s.code))
          .map((s, i) => (
            <BienBao key={i} s={s} />
          ))}
      </GopKhoi>
      {/* biển tam giác có nhãn chữ (sprite) nên vẽ riêng, không gộp khối */}
      {scene.objects.map((o, i) => (o.kieu === "nha_hang" || o.kieu === "cong" || o.kieu === "cong_truong" ? <BangTenVat key={"bt" + i} o={o} /> : null))}
      <HangXeDo scene={scene} />
      <HamCuaCanh scene={scene} />
      <TangHamCuaCanh scene={scene} />
      {scene.objects.map((o, i) => (o.kind === "triangle" && !o.hien ? <TamGiac key={"tg" + i} o={o} /> : null))}
      {scene.signs.map((s, i) => (laBienCaoToc(s.code) ? <BienCaoToc key={"ct" + i} s={s} /> : null))}
      {/* mặt cầu vượt phía trên: trong mờ để máy Toàn cảnh / Trên cao vẫn thấy nút giao dưới gầm cầu */}
      {scene.objects
        .filter((o) => o.kind === "cau_vuot")
        .map((o, i) => {
          const z0 = o.z0 ?? 0;
          // xà mũ: thanh ngang trên đỉnh mỗi trụ nằm dưới mặt cầu (đỡ dầm)
          const tru = scene.objects.filter((p) => p.kind === "pillar" && Math.abs(p.y - o.y) < o.w / 2 && Math.abs(p.x - o.x) < o.l / 2);
          return (
            <group key={i}>
              <mesh position={[o.x, z0 + o.h / 2, -o.y]} rotation={[0, o.rot, 0]} renderOrder={3}>
                <boxGeometry args={[o.l, o.h, o.w]} />
                <meshLambertMaterial color="#8C99A8" transparent opacity={0.4} depthWrite={false} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[o.x, z0 + o.h + 0.5, -(o.y + (s * (o.w - 0.4)) / 2)]} rotation={[0, o.rot, 0]}>
                  <boxGeometry args={[o.l, 1, 0.4]} />
                  <meshLambertMaterial color="#7B8794" />
                </mesh>
              ))}
              {tru.map((p, k) => (
                <mesh key={`x${k}`} position={[p.x, z0 - 0.5, -o.y]} renderOrder={3}>
                  <boxGeometry args={[1.4, 1, o.w - 1]} />
                  <meshLambertMaterial color="#8C99A8" transparent opacity={0.6} depthWrite={false} />
                </mesh>
              ))}
            </group>
          );
        })}
      <Signs3D spots={bienQcvn} />
      {scene.signs.map((s, i) => (
        <group key={i} position={[s.x, laBienCaoToc(s.code) ? 6 : 3.3, -s.y]}>
          <NhanChu chu={`${s.code} ${s.label}`} nen="#FFFFFF" chuMau="#1F2A44" co={0.032} />
        </group>
      ))}
    </>
  );
});

/**
 * Nhãn chữ luôn quay về máy quay, cỡ cố định trên màn hình: vẽ chữ lên canvas làm sprite (không dùng Html của drei – mỗi nhãn
 * một React root riêng, dưới StrictMode bị gỡ rồi không vẽ lại). Ẩn/hiện theo nhóm cha (xe rời cảnh thì nhãn mất theo).
 */
// Nhãn 3D dùng cùng font với trang (Be Vietnam Pro – SIL OFL 1.1, web tự chứa qua @fontsource, đã tải nét 700).
// Canvas không tự tải font: chờ font sẵn sàng (cả nét chữ Việt) rồi mới vẽ; chưa tải xong thì tạm dùng font hệ thống.
const FONT_NHAN = '"Be Vietnam Pro", system-ui, "Segoe UI", sans-serif';
let fontNhanSan = typeof document === "undefined" || !document.fonts;
const choFontNhan: Promise<void> = fontNhanSan
  ? Promise.resolve()
  : document.fonts
      .load('700 40px "Be Vietnam Pro"', "Ôtôđangđỗ Bạn ")
      .then(() => {
        fontNhanSan = true;
      })
      .catch(() => {});

function NhanChu({ chu, nen, chuMau, co = 0.038, thuTu = 10 }: { chu: string; nen: string; chuMau: string; co?: number; thuTu?: number }) {
  const [fontSan, setFontSan] = useState(fontNhanSan);
  useEffect(() => {
    if (fontSan) return;
    let con = true;
    choFontNhan.then(() => con && setFontSan(true));
    return () => {
      con = false;
    };
  }, [fontSan]);
  const { tex, ty } = useMemo(() => {
    const px = 40;
    const cv = document.createElement("canvas");
    const g = cv.getContext("2d")!;
    const font = `700 ${px}px ${fontSan ? FONT_NHAN : 'system-ui, "Segoe UI", sans-serif'}`;
    g.font = font;
    const w = Math.ceil(g.measureText(chu).width) + px * 1.2;
    const h = Math.round(px * 1.6);
    cv.width = w;
    cv.height = h;
    g.font = font;
    const r = h / 2 - 3;
    g.fillStyle = nen;
    g.strokeStyle = nen === "#FFFFFF" ? "#1F2A44" : "#FFFFFF";
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(3, 3, w - 6, h - 6, r);
    g.fill();
    g.stroke();
    g.fillStyle = chuMau;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(chu, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 2;
    return { tex: t, ty: w / h };
  }, [chu, nen, chuMau, fontSan]);
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }), [tex]);
  useEffect(
    () => () => {
      tex.dispose();
      mat.dispose();
    },
    [tex, mat],
  );
  return <sprite material={mat} scale={[co * ty, co, 1]} renderOrder={thuTu} />;
}

function NhanCotA() {
  const tx = useContext(DichCtx);
  return <NhanChu chu={tx("Bị cột A che")} nen="#C2183F" chuMau="#FFFFFF" co={0.028} thuTu={9} />;
}

// ───────────────────────── Xe và người ─────────────────────────
const DEN_PHANH = new THREE.MeshBasicMaterial({ color: "#FF1A1A" });
const DEN_LUI = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
/** Cỡ mô hình xe tải dùng chung (game/vision/specs.ts – xe-tai) để co về kích thước xe trong vocab. */
const XE_TAI = { L: 8.6, W: 2.4, H: 3.45 };
/** Xe lớn trong dữ liệu → mô hình dùng chung (BigVehicles) + cỡ gốc của mô hình (specs.ts) để co về kích thước trong vocab. */
const XE_LON: Record<string, { id: RigidVehicleId; L: number; W: number; H: number }> = {
  xe_tai_nho: { id: "xe-tai", ...XE_TAI },
  xe_tai: { id: "xe-tai", ...XE_TAI },
  xe_buyt: { id: "xe-buyt", L: 7.5, W: 2.3, H: 3.1 },
  xe_khach: { id: "xe-giuong-nam", L: 12.2, W: 2.5, H: 3.9 },
};
const VONG_DO = new THREE.MeshBasicMaterial({ color: MAU_MU, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });

const VONG_CHE = new THREE.MeshBasicMaterial({ color: MAU_CHE, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
const VONG_QUET = new THREE.MeshBasicMaterial({ color: MAU_QUET, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });

/**
 * Các lớp vẽ vùng mù của mỗi người quan sát: [lớp, màu, độ đục]. Bóng che tím (`che`) chỉ một lớp, tính từ mắt Bạn. Mỗi người một lớp riêng → vùng của hai xe chồng nhau thì đậm hơn. `muNoi`
 * (vùng bên đang xi nhan) chồng thêm lên `mu` cho đậm. Vùng quét khi rẽ (`quet`, cam) theo từng xe dài.
 */
const LOP_VE = [
  ["muThap", MAU_MU, 0.1],
  ["mu", MAU_MU, 0.3],
  ["muNoi", MAU_MU, 0.4],
] as const;
type LopVe = (typeof LOP_VE)[number][0] | "quet" | "che";

/** Ghi các hình thang của một lớp khoảng vào mảng tam giác (x, cao, −y), phủ theo cao độ: cảnh có địa hình chia 1 m theo x. */
function triKhoang(scene: Scene, y0: number, m: Map<number, Khoang>, buoc = 1): number[] {
  const out: number[] = [];
  const doc = !!scene.terrain;
  const z = (x: number, y: number) => (doc ? caoDo(scene, x, y) : 0) + 0.2;
  hinhThang(
    y0,
    m,
    (a0, b0, ya, a1, b1, yb) => {
      const n = doc ? Math.max(1, Math.ceil(Math.max(b0 - a0, b1 - a1))) : 1;
      for (let k = 0; k < n; k++) {
        const [p, q] = [k / n, (k + 1) / n];
        const xa0 = a0 + (b0 - a0) * p;
        const xa1 = a0 + (b0 - a0) * q;
        const xb0 = a1 + (b1 - a1) * p;
        const xb1 = a1 + (b1 - a1) * q;
        const A = [xa0, z(xa0, ya), -ya];
        const B = [xa1, z(xa1, ya), -ya];
        const C = [xb1, z(xb1, yb), -yb];
        const E = [xb0, z(xb0, yb), -yb];
        out.push(...A, ...B, ...C, ...A, ...C, ...E);
      }
    },
    buoc,
  );
  return out;
}

/**
 * TẦM NHÌN THẬT (MT-045 GĐ2) theo toạ độ thế giới: vùng mù đỏ (vùng loại xe cắt theo mặt đi được – không tràn lên nhà, ra sông, ngoài
 * lan can) + bóng che tím: chỗ BẠN không nhìn thấy (sau nhà, trụ, xe khác, đỉnh dốc; xa 40 m) + GĐ3: vùng bên đang xi nhan đậm hơn, vùng thân sau / rơ-moóc quét vào trong cua
 * (cam). Dựng lại mỗi khung từ tamNhinVe (vùng mù đúng t, bóng che + vùng quét 30 lần / giây, máy yếu 10).
 */
/** Máy yếu (màn cảm ứng hoặc ≤ 4 nhân): bóng che tím + vùng quét tính 10 lần / giây (vùng mù đỏ vẫn tính mỗi khung), nối dải cách một (một nửa số tam giác). */
const MAY_NHE = typeof window !== "undefined" && (!!window.matchMedia?.("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4);
/** Lớp vẽ → nút bật / tắt nào điều khiển. */
const NUT_LOP: Record<LopVe, keyof LopHien> = { che: "che", muThap: "mu", mu: "mu", muNoi: "mu", quet: "quet" };

function LopKhuat3D({ scene, vocab, variant, layT, hien }: { scene: Scene; vocab: Vocab; variant: VariantId; layT: () => number; hien: LopHien }) {
  const bo = useMemo(() => {
    const tao = (id: string, k: LopVe, mau: string, op: number) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * 6 * 256), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setDrawRange(0, 0);
      const mat = new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
      return { id, k, geo, mat };
    };
    // xe có thể có vùng quét khi rẽ: xe dài / có rơ-moóc
    const dai = scene.actors.filter((a) => {
      const d = vocab.vehicles[a.type];
      return d?.kind === "vehicle" && (d.L >= DAI_XE_QUET || !!d.trailer);
    });
    return [
      tao("ban", "che", MAU_CHE, 0.28),
      ...quanSat(scene).flatMap((id) => LOP_VE.map(([k, mau, op]) => tao(id, k, mau, op))),
      ...dai.map((a) => tao(a.id, "quet", MAU_QUET, 0.45)),
    ];
  }, [scene, vocab]);
  useEffect(() => () => bo.forEach((b) => (b.geo.dispose(), b.mat.dispose())), [bo]);
  // cùng kết quả với khung trước (đang dừng, hoặc máy yếu giữa hai lần tính) → không dựng lại hình
  const truoc = useRef<{ kq: unknown; hien: LopHien } | null>(null);
  useFrame(() => {
    const tn = tamNhinVe(scene, vocab, variant, layT(), MAY_NHE);
    const { kq, quet } = tn;
    if (truoc.current && truoc.current.kq === tn && truoc.current.hien === hien) return;
    truoc.current = { kq: tn, hien };
    for (const b of bo) {
      if (!hien[NUT_LOP[b.k]]) {
        b.mat.visible = false;
        continue;
      }
      const m = b.k === "quet" ? quet.find((q) => q.id === b.id)?.dai : b.k === "che" ? kq.ban?.che : kq.lop.find((x) => x.id === b.id)?.[b.k];
      const v = m ? triKhoang(scene, kq.y0, m, MAY_NHE ? 2 : 1) : [];
      let arr = b.geo.getAttribute("position") as THREE.BufferAttribute;
      if (v.length > arr.array.length) {
        arr = new THREE.BufferAttribute(new Float32Array(Math.ceil((v.length * 1.5) / 18) * 18), 3).setUsage(THREE.DynamicDrawUsage);
        b.geo.setAttribute("position", arr);
      }
      (arr.array as Float32Array).set(v);
      arr.needsUpdate = true;
      b.geo.setDrawRange(0, v.length / 3);
      b.mat.visible = v.length > 0;
    }
  });
  return (
    <>
      {bo.map((b) => (
        <mesh key={b.id + b.k} userData={HINH_PHU} geometry={b.geo} material={b.mat} renderOrder={3} frustumCulled={false} />
      ))}
    </>
  );
}

/** Loại xe chưa có mô hình: hộp theo kích thước thật trong vocab + kính trước + bánh. */
function XeHop({ L, W, H, mau }: { L: number; W: number; H: number; mau: string }) {
  const r = Math.min(0.42, H * 0.2);
  return (
    <group>
      <Khoi p={[0, r + (H - r) / 2, 0]} s={[L, H - r, W]} mau={mau} />
      <Khoi p={[L / 2 + 0.01, r + (H - r) * 0.68, 0]} s={[0.04, (H - r) * 0.42, W * 0.84]} mau="#2B3A4A" />
      {[L * 0.32, -L * 0.32].flatMap((x) =>
        [W / 2 - 0.12, -W / 2 + 0.12].map((z) => (
          <mesh key={`${x}${z}`} position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, 0.24, 12]} />
            <meshLambertMaterial color="#1F2933" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Đèn báo rẽ [trái, phải] + quầng sáng [trái, phải] (quầng chỉ hiện khi đèn sáng – nhìn rõ từ xa). */
type DenXi = readonly [THREE.Material, THREE.Material, THREE.Material, THREE.Material];
/** Một đèn báo rẽ: khối đèn + tấm quầng sáng cộng màu đặt ngay trước mặt đèn, quay ra hướng `huong` (khung xe). */
function DenRe({
  p,
  s,
  mat,
  hao,
  huong,
}: {
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  hao: THREE.Material;
  huong: "x+" | "x-" | "z+" | "z-";
}) {
  const truc = huong[0] === "x";
  const dau = huong[1] === "+" ? 1 : -1;
  const ra: [number, number, number] = truc ? [p[0] + dau * 0.05, p[1], p[2]] : [p[0], p[1], p[2] + dau * 0.05];
  const quay: [number, number, number] = truc ? [0, (dau * Math.PI) / 2, 0] : [0, dau > 0 ? 0 : Math.PI, 0];
  const rong = truc ? s[2] : s[0];
  return (
    <>
      <mesh position={p} material={mat}>
        <boxGeometry args={s} />
      </mesh>
      <mesh position={ra} rotation={quay} material={hao}>
        <planeGeometry args={[rong + 0.45, s[1] + 0.35]} />
      </mesh>
    </>
  );
}

/**
 * Đầu kéo container (khung xe: gốc tại tâm, mũi +X): sát-xi, cabin cao ở đầu, kính lái, mâm kéo, 3 cụm bánh.
 * Hình khối minh hoạ, kích thước theo vocab (L × W × H), không theo kiểu xe thật nào.
 */
function DauKeo({ L, W, H, mau, den }: { L: number; W: number; H: number; mau: string; den: DenXi }) {
  const r = 0.5;
  const cabL = Math.min(2.3, L * 0.38);
  return (
    <group>
      <Khoi p={[0, 0.85, 0]} s={[L, 0.35, W * 0.86]} mau="#2B3140" />
      <Khoi p={[L / 2 - cabL / 2, (H + 0.8) / 2, 0]} s={[cabL, H - 0.8, W]} mau={mau} />
      <Khoi p={[L / 2 + 0.01, H * 0.66, 0]} s={[0.04, H * 0.3, W * 0.86]} mau="#22304A" />
      <Khoi p={[L / 2 - cabL / 2, H + 0.02, 0]} s={[cabL * 0.9, 0.06, W * 0.92]} mau="#E9EEF2" />
      <Khoi p={[-L / 2 + 1.6, 1.1, 0]} s={[1.4, 0.16, 1.6]} mau="#5B6478" />
      {/* cản trước + cụm đèn pha: đèn pha trắng phía trong, đèn báo rẽ hổ phách ở góc ngoài; đèn báo rẽ bên hông cabin */}
      <Khoi p={[L / 2 - 0.05, 0.75, 0]} s={[0.2, 0.4, W]} mau="#3A4150" />
      {[-1, 1].map((sg) => (
        <group key={sg}>
          <Khoi p={[L / 2 + 0.06, 0.98, sg * (W / 2 - 0.58)]} s={[0.04, 0.2, 0.46]} mau="#F1F3F5" />
          <DenRe p={[L / 2 + 0.06, 0.98, sg * (W / 2 - 0.2)]} s={[0.04, 0.2, 0.3]} mat={sg < 0 ? den[0] : den[1]} hao={sg < 0 ? den[2] : den[3]} huong="x+" />
          <DenRe
            p={[L / 2 - 0.55, 1.25, sg * (W / 2 + 0.02)]}
            s={[0.32, 0.1, 0.04]}
            mat={sg < 0 ? den[0] : den[1]}
            hao={sg < 0 ? den[2] : den[3]}
            huong={sg < 0 ? "z-" : "z+"}
          />
        </group>
      ))}
      {[L / 2 - 1.2, -L / 2 + 1.0, -L / 2 + 2.3].flatMap((x) =>
        [W / 2 - 0.25, -W / 2 + 0.25].map((z) => (
          <mesh key={`${x}${z}`} position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, 0.4, 14]} />
            <meshLambertMaterial color="#1B1D22" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Rơ-moóc chở container (khung rơ-moóc: gốc tại chốt kéo, thân từ x = 0 lùi về x = −L): thùng có gân, sát-xi, cụm 3 trục. */
function RoMooc({ tl, den, lui }: { tl: TrailerDef; den: DenXi; lui: RefObject<THREE.Group | null> }) {
  const { L, W, H } = tl;
  const day = 1.35;
  const xTruc = -L / 2 + tl.axle;
  return (
    <group>
      <Khoi p={[-L / 2, day - 0.2, 0]} s={[L, 0.3, W * 0.8]} mau="#2B3140" />
      <Khoi p={[-L / 2, day + (H - day) / 2, 0]} s={[L, H - day, W]} mau={tl.color} />
      {Array.from({ length: 11 }, (_, k) => (
        <Khoi key={k} p={[-0.6 - k * ((L - 1.2) / 10), day + (H - day) / 2, 0]} s={[0.08, H - day - 0.1, W + 0.04]} mau="#8D99AE" />
      ))}
      <Khoi p={[-L - 0.01, day + (H - day) / 2, 0]} s={[0.04, H - day - 0.1, W * 0.9]} mau="#7B8794" />
      {/* đèn lùi trắng – sáng khi đang lùi */}
      <group ref={lui} visible={false}>
        {[-0.28, 0.28].map((z) => (
          <mesh key={z} position={[-L - 0.05, 1.02, z]} material={DEN_LUI}>
            <boxGeometry args={[0.05, 0.2, 0.3]} />
          </mesh>
        ))}
      </group>
      {/* cản chống luồn + giá đèn hậu: mỗi bên đèn đỏ (phía trong) + đèn báo rẽ hổ phách lớn (phía ngoài) */}
      <Khoi p={[-L + 0.1, 0.62, 0]} s={[0.12, 0.14, W * 0.92]} mau="#1B1D22" />
      <Khoi p={[-L + 0.05, 1.02, 0]} s={[0.14, 0.32, W * 0.96]} mau="#2B3140" />
      {[-1, 1].map((sg) => (
        <group key={sg}>
          <Khoi p={[-L - 0.04, 1.02, sg * (W / 2 - 0.62)]} s={[0.05, 0.22, 0.36]} mau="#9B1C1C" />
          <DenRe p={[-L - 0.04, 1.02, sg * (W / 2 - 0.24)]} s={[0.05, 0.24, 0.34]} mat={sg < 0 ? den[0] : den[1]} hao={sg < 0 ? den[2] : den[3]} huong="x-" />
        </group>
      ))}
      {[xTruc - 1.3, xTruc, xTruc + 1.3].flatMap((x) =>
        [W / 2 - 0.25, -W / 2 + 0.25].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.4, 14]} />
            <meshLambertMaterial color="#1B1D22" />
          </mesh>
        )),
      )}
    </group>
  );
}

/**
 * Gương chiếu hậu + 4 đèn xi nhan hổ phách gắn trên thân ô tô (mô hình Sedan/Van dùng chung chưa có): toạ độ của mô hình
 * (x trước, y cao, −z bên TRÁI xe). Đèn nhỏ sát góc cản trước/sau + đèn báo rẽ nhỏ trên vỏ gương – không phải chấm lớn.
 * Kích thước gương minh hoạ, không theo kiểu xe thật nào.
 */
type KhungDen = { truoc: number; sau: number; ngang: number; y: number; guong: [number, number, number]; coGuong: [number, number, number] };
const DEN_SEDAN: KhungDen = { truoc: 2.34, sau: -2.37, ngang: 0.84, y: 0.72, guong: [0.86, 1.04, 0.88], coGuong: [0.1, 0.13, 0.17] };
const DEN_VAN: KhungDen = { truoc: 2.6, sau: -2.69, ngang: 0.86, y: 0.82, guong: [1.6, 1.3, 0.96], coGuong: [0.11, 0.24, 0.17] };
const XI_SANG = new THREE.Color("#FFB627");
const XI_TAT = new THREE.Color("#5C3B16");
const TAY_GUONG = new THREE.MeshLambertMaterial({ color: "#2B3140" });
const MAT_GUONG = new THREE.MeshBasicMaterial({ color: "#8FA3B8" });

function GuongXiNhan({ k, mau, trai, phai }: { k: KhungDen; mau: string; trai: THREE.Material; phai: THREE.Material }) {
  const [gx, gy, gz] = k.guong;
  const [cx, cy, cz] = k.coGuong;
  return (
    <group>
      {[-1, 1].map((s) => {
        const m = s < 0 ? trai : phai;
        const zc = s * (0.08 + cz / 2);
        return (
          <group key={s}>
            <mesh position={[k.truoc, k.y, s * k.ngang]} material={m}>
              <boxGeometry args={[0.05, 0.1, 0.13]} />
            </mesh>
            <mesh position={[k.sau, k.y, s * k.ngang]} material={m}>
              <boxGeometry args={[0.05, 0.1, 0.13]} />
            </mesh>
            <group position={[gx, gy, s * gz]}>
              <mesh position={[0, 0.02, s * 0.05]} material={TAY_GUONG}>
                <boxGeometry args={[0.06, 0.04, 0.1]} />
              </mesh>
              <mesh position={[0, cy / 2, zc]}>
                <boxGeometry args={[cx, cy, cz]} />
                <meshLambertMaterial color={mau} />
              </mesh>
              {/* mặt gương nhìn về sau */}
              <mesh position={[-cx / 2 - 0.004, cy / 2, zc]} material={MAT_GUONG}>
                <boxGeometry args={[0.008, cy * 0.8, cz * 0.84]} />
              </mesh>
              {/* đèn báo rẽ trên vỏ gương, mép ngoài phía trước */}
              <mesh position={[cx / 2 + 0.003, cy * 0.3, s * (0.08 + cz * 0.72)]} material={m}>
                <boxGeometry args={[0.008, 0.03, cz * 0.5]} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/** Quầng sáng tròn màu hổ phách của đèn khẩn cấp (dựng một lần, dùng chung). */
let quangKhanCap: THREE.CanvasTexture | null = null;
function anhQuang() {
  if (quangKhanCap) return quangKhanCap;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,236,170,1)");
  gr.addColorStop(0.25, "rgba(255,170,20,0.95)");
  gr.addColorStop(1, "rgba(255,130,0,0)");
  c.fillStyle = gr;
  c.fillRect(0, 0, 64, 64);
  quangKhanCap = new THREE.CanvasTexture(cv);
  quangKhanCap.colorSpace = THREE.SRGBColorSpace;
  return quangKhanCap;
}

/**
 * Xe con gặp sự cố (khung Sedan 4,6 × 1,8 m): quầng đèn khẩn cấp ở bốn góc nháy cùng lúc (thấy rõ từ mọi góc máy) và nắp
 * ca-pô mở, khoang máy lộ ra – nhìn là biết xe hỏng chứ không phải xe đang đỗ.
 */
function XeSuCo({ actor, mau, layT }: { actor: SceneActor; mau: string; layT: () => number }) {
  const quang = useRef<THREE.Group>(null);
  useFrame(() => {
    if (quang.current) quang.current.visible = denKhanCap(actor, layT());
  });
  return (
    <>
      <group ref={quang}>
        {[DEN_SEDAN.truoc + 0.08, DEN_SEDAN.sau - 0.08].flatMap((x) =>
          [-1, 1].map((s) => (
            <sprite key={`${x}${s}`} position={[x, DEN_SEDAN.y + 0.05, s * (DEN_SEDAN.ngang + 0.05)]} scale={[1.3, 1.3, 1]} renderOrder={6}>
              <spriteMaterial map={anhQuang()} transparent depthWrite={false} />
            </sprite>
          )),
        )}
      </group>
      {!actor.dongCapo && (
        <>
          {/* khoang máy */}
          <mesh position={[1.58, 1.01, 0]} rotation={[0, 0, -0.113]}>
            <boxGeometry args={[1.05, 0.05, 1.4]} />
            <meshLambertMaterial color="#1B2027" />
          </mesh>
          {/* nắp ca-pô: bản lề sát kính lái, mở lên khoảng 55° */}
          <group position={[0.98, 1.07, 0]} rotation={[0, 0, 0.95]}>
            <Khoi p={[0.6, 0, 0]} s={[1.2, 0.05, 1.6]} mau={mau} />
          </group>
        </>
      )}
    </>
  );
}

/** Quầng đèn khẩn cấp bốn góc xe lớn gặp sự cố (BM072 xe tải nhỏ). */
function DenSuCo({ actor, L, W, layT }: { actor: SceneActor; L: number; W: number; layT: () => number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.visible = denKhanCap(actor, layT());
  });
  return (
    <group ref={g}>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <sprite key={`${x}${z}`} position={[x * (L / 2 + 0.1), 0.85, z * (W / 2 - 0.1)]} scale={[1.3, 1.3, 1]} renderOrder={6}>
            <spriteMaterial map={anhQuang()} transparent depthWrite={false} />
          </sprite>
        )),
      )}
    </group>
  );
}

/** Xe hai bánh → mô hình chi tiết đã vẽ (vehicles3d: xe gắn máy, xe đạp, xe đạp điện) kèm người lái + mũ bảo hiểm. */
export const XE_HAI_BANH: Record<string, Ride> = { xe_may: "xe-may", xe_ga: "xe-may", xe_dap: "xe-dap", xe_dap_dien: "xe-dap-dien" };
/** Mắt người lái xe hai bánh trong khung xe (x trước, y cao): sau tay nắm ~0,45 m (RIDE_FIT), cao ~1,45 m khi ngồi. */
export function matNguoiLai(ride: Ride): [number, number] {
  return [RIDE_FIT[ride].grip[0] - 0.45, 1.45];
}

const angDiff = (a: number, b: number) => {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

/** Xi nhan xe hai bánh: dữ liệu ghi sẵn (vd. đứng chờ rẽ trái) thì theo dữ liệu, không thì đoán theo quỹ đạo 1,5 s tới. */
function xiNhanHaiBanh(scene: Scene, variant: VariantId, actor: SceneActor, t: number): -1 | 0 | 1 {
  const ghi = xiNhanGhi(scene, variant, actor, t);
  if (ghi !== null) return ghi;
  const p = poseOf(scene, variant, actor, t);
  if (p.v <= 0.3) return 0;
  const toi = angDiff(p.h, poseOf(scene, variant, actor, t + 1.5).h);
  return toi > 0.12 ? 1 : toi < -0.12 ? -1 : 0;
}

function XeView({
  scene,
  vocab,
  variant,
  actor,
  layT,
  anNguoi = false,
  matBan = false,
  hien: lopHien,
}: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  actor: SceneActor;
  layT: () => number;
  /** Máy quay đang ở mắt người lái xe này → chỉ vẽ xe, không vẽ người */
  anNguoi?: boolean;
  /** Đang xem góc Mắt bạn: cảnh thời tiết không ghi nhãn cho người / xe Bạn chưa nhìn thấy */
  matBan?: boolean;
  hien: LopHien;
}) {
  const d = vocab.vehicles[actor.type];
  const L = d?.L ?? 2;
  const W = d?.W ?? 1;
  const H = d?.H ?? 1.5;
  const mau = actor.color ?? d?.color ?? "#868e96";
  const g = useRef<THREE.Group>(null);
  const phanh = useRef<THREE.Group>(null);
  const lui = useRef<THREE.Group>(null);
  const nhan = useRef<THREE.Group>(null);
  const vong = useRef<THREE.Mesh>(null);
  const vongQuet = useRef<THREE.Mesh>(null);
  const ride = XE_HAI_BANH[actor.type];
  const lon = XE_LON[actor.type];
  const laOTo = actor.type === "o_to_con" || actor.type === "o_to_suv" || actor.type === "taxi";
  const laNguoi = LA_NGUOI(actor.type, vocab);
  const thuyen = d?.kind === "boat";
  const nghieng = useRef<THREE.Group>(null);
  // xe Bạn lao xuống chỗ sụt (BM074): từ lúc này xe chúi đầu
  const sutHo = useMemo(() => {
    const e = scene.variants[variant].events.find((x) => x.type === "collision");
    const b = scene.actors.find((a) => a.id === e?.b);
    return e && actor.role === "player" && b && vocab.vehicles[b.type]?.kind === "hole" ? e.t : null;
  }, [scene, variant, actor, vocab]);
  // người lái xe hai bánh xuống xe (BM050 xếp lại hàng): lúc đó chỉ vẽ xe không người
  const nguoiNgoai = ride ? scene.actors.find((a) => a.taiXeCua === actor.id && a.hien?.[variant]) : undefined;
  const coNguoi = useRef<THREE.Group>(null);
  const khongNguoi = useRef<THREE.Group>(null);
  useVangNguoi(!!nguoiNgoai, () => !!nguoiNgoai && hienXe(scene, variant, nguoiNgoai, layT()), coNguoi, khongNguoi);
  const blink = useRef<Blink>({ left: false, right: false });
  const tuThe = useRef<TuThe>({ quayDau: 0, chongChan: false });
  // xe container: rơ-moóc gập theo góc khớp nối (hướng rơ-moóc ghi ở quỹ đạo), vùng mù rơ-moóc đi theo rơ-moóc
  const tl = d?.trailer ?? null;
  const roMooc = useRef<THREE.Group>(null);
  // xi nhan riêng từng xe (nháy độc lập); xe tải dùng đèn có sẵn của mô hình qua prop signal
  const xi = useMemo(() => {
    const hao = () => new THREE.MeshBasicMaterial({ color: XI_SANG, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    return [new THREE.MeshBasicMaterial({ color: XI_TAT }), new THREE.MeshBasicMaterial({ color: XI_TAT }), hao(), hao()] as const;
  }, []);
  useEffect(() => () => xi.forEach((m) => m.dispose()), [xi]);
  const [xiTai, setXiTai] = useState<Signal>("none");
  const xiTaiRef = useRef<Signal>("none");

  useFrame(() => {
    const t = layT();
    const p = poseOf(scene, variant, actor, t);
    const hien = hienXe(scene, variant, actor, t);
    if (g.current) {
      g.current.visible = hien;
      g.current.position.set(p.x, caoDo(scene, p.x, p.y), -p.y);
      g.current.rotation.set(0, p.h, gocDoc(scene, p.x, p.y, p.h));
      if (sutHo !== null && t >= sutHo) {
        // bánh trước sụp xuống chỗ sụt: xe chúi đầu
        const k = Math.min(1, (t - sutHo) / 0.35);
        g.current.rotation.z -= 0.42 * k;
        g.current.position.y -= 0.12 * k;
      }
    }
    if (roMooc.current) roMooc.current.rotation.y = angDiff(p.h, p.h2 ?? p.h);
    if (!hien) return;
    if (nhan.current) nhan.current.visible = !diCungTaiXe(scene, variant, actor, t);
    const ph = dangPhanh(scene, variant, actor, t);
    if (phanh.current) phanh.current.visible = ph && !laTau(actor.type);
    if (lui.current) lui.current.visible = dangLui(scene, variant, actor, t);
    if (vong.current) {
      // vòng quanh người / xe đang khuất: đỏ = trong vùng mù, tím = bị nhà / xe khác / đỉnh dốc che
      const tn = tamNhinVe(scene, vocab, variant, t, MAY_NHE);
      const k = tn.tt.ds.find((x) => x.actor.id === actor.id && (x.lyDo === "vung_mu" ? lopHien.mu : lopHien.che));
      vong.current.visible = !!k;
      if (
        matBan &&
        scene.moiTruong &&
        nhan.current &&
        // hầm: xe ở xa hơn 40 m chìm trong miệng hầm tối, quầng chói hoặc ở sau khúc cong cũng không ghi nhãn
        (tn.tt.ds.some((x) => x.actor.id === actor.id) ||
          (scene.moiTruong.loai === "ham" &&
            (ngoaiQuangNhin(scene, vocab, variant, t, actor) || (tn.kq.ban && Math.hypot(p.x - tn.kq.ban.mat.x, p.y - tn.kq.ban.mat.y) > 40))))
      )
        nhan.current.visible = false;
      if (k) vong.current.material = k.lyDo === "vung_mu" ? VONG_DO : VONG_CHE;
      // vòng cam ngoài: đang đứng trong vùng thân sau xe dài sắp quét qua
      if (vongQuet.current) vongQuet.current.visible = lopHien.quet && tn.trongQuet.some((x) => x.actor.id === actor.id);
    }
    if (ride) {
      // nghiêng theo tốc độ quay hướng; xi nhan khi sắp đổi hướng (theo quỹ đạo 1,5 s tới)
      const quay = angDiff(p.h, poseOf(scene, variant, actor, t + 0.25).h) / 0.25;
      if (nghieng.current) nghieng.current.rotation.x = -THREE.MathUtils.clamp(quay * p.v * 0.06, -0.3, 0.3);
      const huong = xiNhanHaiBanh(scene, variant, actor, t);
      const nhay = t % 0.66 < 0.33;
      blink.current.left = ride !== "xe-dap" && huong === 1 && nhay;
      blink.current.right = ride !== "xe-dap" && huong === -1 && nhay;
      // dừng thì chống chân, sự kiện "nhìn" thì quay đầu quan sát
      tuThe.current = tuTheNguoiLai(scene, variant, actor, t);
    } else if (!laNguoi) {
      const huong = xiNhan(scene, variant, actor, t);
      const nhay = nhayDen(t);
      const khanCap = denKhanCap(actor, t);
      const trai = khanCap || (huong === 1 && nhay);
      const phai = khanCap || (huong === -1 && nhay);
      xi[0].color.copy(trai ? XI_SANG : XI_TAT);
      xi[1].color.copy(phai ? XI_SANG : XI_TAT);
      xi[2].opacity = trai ? 0.75 : 0;
      xi[3].opacity = phai ? 0.75 : 0;
      const sig: Signal = huong === 1 ? "left" : huong === -1 ? "right" : "none";
      if (lon && sig !== xiTaiRef.current) {
        xiTaiRef.current = sig;
        setXiTai(sig);
      }
    }
  });

  return (
    <group ref={g}>
      {ride ? (
        // mô hình chi tiết hướng về −Z → quay −90° cho mũi xe về +X của khung xe
        <group ref={nghieng}>
          {anNguoi ? (
            // máy chính ngồi ở mắt người lái (buồng lái có gương thay chỗ) – chỉ khung Toàn cảnh thu nhỏ thấy xe + người
            <ChiLop lop={LOP_KHUNG_NHO}>
              <Scooter ride={ride} bodyColor={mau} helmetColor="#FFC20E" rotationY={-Math.PI / 2} blink={blink} tuThe={tuThe} />
            </ChiLop>
          ) : (
            <group ref={coNguoi}>
              <Scooter
                ride={ride}
                bodyColor={mau}
                helmetColor={actor.role === "player" ? "#FFC20E" : "#F8F9FA"}
                rotationY={-Math.PI / 2}
                blink={blink}
                tuThe={tuThe}
                chiXe={actor.khongNguoi}
              />
            </group>
          )}
          {nguoiNgoai && !anNguoi && (
            <group ref={khongNguoi} visible={false}>
              <Scooter ride={ride} bodyColor={mau} rotationY={-Math.PI / 2} blink={blink} chiXe />
            </group>
          )}
          {actor.trangBi && <DoDac3D actor={actor} variant={variant} layT={layT} trongXe={anNguoi} />}
        </group>
      ) : laOTo ? (
        // ngồi ở ghế lái (Mắt bạn): thân xe của chính bạn chỉ khung Toàn cảnh thu nhỏ thấy, máy chính nhìn ra ngoài
        <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>
          <group scale={[L / 4.6, actor.type === "o_to_suv" ? 1.15 : 1, W / 1.8]}>
            <Sedan color={mau} />
            <GuongXiNhan k={DEN_SEDAN} mau={mau} trai={xi[0]} phai={xi[1]} />
            {actor.suCo && <XeSuCo actor={actor} mau={mau} layT={layT} />}
          </group>
        </ChiLop>
      ) : tl && actor.type === "may_keo" ? (
        <>
          <MayKeo L={L} W={W} H={H} mau={mau} den={xi} anNguoi={anNguoi} />
          <group ref={roMooc} position={[tl.hitch, 0, 0]}>
            <RoMoocLua L={tl.L} W={tl.W} H={tl.H} />
          </group>
        </>
      ) : actor.type === "tau_hoa" ? (
        <DauMay L={L} W={W} H={H} mau={mau} />
      ) : actor.type === "toa_tau" ? (
        <ToaTau L={L} W={W} H={H} mau={mau} />
      ) : actor.type === "may_gat" ? (
        <MayGat L={L} W={W} H={H} mau={mau} den={xi} layT={layT} />
      ) : d?.kind === "animal" ? (
        <Bo
          L={L}
          W={W}
          H={H}
          mau={mau}
          buoc={() => {
            const v = poseOf(scene, variant, actor, layT()).v;
            return [layT() * (v > 1.6 ? 11 : 5), Math.min(1, v)];
          }}
        />
      ) : tl ? (
        <>
          {/* Bạn lái đầu kéo (BM121): ở góc Mắt bạn chỉ khung thu nhỏ thấy ca-bin; rơ-moóc vẫn vẽ để thấy trong gương */}
          <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>
            <DauKeo L={L} W={W} H={H} mau={mau} den={xi} />
            <GuongXiNhan
              k={{ truoc: L / 2 + 0.03, sau: -L / 2 - 0.03, ngang: W / 2 - 0.12, y: 1.1, guong: [L / 2 - 0.3, H * 0.7, W / 2], coGuong: [0.12, 0.4, 0.2] }}
              mau={mau}
              trai={xi[0]}
              phai={xi[1]}
            />
          </ChiLop>
          <group ref={roMooc} position={[tl.hitch, 0, 0]}>
            <RoMooc tl={tl} den={xi} lui={lui} />
          </group>
        </>
      ) : lon ? (
        // mô hình xe lớn dùng chung (xe tải thùng, xe buýt): gốc ở cản trước, đầu xe hướng −Z → quay −90°, dời nửa thân về sau
        // ngồi ở ghế lái (Mắt bạn): thân xe của chính bạn chỉ khung Toàn cảnh thu nhỏ thấy, máy chính nhìn ra ngoài
        <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>
          <group position={[L / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <group scale={[W / lon.W, H / lon.H, L / lon.L]}>
              <RigidVehicleBody id={lon.id} spin={false} signal={xiTai} />
            </group>
          </group>
          {actor.suCo && <DenSuCo actor={actor} L={L} W={W} layT={layT} />}
        </ChiLop>
      ) : actor.type === "xe_van" ? (
        <group scale={[L / 5.2, H / 2.3, W / 1.95]}>
          <Van color={mau} />
          <GuongXiNhan k={DEN_VAN} mau={mau} trai={xi[0]} phai={xi[1]} />
        </group>
      ) : d?.kind === "hole" || d?.kind === "vat" ? null : actor.type === "may_xuc" ? (
        <MayXuc L={L} W={W} H={H} layT={layT} />
      ) : actor.type === "xe_cuu_ho" ? (
        <>
          <XeCuuHo L={L} W={W} H={H} mau={mau} layT={layT} />
          {actor.suCo && <DenSuCo actor={actor} L={L} W={W} layT={layT} />}
        </>
      ) : actor.type === "xe_nang" ? (
        <XeNang L={L} W={W} H={H} mau={mau} lui={dangLui(scene, variant, actor, 1)} />
      ) : actor.type === "xe_nang_cont" ? (
        <XeNangCont L={L} W={W} H={H} mau={mau} />
      ) : actor.type === "cong_nhan" ? (
        <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>
          <group scale={H / 1.66}>
            <CongNhan raHieu={actor.raHieu?.[variant]} layT={layT} omLop={actor.omLop} csgt={actor.csgt} gacChan={actor.gacChan} />
          </group>
        </ChiLop>
      ) : thuyen ? ( // chỗ sụt, đá rơi, đất sạt: đã vẽ bằng vật của nền
        // ngồi trên ghe (Mắt bạn): không vẽ ghe của chính bạn trước mắt máy chính
        <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>{actor.type === "tau_hang" ? <TauHang L={L} W={W} H={H} mau={mau} /> : <Ghe L={L} W={W} mau={mau} />}</ChiLop>
      ) : laNguoi ? (
        // người đi bộ đã vẽ: học sinh / trẻ em (áo trắng, ba lô) hoặc người lớn (không ba lô) – mặt hướng −Z → quay −90°,
        // co theo chiều cao trong dữ liệu
        <group scale={H / 1.6}>
          <Pedestrian
            rotationY={-Math.PI / 2}
            nguoiLon={actor.type !== "hoc_sinh" && actor.type !== "tre_em"}
            ao={scene.moiTruong || actor.mauAo || actor.chanBo ? actor.color : undefined}
          />
          {actor.chanBo && <DoNguoiChan />}
          {actor.gioTay?.[variant] && <TayGio luc={actor.gioTay[variant]!} layT={layT} mau={actor.color ?? "#5B7DB1"} />}
        </group>
      ) : (
        <>
          <XeHop L={L} W={W} H={H} mau={mau} />
          <GuongXiNhan
            k={{
              truoc: L / 2 + 0.03,
              sau: -L / 2 - 0.03,
              ngang: W / 2 - 0.12,
              y: Math.min(H * 0.45, 0.8),
              guong: [L / 2 - 0.2, Math.min(H * 0.6, 1.3), W / 2],
              coGuong: [0.1, 0.16, 0.17],
            }}
            mau={mau}
            trai={xi[0]}
            phai={xi[1]}
          />
        </>
      )}
      {laOTo && actor.trangBi && <DoDac3D actor={actor} variant={variant} layT={layT} trongXe={anNguoi} />}
      {laOTo && anNguoi && actor.trangBi?.loai === "cot_a" && <CotA3D />}
      {laOTo && actor.trangBi?.loai === "cot_a" && (
        <ChiLop lop={anNguoi ? LOP_KHUNG_NHO : 0}>
          <TiaCotA3D scene={scene} variant={variant} actor={actor} layT={layT}>
            <NhanCotA />
          </TiaCotA3D>
        </ChiLop>
      )}
      {!laNguoi && !ride && !tl && !thuyen && d?.kind !== "animal" && (
        <group ref={phanh} visible={false}>
          {[W * 0.33, -W * 0.33].map((z) => (
            <mesh key={z} position={[-L / 2 - 0.03, Math.min(H * 0.5, 0.8), z]} material={DEN_PHANH}>
              <boxGeometry args={[0.05, 0.2, 0.4]} />
            </mesh>
          ))}
        </group>
      )}
      {!laNguoi && !ride && !tl && !thuyen && d?.kind !== "animal" && (
        // đèn lùi trắng – sáng khi xe đang chạy lùi
        <group ref={lui} visible={false}>
          {[W * 0.16, -W * 0.16].map((z) => (
            <mesh key={z} position={[-L / 2 - 0.04, Math.min(H * 0.5, 0.8), z]} material={DEN_LUI}>
              <boxGeometry args={[0.05, 0.16, 0.22]} />
            </mesh>
          ))}
        </group>
      )}
      <mesh ref={vong} userData={HINH_PHU} visible={false} material={VONG_DO} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]} renderOrder={4}>
        <ringGeometry args={[Math.max(L, W) / 2 + 0.5, Math.max(L, W) / 2 + 0.8, 32]} />
      </mesh>
      <mesh ref={vongQuet} userData={HINH_PHU} visible={false} material={VONG_QUET} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.26, 0]} renderOrder={4}>
        <ringGeometry args={[Math.max(L, W) / 2 + 0.95, Math.max(L, W) / 2 + 1.25, 32]} />
      </mesh>
      {ghiNhan(scene, actor) && (
        <group ref={nhan} position={[0, actor.role === "obstacle" ? H + 0.5 : H + 1.2, 0]}>
          {actor.role === "obstacle" ? (
            <NhanChu chu={actor.label} nen="#FFFFFF" chuMau="#1F2A44" co={0.028} thuTu={10} />
          ) : (
            <NhanChu chu={actor.label} nen={MAU_QUY_DAO[actor.role]} chuMau="#FFFFFF" thuTu={actor.role === "hazard" ? 12 : 11} />
          )}
        </group>
      )}
    </group>
  );
}

// ───────────────────────── Vệt quỹ đạo (mất cùng xe) ─────────────────────────
const MAX_GACH = 90;
const BUOC_GACH = 1.4;

/** Gạch đứt phẳng trên mặt đường dọc quỹ đạo CÒN LẠI + đầu mũi tên. Hết đường / ra khỏi cảnh / va chạm → ẩn hết. */
function QuyDao({ scene, variant, actor, layT, L }: { scene: Scene; variant: VariantId; actor: SceneActor; layT: () => number; L: number }) {
  const inst = useRef<THREE.InstancedMesh>(null);
  const dau = useRef<THREE.Mesh>(null);
  const mat = useDispose(
    useMemo(() => new THREE.MeshBasicMaterial({ color: MAU_QUY_DAO[actor.role], transparent: true, opacity: 0.85, depthWrite: false }), [actor.role]),
  );
  const gachGeo = useDispose(useMemo(() => new THREE.PlaneGeometry(0.8, 0.22).rotateX(-Math.PI / 2), []));
  const dauGeo = useDispose(
    useMemo(() => {
      const s = new THREE.Shape();
      s.moveTo(0.7, 0);
      s.lineTo(-0.35, 0.55);
      s.lineTo(-0.35, -0.55);
      s.closePath();
      return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
    }, []),
  );
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const im = inst.current;
    const hd = dau.current;
    if (!im || !hd) return;
    const pts = quyDaoConLai(scene, variant, actor, layT());
    let n = 0;
    if (pts.length >= 2) {
      // bỏ đoạn nằm dưới thân xe, rồi đặt gạch đều mỗi 1,4 m
      let next = L / 2 + 0.8;
      let acc = 0;
      for (let i = 0; i + 1 < pts.length && n < MAX_GACH; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];
        const len = Math.hypot(bx - ax, by - ay);
        while (next <= acc + len && n < MAX_GACH) {
          const k = (next - acc) / len;
          const qx = ax + (bx - ax) * k;
          const qy = ay + (by - ay) * k;
          tmp.position.set(qx, caoDo(scene, qx, qy) + 0.06, -qy);
          tmp.rotation.set(0, Math.atan2(by - ay, bx - ax), 0);
          tmp.updateMatrix();
          im.setMatrixAt(n++, tmp.matrix);
          next += BUOC_GACH;
        }
        acc += len;
      }
      const [ax, ay] = pts[pts.length - 2];
      const [bx, by] = pts[pts.length - 1];
      hd.position.set(bx, caoDo(scene, bx, by) + 0.07, -by);
      hd.rotation.set(0, Math.atan2(by - ay, bx - ax), 0);
    }
    im.count = n;
    im.instanceMatrix.needsUpdate = true;
    im.visible = n > 0;
    hd.visible = n > 0;
  });
  return (
    <>
      <instancedMesh ref={inst} userData={HINH_PHU} args={[gachGeo, mat, MAX_GACH]} frustumCulled={false} renderOrder={2} />
      <mesh ref={dau} userData={HINH_PHU} geometry={dauGeo} material={mat} visible={false} renderOrder={2} />
    </>
  );
}

const MAU_DEM = { do: "#FF3B30", vang: "#FFC107", xanh: "#22C55E" } as const;

/** Cột đèn tín hiệu: cột + hộp đèn 3 ô dọc (đỏ trên, vàng giữa, xanh dưới) quay mặt về dòng xe; đổi màu theo đồng hồ chung. */
function DenTinHieu3D({ d, variant, layT }: { d: DenTinHieuData; variant: VariantId; layT: () => number }) {
  const ha = d.ha ?? 0;
  const den = useMemo(
    () => ({
      do: new THREE.MeshBasicMaterial({ color: "#4A1D1D" }),
      vang: new THREE.MeshBasicMaterial({ color: "#4A3A12" }),
      xanh: new THREE.MeshBasicMaterial({ color: "#14361F" }),
    }),
    [],
  );
  useEffect(() => () => Object.values(den).forEach((m) => m.dispose()), [den]);
  // bảng đếm giây dưới hộp đèn: số đếm lùi cùng màu pha đang sáng, vẽ lại canvas chỉ khi số/màu đổi
  const dem = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 80;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { c, tex, mat: new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), truoc: "" };
  }, []);
  useEffect(
    () => () => {
      dem.tex.dispose();
      dem.mat.dispose();
    },
    [dem],
  );
  useFrame(() => {
    const { mau, con } = phaDen(d, variant, layT());
    den.do.color.set(mau === "do" ? "#FF3B30" : "#4A1D1D");
    den.vang.color.set(mau === "vang" ? "#FFC107" : "#4A3A12");
    den.xanh.color.set(mau === "xanh" ? "#22C55E" : "#14361F");
    const khoa = mau + con;
    if (khoa === dem.truoc) return;
    dem.truoc = khoa;
    const ctx = dem.c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0B0F14";
    ctx.fillRect(0, 0, 128, 80);
    if (con > 0) {
      ctx.fillStyle = MAU_DEM[mau];
      ctx.font = "bold 64px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(Math.min(con, 99)).padStart(2, "0"), 64, 44);
    }
    dem.tex.needsUpdate = true;
  });
  return (
    <group position={[d.x, 0, -d.y]} rotation={[0, d.huong, 0]}>
      <mesh position={[0, 1.6 - ha / 2, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 3.2 - ha, 10]} />
        <meshLambertMaterial color="#3D4451" />
      </mesh>
      <group position={[0, -ha, 0]}>
        <mesh position={[0, 3.55, 0]}>
          <boxGeometry args={[0.32, 1.05, 0.42]} />
          <meshLambertMaterial color="#1F2933" />
        </mesh>
        {(
          [
            ["do", 3.88],
            ["vang", 3.55],
            ["xanh", 3.22],
          ] as const
        ).map(([k, y]) => (
          <mesh key={k} position={[0.165, y, 0]} rotation={[0, 0, -Math.PI / 2]} material={den[k]}>
            <cylinderGeometry args={[0.13, 0.13, 0.02, 16]} />
          </mesh>
        ))}
        <mesh position={[0, 2.72, 0]}>
          <boxGeometry args={[0.3, 0.5, 0.74]} />
          <meshLambertMaterial color="#1F2933" />
        </mesh>
        <mesh position={[0.152, 2.72, 0]} rotation={[0, Math.PI / 2, 0]} material={dem.mat}>
          <planeGeometry args={[0.64, 0.4]} />
        </mesh>
      </group>
    </group>
  );
}

// ───────────────────────── Máy quay + cảnh ─────────────────────────
/** Toàn cảnh: lùi + nâng theo khoảng cách hai xe (nhìn chéo xuống ~50°). */
/** Mắt bạn: khung hình không có bảng che; gương nhỏ hơn trên máy cảm ứng cho nhẹ. */
// visibleY 0,86: chừa dải trên cùng cho hàng nút góc máy – khung "Gương giữa" của ô tô không bị nút che
const BO_CUC_DAY = { wide: true, visibleX: 1, visibleY: 0.86, offset: { x: 0, y: 0 } };
const CAM_UNG = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
const GUONG_PX = CAM_UNG ? 256 : 512;
const GUONG_MOI_KHUNG = CAM_UNG ? 1 : undefined;
// `doc` (scene.camera.toanCanhDoc – hẻm hẹp kẹp giữa dãy nhà): máy gần như trên đỉnh đầu (lùi 5 m, cao như góc Trên cao)
// → thấy lòng hẻm và cả khung (nhìn xiên thì mái nhà che kín hẻm; lùi ít mà thấp thì xe phía sau lọt khỏi khung)
// khung dài (> 20 m, vd. xe phía trước cách 20–40 m trên quốc lộ): máy lùi xa hơn, thấp hơn chút – trước đây máy đứng gần như trên đầu xe
// bạn, xe lọt khỏi mép dưới khung (BM041, BM043). Khung ≤ 20 m giữ như cũ.
const datToanCanh = (sp: number, doc = false): DatMay => {
  if (doc) return { lui: 5, cao: 24 + sp };
  const them = Math.max(0, sp - 20);
  return { lui: 11 + sp * 0.35 + them * 0.9, cao: 12 + sp * 0.5 - them * 0.1 };
};

function Canh({ scene, vocab, variant, goc, layT, onPerf, hien = LOP_HIEN_DU, phu = false }: Canh3DProps) {
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const player = scene.actors.find((a) => a.role === "player") ?? scene.actors[0];
  const cam = useRef({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    chuyen: false,
    dau: true,
    p: new THREE.Vector3(),
    l: new THREE.Vector3(),
    d: new THREE.Vector3(),
    xe: new THREE.Vector2(),
  });
  const vaCham = useRef<THREE.Group>(null);
  const tc = thoiDiemVaCham(scene.variants[variant]);
  const ev = scene.variants[variant].events.find((e) => e.type === "collision");
  const perf = useRef({ n: 0, t: 0, dau: true });
  // Mắt bạn: buồng lái có gương thật (xe hai bánh / ô tô) + khung Toàn cảnh thu nhỏ
  const ghe = loaiGhe(player.type);
  const tuTheGhe = useRef<SeatPose>({ x: 0, y: 0, theta: 0 });
  const mayNho = useMemo(() => new THREE.PerspectiveCamera(45, 1.6, 0.5, 400), []);
  const khungNho = useRef({ p: new THREE.Vector3(), l: new THREE.Vector3(), pos: new THREE.Vector3(), look: new THREE.Vector3(), dau: true });
  useEffect(() => {
    khungNho.current.dau = true;
  }, [goc, variant]);
  const nuaDai = (vocab.vehicles[player.type]?.L ?? 2) / 2;
  // đồng hồ buồng lái xe hai bánh: kim theo tốc độ, mũi tên xi nhan nháy cùng đèn xi nhan của xe
  const dongHo = useRef<DongHo>({ kmh: 0, signal: "off", on: false });
  // tư thế cản trước của xe bạn – cập nhật TRƯỚC SeatRig đặt máy (ưu tiên −2)
  useFrame(() => {
    if (goc !== "nguoi-lai" || !ghe) return;
    const p = poseOf(scene, variant, player, layT());
    const gx = p.x + Math.cos(p.h) * nuaDai;
    const gy = p.y + Math.sin(p.h) * nuaDai;
    tuTheGhe.current = { x: gx, y: gy, theta: p.h, z: caoDo(scene, p.x, p.y), ...tuTheMat(scene, variant, player, layT()) };
    const t = layT();
    const h = xiNhanHaiBanh(scene, variant, player, t);
    dongHo.current = { kmh: p.v * 3.6, signal: h === 1 ? "left" : h === -1 ? "right" : "off", on: t % 0.66 < 0.33 };
  }, -2);
  // chỉ chuyển mượt khi đổi góc máy; các lúc khác máy quay bám chính xác (không trễ, không rung)
  useEffect(() => {
    cam.current.chuyen = true;
  }, [goc]);

  // Khung hình Toàn cảnh / Trên cao: bám theo bạn + xe nguy hiểm ở gần + điểm xung đột (khung co giãn trượt êm,
  // không quay chỗ trống lúc xe bắt đầu ngoài mép cảnh).
  const khungHinh = useCallback(
    (t: number) => {
      const ppNguoi = poseOf(scene, variant, player, t);
      // mở đầu cảnh (`camera.theo`): khung bám theo một xe khác (vd. xe buýt chạy tới trạm) tới lúc `den`, rồi mới về bạn
      const theo = scene.camera?.theo;
      const aTheo = theo && t < theo.den ? scene.actors.find((a) => a.id === theo.id) : undefined;
      const pp = aTheo ? poseOf(scene, variant, aTheo, t) : ppNguoi;
      // khung = bạn (luôn có, kể cả khi xe bắt đầu ngoài mép cảnh – máy quay bám theo xe từ đầu, không quay chỗ trống)
      // + xe nguy hiểm trong vòng 40 m quanh bạn + xe đỗ / vật cản trong cảnh + điểm xung đột khi bạn đã tới gần (≤ 30 m).
      // Xe ở xa chưa kéo khung ra (khung quá rộng thì cảnh chính nhỏ tít); tới gần thì khung mở rộng trượt êm.
      const diem: [number, number][] = [[pp.x, pp.y]];
      // cảnh thời tiết / ban đêm: người, xe nguy hiểm vào khung từ sớm (Bạn chưa thấy nhưng người xem phải thấy)
      // đường cao tốc có xe tải che: xe chạy nhanh, cách nhau xa – khung ôm cả xe tải và xe bị che từ sớm
      const om = scene.camera?.om;
      const xaNhat = scene.moiTruong ? 68 : om ? 52 : 40;
      if (t < (scene.camera?.canCanh?.[variant] ?? 0)) return { pp: ppNguoi, mx: pp.x, my: pp.y, sp: 6, diem };
      for (const a of scene.actors) {
        // + xe đang được vẽ vùng mù (observer) – vd. xe tải phía trước bạn (BM043)
        const quanSatXe = a.id === scene.observer.actor;
        if (a.id === player.id || (a.role !== "hazard" && a.role !== "obstacle" && !quanSatXe && !om?.includes(a.id))) continue;
        if (!hienXe(scene, variant, a, t)) continue;
        if (a.role === "obstacle" && scene.camera?.boXeDo) continue;
        const q = poseOf(scene, variant, a, t);
        // vật cản: trong cảnh và cách bạn ≤ 60 m (xe hỏng ở xa 100 m kéo khung rộng quá, mọi thứ nhỏ tí – BM043)
        if (a.role === "obstacle" ? !trongKhung(scene, q, 0) || Math.hypot(q.x - pp.x, q.y - pp.y) > 60 : Math.hypot(q.x - pp.x, q.y - pp.y) > xaNhat) continue;
        diem.push([q.x, q.y]);
      }
      if (scene.conflict && Math.hypot(scene.conflict.x - pp.x, scene.conflict.y - pp.y) <= 30) diem.push([scene.conflict.x, scene.conflict.y]);
      // điểm lời kể nhắc tới (vd. cổng trường) – trong vòng 40 m quanh bạn
      for (const d of scene.camera?.diem ?? []) if (Math.hypot(d[0] - pp.x, d[1] - pp.y) <= 40) diem.push(d);
      // cột đèn CỦA HƯỚNG xe bạn (mặt đèn quay về phía xe, ở phía trước, trong 70 m): đưa vào khung để thấy điểm đến
      // (ngã tư có đèn) ngay từ đầu; không lấy cột của hướng khác (khung quá rộng, xe lọt ra ngoài)
      let coDen = false;
      for (const d of scene.den ?? []) {
        const dx = d.x - pp.x;
        const dy = d.y - pp.y;
        const doiDien = Math.cos(d.huong - pp.h) < -0.7;
        if (doiDien && dx * Math.cos(pp.h) + dy * Math.sin(pp.h) > 0 && Math.hypot(dx, dy) <= 70) {
          diem.push([d.x, d.y]);
          coDen = true;
        }
      }
      if (!diem.length) diem.push([(scene.bounds[0] + scene.bounds[2]) / 2, (scene.bounds[1] + scene.bounds[3]) / 2]);
      const xs = diem.map((d) => d[0]);
      const ys = diem.map((d) => d[1]);
      // có cột đèn ở xa trong khung: tâm khung lệch về phía xe bạn (xe ở gần máy, đèn ở xa – không đẩy xe ra mép khung)
      const kLech = coDen ? 0.35 : 0;
      const mx = ((Math.min(...xs) + Math.max(...xs)) / 2) * (1 - kLech) + pp.x * kLech;
      const my = ((Math.min(...ys) + Math.max(...ys)) / 2) * (1 - kLech) + pp.y * kLech;
      const tran = coDen || scene.moiTruong ? 70 : om ? 52 : 45;
      const rong = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      const sp = Math.min(tran, rong);
      // khung rộng hơn trần (xe đỗ / vật cản ở xa): tâm khung cách xe bạn tối đa 0,25 × trần về phía các điểm kia – máy đặt lùi sau
      // tâm ≥ 11 m nên xe bạn luôn nằm trong khung (trước đây tâm cách tới 0,4 × khoảng rộng → máy đứng ngay trên xe bạn, xe lọt khỏi
      // khung – BM043)
      if (rong > tran) {
        const d = Math.hypot(mx - pp.x, my - pp.y);
        const k = d > 1e-6 ? Math.min(1, (tran * 0.25) / d) : 0;
        return { pp: ppNguoi, mx: pp.x + (mx - pp.x) * k, my: pp.y + (my - pp.y) * k, sp, diem };
      }
      return { pp: ppNguoi, mx, my, sp, diem };
    },
    [scene, variant, player],
  );
  // hướng máy Toàn cảnh chọn MỘT lần cho mỗi cách xem: ưu tiên sau lưng người chơi, nhưng tránh hướng bị dãy nhà tiền cảnh che
  const huongToanCanh = useMemo(() => {
    if (scene.camera?.huong !== undefined) return scene.camera.huong;
    const D = scene.variants[variant].duration;
    const tam = [0, 0.5, 1].map((k) => {
      const t = (tc ?? D) * k;
      const f = khungHinh(t);
      // xe lớn (cao ≥ 3 m: xe tải, xe buýt) cũng che – không đặt máy sau đuôi xe khi người/xe cần thấy ở trước đầu xe
      const vatChe: VatChe[] = [];
      for (const a of scene.actors) {
        const d = vocab.vehicles[a.type];
        if (!d || d.H < 3 || !hienXe(scene, variant, a, t)) continue;
        const q = poseOf(scene, variant, a, t);
        vatChe.push({ x: q.x, y: q.y, l: d.L, w: d.W, h: d.H, rot: q.h });
      }
      return { x: f.mx, y: f.my, dat: datToanCanh(f.sp, !!scene.camera?.toanCanhDoc), diem: f.diem, vatChe };
    });
    return chonHuongMay(scene, tam, poseOf(scene, variant, player, 0).h);
  }, [scene, vocab, variant, player, tc, khungHinh]);

  useFrame((_, dt) => {
    const t = layT();
    const { pp, mx, my, sp } = khungHinh(t);
    const c = Math.cos(pp.h);
    const s = Math.sin(pp.h);
    const rel = (fx: number, fy: number): [number, number] => [pp.x + fx * c - fy * s, pp.y + fx * s + fy * c];
    if (vaCham.current) vaCham.current.visible = tc !== null && t >= tc;
    if (goc === "nguoi-lai") {
      // khung Toàn cảnh thu nhỏ: cùng hướng máy góc Toàn cảnh nhưng gần xe bạn hơn (tâm khung kéo về phía xe bạn,
      // khoảng cách ~60 %) – vẫn thấy xe nguy hiểm / điểm xung đột xung quanh; trượt êm
      const doc = !!scene.camera?.toanCanhDoc;
      const lui = doc ? 3 : 6.5 + sp * 0.22;
      const cao = doc ? 14 + sp * 0.6 : 7 + sp * 0.3;
      const tx = mx + (pp.x - mx) * 0.55;
      const ty = my + (pp.y - my) * 0.55;
      const kn = khungNho.current;
      const zk = caoDo(scene, tx, ty);
      kn.p.set(tx - Math.cos(huongToanCanh) * lui, cao + zk, -(ty - Math.sin(huongToanCanh) * lui));
      kn.l.set(tx, 0.5 + zk, -ty);
      if (kn.dau) {
        kn.pos.copy(kn.p);
        kn.look.copy(kn.l);
        kn.dau = false;
      } else {
        const a = 1 - Math.exp(-dt * 2.5);
        kn.pos.lerp(kn.p, a);
        kn.look.lerp(kn.l, a);
      }
      mayNho.position.copy(kn.pos);
      mayNho.lookAt(kn.look);
    }
    if (goc === "nguoi-lai" && ghe) {
      if (camera.near !== 0.05) {
        camera.near = 0.05;
        camera.updateProjectionMatrix();
      }
    } else if (goc !== "tu-do") {
      const k = cam.current;
      const pos = k.p;
      const look = k.l;
      let fov = 45;
      if (goc === "toan-canh") {
        // hướng đã chọn sẵn (sau lưng người chơi nếu không bị nhà che), lùi + nâng theo khoảng cách hai xe, nhìn chéo xuống ~50°
        const { lui, cao } = datToanCanh(sp, !!scene.camera?.toanCanhDoc);
        const zm = caoDo(scene, mx, my);
        pos.set(mx - Math.cos(huongToanCanh) * lui, cao + zm, -(my - Math.sin(huongToanCanh) * lui));
        look.set(mx, 0.5 + zm, -my);
      } else if (goc === "tren-cao") {
        const zm = caoDo(scene, mx, my);
        pos.set(mx, 26 + sp * 1.1 + zm, -my + 4);
        look.set(mx, zm, -my);
        fov = 40;
      } else if (goc === "theo-sau") {
        const [bx, by] = rel(-8, 0);
        const [fx, fy] = rel(10, 0);
        pos.set(bx, 3.4 + caoDo(scene, pp.x, pp.y), -by);
        look.set(fx, 1 + caoDo(scene, fx, fy), -fy);
      } else {
        const e = vocab.vehicles[player.type]?.eye ?? 1.3;
        // xe hai bánh: mắt ở chỗ người lái ngồi (người lái không vẽ ở góc này)
        const rb = XE_HAI_BANH[player.type];
        const [mx0, my0] = rb ? matNguoiLai(rb) : [LA_NGUOI(player.type, vocab) ? 0.15 : 0.05, e];
        const [bx, by] = rel(mx0, 0);
        // xe hai bánh: cúi nhìn mặt đường ~5 m trước để thấy tay lái + gương; ô tô / đi bộ nhìn thẳng
        const [fx, fy] = rel(rb ? 5 : 24, 0);
        pos.set(bx, my0 + caoDo(scene, pp.x, pp.y), -by);
        look.set(fx, (rb ? 0 : e - 0.2) + caoDo(scene, fx, fy), -fy);
        fov = 70;
      }
      if (phu && (goc === "toan-canh" || goc === "tren-cao")) {
        // xe bạn + xe nguy hiểm trong 25 m không được khuất sau thanh thời gian (≈ 58 px), chữ sự kiện, hàng nút trên (≈ 50 px)
        const thay: [number, number, number][] = [];
        for (const a of scene.actors) {
          if (a.id !== player.id && a.role !== "hazard") continue;
          if (!hienXe(scene, variant, a, t)) continue;
          const q = poseOf(scene, variant, a, t);
          if (Math.hypot(q.x - pp.x, q.y - pp.y) <= 25) thay.push([q.x, 0.6 + caoDo(scene, q.x, q.y), -q.y]);
        }
        // đang mở đầu bám xe khác (camera.theo) mà bạn còn ở xa: không kéo khung về bạn
        const theo = scene.camera?.theo;
        if (thay.length && !(theo && t < theo.den)) {
          const le = { tren: Math.min(0.3, 56 / size.height), duoi: Math.min(0.32, 92 / size.height), ngang: 0.08 };
          const he = heSoLui([pos.x, pos.y, pos.z], [look.x, look.y, look.z], fov, size.width / size.height, thay, le);
          pos.sub(look).multiplyScalar(he).add(look);
        }
      }
      if (k.dau) {
        k.pos.copy(pos);
        k.look.copy(look);
        k.dau = false;
        k.chuyen = false;
      } else if (k.chuyen) {
        const a = Math.min(1, dt * 5);
        k.pos.lerp(pos, a);
        k.look.lerp(look, a);
        if (k.pos.distanceTo(pos) < 0.05 && k.look.distanceTo(look) < 0.05) k.chuyen = false;
      } else if (goc === "toan-canh" || goc === "tren-cao") {
        // khung tổng thể co giãn theo xe vào / ra cảnh: trượt êm về khung mới (không giật khi xe vừa hiện)
        const a = 1 - Math.exp(-dt * 2.5);
        // cao tốc: máy đi cùng xe bạn, chỉ phần co giãn khung mới trượt êm (nếu không, ở 90 km/h máy trễ ≈ 10 m)
        if (scene.caoToc) {
          k.pos.add(k.d.set(pp.x - k.xe.x, 0, k.xe.y - pp.y));
          k.look.add(k.d);
        }
        k.pos.lerp(pos, a);
        k.look.lerp(look, a);
      } else {
        k.pos.copy(pos);
        k.look.copy(look);
      }
      k.xe.set(pp.x, pp.y);
      camera.position.copy(k.pos);
      camera.lookAt(k.look);
      const near = goc === "nguoi-lai" ? 0.08 : 0.5;
      if (camera.fov !== fov || camera.near !== near) {
        camera.fov = fov;
        camera.near = near;
        camera.updateProjectionMatrix();
      }
    }
    const pf = perf.current;
    pf.n++;
    pf.t += dt;
    if (pf.t >= 1) {
      // giây đầu là lúc dựng hình + dịch shader (vài khung hình) – bỏ, không báo số FPS thấp giả
      if (!pf.dau) onPerf?.(Math.round(pf.n / pf.t), gl.info.render.calls);
      pf.dau = false;
      pf.n = 0;
      pf.t = 0;
    }
  });

  const mt = scene.moiTruong;
  const troi = troiCua(mt);
  const lopPhu = useLopPhu(scene, variant, layT);
  useLopNui(goc === "nguoi-lai" || goc === "theo-sau");
  // trời mưa: mặt đường, vỉa hè ướt sẫm lại
  const vocabNen = useMemo(() => {
    if (mt?.loai !== "mua") return vocab;
    const sam = (c: string) => "#" + new THREE.Color(c).multiplyScalar(0.68).getHexString();
    return { ...vocab, ground: Object.fromEntries(Object.entries(vocab.ground).map(([k, c]) => [k, sam(c)])) };
  }, [vocab, mt]);
  const dem = scene.env.time === "night" ? 0.3 : scene.env.time === "dusk" ? 0.65 : 1;
  const suongMu = scene.env.weather === "fog" ? ([12, 70] as [number, number]) : ([120, 260] as [number, number]);
  const tint = scene.env.time === "night" ? "#0B1226" : scene.env.time === "dusk" ? "#F2B68C" : undefined;
  return (
    <>
      <ToonSky fog={suongMu} tint={troi ? troi.mau : tint} />
      <ToonLights intensity={troi ? troi.sang : dem} sun={troi?.nang} />
      {mt && <MoiTruong3D key={variant} scene={scene} vocab={vocab} variant={variant} player={player} layT={layT} goc={goc} />}
      <NenTinh scene={scene} vocab={vocabNen} />
      {scene.objects.map((o, i) =>
        o.kieu === "rao_day" ? (
          <TheoDoc key={"rao" + i + variant} o={o}>
            {o.hien ? (
              <VatTheoLuc o={o} variant={variant} layT={layT}>
                <RaoDay o={o} variant={variant} layT={layT} />
              </VatTheoLuc>
            ) : (
              <RaoDay o={o} variant={variant} layT={layT} />
            )}
          </TheoDoc>
        ) : o.kind === "triangle" && o.hien ? (
          <VatTheoLuc key={"tg" + i + variant} o={o} variant={variant} layT={layT}>
            <TamGiac o={o} />
          </VatTheoLuc>
        ) : o.kieu === "den_ngang" ? (
          <DenNgang key={"dn" + i + variant} o={o} variant={variant} layT={layT} />
        ) : o.kieu === "can_chan" ? (
          <CanChan key={"cc" + i + variant} o={o} variant={variant} layT={layT} />
        ) : null,
      )}
      {scene.den?.map((d, i) => (
        <DenTinHieu3D key={i + variant} d={d} variant={variant} layT={layT} />
      ))}
      {scene.actors.map((a) => (
        <XeView
          key={a.id + variant}
          scene={scene}
          vocab={vocab}
          variant={variant}
          actor={a}
          layT={layT}
          anNguoi={goc === "nguoi-lai" && a.id === player.id}
          matBan={goc === "nguoi-lai"}
          hien={hien}
        />
      ))}
      <LopKhuat3D scene={scene} vocab={vocab} variant={variant} layT={layT} hien={hien} />
      {scene.actors
        .filter((a) => a.role !== "obstacle" && scene.variants[variant].tracks[a.id]?.length > 1)
        .map((a) => (
          <QuyDao key={a.id + variant} scene={scene} variant={variant} actor={a} layT={layT} L={vocab.vehicles[a.type]?.L ?? 2} />
        ))}
      <group ref={vaCham} visible={false} position={[ev?.x ?? 0, caoDo(scene, ev?.x ?? 0, ev?.y ?? 0) + 0.3, -(ev?.y ?? 0)]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.8, 28]} />
          <meshBasicMaterial color="#E5383B" transparent opacity={0.8} depthWrite={false} />
        </mesh>
      </group>
      {goc === "nguoi-lai" && ghe && (
        <SeatRig
          key={ghe + variant}
          kind={ghe}
          heavy={xeLonCua(player.type)}
          poseRef={tuTheGhe}
          layout={BO_CUC_DAY}
          mirrorRes={GUONG_PX}
          perFrame={GUONG_MOI_KHUNG}
          paint={player.color ?? vocab.vehicles[player.type]?.color}
          dashRef={dongHo}
          anGuongGiua={player.trangBi?.loai === "cot_a" || mt?.loai === "nang" || mt?.cua?.kieu === "ra"}
        />
      )}
      {goc === "nguoi-lai" && <KhungNho may={mayNho} phu={lopPhu} />}
      {goc === "tu-do" && <NhinTuDo x={scene.conflict?.x ?? player.static?.[0] ?? 0} y={scene.conflict?.y ?? 0} />}
    </>
  );
}

/**
 * Góc "Nhìn tự do": kéo chuột trái xoay, lăn chuột phóng to/thu nhỏ, kéo chuột phải (hoặc Shift + kéo) dời khung nhìn theo
 * mặt màn hình (sang ngang, lên xuống); điện thoại: 1 ngón xoay, 2 ngón phóng to + dời. Bàn phím: W A S D / mũi tên đi
 * tới – lui – sang ngang theo hướng đang nhìn, Q / E hạ – nâng, Shift chạy nhanh. Tâm nhìn chỉ đặt một lần lúc vào góc này
 * (không bị kéo về khi trang vẽ lại).
 */
type DieuKhienQuay = { target: THREE.Vector3; object: THREE.Camera; update: () => void };
function NhinTuDo({ x, y }: { x: number; y: number }) {
  const ref = useRef<DieuKhienQuay | null>(null);
  const [tam] = useState<[number, number, number]>(() => [x, 0.5, -y]);
  const phim = useRef(new Set<string>());
  const nhanh = useRef(false);
  useEffect(() => {
    const laO = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
    };
    const CO = ["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    const xuong = (e: KeyboardEvent) => {
      nhanh.current = e.shiftKey;
      if (laO(e) || e.ctrlKey || e.metaKey || e.altKey || !CO.includes(e.code)) return;
      phim.current.add(e.code);
      e.preventDefault();
    };
    const len = (e: KeyboardEvent) => {
      nhanh.current = e.shiftKey;
      phim.current.delete(e.code);
    };
    const mat = () => phim.current.clear();
    window.addEventListener("keydown", xuong);
    window.addEventListener("keyup", len);
    window.addEventListener("blur", mat);
    return () => {
      window.removeEventListener("keydown", xuong);
      window.removeEventListener("keyup", len);
      window.removeEventListener("blur", mat);
    };
  }, []);
  const truoc = useMemo(() => new THREE.Vector3(), []);
  const ben = useMemo(() => new THREE.Vector3(), []);
  const di = useMemo(() => new THREE.Vector3(), []);
  useFrame((st, dt) => {
    const c = ref.current;
    const p = phim.current;
    if (!c || p.size === 0) return;
    const co = (...k: string[]) => k.some((x) => p.has(x));
    c.object.getWorldDirection(truoc);
    truoc.y = 0;
    if (truoc.lengthSq() < 1e-6) truoc.set(0, 0, -1);
    truoc.normalize();
    ben.crossVectors(truoc, THREE.Object3D.DEFAULT_UP).normalize();
    di.set(0, 0, 0);
    if (co("KeyW", "ArrowUp")) di.add(truoc);
    if (co("KeyS", "ArrowDown")) di.sub(truoc);
    if (co("KeyD", "ArrowRight")) di.add(ben);
    if (co("KeyA", "ArrowLeft")) di.sub(ben);
    if (co("KeyE")) di.y += 1;
    if (co("KeyQ")) di.y -= 1;
    if (di.lengthSq() === 0) return;
    // nhanh hơn khi đứng xa (nhìn cả cảnh), chậm khi sát gần
    const xa = c.object.position.distanceTo(c.target);
    di.normalize().multiplyScalar(Math.min(0.1, dt) * THREE.MathUtils.clamp(xa * 0.5, 3, 20) * (nhanh.current ? 3 : 1));
    // không cho tâm nhìn chui xuống mặt đường
    if (c.target.y + di.y < 0.2) di.y = 0.2 - c.target.y;
    c.target.add(di);
    c.object.position.add(di);
    if (c.object.position.y < 0.4) c.object.position.y = 0.4;
    c.update();
    st.invalidate();
  });
  return (
    <OrbitControls
      ref={ref as never}
      makeDefault
      target={tam}
      enablePan
      screenSpacePanning
      zoomToCursor
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={1}
      maxDistance={250}
    />
  );
}

export function Canh3D(props: Canh3DProps) {
  return (
    <SafeCanvas
      className="h-full w-full"
      label={props.tx("Cảnh 3D: {ten}", { ten: props.scene.title })}
      allowShadows={false}
      adaptive={false}
      fallback={<p className="p-4 text-muted">{props.tx("Máy này không vẽ được hình 3D, hãy chọn hình 2D.")}</p>}
    >
      <DichCtx.Provider value={props.tx}>
        <Canh {...props} />
      </DichCtx.Provider>
    </SafeCanvas>
  );
}
