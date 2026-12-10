// Sa hình A1 – PHÒNG THI THỬ nhiều người (migration 030). Không cần đăng nhập: "vé" ngẫu nhiên giữ trên máy (localStorage),
// máy chủ chỉ lưu bản băm. SECURITY: giao diện chỉ hiện / ẩn; máy chủ kiểm vé, xếp số báo danh, giờ xuất phát, chấm lại điểm.
import { ApiError, client } from "./api";
import type { TrialStats } from "@/game/sahinh/session";
import type { Fault } from "@/game/sahinh/faults";
import type { DrillId } from "@/game/sahinh/course";
import type { SaResultFault } from "./saHinhApi";

export { deviceId } from "./contestRoomsApi";

export interface SaRoomInfo {
  id: string;
  code?: string;
  drill: DrillId;
  assist: "luyen" | "thi";
  gap_sec: number;
  lead_sec: number;
  status: "lobby" | "running" | "finished";
  locked: boolean;
  started_at: string | null;
  channel: string;
}
export interface SaRoomPlayer {
  id?: string;
  nickname: string;
  sbd?: number;
  xe?: number;
  start_at?: string;
  online?: boolean;
  submitted: boolean;
  score?: number;
  passed?: boolean;
  completed?: boolean;
  fail_reason?: string;
  duration_sec?: number;
  faults?: SaResultFault[];
}
export interface SaRoomHostState {
  server_now: string;
  room: SaRoomInfo;
  players: SaRoomPlayer[];
}
export interface SaRoomPlayerState {
  server_now: string;
  room: SaRoomInfo;
  me: SaRoomPlayer & { id: string };
  players: SaRoomPlayer[];
}

export const SA_ROOM_MESSAGES: Record<string, string> = {
  sa_room_invalid: "Lựa chọn chưa hợp lệ.",
  sa_room_limit: "Máy này đang mở đủ số phòng cho phép – kết thúc bớt phòng cũ rồi tạo phòng mới.",
  sa_room_rate_limited: "Tạo phòng nhiều quá, thử lại sau ít phút.",
  sa_room_busy: "Máy chủ đang bận, thử lại sau ít giây.",
  sa_room_not_lobby: "Phòng đã bắt đầu.",
  sa_room_no_players: "Chưa có thí sinh nào vào phòng.",
  sa_room_not_running: "Chưa tới lượt hoặc phòng đã kết thúc.",
  sa_room_kicked: "Giám khảo đã mời bạn ra khỏi phòng.",
  sa_result_invalid: "Kết quả không hợp lệ.",
  "not allowed": "Phiên trên máy này đã hết hạn.",
};
function roomError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "42883") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 030).", "needs_migration");
  const key = Object.keys(SA_ROOM_MESSAGES).find((k) => e.message.includes(k));
  return new ApiError(key ? SA_ROOM_MESSAGES[key] : "Chưa thực hiện được, thử lại sau nhé.", key ?? "sa_room_failed");
}
async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw roomError(error);
  return data as T;
}

const key = (kind: "host" | "player", id: string) => `tdm.sahinh.${kind}.${id}`;
export function saveRoomTicket(kind: "host" | "player", id: string, ticket: string) {
  try {
    localStorage.setItem(key(kind, id), ticket);
  } catch {
    (window as unknown as Record<string, string>)[key(kind, id)] = ticket;
  }
}
export function loadRoomTicket(kind: "host" | "player", id: string): string | null {
  try {
    return localStorage.getItem(key(kind, id)) ?? (window as unknown as Record<string, string>)[key(kind, id)] ?? null;
  } catch {
    return (window as unknown as Record<string, string>)[key(kind, id)] ?? null;
  }
}

export type SaJoinError = "invalid" | "rate_limited" | "not_found" | "kicked" | "started" | "locked" | "nickname_invalid" | "full" | "nickname_taken";
export const SA_JOIN_ERRORS: Record<SaJoinError, string> = {
  invalid: "Thông tin chưa hợp lệ.",
  rate_limited: "Nhiều người vào quá, thử lại sau ít giây.",
  not_found: "Không có phòng với mã này (hoặc phòng đã kết thúc).",
  kicked: "Bạn đã được mời ra khỏi phòng này.",
  started: "Phòng đã bắt đầu thi.",
  locked: "Giám khảo đã khoá phòng.",
  nickname_invalid: "Biệt danh 2–24 ký tự, không dùng ký tự đặc biệt hay từ ngữ không phù hợp.",
  full: "Phòng đã đủ 40 thí sinh.",
  nickname_taken: "Biệt danh này đã có người dùng trong phòng – chọn tên khác nhé.",
};

export const saRoomCreate = (device: string, drill: DrillId, assist: "luyen" | "thi", gap: number) =>
  rpc<{ room_id: string; code: string; host_ticket: string; channel: string }>("sa_room_create", {
    p_device: device,
    p_drill: drill,
    p_assist: assist,
    p_gap: gap,
  });
export const saRoomJoin = (code: string, nickname: string, device: string) =>
  rpc<{ ok: boolean; error?: SaJoinError; room_id?: string; player_id?: string; nickname?: string; ticket?: string; rejoined?: boolean }>("sa_room_join", {
    p_code: code,
    p_nickname: nickname,
    p_device: device,
  });
export const saRoomHostState = (room: string, ticket: string) => rpc<SaRoomHostState>("sa_room_host_state", { p_room: room, p_ticket: ticket });
export const saRoomPlayerState = (room: string, ticket: string) => rpc<SaRoomPlayerState>("sa_room_player_state", { p_room: room, p_ticket: ticket });
export const saRoomPing = (room: string, ticket: string) => rpc<void>("sa_room_ping", { p_room: room, p_ticket: ticket });
export const saRoomKick = (room: string, ticket: string, player: string) => rpc<void>("sa_room_kick", { p_room: room, p_ticket: ticket, p_player: player });
export const saRoomLock = (room: string, ticket: string, locked: boolean) => rpc<void>("sa_room_lock", { p_room: room, p_ticket: ticket, p_locked: locked });
export const saRoomStart = (room: string, ticket: string) => rpc<void>("sa_room_start", { p_room: room, p_ticket: ticket });
export const saRoomFinish = (room: string, ticket: string) => rpc<void>("sa_room_finish", { p_room: room, p_ticket: ticket });

const round1 = (n: number) => Math.round(n * 10) / 10;
export const saRoomSubmit = (room: string, ticket: string, stats: TrialStats, faults: Fault[]) =>
  rpc<{ ok: boolean; saved: boolean | null }>("sa_room_submit", {
    p_room: room,
    p_ticket: ticket,
    p_data: {
      engine: stats.engine,
      device: stats.device,
      completed: stats.completed,
      failReason: stats.failReason,
      durationSec: round1(stats.durationSec),
      distanceM: round1(stats.distanceM),
      routeDevCm: round1(stats.routeDevCm),
      faults: faults.slice(0, 60).map((f) => ({ code: f.code, t: round1(f.t), points: f.points })),
    },
  });
