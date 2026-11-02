// Trò "Ghép biển – ghép xe": sinh câu hỏi từ bảng SIGN_RULES (biển nào cấm xe nào – theo ý nghĩa biển QCVN 41) và màu đèn xe
// ưu tiên (Luật 36 Điều 27 khoản 3). Mỗi câu đúng MỘT đáp án: phương án nhiễu lấy từ nhóm ngược lại của cùng một biển / màu đèn.
import { ROAD_VEHICLES, SIGN_RULES, type PriorityLight, type RoadVehicleId } from "@/content/roadVehicles";
import type { SignCode } from "@/signs/qcvn41";

export type QuizRound =
  | { kind: "sign-to-vehicle"; sign: SignCode; ask: "cam" | "khong-cam" | "dung-do"; options: RoadVehicleId[]; answer: RoadVehicleId }
  | { kind: "vehicle-to-sign"; vehicle: RoadVehicleId; options: SignCode[]; answer: SignCode }
  | { kind: "light-to-vehicle"; light: PriorityLight; options: RoadVehicleId[]; answer: RoadVehicleId };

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

function signToVehicle(rnd: () => number): QuizRound {
  const r = pick(SIGN_RULES, rnd);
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

function vehicleToSign(rnd: () => number): QuizRound {
  const bans = SIGN_RULES.filter((r) => r.ban);
  const vehicles = [...new Set(bans.flatMap((r) => r.yes))].filter((v) => bans.filter((r) => r.no.includes(v)).length >= 2);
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

function lightToVehicle(rnd: () => number): QuizRound {
  const light: PriorityLight = rnd() < 0.5 ? "do" : "xanh-do";
  const right = pick(
    ROAD_VEHICLES.filter((v) => v.light === light),
    rnd,
  ).id;
  const other = ROAD_VEHICLES.filter((v) => v.light !== light && (v.light || v.group === "o-to"));
  const wrong = sample(other, 2, rnd).map((v) => v.id);
  return { kind: "light-to-vehicle", light, options: shuffle([right, ...wrong], rnd), answer: right };
}

/** Một lượt chơi: n câu, xen kẽ ba dạng. */
export function makeQuiz(n: number, rnd: () => number = Math.random): QuizRound[] {
  const makers = [signToVehicle, vehicleToSign, signToVehicle, lightToVehicle];
  return Array.from({ length: n }, (_, i) => makers[i % makers.length](rnd));
}
