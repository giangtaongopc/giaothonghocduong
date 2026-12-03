/**
 * Đoạn chạy xe gắn máy trên làn xe phía Tây Nguyễn Huệ (03/12/2026, chủ dự án yêu cầu "thêm đoạn đường cho xe chạy ngoài
 * phố đi bộ"). Thuần TypeScript, test motoRide.test.ts – React/Three chỉ gửi đầu vào và vẽ.
 *
 * Bài học (theo trích dẫn đã đối chiếu trong src/content/law36.ts – Luật Trật tự, an toàn giao thông đường bộ 2024):
 *  - rời lề vào làn: nhìn gương (quan sát phía sau), bật xi nhan TRÁI, chờ xe phía sau qua (Điều 15 khoản 2);
 *  - chuyển làn phải có tín hiệu báo trước (Điều 13 khoản 2); đã vào làn thì tắt xi nhan (nhắc, không trừ);
 *  - dừng trước vạch khi đèn đỏ (Điều 10 khoản 1 – chấp hành báo hiệu đường bộ);
 *  - đường một chiều: không quay đầu, không đi ngược chiều (Điều 15 khoản 4);
 *  - tấp vào lề tại điểm dừng: nhìn gương, bật xi nhan PHẢI.
 * Tốc độ, gia tốc là nhịp gameplay, không phải số đo hay giới hạn theo luật.
 *
 * Xe đạp / xe đạp điện (04/12/2026, chủ dự án "việc B"): cùng đoạn đường, cùng bài học, khác ở chỗ là XE THÔ SƠ
 * (Điều 34 khoản 2 điểm a, b – xe đạp máy gồm cả xe đạp điện):
 *  - không có đèn báo rẽ → báo rẽ BẰNG TAY, giữ liên tục trong quá trình chuyển hướng (Điều 15 khoản 2);
 *  - không có gương → ngoái lại quan sát phía sau trước khi chuyển hướng (Điều 15 khoản 2: "phải quan sát");
 *  - đường một chiều có vạch phân làn: xe thô sơ phải đi làn bên phải trong cùng (Điều 13 khoản 3) – vào làn giữa là lỗi.
 */
import { LAW36 } from "@/content/law36";
import type { V2Actor, V2Input } from "../walkSim";
import type { SignalSide } from "../character/riderGestures";
import { RIDE, laneU, rideBounds, xFromU, type Bounds } from "./slice";
import { streetSafety, type CarLight, type StreetVehicle } from "./streetTraffic";

/** Loại xe của đoạn chạy trên làn. */
export type RideVehicle = "moto" | "bike" | "ebike";
export const isPrimitive = (v: RideVehicle) => v !== "moto";

export const MOTO = {
  /** m/s (~25 km/h) – nhịp gameplay */
  maxSpeed: 7,
  accel: 2.6,
  brake: 6,
  /** rad/s khi đủ tốc độ; chạy chậm thì đánh lái được ít hơn */
  turnRate: 1.25,
  /** tốc độ tự trả lái về dọc làn (1/s) */
  selfAlign: 1.6,
} as const;

export interface RideProfile {
  maxSpeed: number;
  accel: number;
  brake: number;
  turnRate: number;
  selfAlign: number;
}

/** Nhịp gameplay từng loại xe (m/s). Xe đạp điện: động cơ trợ lực ngắt ở 25 km/h (Điều 34 khoản 2 điểm b) – ở đây chạy chậm hơn. */
export const RIDE_PROFILES: Record<RideVehicle, RideProfile> = {
  moto: MOTO,
  bike: { maxSpeed: 4.2, accel: 1.5, brake: 5, turnRate: 1.35, selfAlign: 1.6 },
  ebike: { maxSpeed: 5.4, accel: 2, brake: 5.5, turnRate: 1.3, selfAlign: 1.6 },
};

/** Hướng chạy đúng chiều của làn (−Z). Nhân vật nhìn (sin heading, cos heading). */
export const RIDE_HEADING = Math.PI;

