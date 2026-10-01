-- =====================================================================
-- 003 – Cấp quyền rõ ràng cho service_role (chỉ dùng trong Edge Function).
-- Cần khi tắt "Automatically expose new tables" trong cài đặt Data API:
-- khi đó bảng mới không tự cấp quyền cho các role, kể cả service_role.
-- anon/authenticated vẫn chỉ có đúng các quyền đã cấp từng cột ở 001.
-- =====================================================================

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
