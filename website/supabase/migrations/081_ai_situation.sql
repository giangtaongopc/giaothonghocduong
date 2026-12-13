-- =====================================================================
-- 081 – Giới hạn lượt "AI đọc tình huống" (Edge Function situation-ai, 13/12/2026).
-- Chạy SAU 080. Chạy lại nhiều lần được.
--
-- Thẻ "Tình huống của bạn" (/tu-dung-nga-tu?th=) cho học sinh nhờ AI (Gemini) đọc lời kể tình huống. Mỗi lượt gọi tốn
-- phí theo token → giới hạn ở máy chủ:
--   * mỗi máy (bản băm IP do Edge Function tính – không lưu IP thô): tối đa 20 lượt / giờ;
--   * toàn hệ thống: tối đa 1500 lượt / ngày (trần chi phí).
-- Chỉ service_role (Edge Function) gọi được hàm; bảng bật RLS, không chính sách → client không đọc / ghi được.
-- Không lưu câu học sinh gõ (chỉ bản băm máy + thời điểm), dòng cũ hơn 2 ngày tự xoá.
-- =====================================================================

begin;

create table if not exists public.ai_situation_calls (
  id bigint generated always as identity primary key,
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index if not exists ai_situation_calls_key_time on public.ai_situation_calls (key_hash, created_at);
create index if not exists ai_situation_calls_time on public.ai_situation_calls (created_at);
alter table public.ai_situation_calls enable row level security;
revoke all on public.ai_situation_calls from public, anon, authenticated;
grant select, insert, delete on public.ai_situation_calls to service_role;

-- Lấy một lượt: { ok: true } hoặc { ok: false, reason: 'per_key' | 'global' }.
create or replace function public.ai_situation_take(p_key text, p_per_hour int default 20, p_per_day int default 1500)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key int;
  v_all int;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then
    raise exception 'ai_invalid_key' using errcode = '22023';
  end if;
  -- khoá theo máy để hai yêu cầu đồng thời không cùng lọt qua giới hạn
  perform pg_advisory_xact_lock(hashtext('ai_situation:' || p_key));
  delete from public.ai_situation_calls where created_at < now() - interval '2 days';
  select count(*) into v_key from public.ai_situation_calls where key_hash = p_key and created_at > now() - interval '1 hour';
  if v_key >= greatest(1, least(p_per_hour, 200)) then
    return jsonb_build_object('ok', false, 'reason', 'per_key');
  end if;
  select count(*) into v_all from public.ai_situation_calls where created_at > now() - interval '1 day';
  if v_all >= greatest(1, least(p_per_day, 20000)) then
    return jsonb_build_object('ok', false, 'reason', 'global');
  end if;
  insert into public.ai_situation_calls (key_hash) values (p_key);
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.ai_situation_take(text, int, int) from public, anon, authenticated;
grant execute on function public.ai_situation_take(text, int, int) to service_role;

commit;

notify pgrst, 'reload schema';
