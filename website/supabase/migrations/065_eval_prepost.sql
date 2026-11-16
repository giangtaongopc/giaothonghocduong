-- =====================================================================
-- 065 – ĐO HIỆU QUẢ TRƯỚC – SAU (17/11/2026, phục vụ hồ sơ dự thi Chủ đề 3 "Học đường – Học từ đường").
--   * Thầy cô tạo một ĐỢT KHẢO SÁT cho một lớp → mã 6 số. Học sinh làm 10 câu cố định, KHÔNG cần tài khoản, chỉ nhập
--     SỐ THỨ TỰ trong lớp (1..sĩ số) để ghép bài làm trước với bài làm sau – không thu tên, không thu thông tin cá nhân.
--   * Đợt có 3 trạng thái: 'pre' (mở bài trước khi học), 'post' (mở bài sau khi học), 'closed' (đóng). Thầy cô bấm chuyển.
--   * Máy chủ giữ đáp án, tự chấm. Bài TRƯỚC chỉ trả về số câu đúng (không lộ đáp án để không ảnh hưởng bài sau);
--     bài SAU trả về đúng / sai từng câu để học sinh xem lời giải.
--   * Kết quả: tỉ lệ đúng từng câu trước / sau, điểm trung bình, số em làm đủ hai lần và mức tăng (chỉ tính em có cả hai bài).
--   * Nội dung câu hỏi: src/eval/questions.ts (chữ + căn cứ); bảng eval_questions dưới đây giữ ĐÁP ÁN – test
--     src/eval/questions.test.ts kiểm hai nơi khớp nhau (cùng mã câu, cùng số lựa chọn, cùng thứ tự).
-- Chạy SAU 064. Chạy lại nhiều lần được.
--
-- SECURITY: 3 bảng bật RLS, KHÔNG có policy, không cấp cho anon / authenticated – mọi truy cập qua hàm security definer.
--   Học sinh (anon) chỉ gọi eval_join / eval_submit bằng mã đợt đang mở; không đọc được đáp án trước khi nộp, không sửa bài
--   đã nộp. Mỗi số thứ tự chỉ nộp được một lần mỗi giai đoạn; nộp nhầm thì thầy cô xoá cho làm lại.
-- =====================================================================

begin;

create table if not exists public.eval_questions (
  id      text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  ord     smallint not null unique,
  prompt  text not null,
  choices jsonb not null check (jsonb_typeof(choices) = 'array' and jsonb_array_length(choices) between 2 and 4),
  correct smallint not null,
  check (correct >= 0 and correct < jsonb_array_length(choices))
);

