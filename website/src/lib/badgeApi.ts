// Huy hiệu + bài học đã xong (migration 048). Hạng tính ở máy chủ từ tổng điểm tích lũy + điều kiện kiến thức; quản trị sửa
// hạng ở /admin/huy-hieu (quyền "scores" + đăng nhập 2 lớp). Máy chủ kiểm lại mọi trường.
import { ApiError, client } from "./api";

export type BadgeIcon =
  | "shield"
  | "star"
  | "book"
  | "road"
  | "helmet"
  | "trophy"
  | "diamond"
  | "crown"
  | "bike"
  | "signpost"
  | "gamepad"
  | "motorbike"
  | "warning"
  | "yield"
  | "cone"
  | "lanes"
  | "gauge"
  | "parking"
  | "siren"
  | "fire"
  | "handshake"
  | "nodrink"
  | "truck"
  | "roundabout"
  | "house"
  | "light"
  | "school"
  | "train"
  | "fork"
  | "backpack"
  | "eye"
  | "target"
  | "footprints"
  | "puzzle"
  | "list"
  | "car"
  | "straight"
  | "circle"
  | "eight"
  | "medal";
export type ReqKey = "lessons" | "situations" | "sa_pass" | "sa_score" | "topics3";
export interface BadgeColors {
  base: string;
  light: string;
  dark: string;
  rim: string;
  text: string;
  glow: string;
}
export interface BadgeTier {
  code: string;
  sort: number;
  name: string;
  min_points: number;
  steps: number;
  cert_text: string;
  req: Partial<Record<ReqKey, number>>;
  colors: BadgeColors;
  icon: BadgeIcon;
  enabled: boolean;
}
export interface BadgeMissing {
  key: ReqKey;
  need: number;
  have: number;
}
export interface BadgeMe {
  name: string;
  total: number;
  have: Record<ReqKey, number>;
  tier: (BadgeTier & { step: number }) | null;
  next: (BadgeTier & { points_left: number; missing: BadgeMissing[] }) | null;
}
export interface BadgeAdmin {
  tiers: (BadgeTier & { updated_at: string; updated_by_name: string | null })[];
  defaults: BadgeTier[];
  sa_points: Record<"80" | "90" | "95" | "100", number>;
  level_points_mult: number;
  daily_cap: number;
}

export const BADGE_ICONS: { id: BadgeIcon; name: string }[] = [
  { id: "shield", name: "Khiên" },
  { id: "star", name: "Ngôi sao" },
  { id: "book", name: "Sách" },
  { id: "road", name: "Con đường" },
  { id: "helmet", name: "Mũ bảo hiểm" },
  { id: "trophy", name: "Cúp" },
  { id: "diamond", name: "Kim cương" },
  { id: "crown", name: "Vương miện" },
  { id: "bike", name: "Xe đạp" },
  { id: "signpost", name: "Cột biển chỉ dẫn" },
  { id: "gamepad", name: "Trò chơi" },
  { id: "motorbike", name: "Xe máy" },
  { id: "warning", name: "Biển cảnh báo" },
  { id: "yield", name: "Biển nhường đường" },
  { id: "cone", name: "Cọc tiêu, sa hình" },
  { id: "lanes", name: "Chuyển làn" },
  { id: "gauge", name: "Đồng hồ tốc độ" },
  { id: "parking", name: "Nơi đỗ xe" },
  { id: "siren", name: "Còi xe ưu tiên" },
  { id: "fire", name: "Bình chữa cháy" },
  { id: "handshake", name: "Văn hóa, nhường nhịn" },
  { id: "nodrink", name: "Không rượu bia" },
  { id: "truck", name: "Xe tải, xe lớn" },
  { id: "roundabout", name: "Vòng xoay" },
  { id: "house", name: "Khu dân cư" },
  { id: "light", name: "Đèn giao thông" },
  { id: "school", name: "Trường học" },
  { id: "train", name: "Tàu hỏa, đường ray" },
  { id: "fork", name: "Ngã ba" },
  { id: "backpack", name: "Cặp sách" },
  { id: "eye", name: "Mắt, quan sát" },
  { id: "target", name: "Đúng vị trí" },
  { id: "footprints", name: "Bước chân" },
  { id: "puzzle", name: "Ghép hình" },
  { id: "list", name: "Sắp xếp" },
  { id: "car", name: "Ô tô" },
  { id: "straight", name: "Đi thẳng giữa hai vạch" },
  { id: "circle", name: "Vòng tròn" },
  { id: "eight", name: "Hình số 8" },
  { id: "medal", name: "Huy chương" },
];

