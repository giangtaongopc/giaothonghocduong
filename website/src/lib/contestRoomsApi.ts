// Gọi máy chủ cho PHÒNG THI (chế độ thi đấu, migration 017): giáo viên tạo / điều hành phòng; học sinh vào phòng bằng
// tài khoản mã học sinh + mã chỗ; máy chiếu xem bảng điểm bằng mã xem riêng.
// SECURITY: giao diện chỉ ẩn/hiện – mọi hàm SQL tự kiểm tra chủ phòng / chỗ ngồi đã duyệt + đúng máy.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { ApiError } from "./api";
import type { ContestResponse, RoundView } from "@/contest/types";

function client() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase;
}

const MESSAGES: [string, string, string][] = [
  ["not staff", "forbidden", "Tài khoản chưa có quyền giáo viên."],
  ["not authenticated", "auth", "Cần đăng nhập."],
  ["not allowed", "forbidden", "Bạn không còn ở phòng này trên máy này."],
  ["contest_room_not_found", "not_found", "Không tìm thấy phòng (đã xoá, hoặc không phải phòng của bạn)."],
  ["contest_set_not_found", "not_found", "Không tìm thấy bộ đề."],
  ["contest_set_not_ready", "not_ready", "Bộ đề chưa \"Sẵn sàng\": cần đủ 4 phần, mỗi phần có câu, câu còn được duyệt."],
  ["contest_no_school", "invalid", "Tài khoản giáo viên chưa gắn trường – nhờ quản trị gắn trường trước khi tạo phòng."],
  ["contest_member_duplicate", "invalid", "Một học sinh được xếp vào hai đội."],
  ["contest_member_not_in_school", "invalid", "Có thành viên không phải học sinh của trường."],
  ["contest_room_locked", "locked", "Phòng đã bắt đầu / đã khoá – thao tác này không còn dùng được."],
  ["contest_seat_in_use", "invalid", "Chỗ này đang có người – mời ra trước khi cấp lại mã."],
  ["contest_seat_not_found", "not_found", "Chỗ ngồi không còn ở trạng thái phù hợp (tải lại trang)."],
  ["contest_reason_required", "invalid", "Cần ghi lý do (ít nhất 3 ký tự)."],
  ["contest_gate_not_ready", "invalid", "Chưa đủ điều kiện bắt đầu: còn chỗ / đội chưa sẵn sàng (hoặc bấm \"Bỏ qua người vắng\")."],
  ["contest_member_missing", "invalid", "Chưa chọn bạn thi phần này."],
  ["contest_member_used", "invalid", "Bạn này đã thi một phần khác – mỗi bạn chỉ thi một phần."],
  ["contest_member_not_found", "not_found", "Không tìm thấy thành viên đội."],
  ["contest_part_started", "invalid", "Phần này đã bắt đầu – không đổi người được."],
  ["contest_part_missing", "invalid", "Chỗ của bạn chưa được xếp phần thi."],
  ["contest_viewer_not_found", "not_found", "Mã máy chiếu không còn."],
  ["contest_room_invalid", "invalid", "Thông tin phòng chưa hợp lệ."],
  ["student_not_in_school", "invalid", "Có học sinh không thuộc trường này."],
  ["check constraint", "invalid", "Tên đội / tên phòng 2–40 ký tự, không dùng ký tự < > và từ ngữ không phù hợp."],
  ["duplicate key", "invalid", "Tên / màu đội bị trùng."],
  ["contest_round_open", "invalid", "Câu hiện tại chưa đóng – chờ hết giờ hoặc bấm “Đóng câu”."],
  ["contest_round_not_found", "not_found", "Lượt câu hỏi không còn mở."],
  ["contest_not_running", "invalid", "Trận chưa chạy / đã kết thúc."],
  ["contest_not_started", "invalid", "Chưa tới giờ bắt đầu – chờ đếm ngược."],
  ["contest_paused", "invalid", "Phòng đang tạm dừng."],
  ["contest_not_paused", "invalid", "Phòng không ở trạng thái tạm dừng."],
  ["contest_skipped", "invalid", "Bạn được bỏ qua ở phần này."],
  ["contest_wrong_mode", "invalid", "Thao tác này không dùng cho loại phòng này."],
  ["contest_not_finished", "invalid", "Trận chưa kết thúc – bấm “Kết thúc trận” trước."],
  ["contest_room_finalized", "locked", "Kết quả đã xác nhận – không sửa được nữa."],
  ["contest_no_tie", "invalid", "Không còn đội nào bằng hạng – không cần câu hỏi phụ."],
  ["contest_tiebreak_running", "invalid", "Đang câu hỏi phụ – bấm “Xong câu hỏi phụ” để tính lại xếp hạng."],
  ["contest_no_tiebreak_item", "invalid", "Bộ đề hết câu hỏi phụ – thêm câu phụ vào bộ đề cho trận sau, hoặc xác nhận kết quả đồng hạng."],
];

