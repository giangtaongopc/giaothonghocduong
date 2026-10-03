// GĐ2 – Ngã tư có đèn tín hiệu: hai trục đường hai chiều cắt nhau, mỗi chiều 3 làn như đường thẳng GĐ1.
//   Làn 1 (sát tim đường): ô tô, xe buýt, xe tải, container – đi thẳng hoặc rẽ trái.
//   Làn 2: ô tô, xe buýt, xe tải, container – đi thẳng hoặc rẽ phải (cắt qua làn xe máy: tình huống điểm mù).
//   Làn 3 (sát lề): xe máy, 2 làn con – đi thẳng hoặc rẽ phải.
// Đèn 2 pha: Bắc–Nam xanh rồi tới Đông–Tây; xe rẽ trái nhường xe đi thẳng ngược chiều.
// Kích thước, tốc độ, thời lượng đèn là THÔNG SỐ TRÒ CHƠI cho khu đô thị, không phải trích dẫn quy định.
//
// Hình học (tâm ngã tư ở gốc toạ độ, x hướng Đông, y hướng Bắc):
//   - mép đường cách tim 3 × 3,5 = 10,5 m; góc bó vỉa bo tròn bán kính CURB_RADIUS;
//   - vạch dừng lùi SETBACK m so với chỗ bắt đầu bo góc (chừa chỗ cho vạch người đi bộ qua đường);
//   - làn nối = đoạn thẳng SETBACK + cung tròn + đoạn thẳng SETBACK, tiếp tuyến với làn vào và làn ra.
// Bán kính bo góc và độ lùi vạch dừng chọn sao cho đuôi rơ-moóc container cắt cua không quệt vào xe đang
// dừng chờ ở làn khác (có test kiểm tra: intersection.test.ts).

import type { Vec2 } from "../../logic/geometry";
import type { JunctionConfig, LaneConfig, NetworkConfig, RoadConfig, RoadLaneConfig } from "../network";
import { kmh } from "../specs";
import type { Intent, VehicleType } from "../types";

export const IX_LANE_WIDTH = 3.5;
/** Bán kính bo góc bó vỉa (m). */
export const CURB_RADIUS = 7;
/** Vạch dừng lùi so với chỗ bắt đầu bo góc (m). */
export const SETBACK = 6;
/** Chiều dài mỗi nhánh đường tính từ vạch dừng (m). */
export const ARM_LENGTH = 150;
/** Gia tốc ngang thoải mái khi rẽ (m/s²) → tốc độ qua cua = √(a·R). */
const A_LAT = 1.8;

const ROAD_HALF = 3 * IX_LANE_WIDTH;
/** Từ tâm tới chỗ bắt đầu bo góc. */
export const CORNER = ROAD_HALF + CURB_RADIUS;
/** Từ tâm tới vạch dừng – nửa cạnh vùng nút giao. */
export const IX_HALF = CORNER + SETBACK;

const FOUR_WHEELERS: VehicleType[] = ["car", "bus", "truck", "container"];
const SPEED_CAR = kmh(50);
const SPEED_BIKE = kmh(40);

/** Hướng đi: B = lên phía Bắc, N = xuống phía Nam, D = sang Đông, T = sang Tây. */
type DirKey = "B" | "N" | "D" | "T";
const DIRS: Record<DirKey, Vec2> = { B: { x: 0, y: 1 }, N: { x: 0, y: -1 }, D: { x: 1, y: 0 }, T: { x: -1, y: 0 } };
const GROUP: Record<DirKey, string> = { B: "BN", N: "BN", D: "DT", T: "DT" };

const add = (a: Vec2, b: Vec2, k = 1): Vec2 => ({ x: a.x + b.x * k, y: a.y + b.y * k });
/** Bên phải của hướng f. */
const rightOf = (f: Vec2): Vec2 => ({ x: f.y, y: -f.x });
function dirOf(f: Vec2): DirKey {
  return (Object.keys(DIRS) as DirKey[]).find((k) => Math.abs(DIRS[k].x - f.x) < 1e-9 && Math.abs(DIRS[k].y - f.y) < 1e-9) as DirKey;
}

/** Tỉ lệ chọn hướng (trọng số tương đối) ở từng làn. */
const WEIGHTS = { straight: 2.4, left: 1, right: 1 } as const;

export interface IntersectionOptions {
  id?: string;
  center?: Vec2;
  armLength?: number;
  /** Thời lượng đèn (s). */
  green?: number;
  yellow?: number;
  allRed?: number;
  /** Lệch pha đèn (s). */
  offset?: number;
}

