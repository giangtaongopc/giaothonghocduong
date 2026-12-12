// MÔ HÌNH "TỰ DỰNG TÌNH HUỐNG" – thuần TypeScript (không React): bảng chọn (nút giao, cách điều khiển, xe theo vị trí SO
// VỚI BẠN) → cảnh Thuật toán E; bộ TỰ SINH tình huống có hạt giống (cùng mã → cùng tình huống, không Math.random).
// Tình huống sinh ra được Thuật toán E giải thử trước: luật không đủ xác định / không hợp lệ → bỏ, sinh lại.
import { rngFor } from "../../supabase/functions/_shared/algo/prng.ts";
import {
  moveOfTurn,
  norm180,
  turnAngle,
  type Arm,
  type EmergencyClass,
  type Move,
  type Officer,
  type Scene,
  type Vehicle,
  type VehicleKind,
} from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { ARROW_PERIOD, PERIOD, arrowCycleAt, axisOfAngle, cycleAt, type Axis } from "./lightCycle";

export type Kind = "nga-ba" | "nga-tu" | "vong-xuyen";
export type Control = "khong" | "uu-tien" | "dung-lai" | "den" | "den-mui-ten" | "nguoi" | "co-bien" | "khong-bien";

export const ARMS = [
  { id: "bac", name: "Bắc", angle: 90 },
  { id: "dong", name: "Đông", angle: 0 },
  { id: "nam", name: "Nam", angle: 270 },
  { id: "tay", name: "Tây", angle: 180 },
] as const;
export const CONTROLS: Record<Kind, { v: Control; t: string }[]> = {
  "nga-tu": [
    { v: "den", t: "Đèn tín hiệu (chu kỳ, đếm lùi)" },
    { v: "den-mui-ten", t: "Đèn mũi tên – pha rẽ trái riêng" },
    { v: "uu-tien", t: "Đường ưu tiên – biển W.208 ở đường nhánh" },
    { v: "dung-lai", t: "Đường ưu tiên – biển R.122 STOP ở đường nhánh" },
    { v: "nguoi", t: "Người điều khiển giao thông" },
    { v: "khong", t: "Không có báo hiệu" },
  ],
  "nga-ba": [
    { v: "uu-tien", t: "Đường ưu tiên – biển W.208 ở đường nhánh" },
    { v: "dung-lai", t: "Đường ưu tiên – biển R.122 STOP ở đường nhánh" },
    { v: "nguoi", t: "Người điều khiển giao thông" },
    { v: "khong", t: "Không có báo hiệu" },
  ],
  "vong-xuyen": [
    { v: "co-bien", t: "Có biển R.303 (vòng xuyến có báo hiệu)" },
    { v: "khong-bien", t: "Không có biển vòng xuyến" },
  ],
};
/** Nhóm theo Luật 36 Điều 34 (xe thô sơ khoản 2, xe cơ giới khoản 1) + xe ưu tiên Điều 27 khoản 2. */
export type KindGroup = "tho-so" | "hai-banh" | "o-to" | "uu-tien";
export const GROUP_NAME: Record<KindGroup, string> = {
  "tho-so": "Xe thô sơ",
  "hai-banh": "Xe hai bánh có động cơ",
  "o-to": "Xe ô tô",
  "uu-tien": "Xe ưu tiên",
};
export const KINDS: { v: VehicleKind; t: string; g: KindGroup; e?: EmergencyClass }[] = [
  { v: "xe-dap", t: "Xe đạp", g: "tho-so" },
  { v: "xe-dap-dien", t: "Xe đạp điện", g: "tho-so" },
  { v: "xich-lo", t: "Xích lô", g: "tho-so" },
  { v: "xe-may-dien", t: "Xe máy điện", g: "hai-banh" },
  { v: "xe-gan-may", t: "Xe gắn máy", g: "hai-banh" },
  { v: "mo-to", t: "Xe mô tô", g: "hai-banh" },
  { v: "xe-con", t: "Xe con", g: "o-to" },
  { v: "xe-buyt", t: "Xe buýt", g: "o-to" },
  { v: "xe-khach", t: "Xe khách", g: "o-to" },
  { v: "xe-tai", t: "Xe tải", g: "o-to" },
  { v: "xe-bon", t: "Xe bồn", g: "o-to" },
  { v: "xe-container", t: "Xe container", g: "o-to" },
  { v: "xe-chua-chay", t: "Xe chữa cháy đi làm nhiệm vụ", g: "uu-tien", e: "a" },
  { v: "xe-cong-an", t: "Xe công an đi làm nhiệm vụ khẩn cấp", g: "uu-tien", e: "b" },
  { v: "xe-quan-su", t: "Xe quân sự đi làm nhiệm vụ khẩn cấp", g: "uu-tien", e: "b" },
  { v: "xe-cuu-thuong", t: "Xe cứu thương đi làm nhiệm vụ cấp cứu", g: "uu-tien", e: "c" },
];
export const LETTERS = "ABCDEFGH";
export const COLOR_NAME: Record<string, string> = { xanh: "xanh", vang: "vàng", do: "đỏ" };

