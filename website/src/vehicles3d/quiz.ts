// Trò "Ghép biển – ghép xe": sinh câu hỏi từ bảng biển – xe (biển nào cấm xe nào – theo ý nghĩa biển QCVN 41) và màu đèn xe
// ưu tiên (Luật 36 Điều 27 khoản 3). Mỗi câu đúng MỘT đáp án: phương án nhiễu lấy từ nhóm ngược lại của cùng một biển / màu đèn.
// Danh sách xe và bảng biển – xe truyền vào (database ghi đè bản trong code – migration 042).
import { ROAD_VEHICLES, SIGN_RULES, type PriorityLight, type RoadVehicle, type SignRule } from "@/content/roadVehicles";
import type { SignCode } from "@/signs/qcvn41";

export type QuizRound =
  | { kind: "sign-to-vehicle"; sign: SignCode; ask: "cam" | "khong-cam" | "dung-do"; options: string[]; answer: string }
  | { kind: "vehicle-to-sign"; vehicle: string; options: SignCode[]; answer: SignCode }
  | { kind: "light-to-vehicle"; light: PriorityLight; options: string[]; answer: string };

export interface QuizContent {
  vehicles: readonly RoadVehicle[];
  rules: readonly SignRule[];
}

const CODE_CONTENT: QuizContent = { vehicles: ROAD_VEHICLES, rules: SIGN_RULES };

function pick<T>(a: readonly T[], rnd: () => number): T {
  return a[Math.floor(rnd() * a.length)];
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sample<T>(a: readonly T[], n: number, rnd: () => number): T[] {
  return shuffle([...a], rnd).slice(0, n);
}

/** Bảng biển – xe chỉ giữ xe đang hiện và biển còn đủ phương án (≥ 1 xe đúng, ≥ 2 xe nhiễu). */
function usable(c: QuizContent): readonly SignRule[] {
  const ids = new Set(c.vehicles.map((v) => v.id));
  return c.rules
    .map((r) => ({ ...r, yes: r.yes.filter((v) => ids.has(v)), no: r.no.filter((v) => ids.has(v)) }))
    .filter((r) => r.yes.length >= 1 && r.no.length >= 2);
}

function signToVehicle(rules: readonly SignRule[], rnd: () => number): QuizRound {
  const r = pick(rules, rnd);
  // biển chỉ dẫn: "xe nào dừng đón trả khách ở đây"; biển cấm: hỏi "bị cấm" hoặc (khi đủ xe bị cấm) "không bị cấm"
  const flip = r.ban && r.yes.length >= 2 && rnd() < 0.4;
  const right = flip ? pick(r.no, rnd) : pick(r.yes, rnd);
  const wrong = sample(flip ? r.yes : r.no, 2, rnd);
  return {
    kind: "sign-to-vehicle",
    sign: r.sign,
    ask: !r.ban ? "dung-do" : flip ? "khong-cam" : "cam",
    options: shuffle([right, ...wrong], rnd),
    answer: right,
  };
}

function vehicleToSign(rules: readonly SignRule[], rnd: () => number): QuizRound | null {
  const bans = rules.filter((r) => r.ban);
  const vehicles = [...new Set(bans.flatMap((r) => r.yes))].filter((v) => bans.filter((r) => r.no.includes(v)).length >= 2);
  if (vehicles.length === 0) return null;
  const v = pick(vehicles, rnd);
  const right = pick(
    bans.filter((r) => r.yes.includes(v)),
    rnd,
  ).sign;
  const wrong = sample(
    bans.filter((r) => r.no.includes(v)),
    2,
    rnd,
  ).map((r) => r.sign);
  return { kind: "vehicle-to-sign", vehicle: v, options: shuffle([right, ...wrong], rnd), answer: right };
}

function lightToVehicle(vehicles: readonly RoadVehicle[], rnd: () => number): QuizRound | null {
  const lights = (["do", "xanh-do"] as const).filter((l) => vehicles.some((v) => v.light === l));
  if (lights.length === 0) return null;
  const light = pick(lights, rnd);
  const other = vehicles.filter((v) => v.light !== light && (v.light || v.group === "o-to"));
  if (other.length < 2) return null;
  const right = pick(
    vehicles.filter((v) => v.light === light),
    rnd,
  ).id;
  const wrong = sample(other, 2, rnd).map((v) => v.id);
  return { kind: "light-to-vehicle", light, options: shuffle([right, ...wrong], rnd), answer: right };
}

/** Một lượt chơi: n câu, xen kẽ ba dạng (dạng nào thiếu dữ liệu thì thay bằng dạng biển → xe). */
export function makeQuiz(n: number, content: QuizContent = CODE_CONTENT, rnd: () => number = Math.random): QuizRound[] {
  const rules = usable(content);
  if (rules.length === 0) return [];
  const out: QuizRound[] = [];
  for (let i = 0; i < n; i++) {
    const k = i % 4;
    const q = k === 1 ? vehicleToSign(rules, rnd) : k === 3 ? lightToVehicle(content.vehicles, rnd) : null;
    out.push(q ?? signToVehicle(rules, rnd));
  }
  return out;
}
