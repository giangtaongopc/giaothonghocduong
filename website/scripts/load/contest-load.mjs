#!/usr/bin/env node
// SCRIPT TẢI – CHẾ ĐỘ THI ĐẤU (đặc tả mục 15 + 13): giả lập ≥ 50 người chơi chạy trận đủ 4 phần trên Supabase THẬT,
// đo độ trễ từng loại gọi máy chủ, lỗi, số tin realtime (tổng / đỉnh mỗi giây), số lần gọi Edge Function, dung lượng media.
//
//   node scripts/load/contest-load.mjs setup [--dry]  (--dry: chạy thử trong giao dịch rồi huỷ)
//   node scripts/load/contest-load.mjs setup     tạo trường + giáo viên + học sinh + bộ đề THỬ (dữ liệu có dấu "KIỂM THỬ TẢI")
//   node scripts/load/contest-load.mjs run       chạy trận: mặc định 4 phòng đủ thiết bị (4 × 16 máy) + 1 phòng ít thiết bị
//                                                (4 đội × 4 bạn, 4 máy) = 80 người chơi, 68 máy, 5 giáo viên + 5 máy chiếu
//   node scripts/load/contest-load.mjs cleanup   xoá sạch dữ liệu thử (phòng, bộ đề, tài khoản, trường)
//   Tuỳ chọn run: --rooms 4 --team-rooms 1
//
// Cần: website/.env.local (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY) + Supabase CLI đã đăng nhập và liên kết
// project (setup / cleanup chạy SQL bằng `supabase db query --linked`). Mật khẩu tài khoản thử và phiên đăng nhập lưu ở
// thư mục tạm của máy (os.tmpdir()/tdm-contest-load), KHÔNG nằm trong repo.
//
// SECURITY: học sinh / giáo viên thử gọi đúng các hàm mà trình duyệt gọi, bằng khoá công khai + phiên đăng nhập của chính
// họ (không dùng service role). Dữ liệu thử đánh dấu rõ (trường "KIỂM THỬ TẢI – tự xoá", email @tai-thu.invalid) và
// cleanup chỉ xoá đúng dữ liệu có dấu đó. Không chốt kết quả (bản chốt không xoá được) – chốt đã có test SQL riêng.
// Nhật ký điều hành của phòng thử còn lại (chỉ thêm, không xoá được trong 365 ngày; không có thông tin cá nhân).

import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STATE = path.join(os.tmpdir(), "tdm-contest-load");
const CREDS = path.join(STATE, "creds.json");
const SESSIONS = path.join(STATE, "sessions.json");
const MARK = { school: "KIỂM THỬ TẢI – tự xoá", domain: "tai-thu.invalid", set: "KIỂM THỬ TẢI – bộ đề" };
const PER_ROOM = 16;

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? Number(args[i + 1]) : d;
};
const sleep = (ms) => new Promise((ok) => setTimeout(ok, Math.max(0, ms)));
const rnd = (a, b) => a + Math.random() * (b - a);
mkdirSync(STATE, { recursive: true });

function env() {
  const f = path.join(ROOT, ".env.local");
  if (!existsSync(f)) throw new Error("Thiếu website/.env.local");
  const kv = Object.fromEntries(
    readFileSync(f, "utf8")
      .split(/\r?\n/)
      .filter((l) => /^[A-Z_]+=/.test(l))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
  );
  const url = kv.VITE_SUPABASE_URL;
  const key = kv.VITE_SUPABASE_PUBLISHABLE_KEY || kv.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Thiếu VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY trong .env.local");
  return { url, key };
}