/**
 * Vị trí một xe SO VỚI BẠN (xe A – học sinh): học sinh nghĩ theo trái / phải của mình chứ không theo la bàn. "sau": cùng
 * hướng, xếp sau bạn; "truoc": ở nhánh trước mặt, đi ngược chiều tới.
 */
export type Rel = "ban" | "trai" | "phai" | "truoc" | "sau";
export const REL_NAME: Record<Exclude<Rel, "ban">, string> = {
  trai: "Bên trái bạn",
  phai: "Bên phải bạn",
  truoc: "Trước mặt (đi ngược chiều tới)",
  sau: "Phía sau bạn",
};
/** Cách gọi vị trí trong lời giải ("xe con bên trái bạn"). */
export const REL_PHRASE: Record<Exclude<Rel, "ban">, string> = {
  trai: "bên trái bạn",
  phai: "bên phải bạn",
  truoc: "trước mặt bạn",
  sau: "phía sau bạn",
};
/** Góc nhánh so với hướng đi của bạn (độ, ngược chiều kim đồng hồ). */
export const REL_DEG: Record<"trai" | "phai" | "truoc", number> = { trai: 90, phai: -90, truoc: 0 };
export const MOVES: { v: Move; t: string }[] = [
  { v: "thang", t: "Đi thẳng" },
  { v: "trai", t: "Rẽ trái" },
  { v: "phai", t: "Rẽ phải" },
  { v: "quay-dau", t: "Quay đầu" },
];

export interface VehCfg {
  kind: VehicleKind;
  rel: Rel;
  move: Move;
}

export type ArmDef = (typeof ARMS)[number];
/** Nhánh của một xe theo vị trí so với bạn (bạn đi vào từ nhánh `me`). */
export function armOfRel(list: readonly ArmDef[], me: ArmDef, rel: Rel): ArmDef | undefined {
  if (rel === "ban" || rel === "sau") return me;
  const want = me.angle + 180 + REL_DEG[rel];
  return list.find((a) => Math.abs(norm180(a.angle - want)) < 1);
}
/** Nhánh ra theo hướng đi (không có → hướng đó không đi được ở nút giao này). */
export function exitOfMove(list: readonly ArmDef[], from: ArmDef, move: Move): ArmDef | undefined {
  return list.find((b) => moveOfTurn(turnAngle(from.angle, b.angle)) === move);
}
/** Nhánh theo vị trí so với bạn (người điều khiển giao thông quay mặt về…). */
export function relOfArm(me: ArmDef, a: ArmDef): string {
  if (a.id === me.id) return "Mặt nhìn về phía bạn";
  const d = norm180(a.angle - (me.angle + 180));
  return Math.abs(d) < 1 ? "Mặt nhìn về phía trước bạn" : d > 0 ? "Mặt nhìn về bên trái bạn" : "Mặt nhìn về bên phải bạn";
}

/** Biển tự đặt cho xe đi vào từ nhánh `arm` theo cách điều khiển. */
export function autoSigns(kind: Kind, control: Control, main: Axis, arm: (typeof ARMS)[number]): string[] {
  if (kind === "vong-xuyen") return control === "co-bien" ? ["R.303"] : [];
  if (control !== "uu-tien" && control !== "dung-lai") return [];
  const isMain = kind === "nga-ba" ? arm.id !== "nam" : axisOfAngle(arm.angle) === main;
  if (!isMain) return [control === "dung-lai" ? "R.122" : "W.208"];
  if (kind === "nga-tu") return ["I.401"];
  // ngã ba: đường nhánh (Nam) ở bên phải xe đi từ Tây sang, bên trái xe đi từ Đông sang
  return [arm.id === "tay" ? "W.207b" : "W.207c"];
}

