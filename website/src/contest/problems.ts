// Lời giải thích (tiếng Việt) cho các mã lỗi "chưa duyệt được" do database trả về (migration 012, 013).

import { CONTEST_BASIS_PROBLEM_LABELS, type ContestBasisProblem } from "@/lib/contestBasis";

const OTHER: Record<string, string> = {
  // Cấu trúc câu hỏi
  options_invalid: "Danh sách lựa chọn sai dạng.",
  answer_invalid: "Đáp án sai dạng.",
  option_invalid: "Có lựa chọn trống, quá dài hoặc có ký tự < >.",
  option_id_duplicate: "Hai lựa chọn trùng mã.",
  option_count: "Số lựa chọn chưa đúng (câu chọn: 2–4; sắp xếp: 3–6; ghép: 2–5 xe, 2–6 chức năng).",
  option_id_choice: "Câu chọn đáp án chỉ dùng các ô A, B, C, D.",
  answer_choice: "Đáp án đúng phải là một trong các lựa chọn.",
  answer_levels: "Đáp án sắp xếp phải ghi mức (1–5) cho đủ từng xe.",
  answer_levels_flat: "Các xe đều cùng một mức – câu sắp xếp phải có ít nhất 2 mức khác nhau.",
  option_side: "Câu ghép: mỗi lựa chọn phải thuộc cột trái (xe) hoặc cột phải (chức năng).",
  answer_pairs: "Câu ghép: mỗi xe nối đúng một chức năng khác nhau.",
  kind_invalid: "Dạng câu không hợp lệ.",
  explanation_missing: "Chưa có lời giải thích.",
  // Hình / video
  media_missing: "Chưa có hình / video tình huống.",
  media_not_approved: "Hình / video chưa được duyệt (hoặc đã ngừng dùng).",
  media_kind: "Phần 4 dùng hình ảnh, không dùng video.",
  size_unknown: "Chưa biết dung lượng tệp.",
  video_too_large: "Video quá 4 MB – nén lại 480p (mục tiêu ≤ 3 MB).",
  duration_unknown: "Chưa biết thời lượng video.",
  privacy_unchecked: "Video tự quay: chưa xác nhận đã làm mờ mặt người, biển số và quay ở vị trí an toàn.",
  permission_missing: "Video mô phỏng chính thức: chưa có văn bản cho phép (số văn bản, cơ quan, ngày).",
  // Biển báo
  sign_missing: "Câu biển báo chưa chọn biển.",
  sign_not_approved: "Biển báo của câu chưa được duyệt.",
  sign_basis_type: "Căn cứ của biển phải là văn bản pháp luật (QCVN 41:2024/BGTVT).",
  sign_basis_document: "Căn cứ của biển phải là QCVN 41:2024/BGTVT (không dùng QCVN 41:2019).",
  sign_basis_mismatch: "Mã biển trong căn cứ khác mã biển của câu / của biển.",
  image_missing: "Biển chưa có hình.",
  image_not_approved: "Hình biển chưa được duyệt.",
  tiles_not_approved: "4 mảnh biển chưa được duyệt đủ.",
  tiles_missing: "Biển chưa có 4 mảnh để làm câu 4 mảnh.",
  law_required: "Câu xe ưu tiên phải có căn cứ là điều luật (Điều 27).",
  // Đổi trạng thái
  not_found: "Không tìm thấy mục.",
  review_required: "Mục đã duyệt – cần quyền “duyệt nội dung” để đổi trạng thái.",
};

export function problemText(code: string): string {
  return CONTEST_BASIS_PROBLEM_LABELS[code as ContestBasisProblem] ?? OTHER[code] ?? code;
}

/** Lỗi một dòng khi import (database trả về: tên ràng buộc hoặc thông điệp). */
export function importErrorText(e: { constraint?: string | null; message?: string | null }): string {
  const c = e.constraint ?? "";
  const m = e.message ?? "";
  if (m.startsWith("contest_shape: ")) return m.slice("contest_shape: ".length).split(",").map(problemText).join(" ");
  const byMessage: Record<string, string> = {
    contest_media_not_found: "Không tìm thấy hình / video theo đường dẫn đã ghi.",
    contest_sign_not_found: "Không tìm thấy biển có mã này trong kho (nhập biển báo trước).",
    contest_unknown_tag: "Có nhãn chưa có trong danh sách nhãn.",
    contest_duplicate_in_file: "Mã bị trùng với một dòng khác trong cùng tệp.",
    contest_status_invalid: "Trạng thái chỉ nhận “nháp” hoặc “chờ duyệt”.",
    contest_row_invalid: "Dòng sai dạng.",
  };
  if (byMessage[m]) return byMessage[m];
  const byConstraint: Record<string, string> = {
    contest_signs_code_check: "Mã biển sai dạng (ví dụ P.102, W.201a).",
    contest_signs_group_name_check: "Nhóm biển: 2–80 ký tự, không có < >.",
    contest_signs_name_check: "Tên biển: 2–200 ký tự, không có < >.",
    contest_signs_meaning_check: "Ý nghĩa: 2–2000 ký tự, không có < >.",
    contest_signs_difficulty_check: "Độ khó chỉ 1, 2, 3.",
    contest_signs_key_tile_check: "Mảnh đặc trưng chỉ 1–4.",
    contest_questions_prompt_check: "Đề: 2–600 ký tự, không có < >.",
    contest_questions_explanation_check: "Giải thích: 2–1500 ký tự, không có < >.",
    contest_questions_part_kind: "Dạng câu không khớp phần thi.",
    contest_questions_part_check: "Phần thi chỉ 1–4.",
    contest_questions_ref_valid: "Mã câu chỉ gồm chữ, số và . _ - (tối đa 40 ký tự).",
    contest_questions_points: "Điểm sàn lớn hơn điểm tối đa.",
    contest_questions_read_sec_check: "Thời gian đọc đề: 0–120 giây.",
    contest_questions_answer_sec_check: "Thời gian trả lời: 5–180 giây.",
    contest_questions_max_points_check: "Điểm tối đa: 10–1000.",
    contest_questions_piece_sec_check: "Giây mỗi mảnh: 3–60.",
    contest_questions_difficulty_check: "Độ khó chỉ 1, 2, 3.",
  };
  if (byConstraint[c]) return byConstraint[c];
  if (c) return `Dữ liệu chưa hợp lệ (${c}).`;
  if (/invalid input syntax/.test(m)) return "Có ô số / ngày / mã sai dạng.";
  return m || "Dòng chưa hợp lệ.";
}
