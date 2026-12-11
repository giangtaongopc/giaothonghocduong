// THÔNG SỐ XE + NGƯỜI BỊ KHUẤT cho mô hình VÙNG MÙ TÍNH BẰNG HÌNH HỌC (đặc tả Doc/promptvungmumoi.md, GĐ1).
// MỘT NGUỒN SỰ THẬT: trang chuyên đề 2D, cảnh 3D, thuật toán A và script tính sẵn đều đọc từ đây (GĐ2+).
// TypeScript thuần – không phụ thuộc three.js / React, chạy được trong Node.
//
// QUY TẮC: mỗi con số là { v, s } – v giá trị (mét / độ), s mã nguồn trong SOURCES. Nguồn loại "gia-dinh" là GIẢ ĐỊNH
// (chưa có catalogue / quy chuẩn), luôn kèm lý do; docs/vung-mu-thong-so.md sinh tự động từ file này
// (npm run vision:specs-doc) để người dùng duyệt và tìm nguồn thay thế. KHÔNG ghi số "đo thực tế" khi chưa đo.
//
// Toạ độ cục bộ của xe (giống src/game/logic/geometry.ts): u sang PHẢI, v về PHÍA TRƯỚC, z lên trên; gốc tại tâm
// cản trước trên mặt đường. Đằng sau cản trước: v âm. Tài xế ngồi BÊN TRÁI (u âm).

export const SPEC_VERSION = "2026-12-12.sau-60m";

import { MIRROR_CALIBRATION } from "./data/mirrorCalibration";

export type SourceKind = "catalogue" | "quy-chuan" | "van-ban" | "nghien-cuu" | "gia-dinh";
export interface Source {
  kind: SourceKind;
  title: string;
  /** điều khoản / trang / đường dẫn / ngày đối chiếu */
  detail: string;
}