create table if not exists public.eval_campaigns (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.profiles (id) on delete cascade,
  school_id  uuid references public.schools (id) on delete set null,
  title      text not null check (char_length(title) between 2 and 80),
  code       text not null check (code ~ '^[0-9]{6}$'),
  seats      smallint not null check (seats between 1 and 60),
  phase      text not null default 'pre' check (phase in ('pre', 'post', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Mã chỉ cần duy nhất trong các đợt còn mở
create unique index if not exists eval_campaigns_code_open on public.eval_campaigns (code) where phase <> 'closed';
create index if not exists eval_campaigns_owner on public.eval_campaigns (owner_id, created_at desc);

create table if not exists public.eval_responses (
  campaign_id uuid not null references public.eval_campaigns (id) on delete cascade,
  phase       text not null check (phase in ('pre', 'post')),
  seat        smallint not null check (seat between 1 and 60),
  answers     smallint[] not null,
  score       smallint not null,
  total       smallint not null,
  created_at  timestamptz not null default now(),
  primary key (campaign_id, phase, seat)
);

alter table public.eval_questions enable row level security;
alter table public.eval_campaigns enable row level security;
alter table public.eval_responses enable row level security;
revoke all on public.eval_questions, public.eval_campaigns, public.eval_responses from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Bộ câu hỏi (ĐÁP ÁN chỉ nằm ở đây). Chữ hiển thị lấy từ đây để máy chủ và trang web luôn cùng một bản.
-- ---------------------------------------------------------------------
insert into public.eval_questions (id, ord, prompt, choices, correct) values
  ('tuoi-xe-gan-may', 1, 'Theo Luật Trật tự, an toàn giao thông đường bộ, người đủ bao nhiêu tuổi trở lên được điều khiển xe gắn máy?',
   '["Đủ 14 tuổi", "Đủ 16 tuổi", "Đủ 18 tuổi", "Không quy định độ tuổi"]', 1),
  ('xe-dap-dien', 2, 'Điểm nào cho biết một chiếc xe là xe đạp điện (xe đạp máy), không phải xe máy điện?',
   '["Xe có biển số", "Xe chạy được trên 50 km/h", "Xe có bàn đạp; động cơ chỉ trợ lực và ngắt khi xe đạt 25 km/h", "Xe có gương chiếu hậu"]', 2),
  ('mu-xe-dap-dien', 3, 'Khi đi xe đạp điện, ai phải đội mũ bảo hiểm?',
   '["Cả người điều khiển và người được chở", "Chỉ người điều khiển", "Chỉ khi đi trên đường lớn", "Không ai, vì xe đạp điện là xe thô sơ"]', 0),
  ('doi-mu-dung', 4, 'Đội mũ bảo hiểm khi đi xe gắn máy thế nào là đúng?',
   '["Mũ nào cũng được, miễn là có mũ trên đầu", "Đội mũ, không cần cài quai nếu đi gần nhà", "Mũ đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách", "Treo mũ ở tay lái, khi gặp cảnh sát giao thông mới đội"]', 2),
  ('cho-nguoi', 5, 'Em đi xe đạp điện. Em được chở nhiều nhất bao nhiêu người?',
   '["Hai bạn cùng lớp", "Một người; nếu chở thêm một trẻ em dưới 7 tuổi thì tối đa hai người", "Không được chở ai", "Bao nhiêu cũng được nếu đi chậm"]', 1),
  ('hang-mot', 6, 'Ba bạn cùng đi xe đạp điện đến trường. Cách đi nào đúng luật?',
   '["Dàn hàng ngang để nói chuyện cho vui", "Đi hàng ngang khi đường vắng", "Đi hàng một", "Hai bạn đi song song, một bạn đi sau"]', 2),
  ('diem-mu', 7, 'Dừng xe gần một xe tải lớn, làm sao em biết tài xế có thể nhìn thấy em?',
   '["Em nhìn vào gương chiếu hậu của xe tải và thấy được tài xế", "Em đứng sát thành xe bên phải là tài xế thấy", "Em đứng ngay trước đầu xe, sát cản trước", "Em bấm còi là tài xế thấy"]', 0),
  ('vong-xuyen', 8, 'Tại nơi giao nhau có báo hiệu đi theo vòng xuyến, em phải nhường đường cho xe nào?',
   '["Xe đi đến từ bên phải", "Xe đi đến từ bên trái", "Xe nào to hơn", "Không phải nhường ai"]', 1),
  ('den-vang', 9, 'Đèn tín hiệu chuyển sang màu vàng khi em chưa tới vạch dừng. Em phải làm gì?',
   '["Tăng tốc để qua kịp", "Đi tiếp nếu không có xe", "Dừng lại trước vạch dừng", "Bấm còi rồi đi tiếp"]', 2),
  ('xe-uu-tien', 10, 'Phía sau có xe cứu thương đang phát tín hiệu ưu tiên. Em phải làm gì?',
   '["Giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường", "Tăng tốc chạy lên phía trước", "Đi tiếp bình thường vì em đi đúng làn", "Dừng ngay giữa đường"]', 0)
on conflict (id) do update set ord = excluded.ord, prompt = excluded.prompt, choices = excluded.choices, correct = excluded.correct;

-- ---------------------------------------------------------------------
-- Quyền: chủ đợt (thầy cô tạo) hoặc quản trị có quyền xem điểm
-- ---------------------------------------------------------------------
create or replace function public.eval_can_manage(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (select 1 from public.eval_campaigns c where c.id = p_id and c.owner_id = (select auth.uid()))
      or public.has_admin_perm('scores')
$$;

create or replace function public.eval_questions_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'choices', q.choices) order by q.ord), '[]'::jsonb)
  from public.eval_questions q
$$;

-- ---------------------------------------------------------------------
-- Thầy cô: tạo đợt, đổi giai đoạn, danh sách, xoá bài một số thứ tự, kết quả
-- ---------------------------------------------------------------------
create or replace function public.eval_create(p_title text, p_seats int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid  uuid := (select auth.uid());
  v_code text;
  v_id   uuid;
  v_title text := btrim(coalesce(p_title, ''));
begin
  perform public.contest_staff_require();
  if char_length(v_title) not between 2 and 80 or p_seats is null or p_seats not between 1 and 60 then
    raise exception 'eval_invalid' using errcode = '22023';
  end if;
  -- SECURITY: chống tạo hàng loạt
  if (select count(*) from public.eval_campaigns c where c.owner_id = v_uid and c.phase <> 'closed') >= 20 then
    raise exception 'eval_limit' using errcode = '22023';
  end if;
  for k in 1 .. 30 loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.eval_campaigns c where c.code = v_code and c.phase <> 'closed');
    v_code := null;
  end loop;
  if v_code is null then raise exception 'eval_busy' using errcode = '22023'; end if;
  insert into public.eval_campaigns (owner_id, school_id, title, code, seats)
  values (v_uid, (select p.school_id from public.profiles p where p.id = v_uid), v_title, v_code, p_seats)
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'code', v_code);
end $$;

