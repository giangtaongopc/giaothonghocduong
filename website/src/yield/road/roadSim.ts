// "LUẬT CHẠY ĐƯỢC" GĐ5 – ĐOẠN ĐƯỜNG CÓ TÌNH HUỐNG (TypeScript thuần, không React/Three, không ngẫu nhiên: cùng cảnh →
// cùng kết quả). Một đoạn đường thẳng hai chiều (Đông – Tây), mỗi cảnh một tình huống:
//  - "truong-hoc": khu vực trường học (biển W.225 "Trẻ em"), vạch người đi bộ, học sinh qua đường vào cổng trường (phía
//    Bắc) → xe chậm lại, dừng nhường.
//  - "cong-truong": đoạn đang thi công (biển W.227 "Công trường") chắn làn đi Đông → xe có chướng ngại vật phía trước dừng
//    chờ xe ngược chiều đi qua rồi mới tránh sang phần đường bên trái.
//  - "dam-chay": xe chữa cháy bật đèn, còi ưu tiên chạy tới đám cháy → các xe giảm tốc, đi sát lề phải, không vượt.
// Mỗi cảnh có một "điều đổi khác" (không có học sinh / không có xe ngược chiều / xe chữa cháy không bật tín hiệu) để thấy
// luật thay đổi cách xe chạy. Mỗi lúc xe chậm lại / dừng / tránh đều ghi lý do + mã khoản luật (danh mục law36Rules.json).
// Toạ độ bản đồ: x Đông, y Bắc (m); xe: (x, y) là CẢN TRƯỚC, h là hướng đi (rad, 0 = Đông). Người đi bộ: (x, y) là chỗ đứng.
// Số đo (bề rộng làn, tốc độ, khoảng cách) là số minh hoạ của cảnh, không phải quy định.
import type { VehicleKind } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import type { SignCode } from "@/signs/qcvn41";
import { signAhead, type SignSpot } from "@/signs/place";
import { lengthOf, widthOf } from "../sim/geo";

export type RoadCase = "truong-hoc" | "cong-truong" | "dam-chay";
export const ROAD_CASES: readonly RoadCase[] = ["truong-hoc", "cong-truong", "dam-chay"];

/** Nửa bề rộng mặt đường (2 làn × 3,5 m); vỉa hè từ đây ra tới SIDEWALK. */
export const ROAD_HALF = 3.5;
export const SIDEWALK = 7;
export const ROAD_END = 95;
const LANE = 1.75;
const BIKE = 2.6;

export interface RoadActor {
  id: string;
  /** Loại xe, hoặc "hoc-sinh" (người đi bộ). */
  kind: VehicleKind | "hoc-sinh";
  /** Chữ trên bong bóng. */
  tag: string;
  /** +1 đi về Đông, −1 đi về Tây (người đi bộ: 0). */
  dir: 1 | -1 | 0;
  len: number;
  width: number;
}

export interface RoadPose {
  x: number;
  y: number;
  h: number;
  v: number;
}

export type NoteCode =
  | "cham-khu-truong"
  | "dung-nhuong-di-bo"
  | "khong-vuot"
  | "qua-duong"
  | "cham-cong-truong"
  | "cho-xe-nguoc-chieu"
  | "tranh-cong-trinh"
  | "giu-ben-phai"
  | "theo-sau"
  | "nhuong-uu-tien"
  | "xe-uu-tien"
  | "do-xe-chua-chay"
  | "khong-tin-hieu";

export interface RoadNote {
  id: string;
  code: NoteCode;
  from: number;
  to: number;
  /** Mã khoản luật (law36Rules.json). */
  laws: readonly string[];
}

export interface RoadResult {
  case: RoadCase;
  contrast: boolean;
  dt: number;
  duration: number;
  actors: RoadActor[];
  /** Mỗi người / xe một dãy tư thế, bước dt. */
  frames: Record<string, RoadPose[]>;
  notes: RoadNote[];
  /** Lúc đáng dừng lại xem (một người / xe bắt đầu làm điều luật bắt). */
  moments: number[];
}