export const SOURCES = {
  "tt12-d10k1": {
    kind: "van-ban",
    title: "Thông tư 12/2025/TT-BXD (Bộ Xây dựng), Điều 10 khoản 1 – ngưỡng hàng siêu trường",
    detail:
      "Trang 7 (ảnh gốc đã đối chiếu – Doc/Văn Bản luật/GHI-CHU): xe / tổ hợp xe có kích thước bao ngoài dài > 20,0 m, rộng > 2,5 m, cao > 4,2 m (xe chở công te nơ > 4,35 m) là chở hàng siêu trường. Dùng làm TRẦN KIỂM TRA, không phải kích thước của từng xe.",
  },
  "qcvn09-2024-pl-c": {
    kind: "quy-chuan",
    title: "QCVN 09:2024/BGTVT (ban hành theo Thông tư 48/2024/TT-BGTVT), Phụ lục C mục C.1 – số lượng, loại thiết bị quan sát gián tiếp",
    detail:
      'Nguyên văn (Doc/QCVN09_2024_BGTVT_921409.docx): "Xe phải được lắp ít nhất 02 thiết bị quan sát gián tiếp chính loại II hoặc loại III, mỗi thiết bị quan sát gián tiếp được lắp ở một bên phía ngoài xe. Ngoài ra, xe có thể lắp thêm thiết bị quan sát gián tiếp loại I, IV, V, VI và thiết bị quan sát loại khác theo thiết kế của nhà sản xuất". → cấu hình gương chuẩn (a) = mức bắt buộc tối thiểu (người dùng chốt 11/11/2026).',
  },
  "qcvn09-2024-2111": {
    kind: "quy-chuan",
    title: "QCVN 09:2024/BGTVT mục 2.1.1.1 – kích thước giới hạn cho phép của xe",
    detail:
      "Bảng 1: các loại xe khác (ngoài xe tự đổ, xe khách nối toa) dài lớn nhất 12,2 m; 2.1.1.1.2 rộng không lớn hơn 2,5 m; 2.1.1.1.3 cao không lớn hơn 4,0 m (xe khách hai tầng 4,2 m); 2.1.1.1.4 chiều dài đuôi xe tính toán không lớn hơn 65% chiều dài cơ sở tính toán với xe khách, 60% với xe chở hàng. Dùng làm TRẦN KIỂM TRA (checkVehicle).",
  },
  "qcvn33-2024-2132": {
    kind: "quy-chuan",
    title: "QCVN 33:2024/BGTVT (gương dùng cho xe ô tô, tham khảo UNECE R46 Rev.7) mục 2.1.3.1–2.1.3.2 – gương phẳng hoặc lồi, bán kính cong tối thiểu",
    detail:
      "Doc/QCVN33_2024_BGTVT_921415.docx: bề mặt phản xạ dạng phẳng hoặc lồi; gương cầu lồi r không nhỏ hơn 1200 mm (loại I, II, III), 300 mm (loại IV, V), 200 mm (loại VI). Bán kính dùng ở đây là gương ÍT CONG NHẤT trong khoảng cho phép mà vẫn đạt phạm vi quan sát bắt buộc (calibrate.ts) – giá trị cụ thể của xe thật vẫn cần catalogue.",
  },
  "qcvn33-2024-pl-a": {
    kind: "quy-chuan",
    title: "QCVN 33:2024/BGTVT Phụ lục A – phạm vi quan sát (QCVN 09:2024 Phụ lục C mục C.3 áp cho gương lắp trên xe)",
    detail:
      "Hướng chỉnh gương được HIỆU CHỈNH để người lái thấy trọn phần mặt đường bắt buộc: loại II dải 1 m sát mép xe từ 4 m sau điểm mắt và dải 5 m từ 30 m sau điểm mắt tới đường chân trời; loại IV dải 15 m từ 10–25 m và dải 4,5 m từ 1,5 m sau điểm mắt; loại V từ mép phải cabin ra 2 m, từ 1,75 m sau tới 1 m trước điểm mắt; loại VI từ cản trước ra 2 m, từ mép xe bên người lái tới 2 m quá mép phải. Cách lấy mẫu (tới 60 m, dải 4,5 m tới 10 m) là giả định – xem docs/vung-mu/hieu-chinh-guong.md.",
  },
  "mo-hinh-2026-10": {
    kind: "gia-dinh",
    title: "Kế thừa mô hình minh hoạ hiện có của dự án (src/game/logic/heavy.ts, bigVehicles.ts – 10/2026)",
    detail: "Ước lượng theo dáng xe phổ biến ở Việt Nam, CHƯA có catalogue nhà sản xuất. Cần thay bằng thông số kỹ thuật của mẫu xe cụ thể.",
  },
  "gd-cabin": {
    kind: "gia-dinh",
    title: "Hình học cabin rút gọn (khối hộp + ô kính + cột A/B)",
    detail: "Dựng tay theo ảnh xe phổ biến để có mô hình low-poly; vị trí cột, mép kính, bệ cửa cần bản vẽ / catalogue hoặc đo trên xe thật.",
  },
  "gd-mat": {
    kind: "gia-dinh",
    title: "Vùng mắt tài xế (tâm + bán kính) và biên độ quay đầu",
    detail:
      "Tâm lấy theo ghế lái bên trái của mô hình cabin; bán kính ±0,10 m ngang, ±0,05 m dọc, ±0,10 m trước–sau để bao người cao / thấp và tư thế ngồi; quay đầu ±60° khi nhìn trực tiếp, mắt thấy thêm ±60° quanh hướng nhìn (tầm nhìn ngoại vi). Cần nguồn nhân trắc học người lái Việt Nam.",
  },
  "gd-guong": {
    kind: "gia-dinh",
    title: "Gương chiếu hậu: vị trí, cỡ mặt gương, hướng chỉnh, bán kính cong",
    detail:
      "Phân loại theo QCVN 33:2024/BGTVT (loại II chính, IV góc rộng, V quan sát gần, VI phía trước). VỊ TRÍ lắp và CỠ mặt gương vẫn là giả định (cỡ giả định lớn hơn cỡ tối thiểu Bảng 1 QCVN 33: loại II a = 170/(1+1000/r) mm, b = 200 mm); hướng chỉnh + bán kính cong lấy theo QCVN 33 (qcvn33-2024-pl-a, qcvn33-2024-2132).",
  },
  "gd-camera": {
    kind: "gia-dinh",
    title: "Camera điểm mù (cấu hình d)",
    detail: "Một camera phía phải thân xe, góc nhìn rộng – cấu hình minh hoạ cho công nghệ hỗ trợ, không theo sản phẩm cụ thể.",
  },
  "gd-dong-hoc": {
    kind: "gia-dinh",
    title: "Thông số động học (góc lái tối đa, góc gập tối đa, vị trí chốt kéo)",
    detail:
      "Giá trị điển hình cho mô phỏng rẽ; mô hình hiện có đặt chốt kéo trùng trục sau đầu kéo. Cần catalogue (bán kính quay vòng nhỏ nhất) để hiệu chỉnh.",
  },
  "gd-nguoi": {
    kind: "gia-dinh",
    title: "Chiều cao người bị khuất (trẻ đi bộ, đi xe đạp, đi xe máy)",
    detail:
      "Ước lượng cho học sinh tiểu học – THCS; cần số liệu nhân trắc học trẻ em Việt Nam và chiều cao yên xe phổ biến (catalogue) để thay. Người đi xe đạp / xe đạp điện: đỉnh mũ tạm 1,70 m (người dùng chọn 11/11/2026, trùng hình 3D trong màn chơi – drive/rider.ts RIDER_SCALE).",
  },
} as const satisfies Record<string, Source>;
export type SourceId = keyof typeof SOURCES;

