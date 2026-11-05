-- =====================================================================
-- 050 – GẮN HUY HIỆU CHỦ ĐỀ VÀO HẠNG TỔNG (người dùng chốt 05/11/2026). Thêm điều kiện mới "topics3" = số huy hiệu chủ đề
-- (049) đã đạt BẬC 3 (vàng). Mặc định: Kim cương cần 5, Huyền thoại cần 10 (trên ~30 chủ đề). Quản trị sửa / bỏ ở
-- /admin/huy-hieu như các điều kiện khác. Chủ đề bị ẩn hoặc nhóm bị tắt không được tính.
-- Lúc viết chưa học sinh nào đủ điểm hạng Đồng → thêm điều kiện không làm ai tụt hạng.
-- Chạy SAU 049. Chạy lại nhiều lần được: chỉ thêm topics3 cho Kim cương / Huyền thoại khi hạng đó CHƯA có khoá này
-- (quản trị đã đặt số khác thì giữ nguyên).
--
-- SECURITY: không thêm bảng; badge_state vẫn security definer, chỉ trả tiến độ của chính em qua badge_me.
-- =====================================================================

begin;

-- Bộ hạng mặc định (nút "Khôi phục mặc định") – thêm topics3
create or replace function public.badge_defaults()
returns jsonb language sql immutable set search_path = '' as $$
  select $d$[
    {"code":"dong","sort":1,"name":"Đồng","min_points":5000,"steps":3,"icon":"star",
     "cert_text":"Chứng nhận bước đầu học an toàn giao thông","req":{},
     "colors":{"base":"#B87333","light":"#F0B98A","dark":"#6E3B12","rim":"#F7D3B0","text":"#FFFFFF","glow":"#FFB37A"}},
    {"code":"bac","sort":2,"name":"Bạc","min_points":20000,"steps":3,"icon":"star",
     "cert_text":"Chứng nhận chăm chỉ luyện tập an toàn giao thông","req":{},
     "colors":{"base":"#9AA6B6","light":"#F2F5F9","dark":"#4E5968","rim":"#FFFFFF","text":"#1F2A44","glow":"#DDE6F2"}},
    {"code":"vang","sort":3,"name":"Vàng","min_points":60000,"steps":3,"icon":"book",
     "cert_text":"Chứng nhận hoàn thành 6 bài học an toàn giao thông","req":{"lessons":6},
     "colors":{"base":"#E9A800","light":"#FFE58A","dark":"#8A5A00","rim":"#FFF4C2","text":"#3B2A00","glow":"#FFD84D"}},
    {"code":"bach-kim","sort":4,"name":"Bạch kim","min_points":150000,"steps":3,"icon":"road",
     "cert_text":"Chứng nhận xử lý an toàn các tình huống trên đường","req":{"lessons":6,"situations":20},
     "colors":{"base":"#5FC3CE","light":"#E6FBFF","dark":"#23707B","rim":"#FFFFFF","text":"#0E3036","glow":"#A6F1FF"}},
    {"code":"kim-cuong","sort":5,"name":"Kim cương","min_points":300000,"steps":3,"icon":"diamond",
     "cert_text":"Chứng nhận vượt qua thi mô phỏng sa hình A1","req":{"lessons":6,"situations":20,"sa_pass":1,"topics3":5},
     "colors":{"base":"#3F6FF2","light":"#B9D3FF","dark":"#1A2A85","rim":"#E5F0FF","text":"#FFFFFF","glow":"#8FB8FF"}},
    {"code":"huyen-thoai","sort":6,"name":"Huyền thoại","min_points":600000,"steps":1,"icon":"crown",
     "cert_text":"Chứng nhận gương mẫu an toàn giao thông","req":{"lessons":6,"situations":20,"sa_pass":1,"sa_score":100,"topics3":10},
     "colors":{"base":"#8E2DE2","light":"#FF9BDE","dark":"#3A0B6B","rim":"#FFD36E","text":"#FFFFFF","glow":"#FF7AD9"}}
  ]$d$::jsonb
$$;

