// THUẬT TOÁN E – BẢNG QUY TẮC NHƯỜNG ĐƯỜNG (đặc tả prompt 2 mục E3). Dữ liệu có phiên bản; mỗi quy tắc trỏ về căn cứ
// NGUYÊN VĂN (Luật 36/2024/QH15 – khoá trong src/content/law36.ts; QCVN 41:2024/BGTVT – ý nghĩa biển trong
// src/signs/qcvn41.ts). Thứ tự tầng do người dùng chốt 30/10/2026: người điều khiển → XE ƯU TIÊN → đèn → biển / đường
// ưu tiên → vòng xuyến → bên phải → chuyển hướng (xe ưu tiên đứng TRÊN đèn vì Điều 27 khoản 4: "được phép đi không phụ
// thuộc vào tín hiệu đèn giao thông"; nhưng "phải tuân theo hiệu lệnh của người điều khiển giao thông").
//
// Quy tắc trạng thái "de-xuat" là quy tắc CHƯA có nguyên văn trong bộ văn bản được cung cấp (hay gặp trong lời giải sa
// hình) – TẮT mặc định, chỉ dùng để đo / hỏi người dùng; không được bật khi chưa có căn cứ.

import {
  armOf,
  exitOf,
  isOnRight,
  moveOf,
  NON_MOTOR,
  norm180,
  passesEntry,
  type ArrowDir,
  type EmergencyClass,
  type Light,
  type Scene,
  type Vehicle,
} from "./scene.ts";

export const RULESET_VERSION = "E-2026.10.30";

export type Verdict = "A" | "B" | null;

export interface Basis {
  /** "LUAT36" (khoá law36.ts) | "QCVN41" (mã biển trong qcvn41.ts) | "QCVN41-DIEU" (điều của QCVN 41). */
  doc: "LUAT36" | "QCVN41" | "QCVN41-DIEU";
  ref: string;
  /** Tên hiển thị. */
  label: string;
}

export interface YieldRule {
  code: string;
  tier: number;
  name: string;
  status: "hieu-luc" | "de-xuat";
  basis: readonly Basis[];
  /** Mẫu câu giải thích: {di} xe được đi trước, {nhuong} xe phải nhường. */
  text: string;
  /** Áp cả cho cặp KHÔNG xung đột quỹ đạo (xe ưu tiên "được quyền đi trước xe khác … từ bất kỳ hướng nào tới"). */
  allPairs?: boolean;
  /** Kết luận cho cặp (a, b): "A" a đi trước, "B" b đi trước, null không áp dụng → xuống tầng dưới. */
  decide: (s: Scene, a: Vehicle, b: Vehicle) => Verdict;
}

const L36 = (ref: string, label: string): Basis => ({ doc: "LUAT36", ref, label: `Luật 36/2024/QH15 ${label}` });
const SIGN = (ref: string): Basis => ({ doc: "QCVN41", ref, label: `QCVN 41:2024/BGTVT biển số ${ref}` });
const Q41 = (ref: string): Basis => ({ doc: "QCVN41-DIEU", ref, label: `QCVN 41:2024/BGTVT mục ${ref}` });

// ---------------------------------------------------------------------------------------------------------------------
// Phân loại nhánh theo biển (QCVN 41)
// ---------------------------------------------------------------------------------------------------------------------
export type ArmClass = "uu-tien" | "khong-uu-tien" | "dung-lai" | null;

/** I.401 / W.207x: đường ưu tiên (xe trên đường đó được ưu tiên); W.208: đường không ưu tiên; R.122: phải dừng lại. */
export function armClass(s: Scene, armId: string): ArmClass {
  const signs = armOf(s, armId).signs ?? [];
  if (signs.includes("R.122")) return "dung-lai";
  if (signs.includes("W.208")) return "khong-uu-tien";
  if (signs.some((x) => x === "I.401" || x.startsWith("W.207"))) return "uu-tien";
  return null;
}

