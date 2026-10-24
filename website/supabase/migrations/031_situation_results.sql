-- =====================================================================
-- 031 – TÌNH HUỐNG TRÊN ĐƯỜNG · LƯU KẾT QUẢ THEO TÀI KHOẢN + THỐNG KÊ (người dùng 24/10). Chạy SAU 030 (độc lập). Chạy lại được.
--   Học sinh ĐÃ ĐĂNG NHẬP và được phép lưu điểm (can_save_scores – cùng luật lưu điểm các màn chơi) → mỗi lần chọn một
--   cách xử lý ở một tình huống lưu 1 dòng: tình huống, lựa chọn, lần chọn thứ mấy trong lượt xem, kết quả. Khách: không lưu.
--   * Học sinh xem các tình huống mình đã làm (sit_my_results).
--   * Quản trị có quyền "scores" + đăng nhập 2 lớp xem thống kê (admin_sit_stats). Giáo viên KHÔNG xem (giống Sa hình).
--
-- SECURITY:
--   * Client không đọc / ghi thẳng bảng; chỉ gọi hàm. Mỗi lần chọn lưu MỘT lần (mã do máy tạo; gửi lại = bỏ qua).
--   * Kết quả (an toàn / suýt va chạm / va chạm) KHÔNG lấy từ trình duyệt: máy chủ tra trong danh mục sit_choices (sinh từ
--     code src/situations – test situationsDb.test.ts kiểm danh mục ở đây khớp code). Lựa chọn lạ → lỗi 22023.
--   * Giới hạn 300 lần / giờ / tài khoản.
-- =====================================================================

begin;

-- Danh mục lựa chọn của mọi tình huống (mã tình huống, mã lựa chọn, chặng, thứ tự, kết quả theo thiết kế)
create table if not exists public.sit_choices (
  situation_id text not null check (situation_id ~ '^[a-z]{2}-[a-z0-9-]{2,40}$'),
  choice_id    text not null check (choice_id ~ '^[a-z0-9-]{2,40}$'),
  stage        text not null,
  no           smallint not null,
  outcome      text not null check (outcome in ('safe', 'near', 'crash')),
  primary key (situation_id, choice_id)
);
alter table public.sit_choices enable row level security;
revoke all on public.sit_choices from anon, authenticated;
grant select, insert, update, delete on public.sit_choices to service_role;

