-- =====================================================================
-- 029 – SA HÌNH A1 · LƯU KẾT QUẢ THEO TÀI KHOẢN (người dùng 22/10). Chạy SAU 028. Chạy lại được.
--   Đây là THI MÔ PHỎNG (không phải sát hạch thật). Người chơi ĐÃ ĐĂNG NHẬP và được phép lưu điểm (can_save_scores:
--   đã xác minh, đủ hồ sơ, phụ huynh đồng ý nếu cần – cùng luật lưu điểm các màn chơi) → mỗi lượt chạy lưu 1 dòng: bài
--   tập, mức hỗ trợ, điểm, đạt / không đạt, lý do, danh sách lỗi (mã + giây + điểm trừ). Khách: vẫn chỉ số liệu ẩn danh (027).
--   * Học sinh xem lịch sử của chính mình (sa_my_results).
--   * Quản trị có quyền "scores" + đăng nhập 2 lớp xem / xuất (admin_sa_results). Giáo viên KHÔNG xem (người dùng chốt).
--
-- SECURITY:
--   * Client không đọc / ghi thẳng bảng; chỉ gọi hàm. Mỗi lượt lưu MỘT lần (mã lượt do máy tạo; gửi lại = bỏ qua).
--   * Kiểm tra: mã lỗi trong danh sách cho phép, điểm trừ 5 hoặc đình chỉ, điểm = 100 − tổng điểm trừ, đạt = về đích +
--     không trượt + ≥ 80. Giới hạn 120 lượt / giờ / tài khoản.
--   * Điểm do trình duyệt tính (chưa chạy lại chuỗi lệnh trên máy chủ) → chỉ để học / theo dõi, không xếp hạng có thưởng.
-- =====================================================================

begin;

create table if not exists public.sa_results (
  id            uuid primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  engine        smallint not null check (engine between 1 and 1000),
  device        text not null check (device in ('touch', 'keyboard', 'gamepad')),
  drill         text not null check (drill in ('thang', 'tron', 'so8', 'ca-bai')),
  assist_level  text not null check (assist_level in ('quen', 'luyen', 'thi')),
  score         smallint not null check (score between 0 and 100),
  passed        boolean not null,
  completed     boolean not null,
  fail_reason   text check (fail_reason is null or fail_reason ~ '^[A-Z0-9_]{3,40}$'),
  duration_sec  numeric(7,1) not null check (duration_sec between 0 and 7200),
  distance_m    numeric(8,1) check (distance_m between 0 and 100000),
  route_dev_cm  numeric(7,1) check (route_dev_cm between 0 and 100000),
  faults        jsonb not null default '[]'::jsonb check (jsonb_typeof(faults) = 'array' and jsonb_array_length(faults) <= 60)
);
create index if not exists sa_results_user_idx on public.sa_results (user_id, created_at desc);
create index if not exists sa_results_time_idx on public.sa_results (created_at desc);

alter table public.sa_results enable row level security;
revoke all on public.sa_results from anon, authenticated;
grant select, insert, update, delete on public.sa_results to service_role;

create or replace function public.sa_fault_codes()
returns text[] language sql immutable set search_path = '' as $$
  select array['KHONG_CHINH_GUONG', 'XI_NHAN_SAI_VI_TRI', 'DE_VACH_GIOI_HAN', 'DE_VACH_CAN', 'CHAM_CHAN', 'CHET_MAY',
               'LAI_MOT_TAY', 'QUA_THOI_GIAN', 'KHONG_NGOAI_DAU', 'KHONG_DOI_MU', 'SAI_TRINH_TU', 'TAT_MAY_KHI_CHAY'];
$$;

