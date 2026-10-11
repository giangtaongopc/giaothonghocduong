// "Xem trước đúng như học sinh sẽ thấy": bản dựng màn hình phía trình duyệt (src/contest/roundView.ts) phải ra
// ĐÚNG Y như hàm SQL contest_round_view với cùng một câu (nội dung lấy từ admin_contest_preview – chính là nội dung
// được chép vào trận), ở mọi pha: đọc đề, trả lời, biển 4 mảnh mở dần, đã trả lời, hết giờ, bị huỷ.
import { beforeAll, describe, expect, it } from "vitest";
import { buildRoundView, type ViewAnswer, type ViewItem, type ViewRound } from "@/contest/roundView";
import type { ItemPayload } from "@/contest/types";
import { TestDb, type Who } from "./harness";

let db: TestDb;
let sa: Who;
let room = "";
let seat = "";
const items: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const BASIS = { type: "law", document: "Văn bản thử", article: "Điều 1", excerpt: "Trích đoạn thử", checked_date: "2026-10-12", reviewer: "Cô thử", url: "https://x.vn/a" };

async function media(path: string, kind = "image", duration?: number): Promise<string> {
  const [m] = await db.su<{ id: string }>(
    `insert into public.contest_media (kind, storage, path, mime, bytes, duration_ms, source, status)
     values ($1, 'r2', $2, $3, 100, $4, 'engine', 'approved') returning id`,
    [kind, path, kind === "video" ? "video/mp4" : "image/webp", duration ?? (kind === "video" ? 7000 : null)],
  );
  return m.id;
}

async function question(q: Record<string, unknown>): Promise<string> {
  const r = await db.as<{ id: string }>(sa, "select * from public.admin_contest_save_question($1::jsonb)", [JSON.stringify(q)]);
  if (r.error) throw new Error(r.error);
  return r.rows![0].id;
}

/** Đưa câu vào phòng như khi tạo trận: chép nội dung xem trước vào contest_room_items. */
async function toRoom(qid: string, part: number, position: number): Promise<string> {
  const r = await db.as<{ p: ItemPayload }>(sa, "select public.admin_contest_preview($1) as p", [qid]);
  if (r.error) throw new Error(r.error);
  const p = r.rows![0].p;
  const [row] = await db.su<{ id: string }>(
    `insert into public.contest_room_items (room_id, part, position, question_id, question_version, kind, scoring, content, answer,
                                            explanation, basis, read_sec, answer_sec, max_points, min_points, piece_sec)
     values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11::jsonb, $12, $13, $14, $15, $16) returning id`,
    [room, part, position, p.question_id, p.question_version, p.kind, p.scoring, JSON.stringify(p.content), JSON.stringify(p.answer),
     p.explanation, JSON.stringify(p.basis), p.read_sec, p.answer_sec, p.max_points, p.min_points, p.piece_sec],
  );
  return row.id;
}

