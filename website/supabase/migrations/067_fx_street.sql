-- =====================================================================
-- 067 – ÂM THANH GĐ4: TIẾNG ĐƯỜNG PHỐ trong cảnh 3D (tình huống 60 giây, lái xe). Chạy SAU 066. Chạy lại được.
--   Thêm vào danh mục (khớp src/fx/catalog.ts – test supabase/tests/fxSound.test.ts):
--     * 6 sự kiện lặp: road.ambience (phố nền), road.engine_me (máy xe em), road.engine_small (xe máy / xe đạp điện
--       khác), road.engine_car (ô tô), road.engine_truck (xe tải, xe buýt, container), road.siren (còi xe ưu tiên)
--     * 7 tiếng tổng hợp dạng lặp: amb-city, engine-auto (tự chọn theo loại xe), engine-electric, engine-moto,
--       engine-car, engine-truck, siren
--   Không đổi bảng, quyền hay hàm khác – chỉ mở rộng 2 danh sách mã mà ràng buộc / kiểm tra dữ liệu của 066 đọc.
-- SECURITY: không đổi (hàm immutable, search_path rỗng, quyền gọi giữ như 066).
-- =====================================================================

begin;

create or replace function public.fx_sound_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['ui.correct', 'ui.wrong', 'ui.tick', 'ui.go', 'ui.complete', 'ui.badge', 'ui.rankup',
               'alert.crash', 'alert.near', 'alert.brake', 'road.horn', 'road.bike_bell', 'road.school_bell',
               'road.ambience', 'road.engine_me', 'road.engine_small', 'road.engine_car', 'road.engine_truck', 'road.siren'];
$$;

create or replace function public.fx_synth_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['correct', 'wrong', 'tick', 'go', 'complete', 'badge', 'rankup', 'crash', 'near', 'brake', 'horn', 'bell', 'tap',
               'amb-city', 'engine-auto', 'engine-electric', 'engine-moto', 'engine-car', 'engine-truck', 'siren'];
$$;

-- ràng buộc mã sự kiện đọc lại danh sách mới
alter table public.fx_sounds drop constraint if exists fx_sounds_id_check;
alter table public.fx_sounds add constraint fx_sounds_id_check check (id = any (public.fx_sound_ids()));

revoke all on function public.fx_sound_ids(), public.fx_synth_ids() from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