-- Lưu một lượt. Trả về {saved: true} | {saved: false, reason: 'guest' | 'not_allowed'}; dữ liệu sai → lỗi 22023.
create or replace function public.sa_result_save(p_id uuid, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid     uuid := (select auth.uid());
  v_faults  jsonb := coalesce(p_data -> 'faults', '[]'::jsonb);
  v_fault   jsonb;
  v_minus   int := 0;
  v_score   int;
  v_fail    text := p_data ->> 'failReason';
  v_done    boolean;
  v_passed  boolean;
  v_clean   jsonb := '[]'::jsonb;
begin
  if v_uid is null then return jsonb_build_object('saved', false, 'reason', 'guest'); end if;
  if not public.can_save_scores(v_uid) then return jsonb_build_object('saved', false, 'reason', 'not_allowed'); end if;
  if p_id is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 8000
     or coalesce(p_data ->> 'device', '') not in ('touch', 'keyboard', 'gamepad')
     or coalesce(p_data ->> 'drill', '') not in ('thang', 'tron', 'so8', 'ca-bai')
     or coalesce(p_data ->> 'assist', '') not in ('quen', 'luyen', 'thi')
     or jsonb_typeof(v_faults) <> 'array' or jsonb_array_length(v_faults) > 60
     or jsonb_typeof(p_data -> 'completed') is distinct from 'boolean' then
    raise exception 'sa_result_invalid' using errcode = '22023';
  end if;
  if exists (select 1 from public.sa_results r where r.id = p_id) then
    return jsonb_build_object('saved', true);
  end if;
  if (select count(*) from public.sa_results r where r.user_id = v_uid and r.created_at > now() - interval '1 hour') >= 120 then
    raise exception 'sa_result_rate_limited' using errcode = '54000';
  end if;

  for v_fault in select * from jsonb_array_elements(v_faults) loop
    if jsonb_typeof(v_fault) <> 'object' or not ((v_fault ->> 'code') = any(public.sa_fault_codes()))
       or jsonb_typeof(v_fault -> 't') <> 'number' or (v_fault ->> 't')::numeric not between 0 and 7200
       or not (jsonb_typeof(v_fault -> 'points') = 'null' or (jsonb_typeof(v_fault -> 'points') = 'number' and (v_fault ->> 'points')::numeric = 5)) then
      raise exception 'sa_result_invalid' using errcode = '22023';
    end if;
    v_minus := v_minus + coalesce((v_fault ->> 'points')::int, 0);
    v_clean := v_clean || jsonb_build_array(jsonb_build_object('code', v_fault ->> 'code', 't', round((v_fault ->> 't')::numeric, 1),
                                                                'points', v_fault -> 'points'));
  end loop;
  v_score := greatest(0, 100 - v_minus);
  if v_fail is not null and v_fail <> 'DUOI_80_DIEM' and not (v_fail = any(public.sa_fault_codes())) then
    raise exception 'sa_result_invalid' using errcode = '22023';
  end if;
  v_done := (p_data ->> 'completed')::boolean;
  v_passed := v_done and v_fail is null and v_score >= 80;

  insert into public.sa_results (id, user_id, engine, device, drill, assist_level, score, passed, completed, fail_reason,
                                 duration_sec, distance_m, route_dev_cm, faults)
  values (p_id, v_uid, public.sa_num(p_data, 'engine', 1, 1000), p_data ->> 'device', p_data ->> 'drill', p_data ->> 'assist',
          v_score, v_passed, v_done, v_fail, coalesce(public.sa_num(p_data, 'durationSec', 0, 7200), 0),
          public.sa_num(p_data, 'distanceM', 0, 100000), public.sa_num(p_data, 'routeDevCm', 0, 100000), v_clean)
  on conflict (id) do nothing;
  return jsonb_build_object('saved', true);
end $$;

-- Lịch sử của chính mình: tóm tắt + các lượt gần nhất
create or replace function public.sa_my_results(p_limit int default 30)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'total', (select count(*) from public.sa_results r where r.user_id = (select auth.uid())),
    'passed', (select count(*) from public.sa_results r where r.user_id = (select auth.uid()) and r.drill = 'ca-bai' and r.passed),
    'best_exam', (select max(r.score) from public.sa_results r where r.user_id = (select auth.uid()) and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed),
    'runs', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.created_at desc)
                        from (select * from public.sa_results r where r.user_id = (select auth.uid())
                               order by r.created_at desc limit least(greatest(coalesce(p_limit, 30), 1), 100)) x), '[]'::jsonb))
  end
$$;

-- Quản trị (quyền "scores" + 2 lớp): các lượt kèm biệt danh, trường, lớp
create or replace function public.admin_sa_results(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['scores']);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc)
                     from (select r.*, p.display_name, p.class_name, s.name as school_name
                             from public.sa_results r
                             join public.profiles p on p.id = r.user_id
                             left join public.schools s on s.id = p.school_id
                            where r.created_at > now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 400))
                            order by r.created_at desc limit 5000) x), '[]'::jsonb);
end $$;

revoke all on function public.sa_fault_codes(), public.sa_result_save(uuid, jsonb), public.sa_my_results(int),
  public.admin_sa_results(int) from public, anon, authenticated;
grant execute on function public.sa_result_save(uuid, jsonb) to authenticated;
grant execute on function public.sa_my_results(int) to authenticated;
grant execute on function public.admin_sa_results(int) to authenticated;

commit;

notify pgrst, 'reload schema';