-- SEED (sinh tự động từ src/situations – đừng sửa tay)
insert into public.sit_choices (situation_id, choice_id, stage, no, outcome) values
  ('kd-hem-lao-ra', 'ra-phanh', 'khu-dan-cu', 1, 'safe'),
  ('kd-hem-lao-ra', 'giu-toc', 'khu-dan-cu', 1, 'crash'),
  ('kd-hem-lao-ra', 'nep-le', 'khu-dan-cu', 1, 'crash'),
  ('kd-bong-lan', 'dung', 'khu-dan-cu', 2, 'safe'),
  ('kd-bong-lan', 'lach', 'khu-dan-cu', 2, 'crash'),
  ('kd-bong-lan', 'coi', 'khu-dan-cu', 2, 'near'),
  ('kd-xe-do-chiem', 'nhuong', 'khu-dan-cu', 3, 'safe'),
  ('kd-xe-do-chiem', 'danh-lai', 'khu-dan-cu', 3, 'crash'),
  ('kd-xe-do-chiem', 'tang-toc', 'khu-dan-cu', 3, 'near'),
  ('kd-nguoc-chieu', 'giam-toc', 'khu-dan-cu', 4, 'safe'),
  ('kd-nguoc-chieu', 'om-le', 'khu-dan-cu', 4, 'crash'),
  ('kd-nguoc-chieu', 'bam-coi', 'khu-dan-cu', 4, 'near'),
  ('kd-cho-hang', 'cho', 'khu-dan-cu', 5, 'safe'),
  ('kd-cho-hang', 'vuot-trai', 'khu-dan-cu', 5, 'crash'),
  ('kd-cho-hang', 'bam-sat', 'khu-dan-cu', 5, 'near'),
  ('kd-xe-rac', 'cham-quan-sat', 'khu-dan-cu', 6, 'safe'),
  ('kd-xe-rac', 'vuot-nhanh', 'khu-dan-cu', 6, 'crash'),
  ('kd-xe-rac', 'vuot-cham', 'khu-dan-cu', 6, 'near'),
  ('th-quay-dau', 'giam-toc', 'cong-truong-tieu-hoc', 1, 'safe'),
  ('th-quay-dau', 'di-tiep', 'cong-truong-tieu-hoc', 1, 'crash'),
  ('th-quay-dau', 'lach-trai', 'cong-truong-tieu-hoc', 1, 'near'),
  ('th-mo-cua', 'cach-xa', 'cong-truong-tieu-hoc', 2, 'safe'),
  ('th-mo-cua', 'sat-suon', 'cong-truong-tieu-hoc', 2, 'crash'),
  ('th-mo-cua', 'nhich-it', 'cong-truong-tieu-hoc', 2, 'near'),
  ('th-be-chay-qua', 'phanh', 'cong-truong-tieu-hoc', 3, 'safe'),
  ('th-be-chay-qua', 'bam-coi', 'cong-truong-tieu-hoc', 3, 'crash'),
  ('th-be-chay-qua', 'tang-toc', 'cong-truong-tieu-hoc', 3, 'near'),
  ('th-xe-banh-mi', 'cham-lai', 'cong-truong-tieu-hoc', 4, 'safe'),
  ('th-xe-banh-mi', 'giu-toc', 'cong-truong-tieu-hoc', 4, 'crash'),
  ('th-xe-banh-mi', 'bam-coi', 'cong-truong-tieu-hoc', 4, 'near'),
  ('th-roi-mu', 'gian-ra', 'cong-truong-tieu-hoc', 5, 'safe'),
  ('th-roi-mu', 'bam-sat', 'cong-truong-tieu-hoc', 5, 'crash'),
  ('th-roi-mu', 'vuot-trai', 'cong-truong-tieu-hoc', 5, 'crash'),
  ('th-bao-ve', 'dung', 'cong-truong-tieu-hoc', 6, 'safe'),
  ('th-bao-ve', 'tang-toc', 'cong-truong-tieu-hoc', 6, 'near'),
  ('th-bao-ve', 'di-tiep', 'cong-truong-tieu-hoc', 6, 'crash'),
  ('vx-nhuong-ben-trai', 'nhuong', 'vong-xoay', 1, 'safe'),
  ('vx-nhuong-ben-trai', 'vao-luon', 'vong-xoay', 1, 'crash'),
  ('vx-nhuong-ben-trai', 'tang-toc', 'vong-xoay', 1, 'crash'),
  ('vx-xe-tai-om-cua', 'lui-lai', 'vong-xoay', 2, 'safe'),
  ('vx-xe-tai-om-cua', 'song-song', 'vong-xoay', 2, 'crash'),
  ('vx-xe-tai-om-cua', 'vuot-dau', 'vong-xoay', 2, 'crash'),
  ('vx-xe-trong-cat-ra', 'nhuong', 'vong-xoay', 3, 'safe'),
  ('vx-xe-trong-cat-ra', 'giu-toc', 'vong-xoay', 3, 'crash'),
  ('vx-xe-trong-cat-ra', 'coi-vuot', 'vong-xoay', 3, 'crash'),
  ('vx-xe-may-nguoc-chieu', 'phanh', 'vong-xoay', 4, 'safe'),
  ('vx-xe-may-nguoc-chieu', 'chi-nhin-trai', 'vong-xoay', 4, 'crash'),
  ('vx-xe-may-nguoc-chieu', 'coi', 'vong-xoay', 4, 'crash'),
  ('vx-xe-buyt-tap-tram', 'nhuong', 'vong-xoay', 5, 'safe'),
  ('vx-xe-buyt-tap-tram', 'lach-phai', 'vong-xoay', 5, 'crash'),
  ('vx-xe-buyt-tap-tram', 'giu-toc', 'vong-xoay', 5, 'crash'),
  ('vx-xe-truoc-phanh-gap', 'phanh', 'vong-xoay', 6, 'safe'),
  ('vx-xe-truoc-phanh-gap', 'phanh-muon', 'vong-xoay', 6, 'crash'),
  ('vx-xe-truoc-phanh-gap', 'lach', 'vong-xoay', 6, 'near'),
  ('nt-den-vang', 'dung', 'nga-tu-den', 1, 'safe'),
  ('nt-den-vang', 'giu-toc', 'nga-tu-den', 1, 'crash'),
  ('nt-den-vang', 'ro-ga', 'nga-tu-den', 1, 'near'),
  ('nt-re-phai-do', 'cho-xanh', 'nga-tu-den', 2, 'safe'),
  ('nt-re-phai-do', 're-luon', 'nga-tu-den', 2, 'crash'),
  ('nt-re-phai-do', 're-cham', 'nga-tu-den', 2, 'near'),
  ('nt-ho-ga', 'giam-ga', 'nga-tu-den', 3, 'safe'),
  ('nt-ho-ga', 'di-thang', 'nga-tu-den', 3, 'crash'),
  ('nt-ho-ga', 'phanh-gap', 'nga-tu-den', 3, 'near'),
  ('nt-dan-hang-ngang', 'giu-khoang-cach', 'nga-tu-den', 4, 'safe'),
  ('nt-dan-hang-ngang', 'vuot-ngay', 'nga-tu-den', 4, 'crash'),
  ('nt-dan-hang-ngang', 'bam-coi', 'nga-tu-den', 4, 'near'),
  ('nt-container', 'dung-lan', 'nga-tu-den', 5, 'safe'),
  ('nt-container', 'vuot-trai', 'nga-tu-den', 5, 'crash'),
  ('nt-container', 'sat-vach', 'nga-tu-den', 5, 'near'),
  ('nt-nguoc-nang', 'giam-toc', 'nga-tu-den', 6, 'safe'),
  ('nt-nguoc-nang', 'nheo-mat', 'nga-tu-den', 6, 'crash'),
  ('nt-nguoc-nang', 'bam-theo', 'nga-tu-den', 6, 'near'),
  ('cr-duong-ray', 'dung', 'cau-duong-ray', 1, 'safe'),
  ('cr-duong-ray', 'di-tiep', 'cau-duong-ray', 1, 'crash'),
  ('cr-duong-ray', 'tang-toc', 'cau-duong-ray', 1, 'near'),
  ('cr-cau-vuot', 'duong-gom', 'cau-duong-ray', 2, 'safe'),
  ('cr-cau-vuot', 'len-cau', 'cau-duong-ray', 2, 'crash'),
  ('cr-cau-vuot', 'sat-mep', 'cau-duong-ray', 2, 'near'),
  ('ct-lang-lach', 'theo-hang', 'cong-truong', 1, 'safe'),
  ('ct-lang-lach', 'len-khe', 'cong-truong', 1, 'crash'),
  ('ct-lang-lach', 'len-cham', 'cong-truong', 1, 'near'),
  ('ct-re-trai', 'nhuong', 'cong-truong', 2, 'safe'),
  ('ct-re-trai', 're-luon', 'cong-truong', 2, 'crash'),
  ('ct-re-trai', 'tang-toc', 'cong-truong', 2, 'near'),
  ('ct-via-he', 'xep-hang', 'cong-truong', 3, 'safe'),
  ('ct-via-he', 'leo-via-he', 'cong-truong', 3, 'crash'),
  ('ct-via-he', 'via-he-cham', 'cong-truong', 3, 'near')