/** Một thông số có nguồn. */
export interface P {
  v: number;
  s: SourceId;
}
const g = (v: number, s: SourceId = "mo-hinh-2026-10"): P => ({ v, s });

export type Vec3 = [number, number, number]; // [u, v, z]

export type MirrorClass = "main" | "wide" | "close" | "front";
export interface MirrorSpec {
  id: string;
  /** chính / góc rộng / sát thân / trước đầu xe (cách chia theo chức năng – tham khảo UN ECE R46) */
  cls: MirrorClass;
  side: "left" | "right" | "front";
  /** phẳng hoặc cầu lồi (radius = bán kính cong, m) */
  shape: "flat" | "convex";
  radius?: P;
  /** tâm mặt gương [u, v, z] */
  center: [P, P, P];
  /** rộng × cao mặt gương (m) */
  size: [P, P];
  /**
   * HƯỚNG CHỈNH: hướng tài xế nhìn thấy ở tâm gương (tia phản xạ tại tâm), [u, v, z] chưa chuẩn hoá.
   * Pháp tuyến tâm gương do code tính: n = chuẩn hoá(aim − d), d = hướng mắt → tâm gương (GĐ2).
   */
  aim: Vec3;
  /** hướng chỉnh giả định ban đầu (gd-guong) – điểm xuất phát của phép hiệu chỉnh theo QCVN 33 (calibrate.ts) */
  defaultAim: Vec3;
  /** nguồn của hướng chỉnh: giả định, hoặc đã hiệu chỉnh theo QCVN 33:2024 Phụ lục A */
  aimSource: SourceId;
}
export interface CameraSpec {
  id: string;
  pos: [P, P, P];
  /** hướng trục camera [u, v, z] */
  dir: Vec3;
  hFovDeg: P;
  vFovDeg: P;
}

/** Cấu hình gương / camera để so sánh công nghệ (đặc tả 3.5). */
export type MirrorSetup = "a" | "b" | "c" | "d";
export const MIRROR_SETUPS: Record<MirrorSetup, { label: string; classes: MirrorClass[]; camera: boolean }> = {
  a: { label: "Chỉ gương chính", classes: ["main"], camera: false },
  b: { label: "+ gương cầu lồi / góc rộng", classes: ["main", "wide"], camera: false },
  c: { label: "+ gương sát thân & gương trước đầu xe", classes: ["main", "wide", "close", "front"], camera: false },
  d: { label: "+ camera điểm mù", classes: ["main", "wide", "close", "front"], camera: true },
};

export type VisionVehicleId = "container" | "xe-tai" | "xe-tron-be-tong" | "xe-bon-xang-dau" | "xe-buyt" | "xe-giuong-nam";
export const VISION_VEHICLE_IDS: readonly VisionVehicleId[] = ["xe-tai", "xe-buyt", "xe-giuong-nam", "xe-bon-xang-dau", "container", "xe-tron-be-tong"];

export interface VehicleSpec {
  id: VisionVehicleId;
  name: string;
  articulated: boolean;
  /** kích thước bao ngoài (cả rơ moóc với container) */
  dims: { length: P; width: P; height: P };
  /** khối thân phía sau cabin (thùng, bồn, rơ moóc, khoang khách) – che tầm nhìn qua gương */
  body: { width: P; top: P; bottom: P };
  /** cabin rút gọn: hộp từ v = -front tới v = -back (lùi sau cản trước), rộng ±halfWidth, sàn – nóc */
  cab: {
    front: P;
    back: P;
    halfWidth: P;
    floor: P;
    roof: P;
    /** mép táp-lô / nắp capo: đường cao nhất che tầm nhìn phía trước (z) và độ lùi của nó (v âm) */
    dash: { z: P; back: P };
    /** mép trên kính chắn gió */
    windshieldTop: P;
    /** cột A (hai góc trước) và cột B (sau cửa) */
    pillarA: { width: P; depth: P };
    pillarB: { back: P; width: P };
    /** cửa kính hai bên: bệ cửa (z) trái / phải, mép trên, mép sau (v âm) */
    sideWindow: { sillLeft: P; sillRight: P; top: P; back: P };
  };
  /** headYawMaxDeg: quay đầu tối đa; fieldHalfDeg: nửa góc nhìn quanh hướng đầu (thấy được nếu lệch ≤ quay + nửa góc) */
  eye: { center: [P, P, P]; radius: { lateral: P; vertical: P; foreAft: P }; headYawMaxDeg: P; fieldHalfDeg: P };
  mirrors: MirrorSpec[];
  camera: CameraSpec;
  kinematics: {
    wheelbase: P;
    frontOverhang: P;
    rearOverhang: P;
    maxSteerDeg: P;
    /** chỉ xe đầu kéo + rơ moóc */
    kingpinBack?: P;
    trailerLength?: P;
    kingpinToTrailerAxle?: P;
    maxArticulationDeg?: P;
  };
  /** lưới tính (đặc tả 3.1): ±side ngang, trước mũi xe front, sau đuôi rear (m) */
  grid: { side: number; front: number; rear: number; cell: number };
}