/** Các vùng ngang: 0 = sát lề (mép ngoài), 1 = làn sát lề, 2 = làn giữa, 3 = làn sát phố đi bộ. */
export const ZONE_EDGES = [3.85, 1.65, -1.65] as const;
const HYST = 0.3;
/** Dừng trong vòng vàng với u ≥ giá trị này là "sát lề" (bánh xe cách mép đường ≤ ~1,35 m). */
export const CURB_DONE_U = 3.6;

export type MotoFault =
  "merge_no_signal" | "merge_no_mirror" | "merge_unsafe" | "lane_no_signal" | "red_light" | "wrong_way" | "collision" | "pullover_no_signal" | "primitive_lane";

const cite = (k: keyof typeof LAW36) => `Luật TTATGTĐB 2024, ${LAW36[k].article} ${LAW36[k].clause}`;

export const FAULT_TEXT: Record<MotoFault, string> = {
  merge_no_signal: `Rời lề vào làn mà chưa bật xi nhan trái – phải có tín hiệu báo hướng trước khi chuyển hướng (${cite("D15_K2")}).`,
  merge_no_mirror: `Vào làn mà chưa quan sát phía sau – nhìn gương trước, bảo đảm khoảng cách với xe phía sau (${cite("D15_K2")}).`,
  merge_unsafe: `Có xe phía sau đang tới gần – chờ xe qua rồi mới vào làn (${cite("D15_K2")}).`,
  lane_no_signal: `Chuyển làn phải có tín hiệu báo trước (${cite("D13_K2")}).`,
  red_light: `Vượt vạch dừng khi đèn đỏ – phải chấp hành báo hiệu đường bộ (${cite("D10_K1")}).`,
  wrong_way: `Đường một chiều: không quay đầu, không đi ngược chiều (${cite("D15_K4")}).`,
  collision: `Va chạm xe khác – giảm tốc độ, giữ khoảng cách phù hợp mật độ giao thông (${cite("D12_K2")}).`,
  pullover_no_signal: `Tấp vào lề mà chưa bật xi nhan phải – phải có tín hiệu báo hướng (${cite("D15_K2")}).`,
  primitive_lane: `Xe thô sơ phải đi trên làn đường bên phải trong cùng (${cite("D13_K3")}).`,
};

/** Lời giải thích lỗi cho xe thô sơ (xe đạp, xe đạp điện): báo rẽ bằng tay, ngoái nhìn phía sau – không có xi nhan, gương. */
const FAULT_TEXT_PRIMITIVE: Record<MotoFault, string> = {
  ...FAULT_TEXT,
  merge_no_signal: `Rời lề vào làn mà chưa giơ tay trái báo rẽ – xe thô sơ không có đèn báo rẽ phải có tín hiệu bằng tay theo hướng rẽ (${cite("D15_K2")}).`,
  merge_no_mirror: `Vào làn mà chưa ngoái lại quan sát phía sau – phải quan sát, bảo đảm khoảng cách với xe phía sau (${cite("D15_K2")}).`,
  lane_no_signal: `Chuyển làn phải có tín hiệu báo trước – xe thô sơ báo bằng tay (${cite("D13_K2")}).`,
  collision: `Va chạm xe khác – đi chậm, giữ khoảng cách, đi sát làn bên phải (${cite("D12_K2")}).`,
  pullover_no_signal: `Tấp vào lề mà chưa giơ tay phải báo rẽ – tín hiệu bằng tay phải giữ liên tục khi chuyển hướng (${cite("D15_K2")}).`,
};

export function faultText(f: MotoFault, vehicle: RideVehicle): string {
  return (isPrimitive(vehicle) ? FAULT_TEXT_PRIMITIVE : FAULT_TEXT)[f];
}

export type RideStage = "merge" | "ride" | "pullover" | "done";

export interface MotoRideState {
  vehicle: RideVehicle;
  stage: RideStage;
  time: number;
  /** xi nhan đang bật (người chơi bật/tắt; không tự tắt – như xe thật) */
  blinker: SignalSide | null;
  zone: number;
  /** thời điểm (giây mô phỏng) nhìn gương gần nhất */
  mirrorAt: number;
  faults: MotoFault[];
  /** thời điểm chuyển vùng gần nhất, để nhắc tắt xi nhan */
  zoneChangedAt: number;
  blinkerReminded: boolean;
  passedStop: boolean;
  wrongWayFor: number;
  colliding: boolean;
  /** đã nhắc "nhích sát lề" khi đang đứng trong vòng vàng */
  curbReminded: boolean;
}

