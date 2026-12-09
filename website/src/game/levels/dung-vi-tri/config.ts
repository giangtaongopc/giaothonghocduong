// Màn 2 – "Đặt đúng vị trí". Góc nhìn từ trên cao xuống ngã tư.
// Bài học: không dừng trong vùng mù và trên đường quét của xe lớn khi xe rẽ / lùi.
// id, maxScore, minDurationSec, maxDurationSec PHẢI khớp bảng public.levels.

import { NORTH, toWorld, type Local, type Pose } from "../../logic/geometry";
import { TRUCK, arc, simulate, straight, truckFromFront, type Segment } from "../../logic/truck";
import { NB_LEFT_TURN_FROM_Y, NB_TURN_FROM_Y, NB_WAIT, NORTHBOUND } from "../../logic/world";
import type { LevelConfig } from "../types";
import { ACTIVE, heavyVersion } from "../../logic/heavy";
import type { ZoneId } from "../../logic/blindZone";
import { bikePoints, evaluateSlot, type Evaluation } from "./evaluate";
import { zonesAt } from "../../logic/blindZone";
import { seatViewAt } from "./seatView";

export const LEVEL: LevelConfig = {
  id: "dung-vi-tri",
  order: 2,
  title: "Đặt đúng vị trí",
  tagline: "Nhìn từ trên cao xuống ngã tư",
  lesson: "Không dừng sát hông, sát mũi, sát đuôi xe lớn – nhất là khi xe rẽ hoặc lùi.",
  lessonSlug: "diem-mu-xe-lon",
  maxScore: 100,
  minDurationSec: 15,
  maxDurationSec: 600,
  status: "open",
  chooseVehicle: true,
  howTo: ["Đọc tình huống: xe lớn sắp làm gì?", "Chạm vào một vị trí để dừng xe đạp điện của bạn.", "Bấm “Xác nhận” và xem chuyện gì xảy ra khi đèn xanh."],
  quiz: [
    {
      q: "Xe tải bật xi nhan phải ở ngã tư. Bạn đang ở ngay bên phải xe. Bạn nên làm gì?",
      options: ["Đi song song cùng xe để rẽ cho nhanh", "Dừng lại, lùi về phía sau, chờ xe rẽ xong", "Vượt lên trước mũi xe", "Bấm còi thật to rồi đi tiếp"],
      answer: 1,
      explain: "Khi rẽ phải, thùng xe đi lệch vào phía trong so với đầu xe. Đứng bên phải xe là vừa ở vùng mù, vừa ở trên đường quét của thùng xe.",
    },
    {
      q: "Câu nào giúp bạn tự kiểm tra mình có đang ở vùng mù không?",
      options: [
        "Nếu mình nghe thấy tiếng xe thì tài xế cũng thấy mình",
        "Nếu mình không nhìn thấy tài xế qua gương, tài xế cũng không thấy mình",
        "Xe càng to thì tài xế càng nhìn rõ",
        "Ban ngày thì không có vùng mù",
      ],
      answer: 1,
      explain: "Gương là “cửa sổ” của tài xế. Không thấy mặt tài xế trong gương nghĩa là bạn đang ở ngoài tầm nhìn của họ.",
    },
  ],
  mistakeInfo: {
    IN_TRUCK_PATH: {
      title: "Đứng trên đường đi của xe",
      explain: "Thân xe hoặc thùng xe đi qua đúng chỗ bạn dừng. Khi xe rẽ, thùng xe cắt vào phía trong cua.",
    },
    IN_FRONT_BLIND_ZONE: {
      title: "Chen lên sát mũi xe",
      explain: "Cabin cao che khuất phía trước. Tài xế không thấy bạn khi xe bắt đầu chạy.",
    },
    IN_RIGHT_BLIND_ZONE: {
      title: "Dừng sát bên phải xe lớn",
      explain: "Bên phải là vùng mù lớn nhất vì tài xế ngồi bên trái.",
    },
    IN_LEFT_BLIND_ZONE: {
      title: "Dừng sát bên trái xe lớn",
      explain: "Ngay sau cửa tài xế có vùng hẹp mà gương trái không thấy hết.",
    },
    IN_REAR_BLIND_ZONE: {
      title: "Bám sát đuôi xe",
      explain: "Thùng xe che kín phía sau, tài xế không thể thấy bạn.",
    },
  },
};