// ------------------------------------------------------------------------------------------------------------
// Bộ gương chuẩn dựng theo cabin (giả định): gương chính 2 bên, góc rộng 2 bên, sát thân phải, trước đầu xe.
// ------------------------------------------------------------------------------------------------------------
function mirrors(c: { halfWidth: number; eyeZ: number; frontV: number; roof: number; pillarV?: number }): Omit<MirrorSpec, "defaultAim" | "aimSource">[] {
  const hw = c.halfWidth;
  // vị trí dọc của cụm gương chính + góc rộng: ngang cột A (pillarV) nếu có, không thì phía trước mặt cabin (giả định cũ)
  const vL = c.pillarV ?? c.frontV + 0.2;
  const vR = c.pillarV ?? c.frontV + 0.55;
  const m = (v: number) => g(v, "gd-guong");
  return [
    {
      id: "left-main",
      cls: "main",
      side: "left",
      shape: "flat",
      center: [m(-hw - 0.55), m(vL), m(c.eyeZ - 0.05)],
      size: [m(0.24), m(0.42)],
      aim: [-0.1, -1, -0.05],
    },
    {
      id: "right-main",
      cls: "main",
      side: "right",
      shape: "flat",
      center: [m(hw + 0.35), m(vR), m(c.eyeZ - 0.1)],
      size: [m(0.24), m(0.42)],
      aim: [0.09, -1, -0.05],
    },
    {
      id: "left-wide",
      cls: "wide",
      side: "left",
      shape: "convex",
      radius: m(0.4),
      center: [m(-hw - 0.55), m(vL), m(c.eyeZ - 0.42)],
      size: [m(0.22), m(0.2)],
      aim: [-0.35, -1, -0.25],
    },
    {
      id: "right-wide",
      cls: "wide",
      side: "right",
      shape: "convex",
      radius: m(0.4),
      center: [m(hw + 0.4), m(vR), m(c.eyeZ + 0.35)],
      size: [m(0.22), m(0.22)],
      aim: [0.4, -1, -0.38],
    },
    {
      id: "right-close",
      cls: "close",
      side: "right",
      shape: "convex",
      radius: m(0.3),
      center: [m(hw + 0.3), m(c.frontV + 0.45), m(c.roof - 0.25)],
      size: [m(0.25), m(0.2)],
      aim: [0.25, -0.2, -1],
    },
    {
      id: "front",
      cls: "front",
      side: "front",
      shape: "convex",
      radius: m(0.3),
      center: [m(hw - 0.2), m(c.frontV + 0.25), m(c.roof - 0.1)],
      size: [m(0.25), m(0.2)],
      aim: [-0.3, 1, -1],
    },
  ];
}

function camera(halfWidth: number, frontV: number, z: number): CameraSpec {
  const k = (v: number) => g(v, "gd-camera");
  return { id: "right-cam", pos: [k(halfWidth + 0.05), k(frontV - 0.3), k(z)], dir: [1, -0.6, -0.9], hFovDeg: k(120), vFovDeg: k(90) };
}

const eyeR = { lateral: g(0.1, "gd-mat"), vertical: g(0.05, "gd-mat"), foreAft: g(0.1, "gd-mat") };
const yaw = g(60, "gd-mat");
const field = g(60, "gd-mat");

/** Dựng thông số một xe từ các số chính (tất cả đã gắn nguồn ở chỗ gọi). */
/**
 * Áp kết quả hiệu chỉnh gương theo QCVN 33:2024 (data/mirrorCalibration.ts – sinh bằng npm run vision:calibrate): hướng
 * chỉnh + bán kính cong. Gương chưa có kết quả giữ giá trị giả định.
 */
function calibrated(id: VisionVehicleId, list: Omit<MirrorSpec, "defaultAim" | "aimSource">[]): MirrorSpec[] {
  return list.map((m) => {
    const c = MIRROR_CALIBRATION[id]?.[m.id];
    const base: MirrorSpec = { ...m, defaultAim: m.aim, aimSource: "gd-guong" };
    if (!c || c.coverage < 1) return base; // không đạt quy chuẩn → giữ giả định (báo cáo ghi rõ)
    return {
      ...base,
      aim: c.aim,
      aimSource: "qcvn33-2024-pl-a",
      shape: c.radius === null ? "flat" : "convex",
      radius: c.radius === null ? undefined : g(c.radius, "qcvn33-2024-2132"),
    };
  });
}