export function zoneOf(u: number, prev?: number): number {
  const raw = u > ZONE_EDGES[0] ? 0 : u > ZONE_EDGES[1] ? 1 : u > ZONE_EDGES[2] ? 2 : 3;
  if (prev === undefined || raw === prev) return raw;
  // trễ: chỉ đổi vùng khi đã qua vạch ranh giới HYST m
  const edge = ZONE_EDGES[Math.min(raw, prev)];
  return Math.abs(u - edge) >= HYST ? raw : prev;
}

/** Chuyển vùng ngang theo chiều nào là rẽ trái / phải khi chạy đúng chiều (−Z): vào trong (u giảm) = trái. */
export function sideForZoneChange(from: number, to: number): SignalSide {
  return to > from ? "left" : "right";
}

export function createMotoRide(vehicle: RideVehicle = "moto"): MotoRideState {
  return {
    vehicle,
    stage: "merge",
    time: 0,
    blinker: null,
    zone: 0,
    mirrorAt: -Infinity,
    faults: [],
    zoneChangedAt: -Infinity,
    blinkerReminded: false,
    passedStop: false,
    wrongWayFor: 0,
    colliding: false,
    curbReminded: false,
  };
}

export function rideStartActor(): V2Actor {
  return { x: xFromU(RIDE.start.u), z: RIDE.start.z, heading: RIDE_HEADING, speed: 0 };
}

/** Di chuyển xe gắn máy: tăng/giảm tốc mượt, không lùi; đánh lái theo tốc độ. */
export function stepMoto(actor: V2Actor, input: V2Input, dt: number, bounds: Bounds = rideBounds(), P: RideProfile = MOTO): void {
  const step = Math.max(0, Math.min(dt, 0.1));
  const fwd = Math.max(-1, Math.min(1, input.forward));
  const target = Math.max(0, fwd) * P.maxSpeed;
  if (fwd < 0) actor.speed = Math.max(0, actor.speed - P.brake * step);
  else if (target > actor.speed) actor.speed = Math.min(target, actor.speed + P.accel * step);
  else actor.speed = Math.max(target, actor.speed - P.accel * 0.8 * step); // thả ga: giảm dần
  const k = Math.min(1, 0.35 + actor.speed / 3);
  const turn = Math.max(-1, Math.min(1, input.turn));
  actor.heading += turn * P.turnRate * k * step;
  // tay lái tự trả: thả phím rẽ khi đang chạy thì hướng xe dần về dọc làn (chỉ khi lệch < ~30°; quay đầu vẫn được)
  if (Math.abs(turn) < 0.1 && actor.speed > 0.8) {
    const off = Math.atan2(Math.sin(actor.heading - RIDE_HEADING), Math.cos(actor.heading - RIDE_HEADING));
    if (Math.abs(off) < 0.55) actor.heading -= off * Math.min(1, P.selfAlign * step);
  }
  const nx = actor.x + Math.sin(actor.heading) * actor.speed * step;
  const nz = actor.z + Math.cos(actor.heading) * actor.speed * step;
  const cx = Math.max(bounds.x0, Math.min(bounds.x1, nx));
  const cz = Math.max(bounds.z0, Math.min(bounds.z1, nz));
  if (cx !== nx || cz !== nz) actor.speed = Math.min(actor.speed, 1.5); // chạm mép: chậm lại
  actor.x = cx;
  actor.z = cz;
}

export interface RearView {
  /** xe gần nhất phía sau (≤ 30 m) ở vùng đang muốn vào / đang đi */
  vehicle: StreetVehicle | null;
  distance: number;
  /** đang tới gần và gần (không nên vào làn) */
  danger: boolean;
}

const KIND_VI: Record<StreetVehicle["kind"], string> = { motorbike: "xe máy", car: "ô tô", bus: "xe buýt" };