export const REQ_LABEL: Record<ReqKey, (n: number) => string> = {
  lessons: (n) => `Học xong ${n} bài Kiến thức`,
  situations: (n) => `Xử lý an toàn ${n} tình huống 3D khác nhau`,
  sa_pass: (n) => (n <= 1 ? "Đạt thi mô phỏng Sa hình A1" : `Đạt thi mô phỏng Sa hình A1 ${n} lần`),
  sa_score: (n) => `Thi mô phỏng Sa hình A1 đạt ${n} điểm`,
  topics3: (n) => `Có ${n} huy hiệu chủ đề đạt bậc 3 (vàng)`,
};

/** Bậc trong hạng: bậc 1 hiện "III", bậc cuối hiện "I" (hạng 1 bậc thì không hiện). */
export function stepLabel(step: number, steps: number): string {
  if (steps <= 1) return "";
  const n = steps - step + 1;
  return ["I", "II", "III", "IV", "V"][n - 1] ?? String(n);
}

const FIELD: Record<string, string> = {
  code: "mã hạng (chữ thường không dấu, số, dấu -)",
  name: "tên hạng",
  cert_text: "dòng chứng nhận",
  min_points: "mốc điểm",
  steps: "số bậc",
  icon: "biểu tượng",
  colors: "bộ màu",
  req: "điều kiện",
  too_many: "đã đủ 20 hạng",
  sa_points: "điểm Sa hình",
  level_points_mult: "hệ số điểm màn 3D",
  thresholds: "ngưỡng 3 bậc (bậc sau không thấp hơn bậc trước; % và điểm tối đa 100)",
  certs: "mẫu câu chứng nhận (1–120 ký tự mỗi bậc)",
  topic: "chủ đề",
  source: "nhóm",
};

