-- =====================================================================
-- 011 – Mở màn 3 "Đến trường an toàn" (den-truong).
-- Phải khớp status: "open" trong src/game/levels/den-truong/config.ts (test levels.test.ts kiểm tra).
-- Lưu ý: chứng nhận tuần yêu cầu đạt ≥ 80% ở MỌI màn đang mở → sau khi chạy, học sinh cần đạt cả 3 màn.
-- Chạy lại nhiều lần được.
-- =====================================================================

update public.levels set is_active = true where id = 'den-truong';