/**
 * Phân loại hai nhánh của một cặp xe. Nhánh KHÔNG có biển mà cắt NGANG (vuông góc) một nhánh có biển thì suy theo ý nghĩa
 * biển đó: W.208 "Giao nhau với đường ưu tiên" báo đường cắt ngang là đường ưu tiên (QCVN 41 Phụ lục C mục C.8); W.207 /
 * I.401 trên đường ưu tiên báo đường cắt ngang là đường không ưu tiên (đường nhánh – mục C.7, E.1). Nhánh đối diện (cùng
 * một con đường) không suy.
 */
export function pairClasses(s: Scene, a: Vehicle, b: Vehicle): [ArmClass, ArmClass] {
  let ca = armClass(s, a.arm);
  let cb = armClass(s, b.arm);
  const d = Math.abs(norm180(armOf(s, a.arm).angle - armOf(s, b.arm).angle));
  if (d >= 45 && d <= 135) {
    const flip = (c: ArmClass): ArmClass => (c === "uu-tien" ? "khong-uu-tien" : c === "khong-uu-tien" ? "uu-tien" : null);
    if (ca === null && cb !== "dung-lai") ca = flip(cb);
    else if (cb === null && ca !== "dung-lai") cb = flip(ca);
  }
  return [ca, cb];
}

/** Nút giao đang điều khiển bằng đèn (có nhánh xanh / vàng / đỏ) – QCVN 41 Điều 8: theo đèn, không theo biển. */
const LIT = (l: Light | undefined) => l === "xanh" || l === "vang" || l === "do";
export function lightsOn(s: Scene): boolean {
  return s.arms.some((a) => LIT(a.light) || Object.values(a.arrows ?? {}).some(LIT));
}

/** Hướng mũi tên của xe (quay đầu theo mũi tên rẽ trái – QCVN 41 mục 6.4.1). */
export const arrowDirOf = (s: Scene, v: Vehicle): ArrowDir => {
  const m = moveOf(s, v);
  return m === "quay-dau" ? "trai" : m;
};

/** Xe đang được đi nhờ mũi tên xanh trong khi đèn chính của nhánh đang đỏ / vàng – mục 6.4.3 (nhánh chỉ có đèn mũi tên: không áp). */
export function goesByArrowOnly(s: Scene, v: Vehicle): boolean {
  const arm = armOf(s, v.arm);
  return arm.arrows?.[arrowDirOf(s, v)] === "xanh" && (arm.light === "do" || arm.light === "vang");
}

const EMERGENCY_ORDER: readonly EmergencyClass[] = ["a", "b", "c", "d", "dd"];
/** Xe ưu tiên được đi không phụ thuộc đèn (Điều 27 khoản 4) – áp cho điểm a, b, c, d (không áp cho đoàn xe tang). */
export const exemptFromLights = (v: Vehicle) => v.emergency !== undefined && v.emergency !== "dd";

const opposite = (s: Scene, a: Vehicle, b: Vehicle) => Math.abs(norm180(armOf(s, a.arm).angle - armOf(s, b.arm).angle)) > 150;
const turning = (s: Scene, v: Vehicle) => moveOf(s, v) !== "thang";
const motor = (v: Vehicle) => !NON_MOTOR.includes(v.kind);