/** Nhìn gương: xe phía sau trong 30 m, lệch ngang ≤ 3,3 m về phía làn kế bên theo xi nhan (hoặc làn đang đi). */
export function rearView(actor: V2Actor, vehicles: readonly StreetVehicle[], blinker: SignalSide | null): RearView {
  const u = laneU(actor.x);
  // làn muốn vào: xi nhan trái = vào trong (u giảm), phải = ra ngoài
  const uTarget = blinker === "left" ? Math.max(-3.3, u - 2.2) : blinker === "right" ? Math.min(4.6, u + 2.2) : u;
  let best: StreetVehicle | null = null;
  let bestD = Infinity;
  for (const v of vehicles) {
    const behind = v.z - v.length / 2 - actor.z; // xe chạy −Z: phía sau = z lớn hơn
    if (behind < -1 || behind > 30) continue;
    const du = Math.abs(laneU(v.x) - (u + uTarget) / 2);
    if (du > 2.6 && Math.abs(laneU(v.x) - uTarget) > 1.8) continue;
    if (behind < bestD) {
      bestD = behind;
      best = v;
    }
  }
  const danger = !!best && (bestD < 6 || (best.speed > 1 && bestD / Math.max(best.speed, 0.1) < 2.5));
  return { vehicle: best, distance: Math.max(0, bestD), danger };
}

export function rearViewText(r: RearView, vehicle: RideVehicle = "moto"): string {
  const how = isPrimitive(vehicle) ? "Ngoái nhìn sau" : "Gương";
  if (!r.vehicle) return `${how}: phía sau thông thoáng.`;
  const d = Math.round(r.distance);
  return r.danger
    ? `${how}: có ${KIND_VI[r.vehicle.kind]} cách khoảng ${d} m phía sau đang tới – chờ xe qua.`
    : `${how}: có ${KIND_VI[r.vehicle.kind]} cách khoảng ${d} m phía sau – còn đủ khoảng cách.`;
}

/** Nhìn gương (nút / phím G): ghi lại thời điểm quan sát. */
export function checkMirror(s: MotoRideState, actor: V2Actor, vehicles: readonly StreetVehicle[]): RearView {
  s.mirrorAt = s.time;
  return rearView(actor, vehicles, s.blinker);
}

/** Nhìn gương còn "mới" trong khoảng này trước khi chuyển hướng (giây). */
export const MIRROR_FRESH_SECONDS = 8;

export function inDestination(actor: Pick<V2Actor, "x" | "z">): boolean {
  return Math.hypot(actor.x - xFromU(RIDE.destination.u), actor.z - RIDE.destination.z) <= RIDE.destination.radius;
}

export interface RideEvent {
  kind: "fault" | "hint" | "done";
  fault?: MotoFault;
  text: string;
}

function addFault(s: MotoRideState, f: MotoFault, out: RideEvent[]): void {
  if (!s.faults.includes(f)) s.faults.push(f);
  out.push({ kind: "fault", fault: f, text: faultText(f, s.vehicle) });
}

/** Lời nhắc theo loại xe (xe gắn máy: xi nhan, gương · xe thô sơ: tay báo rẽ, ngoái nhìn sau). */
function hint(s: MotoRideState, key: "merged" | "signal_off" | "pullover"): string {
  const prim = isPrimitive(s.vehicle);
  if (key === "merged")
    return prim
      ? "Đã vào làn. Hạ tay, giữ hai tay lái, đi làn bên phải trong cùng; quan sát đèn tín hiệu phía trước."
      : "Đã vào làn. Tắt xi nhan, giữ làn, quan sát đèn tín hiệu phía trước.";
  if (key === "signal_off")
    return prim ? "Đã chuyển hướng xong – hạ tay báo rẽ, giữ hai tay lái." : "Đã chuyển hướng xong – tắt xi nhan để người khác không hiểu nhầm.";
  return prim
    ? "Phía trước là điểm dừng (vòng vàng sát lề phải): ngoái nhìn sau, giơ tay phải báo rẽ rồi tấp vào."
    : "Phía trước là điểm dừng (vòng vàng sát lề phải): nhìn gương, bật xi nhan phải rồi tấp vào.";
}

/**
 * Một bước kiểm tra bài học. Gọi SAU stepMoto (vị trí mới) với vị trí trước đó `prev`; `light` = đèn xe tại vạch dừng thứ hai
 * (routeLightAt theo đồng hồ dòng xe). Trả về các sự kiện để giao diện hiện thông báo.
 */