/** Toàn bộ lựa chọn của bảng dựng tình huống. */
export interface BuilderCfg {
  kind: Kind;
  control: Control;
  main: Axis;
  meRoad: "nhanh" | "chinh";
  officer: { pose: Officer["pose"]; facing: string };
  veh: VehCfg[];
}

export const armListOf = (kind: Kind): ArmDef[] => ARMS.filter((a) => kind !== "nga-ba" || a.id !== "bac");
/** Nhánh bạn đi vào: Nam; ngã ba đi trên đường chính → Tây. */
export const meArmOf = (kind: Kind, meRoad: BuilderCfg["meRoad"]): ArmDef =>
  ARMS.find((a) => a.id === (kind === "nga-ba" && meRoad === "chinh" ? "tay" : "nam"))!;

/** Màu đèn tại giây t (khoá chuỗi để cảnh chỉ dựng lại khi màu đổi). */
export function lightKeysAt(cfg: Pick<BuilderCfg, "kind" | "control">, t: number): { lightKey: string; arrowKey: string } {
  const cyc = cfg.control === "den" && cfg.kind === "nga-tu" ? cycleAt(t, "bn") : null;
  const arr = cfg.control === "den-mui-ten" && cfg.kind === "nga-tu" ? arrowCycleAt(t) : null;
  return { lightKey: cyc ? `${cyc.light.bn}|${cyc.light.dt}` : "", arrowKey: arr ? JSON.stringify(arr.arrows) : "" };
}

