// Các xe bóc tách 3D: xe đạp (thường, thể thao), xe đạp điện, xe máy điện, xe máy (xe số). Toạ độ: X về phía trước xe, Y lên trên, Z hướng về người xem.
// Hình dạng là MINH HOẠ (không theo bản vẽ kỹ thuật). Bộ phận có căn cứ thì `basis` trỏ tới đoạn trích nguyên văn
// (Luật 36, Nghị định 151, QCVN 68); bộ phận không có căn cứ trong văn bản đang có thì để trống.
import { useMemo } from "react";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import type { PartBasis } from "@/content/vehicleParts";
import { CITY_BIKE_EXPLODE, SPORT_BIKE_EXPLODE } from "./bicycleParts";
import { EBIKE_SCOOTER_EXPLODE } from "./ebikeScooterParts";
import { E_SCOOTER_EXPLODE } from "./eScooterParts";
import { INK, Toon, Tube, Wheel, type ExplodePart, type V3 } from "./kit";

export type VehicleId = "xe-dap" | "xe-dap-the-thao" | "xe-dap-dien" | "xe-may-dien" | "xe-may";

export interface VehiclePart extends ExplodePart {
  basis?: readonly PartBasis[];
  /** Một câu giản dị: bộ phận này để làm gì. */
  note: string;
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Khối hộp bo tròn (dùng cho ắc quy, yên, đèn…). */
function Blob({ at, size, color, rot = [0, 0, 0] }: { at: V3; size: V3; color: string; rot?: V3 }) {
  return (
    <mesh position={at} scale={size} rotation={rot}>
      <sphereGeometry args={[1, 28, 18]} />
      <Toon color={color} />
      <Outlines thickness={0.012} color={INK} />
    </mesh>
  );
}

function Box({ at, size, color, rot = [0, 0, 0] }: { at: V3; size: V3; color: string; rot?: V3 }) {
  return (
    <mesh position={at} rotation={rot}>
      <boxGeometry args={size} />
      <Toon color={color} />
      <Outlines thickness={0.012} color={INK} />
    </mesh>
  );
}

/** Đĩa mỏng quay mặt theo trục X (đèn, tấm phản quang). */
function Disc({ at, r, color, face = 1 }: { at: V3; r: number; color: string; face?: 1 | -1 }) {
  return (
    <mesh position={at} rotation={[0, 0, (face * Math.PI) / 2]}>
      <cylinderGeometry args={[r, r, 0.06, 24]} />
      <Toon color={color} />
      <Outlines thickness={0.012} color={INK} />
    </mesh>
  );
}

function CurveTube({ pts, r, color }: { pts: V3[]; r: number; color: string }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 12, false), [pts, r]);
  return (
    <mesh geometry={geo}>
      <Toon color={color} />
      <Outlines thickness={0.012} color={INK} />
    </mesh>
  );
}

// ── Xe đạp / xe đạp điện: điểm chung ─────────────────────────────────────────────────────────────────────────
const RW = 0.66;
const REAR: V3 = [-1.05, RW, 0];
const FRONT: V3 = [1.05, RW, 0];
const BB: V3 = [-0.1, 0.62, 0];
const HT_TOP: V3 = [0.78, 1.66, 0];
const HT_BOT: V3 = [0.86, 1.36, 0];
const BAR: V3 = [0.72, 1.94, 0];

function Drivetrain() {
  return (
    <>
      <mesh position={add(BB, [0, 0, 0.1])}>
        <torusGeometry args={[0.2, 0.025, 8, 32]} />
        <Toon color="#9AA1AB" />
      </mesh>
      <Tube a={add(BB, [0, 0, 0.13])} b={add(BB, [0.16, -0.17, 0.13])} r={0.025} color="#555" />
      <Tube a={add(BB, [0, 0, -0.13])} b={add(BB, [-0.16, 0.17, -0.13])} r={0.025} color="#555" />
      <Box at={add(BB, [0.16, -0.19, 0.22])} size={[0.16, 0.04, 0.12]} color="#2B2B2B" />
      <Box at={add(BB, [-0.16, 0.15, -0.22])} size={[0.16, 0.04, 0.12]} color="#2B2B2B" />
      <Tube a={add(BB, [0, 0.2, 0.1])} b={add(REAR, [0, 0.09, 0.1])} r={0.012} color="#444" outline={false} />
      <Tube a={add(BB, [0, -0.2, 0.1])} b={add(REAR, [0, -0.09, 0.1])} r={0.012} color="#444" outline={false} />
      <mesh position={add(REAR, [0, 0, 0.1])}>
        <torusGeometry args={[0.09, 0.02, 8, 24]} />
        <Toon color="#9AA1AB" />
      </mesh>
    </>
  );
}