function vehicle(x: {
  id: VisionVehicleId;
  name: string;
  articulated?: boolean;
  length: number;
  width: number;
  height: number;
  body: { width: number; top: number; bottom: number };
  cab: { front: number; back: number; halfWidth: number; floor: number; roof: number; dashZ: number; dashBack: number; windshieldTop: number };
  sill: [number, number];
  /** gương chính + góc rộng lắp ngang cột A (mặc định – người dùng chọn 11/11/2026, duyệt trên container rồi áp cho cả 6 xe); false = phía trước mặt cabin (giả định cũ) */
  mirrorAtPillar?: boolean;
  eye: [number, number, number];
  wheelbase: number;
  frontOverhang: number;
  rearOverhang: number;
  steer: number;
  trailer?: { kingpinBack: number; length: number; kingpinToAxle: number; artic: number };
  grid?: Partial<VehicleSpec["grid"]>;
}): VehicleSpec {
  const c = x.cab;
  const cab = (v: number) => g(v, "gd-cabin");
  const k = (v: number) => g(v, "gd-dong-hoc");
  return {
    id: x.id,
    name: x.name,
    articulated: !!x.articulated,
    dims: { length: g(x.length), width: g(x.width), height: g(x.height) },
    body: { width: g(x.body.width), top: g(x.body.top), bottom: g(x.body.bottom) },
    cab: {
      front: g(c.front),
      back: g(c.back),
      halfWidth: g(c.halfWidth),
      floor: g(c.floor),
      roof: g(c.roof),
      dash: { z: g(c.dashZ), back: g(c.dashBack) },
      windshieldTop: g(c.windshieldTop),
      pillarA: { width: cab(0.13), depth: cab(0.12) },
      pillarB: { back: cab(Math.min(c.back - 0.1, 1.9)), width: cab(0.15) },
      sideWindow: { sillLeft: cab(x.sill[0]), sillRight: cab(x.sill[1]), top: cab(c.windshieldTop - 0.05), back: cab(Math.min(c.back - 0.15, 1.75)) },
    },
    eye: { center: [g(x.eye[0]), g(-x.eye[1]), g(x.eye[2])], radius: eyeR, headYawMaxDeg: yaw, fieldHalfDeg: field },
    mirrors: calibrated(
      x.id,
      mirrors({ halfWidth: c.halfWidth, eyeZ: x.eye[2], frontV: -c.front, roof: c.roof, pillarV: x.mirrorAtPillar === false ? undefined : -c.front - 0.06 }),
    ),
    camera: camera(c.halfWidth, -c.front, Math.min(c.roof, 2.6)),
    kinematics: {
      wheelbase: g(x.wheelbase),
      frontOverhang: g(x.frontOverhang),
      rearOverhang: g(x.rearOverhang),
      maxSteerDeg: k(x.steer),
      ...(x.trailer
        ? {
            kingpinBack: k(x.trailer.kingpinBack),
            trailerLength: g(x.trailer.length),
            kingpinToTrailerAxle: g(x.trailer.kingpinToAxle),
            maxArticulationDeg: k(x.trailer.artic),
          }
        : {}),
    },
    // phía sau tính tới 60 m sau đuôi xe: bài Phòng CSGT TP.HCM 12/05/2025 (VB-11) nêu điểm mù phía sau "cách đuôi xe 60m" –
    // lưới cũ chỉ 10 m làm vùng mù phía sau bị cắt cụt ở mép lưới
    grid: { side: 8, front: 8, rear: 60, cell: 0.1, ...x.grid },
  };
}

