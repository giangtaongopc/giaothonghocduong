// Chơi nhanh (GĐ-C, migration 023 + Edge Function quick-room / quick-media): chơi một mình và phòng mã 6 số.
// Không cần đăng nhập: mỗi lượt / phòng có "vé" ngẫu nhiên giữ trên máy này (localStorage) – máy chủ chỉ lưu bản băm.
// SECURITY: giao diện chỉ hiện / ẩn; máy chủ kiểm vé, tính điểm, giấu đáp án tới khi câu đóng.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError, client } from "./api";
import type { ContestResponse, RoundView } from "@/contest/types";

export { deviceId } from "./contestRoomsApi";

export type QuickMode = "sign" | "knowledge" | "situation" | "priority" | "mixed" | "match" | "yield" | "scene3d";
export type QuickCount = 5 | 10 | 20;

export interface QuickCatalog {
  /** count null + generated: máy tự sinh câu mỗi lượt (không có kho). */
  modes: { mode: QuickMode; count: number | null; enabled: boolean; generated?: boolean }[];
  tags: { slug: string; label: string; count: number }[];
}

export const QUICK_MESSAGES: Record<string, string> = {
  quick_mode_unavailable: "Chế độ này chưa đủ câu hỏi – sắp ra mắt.",
  quick_no_questions: "Chưa có câu nào khớp lựa chọn – thử bỏ bớt điều kiện (độ khó, chủ đề).",
  quick_rate_limited: "Bạn chơi nhiều quá rồi, nghỉ một chút rồi chơi tiếp nhé.",
  quick_room_limit: "Máy này đang mở đủ số phòng cho phép – kết thúc bớt phòng cũ rồi tạo phòng mới.",
  quick_invalid: "Lựa chọn chưa hợp lệ.",
  quick_busy: "Máy chủ đang bận, thử lại sau ít giây.",
  captcha_failed: "Xác minh “không phải người máy” chưa đạt, thử lại nhé.",
  quick_round_open: "Câu hiện tại chưa đóng – chờ hết giờ hoặc bấm “Đóng câu”.",
  quick_not_lobby: "Phòng đã bắt đầu.",
  quick_no_players: "Chưa có ai vào phòng.",
  quick_not_running: "Trận chưa bắt đầu hoặc đã kết thúc.",
  quick_kicked: "Chủ phòng đã mời bạn ra khỏi phòng.",
  "not allowed": "Phiên chơi trên máy này đã hết hạn.",
};

function quickError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "42883") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 023).", "needs_migration");
  const key = Object.keys(QUICK_MESSAGES).find((k) => e.message.includes(k));
  return new ApiError(key ? QUICK_MESSAGES[key] : "Chưa thực hiện được, thử lại sau nhé.", key ?? "quick_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw quickError(error);
  return data as T;
}

async function invoke<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().functions.invoke(fn, { body });
  if (!error) return data as T;
  let code = "quick_failed";
  if (error instanceof FunctionsHttpError) {
    try {
      code = ((await error.context.json()) as { error?: string }).error ?? code;
    } catch {
      /* lỗi chung */
    }
  }
  throw new ApiError(QUICK_MESSAGES[code] ?? "Chưa thực hiện được, thử lại sau nhé.", code);
}