// ---------------------------------------------------------------------------------------------------------------------
// Bảng quy tắc
// ---------------------------------------------------------------------------------------------------------------------
export const RULES: readonly YieldRule[] = [
  {
    code: "XE-UU-TIEN",
    tier: 2,
    name: "Xe ưu tiên đi trước xe khác qua đường giao nhau",
    status: "hieu-luc",
    allPairs: true,
    basis: [L36("D27_K2", "Điều 27 khoản 2"), L36("D27_K4", "Điều 27 khoản 4"), L36("D27_K5", "Điều 27 khoản 5")],
    text: "{di} là xe ưu tiên đang làm nhiệm vụ, được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới – {nhuong} phải nhường.",
    decide: (_s, a, b) => (a.emergency && !b.emergency ? "A" : b.emergency && !a.emergency ? "B" : null),
  },
  {
    code: "XE-UU-TIEN-THU-TU",
    tier: 2,
    name: "Nhiều xe ưu tiên: theo thứ tự quyền ưu tiên",
    status: "hieu-luc",
    allPairs: true,
    basis: [L36("D27_K2", "Điều 27 khoản 2")],
    text: "Cả hai đều là xe ưu tiên; theo thứ tự quyền ưu tiên luật quy định, {di} đi trước {nhuong}.",
    decide: (_s, a, b) => {
      if (!a.emergency || !b.emergency) return null;
      const d = EMERGENCY_ORDER.indexOf(a.emergency) - EMERGENCY_ORDER.indexOf(b.emergency);
      return d < 0 ? "A" : d > 0 ? "B" : null;
    },
  },
  {
    code: "MUI-TEN-XANH-NHUONG",
    tier: 3,
    name: "Đi theo mũi tên xanh khi đèn chính đỏ / vàng: nhường xe các hướng khác đang được phép đi",
    status: "hieu-luc",
    basis: [Q41("6.4.3")],
    text: "{nhuong} đi theo mũi tên xanh trong khi đèn chính không xanh nên phải nhường {di} đang được phép đi từ hướng khác.",
    decide: (s, a, b) => {
      const ga = goesByArrowOnly(s, a);
      const gb = goesByArrowOnly(s, b);
      if (ga && !gb) return "B";
      if (gb && !ga) return "A";
      return null;
    },
  },
  {
    code: "BIEN-DUONG-UU-TIEN",
    tier: 4,
    name: "Đường không ưu tiên / đường nhánh nhường đường ưu tiên / đường chính",
    status: "hieu-luc",
    basis: [L36("D22_K1", "Điều 22 khoản 1"), SIGN("W.208"), SIGN("I.401")],
    text: "{nhuong} đi từ đường không ưu tiên (đường nhánh) nên phải nhường {di} đang đi trên đường ưu tiên (đường chính).",
    decide: (s, a, b) => {
      if (lightsOn(s)) return null;
      const [ca, cb] = pairClasses(s, a, b);
      // nhánh có biển R.122 do quy tắc BIEN-DUNG-LAI phân định (căn cứ đúng biển R.122, không ghi W.208)
      const low = (c: ArmClass) => c === "khong-uu-tien";
      if (ca === "uu-tien" && low(cb)) return "A";
      if (cb === "uu-tien" && low(ca)) return "B";
      return null;
    },
  },
  {
    code: "BIEN-DUNG-LAI",
    tier: 4,
    name: 'Biển R.122 "Dừng lại": dừng, chỉ đi khi không còn nguy cơ mất an toàn',
    status: "hieu-luc",
    basis: [SIGN("R.122")],
    text: 'Nhánh của {nhuong} có biển R.122 "Dừng lại": phải dừng và chỉ được đi khi không còn nguy cơ mất an toàn – {di} đi trước.',
    decide: (s, a, b) => {
      if (lightsOn(s)) return null;
      const ca = armClass(s, a.arm);
      const cb = armClass(s, b.arm);
      if (ca === "dung-lai" && cb !== "dung-lai") return "B";
      if (cb === "dung-lai" && ca !== "dung-lai") return "A";
      return null;
    },
  },
  {
    code: "VONG-XUYEN-BEN-TRAI",
    tier: 5,
    name: "Nơi giao nhau có báo hiệu đi theo vòng xuyến: nhường xe đến từ bên trái",
    status: "hieu-luc",
    basis: [L36("D22_K3", "Điều 22 khoản 3")],
    text: "Vòng xuyến có báo hiệu: {nhuong} phải nhường {di} đang đến từ bên trái (đang chạy trên vòng xuyến tới chỗ {nhuong} nhập vào).",
    decide: (s, a, b) => {
      if (s.kind !== "vong-xuyen" || !s.ringSigned || lightsOn(s)) return null;
      const ab = passesEntry(s, a, b); // b chạy qua miệng vào của a: b đến từ bên trái a
      const ba = passesEntry(s, b, a);
      if (ab && !ba) return "B";
      if (ba && !ab) return "A";
      return null;
    },
  },
  {
    code: "BEN-PHAI",
    tier: 6,
    name: "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường xe đến từ bên phải",
    status: "hieu-luc",
    basis: [L36("D22_K2", "Điều 22 khoản 2")],
    text: "Hai xe ngang quyền; {di} đến từ bên phải {nhuong} nên {nhuong} phải nhường.",
    decide: (s, a, b) => {
      if (lightsOn(s)) return null;
      if (s.kind === "vong-xuyen") {
        if (s.ringSigned) return null;
        // vòng xuyến không có báo hiệu: xe chạy qua miệng vào của xe kia là xe đến từ bên TRÁI xe kia → phải nhường
        const ab = passesEntry(s, a, b);
        const ba = passesEntry(s, b, a);
        if (ab && !ba) return "A";
        if (ba && !ab) return "B";
        return null;
      }
      const pa = armOf(s, a.arm).angle;
      const pb = armOf(s, b.arm).angle;
      if (isOnRight(pa, pb)) return "B";
      if (isOnRight(pb, pa)) return "A";
      return null;
    },
  },
  {
    code: "CHUYEN-HUONG-NHUONG-NGUOC-CHIEU",
    tier: 7,
    name: "Xe chuyển hướng nhường xe đi ngược chiều",
    status: "hieu-luc",
    basis: [L36("D15_K3", "Điều 15 khoản 3")],
    text: "{nhuong} chuyển hướng nên phải nhường {di} đang đi ngược chiều (đi thẳng).",
    decide: (s, a, b) => {
      if (!opposite(s, a, b)) return null;
      // chỉ "người lái xe" (xe cơ giới) bị buộc; xe kia đi thẳng (không chuyển hướng)
      if (turning(s, a) && motor(a) && !turning(s, b)) return "B";
      if (turning(s, b) && motor(b) && !turning(s, a)) return "A";
      return null;
    },
  },
  // ── ĐỀ XUẤT – chưa có nguyên văn trong bộ văn bản được cung cấp (TẮT) ─────────────────────────────────────────
  {
    code: "DX-DA-VAO-NUT",
    tier: 1,
    name: "(Đề xuất) Xe đã vào nơi giao nhau được đi trước",
    status: "de-xuat",
    allPairs: true,
    basis: [],
    text: "(Đề xuất, chưa có căn cứ) {di} đã vào nơi giao nhau nên đi trước {nhuong}.",
    decide: (_s, a, b) => (a.entered && !b.entered ? "A" : b.entered && !a.entered ? "B" : null),
  },
  {
    code: "DX-RE-PHAI-TRUOC-RE-TRAI",
    tier: 8,
    name: "(Đề xuất) Hai xe ngược chiều cùng chuyển hướng: xe rẽ phải đi trước xe rẽ trái / quay đầu",
    status: "de-xuat",
    basis: [],
    text: "(Đề xuất, chưa có căn cứ) {di} rẽ phải, {nhuong} rẽ trái – {nhuong} nhường.",
    decide: (s, a, b) => {
      if (!opposite(s, a, b)) return null;
      const ma = moveOf(s, a);
      const mb = moveOf(s, b);
      const rank = (m: string) => (m === "phai" ? 1 : m === "trai" ? 2 : m === "quay-dau" ? 3 : 0);
      if (rank(ma) && rank(mb) && rank(ma) !== rank(mb)) return rank(ma) < rank(mb) ? "A" : "B";
      return null;
    },
  },
];