/** Chạy SQL bằng Supabase CLI (vai trò postgres của project đã liên kết). Trả các dòng của câu lệnh CUỐI. */
function sql(text) {
  const f = path.join(STATE, `q-${Date.now()}.sql`);
  writeFileSync(f, text);
  const ref = process.env.SUPABASE_PROJECT_REF ? ["--project-ref", process.env.SUPABASE_PROJECT_REF] : [];
  const out = execFileSync("npx", ["-y", "supabase@2.120.0", "db", "query", "--linked", ...ref, "--output-format", "json", "-f", f], {
    cwd: ROOT,
    encoding: "utf8",
    shell: process.platform === "win32",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const j = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
  return j.rows ?? [];
}
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;

// ---------------------------------------------------------------------------------------------------------------
// setup / cleanup
// ---------------------------------------------------------------------------------------------------------------
function setup() {
  if (existsSync(CREDS)) throw new Error(`Đã có dữ liệu thử (${CREDS}) – chạy cleanup trước.`);
  const rooms = opt("rooms", 4);
  const teamRooms = opt("team-rooms", 1);
  const n = (rooms + teamRooms) * PER_ROOM;
  if (n > 99 * 5) throw new Error("Quá nhiều học sinh thử");
  const password = randomBytes(18).toString("base64url");
  const school = randomUUID();
  const teacher = { id: randomUUID(), email: `giao-vien@${MARK.domain}` };
  const students = Array.from({ length: n }, (_, i) => ({
    id: randomUUID(),
    email: `hs-${String(i + 1).padStart(3, "0")}@${MARK.domain}`,
    code: `TT-TAI-12A${Math.floor(i / 99) + 1}-${String((i % 99) + 1).padStart(2, "0")}`,
    nick: `Tải ${i + 1}`,
  }));
  const users = [teacher, ...students];
  const authRows = users
    .map(
      (u) =>
        `('00000000-0000-0000-0000-000000000000', ${lit(u.id)}, 'authenticated', 'authenticated', ${lit(u.email)}, extensions.crypt(${lit(password)}, extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '')`,
    )
    .join(",\n");
  const setId = randomUUID();
  const text = `
begin;
insert into public.schools (id, name, join_code) values (${lit(school)}, ${lit(MARK.school)}, ${lit("TAI-" + randomBytes(3).toString("hex").toUpperCase())});
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
values ${authRows};
insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at, last_sign_in_at)
select gen_random_uuid(), u.id, u.id::text, 'email', jsonb_build_object('sub', u.id::text, 'email', u.email), now(), now(), now()
  from auth.users u where u.email like ${lit("%@" + MARK.domain)};
insert into public.profiles (id, display_name, role, school_id) values (${lit(teacher.id)}, 'Giáo viên thử tải', 'teacher', ${lit(school)});
insert into public.profiles (id, display_name, role, school_id, class_name, login_code) values
${students.map((s) => `(${lit(s.id)}, ${lit(s.nick)}, 'student', ${lit(school)}, '12A1', ${lit(s.code)})`).join(",\n")};
insert into public.contest_sets (id, owner_id, title, status) values (${lit(setId)}, ${lit(teacher.id)}, ${lit(MARK.set)}, 'ready');
-- 3 câu mỗi phần (P3: mọi câu đã duyệt, tối đa 3) + 1 câu phụ; thời gian ngắn cho trận thử: đọc 3 giây, trả lời 8 giây
insert into public.contest_set_items (set_id, part, position, question_id, read_sec, answer_sec)
select ${lit(setId)}, q.part, q.rn, q.id, 3, 8 from (
  select id, part, row_number() over (partition by part order by random())::smallint rn
    from public.contest_questions where status = 'approved' and part between 1 and 4) q
 where q.rn <= 3;
insert into public.contest_set_items (set_id, part, position, question_id, read_sec, answer_sec)
select ${lit(setId)}, 0, 1, q.id, 3, 8 from public.contest_questions q
 where q.status = 'approved' and q.kind = 'safety_image'
   and not exists (select 1 from public.contest_set_items x where x.set_id = ${lit(setId)} and x.question_id = q.id)
 order by random() limit 1;
${
  args.includes("--dry")
    ? `do $$ begin raise exception 'DRYRUN users=% items=%', (select count(*) from auth.users where email like ${lit("%@" + MARK.domain)}),
  (select jsonb_object_agg(part, n) from (select part, count(*) n from public.contest_set_items where set_id = ${lit(setId)} group by part) x); end $$;`
    : "commit;"
}
select (select count(*) from auth.users where email like ${lit("%@" + MARK.domain)}) as users,
       (select jsonb_object_agg(part, n) from (select part, count(*) n from public.contest_set_items where set_id = ${lit(setId)} group by part) x) as items;`;
  if (args.includes("--dry")) {
    // Chạy thử: cả giao dịch bị huỷ bởi raise exception – không tạo gì, chỉ in số đếm trong thông báo lỗi
    try {
      sql(text);
    } catch (e) {
      const m = /DRYRUN[^"\\]*/.exec(String(e.stdout ?? "") + String(e.stderr ?? "") + String(e.message));
      console.log(m ? `Chạy thử (đã huỷ): ${m[0]}` : `Chạy thử lỗi: ${String(e.stdout ?? e.message).slice(0, 600)}`);
    }
    return;
  }
  const [r] = sql(text);
  writeFileSync(CREDS, JSON.stringify({ password, school, teacher, students, setId, rooms, teamRooms, createdAt: new Date().toISOString() }, null, 2));
  console.log(`Đã tạo: ${r.users} tài khoản thử, câu theo phần ${JSON.stringify(r.items)}. Thông tin đăng nhập: ${CREDS}`);
}

function cleanup() {
  const c = existsSync(CREDS) ? JSON.parse(readFileSync(CREDS, "utf8")) : null;
  // Chỉ xoá dữ liệu có dấu kiểm thử (trường tên "KIỂM THỬ TẢI – tự xoá", email @tai-thu.invalid)
  const text = `
begin;
delete from public.contest_rooms r using public.schools s where r.school_id = s.id and s.name = ${lit(MARK.school)};
delete from public.contest_sets st using public.profiles p, auth.users u
 where st.owner_id = p.id and p.id = u.id and u.email like ${lit("%@" + MARK.domain)};
delete from auth.users where email like ${lit("%@" + MARK.domain)};
delete from public.schools where name = ${lit(MARK.school)};
commit;
select (select count(*) from auth.users where email like ${lit("%@" + MARK.domain)}) as users_left,
       (select count(*) from public.schools where name = ${lit(MARK.school)}) as schools_left,
       (select count(*) from public.contest_rooms r where r.title like 'Tải thử%') as rooms_left;`;
  const [r] = sql(text);
  console.log(`Đã dọn. Còn lại: ${JSON.stringify(r)}${c ? "" : " (không thấy creds.json – đã dọn theo dấu kiểm thử)"}`);
  for (const f of [CREDS, SESSIONS]) rmSync(f, { force: true });
}

// ---------------------------------------------------------------------------------------------------------------
// Đo đạc
// ---------------------------------------------------------------------------------------------------------------
const M = { calls: new Map(), errors: new Map(), retries: new Map(), perSec: new Map(), rt: { joined: 0, failed: 0, msgs: 0, perSec: new Map() }, fn: 0, mediaBytes: 0, mediaFiles: 0 };
const bump = (map, k, n = 1) => map.set(k, (map.get(k) ?? 0) + n);
// Lỗi "chờ theo quy trình" (chưa tới giờ, câu chưa đóng, cổng chưa đủ) không phải lỗi – đếm riêng
const RETRY = /contest_not_started|contest_round_open|contest_gate_not_ready/;
function record(label, ms, err) {
  if (!M.calls.has(label)) M.calls.set(label, []);
  M.calls.get(label).push(ms);
  bump(M.perSec, Math.floor(Date.now() / 1000));
  if (err) bump(RETRY.test(String(err)) ? M.retries : M.errors, `${label}: ${String(err).slice(0, 90)}`);
}
async function rpc(c, fn, params, label = fn) {
  const t = performance.now();
  let data, error;
  try {
    ({ data, error } = await c.rpc(fn, params));
  } catch (e) {
    error = { message: `mạng: ${e}` };
  }
  record(label, performance.now() - t, error?.message);
  if (error) throw new Error(error.message);
  return data;
}
const quiet = (p) => p.catch(() => undefined);
const pct = (xs, p) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
};

// ---------------------------------------------------------------------------------------------------------------
// Đăng nhập (giới hạn đăng nhập của Supabase Auth ~30 lần / 5 phút / IP → đi chậm, gặp 429 thì chờ; phiên lưu lại)
// ---------------------------------------------------------------------------------------------------------------
async function signInAll(E, creds) {
  const saved = existsSync(SESSIONS) && readFileSync(SESSIONS, "utf8") ? JSON.parse(readFileSync(SESSIONS, "utf8")) : {};
  const all = [creds.teacher, ...creds.students];
  let fresh = 0;
  for (const u of all) {
    const s = saved[u.email];
    if (s && s.expires_at * 1000 - Date.now() > 50 * 60 * 1000) continue;
    for (;;) {
      const r = await fetch(`${E.url}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: E.key, "content-type": "application/json" },
        body: JSON.stringify({ email: u.email, password: creds.password }),
      });
      if (r.status === 429) {
        process.stdout.write(`  giới hạn đăng nhập – chờ 60 giây (${fresh} phiên mới)…\n`);
        await sleep(60_000);
        continue;
      }
      const j = await r.json();
      if (!j.access_token) throw new Error(`Đăng nhập ${u.email}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
      saved[u.email] = { access_token: j.access_token, expires_at: j.expires_at };
      writeFileSync(SESSIONS, JSON.stringify(saved));
      fresh++;
      break;
    }
  }
  console.log(`Phiên đăng nhập: ${all.length} (${fresh} mới)`);
  return saved;
}

function makeClient(E, token) {
  return createClient(E.url, E.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...(token ? { accessToken: async () => token } : {}),
  });
}

/** Kênh private của phòng – giống useRoomLive: tin tới → gộp + lệch 50–450 ms → gọi lại trạng thái. */
function listen(c, room, onChange) {
  let timer = null;
  const ch = c
    .channel(`contest:${room}`, { config: { private: true } })
    .on("broadcast", { event: "changed" }, () => {
      M.rt.msgs++;
      bump(M.rt.perSec, Math.floor(Date.now() / 1000));
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        onChange();
      }, 50 + Math.random() * 400);
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") M.rt.joined++;
      else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") M.rt.failed++;
    });
  return () => {
    if (timer) clearTimeout(timer);
    return c.removeChannel(ch);
  };
}

