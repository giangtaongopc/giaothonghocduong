-- =====================================================================
-- 058 – PHÂN HỆ "HOẠT ĐỘNG": trang /hoat-dong dạng blog (người dùng yêu cầu 09/11/2026: "giao diện có banner, bài viết blog
-- như WordPress") – thêm lọc theo DANH MỤC và NHÃN, cột phải liệt kê danh mục (kèm số bài) + nhãn đang dùng.
-- Chỉ sửa 2 hàm đọc công khai của 057 (activity_public_feed nhận thêm category / tag; activity_public_filters trả thêm
-- categories / tags). Không đổi bảng, không đổi quyền. Chạy SAU 057. Chạy lại nhiều lần được.
-- =====================================================================

begin;

create or replace function public.activity_public_feed(p_filter jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_kind  text := coalesce(nullif(p_filter ->> 'kind', ''), 'all');
  v_month text := nullif(p_filter ->> 'month', '');
  v_q     text := left(nullif(btrim(p_filter ->> 'q'), ''), 80);
  v_lim   int := least(greatest(coalesce(nullif(p_filter ->> 'limit', '')::int, 12), 1), 24);
  v_school uuid;
  v_cat   text := nullif(p_filter ->> 'category', '');
  v_tag   text := nullif(p_filter ->> 'tag', '');
  v_at    timestamptz;
  v_bid   uuid;
  v_from  timestamptz;
  v_to    timestamptz;
  v_like  text;
  v_rows  jsonb := '[]'::jsonb;
  v_next  jsonb;
  r       record;
  n       int := 0;
begin
  if v_kind not in ('all', 'album', 'post', 'video', 'submission') then raise exception 'bad_filter' using errcode = '22023'; end if;
  begin
    v_school := nullif(p_filter ->> 'school', '')::uuid;
    v_at := nullif(p_filter ->> 'before_at', '')::timestamptz;
    v_bid := nullif(p_filter ->> 'before_id', '')::uuid;
  exception when others then raise exception 'bad_filter' using errcode = '22023';
  end;
  if (v_at is null) <> (v_bid is null) then raise exception 'bad_filter' using errcode = '22023'; end if;
  if v_month is not null then
    if v_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then raise exception 'bad_filter' using errcode = '22023'; end if;
    v_from := ((v_month || '-01')::date)::timestamp at time zone 'Asia/Ho_Chi_Minh';
    v_to := (((v_month || '-01')::date + interval '1 month')::date)::timestamp at time zone 'Asia/Ho_Chi_Minh';
  end if;
  -- ô tìm: ký tự đặc biệt của LIKE coi như chữ thường
  if v_q is not null then v_like := '%' || replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_') || '%'; end if;

  for r in
    select * from public.activity_pub_items() x
    where (v_kind = 'all' or x.kind = v_kind)
      and (v_school is null or (x.school_id = v_school and x.show_school))
      and (v_from is null or (x.published_at >= v_from and x.published_at < v_to))
      and (v_like is null or x.title ilike v_like or coalesce(x.summary, '') ilike v_like)
      and (v_at is null or (x.published_at, x.id) < (v_at, v_bid))
      and (v_cat is null or exists (select 1 from public.activity_categories c where c.id = x.category_id and c.slug = v_cat))
      and (v_tag is null or exists (select 1 from public.activity_content_tags t
                                    where t.tag = v_tag and t.content_id = x.id
                                      and t.content_type = case x.kind when 'album' then 'album' when 'submission' then 'submission' else 'post' end))
    order by x.published_at desc, x.id desc
    limit v_lim + 1
  loop
    n := n + 1;
    if n > v_lim then exit; end if;
    v_rows := v_rows || jsonb_build_array(public.activity_pub_card(r));
    v_next := jsonb_build_object('before_at', r.published_at, 'before_id', r.id);
  end loop;
  return jsonb_build_object('items', v_rows, 'next', case when n > v_lim then v_next end);
end $$;

-- Lựa chọn cho bộ lọc + cột phải: trường (chỉ trường có nội dung bật hiện tên), tháng, danh mục có bài (kèm số bài), nhãn đang dùng
create or replace function public.activity_public_filters()
returns jsonb language sql security definer set search_path = '' stable as $$
  with items as (select * from public.activity_pub_items())
  select jsonb_build_object(
    'schools', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
                         from public.schools s where exists (select 1 from items x where x.school_id = s.id and x.show_school)), '[]'::jsonb),
    'months', coalesce((select jsonb_agg(m order by m desc) from (
                          select distinct to_char(x.published_at at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM') m from items x) mm), '[]'::jsonb),
    'categories', coalesce((select jsonb_agg(jsonb_build_object('slug', c.slug, 'name', c.name, 'count', n) order by c.sort, c.name)
                            from (select c.slug, c.name, c.sort, count(x.id) n from public.activity_categories c
                                  join items x on x.category_id = c.id group by c.slug, c.name, c.sort) c), '[]'::jsonb),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', t.n) order by t.n desc, t.label)
                      from (select tg.slug, tg.label, count(*) n from public.activity_content_tags ct
                            join public.activity_tags tg on tg.slug = ct.tag
                            join items x on x.id = ct.content_id
                              and ct.content_type = case x.kind when 'album' then 'album' when 'submission' then 'submission' else 'post' end
                            group by tg.slug, tg.label limit 30) t), '[]'::jsonb));
$$;

revoke all on function public.activity_public_feed(jsonb) from public, anon, authenticated;
revoke all on function public.activity_public_filters() from public, anon, authenticated;
grant execute on function public.activity_public_feed(jsonb) to anon, authenticated, service_role;
grant execute on function public.activity_public_filters() to anon, authenticated, service_role;

commit;

notify pgrst, 'reload schema';