export interface Slot {
  id: string;
  /** Mô tả vị trí (hiện khi xem kết quả). */
  label: string;
  /** Nhãn rất ngắn cho nút chọn trên điện thoại. */
  short: string;
  /** Vị trí so với cản trước của xe tải (u sang phải, v về phía trước). */
  at: Local;
  /** Nhận xét riêng cho vị trí này, hiện sau khi xem kết quả. */
  note: string;
  /** Ý định thiết kế (GĐ5): vị trí `at` được dời cho đúng ý định này với từng loại xe. */
  want: SlotWant;
  /** Xe này không có chỗ nào đúng ý định (vd. xe đầu bằng kính thấp: sát mũi xe tài xế vẫn thấy) → bỏ ô, không ép sai. */
  optional?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  prompt: string;
  signal: "left" | "right" | "reverse" | "none";
  trafficLight: boolean;
  /** Vị trí cản trước + hướng xe lúc bắt đầu. */
  front: Pose;
  path: Segment[];
  slots: Slot[];
  /** Các vị trí an toàn theo thiết kế – unit test kiểm tra khớp với logic hình học. */
  expectSafe: string[];
  takeaway: string;
}

/**
 * Xe lớn dừng chờ đèn cách xa vạch dừng: xe đạp điện dừng ở vạch nằm ngoài vùng mù phía trước, tài xế nhìn thấy
 * (world.ts NB_WAIT).
 */
const WAITING: Pose = { x: NORTHBOUND.carLaneX, y: NB_WAIT.bigFrontY, theta: NORTH };
/** Xe đạp điện dừng ở vạch, phía trước mũi xe đang chờ (v tính từ cản trước). */
const AT_LINE_V = NB_WAIT.bikeY - WAITING.y;
/** Chen vào khoảng trống ngay sát mũi xe (v tính từ cản trước). */
const SQUEEZE_V = 0.95;

/** Ý định thiết kế của một ô: an toàn / nằm trên đường xe quét / nằm trong vùng mù nào. */
export type SlotWant = "safe" | "path" | ZoneId;

/**
 * Tình huống cho XE ĐANG CHỌN (GĐ5 vùng mù hình học – 6 loại xe). Vị trí ghi ở đây là chỗ MONG MUỐN; placeSlots dời
 * từng ô tới chỗ gần nhất thoả đúng ý định (`want`) theo phép tính vùng mù + đường xe chạy của chính xe đó.
 */