create or replace function public.eval_set_phase(p_id uuid, p_phase text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if p_phase not in ('pre', 'post', 'closed') then raise exception 'eval_invalid' using errcode = '22023'; end if;
  if not public.eval_can_manage(p_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  -- Mở lại đợt đã đóng: mã có thể đã trùng đợt khác đang mở
  if p_phase <> 'closed' and exists (
       select 1 from public.eval_campaigns a join public.eval_campaigns b on b.code = a.code and b.id <> a.id and b.phase <> 'closed'
        where a.id = p_id) then
    raise exception 'eval_code_taken' using errcode = '22023';
  end if;
  update public.eval_campaigns set phase = p_phase, updated_at = now() where id = p_id;
end $$;

create or replace function public.eval_my_campaigns()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'title', c.title, 'code', c.code, 'seats', c.seats, 'phase', c.phase, 'created_at', c.created_at,
           'pre', (select count(*) from public.eval_responses r where r.campaign_id = c.id and r.phase = 'pre'),
           'post', (select count(*) from public.eval_responses r where r.campaign_id = c.id and r.phase = 'post'))
         order by c.created_at desc), '[]'::jsonb)
  from public.eval_campaigns c
  where c.owner_id = (select auth.uid())
$$;

create or replace function public.eval_delete_response(p_id uuid, p_phase text, p_seat int)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if not public.eval_can_manage(p_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.eval_responses r where r.campaign_id = p_id and r.phase = p_phase and r.seat = p_seat;
end $$;

create or replace function public.eval_results(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  c public.eval_campaigns;
begin
  if not public.eval_can_manage(p_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into c from public.eval_campaigns where id = p_id;
  return jsonb_build_object(
    'campaign', jsonb_build_object('id', c.id, 'title', c.title, 'code', c.code, 'seats', c.seats, 'phase', c.phase, 'created_at', c.created_at),
    'questions', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', q.id, 'ord', q.ord, 'prompt', q.prompt, 'choices', q.choices, 'correct', q.correct,
               'pre', (select jsonb_build_object('n', count(*), 'right', count(*) filter (where r.answers[q.ord] = q.correct))
                         from public.eval_responses r where r.campaign_id = p_id and r.phase = 'pre'),
               'post', (select jsonb_build_object('n', count(*), 'right', count(*) filter (where r.answers[q.ord] = q.correct))
                          from public.eval_responses r where r.campaign_id = p_id and r.phase = 'post'))
             order by q.ord), '[]'::jsonb)
      from public.eval_questions q),
    'responses', (
      select coalesce(jsonb_agg(jsonb_build_object('phase', r.phase, 'seat', r.seat, 'score', r.score, 'total', r.total,
                                                   'answers', to_jsonb(r.answers), 'at', r.created_at)
             order by r.seat, r.phase desc), '[]'::jsonb)
      from public.eval_responses r where r.campaign_id = p_id));
end $$;

