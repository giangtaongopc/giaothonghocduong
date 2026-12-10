// Đáp án câu hỏi cuối bài (chỉ số phương án đúng, theo thứ tự câu) → hàm SQL lesson_keys() (gốc ở migration 048, bản mới nhất ở 079): máy chủ chấm lại
// bài trước khi ghi "đã học xong" (điều kiện huy hiệu). Sửa câu hỏi trong lessons.ts → chạy npm run badge:lessons.
import { LESSONS } from "@/content/lessons";

export function lessonKeys(): Record<string, number[]> {
  return Object.fromEntries(LESSONS.map((l) => [l.slug, l.quiz.map((q) => q.answer)]));
}

export function lessonKeysSql(): string {
  return `create or replace function public.lesson_keys() returns jsonb language sql immutable set search_path = '' as $f$ select $k$${JSON.stringify(lessonKeys())}$k$::jsonb $f$;`;
}
