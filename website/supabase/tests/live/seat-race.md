# Test tranh chấp chỗ ngồi trên database THẬT (B9 – "2 yêu cầu nhận cùng một chỗ đồng thời: chỉ 1 thành công")

PGlite (bộ test `supabase/tests`) chỉ có một kết nối nên không giả lập được hai giao dịch chạy song song.
Test này chạy trên Supabase thật bằng hai lệnh `db query` cùng lúc; phòng thử được xoá ngay sau đó.
Hàm được thử là `contest_seat_take` – câu UPDATE có điều kiện mà `contest_join` dùng để nhận chỗ.

Kết quả ngày 15/10/2026: A nhận được chỗ lúc 13:33:26.394; B bắt đầu lúc 13:33:26.476 (cách 0,1 giây),
**chờ khoá dòng 8 giây** tới khi A xong (13:33:34.404) rồi nhận `null`. Chỗ chỉ có 1 người giữ; phòng thử đã xoá.

## 1. Tạo phòng thử (một chỗ, mã `RACE2345`)

```sql
with sa as (select id from public.profiles where role = 'super_admin' limit 1),
     t as (select id from public.profiles where role = 'teacher' limit 1),
     sch as (select id from public.schools limit 1),
     rm as (insert into public.contest_rooms (owner_id, school_id, title, mode, status, code)
            select (select id from sa), (select id from sch), 'KIỂM THỬ TRANH CHẤP CHỖ – tự xoá', 'per_student', 'lobby', 'RACE23'
            returning id),
     tm as (insert into public.contest_teams (room_id, idx, name, color) select id, 1, 'Đội thử', 'red' from rm returning id, room_id),
     st as (insert into public.contest_seats (room_id, team_id, slot, part, token_hash, token_expires_at)
            select room_id, id, 1, 1, public.contest_hash('seat', 'RACE2345'), now() + interval '10 minutes' from tm returning id)
select (select id from rm) room_id, (select id from st) seat_id, (select id from sa) user_a, (select id from t) user_b;
```

## 2. Hai yêu cầu cùng lúc (thay `<seat_id>`, `<user_a>` / `<user_b>`)

```sql
select 'A' as who, clock_timestamp() as t_start,
       public.contest_seat_take('<seat_id>', public.contest_hash('seat', 'RACE2345'), '<user_a>', gen_random_uuid(), 'Ban thu A', false) as got,
       clock_timestamp() as t_taken, pg_sleep(8) is null as slept, clock_timestamp() as t_end;
```

Chạy song song (bản B đổi `'A'` → `'B'`, `<user_a>` → `<user_b>`):

```bash
npx supabase db query --linked -f race_A.sql > A.out & npx supabase db query --linked -f race_B.sql > B.out & wait
```

Đạt khi: đúng một bản `got` = mã chỗ, bản kia `got` = null và `t_taken` của nó ≈ `t_end` của bản kia (đã phải chờ khoá).

## 3. Kiểm tra + dọn

```sql
select count(*) from public.contest_seats where room_id = '<room_id>' and user_id is not null;   -- = 1
delete from public.contest_rooms where id = '<room_id>' and code = 'RACE23' and title like 'KIỂM THỬ%';
```
