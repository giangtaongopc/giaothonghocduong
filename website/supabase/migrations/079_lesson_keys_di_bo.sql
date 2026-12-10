-- 079 – Bài học thứ 7 "Đi bộ và qua đường an toàn" (/kien-thuc/di-bo-qua-duong).
-- Cập nhật đáp án câu hỏi cuối bài để máy chủ chấm lại bài mới (lesson_submit đọc lesson_keys()). Hàm gốc ở 048; từ nay
-- npm run badge:lessons ghi vào tệp này (giữa -- LK:BEGIN / -- LK:END), test supabase/tests/badges.test.ts so khớp với code.
-- create or replace giữ nguyên quyền đã revoke ở 048 (chỉ hàm lesson_submit security definer gọi được).
-- LK:BEGIN
create or replace function public.lesson_keys() returns jsonb language sql immutable set search_path = '' as $f$ select $k${"bien-bao-quanh-truong":[1,1,2],"xe-dap-dien-xe-may-dien":[1,1],"mu-bao-hiem":[1,1],"di-dung-lan":[2,1],"qua-giao-lo":[1,1],"di-bo-qua-duong":[1,2,0,2,1],"diem-mu-xe-lon":[2,1,2,1,1,2]}$k$::jsonb $f$;
-- LK:END