on conflict (situation_id, choice_id) do update set stage = excluded.stage, no = excluded.no, outcome = excluded.outcome;

create table if not exists public.sit_results (
  id            uuid primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  situation_id  text not null,
  choice_id     text not null,
  outcome       text not null check (outcome in ('safe', 'near', 'crash')),
  -- lần chọn thứ mấy trong một lượt xem (1 = chọn ngay lần đầu, 2+ = sau khi bấm "Chọn cách khác")
  attempt       smallint not null check (attempt between 1 and 20),
  foreign key (situation_id, choice_id) references public.sit_choices (situation_id, choice_id) on update cascade
);
create index if not exists sit_results_user_idx on public.sit_results (user_id, created_at desc);
create index if not exists sit_results_time_idx on public.sit_results (created_at desc);
create index if not exists sit_results_sit_idx on public.sit_results (situation_id);

alter table public.sit_results enable row level security;
revoke all on public.sit_results from anon, authenticated;
grant select, insert, update, delete on public.sit_results to service_role;

-- Lưu một lần chọn. Trả về {saved: true, outcome} | {saved: false, reason: 'guest' | 'not_allowed'}; lựa chọn lạ → lỗi 22023.
create or replace function public.sit_result_save(p_id uuid, p_situation text, p_choice text, p_attempt int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid     uuid := (select auth.uid());
  v_outcome text;
begin
  if v_uid is null then return jsonb_build_object('saved', false, 'reason', 'guest'); end if;
  if not public.can_save_scores(v_uid) then return jsonb_build_object('saved', false, 'reason', 'not_allowed'); end if;
  select c.outcome into v_outcome from public.sit_choices c where c.situation_id = p_situation and c.choice_id = p_choice;
  if p_id is null or v_outcome is null or p_attempt is null or p_attempt not between 1 and 20 then
    raise exception 'sit_result_invalid' using errcode = '22023';
  end if;
  if exists (select 1 from public.sit_results r where r.id = p_id) then
    return jsonb_build_object('saved', true, 'outcome', v_outcome);
  end if;
  if (select count(*) from public.sit_results r where r.user_id = v_uid and r.created_at > now() - interval '1 hour') >= 300 then
    raise exception 'sit_result_rate_limited' using errcode = '54000';
  end if;
  insert into public.sit_results (id, user_id, situation_id, choice_id, outcome, attempt)
  values (p_id, v_uid, p_situation, p_choice, v_outcome, p_attempt)
  on conflict (id) do nothing;
  return jsonb_build_object('saved', true, 'outcome', v_outcome);
end $$;

-- Các tình huống mình đã làm: số lần chọn, đã từng chọn đúng chưa, lần đầu tiên có chọn đúng ngay không
create or replace function public.sit_my_results()
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else coalesce((
    select jsonb_agg(jsonb_build_object('situation_id', x.situation_id, 'plays', x.plays, 'ever_safe', x.ever_safe,
                                        'first_safe', x.first_safe, 'last_at', x.last_at) order by x.last_at desc)
      from (select r.situation_id, count(*) as plays, bool_or(r.outcome = 'safe') as ever_safe,
                   coalesce((array_agg(r.outcome order by r.created_at) filter (where r.attempt = 1))[1] = 'safe', false) as first_safe,
                   max(r.created_at) as last_at
              from public.sit_results r where r.user_id = (select auth.uid())
             group by r.situation_id) x), '[]'::jsonb) end
$$;

-- Quản trị (quyền "scores" + 2 lớp): số lần chọn gộp theo tình huống × lựa chọn × trường; kèm các lần gần đây có tên
create or replace function public.admin_sit_stats(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_since timestamptz := now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 400));
begin
  perform public.contest_require(array['scores']);
  return jsonb_build_object(
    'groups', coalesce((select jsonb_agg(to_jsonb(g)) from (
        select r.situation_id, r.choice_id, r.outcome, s.name as school_name,
               count(*) as picks, count(*) filter (where r.attempt = 1) as first_picks, count(distinct r.user_id) as users
          from public.sit_results r
          join public.profiles p on p.id = r.user_id
          left join public.schools s on s.id = p.school_id
         where r.created_at > v_since
         group by r.situation_id, r.choice_id, r.outcome, s.name) g), '[]'::jsonb),
    'users', (select count(distinct r.user_id) from public.sit_results r where r.created_at > v_since),
    'recent', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
        select r.created_at, r.situation_id, r.choice_id, r.outcome, r.attempt, p.display_name, p.class_name, s.name as school_name
          from public.sit_results r
          join public.profiles p on p.id = r.user_id
          left join public.schools s on s.id = p.school_id
         where r.created_at > v_since
         order by r.created_at desc limit 500) x), '[]'::jsonb));
end $$;

revoke all on function public.sit_result_save(uuid, text, text, int), public.sit_my_results(), public.admin_sit_stats(int)
  from public, anon, authenticated;
grant execute on function public.sit_result_save(uuid, text, text, int) to authenticated;
grant execute on function public.sit_my_results() to authenticated;
grant execute on function public.admin_sit_stats(int) to authenticated;

commit;

notify pgrst, 'reload schema';
