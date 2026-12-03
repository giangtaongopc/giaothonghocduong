-- 075 · Nhạc Game 3D (/game-3d): thêm 2 nơi phát "game3d.lobby" (sảnh – chọn nhân vật, chọn xe, chuẩn bị) và "game3d.play"
-- (trong lúc chơi, nhạc nhỏ dưới tiếng xe) + 3 tệp nhạc đi kèm web (public/audio/music/, ghi nguồn ở /nguon):
--   music-age-of-wonder  – 'Age of Wonder' by Scott Buckley, CC BY 4.0 (đoạn 18 giây cho phần mở đầu)
--   music-happy-ukulele  – atlasaudio, Pixabay Content License
--   music-summer-vibes   – The_Mountain, Pixabay Content License
-- Web đã có sẵn bài mặc định cho 3 nơi Game 3D (src/fx/catalog.ts MUSIC_DEFAULTS) nên KHÔNG cần chạy file này nhạc vẫn phát;
-- chạy để quản trị đổi / tắt / chỉnh âm lượng được ở /admin/am-thanh-hieu-ung. Danh sách khớp catalog.ts (test fxSound.test.ts).
-- Chạy SAU 074. Chỉ thay hàm danh mục (immutable); không đổi bảng / dữ liệu. Chạy lại an toàn.
create or replace function public.fx_music_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['home', 'contest.lobby', 'contest.result', 'quick.lobby', 'sahinh.lobby', 'projector', 'game3d.intro', 'game3d.lobby',
               'game3d.play'];
$$;

create or replace function public.fx_builtin_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['horn-car', 'bell-bicycle', 'bell-school', 'music-age-of-wonder', 'music-happy-ukulele', 'music-summer-vibes'];
$$;

revoke all on function public.fx_music_ids(), public.fx_builtin_ids() from public, anon, authenticated;
