// Kiểu dữ liệu của một TÌNH HUỐNG TRÊN ĐƯỜNG (khai báo bằng dữ liệu – thêm tình huống không cần sửa code vẽ).
// Mỗi tình huống ~60 giây: XEM (cảnh chạy) → DỪNG (đúng lúc nguy hiểm) → CHỌN (3 cách xử lý) → THẤY HẬU QUẢ (phát lại
// theo lựa chọn) + giải thích + căn cứ. Hậu quả của từng lựa chọn được TÍNH (khoảng cách thân xe), test kiểm khớp.
import type { LawKey } from "@/content/law36";
import type { Path, Speed } from "./timeline";

export type ActorKind = "me" | "moto" | "car" | "truck" | "bus" | "pedestrian" | "door" | "ball" | "obstacle" | "cargo" | "train" | "helmet";

/** Kích thước thân (m): dài (từ cản trước lùi về sau), rộng. */
export const BODY: Record<ActorKind, { length: number; width: number }> = {
  me: { length: 1.9, width: 0.8 },
  moto: { length: 1.9, width: 0.8 },
  car: { length: 4.4, width: 1.8 },
  truck: { length: 6.2, width: 2.0 },
  bus: { length: 7.5, width: 2.3 },
  pedestrian: { length: 0.5, width: 0.5 },
  /** Cánh cửa ô tô đang mở: tấm mỏng chìa ra ngang thân xe (đường đi = mép ngoài cánh cửa). */
  door: { length: 0.95, width: 0.12 },
  /** Quả bóng lăn ra đường */
  ball: { length: 0.24, width: 0.24 },
  /** Vật cản tròn trên mặt đường (nắp hố ga trồi lên…) */
  obstacle: { length: 0.9, width: 0.9 },
  /** Xe máy thồ ống nước dài: hàng chìa ra trước và sau xe */
  cargo: { length: 5.6, width: 0.8 },
  /** Đoàn tàu hoả (đầu máy + toa) */
  train: { length: 48, width: 3.1 },
  /** Mũ bảo hiểm rơi trên đường */
  helmet: { length: 0.3, width: 0.3 },
};

/** Các loại chỉ có một vòng tròn thân (không dài theo hướng đi). */
export const ROUND_KINDS: readonly ActorKind[] = ["pedestrian", "ball", "obstacle", "helmet"];

export interface Actor {
  id: string;
  kind: ActorKind;
  /** Đường đi của ĐIỂM CẢN TRƯỚC (người đi bộ: tâm người). */
  path: Path;
  /** Tốc độ theo thời gian (m/s); `s0`: đã đi sẵn bao nhiêu mét trên đường lúc t = 0. */
  speed: Speed;
  s0?: number;
  /** Màu sơn (ô tô, xe máy) / mũ (xe máy). */
  color?: string;
  helmet?: string;
  /** Xi nhan bật trong khoảng thời gian [from, to). */
  signals?: readonly { side: "left" | "right"; from: number; to: number }[];
  /** Nhãn nổi trên đầu xe khi xem lại ("Xe trong vòng xoay"…). */
  label?: string;
  /** Người đi bộ: em nhỏ (vóc nhỏ hơn) / bảo vệ (cầm biển dừng). */
  look?: "child" | "guard" | "worker";
  /** Chỉ xuất hiện từ thời điểm này (giây) – vd. em bé nhảy xuống xe; trước đó không vẽ, không tính khoảng cách. */
  from?: number;
  /** Xe máy chở thêm một em nhỏ ngồi sau (tới lúc `until` thì em nhảy xuống); em cầm mũ bảo hiểm trên tay tới lúc `dropAt`. */
  passenger?: { until: number; dropAt?: number; helmet?: string };
}

export type Outcome = "safe" | "near" | "crash";