export function drafts(): Scenario[] {
  const L = TRUCK.length;
  const name = ACTIVE.name;
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const hw = TRUCK.halfWidth;
  // Rẽ phải: container – rơ-moóc gập, thùng cắt vào trong cua quét sát bên phải cabin; xe thân liền – chen lên góc cua.
  const rightTurnSwept: Slot = TRUCK.articulated
    ? {
        id: "canh-cabin",
        label: "Sát bên phải, ngang cabin",
        short: "Sát phải, ngang cabin",
        at: { u: 2.2, v: -0.8 },
        want: "path",
        note: "Khi xe rẽ phải, thùng xe đi lệch vào phía trong và quét qua đúng chỗ này.",
      }
    : {
        id: "truoc-phai-sat",
        label: "Chen lên phía trước bên phải, sát đầu xe",
        short: "Trước bên phải, sát đầu xe",
        at: { u: 2.0, v: 3.0 },
        want: "path",
        note: `Đèn xanh, ${name} ôm cua sang phải – đầu xe và thân xe đi qua đúng chỗ bạn đứng. Đây là cái bẫy “rẽ phải tử thần”.`,
      };
  return [
    {
      id: "re-phai",
      title: `${Name} rẽ phải`,
      prompt: `Đèn đỏ. ${Name} phía trước bật xi nhan phải, chuẩn bị rẽ phải. Bạn đi xe đạp điện tới sau. Bạn dừng chờ ở đâu?`,
      signal: "right",
      trafficLight: true,
      front: WAITING,
      // Đi thẳng tới sát vạch dừng rồi mới đánh lái
      path: [straight(NB_TURN_FROM_Y - WAITING.y), arc("right", 14.75, 90), straight(8)],
      slots: [
        rightTurnSwept,
        {
          id: "truoc-mui",
          label: "Chen vào sát trước mũi xe",
          short: "Sát trước mũi xe",
          at: { u: 0.3, v: SQUEEZE_V },
          want: "path",
          note: "Bạn ở ngay trước mũi xe – tài xế không thấy, hoặc chỉ thấy đỉnh mũ. Khi đèn xanh, xe chạy tới là chạm ngay.",
        },
        {
          id: "phia-sau",
          label: "Phía sau xe, lệch phải, cách đuôi xe vài mét",
          short: "Phía sau, lệch phải",
          at: { u: 3.5, v: -(L + 5) },
          want: "safe",
          note: "Tài xế thấy bạn qua gương phải và thân xe không quét tới. Chờ xe rẽ xong rồi hãy đi.",
        },
        {
          id: "cho-noi",
          label: TRUCK.articulated ? "Bên phải, ngang chỗ nối đầu kéo với thùng" : "Bên phải, sát thân xe",
          short: TRUCK.articulated ? "Phải, ngang chỗ nối" : "Phải, sát thân xe",
          at: { u: hw + 0.6, v: TRUCK.articulated ? -3.0 : -L * 0.45 },
          want: "path",
          // xe thân liền chạy thẳng tới vạch rồi mới rẽ: thân xe thường đã qua chỗ này – không có chỗ đúng thì bỏ ô
          optional: !TRUCK.articulated,
          note: TRUCK.articulated
            ? "Bạn đứng sát thành thùng xe: khi xe rẽ phải, thùng xe cắt vào phía trong và quét qua đúng chỗ này – không kịp tránh."
            : "Bạn đứng sát thân xe: xe rẽ phải, phần sau xe ôm vào phía trong ép về phía bạn – không còn đường thoát.",
        },
      ],
      expectSafe: [],
      takeaway: "Xe lớn rẽ phải: dừng lại phía sau, chờ xe rẽ xong. Đừng chen lên bên phải.",
    },
    {
      id: "di-thang",
      title: `${Name} đi thẳng`,
      prompt: `Đèn đỏ. ${Name} phía trước không bật xi nhan – khi đèn xanh xe sẽ đi thẳng. Bạn dừng chờ ở đâu?`,
      signal: "none",
      trafficLight: true,
      front: WAITING,
      // Chạy qua hết ngã tư
      path: [straight(29)],
      slots: [
        {
          id: "sat-duoi",
          label: "Sát ngay đuôi xe",
          short: "Sát đuôi xe",
          at: { u: 0, v: -(L + 1.5) },
          want: "REAR",
          note: "Thân xe che kín phía sau, tài xế không thể thấy bạn. Nếu xe lùi hay phanh gấp, bạn không kịp tránh.",
        },
        {
          id: "phia-sau-phai",
          label: "Phía sau, lệch phải, cách đuôi xe vài mét",
          short: "Phía sau, lệch phải",
          at: { u: 3.5, v: -(L + 4.5) },
          want: "safe",
          note: "Vị trí này tài xế nhìn thấy qua gương, và bạn có khoảng trống để xử lý.",
        },
        {
          id: "canh-cabin",
          label: "Bên phải, ngang thân xe",
          short: "Phải, ngang thân xe",
          at: { u: hw + 2, v: -1.2 },
          want: "RIGHT",
          note: "Bạn nằm trong vùng mù bên phải. Khi xe chạy, tài xế không biết có bạn bên cạnh.",
        },
        {
          id: "truoc-mui",
          label: "Chen vào sát trước mũi xe",
          short: "Sát trước mũi xe",
          at: { u: 0.2, v: SQUEEZE_V },
          want: "path",
          note: "Đèn xanh, xe chạy tới – bạn ở ngay trước mũi xe, tài xế không thấy hoặc chỉ thấy đỉnh mũ của bạn.",
        },
      ],
      expectSafe: [],
      takeaway: "Không chen lên trước mũi xe lớn, không bám sát đuôi. Chờ ở nơi tài xế thấy bạn trong gương.",
    },
    {
      id: "re-trai",
      title: `${Name} rẽ trái`,
      prompt: `${Name} dừng cách vạch một đoạn, bật xi nhan trái để rẽ trái. Bạn muốn đi thẳng. Bạn dừng chờ ở đâu?`,
      signal: "left",
      trafficLight: true,
      front: WAITING,
      // Đi thẳng vào giữa ngã tư rồi mới đánh lái
      path: [straight(NB_LEFT_TURN_FROM_Y - WAITING.y), arc("left", 12, 90), straight(8)],
      slots: [
        {
          id: "canh-cabin",
          label: "Bên phải, ngang thân xe",
          short: "Phải, ngang thân xe",
          at: { u: hw + 2, v: -1.2 },
          want: "RIGHT",
          note: "Xe rẽ trái nên không quét vào bạn, nhưng bạn vẫn ở vùng mù bên phải – tài xế không biết bạn ở đó.",
        },
        {
          id: "truoc-trai",
          label: "Chen lên trước, lệch trái mũi xe",
          short: "Trước, lệch trái",
          at: { u: -0.8, v: SQUEEZE_V },
          want: "path",
          note: "Bạn ở ngay trước mũi xe và trên đường rẽ của xe.",
        },
        {
          id: "sat-duoi",
          label: "Sát ngay đuôi xe",
          short: "Sát đuôi xe",
          at: { u: 0, v: -(L + 1.5) },
          want: "REAR",
          note: "Thân xe che kín phía sau, tài xế không thấy bạn.",
        },
        {
          id: "truoc-phai",
          label: "Phía trước bên phải, cách xa mũi xe",
          short: "Trước bên phải, xa",
          // Ở làn xe máy, dừng ở vạch (không vượt vạch)
          at: { u: 3.8, v: AT_LINE_V },
          want: "safe",
          note: "Tài xế nhìn thấy bạn qua kính chắn gió và xe rẽ trái không đi qua chỗ bạn. Đèn xanh, cứ để xe lớn đi trước.",
        },
      ],
      expectSafe: [],
      takeaway: "Dừng ở nơi tài xế NHÌN THẤY bạn: thấy được mặt tài xế hoặc thấy tài xế trong gương.",
    },
    {
      id: "lui-xe",
      title: `${Name} lùi`,
      prompt: `${Name} dừng sát lề, bật đèn lùi và kêu “tít tít” – xe chuẩn bị lùi lại. Bạn đang đi tới gần. Bạn dừng chờ ở đâu?`,
      signal: "reverse",
      trafficLight: false,
      front: { x: NORTHBOUND.bikeLaneX, y: -40, theta: NORTH },
      path: [straight(-8)],
      slots: [
        {
          id: "truoc-mui",
          label: "Sát ngay mũi xe",
          short: "Sát mũi xe",
          at: { u: 0.2, v: SQUEEZE_V },
          want: "FRONT",
          optional: true,
          note: "Xe đang lùi nên không chạm bạn lúc này, nhưng bạn ở vùng mù phía trước – nếu xe tiến lên, tài xế không thấy bạn.",
        },
        {
          id: "sat-duoi",
          label: "Phía sau đuôi xe, cách 3 mét",
          short: "Sau đuôi, cách 3 m",
          at: { u: 0, v: -(L + 3) },
          want: "path",
          note: "Xe lùi đúng vào chỗ bạn, và tài xế không thể thấy bạn sau thân xe.",
        },
        {
          id: "xa-phia-truoc",
          label: "Phía trước, cách xa mũi xe",
          short: "Phía trước, xa",
          at: { u: 0, v: 7 },
          want: "safe",
          note: "Tài xế thấy bạn qua kính chắn gió, và bạn tránh xa hướng xe lùi.",
        },
        {
          id: "ben-trai",
          label: "Bên trái, ngang thân xe",
          short: "Trái, ngang thân xe",
          at: { u: -hw - 0.8, v: -L * 0.5 },
          want: "LEFT",
          note: "Bạn đứng sát thân xe đang lùi: đuôi xe có thể chao về phía bạn. Tài xế phải nhìn nhiều phía khi lùi nên rất dễ bỏ sót bạn.",
        },
      ],
      expectSafe: [],
      takeaway: "Thấy đèn lùi hoặc nghe “tít tít”: tránh xa phía sau xe, chờ ở nơi tài xế nhìn thấy.",
    },
  ];
}