export function stepMotoRide(
  s: MotoRideState,
  prev: Pick<V2Actor, "x" | "z">,
  actor: V2Actor,
  vehicles: readonly StreetVehicle[],
  dt: number,
  light: CarLight,
): RideEvent[] {
  const out: RideEvent[] = [];
  if (s.stage === "done") return out;
  const step = Math.max(0, Math.min(dt, 0.1));
  s.time += step;
  const zone = zoneOf(laneU(actor.x), s.zone);
  if (zone !== s.zone) {
    const need = sideForZoneChange(s.zone, zone);
    if (s.zone === 0) {
      // rời lề vào làn
      if (s.blinker !== "left") addFault(s, "merge_no_signal", out);
      if (s.time - s.mirrorAt > MIRROR_FRESH_SECONDS) addFault(s, "merge_no_mirror", out);
      if (rearView({ ...actor, x: xFromU(RIDE.start.u) }, vehicles, "left").danger) addFault(s, "merge_unsafe", out);
      if (s.stage === "merge") {
        s.stage = "ride";
        out.push({ kind: "hint", text: hint(s, "merged") });
      }
    } else if (zone === 0) {
      if (s.blinker !== "right") addFault(s, "pullover_no_signal", out);
    } else if (isPrimitive(s.vehicle) && zone >= 2) {
      // xe thô sơ: phải đi làn bên phải trong cùng (Điều 13 khoản 3) – vào làn giữa là lỗi dù có báo rẽ
      addFault(s, "primitive_lane", out);
    } else if (s.blinker !== need) addFault(s, "lane_no_signal", out);
    s.zone = zone;
    s.zoneChangedAt = s.time;
    s.blinkerReminded = false;
  }
  // xi nhan còn bật sau khi đã chuyển xong (4 s) – nhắc tắt
  if (s.blinker && s.zone !== 0 && s.time - s.zoneChangedAt > 4 && !s.blinkerReminded && s.stage !== "merge") {
    s.blinkerReminded = true;
    out.push({ kind: "hint", text: hint(s, "signal_off") });
  }
  // vạch dừng đèn thứ hai
  if (!s.passedStop && prev.z > RIDE.stopLineZ && actor.z <= RIDE.stopLineZ) {
    s.passedStop = true;
    if (light === "red") addFault(s, "red_light", out);
  }
  // đi ngược chiều: hướng có thành phần +Z rõ rệt khi đang chạy
  if (Math.cos(actor.heading) > 0.5 && actor.speed > 0.8) {
    s.wrongWayFor += step;
    if (s.wrongWayFor > 0.8 && !s.faults.includes("wrong_way")) addFault(s, "wrong_way", out);
  } else s.wrongWayFor = 0;
  // va chạm
  const hit = streetSafety(actor.x, actor.z, vehicles) === "collision";
  if (hit && !s.colliding) addFault(s, "collision", out);
  s.colliding = hit;
  // qua đèn thì chuyển sang phần tấp vào lề
  if (s.stage === "ride" && actor.z < RIDE.stopLineZ - 6) {
    s.stage = "pullover";
    out.push({ kind: "hint", text: hint(s, "pullover") });
  }
  if (s.stage === "pullover" && actor.speed < 0.3 && inDestination(actor)) {
    const u = laneU(actor.x);
    if (s.zone === 0 || u >= CURB_DONE_U) {
      // dừng sát lề (chưa qua hẳn vạch trễ của vùng lề vẫn tính) – vẫn phải có xi nhan phải khi tấp vào
      if (s.zone !== 0 && s.blinker !== "right") addFault(s, "pullover_no_signal", out);
      s.stage = "done";
      out.push({ kind: "done", text: "Đã dừng xe sát lề tại điểm dừng." });
    } else if (!s.curbReminded) {
      s.curbReminded = true;
      out.push({ kind: "hint", text: "Còn cách lề xa – nhích sát lề phải trong vòng vàng rồi dừng hẳn." });
    }
  } else if (actor.speed > 0.5) s.curbReminded = false;
  return out;
}