/** Bảng chọn → cảnh Thuật toán E. Xe chọn vị trí / hướng không có ở nút giao này bị bỏ qua (id giữ theo thứ tự dòng). */
export function buildScene(cfg: BuilderCfg, lightKey: string, arrowKey: string): Scene {
  const { kind, control, main, officer, veh } = cfg;
  const armList = armListOf(kind);
  const meArm = meArmOf(kind, cfg.meRoad);
  const vs: Vehicle[] = [];
  const count = new Map<string, number>();
  veh.forEach((v, i) => {
    const from = armOfRel(armList, meArm, v.rel);
    const to = from && exitOfMove(armList, from, v.move);
    if (!from || !to) return;
    const k = KINDS.find((x) => x.v === v.kind)!;
    const q = count.get(from.id) ?? 0;
    count.set(from.id, q + 1);
    vs.push({ id: `x${i + 1}`, kind: v.kind, label: `${k.t} (${LETTERS[i]})`, arm: from.id, exit: to.id, queue: q, ...(k.e ? { emergency: k.e } : {}) });
  });
  const [bnLight, dtLight] = lightKey ? lightKey.split("|") : ["", ""];
  const arrowsAll = arrowKey ? (JSON.parse(arrowKey) as ReturnType<typeof arrowCycleAt>["arrows"]) : null;
  const arms: Arm[] = armList.map((a) => {
    const signs = autoSigns(kind, control, main, a);
    const light = lightKey ? ((axisOfAngle(a.angle) === "bn" ? bnLight : dtLight) as Arm["light"]) : undefined;
    const arrows = arrowsAll ? arrowsAll[axisOfAngle(a.angle)] : undefined;
    return { id: a.id, angle: a.angle, ...(signs.length ? { signs } : {}), ...(light ? { light } : {}), ...(arrows ? { arrows } : {}) };
  });
  return {
    kind,
    ...(kind === "vong-xuyen" ? { ringSigned: control === "co-bien" } : {}),
    arms,
    vehicles: vs,
    ...(control === "nguoi" ? { officer: { pose: officer.pose, facing: ARMS.find((a) => a.id === officer.facing)!.angle } } : {}),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// TỰ SINH TÌNH HUỐNG
// ---------------------------------------------------------------------------------------------------------------------
export type Level = "de" | "vua" | "kho";
export const LEVELS: { v: Level; t: string }[] = [
  { v: "de", t: "Dễ" },
  { v: "vua", t: "Vừa" },
  { v: "kho", t: "Khó" },
];
/** Xe của học sinh (bạn): xe thô sơ hoặc xe hai bánh học sinh được đi (Luật 36 Điều 59 khoản 1 – đủ 16 tuổi xe gắn máy). */
const STUDENT_KINDS: readonly VehicleKind[] = ["xe-dap", "xe-dap-dien", "xe-may-dien", "xe-gan-may"];
const OTHER_KINDS: readonly VehicleKind[] = KINDS.filter((k) => !k.e).map((k) => k.v);
const EMERGENCY_KINDS: readonly VehicleKind[] = KINDS.filter((k) => k.e).map((k) => k.v);

export interface Generated {
  cfg: BuilderCfg;
  /** Giây của chu kỳ đèn (đèn dừng ở đúng lúc này để lời giải khớp). */
  t: number;
}

/** Mã tình huống ngắn để chia sẻ (6 ký tự, không lẫn 0/O, 1/l). */
export const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
export const isCode = (s: string | null | undefined): s is string => !!s && /^[a-z0-9]{4,12}$/.test(s);

function sampleOnce(seed: string, level: Level): Generated {
  const r = rngFor(seed, "dung-tinh-huong");
  const kind: Kind = r.pick(
    level === "de"
      ? (["nga-tu", "nga-tu", "nga-ba"] as const)
      : level === "vua"
        ? (["nga-tu", "nga-tu", "nga-ba", "vong-xuyen"] as const)
        : (["nga-tu", "nga-tu", "nga-ba", "vong-xuyen"] as const),
  );
  const ctlList = CONTROLS[kind].filter((c) => (level === "de" ? c.v !== "nguoi" && c.v !== "den-mui-ten" : level === "vua" ? c.v !== "nguoi" : true));
  const control = r.pick(ctlList).v;
  const main: Axis = r.pick(["bn", "dt"] as const);
  const meRoad = r.pick(["nhanh", "chinh"] as const);
  const armList = armListOf(kind);
  const meArm = meArmOf(kind, meRoad);
  const officer = { pose: r.pick(["a", "b", "c"] as const), facing: r.pick(armList).id };
  const n = level === "de" ? 2 : level === "vua" ? 3 + r.int(2) : 4 + r.int(3);
  const rels = (["trai", "phai", "truoc"] as const).filter((x) => armOfRel(armList, meArm, x));
  const order = r.shuffle(rels);
  const moveOf = (rel: Rel): Move => {
    const from = armOfRel(armList, meArm, rel)!;
    const ok = (["thang", "thang", "trai", "phai", "quay-dau"] as const).filter((m) => exitOfMove(armList, from, m) && (m !== "quay-dau" || level !== "de"));
    return r.pick(ok.length ? ok : MOVES.filter((m) => exitOfMove(armList, from, m.v)).map((m) => m.v));
  };
  const veh: VehCfg[] = [{ kind: r.pick(STUDENT_KINDS), rel: "ban", move: moveOf("ban") }];
  const emergencyAt = level === "kho" && r.next() < 0.45 ? 1 + r.int(n - 1) : -1;
  for (let i = 1; i < n; i++) {
    // trước hết mỗi phía một xe; hết phía mới thêm xe xếp sau (cùng phía hoặc sau lưng bạn)
    const rel: Rel = i - 1 < order.length ? order[i - 1] : r.next() < 0.3 ? "sau" : r.pick(rels);
    veh.push({ kind: i === emergencyAt ? r.pick(EMERGENCY_KINDS) : r.pick(OTHER_KINDS), rel, move: moveOf(rel) });
  }
  const t = control === "den" ? r.int(PERIOD * 2) / 2 : control === "den-mui-ten" ? r.int(ARROW_PERIOD * 2) / 2 : 0;
  return { cfg: { kind, control, main, meRoad, officer, veh }, t };
}

/** Sinh một tình huống luật GIẢI ĐƯỢC (thứ tự rõ ràng) từ mã + độ khó; cùng mã + độ khó → cùng tình huống. */
export function generateSituation(code: string, level: Level): Generated {
  let last: Generated | null = null;
  for (let k = 0; k < 60; k++) {
    const g = sampleOnce(`${level}:${code}:${k}`, level);
    last = g;
    const { lightKey, arrowKey } = lightKeysAt(g.cfg, g.t);
    const scene = buildScene(g.cfg, lightKey, arrowKey);
    if (scene.vehicles.length !== g.cfg.veh.length) continue;
    const sol = solve(scene);
    // có ít nhất một chỗ phải nhường thật (không chỉ xếp hàng) thì mới đáng hỏi
    if (sol.status === "ok" && sol.layers.length > 0 && (sol.edges.some((e) => e.rule !== "HANG-CHO") || sol.waiting.length > 0)) return g;
  }
  return last!;
}
