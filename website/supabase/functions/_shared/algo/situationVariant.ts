// THUẬT TOÁN A trên TÌNH HUỐNG TRÊN ĐƯỜNG (/tinh-huong): mỗi tình huống đã duyệt là một MẪU; hạt giống đổi CẢNH –
// tốc độ, vị trí xuất phát của từng xe / người, màu xe, mũ, thứ tự lựa chọn – còn câu hỏi, đáp án, giải thích, căn cứ
// giữ nguyên. Biến thể chỉ được dùng khi mô phỏng lại vẫn chứng minh bài học (src/situations/variants.ts: chọn đúng an
// toàn, chọn sai nguy hiểm).
// Hạt giống còn đổi THÀNH PHẦN cảnh: có / không có từng xe phụ (xe chạy song song, xe ngược chiều, người trên vỉa hè…)
// và cách bố trí biển báo (các cách cùng ý nghĩa với bài học) – cảnh này có khi đông xe, có khi vắng, biển khác nhau.
// Phần ở đây thuần dữ liệu + PRNG (chạy cả ở Deno): chỉ cần "khung" của tình huống (mã xe, loại xe, xe nào gây nguy
// hiểm, số lựa chọn) – không cần hình học. Tình huống không có xe phụ / biển thay thế: kết quả y hệt trước (cùng luồng
// số ngẫu nhiên, cùng mã băm) – không cần tăng phiên bản.

import { hashHex, rngFor } from "./prng.ts";
import { roundTo } from "./scenario.ts";

/** Phiên bản cách sinh biến thể tình huống (đổi khoảng / cách lấy mẫu thì tăng số này). */
export const SIT_ENGINE_VERSION = 1;

export interface SitSpecActor {
  id: string;
  kind: string;
  me: boolean;
  /** Có chuyển động (tốc độ khác 0 ở một lúc nào đó). */
  moving: boolean;
  /** Xe bám theo xe em (đi ngay sau / ngay trước, phản ứng theo lựa chọn): giữ nguyên tốc độ + vị trí, chỉ đổi màu. */
  fixed?: boolean;
}

/** Khung của một tình huống – đủ để lấy mẫu biến thể. */
export interface SitSpec {
  id: string;
  actors: readonly SitSpecActor[];
  hazard: string;
  /** Mã lựa chọn theo thứ tự khai báo; đáp án đúng = vị trí `safe`. */
  choices: readonly string[];
  safe: number;
  /** Xe / người phụ (có thể có hoặc không). */
  extras?: readonly Omit<SitSpecActor, "me">[];
  /** Số cách bố trí biển cùng ý nghĩa (0 / 1: không chọn). */
  signAlts?: number;
}

/** Biên độ biến đổi (1 = mặc định). Tình huống nào chật về thời gian / khoảng cách thì hiệu chỉnh nhỏ lại. */
export interface SitAmp {
  speed: number;
  shift: number;
}

export interface SitActorChange {
  id: string;
  /** Nhân tốc độ (cả đường tốc độ trước và sau lúc chọn của xe đó). */
  speed: number;
  /** Dời vị trí xuất phát dọc đường đi (m). */
  shift: number;
  color?: string;
  helmet?: string;
}

export interface SitVariant {
  engine: number;
  situation: string;
  seed: number;
  changes: SitActorChange[];
  /** Thứ tự hiển thị: vị trí k hiện lựa chọn order[k] của tình huống gốc. */
  order: number[];
  /** Vị trí đáp án đúng trong thứ tự hiển thị. */
  answer: number;
  /** Mã các xe phụ có mặt trong cảnh này. */
  extras: string[];
  /** Cách bố trí biển được chọn (chỉ số trong signAlts) – null nếu tình huống không có cách thay thế. */
  signAlt: number | null;
  /** Mã băm biến thể (tốc độ, vị trí làm tròn) – không tính màu sắc. */
  hash: string;
}

const CAR_COLORS = ["#E9ECEF", "#2B3140", "#C0392B", "#1E6FD9", "#2E7D4F", "#F2C14E", "#8E44AD", "#7F8C8D"];
const MOTO_COLORS = ["#1E6FD9", "#C0392B", "#2D6CDF", "#8E44AD", "#2E7D4F", "#E67E22", "#34495E"];
const HELMETS = ["#FFC20E", "#FFFFFF", "#E74C3C", "#3498DB", "#2ECC71", "#F39C12"];

/** Xác suất có mặt của mỗi xe phụ. */
export const EXTRA_P = 0.5;

export function sampleSituationVariant(spec: SitSpec, seed: number, amp: SitAmp = { speed: 1, shift: 1 }): SitVariant {
  const changes: SitActorChange[] = [];
  const extras = (spec.extras ?? []).filter((x) => rngFor(seed, `phu:${x.id}`).next() < EXTRA_P).map((x) => x.id);
  const present = [...spec.actors, ...(spec.extras ?? []).filter((x) => extras.includes(x.id)).map((x) => ({ ...x, me: false }))];
  for (const a of present) {
    const r = rngFor(seed, `tinh-huong:${a.id}`);
    // Xe em giữ nguyên (đường đi + tốc độ của các lựa chọn là của mẫu). Xe khác: đổi tốc độ, còn vị trí xuất phát được
    // tính lại để vẫn tới đúng chỗ vào đúng lúc (src/situations/variants.ts – "neo thời gian") + lệch thêm `shift` m.
    const sp = a.me ? 0 : a.id === spec.hazard ? 0.3 : 0.35;
    const sh = a.me ? 0 : a.id === spec.hazard ? 1.2 : 3;
    // luôn rút đủ 2 số (kể cả xe cố định) để luồng số của từng xe không phụ thuộc cờ `fixed`
    const k = r.range(-sp, sp);
    const d = r.range(-sh, sh);
    const speed = a.moving && !a.fixed ? roundTo(1 + amp.speed * k, 0.01) : 1;
    const shift = a.fixed ? 0 : roundTo(amp.shift * d, 0.1);
    const c: SitActorChange = { id: a.id, speed, shift };
    const pal = rngFor(seed, `mau:${a.id}`);
    if (!a.me && ["car", "truck", "bus"].includes(a.kind)) c.color = pal.pick(CAR_COLORS);
    if (!a.me && ["moto", "cargo"].includes(a.kind)) {
      c.color = pal.pick(MOTO_COLORS);
      c.helmet = pal.pick(HELMETS);
    }
    changes.push(c);
  }
  const order = rngFor(seed, "xao-dap-an").shuffle(spec.choices.map((_, i) => i));
  const signAlt = (spec.signAlts ?? 0) > 1 ? rngFor(seed, "bien-bao").int(spec.signAlts!) : null;
  const hashParts = [spec.id, ...changes.map((c) => `${c.id}:${roundTo(c.speed, 0.04)}:${roundTo(c.shift, 1)}`)];
  if (signAlt !== null) hashParts.push(`bien:${signAlt}`);
  return {
    engine: SIT_ENGINE_VERSION,
    situation: spec.id,
    seed,
    changes,
    order,
    answer: order.indexOf(spec.safe),
    extras,
    signAlt,
    hash: hashHex(hashParts.join("|")),
  };
}
