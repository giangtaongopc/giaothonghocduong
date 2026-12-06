-- MT-013: Chính sách dữ liệu phiên bản 2026-12-07 – thêm đăng nhập Facebook, ảnh đại diện tự tải lên (076/077)
-- và mục "Hướng dẫn xoá dữ liệu" (/quyen-rieng-tu#xoa-du-lieu, dùng làm URL xoá dữ liệu của ứng dụng Facebook).
-- Phiên bản này được ghi vào bằng chứng phụ huynh đồng ý từ nay; các bằng chứng cũ giữ phiên bản cũ. Không bắt đồng ý lại.
insert into public.app_settings (key, value) values ('privacy_version', '"2026-12-07"')
on conflict (key) do update set value = excluded.value;