/** Những thứ vẽ trên đường (không đổi theo thời gian). */
export interface RoadLayout {
  signs: SignSpot[];
  /** Vạch người đi bộ qua đường: x từ … tới. */
  crosswalk?: [number, number];
  /** Trường học bên phía Bắc đường: tâm x. */
  schoolX?: number;
  /** Đoạn thi công chắn làn đi Đông: x từ … tới (rào + cọc tiêu vát từ taper). */
  works?: { from: number; to: number; taper: number };
  /** Đám cháy (nhà bên phía Nam). */
  fire?: { x: number; y: number };
  /** Khu vực phải đi chậm (theo biển). */
  zone?: [number, number];
}

const signEast = (code: SignCode, x: number): SignSpot => signAhead([code], x, -LANE, 0, 3.6);
const signWest = (code: SignCode, x: number): SignSpot => signAhead([code], x, LANE, Math.PI, 3.6);

export function layoutOf(c: RoadCase): RoadLayout {
  switch (c) {
    case "truong-hoc":
      return { signs: [signEast("W.225", -42), signWest("W.225", 42)], crosswalk: [-2.5, 2.5], schoolX: -2, zone: [-42, 42] };
    case "cong-truong":
      return { signs: [signEast("W.227", -48), signWest("W.227", 48)], works: { from: -6, to: 10, taper: 7 }, zone: [-48, 48] };
    case "dam-chay":
      return { signs: [], fire: { x: 65, y: -12 } };
  }
}

/** Căn cứ của từng việc (mã khoản trong danh mục law36Rules.json – nguyên văn Luật 36/2024, đã áp Luật 118/2025). */
const LAWS: Record<RoadCase, Partial<Record<NoteCode, readonly string[]>>> = {
  "truong-hoc": {
    "cham-khu-truong": ["D12_K3_E", "D12_K3_A"],
    "dung-nhuong-di-bo": ["D12_K3_A", "D14_K6_I"],
    "khong-vuot": ["D14_K6_H", "D14_K6_I"],
    "qua-duong": ["D30_K1_B"],
  },
  "cong-truong": {
    "cham-cong-truong": ["D12_K3_E", "D12_K3_B"],
    "cho-xe-nguoc-chieu": ["D17_K2_C"],
    "tranh-cong-trinh": ["D17_K2_C", "D12_K3_B"],
    "giu-ben-phai": ["D17_K1", "D12_K3_E"],
    "theo-sau": [],
  },
  "dam-chay": {
    "nhuong-uu-tien": ["D27_K5", "D12_K3_L"],
    "khong-vuot": ["D14_K6_G"],
    "xe-uu-tien": ["D27_K3_A", "D27_K4"],
    "do-xe-chua-chay": [],
    "khong-tin-hieu": ["D27_K3_A", "D27_K5"],
  },
};

/** Biển QCVN 41 của cảnh (để trích ý nghĩa biển). */
export const CASE_SIGN: Record<RoadCase, SignCode | null> = { "truong-hoc": "W.225", "cong-truong": "W.227", "dam-chay": null };

interface Spec {
  id: string;
  kind: VehicleKind;
  tag: string;
  dir: 1 | -1;
  x: number;
  y: number;
  v: number;
}

interface Ped {
  id: string;
  x: number;
  /** Lúc bước xuống lòng đường. */
  t0: number;
}

function specsOf(c: RoadCase, contrast: boolean): { cars: Spec[]; peds: Ped[] } {
  switch (c) {
    case "truong-hoc":
      return {
        cars: [
          { id: "A", kind: "xe-gan-may", tag: "A", dir: 1, x: -62, y: -BIKE, v: 9 },
          { id: "B", kind: "xe-con", tag: "B", dir: 1, x: -76, y: -LANE, v: 10 },
          { id: "C", kind: "xe-buyt", tag: "C", dir: -1, x: 72, y: LANE, v: 9 },
          { id: "D", kind: "xe-dap", tag: "D", dir: -1, x: 46, y: BIKE, v: 4.5 },
        ],
        peds: contrast
          ? []
          : [
              { id: "H1", x: -1, t0: 3 },
              { id: "H2", x: 0.2, t0: 3.5 },
              { id: "H3", x: 1.2, t0: 4.1 },
            ],
      };
    case "cong-truong":
      return {
        cars: [
          { id: "A", kind: "xe-con", tag: "A", dir: 1, x: -70, y: -LANE, v: 10 },
          { id: "B", kind: "xe-gan-may", tag: "B", dir: 1, x: -84, y: -BIKE, v: 9 },
          ...(contrast
            ? []
            : ([
                { id: "C", kind: "xe-tai", tag: "C", dir: -1, x: 52, y: LANE, v: 8 },
                { id: "D", kind: "mo-to", tag: "D", dir: -1, x: 70, y: BIKE, v: 9 },
              ] as Spec[])),
        ],
        peds: [],
      };
    case "dam-chay":
      return {
        cars: [
          { id: "F", kind: "xe-chua-chay", tag: "F", dir: 1, x: -165, y: -LANE, v: 15 },
          { id: "A", kind: "xe-con", tag: "A", dir: 1, x: -85, y: -LANE, v: 8 },
          { id: "B", kind: "xe-gan-may", tag: "B", dir: 1, x: -67, y: -BIKE, v: 7 },
          { id: "C", kind: "xe-con", tag: "C", dir: -1, x: 55, y: LANE, v: 8 },
          { id: "D", kind: "xe-gan-may", tag: "D", dir: -1, x: 73, y: BIKE, v: 7 },
        ],
        peds: [],
      };
  }
}