/** Phía của ô so với thân xe (cùng cách chia với camera.ts slotRelation): ngang thân → trái / phải; còn lại theo hướng trội. */
function sideOf(at: Local): "front" | "rear" | "left" | "right" {
  const hw = TRUCK.halfWidth;
  const du = at.u - Math.min(hw, Math.max(-hw, at.u));
  const dv = at.v - Math.min(0, Math.max(-TRUCK.length, at.v));
  if (at.v < 0 && at.v > -TRUCK.length) return du >= 0 ? "right" : "left";
  return Math.abs(dv) >= Math.abs(du) ? (dv > 0 ? "front" : "rear") : du >= 0 ? "right" : "left";
}

/** Ô đánh giá đúng ý định thiết kế chưa. */
function meetsWant(ev: Evaluation, want: SlotWant): boolean {
  if (want === "safe") return ev.safe;
  // trên đường xe chạy nhưng không chồng lên thân xe lúc đứng chờ
  if (want === "path") return ev.code === "IN_TRUCK_PATH" && ev.contactIndex > 0;
  return ev.contactIndex < 0 && ev.zones.length === 1 && ev.zones[0] === want;
}

/**
 * Cả xe đạp điện (đầu, giữa, đuôi + hai mép ±0,3 m) nằm TRỌN trong vùng mong muốn (hoặc trọn ngoài mọi vùng với ô an
 * toàn) – không đặt ô sát mép vùng, nơi nhìn từ ghế lái có thể lộ đỉnh mũ.
 */