function badgeError(error: { code?: string; message: string }, fallback: string): ApiError {
  const m = error.message;
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 048, 049).", "needs_migration");
  if (m.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (m.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Điểm số” để sửa huy hiệu.", "forbidden");
  if (m.includes("badge_builtin")) return new ApiError("6 hạng gốc không xoá được – bỏ chọn “Đang dùng” để tắt.", "invalid");
  const f = m.match(/badge_invalid:([a-z_0-9]+)/);
  if (f) {
    const k = f[1];
    const label = k.startsWith("color_")
      ? `màu ${k.slice(6)}`
      : k.startsWith("req_")
        ? `điều kiện ${k.slice(4)}`
        : k.startsWith("sa_points_")
          ? `điểm Sa hình mức ${k.slice(10)}`
          : FIELD[k];
    return new ApiError(`Dữ liệu chưa hợp lệ: ${label ?? k}.`, "invalid");
  }
  return new ApiError(fallback, "admin_failed");
}

export async function badgeMe(): Promise<BadgeMe | null> {
  const { data, error } = await client().rpc("badge_me");
  if (error) throw badgeError(error, "Không tải được huy hiệu.");
  return (data ?? null) as BadgeMe | null;
}

export interface BadgeRules {
  sa_points: Record<"80" | "90" | "95" | "100", number>;
  level_points_mult: number;
  daily_cap: number;
}

export async function badgeRules(): Promise<BadgeRules | null> {
  const { data, error } = await client().rpc("badge_rules");
  if (error) return null;
  return data as BadgeRules;
}

export async function badgeCatalog(): Promise<BadgeTier[]> {
  const { data, error } = await client().rpc("badge_catalog");
  if (error) throw badgeError(error, "Không tải được danh sách huy hiệu.");
  return (data ?? []) as BadgeTier[];
}

/** Nộp câu trả lời cuối bài để máy chủ chấm lại và ghi "đã học xong" (không đăng nhập → bỏ qua). */
export async function lessonSubmit(slug: string, picks: number[]): Promise<{ saved: boolean; reason?: string } | null> {
  const { data, error } = await client().rpc("lesson_submit", { p_slug: slug, p_picks: picks });
  if (error) return null;
  return data as { saved: boolean; reason?: string };
}

export async function lessonMyDone(): Promise<string[]> {
  const { data, error } = await client().rpc("lesson_my_done");
  if (error) return [];
  return (data ?? []) as string[];
}

// ---------- Huy hiệu chủ đề (migration 049) ----------
export type TopicSource = "tag" | "level" | "stage" | "kind" | "drill" | "reporter";
export interface TopicBadge {
  source: TopicSource;
  ref: string;
  name: string;
  family: string;
  icon: BadgeIcon;
  /** Bậc đã đạt 0–3 */
  level: number;
  /** Ngưỡng thật của bậc 1, 2, 3 (chặng tình huống: đã đổi % ra số tình huống) */
  need: [number, number, number];
  /** Số đo so với từng bậc (Sa hình bậc 3: điểm thi thật cao nhất) */
  have: [number, number, number];
  total: number | null;
  /** Câu chứng nhận bậc 1, 2, 3 đã ghép tên chủ đề + số */
  certs: [string, string, string];
}
export interface TopicBadges {
  colors: [BadgeColors, BadgeColors, BadgeColors];
  topics: TopicBadge[];
}
export interface BadgeFamily {
  source: TopicSource;
  sort: number;
  name: string;
  icon: BadgeIcon;
  thresholds: [number, number, number];
  certs: [string, string, string];
  enabled: boolean;
  topics?: number;
}
export interface TopicAdmin {
  families: BadgeFamily[];
  defaults: BadgeFamily[];
  colors: [BadgeColors, BadgeColors, BadgeColors];
  topics: {
    source: TopicSource;
    ref: string;
    name: string;
    base_name: string;
    total: number | null;
    hidden: boolean;
    icon: BadgeIcon;
    default_icon: BadgeIcon;
  }[];
}

/** Đơn vị ngưỡng của từng nhóm (hiện cho quản trị + học sinh). */
export const TOPIC_UNIT: Record<TopicSource, [string, string, string]> = {
  tag: ["câu đúng", "câu đúng", "câu đúng"],
  kind: ["câu đúng", "câu đúng", "câu đúng"],
  level: ["điểm", "điểm", "điểm"],
  stage: ["% tình huống", "% tình huống", "% tình huống"],
  drill: ["lần đạt", "lần đạt", "điểm thi thật"],
  // 062: Phóng viên nhí – số bài gửi "Điểm nguy hiểm quanh trường" được đăng
  reporter: ["bài được đăng", "bài được đăng", "bài được đăng"],
};

export async function badgeTopicCatalog(): Promise<TopicBadges | null> {
  const { data, error } = await client().rpc("badge_topic_catalog");
  if (error) return null;
  return data as TopicBadges;
}

export async function badgeTopicsMe(): Promise<TopicBadges | null> {
  const { data, error } = await client().rpc("badge_topics_me");
  if (error) return null;
  return (data ?? null) as TopicBadges | null;
}

export async function adminBadgeTopics(): Promise<TopicAdmin> {
  const { data, error } = await client().rpc("admin_badge_topics");
  if (error) throw badgeError(error, "Không tải được huy hiệu chủ đề.");
  return data as TopicAdmin;
}

export async function adminBadgeFamilySave(f: Omit<BadgeFamily, "sort" | "topics">): Promise<void> {
  const { error } = await client().rpc("admin_badge_family_save", { p: f });
  if (error) throw badgeError(error, "Không lưu được nhóm huy hiệu.");
}

export async function adminBadgeTopicSave(t: {
  source: TopicSource;
  ref: string;
  name: string | null;
  hidden: boolean;
  icon: BadgeIcon | null;
}): Promise<void> {
  const { error } = await client().rpc("admin_badge_topic_save", { p: t });
  if (error) throw badgeError(error, "Không lưu được chủ đề.");
}

export async function adminBadgeLevelColors(colors: [BadgeColors, BadgeColors, BadgeColors]): Promise<void> {
  const { error } = await client().rpc("admin_badge_level_colors", { p: colors });
  if (error) throw badgeError(error, "Không lưu được màu 3 bậc.");
}

export async function adminBadgeList(): Promise<BadgeAdmin> {
  const { data, error } = await client().rpc("admin_badge_list");
  if (error) throw badgeError(error, "Không tải được danh sách huy hiệu.");
  return data as BadgeAdmin;
}

export async function adminBadgeSave(t: Omit<BadgeTier, "sort">): Promise<BadgeTier> {
  const { data, error } = await client().rpc("admin_badge_save", { p: t });
  if (error) throw badgeError(error, "Không lưu được hạng huy hiệu.");
  return data as BadgeTier;
}

export async function adminBadgeDelete(code: string): Promise<void> {
  const { error } = await client().rpc("admin_badge_delete", { p_code: code });
  if (error) throw badgeError(error, "Không xoá được hạng huy hiệu.");
}

export async function adminBadgePoints(p: { sa_points?: BadgeAdmin["sa_points"]; level_points_mult?: number }): Promise<void> {
  const { error } = await client().rpc("admin_badge_points", { p });
  if (error) throw badgeError(error, "Không lưu được mức điểm.");
}