// ------------------------------------------------------------------------------------------------------------
// 6 LOẠI XE – số chính lấy từ mô hình minh hoạ hiện có (heavy.ts: container + xe tải; bigVehicles.ts: 4 xe còn lại),
// hình học cabin chi tiết bổ sung (giả định). Mọi số đều phải thay bằng catalogue khi có.
// ------------------------------------------------------------------------------------------------------------
export const VISION_VEHICLES: Record<VisionVehicleId, VehicleSpec> = {
  // Đầu kéo cabin lật (cab-over) + sơ mi rơ moóc 40 feet. heavy.ts: dài 16 m, rộng 2,5 m; mắt cao 2,4 m, lùi 1,5 m.
  container: vehicle({
    id: "container",
    name: "Xe container (đầu kéo + sơ mi rơ moóc)",
    articulated: true,
    length: 16,
    width: 2.5,
    height: 3.95,
    body: { width: 2.5, top: 3.95, bottom: 0.35 },
    cab: { front: 0.12, back: 2.35, halfWidth: 1.18, floor: 1.45, roof: 3.45, dashZ: 2.1, dashBack: 0.12, windshieldTop: 3.2 },
    // bậu cửa phải 2,00 m (người dùng chọn 11/11/2026 – GIẢ ĐỊNH: sát cửa phải là vùng mù như hình minh hoạ Cục CSGT; thay khi có catalogue)
    sill: [1.85, 2.0],
    mirrorAtPillar: true,
    eye: [-0.55, 1.5, 2.4],
    wheelbase: 3.6,
    frontOverhang: 1.4,
    rearOverhang: 1.0,
    steer: 40,
    trailer: { kingpinBack: 5.0, length: 12.2, kingpinToAxle: 9.4, artic: 85 },
    grid: { rear: 60 },
  }),
  // Xe tải thùng hạng trung của chế độ lái (heavy.ts): dài 8,6 m, rộng 2,4 m. (bigVehicles.ts đang dùng xe tải nhẹ
  // 6,2 × 2,0 m cho trang chuyên đề – HAI mô hình xe tải khác nhau, cần người dùng chọn một: xem docs.)
  "xe-tai": vehicle({
    id: "xe-tai",
    name: "Xe tải thùng",
    length: 8.6,
    width: 2.4,
    height: 3.45,
    body: { width: 2.4, top: 3.45, bottom: 0.35 },
    cab: { front: 0.1, back: 2.1, halfWidth: 1.12, floor: 1.35, roof: 3.15, dashZ: 2.05, dashBack: 0.1, windshieldTop: 2.95 },
    sill: [1.8, 1.85],
    eye: [-0.5, 1.5, 2.3],
    wheelbase: 4.7,
    frontOverhang: 1.3,
    rearOverhang: 2.6,
    steer: 40,
  }),
  // bigVehicles.ts: dài 9,6 m, rộng 2,5 m, cao 3,9 m; mắt 2,55 m lùi 1,45 m; mép kính 2,25 m; nóc cabin 3,5 m.
  "xe-tron-be-tong": vehicle({
    id: "xe-tron-be-tong",
    name: "Xe trộn bê tông",
    length: 9.6,
    width: 2.5,
    height: 3.9,
    body: { width: 2.4, top: 3.9, bottom: 0.4 },
    cab: { front: 0.12, back: 2.2, halfWidth: 1.2, floor: 1.55, roof: 3.5, dashZ: 2.25, dashBack: 0.12, windshieldTop: 3.25 },
    sill: [2.0, 2.05],
    eye: [-0.55, 1.45, 2.55],
    wheelbase: 5.8,
    frontOverhang: 1.5,
    rearOverhang: 2.3,
    steer: 38,
  }),
  // bigVehicles.ts: dài 9,5 m, rộng 2,5 m, cao 3,35 m; mắt 2,35 m lùi 1,4 m; mép kính 2,0 m; nóc cabin 3,15 m.
  "xe-bon-xang-dau": vehicle({
    id: "xe-bon-xang-dau",
    name: "Xe bồn chở xăng dầu",
    length: 9.5,
    width: 2.5,
    height: 3.35,
    body: { width: 2.45, top: 3.35, bottom: 0.45 },
    cab: { front: 0.12, back: 2.1, halfWidth: 1.18, floor: 1.4, roof: 3.15, dashZ: 2.0, dashBack: 0.12, windshieldTop: 2.95 },
    sill: [1.85, 1.9],
    eye: [-0.55, 1.4, 2.35],
    wheelbase: 5.5,
    frontOverhang: 1.45,
    rearOverhang: 2.55,
    steer: 38,
  }),
  // bigVehicles.ts: dài 7,5 m, rộng 2,3 m, cao 3,1 m; mắt 1,9 m lùi 0,95 m; mép kính thấp 1,05 m (đầu bằng, kính lớn).
  "xe-buyt": vehicle({
    id: "xe-buyt",
    name: "Xe buýt, xe đưa đón học sinh",
    length: 7.5,
    width: 2.3,
    height: 3.1,
    body: { width: 2.3, top: 3.1, bottom: 0.3 },
    cab: { front: 0.1, back: 2.0, halfWidth: 1.12, floor: 0.9, roof: 2.8, dashZ: 1.05, dashBack: 0.1, windshieldTop: 2.55 },
    sill: [1.35, 1.2],
    eye: [-0.6, 0.95, 1.9],
    wheelbase: 4.15,
    frontOverhang: 1.45,
    rearOverhang: 1.9,
    steer: 42,
  }),
  // bigVehicles.ts: dài 12,2 m, rộng 2,5 m, cao 3,9 m; mắt 2,15 m lùi 1,0 m; mép kính 1,35 m.
  "xe-giuong-nam": vehicle({
    id: "xe-giuong-nam",
    name: "Xe khách giường nằm",
    length: 12.2,
    width: 2.5,
    height: 3.9,
    body: { width: 2.5, top: 3.9, bottom: 0.35 },
    cab: { front: 0.1, back: 2.2, halfWidth: 1.22, floor: 1.1, roof: 3.0, dashZ: 1.35, dashBack: 0.1, windshieldTop: 2.8 },
    sill: [1.6, 1.4],
    eye: [-0.65, 1.0, 2.15],
    wheelbase: 6.2,
    frontOverhang: 2.6,
    rearOverhang: 3.4,
    steer: 40,
  }),
};