export const RULE_CODES = RULES.map((r) => r.code);

export function activeRules(opts: { enable?: readonly string[]; disable?: readonly string[] } = {}): YieldRule[] {
  return RULES.filter((r) => (r.status === "hieu-luc" || opts.enable?.includes(r.code)) && !opts.disable?.includes(r.code)).sort((x, y) => x.tier - y.tier);
}

// ---------------------------------------------------------------------------------------------------------------------
// Pha tín hiệu (E4): ai được đi ở pha này
// ---------------------------------------------------------------------------------------------------------------------
export interface Wait {
  id: string;
  code: "NGUOI-DIEU-KHIEN" | "DEN-DO" | "DEN-VANG" | "DEN-MUI-TEN";
  text: string;
  basis: readonly Basis[];
}

const OFFICER_BASIS = [L36("D11_K3", "Điều 11 khoản 3")];
const ARROW_BASIS = [Q41("6.4.1"), Q41("6.4.4")];
const DIR_NAME: Record<ArrowDir, string> = { trai: "rẽ trái", thang: "đi thẳng", phai: "rẽ phải" };
const LIGHT_BASIS = [L36("D11_K4_B", "Điều 11 khoản 4 điểm b"), L36("D11_K4_C", "Điều 11 khoản 4 điểm c")];