beforeAll(async () => {
  db = await TestDb.create();
  const id = await db.user("sa@x.vn", "super_admin", "Siêu quản trị");
  sa = { id, aal: "aal2" };
  const [r] = await db.su<{ id: string }>("insert into public.contest_rooms (owner_id, title, mode, status) values ($1, 'Phòng xem trước', 'per_student', 'running') returning id", [id]);
  room = r.id;
  const [t] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 1, 'Đội Một', 'red') returning id", [room]);
  const [s] = await db.su<{ id: string }>("insert into public.contest_seats (room_id, team_id, slot, part, status) values ($1, $2, 1, 1, 'approved') returning id", [room, t.id]);
  seat = s.id;

  const abcd = ["a", "b", "c", "d"].map((x) => ({ id: x, text: `Lựa chọn ${x}` }));
  const img = await media("media/p/bien.webp");
  const tiles = [await media("media/p/m1.webp"), await media("media/p/m2.webp"), await media("media/p/m3.webp"), await media("media/p/m4.webp")];
  const [sign] = await db.su<{ id: string }>(
    `insert into public.contest_signs (code, group_name, name, meaning, image_media_id, tiles_media_ids, key_tile, basis, status)
     values ('P.501', 'Nhóm thử', 'Biển thử', 'Nghĩa thử', $1, $2::uuid[], 3, $3::jsonb, 'approved') returning id`,
    [img, tiles, JSON.stringify({ ...BASIS, document: "QCVN 41:2024/BGTVT", article: null, sign_code: "P.501" })],
  );
  items.full = await toRoom(await question({ part: 1, kind: "sign_full", prompt: "Biển gì?", sign_id: sign.id, options: abcd, answer: { choice: "a" }, explanation: "Vì thử" }), 1, 1);
  items.puzzle = await toRoom(await question({ part: 1, kind: "sign_puzzle", prompt: "Đoán biển", sign_id: sign.id, piece_sec: 10, options: abcd, answer: { choice: "b" }, explanation: "Vì thử" }), 1, 2);
  items.video = await toRoom(await question({ part: 2, kind: "situation", prompt: "Xem clip", media_id: await media("media/p/clip.mp4", "video", 6500), options: abcd, answer: { choice: "c" }, explanation: "Vì thử", basis: BASIS }), 2, 1);
  items.order = await toRoom(
    await question({ part: 3, kind: "priority_order", prompt: "Xếp", options: ["x", "y", "z"].map((x) => ({ id: x, text: `Xe ${x}` })), answer: { levels: { x: 1, y: 2, z: 2 } }, explanation: "Vì thử", basis: BASIS }),
    3, 1,
  );
  items.match = await toRoom(
    await question({
      part: 3, kind: "priority_match", prompt: "Ghép",
      options: [{ id: "v1", text: "Xe 1", side: "left" }, { id: "v2", text: "Xe 2", side: "left" }, { id: "d1", text: "Đèn 1", side: "right" }, { id: "d2", text: "Đèn 2", side: "right" }],
      answer: { pairs: { v1: "d2", v2: "d1" } }, explanation: "Vì thử", basis: BASIS,
    }),
    3, 2,
  );
  items.safety = await toRoom(
    await question({ part: 4, kind: "safety_image", prompt: "Bạn nào đúng?", media_id: await media("media/p/an-toan.webp"), options: abcd.slice(0, 2), answer: { choice: "b" }, explanation: "Vì thử", basis: { type: "safety_skill", checked_date: "2026-10-12", reviewer: "Cô thử" } }),
    4, 1,
  );
}, 120_000);

interface Scenario {
  read: number;
  reveal: number;
  deadline: number;
  answered?: { correct: boolean; points: number | null; rank?: number | null };
  voided?: boolean;
  closed?: boolean;
  pieces?: number[];
}

/** Tạo lượt theo kịch bản (giây so với lúc này), lấy màn hình từ SQL và từ bản TypeScript rồi so. */
async function compare(itemKey: string, sc: Scenario): Promise<{ sql: Json; ts: Json }> {
  const item = items[itemKey];
  await db.su("delete from public.contest_answers where item_id = $1", [item]);
  await db.su("update public.contest_rounds set voided_at = now() where item_id = $1 and voided_at is null", [item]);
  const [r] = await db.su<{ round: Json }>(
    `insert into public.contest_rounds (room_id, item_id, seat_id, read_at, revealed_at, deadline_at, closed_at, voided_at, piece_order)
     values ($1, $2, $3, now() + make_interval(secs => $4), now() + make_interval(secs => $5), now() + make_interval(secs => $6),
             case when $7 then now() end, case when $8 then now() end, $9::smallint[])
     returning to_jsonb(contest_rounds.*) as round`,
    [room, item, seat, sc.read, sc.reveal, sc.deadline, !!sc.closed, !!sc.voided, sc.pieces ?? null],
  );
  let mine: ViewAnswer | null = null;
  if (sc.answered) {
    const [a] = await db.su<{ a: Json }>(
      `insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms, is_correct, points, rank)
       values ($1, $2, $3, $4, gen_random_uuid(), '{"choice":"a"}', now(), 3210, $5, $6, $7) returning to_jsonb(contest_answers.*) as a`,
      [room, r.round.id, item, seat, sc.answered.correct, sc.answered.points, sc.answered.rank ?? null],
    );
    mine = { response: a.a.response, received_at: a.a.received_at, elapsed_ms: a.a.elapsed_ms, is_correct: a.a.is_correct, points: a.a.points, rank: a.a.rank };
  }
  const [it] = await db.su<{ i: Json }>("select to_jsonb(i.*) as i from public.contest_room_items i where i.id = $1", [item]);
  const viewItem: ViewItem = it.i;
  const viewRound: ViewRound = { ...r.round, per_seat: true };
  const now = Date.now();
  const [{ v }] = await db.su<{ v: Json }>("select public.contest_round_view($1, $2) as v", [r.round.id, seat]);
  return { sql: v, ts: JSON.parse(JSON.stringify(buildRoundView(viewItem, viewRound, now, mine))) };
}

