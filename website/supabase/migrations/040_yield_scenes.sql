-- =====================================================================
-- 040 – THUẬT TOÁN E · CẢNH "TỰ DỰNG NGÃ TƯ" LƯU THÀNH CÂU HỎI CHỜ DUYỆT (GĐ4, 30/10/2026). Chạy SAU 038. Chạy lại được.
--   Giáo viên / quản trị dựng nút giao (biển, đèn, người điều khiển, xe, hướng đi) ở trang /tu-dung-nga-tu, bấm "Giải"
--   (máy suy luận Thuật toán E chạy trên trình duyệt), rồi lưu cảnh vào kho ở trạng thái CHỜ DUYỆT. Người duyệt xem lại
--   cảnh + lời giải trên trang quản trị rồi duyệt / loại.
--   * Lưu: cảnh (JSON có cấu trúc), phiên bản bảng quy tắc, tóm tắt lời giải (thứ tự theo lớp, xe phải chờ, mã quy tắc,
--     mã căn cứ) do máy tính – chỉ để người duyệt xem; khi dùng ở chế độ xếp hạng, máy chủ GIẢI LẠI từ cảnh (Edge
--     Function, cùng mã TypeScript), không tin lời giải gửi lên.
--   * Chỉ cảnh luật xác định được (status "ok") mới lưu được.
--
-- SECURITY:
--   * RLS bật; anon / authenticated KHÔNG đọc / ghi thẳng bảng (đáp án nằm trong lời giải) – chỉ qua hàm security definer.
--   * Lưu / xem danh sách / duyệt: quản trị có quyền "contest_bank" + đăng nhập 2 lớp (contest_require). Học sinh, giáo
--     viên không có quyền này không gọi được.
--   * Kiểm tra kích thước, dạng JSON, số nhánh / số xe, mã nhánh / mã xe đúng dạng; ghi nhật ký quản trị (admin_log).
-- =====================================================================

begin;

create table if not exists public.yield_scenes (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 3 and 160),
  scene        jsonb not null check (jsonb_typeof(scene) = 'object'),
  ruleset      text not null check (ruleset ~ '^E-[0-9]{4}\.[0-9]{2}\.[0-9]{2}$'),
  solution     jsonb not null check (jsonb_typeof(solution) = 'object'),
  status       text not null default 'cho-duyet' check (status in ('cho-duyet', 'da-duyet', 'loai')),
  note         text check (note is null or char_length(note) <= 600),
  created_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  reviewed_by  uuid references public.profiles(id) on delete set null,
  reviewed_at  timestamptz
);
create index if not exists yield_scenes_status_idx on public.yield_scenes (status, created_at desc);
alter table public.yield_scenes enable row level security;
revoke all on public.yield_scenes from anon, authenticated;
grant select, insert, update, delete on public.yield_scenes to service_role;

-- Kiểm dạng cảnh (không giải lại được trong SQL – máy chủ giải lại bằng Edge Function khi dùng).
create or replace function public.yield_scene_problems(p jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  v_probs text[] := '{}';
  v_arms  jsonb := p -> 'arms';
  v_veh   jsonb := p -> 'vehicles';
  v_ids   text[];
begin
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 12000 then return array['scene']; end if;
  if coalesce(p ->> 'kind', '') not in ('nga-ba', 'nga-tu', 'nga-nam', 'vong-xuyen') then v_probs := array_append(v_probs, 'kind'); end if;
  if jsonb_typeof(v_arms) <> 'array' or jsonb_array_length(v_arms) not between 3 and 6 then return array_append(v_probs, 'arms'); end if;
  if jsonb_typeof(v_veh) <> 'array' or jsonb_array_length(v_veh) not between 2 and 8 then return array_append(v_probs, 'vehicles'); end if;
  if exists (select 1 from jsonb_array_elements(v_arms) a
              where coalesce(a ->> 'id', '') !~ '^[A-Za-z0-9-]{1,20}$' or jsonb_typeof(a -> 'angle') <> 'number') then
    v_probs := array_append(v_probs, 'arm');
  end if;
  select array_agg(a ->> 'id') into v_ids from jsonb_array_elements(v_arms) a;
  if exists (select 1 from jsonb_array_elements(v_veh) v
              where coalesce(v ->> 'id', '') !~ '^[A-Za-z0-9-]{1,20}$'
                 or char_length(coalesce(v ->> 'label', '')) not between 1 and 80
                 or not ((v ->> 'arm') = any (v_ids))
                 or (v ? 'exit' and not ((v ->> 'exit') = any (v_ids)))) then
    v_probs := array_append(v_probs, 'vehicle');
  end if;
  return v_probs;
end $$;

create or replace function public.admin_yield_scene_save(p_title text, p_scene jsonb, p_ruleset text, p_solution jsonb, p_note text default null)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id uuid;
  v_probs text[];
begin
  perform public.contest_require(array['contest_bank']);
  v_probs := public.yield_scene_problems(p_scene);
  if array_length(v_probs, 1) > 0 then raise exception 'yield_scene_invalid:%', array_to_string(v_probs, ',') using errcode = '22023'; end if;
  if jsonb_typeof(p_solution) <> 'object' or pg_column_size(p_solution) > 20000 or p_solution ->> 'status' <> 'ok' then
    raise exception 'yield_scene_invalid:solution' using errcode = '22023';
  end if;
  insert into public.yield_scenes (title, scene, ruleset, solution, note, created_by)
  values (trim(p_title), p_scene, p_ruleset, p_solution, nullif(trim(coalesce(p_note, '')), ''), auth.uid())
  returning id into v_id;
  perform public.admin_log('yield.scene_save', null, jsonb_build_object('id', v_id, 'ruleset', p_ruleset));
  return v_id;
end $$;

create or replace function public.admin_yield_scenes(p_status text default null)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'scene', s.scene, 'ruleset', s.ruleset, 'solution', s.solution,
             'status', s.status, 'note', s.note, 'created_at', s.created_at, 'reviewed_at', s.reviewed_at,
             'mine', s.created_by = auth.uid()) order by s.created_at desc)
      from (select * from public.yield_scenes where p_status is null or status = p_status order by created_at desc limit 300) s
  ), '[]'::jsonb);
end $$;

create or replace function public.admin_yield_scene_review(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  if p_status not in ('cho-duyet', 'da-duyet', 'loai') then raise exception 'yield_scene_invalid:status' using errcode = '22023'; end if;
  update public.yield_scenes set status = p_status, reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
  if not found then raise exception 'yield_scene_not_found' using errcode = 'P0002'; end if;
  perform public.admin_log('yield.scene_review', null, jsonb_build_object('id', p_id, 'status', p_status));
end $$;

revoke all on function public.yield_scene_problems(jsonb) from public, anon, authenticated;
revoke all on function public.admin_yield_scene_save(text, jsonb, text, jsonb, text) from public, anon;
revoke all on function public.admin_yield_scenes(text) from public, anon;
revoke all on function public.admin_yield_scene_review(uuid, text) from public, anon;
grant execute on function public.admin_yield_scene_save(text, jsonb, text, jsonb, text) to authenticated;
grant execute on function public.admin_yield_scenes(text) to authenticated;
grant execute on function public.admin_yield_scene_review(uuid, text) to authenticated;

commit;

notify pgrst, 'reload schema';