/** Người đi bộ: từ vỉa hè phía Nam qua vạch sang phía Bắc (vào cổng trường), 1,1 m/s. */
const PED_V = 1.1;
const PED_FROM = -(ROAD_HALF + 1.6);
const PED_TO = ROAD_HALF + 2.6;
function pedAt(p: Ped, t: number): RoadPose {
  const y = Math.min(PED_TO, Math.max(PED_FROM, PED_FROM + (t - p.t0) * PED_V));
  const walking = t >= p.t0 && y < PED_TO;
  return { x: p.x, y, h: Math.PI / 2, v: walking ? PED_V : 0 };
}
/** Học sinh sắp / đang ở trên lòng đường (xe phải nhường). */
const pedOnRoad = (p: Ped, t: number) => t >= p.t0 - 1.2 && pedAt(p, t).y < ROAD_HALF + 0.6;

interface Car {
  s: Spec;
  len: number;
  width: number;
  x: number;
  y: number;
  v: number;
  h: number;
  /** Đường riêng khi tránh công trình: y theo x cản trước. */
  committed: boolean;
  parked: boolean;
}

const ACC = 2.2;
const DEC = 4;
const HARD = 7;
const GAP = 2.5;
const DT = 0.1;
const T_MAX = 60;
/** Xe qua khỏi x này (theo chiều đi) là xong phần có tình huống. */
const FINISH = 58;
/** Xe chữa cháy đỗ hẳn vào sân toà nhà đang cháy (ngoài làn xe chạy). */
const PARK_Y = -5.2;

/** Tốc độ lớn nhất để còn dừng được sau `d` m. */
const vStop = (d: number) => (d <= 0.05 ? 0 : Math.sqrt(2 * DEC * d));
const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.cos(Math.PI * u)) / 2);