-- Cho phép khoá điều kiện mới
create or replace function public.badge_check(p jsonb)
returns void language plpgsql immutable set search_path = '' as $$
declare k text; v_max int;
begin
  if jsonb_typeof(p) <> 'object' then raise exception 'badge_invalid:data' using errcode = '22023'; end if;
  if coalesce(p ->> 'code', '') !~ '^[a-z0-9-]{2,30}$' then raise exception 'badge_invalid:code' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p ->> 'name', ''))) not between 1 and 40 then raise exception 'badge_invalid:name' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p ->> 'cert_text', ''))) not between 1 and 160 then raise exception 'badge_invalid:cert_text' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'min_points') <> 'number' or (p ->> 'min_points')::numeric not between 0 and 100000000
     or (p ->> 'min_points')::numeric <> floor((p ->> 'min_points')::numeric) then raise exception 'badge_invalid:min_points' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'steps') <> 'number' or (p ->> 'steps')::numeric not in (1, 2, 3, 4, 5) then raise exception 'badge_invalid:steps' using errcode = '22023'; end if;
  if not (coalesce(p ->> 'icon', '') = any (public.badge_icons())) then raise exception 'badge_invalid:icon' using errcode = '22023'; end if;
  perform public.badge_check_colors(p -> 'colors');
  if jsonb_typeof(coalesce(p -> 'req', '{}'::jsonb)) <> 'object' then raise exception 'badge_invalid:req' using errcode = '22023'; end if;
  for k in select jsonb_object_keys(coalesce(p -> 'req', '{}'::jsonb)) loop
    if k not in ('lessons', 'situations', 'sa_pass', 'sa_score', 'topics3') then raise exception 'badge_invalid:req' using errcode = '22023'; end if;
    v_max := case k when 'sa_score' then 100 else 1000 end;   -- tính trước: "then" của case trong điều kiện IF làm PL/pgSQL cắt sai
    if jsonb_typeof(p -> 'req' -> k) <> 'number' or (p -> 'req' ->> k)::numeric not between 0 and v_max
       or (p -> 'req' ->> k)::numeric <> floor((p -> 'req' ->> k)::numeric) then
      raise exception 'badge_invalid:req_%', k using errcode = '22023';
    end if;
  end loop;
end $$;

update public.badge_tiers set req = req || '{"topics3": 5}'::jsonb where code = 'kim-cuong' and not (req ? 'topics3');
update public.badge_tiers set req = req || '{"topics3": 10}'::jsonb where code = 'huyen-thoai' and not (req ? 'topics3');

-- Tiến độ điều kiện thêm topics3
create or replace function public.badge_state(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_total   int := coalesce((select sum(d.points) from public.rank_daily d where d.user_id = p_user), 0);
  v_have    jsonb;
  v_cur     public.badge_tiers;
  v_next    public.badge_tiers;
  v_after   public.badge_tiers;
  t         public.badge_tiers;
  v_miss    jsonb;
  v_step    int;
  v_span    numeric;
begin
  v_have := jsonb_build_object(
    'lessons', (select count(*) from public.lesson_done l where l.user_id = p_user),
    'situations', (select count(distinct r.situation_id) from public.sit_results r where r.user_id = p_user and r.outcome = 'safe'),
    'sa_pass', (select count(*) from public.sa_results r
                 where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed and r.passed),
    'sa_score', coalesce((select max(r.score) from public.sa_results r
                           where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed), 0),
    -- 050: số huy hiệu chủ đề (049) đã đạt bậc 3 – chỉ tính chủ đề đang hiện, nhóm đang bật
    'topics3', (select count(*) from jsonb_array_elements(public.badge_topic_state(p_user)) e where (e ->> 'level')::int = 3));
  -- leo lần lượt từng hạng: đủ điểm + đủ điều kiện mới lên; dừng ở hạng đầu tiên chưa đạt
  for t in select * from public.badge_tiers b where b.enabled order by b.min_points, b.sort loop
    v_miss := coalesce((select jsonb_agg(jsonb_build_object('key', r.key, 'need', r.value::int, 'have', (v_have ->> r.key)::int))
                          from jsonb_each_text(t.req) r where (v_have ->> r.key)::int < r.value::int), '[]'::jsonb);
    if v_total >= t.min_points and jsonb_array_length(v_miss) = 0 then
      v_cur := t;
    else
      v_next := t;
      exit;
    end if;
  end loop;
  -- bậc III → I trong hạng hiện tại: chia đều khoảng điểm tới mốc hạng kế
  if v_cur.code is not null then
    select * into v_after from public.badge_tiers b where b.enabled and (b.min_points, b.sort) > (v_cur.min_points, v_cur.sort)
     order by b.min_points, b.sort limit 1;
    if v_after.code is null or v_cur.steps <= 1 then v_step := 1;
    else
      v_span := greatest(v_after.min_points - v_cur.min_points, 1)::numeric / v_cur.steps;
      v_step := least(v_cur.steps, floor((v_total - v_cur.min_points) / v_span)::int + 1);
    end if;
  end if;
  return jsonb_build_object(
    'total', v_total,
    'have', v_have,
    'tier', case when v_cur.code is null then null else public.badge_json(v_cur) || jsonb_build_object('step', v_step) end,
    'next', case when v_next.code is null then null else public.badge_json(v_next) || jsonb_build_object(
              'points_left', greatest(v_next.min_points - v_total, 0),
              'missing', coalesce((select jsonb_agg(jsonb_build_object('key', r.key, 'need', r.value::int, 'have', (v_have ->> r.key)::int))
                                     from jsonb_each_text(v_next.req) r where (v_have ->> r.key)::int < r.value::int), '[]'::jsonb)) end);
end $$;

revoke all on function public.badge_defaults(), public.badge_check(jsonb), public.badge_state(uuid) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