function wholeBike(sc: Scenario, at: Local, want: SlotWant, start: ReturnType<typeof truckFromFront>): boolean {
  if (want === "path") return true;
  const pts = [...bikePoints(sc, { at }), ...[-0.3, 0.3].map((du) => toWorld({ u: at.u + du, v: at.v }, sc.front))];
  if (
    !pts.every((p) => {
      const z = zonesAt(p, start);
      return want === "safe" ? z.length === 0 : z.length === 1 && z[0] === want;
    })
  )
    return false;
  // nhìn từ ghế lái (đúng hình bạn trên xe đạp điện, chỉ tâm mắt) cũng phải nói cùng một điều: an toàn = thấy qua kính
  // hoặc gương lớn; trong vùng mù = không thấy, hoặc chỉ hiện rất nhỏ trong gương cầu lồi
  const seat = seatViewAt(sc.front, start, at);
  return want === "safe" ? seat === "direct" || seat === "left" || seat === "right" : seat === "hidden" || seat === "convex";
}

/**
 * Dời từng ô tới chỗ gần chỗ mong muốn nhất (vòng xoắn bước 0,25 m, tối đa 6 m) thoả đúng ý định, CÙNG PHÍA với chỗ
 * mong muốn (lời mô tả "bên phải", "phía sau"… luôn đúng); các ô cách nhau ≥ 1,6 m để không chồng lên nhau trên màn hình. Không tìm được thì giữ chỗ cũ – test sẽ báo.
 */
function placeSlots(sc: Scenario): Scenario {
  const start = truckFromFront(sc.front);
  const sim = simulate(start, sc.path);
  const placed: Slot[] = [];
  for (const slot of sc.slots) {
    const side = sideOf(slot.at);
    const ok = (at: Local) =>
      sideOf(at) === side &&
      meetsWant(evaluateSlot(sc, { at }, start, sim), slot.want) &&
      wholeBike(sc, at, slot.want, start) &&
      placed.every((q) => Math.hypot(q.at.u - at.u, q.at.v - at.v) >= 1.6);
    let at: Local | null = null;
    search: for (let r = 0; r <= 6; r += 0.25) {
      const n = Math.max(1, Math.ceil((2 * Math.PI * r) / 0.25));
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n;
        const c = { u: Math.round((slot.at.u + r * Math.cos(a)) * 100) / 100, v: Math.round((slot.at.v + r * Math.sin(a)) * 100) / 100 };
        if (ok(c)) {
          at = c;
          break search;
        }
      }
    }
    if (at) placed.push({ ...slot, at });
    else if (!slot.optional) placed.push(slot); // không tìm được: giữ chỗ cũ – test sẽ báo
  }
  return { ...sc, slots: placed, expectSafe: placed.filter((s) => s.want === "safe").map((s) => s.id) };
}

/** Tình huống của xe đang chọn – sửa tại chỗ khi đổi xe (cùng cách heavy.ts). */
export const SCENARIOS: Scenario[] = [];
let builtFor = -1;
/** Dựng lại SCENARIOS nếu xe đã đổi (gọi trước khi đọc). */
export function ensureScenarios(): Scenario[] {
  if (builtFor !== heavyVersion()) {
    SCENARIOS.splice(0, SCENARIOS.length, ...drafts().map(placeSlots));
    builtFor = heavyVersion();
  }
  return SCENARIOS;
}
// Không dựng sẵn lúc nạp module: placeSlots tốn hàng nghìn phép tính vùng mù (~0,6 s máy tính, >2 s điện thoại) mà nhiều
// trang chỉ mượn camera.ts (Trạm 1, Góc nhìn đa tình huống). Ai đọc SCENARIOS phải gọi ensureScenarios() trước.

/** Điểm mỗi tình huống: 4 tình huống × 25 = 100 = LEVEL.maxScore (drafts() chỉ tạo khung, chưa đặt vị trí – rẻ). */
export const POINTS_PER_ROUND = LEVEL.maxScore / drafts().length;
