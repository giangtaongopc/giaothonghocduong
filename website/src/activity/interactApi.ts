// Tương tác dưới bài viết Hoạt động (migration 061): biểu cảm, bình luận, báo cáo, bình chọn tháng, câu hỏi nhanh có điểm.
// Gọi qua supabase-js để gửi kèm phiên đăng nhập (khách vẫn xem được). Máy chủ kiểm lại mọi điều kiện.
import { client } from "@/lib/api";

export type ReactionKind = "like" | "clap" | "helmet" | "wow";
export interface Reactions {
  counts: Partial<Record<ReactionKind, number>>;
  mine: ReactionKind | null;
}
export interface CommentItem {
  id: string;
  nick: string;
  avatar: string | null;
  body: string;
  preset: boolean;
  pending: boolean;
  mine: boolean;
  at: string;
  replies?: CommentItem[];
}
export interface CommentList {
  mode: "preset" | "moderated" | "off";
  can_free: boolean;
  can_interact: boolean;
  items: CommentItem[];
}
export interface VoteState {
  month: string;
  eligible: boolean;
  can_vote: boolean;
  mine: string | null;
}
export interface QuizResult {
  correct: boolean;
  answer: string;
  explanation?: string;
  points: number;
  saved: boolean;
  signed_in: boolean;
}

const ERRORS: Record<string, string> = {
  not_eligible: "Cần đăng nhập và hoàn tất hồ sơ (học sinh từ 16 tuổi trở xuống cần phụ huynh đồng ý) mới tương tác được.",
  rate_limited: "Bạn thao tác hơi nhanh – nghỉ một chút rồi thử lại nhé.",
  comments_off: "Bài này đã tắt bình luận.",
  free_not_allowed: "Bài này chỉ nhận câu bình luận có sẵn.",
  bad_words: "Bình luận có từ chưa phù hợp – sửa lại giúp mình nhé.",
  no_links: "Bình luận không được chứa đường link.",
  no_contact: "Không ghi email hay số điện thoại trong bình luận (để giữ an toàn cho các bạn).",
  bad_comment: "Bình luận cần từ 2 đến 500 ký tự.",
  bad_parent: "Chỉ trả lời được bình luận gốc.",
  not_votable: "Chỉ bình chọn được bài đăng trong tháng này.",
  not_found: "Không tìm thấy nội dung (có thể đã được gỡ).",
};

function fail(e: { message?: string } | null): never {
  const msg = e?.message ?? "";
  const key = Object.keys(ERRORS).find((k) => msg.includes(k));
  if (msg.includes("permission denied")) throw new Error(ERRORS.not_eligible);
  throw new Error(key ? ERRORS[key] : "Chưa gửi được – kiểm tra mạng rồi thử lại.");
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) fail(error);
  return data as T;
}

export const getReactions = (post: string) => rpc<Reactions | null>("activity_reactions_get", { p_post: post });
export const react = (post: string, kind: ReactionKind | null) => rpc<Reactions>("activity_react", { p_post: post, p_kind: kind });
export const getPresets = () => rpc<{ id: string; body: string }[]>("activity_comment_presets_list", {});
export const getComments = (post: string) => rpc<CommentList | null>("activity_comments_list", { p_post: post });
export const addComment = (post: string, c: { preset?: string; body?: string; parent?: string }) =>
  rpc<{ id: string; status: "visible" | "pending" }>("activity_comment_add", {
    p_post: post,
    p_preset: c.preset ?? null,
    p_body: c.body ?? null,
    p_parent: c.parent ?? null,
  });
export const deleteComment = (id: string) => rpc<void>("activity_comment_delete", { p_id: id });
export const reportComment = (id: string, reason: string) => rpc<void>("activity_report_comment", { p_id: id, p_reason: reason, p_note: null });
export const getVoteState = (post: string) => rpc<VoteState>("activity_vote_state", { p_post: post });
export const vote = (post: string) => rpc<VoteState>("activity_vote", { p_post: post });
export const answerQuiz = (slug: string, question: string, choice: string) =>
  rpc<QuizResult>("activity_quiz_answer", { p_slug: slug, p_question: question, p_choice: choice });