export function makeIntersection(o: IntersectionOptions = {}): NetworkConfig {
  const C = o.center ?? { x: 0, y: 0 };
  const arm = o.armLength ?? ARM_LENGTH;
  const jid = o.id ?? "nga-tu";
  const roads: RoadConfig[] = [];
  const lanes: LaneConfig[] = [];
  const approaches: Record<string, string> = {};

  const laneInfo = (i: number) => ({
    allowed: i === 3 ? (["motorbike"] as VehicleType[]) : FOUR_WHEELERS,
    speed: i === 3 ? SPEED_BIKE : SPEED_CAR,
    subLanes: i === 3 ? [-0.85, 0.85] : undefined,
  });

  for (const d of Object.keys(DIRS) as DirKey[]) {
    const f = DIRS[d];
    const r = rightOf(f);
    const turns: [Intent, number, DirKey, number][] = [
      // [hướng, làn vào, hướng ra, làn ra]
      ["straight", 1, d, 1],
      ["left", 1, dirOf({ x: -r.x, y: -r.y }), 1],
      ["straight", 2, d, 2],
      ["right", 2, dirOf(r), 2],
      ["straight", 3, d, 3],
      ["right", 3, dirOf(r), 3],
    ];
    const next: Record<number, string[]> = { 1: [], 2: [], 3: [] };

    for (const [turn, li, outDir, lo] of turns) {
      const a = (li - 0.5) * IX_LANE_WIDTH; // khoảng cách tim làn tới tim đường
      const info = laneInfo(li);
      const id = `${d}v${li}-${outDir}r${lo}`;
      next[li].push(id);
      const start = add(add(C, f, -IX_HALF), r, a);
      let points: Vec2[];
      let speed = info.speed;
      if (turn === "straight") {
        points = [start, add(add(C, f, IX_HALF), r, a)];
      } else {
        const right = turn === "right";
        const R = right ? CORNER - a : CORNER + a;
        // Tâm cung: lùi CORNER theo chiều đi, lệch CORNER sang phải (rẽ phải) / sang trái (rẽ trái)
        const A = add(add(C, f, -CORNER), r, right ? CORNER : -CORNER);
        const sgn = right ? -1 : 1;
        const n = Math.max(30, Math.ceil((R * Math.PI) / 2));
        points = [start];
        for (let k = 0; k <= n; k++) {
          const th = (k / n) * (Math.PI / 2);
          points.push(add(add(A, r, sgn * R * Math.cos(th)), f, R * Math.sin(th)));
        }
        // Đoạn thẳng từ cuối cung tới đầu làn ra (vạch dừng của nhánh kia)
        const g = DIRS[outDir];
        points.push(add(add(C, g, IX_HALF), rightOf(g), a));
        speed = Math.min(speed, Math.sqrt(A_LAT * R));
      }
      lanes.push({
        id,
        points,
        width: IX_LANE_WIDTH,
        speedLimit: speed,
        allowed: info.allowed,
        subLanes: info.subLanes,
        next: [`${outDir}r${lo}`],
        junction: jid,
        turn,
        weight: WEIGHTS[turn],
      });
    }

    const roadLanes = (prefix: string, withNext: boolean): RoadLaneConfig[] =>
      [1, 2, 3].map((i) => {
        const info = laneInfo(i);
        return {
          id: `${prefix}${i}`,
          width: IX_LANE_WIDTH,
          speedLimit: info.speed,
          allowed: info.allowed,
          subLanes: info.subLanes,
          next: withNext ? next[i] : undefined,
        };
      });
    // Làn đi vào: từ đầu nhánh tới vạch dừng; tim đường (vạch vàng kép) do làn đi vào vẽ
    roads.push({
      id: `${d}v`,
      points: [add(C, f, -(IX_HALF + arm)), add(C, f, -IX_HALF)],
      lanes: roadLanes(`${d}v`, true),
      markings: ["double-yellow", "dashed", "dashed", "solid"],
      solidEnd: 30,
    });
    // Làn đi ra: từ vạch dừng của nhánh tới cuối nhánh
    roads.push({
      id: `${d}r`,
      points: [add(C, f, IX_HALF), add(C, f, IX_HALF + arm)],
      lanes: roadLanes(`${d}r`, false),
      markings: ["none", "dashed", "dashed", "solid"],
      solidStart: 20,
    });
    for (const i of [1, 2, 3]) approaches[`${d}v${i}`] = GROUP[d];
  }

  const green = o.green ?? 25;
  const yellow = o.yellow ?? 3;
  const allRed = o.allRed ?? 2;
  const junction: JunctionConfig = {
    id: jid,
    center: C,
    half: IX_HALF,
    cell: 0.5,
    exitApron: 10,
    curbRadius: CURB_RADIUS,
    approaches,
    signal: {
      phases: [
        { groups: ["BN"], green, yellow, allRed },
        { groups: ["DT"], green, yellow, allRed },
      ],
      offset: o.offset ?? 0,
    },
  };
  return { id: "nga-tu-den", roads, lanes, junctions: [junction] };
}

export const INTERSECTION: NetworkConfig = makeIntersection();
