-- =====================================================================
-- 010 – Mở màn 1 "Ngồi ghế tài xế" (ghe-tai-xe).
-- Phải khớp status: "open" trong src/game/levels/ghe-tai-xe/config.ts (test levels.test.ts kiểm tra).
-- Lưu ý: chứng nhận tuần yêu cầu đạt ≥ 80% ở MỌI màn đang mở → sau khi chạy, học sinh cần đạt cả màn 1 và màn 2.
-- Chạy lại nhiều lần được.
-- =====================================================================

update public.levels set is_active = true where id = 'ghe-tai-xe';