describe("bản xem trước khớp từng trường với màn hình học sinh (contest_round_view)", () => {
  const cases: [string, string, Scenario][] = [
    ["biển đầy đủ – đọc đề", "full", { read: -1, reveal: 20, deadline: 80 }],
    ["biển đầy đủ – đang trả lời", "full", { read: -10, reveal: -5, deadline: 55 }],
    ["biển đầy đủ – đã trả lời đúng", "full", { read: -10, reveal: -5, deadline: 55, answered: { correct: true, points: 93 } }],
    ["biển đầy đủ – hết giờ, không trả lời", "full", { read: -80, reveal: -75, deadline: -15 }],
    ["biển đầy đủ – còn trong ân hạn", "full", { read: -70, reveal: -65, deadline: -1 }],
    ["biển đầy đủ – bị huỷ (cho làm lại)", "full", { read: -10, reveal: -5, deadline: 55, voided: true }],
    ["biển 4 mảnh – đọc đề (1 mảnh)", "puzzle", { read: -1, reveal: 20, deadline: 80, pieces: [3, 1, 4, 2] }],
    ["biển 4 mảnh – 15 giây (2 mảnh)", "puzzle", { read: -20, reveal: -15, deadline: 45, pieces: [3, 1, 4, 2] }],
    ["biển 4 mảnh – 25 giây, thứ tự mặc định (3 mảnh)", "puzzle", { read: -30, reveal: -25, deadline: 35 }],
    ["biển 4 mảnh – 45 giây (đủ 4 mảnh, chưa lộ hình nguyên)", "puzzle", { read: -50, reveal: -45, deadline: 15 }],
    ["biển 4 mảnh – đã trả lời sai (lộ hình nguyên, đáp án)", "puzzle", { read: -20, reveal: -15, deadline: 45, answered: { correct: false, points: 0 } }],
    ["video – đọc đề", "video", { read: -2, reveal: 5, deadline: 65 }],
    ["video – server đóng sớm", "video", { read: -20, reveal: -15, deadline: 45, closed: true }],
    ["xếp thứ tự – đang trả lời", "order", { read: -10, reveal: -5, deadline: 55 }],
    ["xếp thứ tự – đã trả lời, chờ chốt 40–30–20–10", "order", { read: -10, reveal: -5, deadline: 55, answered: { correct: true, points: null } }],
    ["ghép – đã chốt hạng 2", "match", { read: -10, reveal: -5, deadline: 55, answered: { correct: true, points: 75, rank: 2 } }],
    ["hình quy tắc an toàn – hết giờ", "safety", { read: -80, reveal: -75, deadline: -10 }],
  ];
  for (const [name, key, sc] of cases) {
    it(name, async () => {
      const { sql, ts } = await compare(key, sc);
      expect(ts).toEqual(sql);
    });
  }

  it("các kịch bản thật sự đi qua đủ pha và giấu / hiện đúng phần", async () => {
    const reading = (await compare("puzzle", { read: -1, reveal: 20, deadline: 80, pieces: [3, 1, 4, 2] })).sql;
    expect(reading).toMatchObject({ phase: "reading", pieces_open: 1, tiles: [{ pos: 3 }] });
    expect(reading.options).toBeUndefined();
    expect(reading.full_image).toBeUndefined();
    const mid = (await compare("puzzle", { read: -20, reveal: -15, deadline: 45, pieces: [3, 1, 4, 2] })).sql;
    expect(mid).toMatchObject({ phase: "answering", pieces_open: 2 });
    expect(mid.answer).toBeUndefined();
    const done = (await compare("puzzle", { read: -20, reveal: -15, deadline: 45, answered: { correct: false, points: 0 } })).sql;
    expect(done).toMatchObject({ phase: "closed", pieces_open: 4, answer: { choice: "b" }, full_image: { path: "media/p/bien.webp" } });
    expect(done.basis).toMatchObject({ document: "QCVN 41:2024/BGTVT", sign_code: "P.501" });
    expect(done.basis.reviewer).toBeUndefined(); // người đối chiếu là thông tin nội bộ
    const grace = (await compare("full", { read: -70, reveal: -65, deadline: -1 })).sql;
    expect(grace.phase).toBe("answering");
    const video = (await compare("video", { read: -2, reveal: 5, deadline: 65 })).sql;
    expect(video.media).toMatchObject({ kind: "video", duration_ms: 6500 });
  });
});
