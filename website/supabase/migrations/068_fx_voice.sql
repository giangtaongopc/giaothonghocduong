-- =====================================================================
-- 068 – ÂM THANH GĐ5: LỜI ĐỌC TIẾNG VIỆT (nút "Đọc to" ở tình huống, câu hỏi ôn tập / chơi nhanh tự luyện, bài kiến thức).
--   Chạy SAU 066 (và 067). Chạy lại được.
--   Lời đọc dùng giọng tiếng Việt CÓ SẴN trên máy (Web Speech API) – không tệp âm thanh, không giấy phép.
--   Thêm 2 khoá vào cài đặt fx_settings (khớp src/fx/catalog.ts – test supabase/tests/fxSound.test.ts):
--     * voice      (boolean) – hiện nút "Đọc to" trên toàn web
--     * voiceRate  (number 0.6–1.4) – tốc độ đọc
--   Không đổi bảng, quyền hay hàm khác – chỉ thay hàm kiểm tra cài đặt mà admin_fx_save_settings gọi.
-- SECURITY: không đổi (hàm immutable, search_path rỗng, revoke như 066).
-- =====================================================================

begin;

create or replace function public.fx_settings_check(p jsonb)
returns void language plpgsql set search_path = '' immutable as $$
declare
  k text;
  v jsonb;
begin
  if p is null then return; end if;
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 2000 then raise exception 'fx_invalid:settings' using errcode = '22023'; end if;
  for k, v in select * from jsonb_each(p) loop
    if k in ('autoSoundOnActivity', 'vibrate', 'shake', 'confetti', 'voice') then
      if jsonb_typeof(v) <> 'boolean' then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    elsif k in ('master', 'music') then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 0 and 1 then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    elsif k = 'voiceRate' then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 0.6 and 1.4 then raise exception 'fx_invalid:voiceRate' using errcode = '22023'; end if;
    elsif k = 'countdown' then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not in (0, 1, 2, 3, 4, 5) then raise exception 'fx_invalid:countdown' using errcode = '22023'; end if;
    elsif k = 'alertMs' then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric)
         or (v #>> '{}')::numeric not between 800 and 4000 then
        raise exception 'fx_invalid:alertMs' using errcode = '22023';
      end if;
    elsif k in ('crashText', 'nearText') then
      if jsonb_typeof(v) <> 'string' or char_length(trim(v #>> '{}')) not between 1 and 40 then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    else
      raise exception 'fx_invalid:settings' using errcode = '22023';
    end if;
  end loop;
end $$;

revoke all on function public.fx_settings_check(jsonb) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