function Handlebar({ grips = "#2B2B2B" }: { grips?: string }) {
  return (
    <>
      <Tube a={HT_TOP} b={BAR} r={0.035} color="#9AA1AB" />
      <Tube a={add(BAR, [0, 0, -0.45])} b={add(BAR, [0, 0, 0.45])} r={0.03} color="#9AA1AB" />
      <Tube a={add(BAR, [0, 0, 0.32])} b={add(BAR, [0, 0, 0.5])} r={0.045} color={grips} />
      <Tube a={add(BAR, [0, 0, -0.32])} b={add(BAR, [0, 0, -0.5])} r={0.045} color={grips} />
    </>
  );
}

function Brakes() {
  return (
    <>
      <Box at={[0.93, 1.3, 0]} size={[0.1, 0.12, 0.2]} color="#E5383B" />
      <Box at={[-0.98, 1.34, 0]} size={[0.1, 0.12, 0.2]} color="#E5383B" />
      {[1, -1].map((s) => (
        <Tube key={s} a={add(BAR, [0.02, 0, s * 0.3])} b={add(BAR, [0.2, -0.06, s * 0.36])} r={0.018} color="#E5383B" />
      ))}
    </>
  );
}

export const BICYCLE: readonly VehiclePart[] = [
  {
    id: "khung",
    name: "Khung xe",
    note: "Bộ xương của xe – nối bánh, yên, tay lái, bàn đạp.",
    basis: [{ law36: "D34_K2_A" }],
    off: [0, 0.2, -0.9],
    anchor: [0.2, 1.63, 0],
    label: [0.4, 3.1, -0.9],
    node: (
      <>
        <Tube a={BB} b={[-0.42, 1.62, 0]} r={0.045} color="#1FA3A3" />
        <Tube a={[-0.42, 1.62, 0]} b={HT_TOP} r={0.04} color="#1FA3A3" />
        <Tube a={BB} b={HT_BOT} r={0.05} color="#1FA3A3" />
        <Tube a={HT_BOT} b={HT_TOP} r={0.055} color="#1FA3A3" />
        {[0.07, -0.07].map((z) => (
          <group key={z}>
            <Tube a={add(BB, [0, 0, z])} b={add(REAR, [0, 0, z])} r={0.025} color="#1FA3A3" />
            <Tube a={[-0.42, 1.62, z]} b={add(REAR, [0, 0, z])} r={0.022} color="#1FA3A3" />
            <Tube a={add(HT_BOT, [0, 0, z])} b={add(FRONT, [0, 0, z])} r={0.028} color="#9AA1AB" />
          </group>
        ))}
        <Tube a={[-0.42, 1.62, 0]} b={[-0.47, 1.82, 0]} r={0.03} color="#9AA1AB" />
      </>
    ),
  },
  {
    id: "banh-truoc",
    name: "Bánh trước",
    note: "Lốp, vành, nan hoa – bánh trước đổi hướng theo tay lái.",
    off: [1.3, -0.1, 0],
    anchor: add(FRONT, [0.45, 0.45, 0]),
    label: [3.2, 1.9, 0],
    node: <Wheel at={FRONT} r={RW} />,
  },
  {
    id: "banh-sau",
    name: "Bánh sau",
    note: "Bánh sau nhận lực từ bàn đạp qua xích.",
    off: [-1.3, -0.1, 0],
    anchor: add(REAR, [-0.45, 0.45, 0]),
    label: [-3.3, 1.9, 0],
    node: <Wheel at={REAR} r={RW} />,
  },
  {
    id: "tay-lai",
    name: "Tay lái (ghi đông)",
    note: "Giữ hướng xe; hai tay luôn cầm lái.",
    off: [0.5, 0.8, 0],
    anchor: add(BAR, [0, 0, 0.45]),
    label: [2.1, 3.2, 0.5],
    node: <Handlebar />,
  },
  {
    id: "yen",
    name: "Yên xe",
    note: "Chỗ ngồi của người điều khiển.",
    off: [-0.4, 0.8, 0],
    anchor: [-0.47, 1.92, 0],
    label: [-1.6, 3.2, 0],
    node: <Blob at={[-0.47, 1.88, 0]} size={[0.26, 0.07, 0.12]} color="#3B3340" />,
  },
  {
    id: "ban-dap",
    name: "Bàn đạp, đùi đĩa, xích",
    note: "Sức người đạp → xích → bánh sau.",
    basis: [{ law36: "D34_K2_A" }],
    off: [0, -0.6, 1.0],
    anchor: add(BB, [0.16, -0.19, 0.22]),
    label: [0.9, -0.6, 1.0],
    node: <Drivetrain />,
  },
  {
    id: "phanh",
    name: "Phanh (bộ phận hãm)",
    note: "Phải có hiệu lực – bóp phanh là xe chậm, dừng được.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [0, 0.1, 1.3],
    anchor: [0.93, 1.3, 0.1],
    label: [2.4, 1.0, 1.3],
    node: <Brakes />,
  },
  {
    id: "chuong",
    name: "Chuông",
    note: "Bộ phận phát âm thanh cảnh báo.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [0.3, 1.2, 0.8],
    anchor: add(BAR, [0, 0.05, 0.22]),
    label: [1.0, 3.6, 0.8],
    node: (
      <mesh position={add(BAR, [0, 0.05, 0.22])}>
        <sphereGeometry args={[0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toon color="#FFC20E" />
        <Outlines thickness={0.01} color={INK} />
      </mesh>
    ),
  },
  {
    id: "den-truoc",
    name: "Đèn / phản quang trước",
    note: "Phía trước có đèn chiếu sáng hoặc tấm phản quang.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [1.1, 0.5, 0.6],
    anchor: [1.0, 1.55, 0],
    label: [3.0, 2.8, 0.6],
    node: (
      <>
        <Box at={[0.95, 1.55, 0]} size={[0.14, 0.12, 0.12]} color="#F4F4F4" />
        <Disc at={[1.03, 1.55, 0]} r={0.05} color="#FFE07A" />
      </>
    ),
  },
  {
    id: "phan-quang-sau",
    name: "Đèn / phản quang sau",
    note: "Phía sau có đèn tín hiệu hoặc tấm phản quang.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [-1.1, 0.5, 0.6],
    anchor: [-0.55, 1.72, 0],
    label: [-2.9, 2.9, 0.6],
    node: <Disc at={[-0.53, 1.72, 0]} r={0.07} color="#E5383B" face={-1} />,
  },
];

// ── Xe đạp điện ──────────────────────────────────────────────────────────────────────────────────────────────
const ST: V3 = [-0.38, 1.5, 0];
const RACK_END: V3 = [-1.3, 1.32, 0];

export const EBIKE: readonly VehiclePart[] = [
  {
    id: "khung",
    name: "Khung xe",
    note: "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ.",
    basis: [{ law36: "D34_K2_B" }],
    off: [0, 0.1, -1.0],
    anchor: [0.3, 0.9, 0],
    label: [0.2, 3.3, -1.0],
    node: (
      <>
        <CurveTube pts={[HT_BOT, [0.5, 0.95, 0], [0.1, 0.68, 0], BB]} r={0.06} color="#E5383B" />
        <Tube a={BB} b={ST} r={0.05} color="#E5383B" />
        <Tube a={HT_BOT} b={HT_TOP} r={0.06} color="#E5383B" />
        {[0.07, -0.07].map((z) => (
          <group key={z}>
            <Tube a={add(BB, [0, 0, z])} b={add(REAR, [0, 0, z])} r={0.025} color="#E5383B" />
            <Tube a={add(ST, [0, 0, z])} b={add(REAR, [0, 0, z])} r={0.022} color="#E5383B" />
            <Tube a={add(HT_BOT, [0, 0, z])} b={add(FRONT, [0, 0, z])} r={0.03} color="#9AA1AB" />
            <Tube a={[-0.5, 1.32, z * 2]} b={add(RACK_END, [0, 0, z * 2])} r={0.02} color="#2B2B2B" />
            <Tube a={add(RACK_END, [0, 0, z * 2])} b={add(REAR, [0, 0, z * 2])} r={0.02} color="#2B2B2B" />
          </group>
        ))}
        <Tube a={ST} b={[-0.42, 1.74, 0]} r={0.032} color="#9AA1AB" />
      </>
    ),
  },
  {
    id: "banh-truoc",
    name: "Bánh trước",
    note: "Bánh trước đổi hướng theo tay lái.",
    off: [1.3, -0.1, 0],
    anchor: add(FRONT, [0.45, 0.45, 0]),
    label: [3.2, 2.0, 0],
    node: <Wheel at={FRONT} r={RW} />,
  },
  {
    id: "banh-sau",
    name: "Bánh sau",
    note: "Bánh sau.",
    off: [-1.4, -0.2, 0],
    anchor: add(REAR, [-0.45, -0.4, 0]),
    label: [-3.4, -0.3, 0],
    node: <Wheel at={REAR} r={RW} />,
  },
  {
    id: "dong-co",
    name: "Động cơ điện",
    note: "Động cơ đặt trong moay-ơ bánh sau. Công suất không quá 250 W.",
    basis: [{ std: "SD1_2_1_3_2" }, { std: "SD1_2_1_4" }],
    off: [-1.4, -0.2, 1.1],
    anchor: add(REAR, [0, 0, 0.12]),
    label: [-3.2, 0.9, 1.1],
    node: (
      <mesh position={REAR} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.18, 32]} />
        <Toon color="#555B66" />
        <Outlines thickness={0.012} color={INK} />
      </mesh>
    ),
  },
  {
    id: "ac-quy",
    name: "Ắc quy (pin)",
    note: "Nguồn điện cho động cơ – tổng điện áp không quá 48 V.",
    basis: [{ std: "SD1_2_1_8_2" }],
    off: [-0.6, 1.2, 0.2],
    anchor: [-0.9, 1.5, 0],
    label: [-2.4, 3.4, 0.2],
    node: <Box at={[-0.9, 1.43, 0]} size={[0.62, 0.18, 0.2]} color="#2E4A86" />,
  },
  {
    id: "bo-dieu-khien",
    name: "Bộ điều khiển điện",
    note: "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.",
    basis: [{ std: "Q68_2_1_9_4_B" }],
    off: [0, -0.4, 1.4],
    anchor: [-0.25, 1.05, 0.12],
    label: [-1.3, -0.4, 1.4],
    node: <Box at={[-0.25, 1.05, 0.06]} size={[0.16, 0.24, 0.1]} color="#3B3340" rot={[0, 0, -0.45]} />,
  },
  {
    id: "tay-lai",
    name: "Tay lái",
    note: "Giữ hướng xe.",
    off: [0.6, 0.9, -0.2],
    anchor: add(BAR, [0, 0, -0.45]),
    label: [2.4, 3.3, -0.2],
    node: <Handlebar />,
  },
  {
    id: "dong-ho",
    name: "Đồng hồ báo mức điện",
    note: "Thiết bị hiển thị mức năng lượng điện.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [0.3, 1.3, 0.6],
    anchor: add(BAR, [0, 0.1, 0]),
    label: [1.0, 3.8, 0.6],
    node: (
      <>
        <Box at={add(BAR, [0, 0.08, 0])} size={[0.08, 0.1, 0.2]} color="#2B2B2B" />
        <Box at={add(BAR, [0.045, 0.08, 0])} size={[0.01, 0.07, 0.16]} color="#34C759" />
      </>
    ),
  },
  {
    id: "coi",
    name: "Còi",
    note: "Thiết bị cảnh báo bằng âm thanh.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [0.4, 1.0, 1.0],
    anchor: add(BAR, [0.04, -0.06, 0.25]),
    label: [2.0, 2.6, 1.0],
    node: (
      <mesh position={add(BAR, [0.04, -0.06, 0.25])} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.05, 0.1, 16]} />
        <Toon color="#FFC20E" />
        <Outlines thickness={0.01} color={INK} />
      </mesh>
    ),
  },
  {
    id: "yen",
    name: "Yên xe",
    note: "Chỗ ngồi người điều khiển.",
    off: [-0.2, 0.9, -0.4],
    anchor: [-0.43, 1.82, 0],
    label: [-1.0, 3.0, -0.4],
    node: <Blob at={[-0.43, 1.8, 0]} size={[0.28, 0.08, 0.14]} color="#3B3340" />,
  },
  {
    id: "ban-dap",
    name: "Bàn đạp, xích",
    note: "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có → là mô tô điện / xe máy điện.",
    basis: [{ std: "SD1_1_4" }, { law36: "D34_K2_B" }],
    off: [0, -0.6, 1.0],
    anchor: add(BB, [0.16, -0.19, 0.22]),
    label: [0.9, -0.7, 1.0],
    node: <Drivetrain />,
  },
  {
    id: "phanh",
    name: "Hai hệ thống phanh",
    note: "Một phanh tác động bánh trước, một phanh tác động bánh sau, điều khiển độc lập.",
    basis: [{ std: "Q68_2_1_10_1" }],
    off: [0, 0.1, 1.5],
    anchor: [0.93, 1.3, 0.1],
    label: [2.6, 0.8, 1.5],
    node: <Brakes />,
  },
  {
    id: "den-truoc",
    name: "Đèn chiếu sáng trước",
    note: "Bắt buộc có đèn chiếu sáng phía trước.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [1.1, 0.4, 0.4],
    anchor: [1.0, 1.6, 0],
    label: [3.1, 2.9, 0.4],
    node: (
      <>
        <Box at={[0.94, 1.6, 0]} size={[0.16, 0.14, 0.16]} color="#F4F4F4" />
        <Disc at={[1.03, 1.6, 0]} r={0.06} color="#FFE07A" />
      </>
    ),
  },
  {
    id: "phan-quang-sau",
    name: "Tấm phản quang sau",
    note: "Bắt buộc có tấm phản quang phía sau.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [-1.0, 0.6, 0.6],
    anchor: add(RACK_END, [-0.02, 0.0, 0]),
    label: [-3.2, 2.6, 0.6],
    node: <Disc at={add(RACK_END, [-0.02, 0, 0])} r={0.07} color="#E5383B" face={-1} />,
  },
];