export function simulateRoad(c: RoadCase, contrast = false): RoadResult {
  const { cars: specs, peds } = specsOf(c, contrast);
  const lay = layoutOf(c);
  const cars: Car[] = specs.map((s) => ({
    s,
    len: lengthOf(s.kind),
    width: widthOf(s.kind),
    x: s.x,
    y: s.y,
    v: s.v,
    h: s.dir > 0 ? 0 : Math.PI,
    committed: false,
    parked: false,
  }));
  const frames: Record<string, RoadPose[]> = {};
  for (const k of cars) frames[k.s.id] = [];
  for (const p of peds) frames[p.id] = [];
  const codes: Record<string, (NoteCode | null)[]> = {};
  for (const id of Object.keys(frames)) codes[id] = [];
  const fire = cars.find((k) => k.s.kind === "xe-chua-chay");
  const signals = c === "dam-chay" && !contrast;
  const works = lay.works;
  // đường tránh công trình (xe đi Đông): sang phần đường bên trái trước chỗ chắn, trở về khi đuôi xe đã qua
  const WAIT = works ? works.from - works.taper - 2 : 0;
  const passY = (k: Car) => {
    if (!works) return k.s.y;
    const out = smooth((k.x - (WAIT - 2)) / (works.from - (WAIT - 2)));
    const back = smooth((k.x - (works.to + k.len + 1)) / 8);
    return k.s.y + (LANE - k.s.y) * out * (1 - back);
  };

  let t = 0;
  let step = 0;
  for (;;) {
    // 1) ghi tư thế + lý do của lúc t
    for (const p of peds) {
      frames[p.id].push(pedAt(p, t));
      const q = pedAt(p, t);
      codes[p.id].push(q.v > 0 ? "qua-duong" : null);
    }
    const now: Record<string, NoteCode | null> = {};
    // 2) mỗi xe chọn tốc độ + làn cho bước tới
    const plan = cars.map((k) => {
      const dir = k.s.dir;
      const ahead = (x: number) => dir * (x - k.x);
      let target = k.s.v;
      let stopAt: number | null = null;
      let ty = k.s.y;
      let code: NoteCode | null = null;
      const inZone = lay.zone && k.x > lay.zone[0] && k.x < lay.zone[1];

      if (c === "truong-hoc" && lay.crosswalk) {
        const stopX = dir > 0 ? lay.crosswalk[0] - 1 : lay.crosswalk[1] + 1;
        const before = ahead(stopX) > -0.3;
        if (inZone) {
          target = Math.min(target, 5.5);
          code = "cham-khu-truong";
        }
        if (before && ahead(stopX) < 30 && peds.some((p) => pedOnRoad(p, t))) {
          stopAt = stopX;
          code = "dung-nhuong-di-bo";
        }
      } else if (c === "cong-truong" && works) {
        if (inZone) {
          target = Math.min(target, 6);
          code = dir > 0 ? "cham-cong-truong" : "giu-ben-phai";
        }
        if (dir > 0 && !k.committed && ahead(WAIT) > -0.5 && ahead(WAIT) < 30) {
          if (!clearToPass(k, cars, WAIT, works.to)) {
            stopAt = WAIT;
            code = "cho-xe-nguoc-chieu";
          } else if (ahead(WAIT) < 14) k.committed = true;
        }
        if (k.committed) {
          if (k.x < works.to + k.len + 9) code = "tranh-cong-trinh";
          target = Math.min(target, 6);
        }
      } else if (c === "dam-chay" && fire) {
        if (k === fire) {
          const park = lay.fire!.x - 8;
          stopAt = park;
          if (signals) {
            code = "xe-uu-tien";
            ty = k.x < 27 ? 0 : PARK_Y;
          } else {
            code = "khong-tin-hieu";
            ty = k.x < 25 ? k.s.y : PARK_Y;
          }
          if (k.parked || (ahead(park) < 0.2 && k.v < 0.1)) {
            k.parked = true;
            code = "do-xe-chua-chay";
          }
        } else if (signals) {
          // xe chữa cháy phía sau: nhường tới khi đuôi xe chữa cháy đã qua đầu xe mình (mới trở lại làn – không quệt nhau)
          const behind = dir > 0 && fire.x - fire.len < k.x + 2 && k.x - k.len - fire.x < 45;
          const oncoming = dir < 0 && fire.x < k.x + k.len + 2 && k.x - fire.x < 55;
          if ((behind || oncoming) && !fire.parked) {
            target = 2;
            ty = dir * -(ROAD_HALF - k.width / 2 - 0.15);
            code = "nhuong-uu-tien";
          }
        }
      }

      // giữ khoảng cách với xe phía trước cùng chiều (đoạn trường học, công trường: đi một hàng – không vượt)
      let vFollow = Infinity;
      let lead: Car | null = null;
      for (const o of cars) {
        if (o === k || o.s.dir !== dir) continue;
        const gap = ahead(o.x - dir * o.len);
        if (ahead(o.x) <= 0) continue;
        const lateral = Math.abs(o.y - k.y) < (o.width + k.width) / 2 + 0.3;
        if (c === "dam-chay" && !lateral) continue;
        const vf = Math.sqrt(o.v * o.v + 2 * DEC * Math.max(0, gap - GAP));
        if (vf < vFollow) {
          vFollow = vf;
          lead = o;
        }
      }
      const vs = stopAt != null ? vStop(ahead(stopAt)) : Infinity;
      const want = Math.min(target, vs, vFollow);
      if (lead && vFollow < Math.min(target, vs) - 0.3 && lead.v < 4) {
        if (c === "truong-hoc" && code !== "dung-nhuong-di-bo") code = "khong-vuot";
        if (c === "cong-truong" && code !== "tranh-cong-trinh") code = "theo-sau";
      }
      if (c === "dam-chay" && signals && lead === fire && code !== "nhuong-uu-tien" && vFollow < target - 0.3) code = "khong-vuot";
      now[k.s.id] = code;
      return { k, want, ty };
    });
    for (const k of cars) codes[k.s.id].push(now[k.s.id]);
    for (const k of cars) frames[k.s.id].push({ x: k.x, y: k.y, h: k.h, v: k.v });

    // xong khi mọi xe đã qua khỏi đoạn có tình huống (xe chữa cháy: đã đỗ ở đám cháy)
    const done = t >= T_MAX || cars.every((k) => k.parked || k.s.dir * (k.x - k.s.dir * k.len) > FINISH);
    if (done && step > 10) break;
    // 3) đi một bước
    for (const { k, want, ty } of plan) {
      k.v = k.v < want ? Math.min(want, k.v + ACC * DT) : Math.max(want, k.v - HARD * DT);
      const ox = k.x;
      const oy = k.y;
      k.x += k.s.dir * k.v * DT;
      if (k.committed) k.y = passY(k);
      else {
        const rate = Math.min(1.6, 0.4 * k.v + 0.2) * DT;
        k.y += Math.max(-rate, Math.min(rate, ty - k.y));
      }
      const dx = k.x - ox;
      if (Math.abs(dx) > 1e-4) k.h = Math.atan2(k.y - oy, dx);
    }
    t = Math.round((t + DT) * 1000) / 1000;
    step++;
  }

  const notes: RoadNote[] = [];
  for (const [id, cs] of Object.entries(codes)) {
    let i = 0;
    while (i < cs.length) {
      const code = cs[i];
      let j = i;
      while (j + 1 < cs.length && cs[j + 1] === code) j++;
      // bỏ những lúc rất ngắn (< 0,3 s) – chuyển trạng thái, không phải một việc
      if (code && (j - i + 1) * DT >= 0.3) notes.push({ id, code, from: i * DT, to: j * DT, laws: LAWS[c][code] ?? [] });
      i = j + 1;
    }
  }
  notes.sort((a, b) => a.from - b.from || a.id.localeCompare(b.id));
  const xs = notes.filter((n) => n.from > 0.05).map((n) => n.from);
  const moments = xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.3);
  const actors: RoadActor[] = [
    ...cars.map((k) => ({ id: k.s.id, kind: k.s.kind, tag: k.s.tag, dir: k.s.dir, len: k.len, width: k.width })),
    ...peds.map((p, i) => ({ id: p.id, kind: "hoc-sinh" as const, tag: `HS${i + 1}`, dir: 0 as const, len: 0.4, width: 0.5 })),
  ];
  return { case: c, contrast, dt: DT, duration: t, actors, frames, notes, moments };
}