function roomsError(error: { message: string; code?: string }): ApiError {
  if (error.code === "PGRST202" || error.code === "42883") {
    return new ApiError("Máy chủ chưa được cập nhật: cần chạy migration 017 (phòng thi) trong Supabase.", "needs_migration");
  }
  const hit = MESSAGES.find(([k]) => error.message.includes(k));
  return hit ? new ApiError(hit[2], hit[1]) : new ApiError("Thao tác chưa thành công, thử lại sau.", "contest_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw roomsError(error);
  return data as T;
}

// ---------------------------------------------------------------------------------------------------------------
// Kiểu dữ liệu
// ---------------------------------------------------------------------------------------------------------------
export type RoomMode = "per_student" | "per_team";
export type RoomStatus = "setup" | "lobby" | "running" | "paused" | "finished" | "cancelled";
export type SeatStatus = "open" | "pending" | "approved" | "rejected" | "removed";
export type TeamColor = "red" | "blue" | "yellow" | "green" | "orange" | "purple" | "teal" | "pink";

/** Thẻ học sinh – CHỈ giáo viên thấy (mã HS, lớp, họ tên thật, biệt danh). */
export interface StudentCard {
  user_id: string;
  login_code: string | null;
  class_name: string | null;
  display_name: string;
  full_name: string | null;
}

export interface SeatCode {
  seat_id: string;
  team_idx: number;
  slot: number;
  part: number | null;
  code: string;
}

export interface RoomListRow {
  id: string;
  title: string;
  mode: RoomMode;
  status: RoomStatus;
  code: string | null;
  created_at: string;
  start_at: string | null;
  expires_at: string;
  seats: number;
  approved: number;
  pending: number;
}

export interface RoomSeat {
  id: string;
  team_id: string;
  slot: number;
  part: number | null;
  status: SeatStatus;
  nickname: string | null;
  student: StudentCard | null;
  claimed_at: string | null;
  approved_at: string | null;
  ready: boolean;
  ready_part: number | null;
  last_seen_at: string | null;
  device_pending: boolean;
  code_active: boolean;
  code_expires_at: string | null;
  rejoin_active: boolean;
  skipped: boolean;
  points: number;
}

export interface RoomMember {
  id: string;
  part: number | null;
  nickname: string;
  student: StudentCard | null;
  points: number;
}

export interface RoomTeam {
  id: string;
  idx: number;
  name: string;
  color: TeamColor;
  members: RoomMember[];
}

export interface GateMissing {
  team_id: string;
  seat_id: string;
  slot?: number;
  part: number | null;
  status: SeatStatus;
  ready: boolean;
  member?: boolean;
}

export interface RoomDetail {
  server_now: string;
  room: {
    id: string;
    title: string;
    mode: RoomMode;
    status: RoomStatus;
    code: string | null;
    auto_approve: boolean;
    rejoin_needs_teacher: boolean;
    locked_at: string | null;
    start_at: string | null;
    current_part: number | null;
    expires_at: string;
    created_at: string;
    set_id: string | null;
    part_state: "play" | "gate";
  };
  items: Record<string, number>;
  teams: RoomTeam[];
  seats: RoomSeat[];
  skips: { team_id: string; seat_id: string | null; part: number; reason: string; created_at: string }[];
  viewers: { id: string; created_at: string; expires_at: string; revoked_at: string | null }[];
  blocked: { student: StudentCard; wait_seconds: number }[];
  banned: { student: StudentCard; reason: string | null; created_at: string }[];
  gate: { missing: GateMissing[]; active: number; can_start: boolean };
}

export interface RoomEvent {
  id: number;
  created_at: string;
  actor: string | null;
  actor_role: string | null;
  action: string;
  target: Record<string, unknown>;
  reason: string | null;
}

// ---------------------------------------------------------------------------------------------------------------
// Giáo viên
// ---------------------------------------------------------------------------------------------------------------
export interface RoomCreateInput {
  set_id: string;
  title: string;
  mode: RoomMode;
  /** Chỉ tài khoản quản trị (không gắn trường): trường của phòng. Giáo viên: luôn là trường của mình. */
  school_id?: string;
  auto_approve: boolean;
  rejoin_needs_teacher: boolean;
  teams: { name: string; color?: TeamColor; members?: string[] }[];
}

export const createRoom = (input: RoomCreateInput) =>
  rpc<{ room_id: string; code: string; seat_codes: SeatCode[] }>("contest_room_create", { p: input });
export const listRooms = () => rpc<RoomListRow[]>("contest_room_list");
export const getRoom = (id: string) => rpc<RoomDetail>("contest_room_get", { p_room: id });
export const roomEvents = (id: string) => rpc<RoomEvent[]>("contest_room_events", { p_room: id, p_limit: 200 });

export const reissueSeat = (room: string, seat: string | null) => rpc<SeatCode[]>("contest_seat_reissue", { p_room: room, p_seat: seat });
export const decideSeat = (room: string, seat: string, approve: boolean, reason?: string) =>
  rpc<void>("contest_seat_decide", { p_room: room, p_seat: seat, p_approve: approve, p_reason: reason ?? null });
export const removeSeat = (room: string, seat: string, reason: string) => rpc<void>("contest_seat_remove", { p_room: room, p_seat: seat, p_reason: reason });
export const rejoinCode = (room: string, seat: string) => rpc<string>("contest_seat_rejoin_code", { p_room: room, p_seat: seat });
export const confirmDevice = (room: string, seat: string) => rpc<void>("contest_seat_confirm_device", { p_room: room, p_seat: seat });
export const setSeatPart = (room: string, seat: string, part: number) => rpc<void>("contest_seat_set_part", { p_room: room, p_seat: seat, p_part: part });
export const setMemberPart = (room: string, member: string, part: number | null) =>
  rpc<void>("contest_member_set_part", { p_room: room, p_member: member, p_part: part });
export const unblockStudent = (room: string, user: string) => rpc<void>("contest_unblock", { p_room: room, p_user: user });
export const newRoomCode = (room: string) => rpc<string>("contest_room_new_code", { p_room: room });
export const createViewer = (room: string, hours: number) => rpc<string>("contest_viewer_create", { p_room: room, p_hours: hours });
export const revokeViewer = (room: string, viewer: string) => rpc<void>("contest_viewer_revoke", { p_room: room, p_viewer: viewer });
export const skipAbsent = (room: string, reason: string) => rpc<number>("contest_skip_absent", { p_room: room, p_reason: reason });
export const startRoom = (room: string) => rpc<string>("contest_start", { p_room: room });
export const cancelRoom = (room: string, reason: string) => rpc<void>("contest_room_cancel", { p_room: room, p_reason: reason });

export const setStudentNames = (school: string, rows: { user_id: string; full_name: string }[]) =>
  rpc<number>("set_student_full_names", { p_school: school, p_rows: rows });

// ---------------------------------------------------------------------------------------------------------------
// Học sinh
// ---------------------------------------------------------------------------------------------------------------
export type JoinError =
  | "not_student"
  | "invalid"
  | "rate_limited"
  | "wrong_code"
  | "banned"
  | "wrong_school"
  | "need_rejoin"
  | "room_locked"
  | "not_team_member"
  | "nickname_invalid"
  | "seat_taken";

export interface JoinResult {
  ok: boolean;
  error?: JoinError;
  wait_seconds?: number;
  room_id?: string;
  status?: "pending" | "approved" | "device_pending";
}

export const JOIN_ERRORS: Record<JoinError, string> = {
  not_student: "Cần đăng nhập bằng tài khoản mã học sinh do thầy cô cấp.",
  invalid: "Thiếu thông tin – tải lại trang rồi thử lại.",
  rate_limited: "Bạn nhập sai nhiều lần – tạm chờ rồi thử lại (hoặc nhờ thầy cô gỡ chặn).",
  wrong_code: "Mã phòng hoặc mã chỗ chưa đúng (mã chỗ chỉ dùng được một lần).",
  banned: "Bạn đã được mời ra khỏi phòng này.",
  wrong_school: "Phòng này dành cho học sinh trường khác.",
  need_rejoin: "Chỗ của bạn đang ở máy khác. Nhờ thầy cô cấp “mã vào lại” để chuyển sang máy này.",
  room_locked: "Phòng đã bắt đầu thi – không nhận người mới.",
  not_team_member: "Mã này là máy của đội khác – đăng nhập bằng tài khoản một thành viên của đội.",
  nickname_invalid: "Biệt danh chưa hợp lệ (2–24 ký tự, không ký tự đặc biệt). Đổi biệt danh ở trang Hồ sơ.",
  seat_taken: "Chỗ này vừa có người nhận.",
};

export const joinRoom = (roomCode: string, seatCode: string, device: string) =>
  rpc<JoinResult>("contest_join", { p_room_code: roomCode, p_seat_code: seatCode, p_device: device });
export const rejoinRoom = (roomCode: string, code: string, device: string) =>
  rpc<JoinResult>("contest_rejoin", { p_room_code: roomCode, p_rejoin_code: code, p_device: device });

export type Access = "none" | "removed" | "cancelled" | "other_device" | "device_pending" | "pending" | "approved";

export interface MyState {
  server_now: string;
  /** Đồng hồ phòng (đứng yên khi tạm dừng) – mốc của lượt so với đồng hồ này. */
  room_now?: string;
  access: Access;
  room?: {
    id: string;
    title: string;
    mode?: RoomMode;
    status?: RoomStatus;
    current_part?: number | null;
    part_state?: "play" | "gate";
    locked?: boolean;
    start_at?: string | null;
    paused?: boolean;
  };
  progress?: { total: number; done: number };
  round?: RoundView | null;
  team?: { id?: string; idx?: number; name: string; color: TeamColor };
  me?: { seat_id?: string; slot: number; part: number | null; nickname: string; ready_part?: number | null; ready?: boolean; finished?: boolean; skipped?: boolean };
  roster?: { id?: string; slot?: number; part: number | null; nickname: string; ready?: boolean; is_me: boolean }[];
  score?: { me: number; team: number };
}

export const myState = (room: string, device: string) => rpc<MyState>("contest_my_state", { p_room: room, p_device: device });
export const heartbeat = (room: string, device: string) => rpc<string>("contest_heartbeat", { p_room: room, p_device: device });
export const setReady = (room: string, device: string, ready: boolean) => rpc<void>("contest_ready", { p_room: room, p_device: device, p_ready: ready });
export const chooseMember = (room: string, device: string, member: string) =>
  rpc<void>("contest_choose_member", { p_room: room, p_device: device, p_member: member });
export const serverTime = () => rpc<string>("contest_server_time");

// ---------------------------------------------------------------------------------------------------------------
// Chạy câu hỏi (giai đoạn 5)
// ---------------------------------------------------------------------------------------------------------------
export type AnswerError = "invalid" | "closed" | "skipped" | "paused" | "not_open" | "too_late";
export interface AnswerResult {
  ok: boolean;
  status?: "saved" | "duplicate";
  error?: AnswerError;
  received_at?: string;
  elapsed_ms?: number;
}
export const ANSWER_ERRORS: Record<AnswerError, string> = {
  invalid: "Câu trả lời chưa hợp lệ – chọn lại.",
  closed: "Câu đã đóng.",
  skipped: "Bạn được bỏ qua ở phần này.",
  paused: "Phòng đang tạm dừng – chờ thầy cô cho tiếp tục rồi gửi lại.",
  not_open: "Chưa tới lúc trả lời.",
  too_late: "Hết giờ – câu trả lời tới quá muộn.",
};

/** Đủ thiết bị: lấy câu tiếp theo của phần mình (câu đang mở thì trả lại chính câu đó). */
export const nextQuestion = (room: string, device: string) => rpc<MyState>("contest_next", { p_room: room, p_device: device });
/** idem: khoá idempotency của lượt – gửi lại (mất mạng) dùng đúng khoá cũ → máy chủ chỉ ghi một dòng. */
export const sendAnswer = (round: string, device: string, idem: string, response: ContestResponse) =>
  rpc<AnswerResult>("contest_answer", { p_round: round, p_device: device, p_idem: idem, p_response: response });

export async function roundMediaUrls(round: string, device: string): Promise<Record<string, string>> {
  const { data, error } = await client().functions.invoke("contest-media", { body: { action: "round_media", round_id: round, device_id: device } });
  if (error) throw new ApiError("Không tải được hình / video của câu.", "media_failed");
  return (data as { urls: Record<string, string> }).urls;
}

export interface PlaySeat {
  seat_id: string;
  team_id: string;
  part: number | null;
  nickname: string | null;
  total: number;
  answered: number;
  current: { round_id: string; position: number; deadline_at: string; closed: boolean } | null;
  finished: boolean;
  points: number;
  last_seen_at: string | null;
}
export interface RoomPlay {
  server_now: string;
  room_now: string;
  status: RoomStatus;
  part_state: "play" | "gate";
  current_part: number | null;
  start_at: string | null;
  paused: boolean;
  seats: PlaySeat[];
  round: {
    round_id: string;
    attempt: number;
    read_at: string;
    revealed_at: string;
    deadline_at: string;
    closed: boolean;
    position: number;
    total: number;
    prompt: string | null;
    answered: number;
    active: number;
  } | null;
}
export const roomPlay = (room: string) => rpc<RoomPlay>("contest_room_play", { p_room: room });
export const teamNext = (room: string) => rpc<{ round?: string; gate?: number; done?: boolean }>("contest_team_next", { p_room: room });
export const partStart = (room: string) => rpc<string>("contest_part_start", { p_room: room });
export const closeRound = (room: string, round: string) => rpc<void>("contest_round_close", { p_room: room, p_round: round });
export const extendRound = (room: string, round: string, seconds: number, reason: string) =>
  rpc<void>("contest_round_extend", { p_room: room, p_round: round, p_seconds: seconds, p_reason: reason });
export const retryRound = (room: string, round: string, reason: string) => rpc<string>("contest_round_retry", { p_room: room, p_round: round, p_reason: reason });
export const pauseRoom = (room: string, reason: string) => rpc<void>("contest_pause", { p_room: room, p_reason: reason });
export const resumeRoom = (room: string) => rpc<string>("contest_resume", { p_room: room });
export const finishRoom = (room: string) => rpc<void>("contest_room_finish", { p_room: room });

// ---------------------------------------------------------------------------------------------------------------
// Kết quả (giai đoạn 7): xếp hạng + câu hỏi phụ + chốt kết quả + báo cáo Excel
// ---------------------------------------------------------------------------------------------------------------
/** Một dòng bảng xếp hạng: điểm giảm dần → tổng thời gian câu đúng tăng dần → câu hỏi phụ. */
export interface Standing {
  team_id: string;
  idx: number;
  name: string;
  color: TeamColor;
  points: number;
  /** Tổng thời gian (ms) các câu trả lời đúng – bằng điểm thì ít hơn xếp trên. */
  time_ms: number;
  correct: number;
  answered: number;
  by_part: Record<"1" | "2" | "3" | "4", number>;
  tb_wins: number;
  tb_best_ms: number | null;
  rank: number;
  /** Còn đội khác cùng hạng (bằng cả điểm, thời gian, câu phụ). */
  tied: boolean;
}
export interface Finalized {
  at: string;
  sha256: string;
}
export interface RoomStandings {
  status: RoomStatus;
  mode: RoomMode;
  current_part: number | null;
  standings: Standing[];
  finalized: Finalized | null;
  tiebreak_left: number;
}
export interface ReportPerson {
  team_idx: number;
  team: string;
  part: number | null;
  slot: number | null;
  nickname: string | null;
  class_name: string | null;
  login_code: string | null;
  full_name: string | null;
  points: number;
  correct: number;
  time_ms: number;
}
export interface ReportAnswer {
  team_idx: number;
  team: string;
  nickname: string | null;
  part: number;
  position: number;
  is_correct: boolean;
  points: number;
  rank: number | null;
  elapsed_ms: number;
}
export interface ReportItem {
  part: number;
  position: number;
  kind: string;
  prompt: string | null;
  answered: number;
  wrong: number;
  missed: number;
}
export interface RoomReport {
  room: { title: string; mode: RoomMode; status: RoomStatus; started_at: string | null; finished_at: string | null };
  finalized: Finalized | null;
  standings: Standing[];
  people: ReportPerson[];
  answers: ReportAnswer[];
  items: ReportItem[];
}
export const roomStandings = (room: string) => rpc<RoomStandings>("contest_room_standings", { p_room: room });
/** Câu hỏi phụ cho các đội đang bằng hạng (sau khi kết thúc trận, trước khi chốt). */
export const tiebreakStart = (room: string) => rpc<string>("contest_tiebreak_start", { p_room: room });
/** Chốt kết quả – bản không sửa được, trả mã băm SHA-256. */
export const finalizeResults = (room: string) => rpc<{ sha256: string }>("contest_results_finalize", { p_room: room });
export const roomReport = (room: string) => rpc<RoomReport>("contest_room_report", { p_room: room });
/** Học sinh: bảng xếp hạng của phòng (không thông tin cá nhân). */
export const myStandings = (room: string, device: string) =>
  rpc<{ my_team: string; standings: Standing[]; finalized: boolean }>("contest_my_standings", { p_room: room, p_device: device });

/** Đường dẫn hình / video của phần mình (Edge Function contest-media, đã kiểm tra chỗ + máy). */
export async function roomMediaUrls(room: string, device: string): Promise<Record<string, string>> {
  const { data, error } = await client().functions.invoke("contest-media", { body: { action: "room_media", room_id: room, device_id: device } });
  if (error) {
    if (error instanceof FunctionsHttpError) throw new ApiError("Không tải được hình / video của phần thi.", "media_failed");
    throw new ApiError("Mất kết nối khi tải hình / video.", "network");
  }
  return (data as { urls: Record<string, string> }).urls;
}

// ---------------------------------------------------------------------------------------------------------------
// Máy chiếu (không cần đăng nhập)
// ---------------------------------------------------------------------------------------------------------------
export interface ViewerRound {
  part: number;
  position: number;
  kind: string;
  prompt: string | null;
  total: number;
  read_at: string;
  revealed_at: string;
  deadline_at: string;
  closed: boolean;
  answered: number;
  active: number;
  /** Chỉ có sau khi hiện đáp án (hết giờ đọc đề). */
  options: { id: string; text: string }[] | null;
  /** Chỉ có khi câu đã đóng. */
  correct: string | null;
}
export interface ViewerState {
  ok: boolean;
  error?: "invalid" | "rate_limited";
  wait_seconds?: number;
  server_now?: string;
  room_now?: string;
  expires_at?: string;
  room?: {
    title: string;
    mode: RoomMode;
    status: RoomStatus;
    start_at: string | null;
    current_part: number | null;
    part_state: "play" | "gate";
    paused: boolean;
    finalized: boolean;
  };
  round?: ViewerRound | null;
  standings?: Standing[];
  teams?: {
    idx: number;
    name: string;
    color: TeamColor;
    players: { nickname: string; part: number | null; ready: boolean; finished: boolean; answered: number; total: number }[];
  }[];
}

export const viewerState = (token: string) => rpc<ViewerState>("contest_viewer_state", { p_token: token });

// ---------------------------------------------------------------------------------------------------------------
// Mã thiết bị (một chỗ – một máy): sinh 1 lần, lưu trong trình duyệt
// ---------------------------------------------------------------------------------------------------------------
const DEVICE_KEY = "tdm.contest.device";

export function deviceId(): string {
  try {
    const v = localStorage.getItem(DEVICE_KEY);
    if (v && /^[0-9a-f-]{36}$/.test(v)) return v;
    const id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    // Trình duyệt chặn lưu trữ: dùng mã theo phiên (tải lại trang = máy mới → cần mã vào lại)
    const w = window as unknown as { __tdmDevice?: string };
    w.__tdmDevice ??= crypto.randomUUID();
    return w.__tdmDevice;
  }
}

/** Mã phòng / mã chỗ: chữ hoa, bỏ dấu cách / gạch (máy chủ cũng tự chuẩn hoá). */
export const normalizeCode = (s: string) => s.toUpperCase().replace(/[\s-]/g, "");

/** In mã chỗ dễ đọc: ABCD-EFGH. */
export const prettyCode = (s: string) => (s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4)}` : s);