/** Hướng (so với mặt người điều khiển) của nhánh: "truoc" | "sau" | "trai" | "phai". */
function sideOfOfficer(facing: number, armAngle: number): "truoc" | "sau" | "trai" | "phai" {
  const d = norm180(armAngle - facing);
  if (Math.abs(d) <= 45) return "truoc";
  if (Math.abs(d) >= 135) return "sau";
  return d > 0 ? "trai" : "phai";
}

/** `ignoreLights`: hiểu sai "bỏ qua đèn"; `emergencyObeysLights`: hiểu sai "xe ưu tiên cũng phải chờ đèn" (đáp án nhiễu). */
export function waiting(s: Scene, v: Vehicle, mis: { ignoreLights?: boolean; emergencyObeysLights?: boolean } = {}): Wait | null {
  if (s.officer) {
    const o = s.officer;
    let stop = false;
    if (o.pose === "a") stop = true;
    else {
      const side = sideOfOfficer(o.facing ?? 0, armOf(s, v.arm).angle);
      if (o.pose === "b") stop = side === "truoc" || side === "sau";
      else stop = side === "sau" || side === "phai" || (side === "truoc" && moveOf(s, v) !== "phai");
    }
    if (stop) return { id: v.id, code: "NGUOI-DIEU-KHIEN", text: `${v.label} phải dừng theo hiệu lệnh của người điều khiển giao thông.`, basis: OFFICER_BASIS };
    return null; // có người điều khiển: theo hiệu lệnh, không xét đèn (Điều 11 khoản 2)
  }
  const arm = armOf(s, v.arm);
  if (mis.ignoreLights) return null;
  if (exemptFromLights(v) && !mis.emergencyObeysLights) return null;
  if (arm.arrows) {
    const dir = arrowDirOf(s, v);
    const arrow = arm.arrows[dir];
    if (arrow === "xanh") return null;
    if (arrow === "do" || arrow === "vang")
      return {
        id: v.id,
        code: "DEN-MUI-TEN",
        text: `${v.label} gặp đèn mũi tên ${arrow === "do" ? "đỏ" : "vàng"} hướng ${DIR_NAME[dir]} – không được đi theo hướng đó.`,
        basis: ARROW_BASIS,
      };
    if (!LIT(arm.light))
      return {
        id: v.id,
        code: "DEN-MUI-TEN",
        text: `${v.label} đi hướng ${DIR_NAME[dir]} nhưng không có mũi tên xanh cho hướng đó – chưa được đi.`,
        basis: ARROW_BASIS,
      };
  }
  const light: Light | undefined = arm.light;
  if (light === "do") return { id: v.id, code: "DEN-DO", text: `${v.label} gặp đèn đỏ – cấm đi, phải dừng trước vạch dừng.`, basis: LIGHT_BASIS };
  if (light === "vang") return { id: v.id, code: "DEN-VANG", text: `${v.label} gặp đèn vàng – phải dừng lại trước vạch dừng.`, basis: LIGHT_BASIS };
  return null;
}

/** Nhánh ra của xe (tiện cho lời giải thích). */
export const exitName = (s: Scene, v: Vehicle) => exitOf(s, v).id;