/**
 * Xe đi Đông đứng trước chỗ chắn được tránh sang trái chưa: không xe ngược chiều nào đang ở đoạn hẹp, và xe ngược chiều
 * đang tới còn đủ xa (tới đoạn hẹp chậm hơn lúc xe này đi qua hết + 2 giây).
 */
function clearToPass(k: Car, cars: Car[], wait: number, end: number): boolean {
  const far = end + k.len + 2;
  const tPass = (far - k.x) / 5 + 2;
  for (const o of cars) {
    if (o.s.dir > 0) continue;
    const rear = o.x + o.len;
    if (rear < wait - 2) continue; // đã qua
    if (o.x <= far) return false; // đang trong đoạn hẹp
    const tArrive = (o.x - far) / Math.max(o.v, 6);
    if (tArrive < tPass + 2) return false;
  }
  // xe đi Đông phía trước còn đang tránh trong đoạn hẹp mà chưa đi xa: vẫn đi theo được (cùng chiều)
  return true;
}

/** Tư thế lúc t (nội suy tuyến tính giữa hai bước). */
export function poseAt(frames: readonly RoadPose[], dt: number, t: number): RoadPose {
  const f = Math.max(0, Math.min(frames.length - 1, t / dt));
  const i = Math.floor(f);
  const a = frames[i];
  const b = frames[Math.min(frames.length - 1, i + 1)];
  const u = f - i;
  let dh = b.h - a.h;
  if (dh > Math.PI) dh -= 2 * Math.PI;
  if (dh < -Math.PI) dh += 2 * Math.PI;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: a.h + dh * u, v: a.v + (b.v - a.v) * u };
}

/** Việc người / xe `id` đang làm lúc t (nếu có). */
export const noteAt = (r: RoadResult, id: string, t: number) => r.notes.find((n) => n.id === id && n.from <= t && t <= n.to + r.dt / 2);
