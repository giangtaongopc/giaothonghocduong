-- =====================================================================
-- 009 – Phần lớp trong mã học sinh dài tối đa 8 chữ/số (trước là 5).
-- Lớp THPT hay có tên dài: 12TN11, 10CTOAN, 11CSINH… → CT-LM-12TN11-05.
-- Chạy SAU 008. Chạy lại nhiều lần được. Mã đã cấp vẫn hợp lệ (quy tắc chỉ nới ra).
-- Phải khớp CLASS_CODE_RE ở src/lib/studentCode.ts và supabase/functions/manage-students/index.ts (có test).
-- =====================================================================

begin;

alter table public.profiles drop constraint if exists profiles_login_code_valid;
alter table public.profiles add constraint profiles_login_code_valid
  check (login_code is null or login_code ~ '^[A-Z]{2}-[A-Z]{2,4}-[0-9][A-Z0-9]{0,7}-[0-9]{2}$');

commit;
