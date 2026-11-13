// Gom nội dung học tập đang nằm trong code thành các mục chung (LearnItem) – dùng cho:
//  1) dữ liệu gốc (seed) của migration 042 (sinh bằng scripts/gen_learn_seed.ts – không sửa tay phần seed);
//  2) bản dự phòng của web khi chưa tải được database;
//  3) danh mục mã được phép (learn_refs): mã biển QCVN 41, mã đoạn trích luật, kiểu cảnh vẽ, mẫu hình xe…
// Chữ luật / ý nghĩa biển KHÔNG đưa vào database – vẫn nằm trong code (đã đối chiếu nguyên văn, có test); database chỉ
// lưu MÃ tham chiếu.
import { LAW36, type LawKey } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { LABEL_ITEMS, LABEL_ROUNDS } from "@/content/helmetLabels";
import { BLIND_SPOT_PAGES, GROUPS, ROAD_VEHICLES, SIGN_RULES } from "@/content/roadVehicles";
import { BICYCLE_PARTS_FOR_SEED } from "@/explode/seedParts";
import { ROUTES, STATIONS } from "@/route/stations";
import { BACKDROPS, PROPS, ROADS } from "@/route/scene";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { QCVN39, type WaterSignCode } from "@/signs/qcvn39";
import type { LearnItem, LearnRef } from "./types";

export function codeItems(): LearnItem[] {
  const out: LearnItem[] = [];
  STATIONS.forEach((s) => {
    out.push({
      kind: "route-station",
      id: s.id,
      parent: null,
      ord: s.no,
      data: { no: s.no, name: s.name, emoji: s.emoji, short: s.short, recognize: s.recognize, safe: s.safe, ...(s.pending ? { pending: s.pending } : {}) },
    });
    s.questions.forEach((q, i) =>
      out.push({
        kind: "route-question",
        id: `${s.id}.${q.id}`,
        parent: s.id,
        ord: i + 1,
        data: { art: q.art, prompt: q.prompt, answer: q.answer, easy: q.easy, hard: q.hard, why: q.why },
      }),
    );
  });
  ROUTES.forEach((r, i) => out.push({ kind: "route-line", id: r.id, parent: null, ord: i + 1, data: { name: r.name, emoji: r.emoji, stations: r.stations } }));
  ROAD_VEHICLES.forEach((v, i) => {
    const { id, ...data } = v;
    out.push({ kind: "vehicle", id, parent: null, ord: i + 1, data });
  });
  SIGN_RULES.forEach((r, i) => out.push({ kind: "sign-rule", id: r.sign, parent: null, ord: i + 1, data: { ban: r.ban, yes: r.yes, no: r.no } }));
  LABEL_ROUNDS.forEach((r, i) => {
    const { id, ...data } = r;
    out.push({ kind: "helmet-label", id, parent: null, ord: i + 1, data });
  });
  BICYCLE_PARTS_FOR_SEED().forEach((p, i) => out.push({ kind: "explode-part", id: p.id, parent: p.vehicle, ord: i + 1, data: { name: p.name, note: p.note } }));
  // bỏ khoá có giá trị undefined (JSON chuẩn)
  return JSON.parse(JSON.stringify(out)) as LearnItem[];
}

export function codeRefs(): LearnRef[] {
  const refs: LearnRef[] = [];
  const add = (kind: LearnRef["kind"], entries: [string, string][]) => entries.forEach(([key, label]) => refs.push({ kind, key, label }));
  add(
    "sign",
    (Object.keys(QCVN41) as SignCode[]).map((c) => [c, QCVN41[c].name]),
  );
  // báo hiệu đường thủy (QCVN 39:2020) – cùng loại mã "sign", mã không trùng biển đường bộ
  add(
    "sign",
    (Object.keys(QCVN39) as WaterSignCode[]).map((c) => [c, `Đường thủy – ${QCVN39[c].name}`]),
  );
  add(
    "law36",
    (Object.keys(LAW36) as LawKey[]).map((k) => [k, `Luật 36 – ${LAW36[k].article}, ${LAW36[k].clause}`]),
  );
  add(
    "other",
    Object.entries(OTHER_LAWS).map(([k, l]) => [k, `${l.law} – ${l.article}, ${l.clause}`]),
  );
  add("backdrop", Object.entries(BACKDROPS));
  add("road", Object.entries(ROADS));
  add("prop", Object.entries(PROPS));
  add(
    "vehicle-group",
    GROUPS.map((g) => [g.id, g.name]),
  );
  add(
    "model",
    ROAD_VEHICLES.map((v) => [v.model, v.name]),
  );
  add(
    "blind-spot",
    BLIND_SPOT_PAGES.map((b) => [b, b ? `Điểm mù – ${b}` : "Điểm mù – trang chung (xe container)"]),
  );
  add(
    "label-item",
    LABEL_ITEMS.map((i) => [i, `Mục ${i}) QCVN 2:2021 mục 2.3.1`]),
  );
  add(
    "explode-part",
    BICYCLE_PARTS_FOR_SEED().map((p) => [p.id, p.name]),
  );
  return refs;
}