// ------------------------------------------------------------------------------------------------------------
// NGƯỜI BỊ KHUẤT (đặc tả mục 2): mỗi loại là một "cột" đứng tại một ô lưới, có các điểm đặc trưng theo chiều cao.
// ------------------------------------------------------------------------------------------------------------
export type PersonId = "di-bo" | "xe-dap" | "xe-may";
export const PERSON_IDS: readonly PersonId[] = ["di-bo", "xe-dap", "xe-may"];

export interface PersonSpec {
  id: PersonId;
  name: string;
  /** khoảng cao của cột [thấp nhất, cao nhất] (m) */
  hMin: P;
  hMax: P;
  /** điểm đặc trưng: tên + độ cao; "head" = đỉnh đầu / mũ bảo hiểm (tiêu chí chính) */
  points: { id: string; label: string; z: P }[];
}

const n = (v: number) => g(v, "gd-nguoi");
export const PERSONS: Record<PersonId, PersonSpec> = {
  "di-bo": {
    id: "di-bo",
    name: "Học sinh đi bộ",
    hMin: n(0),
    hMax: n(1.3),
    points: [
      { id: "head", label: "Đỉnh đầu", z: n(1.3) },
      { id: "shoulder", label: "Vai", z: n(1.05) },
      { id: "hip", label: "Hông", z: n(0.7) },
      { id: "knee", label: "Đầu gối", z: n(0.35) },
    ],
  },
  "xe-dap": {
    id: "xe-dap",
    name: "Học sinh đi xe đạp / xe đạp điện",
    hMin: n(0),
    hMax: n(1.7),
    points: [
      { id: "head", label: "Đỉnh mũ bảo hiểm", z: n(1.7) },
      { id: "shoulder", label: "Vai", z: n(1.35) },
      { id: "saddle", label: "Yên xe", z: n(0.85) },
      { id: "wheel", label: "Bánh xe", z: n(0.35) },
    ],
  },
  "xe-may": {
    id: "xe-may",
    name: "Người đi xe máy",
    hMin: n(0),
    hMax: n(1.6),
    points: [
      { id: "head", label: "Đỉnh mũ bảo hiểm", z: n(1.6) },
      { id: "shoulder", label: "Vai", z: n(1.3) },
      { id: "seat", label: "Yên xe", z: n(0.78) },
      { id: "wheel", label: "Bánh xe", z: n(0.3) },
    ],
  },
};

/**
 * TIÊU CHÍ "TÀI XẾ NHÌN THẤY" (đặc tả mục 2, cấu hình): mặc định thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng.
 * "chat": phải thấy đỉnh đầu VÀ ≥ 50% điểm (báo cáo song song để người dùng chọn).
 */
export const VISIBLE_RULES = {
  macDinh: { needHead: false, headAlone: true, minShare: 0.3 },
  chat: { needHead: true, headAlone: false, minShare: 0.5 },
} as const;

// ------------------------------------------------------------------------------------------------------------
// Kiểm tra thông số (dùng trong test + script): trần kích thước theo TT 12/2025, hình học cabin hợp lý.
// ------------------------------------------------------------------------------------------------------------
export const LIMITS = { length: 20.0, width: 2.5, height: 4.2, heightContainer: 4.35 } as const; // tt12-d10k1
/** QCVN 09:2024/BGTVT mục 2.1.1.1 (qcvn09-2024-2111) – xe thân liền (ngoài xe tự đổ, xe khách nối toa). */
export const QCVN09 = { length: 12.2, width: 2.5, height: 4.0, rohBus: 0.65, rohTruck: 0.6 } as const;
/** QCVN 33:2024/BGTVT mục 2.1.3.2 (qcvn33-2024-2132) – bán kính cong tối thiểu của gương cầu lồi (m). */
export const MIN_RADIUS: Record<MirrorClass, number> = { main: 1.2, wide: 0.3, close: 0.3, front: 0.2 };
const BUSES: readonly VisionVehicleId[] = ["xe-buyt", "xe-giuong-nam"];

