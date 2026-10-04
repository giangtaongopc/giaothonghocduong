// Kịch bản điểm mù của chế độ lái (GĐ5, đặc tả mục 8) – KHAI BÁO BẰNG DỮ LIỆU: thêm tình huống mới chỉ cần
// thêm một mục ở đây, không phải sửa bộ điều phối (run.ts) hay component.
//
// Một lượt chơi = một "nhiệm vụ" gồm nhiều chặng; mỗi chặng đi qua ngã tư một lần (đi thẳng hoặc rẽ phải) và
// gắn một tình huống. Xe của tình huống là xe máy tính bình thường (bám xe trước theo IDM, dừng đèn đỏ, xin ô
// ở nút giao, không xuyên qua xe khác); bộ điều phối chỉ chỉnh TỐC ĐỘ MONG MUỐN của nó để giữ vị trí so với
// người chơi, và chọn sẵn hướng đi ở ngã tư.
// Khoảng cách, tốc độ là THÔNG SỐ TRÒ CHƠI, không phải trích dẫn quy định.
//
// Quy ước "offset": cản trước xe tình huống − cản trước xe người chơi, đo dọc làn (m, dương = xe tình huống ở
// phía trước). Làn đánh số trên cùng nhánh đường với người chơi: 1 sát tim đường, 3 sát lề (làn xe máy).

import type { DriveRole } from "../logic/scoring";
import type { Intent } from "../traffic/types";

export interface ScenarioActor {
  type: "motorbike" | "container";
  lane: 1 | 2 | 3;
  /** Làn con (xe máy, m so với tim làn; âm = sát làn ô tô). */
  u?: number;
  /** Các vị trí đặt xe thử lần lượt (offset, m) – lúc bắt đầu chặng, khi màn hình đang mờ. */
  offsets: readonly number[];
  /** Hướng đi ở ngã tư. */
  turn: Intent;
  /** Bật xi nhan rẽ từ khi còn cách vạch dừng chừng này (m) – mặc định như xe máy tính (50 m). */
  signalDist?: number;
}

export interface ScenarioDef {
  id: string;
  role: DriveRole;
  /** Tên tình huống – hiện ở màn kết quả. */
  title: string;
  actor: ScenarioActor;
  /**
   * Chờ: giữ offset này cho tới khi người chơi còn cách vạch dừng `trigger.toLine` mét, rồi mới tiến vào vị trí
   * `pace.offset` (vd. xe máy chạy phía sau đuôi xe, tới gần ngã tư thì vọt lên song song bên phải).
   */
  hold?: { offset: number; toLine: number };
  /**
   * Giữ vị trí so với người chơi cho tới khi người chơi còn cách vạch dừng releaseToLine mét / quá maxTime giây /
   * người chơi chủ động tránh (đã vào vị trí rồi lại cách xa vị trí đó quá ESCAPE mét – xem run.ts).
   */
  pace: { offset: number; releaseToLine: number; maxTime?: number };
}

export interface LegDef {
  /** Hướng người chơi được giao ở ngã tư của chặng này (hiện trên màn hình; chế độ tự lái đi đúng hướng này). */
  turn: "straight" | "right";
  scenario: string;
}

export interface MissionDef {
  id: string;
  role: DriveRole;
  legs: readonly LegDef[];
  /** Lượt chơi tự kết thúc sau chừng này giây dù chưa đi hết các chặng. */
  maxSeconds: number;
}

export const SCENARIOS: readonly ScenarioDef[] = [
  // ---- Vai xe máy: xe container ở làn bên trái --------------------------------------------------------
  {
    id: "container-re-phai-phia-truoc",
    role: "motorbike",
    title: "Xe container phía trước bật xi nhan rẽ phải",
    actor: { type: "container", lane: 2, offsets: [18, 24, 12, 30], turn: "right", signalDist: 90 },
    pace: { offset: 12, releaseToLine: 70 },
  },
  {
    id: "container-di-song-song",
    role: "motorbike",
    title: "Xe container chạy song song bên trái bạn",
    // Đặt ngay bên trái lúc màn hình mờ: bạn đang ở ngang cabin – tài xế chỉ thấy bạn qua gương cầu lồi.
    // Xe container dịch lên dần làm bạn lọt vào góc trước bên phải nếu bạn cứ chạy song song.
    actor: { type: "container", lane: 2, offsets: [1, 3, -1, 5, 7], turn: "straight" },
    pace: { offset: -1.5, releaseToLine: 50, maxTime: 12 },
  },
  {
    id: "container-re-phai-cung-luc",
    role: "motorbike",
    title: "Bạn rẽ phải cùng lúc với xe container",
    actor: { type: "container", lane: 2, offsets: [8, 12, 4, 16], turn: "right", signalDist: 90 },
    pace: { offset: 6, releaseToLine: 40 },
  },
  // ---- Vai tài xế container: xe máy ở làn sát lề bên phải ------------------------------------------------
  {
    id: "xe-may-song-song-khi-re",
    role: "container",
    title: "Xe máy vọt lên sát bên phải khi bạn sắp rẽ phải",
    actor: { type: "motorbike", lane: 3, u: -0.85, offsets: [-24, -28, -20, -32], turn: "straight" },
    hold: { offset: -24, toLine: 90 },
    pace: { offset: 0, releaseToLine: 6 },
  },
  {
    id: "xe-may-vuot-ben-phai",
    role: "container",
    title: "Xe máy chạy dọc hông phải rồi vượt lên",
    actor: { type: "motorbike", lane: 3, u: -0.85, offsets: [-20, -24, -16, -28], turn: "straight" },
    pace: { offset: -6, releaseToLine: 40, maxTime: 10 },
  },
  {
    id: "xe-may-sat-goc-phai",
    role: "container",
    title: "Xe máy nép sát góc trước bên phải – chỗ gương không với tới",
    actor: { type: "motorbike", lane: 3, u: -0.85, offsets: [-22, -26, -18, -30], turn: "straight" },
    hold: { offset: -22, toLine: 85 },
    pace: { offset: 2, releaseToLine: 6 },
  },
];

export const MISSIONS: Record<DriveRole, MissionDef> = {
  motorbike: {
    id: "xe-may-3-chang",
    role: "motorbike",
    legs: [
      { turn: "straight", scenario: "container-re-phai-phia-truoc" },
      { turn: "straight", scenario: "container-di-song-song" },
      { turn: "right", scenario: "container-re-phai-cung-luc" },
    ],
    maxSeconds: 300,
  },
  container: {
    id: "container-3-chang",
    role: "container",
    legs: [
      { turn: "right", scenario: "xe-may-song-song-khi-re" },
      { turn: "straight", scenario: "xe-may-vuot-ben-phai" },
      { turn: "right", scenario: "xe-may-sat-goc-phai" },
    ],
    maxSeconds: 330,
  },
};

export function scenarioById(id: string): ScenarioDef {
  const s = SCENARIOS.find((x) => x.id === id);
  if (!s) throw new Error(`Không có tình huống ${id}`);
  return s;
}