-- Quản trị (quyền xem điểm): tổng hợp mọi đợt – số liệu cho báo cáo, hồ sơ
create or replace function public.eval_admin_summary()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['scores']);
  return (
    with paired as (
      select a.campaign_id, a.score::numeric / a.total pre, b.score::numeric / b.total post
      from public.eval_responses a
      join public.eval_responses b on b.campaign_id = a.campaign_id and b.seat = a.seat and b.phase = 'post'
      where a.phase = 'pre')
    select jsonb_build_object(
      'campaigns', (select count(*) from public.eval_campaigns),
      'pre', (select count(*) from public.eval_responses where phase = 'pre'),
      'post', (select count(*) from public.eval_responses where phase = 'post'),
      'paired', (select count(*) from paired),
      'pre_avg', (select round(avg(pre) * 100, 1) from paired),
      'post_avg', (select round(avg(post) * 100, 1) from paired),
      'improved', (select count(*) from paired where post > pre),
      'same', (select count(*) from paired where post = pre),
      'worse', (select count(*) from paired where post < pre),
      'list', (
        select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'school', s.name, 'phase', c.phase, 'created_at', c.created_at,
                                                     'pre', (select count(*) from public.eval_responses r where r.campaign_id = c.id and r.phase = 'pre'),
                                                     'post', (select count(*) from public.eval_responses r where r.campaign_id = c.id and r.phase = 'post'))
               order by c.created_at desc), '[]'::jsonb)
        from public.eval_campaigns c left join public.schools s on s.id = c.school_id)));
end $$;

-- ---------------------------------------------------------------------
-- Học sinh (không cần tài khoản)
-- ---------------------------------------------------------------------
create or replace function public.eval_join(p_code text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  c public.eval_campaigns;
begin
  select * into c from public.eval_campaigns where code = btrim(coalesce(p_code, '')) and phase <> 'closed';
  if c.id is null then raise exception 'eval_not_found' using errcode = '22023'; end if;
  return jsonb_build_object('title', c.title, 'phase', c.phase, 'seats', c.seats, 'questions', public.eval_questions_public());
end $$;

create or replace function public.eval_submit(p_code text, p_seat int, p_answers int[])
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  c       public.eval_campaigns;
  v_total int := (select count(*) from public.eval_questions);
  v_score int;
  v_ans   smallint[];
begin
  select * into c from public.eval_campaigns where code = btrim(coalesce(p_code, '')) and phase <> 'closed';
  if c.id is null then raise exception 'eval_not_found' using errcode = '22023'; end if;
  if p_seat is null or p_seat not between 1 and c.seats then raise exception 'eval_seat_invalid' using errcode = '22023'; end if;
  if p_answers is null or cardinality(p_answers) <> v_total or array_position(p_answers, null) is not null then
    raise exception 'eval_answers_invalid' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(p_answers) with ordinality a(v, i) join public.eval_questions q on q.ord = a.i
              where a.v < 0 or a.v >= jsonb_array_length(q.choices)) then
    raise exception 'eval_answers_invalid' using errcode = '22023';
  end if;
  v_ans := p_answers::smallint[];
  select count(*) into v_score from public.eval_questions q where v_ans[q.ord] = q.correct;
  begin
    insert into public.eval_responses (campaign_id, phase, seat, answers, score, total)
    values (c.id, c.phase, p_seat, v_ans, v_score, v_total);
  exception when unique_violation then
    raise exception 'eval_seat_taken' using errcode = '22023';
  end;
  -- Bài trước: chỉ báo số câu đúng (không lộ đáp án). Bài sau: đúng / sai từng câu + đáp án để xem lời giải.
  if c.phase = 'pre' then
    return jsonb_build_object('phase', 'pre', 'score', v_score, 'total', v_total);
  end if;
  return jsonb_build_object('phase', 'post', 'score', v_score, 'total', v_total,
    'items', (select jsonb_agg(jsonb_build_object('id', q.id, 'chosen', v_ans[q.ord], 'correct', q.correct) order by q.ord)
              from public.eval_questions q),
    'pre_score', (select r.score from public.eval_responses r where r.campaign_id = c.id and r.phase = 'pre' and r.seat = p_seat));
end $$;

revoke all on function public.eval_can_manage(uuid), public.eval_questions_public(), public.eval_create(text, int),
  public.eval_set_phase(uuid, text), public.eval_my_campaigns(), public.eval_delete_response(uuid, text, int),
  public.eval_results(uuid), public.eval_admin_summary(), public.eval_join(text), public.eval_submit(text, int, int[])
  from public, anon, authenticated;
grant execute on function public.eval_create(text, int), public.eval_set_phase(uuid, text), public.eval_my_campaigns(),
  public.eval_delete_response(uuid, text, int), public.eval_results(uuid), public.eval_admin_summary() to authenticated;
grant execute on function public.eval_join(text), public.eval_submit(text, int, int[]) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