// ── Xe máy (xe số) ───────────────────────────────────────────────────────────────────────────────────────────
const MW = 0.56;
const MREAR: V3 = [-1.15, MW, 0];
const MFRONT: V3 = [1.2, MW, 0];
const HEAD: V3 = [0.86, 1.45, 0];
const MBAR: V3 = [0.8, 1.85, 0];
const BODY = "#1E6FD9";

export const MOTORBIKE: readonly VehiclePart[] = [
  {
    id: "than-xe",
    name: "Khung, thân xe",
    note: "Khung, ốp thân, chắn bùn, giảm xóc trước.",
    off: [0, 0.2, -1.2],
    anchor: [-0.6, 1.4, 0],
    label: [-0.9, 3.3, -1.2],
    node: (
      <>
        <CurveTube pts={[HEAD, [0.4, 0.95, 0], [-0.2, 0.85, 0], [-0.9, 1.15, 0]]} r={0.07} color="#3B3340" />
        <Blob at={[0.62, 1.05, 0]} size={[0.12, 0.42, 0.3]} color={BODY} rot={[0, 0, -0.35]} />
        <Blob at={[-0.68, 1.22, 0]} size={[0.62, 0.24, 0.26]} color={BODY} rot={[0, 0, 0.08]} />
        {[0.1, -0.1].map((z) => (
          <Tube key={z} a={add(HEAD, [0, 0, z])} b={add(MFRONT, [0, 0, z])} r={0.04} color="#C9CED6" />
        ))}
        <mesh position={MFRONT} rotation={[0, 0, 0.2]}>
          <torusGeometry args={[MW + 0.06, 0.04, 8, 32, Math.PI * 0.7]} />
          <Toon color={BODY} />
          <Outlines thickness={0.012} color={INK} />
        </mesh>
        {[0.16, -0.16].map((z) => (
          <Tube key={`s${z}`} a={[-0.95, 1.12, z]} b={add(MREAR, [0, 0, z])} r={0.035} color="#555" />
        ))}
      </>
    ),
  },
  {
    id: "banh-truoc",
    name: "Bánh trước",
    note: "Lốp, mâm (vành đúc).",
    off: [1.4, -0.1, 0],
    anchor: add(MFRONT, [0.4, 0.4, 0]),
    label: [3.3, 1.8, 0],
    node: <Wheel at={MFRONT} r={MW} tyre={0.1} cast />,
  },
  {
    id: "banh-sau",
    name: "Bánh sau",
    note: "Bánh sau nhận lực từ động cơ qua xích.",
    off: [-1.4, -0.1, 0],
    anchor: add(MREAR, [-0.4, 0.4, 0]),
    label: [-3.4, 1.8, 0],
    node: <Wheel at={MREAR} r={MW} tyre={0.1} cast />,
  },
  {
    id: "dong-co",
    name: "Động cơ",
    note: "Sinh lực kéo xe chạy.",
    off: [0, -0.7, 1.2],
    anchor: [0.1, 0.62, 0.2],
    label: [1.2, -0.5, 1.2],
    node: (
      <>
        <Blob at={[-0.05, 0.6, 0]} size={[0.38, 0.24, 0.22]} color="#9AA1AB" />
        <mesh position={[0.28, 0.72, 0]} rotation={[0, 0, -1.1]}>
          <cylinderGeometry args={[0.13, 0.13, 0.3, 20]} />
          <Toon color="#C9CED6" />
          <Outlines thickness={0.012} color={INK} />
        </mesh>
      </>
    ),
  },
  {
    id: "ong-xa",
    name: "Ống xả",
    note: "Dẫn khí thải ra phía sau – rất nóng, không chạm vào.",
    off: [-0.4, -0.6, 1.5],
    anchor: [-0.9, 0.62, 0.3],
    label: [-2.4, -0.4, 1.5],
    node: (
      <>
        <CurveTube
          pts={[
            [0.15, 0.5, 0.15],
            [-0.3, 0.42, 0.28],
            [-0.7, 0.55, 0.3],
          ]}
          r={0.04}
          color="#9AA1AB"
        />
        <mesh position={[-1.0, 0.62, 0.3]} rotation={[0, 0, Math.PI / 2 + 0.15]}>
          <cylinderGeometry args={[0.09, 0.07, 0.6, 20]} />
          <Toon color="#C9CED6" />
          <Outlines thickness={0.012} color={INK} />
        </mesh>
      </>
    ),
  },
  {
    id: "yen",
    name: "Yên xe",
    note: "Chỗ ngồi người lái và người ngồi sau.",
    off: [-0.3, 0.9, 0],
    anchor: [-0.5, 1.6, 0],
    label: [-1.6, 3.0, 0],
    node: <Blob at={[-0.5, 1.5, 0]} size={[0.62, 0.1, 0.2]} color="#2B2B2B" rot={[0, 0, 0.05]} />,
  },
  {
    id: "tay-lai",
    name: "Tay lái, tay phanh",
    note: "Điều khiển hướng; tay phanh bên phải phanh bánh trước.",
    off: [0.5, 0.9, -0.3],
    anchor: add(MBAR, [0, 0, -0.45]),
    label: [2.0, 3.2, -0.3],
    node: (
      <>
        <Tube a={HEAD} b={MBAR} r={0.045} color="#555" />
        <Tube a={add(MBAR, [0, 0, -0.42])} b={add(MBAR, [0, 0, 0.42])} r={0.035} color="#555" />
        <Tube a={add(MBAR, [0, 0, 0.3])} b={add(MBAR, [0, 0, 0.48])} r={0.05} color="#2B2B2B" />
        <Tube a={add(MBAR, [0, 0, -0.3])} b={add(MBAR, [0, 0, -0.48])} r={0.05} color="#2B2B2B" />
        <Tube a={add(MBAR, [0.02, 0, 0.3])} b={add(MBAR, [0.22, -0.05, 0.38])} r={0.018} color="#9AA1AB" />
      </>
    ),
  },
  {
    id: "guong",
    name: "Gương chiếu hậu",
    note: "Nhìn phía sau trước khi chuyển hướng, chuyển làn.",
    off: [0.2, 1.3, 0.3],
    anchor: add(MBAR, [-0.05, 0.42, 0.42]),
    label: [0.8, 3.9, 0.3],
    node: (
      <>
        {[0.32, -0.32].map((z) => (
          <group key={z}>
            <Tube a={add(MBAR, [0, 0, z])} b={add(MBAR, [-0.05, 0.38, z * 1.3])} r={0.015} color="#555" />
            <Blob at={add(MBAR, [-0.05, 0.44, z * 1.3])} size={[0.03, 0.08, 0.12]} color="#C9E6F7" />
          </group>
        ))}
      </>
    ),
  },
  {
    id: "den-pha",
    name: "Đèn chiếu sáng trước",
    note: "Chiếu sáng đường phía trước khi trời tối.",
    off: [1.2, 0.6, 0.4],
    anchor: [1.05, 1.62, 0],
    label: [3.1, 2.9, 0.4],
    node: (
      <>
        <Blob at={[0.95, 1.62, 0]} size={[0.14, 0.13, 0.17]} color={BODY} />
        <Disc at={[1.07, 1.62, 0]} r={0.08} color="#FFE07A" />
      </>
    ),
  },
  {
    id: "xi-nhan",
    name: "Đèn xi nhan",
    note: "Báo hiệu rẽ, chuyển làn.",
    off: [0.2, 0.5, 1.4],
    anchor: [1.0, 1.52, 0.3],
    label: [2.6, 1.0, 1.4],
    node: (
      <>
        {[0.28, -0.28].map((z) => (
          <group key={z}>
            <Blob at={[1.0, 1.52, z]} size={[0.06, 0.04, 0.05]} color="#FF8A1F" />
            <Blob at={[-1.3, 1.3, z * 0.9]} size={[0.06, 0.04, 0.05]} color="#FF8A1F" />
          </group>
        ))}
      </>
    ),
  },
  {
    id: "den-hau",
    name: "Đèn hậu, đèn phanh",
    note: "Màu đỏ phía sau – sáng hơn khi bóp phanh.",
    off: [-1.1, 0.6, 0.5],
    anchor: [-1.36, 1.3, 0],
    label: [-3.2, 3.0, 0.5],
    node: <Blob at={[-1.3, 1.3, 0]} size={[0.07, 0.07, 0.13]} color="#E5383B" />,
  },
  {
    id: "bien-so",
    name: "Biển số xe",
    note: "Xe cơ giới phải đăng ký và gắn biển số.",
    basis: [{ law36: "D35_K1_A" }],
    off: [-1.2, -0.2, 0.9],
    anchor: [-1.4, 1.05, 0],
    label: [-3.3, 0.6, 0.9],
    node: <Box at={[-1.38, 1.05, 0]} size={[0.03, 0.17, 0.26]} color="#FFFFFF" rot={[0, 0, -0.15]} />,
  },
];