export interface Choice {
  id: string;
  text: string;
  /** Hậu quả theo thiết kế – test tính lại từ khoảng cách thân xe và kiểm khớp. */
  outcome: Outcome;
  /** Tốc độ của "xe em" sau lúc dừng chọn (mốc t ≥ decisionAt) và đường đi khác (nếu đổi hướng). */
  me: Speed;
  mePath?: Path;
  /** Lệch ngang của xe em theo thời gian [t, m] (dương = sang trái, âm = sang phải) – lách, né, nép lề. */
  meShift?: Speed;
  /** Một số xe khác phản ứng khác theo lựa chọn (vd. phanh gấp). */
  others?: Readonly<Record<string, Speed>>;
  explain: string;
}

export interface Basis {
  /** Đoạn luật (nguyên văn trong law36.ts) – chỉ ghi khi luật thật sự nói điều đó. */
  laws?: readonly { key: LawKey; gist: string }[];
  /** Kỹ năng / khuyến cáo an toàn (không phải câu chữ của luật). */
  skill?: string;
}

export type SceneId = "vong-xoay" | "truong-hoc" | "hem" | "nga-tu" | "duong-ray" | "cau-vuot";

/** Tuỳ chọn cảnh đường trước cổng trường: trường tiểu học / THPT, xe bán đồ ăn sáng ở góc cổng. */
export interface StreetOpts {
  /** "none": đường trục rộng, không có trường (nhà phố hai bên). */
  school: "tieu-hoc" | "thpt" | "none";
  cart?: boolean;
}

export interface Situation {
  id: string;
  /** Chặng (khu vực) – để in bộ thẻ QR theo chặng. */
  stage: StageId;
  /** Thứ tự trong chặng (1…) */
  no: number;
  title: string;
  /** Một câu: em đang ở đâu, làm gì (hiện trước khi cảnh chạy). */
  brief: string;
  question: string;
  scene: SceneId;
  street?: StreetOpts;
  /** Ngã tư: màu đèn hướng Bắc – Nam theo thời gian [t, màu] (hướng cắt ngang ngược pha). */
  lights?: readonly (readonly [number, "red" | "yellow" | "green"])[];
  /** Đường ngang đường sắt: đèn đỏ nháy + chuông từ `warnFrom`, thanh chắn bắt đầu hạ lúc `barrierFrom` (hạ trong 4 s). */
  crossing?: { warnFrom: number; barrierFrom: number };
  /** Vệt trên mặt đường: nước đọng / cát (minh hoạ, không tính va chạm). */
  decals?: readonly { kind: "wet" | "sand"; x: number; y: number; w: number; d: number }[];
  /** Ngược nắng sáng sớm: mặt trời thấp trước mặt, chói loá. */
  glare?: boolean;
  /** Lúc dừng để chọn (giây) và độ dài toàn cảnh (giây). */
  decisionAt: number;
  duration: number;
  actors: readonly Actor[];
  /** Xe / người gây nguy hiểm – đo khoảng cách với xe em. */
  hazard: string;
  choices: readonly [Choice, Choice, Choice];
  /** Bài học rút ra (một câu) */
  lesson: string;
  basis: Basis;
}

export type StageId = "khu-dan-cu" | "cong-truong-tieu-hoc" | "vong-xoay" | "nga-tu-den" | "cau-duong-ray" | "cong-truong";

export const STAGES: Record<StageId, { name: string; place: string }> = {
  "khu-dan-cu": { name: "Khu dân cư, hẻm nhỏ", place: "Ngõ, hẻm, hàng quán ven đường" },
  "cong-truong-tieu-hoc": { name: "Qua trường tiểu học", place: "Cổng trường, vạch qua đường giờ cao điểm" },
  "vong-xoay": { name: "Vòng xoay", place: "Bùng binh nhiều làn, xe tải, xe buýt" },
  "nga-tu-den": { name: "Ngã tư có đèn", place: "Đại lộ, đèn tín hiệu, mặt đường xấu" },
  "cau-duong-ray": { name: "Cầu vượt, đường ray", place: "Dốc cầu, đường gom, đường sắt cắt ngang" },
  "cong-truong": { name: "Cổng trường", place: "Giờ vào lớp, rẽ vào cổng, nhà xe" },
};
