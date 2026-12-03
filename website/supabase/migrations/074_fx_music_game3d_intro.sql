-- 074 · Thêm nơi phát nhạc "game3d.intro" (nhạc phần mở đầu /game-3d) vào Âm thanh & hiệu ứng (066).
-- Admin tải tệp nhạc (có giấy phép) ở /admin/am-thanh-hieu-ung → Nhạc nền → "Game 3D – phần mở đầu". Chưa chọn bài → phần mở
-- đầu dùng nhạc tự tổng hợp. Danh sách mã khớp src/fx/catalog.ts MUSIC_SLOTS (test supabase/tests/fxSound.test.ts).
-- Chỉ thay hàm danh mục (immutable); không đổi bảng / dữ liệu. Chạy lại an toàn.
create or replace function public.fx_music_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['home', 'contest.lobby', 'contest.result', 'quick.lobby', 'sahinh.lobby', 'projector', 'game3d.intro'];
$$;
revoke all on function public.fx_music_ids() from public, anon, authenticated;