export const VEHICLES: readonly {
  id: VehicleId;
  name: string;
  emoji: string;
  parts: readonly VehiclePart[];
  camera: V3;
  target: V3;
  explodedCamera?: V3;
  realistic?: boolean;
}[] = [
  {
    id: "xe-dap",
    name: "Xe đạp",
    emoji: "🚲",
    parts: CITY_BIKE_EXPLODE,
    camera: [3.2, 2.0, 4.4],
    target: [0, 1.0, 0],
    explodedCamera: [0, 1.3, 10.5],
    realistic: true,
  },
  {
    id: "xe-dap-the-thao",
    name: "Xe đạp thể thao",
    emoji: "🚵",
    parts: SPORT_BIKE_EXPLODE,
    camera: [3.2, 2.0, 4.4],
    target: [0, 1.0, 0],
    explodedCamera: [0, 1.3, 10.5],
    realistic: true,
  },
  {
    id: "xe-dap-dien",
    name: "Xe đạp điện",
    emoji: "🔋",
    parts: EBIKE_SCOOTER_EXPLODE,
    camera: [3.2, 2.0, 4.4],
    target: [0, 1.05, 0],
    explodedCamera: [0, 1.3, 10.5],
    realistic: true,
  },
  {
    id: "xe-may-dien",
    name: "Xe máy điện",
    emoji: "⚡",
    parts: E_SCOOTER_EXPLODE,
    camera: [3.5, 2.1, 4.9],
    target: [0, 1.1, 0],
    explodedCamera: [0, 1.4, 11.5],
    realistic: true,
  },
  { id: "xe-may", name: "Xe máy", emoji: "🏍️", parts: MOTORBIKE, camera: [0.9, 2.0, 6.2], target: [0, 1.15, 0] },
];