// ---------------------------------------------------------------------------------------------------------------
// Vé trên máy
// ---------------------------------------------------------------------------------------------------------------
type TicketKind = "solo" | "host" | "player";
const key = (kind: TicketKind, id: string) => `tdm.quick.${kind}.${id}`;
export function saveTicket(kind: TicketKind, id: string, ticket: string) {
  try {
    localStorage.setItem(key(kind, id), ticket);
  } catch {
    /* trình duyệt chặn lưu trữ: chơi được tới khi tải lại trang */
    (window as unknown as Record<string, string>)[key(kind, id)] = ticket;
  }
}
export function loadTicket(kind: TicketKind, id: string): string | null {
  try {
    return localStorage.getItem(key(kind, id)) ?? (window as unknown as Record<string, string>)[key(kind, id)] ?? null;
  } catch {
    return (window as unknown as Record<string, string>)[key(kind, id)] ?? null;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Chơi một mình
// ---------------------------------------------------------------------------------------------------------------
export interface Saved {
  logged_in: boolean;
  can_save: boolean;
  /** Điểm XẾP HẠNG của lượt này (chỉ câu lần đầu đúng trong ngày – migration 024). */
  points?: number;
  cap_reached?: boolean;
}
export interface SoloState {
  server_now: string;
  session: { id: string; mode: QuickMode; total: number; finished: boolean; done: number; correct: number; score: number };
  round: RoundView | null;
  summary: { idx: number; kind: string; prompt: string; is_correct: boolean; points: number; answered: boolean }[] | null;
  saved: Saved;
}
export type AnswerError = "invalid" | "not_open" | "too_late" | "closed";
export const ANSWER_ERRORS: Record<AnswerError, string> = {
  invalid: "Câu trả lời chưa hợp lệ – chọn lại.",
  not_open: "Chưa tới lúc trả lời.",
  too_late: "Hết giờ rồi.",
  closed: "Câu đã đóng.",
};

export const quickCatalog = () => rpc<QuickCatalog>("quick_catalog");
/** Chế độ có câu máy tự sinh (Thuật toán E) – bắt đầu qua Edge Function quick-room (hạt giống, đáp án ở máy chủ). */
export const GENERATED_MODES: readonly QuickMode[] = ["yield", "mixed"];

export const soloStart = (mode: QuickMode, count: QuickCount, device: string, difficulty: number | null, tag: string | null) =>
  GENERATED_MODES.includes(mode)
    ? invoke<{ session_id: string; ticket: string; total: number }>("quick-room", { action: "solo", mode, count, difficulty, device_id: device })
    : rpc<{ session_id: string; ticket: string; total: number }>("quick_solo_start", {
        p_mode: mode,
        p_count: count,
        p_device: device,
        p_difficulty: difficulty,
        p_tag: tag,
      });
export const soloState = (id: string, ticket: string) => rpc<SoloState>("quick_solo_state", { p_session: id, p_ticket: ticket });
export const soloNext = (id: string, ticket: string) => rpc<SoloState>("quick_solo_next", { p_session: id, p_ticket: ticket });
export const soloAnswer = (id: string, ticket: string, item: string, idem: string, response: ContestResponse) =>
  rpc<{ ok: boolean; status?: string; error?: AnswerError; state?: SoloState }>("quick_solo_answer", {
    p_session: id,
    p_ticket: ticket,
    p_item: item,
    p_idem: idem,
    p_response: response,
  });

// ---------------------------------------------------------------------------------------------------------------
// Phòng nhiều người
// ---------------------------------------------------------------------------------------------------------------
export interface RankRow {
  player_id?: string;
  nickname: string;
  score: number;
  correct: number;
  rank: number;
}
export interface HostState {
  server_now: string;
  room: {
    id: string;
    code: string;
    mode: QuickMode;
    total: number;
    status: "lobby" | "running" | "finished";
    locked: boolean;
    current_idx: number;
    channel: string;
  };
  players: { id: string; nickname: string; online: boolean; answered: boolean }[];
  round: RoundView | null;
  stats: { answered: number; correct: number; choices: Record<string, number> } | null;
  answered: number;
  ranking: RankRow[];
}
export interface PlayerState {
  server_now: string;
  room: { id: string; mode: QuickMode; total: number; status: "lobby" | "running" | "finished"; locked: boolean; current_idx: number; channel: string };
  me: { id: string; nickname: string; score: number; rank: number | null };
  lobby: string[];
  round: RoundView | null;
  ranking: RankRow[] | null;
  saved: Saved | null;
}
export type JoinError = "invalid" | "rate_limited" | "not_found" | "kicked" | "started" | "locked" | "nickname_invalid" | "full" | "nickname_taken";
export const JOIN_ERRORS: Record<JoinError, string> = {
  invalid: "Thông tin chưa hợp lệ.",
  rate_limited: "Có quá nhiều lượt vào phòng từ mạng này – chờ vài phút rồi thử lại.",
  not_found: "Không tìm thấy phòng với mã này (mã sai hoặc phòng đã kết thúc).",
  kicked: "Bạn đã được mời ra khỏi phòng này.",
  started: "Phòng đã bắt đầu chơi.",
  locked: "Chủ phòng đã khoá phòng.",
  nickname_invalid: "Biệt danh 2–24 ký tự, không dùng ký tự đặc biệt hay từ ngữ không phù hợp.",
  full: "Phòng đã đủ người.",
  nickname_taken: "Biệt danh này đã có người dùng trong phòng – chọn tên khác nhé.",
};

export const roomCreate = (p: {
  mode: QuickMode;
  count: QuickCount;
  difficulty: number | null;
  tag: string | null;
  device_id: string;
  captcha_token: string | null;
}) => invoke<{ room_id: string; code: string; host_ticket: string; channel: string }>("quick-room", p);
export const roomJoin = (code: string, nickname: string, device: string) =>
  rpc<{ ok: boolean; error?: JoinError; room_id?: string; player_id?: string; nickname?: string; ticket?: string; rejoined?: boolean }>("quick_room_join", {
    p_code: code,
    p_nickname: nickname,
    p_device: device,
  });
export const hostState = (room: string, ticket: string) => rpc<HostState>("quick_room_host_state", { p_room: room, p_ticket: ticket });
export const playerState = (room: string, ticket: string) => rpc<PlayerState>("quick_room_player_state", { p_room: room, p_ticket: ticket });
export const roomPing = (room: string, ticket: string) => rpc<void>("quick_room_ping", { p_room: room, p_ticket: ticket });
export const roomKick = (room: string, ticket: string, player: string) => rpc<void>("quick_room_kick", { p_room: room, p_ticket: ticket, p_player: player });
export const roomLock = (room: string, ticket: string, locked: boolean) => rpc<void>("quick_room_lock", { p_room: room, p_ticket: ticket, p_locked: locked });
export const roomStart = (room: string, ticket: string) => rpc<void>("quick_room_start", { p_room: room, p_ticket: ticket });
export const roomClose = (room: string, ticket: string) => rpc<void>("quick_room_close", { p_room: room, p_ticket: ticket });
export const roomNext = (room: string, ticket: string) => rpc<{ finished: boolean; idx?: number }>("quick_room_next", { p_room: room, p_ticket: ticket });
export const roomAnswer = (room: string, ticket: string, round: string, idem: string, response: ContestResponse) =>
  rpc<{ ok: boolean; status?: string; error?: AnswerError }>("quick_room_answer", {
    p_room: room,
    p_ticket: ticket,
    p_round: round,
    p_idem: idem,
    p_response: response,
  });

/** Đường dẫn hình / video của câu đang hiện (R2, ký 15 phút). */
export const quickMedia = (kind: TicketKind, id: string, ticket: string) =>
  invoke<{ urls: Record<string, string> }>("quick-media", { kind, id, ticket }).then((r) => r.urls);