export function checkVehicle(s: VehicleSpec): string[] {
  const e: string[] = [];
  const hMax = s.id === "container" ? LIMITS.heightContainer : LIMITS.height;
  if (s.dims.length.v > LIMITS.length) e.push(`${s.id}: dài ${s.dims.length.v} m > ${LIMITS.length} m`);
  if (s.dims.width.v > LIMITS.width) e.push(`${s.id}: rộng ${s.dims.width.v} m > ${LIMITS.width} m`);
  if (s.dims.height.v > hMax) e.push(`${s.id}: cao ${s.dims.height.v} m > ${hMax} m`);
  const c = s.cab;
  const [eu, ev, ez] = s.eye.center.map((p) => p.v);
  if (eu >= 0) e.push(`${s.id}: mắt tài xế phải ở bên trái (u < 0)`);
  if (!(-ev > c.front.v && -ev < c.back.v)) e.push(`${s.id}: mắt tài xế phải nằm trong cabin theo chiều dọc`);
  if (!(ez > c.dash.z.v && ez < c.windshieldTop.v)) e.push(`${s.id}: mắt phải cao hơn táp-lô và thấp hơn mép trên kính`);
  if (!(c.floor.v < c.dash.z.v && c.dash.z.v < c.windshieldTop.v && c.windshieldTop.v < c.roof.v)) e.push(`${s.id}: thứ tự sàn < táp-lô < kính < nóc sai`);
  if (c.halfWidth.v * 2 > s.dims.width.v) e.push(`${s.id}: cabin rộng hơn xe`);
  if (s.body.top.v > s.dims.height.v + 1e-9) e.push(`${s.id}: thân cao hơn chiều cao toàn xe`);
  const k = s.kinematics;
  const sum = k.frontOverhang.v + k.wheelbase.v + k.rearOverhang.v;
  if (!s.articulated && Math.abs(sum - s.dims.length.v) > 0.05) e.push(`${s.id}: nhô trước + chiều dài cơ sở + nhô sau = ${sum} ≠ dài ${s.dims.length.v}`);
  if (s.articulated && !(k.kingpinBack && k.trailerLength && k.kingpinToTrailerAxle && k.maxArticulationDeg)) e.push(`${s.id}: thiếu thông số rơ moóc`);
  if (!s.articulated) {
    // QCVN 09:2024 mục 2.1.1.1: dài / rộng / cao; đuôi xe tính toán ≤ 65% (xe khách) / 60% (xe chở hàng) chiều dài cơ sở
    if (s.dims.length.v > QCVN09.length + 1e-9) e.push(`${s.id}: dài ${s.dims.length.v} m > ${QCVN09.length} m (QCVN 09:2024)`);
    if (s.dims.height.v > QCVN09.height + 1e-9) e.push(`${s.id}: cao ${s.dims.height.v} m > ${QCVN09.height} m (QCVN 09:2024)`);
    const roh = k.rearOverhang.v / k.wheelbase.v;
    const rohMax = BUSES.includes(s.id) ? QCVN09.rohBus : QCVN09.rohTruck;
    if (roh > rohMax + 1e-9) e.push(`${s.id}: đuôi xe ${Math.round(roh * 100)}% chiều dài cơ sở > ${rohMax * 100}% (QCVN 09:2024)`);
  }
  if (s.dims.width.v > QCVN09.width + 1e-9) e.push(`${s.id}: rộng ${s.dims.width.v} m > ${QCVN09.width} m (QCVN 09:2024)`);
  for (const m of s.mirrors) {
    if (m.shape === "convex" && !m.radius) e.push(`${s.id}/${m.id}: gương cầu lồi thiếu bán kính`);
    if (m.shape === "convex" && m.radius && m.radius.v < MIN_RADIUS[m.cls] - 1e-9)
      e.push(`${s.id}/${m.id}: bán kính ${m.radius.v} m < ${MIN_RADIUS[m.cls]} m (QCVN 33:2024)`);
    if (m.side === "left" && m.center[0].v >= 0) e.push(`${s.id}/${m.id}: gương trái phải ở u < 0`);
    if (m.side === "right" && m.center[0].v <= 0) e.push(`${s.id}/${m.id}: gương phải phải ở u > 0`);
  }
  return e;
}

/** Mọi thông số (đường dẫn, giá trị, nguồn) – để sinh bảng tài liệu và đếm giả định. */
export function flattenParams(obj: unknown, path = ""): { path: string; v: number; s: SourceId }[] {
  const out: { path: string; v: number; s: SourceId }[] = [];
  if (obj && typeof obj === "object") {
    const o = obj as Record<string, unknown>;
    if (typeof o.v === "number" && typeof o.s === "string" && Object.keys(o).length === 2) return [{ path, v: o.v, s: o.s as SourceId }];
    for (const [key, val] of Object.entries(o)) out.push(...flattenParams(val, path ? `${path}.${key}` : key));
  }
  return out;
}