function responseFor(round) {
  const ids = (round.options ?? []).map((o) => o.id);
  if (round.kind === "priority_order") return { order: [...ids].sort(() => Math.random() - 0.5).slice(0, 6) };
  if (round.kind === "priority_match") return { pairs: Object.fromEntries(ids.slice(0, 6).map((id) => [id, ids[Math.floor(Math.random() * ids.length)]])) };
  return { choice: ids[Math.floor(Math.random() * ids.length)] };
}

async function preloadMedia(c, room, device) {
  const t = performance.now();
  const { data, error } = await c.functions.invoke("contest-media", { body: { action: "room_media", room_id: room, device_id: device } });
  M.fn++;
  record("fn:contest-media", performance.now() - t, error?.message);
  if (error) return;
  for (const url of Object.values(data?.urls ?? {})) {
    try {
      const r = await fetch(url);
      const b = await r.arrayBuffer();
      M.mediaBytes += b.byteLength;
      M.mediaFiles++;
    } catch (e) {
      bump(M.errors, `media: ${String(e).slice(0, 80)}`);
    }
  }
}

/** Máy học sinh: trả lời một lượt (gửi lại đúng khoá idempotency khi lỗi mạng; 5% gửi trùng để thử chống ghi trùng). */
async function answerRound(c, round, device) {
  const idem = randomUUID();
  const resp = responseFor(round);
  for (let i = 0; i < 4; i++) {
    try {
      const r = await rpc(c, "contest_answer", { p_round: round.round_id, p_device: device, p_idem: idem, p_response: resp });
      if (Math.random() < 0.05) await quiet(rpc(c, "contest_answer", { p_round: round.round_id, p_device: device, p_idem: idem, p_response: resp }, "contest_answer(gửi trùng)"));
      if (!r?.ok) bump(M.errors, `answer từ chối: ${r?.error}`);
      return r;
    } catch {
      await sleep(600 * (i + 1));
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Trận
// ---------------------------------------------------------------------------------------------------------------
async function run() {
  if (!existsSync(CREDS)) throw new Error("Chưa setup");
  const E = env();
  const creds = JSON.parse(readFileSync(CREDS, "utf8"));
  const rooms = opt("rooms", creds.rooms);
  const teamRooms = opt("team-rooms", creds.teamRooms);
  const sess = await signInAll(E, creds);
  const tok = (u) => sess[u.email].access_token;
  const teacher = makeClient(E, tok(creds.teacher));
  const anon = makeClient(E, null);
  const stops = [];
  const timers = [];
  // Lệch pha ngẫu nhiên như máy thật (không phải mọi máy cùng hỏi một lúc)
  const every = (ms, f) => timers.push(setTimeout(() => timers.push(setInterval(() => void quiet(f()), ms)), rnd(0, ms)));
  const t0 = Date.now();

  // Tạo phòng
  const plan = [];
  let next = 0;
  for (let k = 0; k < rooms + teamRooms; k++) {
    const perTeam = k >= rooms;
    const group = creds.students.slice(next, next + PER_ROOM);
    next += PER_ROOM;
    const teams = [0, 1, 2, 3].map((t) => ({ name: `Đội ${t + 1}`, ...(perTeam ? { members: group.slice(t * 4, t * 4 + 4).map((s) => s.id) } : {}) }));
    const r = await rpc(teacher, "contest_room_create", {
      p: { set_id: creds.setId, mode: perTeam ? "per_team" : "per_student", title: `Tải thử ${k + 1}`, auto_approve: false, rejoin_needs_teacher: false, teams },
    });
    const viewer = await rpc(teacher, "contest_viewer_create", { p_room: r.room_id, p_hours: 2 });
    const devices = perTeam ? [0, 1, 2, 3].map((t) => group[t * 4]) : group;
    plan.push({ perTeam, room: r.room_id, code: r.code, seats: r.seat_codes, devices, members: group, viewer, finished: false });
  }
  console.log(`Đã tạo ${plan.length} phòng (${rooms} đủ thiết bị, ${teamRooms} ít thiết bị)`);

  // Vào phòng (mã phòng + mã chỗ) → giáo viên duyệt → nghe kênh → Sẵn sàng → tải trước media
  const players = [];
  for (const p of plan) {
    await Promise.all(
      p.devices.map(async (u, i) => {
        const seat = p.perTeam ? p.seats.find((s) => s.team_idx === i + 1) : p.seats[i];
        const c = makeClient(E, tok(u));
        const device = randomUUID();
        await sleep(rnd(0, 3000));
        const j = await rpc(c, "contest_join", { p_room_code: p.code, p_seat_code: seat.code, p_device: device, p_nickname: u.nick });
        if (!j?.ok) throw new Error(`Vào phòng ${u.email}: ${JSON.stringify(j)}`);
        await rpc(teacher, "contest_seat_decide", { p_room: p.room, p_seat: seat.seat_id, p_approve: true });
        const pl = { u, c, device, p, team: i, state: null, answered: new Set(), scheduled: new Set(), joined: j };
        pl.reload = () => rpc(c, "contest_my_state", { p_room: p.room, p_device: device }).then((s) => ((pl.state = s), p.perTeam && onTeamState(pl), s));
        stops.push(listen(c, p.room, () => void quiet(pl.reload())));
        await pl.reload();
        if (p.perTeam) await chooseFor(pl, 1);
        await rpc(c, "contest_ready", { p_room: p.room, p_device: device, p_ready: true });
        await preloadMedia(c, p.room, device);
        players.push(pl);
      }),
    );
  }
  console.log(`${players.length} máy đã vào + sẵn sàng (${((Date.now() - t0) / 1000).toFixed(0)} giây)`);

  // Nền: học sinh nhịp online 15 giây + hỏi lại 15 giây; giáo viên bảng điều hành 3 / 5 / 5 giây; máy chiếu 2 giây
  for (const pl of players) {
    every(15_000, () => rpc(pl.c, "contest_heartbeat", { p_room: pl.p.room, p_device: pl.device }));
    every(15_000, () => pl.reload());
  }
  for (const p of plan) {
    stops.push(listen(teacher, p.room, () => void quiet(rpc(teacher, "contest_room_get", { p_room: p.room }))));
    every(3000, () => rpc(teacher, "contest_room_play", { p_room: p.room }));
    every(5000, () => rpc(teacher, "contest_room_get", { p_room: p.room }));
    every(5000, () => rpc(teacher, "contest_room_standings", { p_room: p.room }));
    every(2000, () => rpc(anon, "contest_viewer_state", { p_token: p.viewer }));
  }

  // Bắt đầu
  for (const p of plan) await rpc(teacher, "contest_start", { p_room: p.room });
  const tStart = Date.now();

  async function chooseFor(pl, part) {
    const roster = pl.state?.roster ?? [];
    const pick = roster.find((m) => m.part === part) ?? roster.filter((m) => m.part === null)[0];
    if (pick?.id) await quiet(rpc(pl.c, "contest_choose_member", { p_room: pl.p.room, p_device: pl.device, p_member: pick.id }));
  }
  // Máy đội (ít thiết bị): phản ứng theo trạng thái mỗi lần tải lại – giống màn hình thật
  function onTeamState(pl) {
    const st = pl.state;
    if (!st?.room || st.room.status === "finished") return;
    if (st.room.part_state === "gate" && st.me && !st.me.ready && !pl.scheduled.has(`gate-${st.room.current_part}`)) {
      pl.scheduled.add(`gate-${st.room.current_part}`);
      void quiet(
        (async () => {
          await sleep(rnd(500, 2500));
          await chooseFor(pl, st.room.current_part);
          await rpc(pl.c, "contest_ready", { p_room: pl.p.room, p_device: pl.device, p_ready: true });
        })(),
      );
    }
    const r = st.round;
    if (!r || pl.answered.has(r.round_id) || st.me?.skipped) return;
    if (r.phase === "reading" && !pl.scheduled.has(r.round_id)) {
      pl.scheduled.add(r.round_id);
      setTimeout(() => void quiet(pl.reload()), Date.parse(r.revealed_at) - Date.parse(st.server_now) + 150);
    } else if (r.phase === "answering" && !pl.scheduled.has(`a-${r.round_id}`)) {
      pl.scheduled.add(`a-${r.round_id}`);
      const left = Date.parse(r.deadline_at) - Date.parse(st.server_now);
      setTimeout(() => {
        pl.answered.add(r.round_id);
        void quiet(answerRound(pl.c, r, pl.device).then(() => pl.reload()));
      }, Math.min(rnd(800, 4000), Math.max(0, left - 1500)));
    }
  }

  // Đủ thiết bị: mỗi bạn tự đi hết câu phần mình
  async function soloLoop(pl) {
    for (let guard = 0; guard < 40; guard++) {
      let st;
      try {
        st = await rpc(pl.c, "contest_next", { p_room: pl.p.room, p_device: pl.device });
      } catch (e) {
        if (/contest_not_started/.test(String(e))) {
          await sleep(500);
          continue;
        }
        if (/contest_not_running|contest_skipped/.test(String(e))) return;
        await sleep(1000);
        continue;
      }
      if (st?.me?.finished || st?.room?.status === "finished") return;
      const r = st?.round;
      if (!r) {
        await sleep(1000);
        continue;
      }
      const now = Date.parse(st.server_now);
      const reveal = Date.parse(r.revealed_at);
      const left = Date.parse(r.deadline_at) - Math.max(now, reveal);
      await sleep(reveal - now + Math.min(rnd(800, 4000), Math.max(0, left - 1500)));
      await answerRound(pl.c, r, pl.device);
      await quiet(pl.reload());
      await sleep(rnd(1500, 3000)); // xem đáp án rồi bấm "Câu tiếp"
    }
  }

  // Ít thiết bị: giáo viên giao câu, đóng câu chờ hết giờ / mọi đội trả lời, cổng sẵn sàng giữa các phần, tạm dừng thử 1 lần
  async function teamDriver(p) {
    let paused = false;
    for (let guard = 0; guard < 80; guard++) {
      let r;
      try {
        r = await rpc(teacher, "contest_team_next", { p_room: p.room }, "contest_team_next");
      } catch (e) {
        if (/contest_round_open|contest_not_started/.test(String(e))) {
          await sleep(1000);
          continue;
        }
        if (/contest_not_running/.test(String(e))) {
          await sleep(1000);
          continue;
        }
        throw e;
      }
      if (r?.done) break;
      if (r?.gate) {
        for (;;) {
          await sleep(1000);
          try {
            await rpc(teacher, "contest_part_start", { p_room: p.room }, "contest_part_start");
            break;
          } catch (e) {
            if (!/contest_gate_not_ready/.test(String(e))) throw e;
          }
        }
        continue;
      }
      for (;;) {
        await sleep(1000);
        const play = await rpc(teacher, "contest_room_play", { p_room: p.room }, "contest_room_play(điều khiển)");
        if (!paused && play.current_part === 2 && play.round && !play.round.closed && Date.parse(play.room_now) > Date.parse(play.round.revealed_at)) {
          paused = true;
          await rpc(teacher, "contest_pause", { p_room: p.room, p_reason: "Thử tạm dừng khi chạy tải" });
          await sleep(3000);
          await rpc(teacher, "contest_resume", { p_room: p.room });
        }
        if (!play.round || play.round.closed) break;
      }
      await sleep(2000);
    }
    await rpc(teacher, "contest_room_finish", { p_room: p.room });
  }

  await Promise.all([
    ...players.filter((pl) => !pl.p.perTeam).map((pl) => soloLoop(pl)),
    ...plan.filter((p) => p.perTeam).map((p) => teamDriver(p)),
  ]);
  // Đủ thiết bị: chờ phòng tự kết thúc
  for (const p of plan.filter((x) => !x.perTeam)) {
    for (let i = 0; i < 30; i++) {
      const g = await rpc(teacher, "contest_room_get", { p_room: p.room });
      if (g.room.status === "finished") break;
      await sleep(1000);
    }
  }
  const tEnd = Date.now();
  // Sau trận: bảng xếp hạng + báo cáo Excel (không chốt – bản chốt không xoá được)
  for (const p of plan) {
    await rpc(teacher, "contest_room_standings", { p_room: p.room });
    await rpc(teacher, "contest_room_report", { p_room: p.room });
  }
  await Promise.all(players.map((pl) => quiet(rpc(pl.c, "contest_my_standings", { p_room: pl.p.room, p_device: pl.device }))));
  await sleep(3000);
  timers.forEach((t) => (clearTimeout(t), clearInterval(t)));
  await Promise.all(stops.map((s) => quiet(Promise.resolve(s()))));
  const statuses = [];
  for (const p of plan) statuses.push((await rpc(teacher, "contest_room_get", { p_room: p.room })).room.status);
  report({ plan, players, t0, tStart, tEnd, statuses });
  process.exit(0);
}

function report({ plan, players, t0, tStart, tEnd, statuses }) {
  const rows = [...M.calls.entries()].sort((a, b) => b[1].length - a[1].length);
  const totalCalls = rows.reduce((n, [, xs]) => n + xs.length, 0);
  const errs = [...M.errors.entries()].sort((a, b) => b[1] - a[1]);
  const peak = (m) => Math.max(0, ...m.values());
  const people = plan.reduce((n, p) => n + (p.perTeam ? p.members.length : p.devices.length), 0);
  const lines = [
    `# Kết quả chạy tải – ${new Date().toLocaleString("vi-VN")}`,
    "",
    `- Phòng: ${plan.length} (${plan.filter((p) => !p.perTeam).length} đủ thiết bị, ${plan.filter((p) => p.perTeam).length} ít thiết bị) · trạng thái cuối: ${statuses.join(", ")}`,
    `- Người chơi: ${people} · máy học sinh: ${players.length} · giáo viên: ${plan.length} màn hình điều hành · máy chiếu: ${plan.length}`,
    `- Thời gian: vào phòng ${((tStart - t0) / 1000).toFixed(0)} giây · trận ${((tEnd - tStart) / 1000).toFixed(0)} giây`,
    `- Gọi máy chủ: ${totalCalls} lần · đỉnh ${peak(M.perSec)} lần/giây · lỗi ${errs.reduce((n, [, k]) => n + k, 0)} · chờ theo quy trình ${[...M.retries.values()].reduce((n, k) => n + k, 0)}`,
    `- Realtime: ${M.rt.joined} lần vào kênh thành công, ${M.rt.failed} lỗi · ${M.rt.msgs} tin nhận · đỉnh ${peak(M.rt.perSec)} tin/giây`,
    `- Edge Function contest-media: ${M.fn} lần · media tải về: ${M.mediaFiles} tệp, ${(M.mediaBytes / 1024 / 1024).toFixed(1)} MB`,
    "",
    "| Gọi | Số lần | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |",
    "|---|---:|---:|---:|---:|---:|",
    ...rows.map(([k, xs]) => `| ${k} | ${xs.length} | ${pct(xs, 50).toFixed(0)} | ${pct(xs, 95).toFixed(0)} | ${pct(xs, 99).toFixed(0)} | ${Math.max(...xs).toFixed(0)} |`),
    "",
    errs.length ? "Lỗi:" : "Không có lỗi.",
    ...errs.slice(0, 20).map(([k, n]) => `- ${n} × ${k}`),
  ];
  const md = lines.join("\n");
  const f = path.join(STATE, `report-${Date.now()}.md`);
  writeFileSync(f, md);
  console.log(`\n${md}\n\n(lưu ở ${f})`);
}

const main = { setup, run, cleanup }[cmd];
if (!main) {
  console.log("Dùng: node scripts/load/contest-load.mjs setup | run [--rooms 4 --team-rooms 1] | cleanup");
  process.exit(1);
}
Promise.resolve(main()).catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
