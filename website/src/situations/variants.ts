// THUẬT TOÁN A trên tình huống trên đường: dựng biến thể từ hạt giống (supabase/functions/_shared/algo/situationVariant.ts)
// rồi KIỂM CHỨNG bằng chính phép phát lại của tình huống (sim.ts – khoảng cách thân xe) với cùng điều kiện như test của
// tình huống gốc (situations.test.ts):
//  - đúng một cách an toàn, thân xe luôn hở ít nhất SAFE_GAP với xe gây nguy hiểm, không chạm bất kỳ ai trong cảnh;
//  - các cách khác va chạm / suýt va chạm, và lúc nguy hiểm đến SAU lúc chọn ít nhất 0,5 s (kịp thấy);
//  - trước lúc chọn không ai chồng lên ai.
// Không đạt → thử hạt giống kế tiếp (biến thể không minh hoạ được bài học thì loại, không đoán).
import { sampleSituationVariant, type SitAmp, type SitSpec, type SitVariant } from "../../supabase/functions/_shared/algo/situationVariant.ts";
import { actorsFor, gapBetween, movingPose, replay, SAFE_GAP } from "./sim";
import { distanceAt, type Speed } from "./timeline";
import type { Actor, Choice, Situation } from "./types";

const isMoving = (a: Actor) => a.speed.some(([, v]) => v > 0);

export function specOf(s: Situation): SitSpec {
  return {
    id: s.id,
    actors: s.actors.map((a) => ({ id: a.id, kind: a.kind, me: a.kind === "me", moving: isMoving(a), ...(a.fixed ? { fixed: true } : {}) })),
    hazard: s.hazard,
    choices: s.choices.map((c) => c.id),
    safe: s.choices.findIndex((c) => c.outcome === "safe"),
    ...(s.extras?.length ? { extras: s.extras.map((a) => ({ id: a.id, kind: a.kind, moving: isMoving(a) })) } : {}),
    ...(s.signAlts && s.signAlts.length > 1 ? { signAlts: s.signAlts.length } : {}),
  };
}

/** Tình huống với mọi xe phụ có mặt (để test: xe phụ không được làm đổi đáp án). */
export function withAllExtras(s: Situation): Situation {
  return { ...s, actors: [...s.actors, ...(s.extras ?? [])] };
}

/** Biển trong cảnh: biển chung + cách bố trí đầu tiên (tình huống gốc) – biến thể đã gộp sẵn vào `signs`. */
export function signsOf(s: Situation) {
  return [...(s.signs ?? []), ...(s.signAlts?.[0] ?? [])];
}

const scale = (sp: Speed, k: number): Speed => sp.map(([t, v]) => [t, v * k] as const) as unknown as Speed;

const anchors = new WeakMap<Situation, Map<string, number>>();
/**
 * Lúc neo của từng xe gây nguy hiểm: lúc nguy hiểm nhất của lựa chọn sai nguy hiểm nhất VỚI XE ĐÓ (tình huống nhiều xe:
 * mỗi lựa chọn sai có thể nguy hiểm với một xe khác – Choice.hazard).
 */
function meetTimes(s: Situation): Map<string, number> {
  let m = anchors.get(s);
  if (!m) {
    const best = new Map<string, number>();
    m = new Map();
    for (const c of s.choices) {
      if (c.outcome === "safe") continue;
      const id = c.hazard ?? s.hazard;
      const r = replay(s, c);
      if (r.minGap < (best.get(id) ?? Infinity)) {
        best.set(id, r.minGap);
        m.set(id, r.minAt);
      }
    }
    anchors.set(s, m);
  }
  return m;
}

/**
 * Tình huống của biến thể: cùng câu hỏi, lựa chọn, đáp án, căn cứ – khác tốc độ, vị trí xuất phát, màu xe.
 * NEO THỜI GIAN: xe nhanh hơn k lần thì xuất phát lùi lại sao cho vẫn ở đúng chỗ cũ vào lúc neo (xe gây nguy hiểm: lúc
 * hai xe gặp nhau; xe khác: lúc dừng hình để chọn) – cảnh khác hẳn (lao tới nhanh / chậm, hiện ra ở chỗ khác) mà vẫn
 * đúng tình huống của bài học; mô phỏng kiểm chứng lại từng biến thể.
 */
export function applyVariant(s: Situation, v: SitVariant): Situation {
  const ch = new Map(v.changes.map((c) => [c.id, c]));
  const meK = s.actors.filter((a) => a.kind === "me").map((a) => ch.get(a.id)?.speed ?? 1)[0] ?? 1;
  const meet = meetTimes(s);
  const extras = (s.extras ?? []).filter((a) => v.extras.includes(a.id));
  return {
    ...s,
    // biến thể: biển đã chọn gộp vào `signs`; xe phụ có mặt nằm trong `actors` (và ghi lại ở `extras` để kiểm)
    signs: [...(s.signs ?? []), ...(s.signAlts?.[v.signAlt ?? 0] ?? [])],
    signAlts: undefined,
    extras,
    actors: [...s.actors, ...extras].map((a) => {
      const c = ch.get(a.id);
      if (!c) return a;
      const tA = meet.get(a.id) ?? (extras.includes(a) ? 0 : s.decisionAt);
      const d = distanceAt(a.speed, tA) - distanceAt(a.speed, a.from ?? 0);
      return {
        ...a,
        speed: scale(a.speed, c.speed),
        s0: (a.s0 ?? 0) + (1 - c.speed) * d + c.shift,
        ...(c.color ? { color: c.color } : {}),
        ...(c.helmet ? { helmet: c.helmet } : {}),
      };
    }),
    choices: s.choices.map((c): Choice => ({
      ...c,
      me: scale(c.me, meK),
      others: c.others ? Object.fromEntries(Object.entries(c.others).map(([id, sp]) => [id, scale(sp, ch.get(id)?.speed ?? 1)])) : undefined,
    })) as unknown as Situation["choices"],
  };
}

export type SitCheck = { ok: true } | { ok: false; why: string };

/** Biến thể còn chứng minh được bài học không (cùng điều kiện với test của tình huống gốc). */
export function verifySituation(s: Situation): SitCheck {
  // trước lúc chọn: không ai chồng lên ai
  const base = actorsFor(s, null);
  const me0 = base.find((x) => x.a.kind === "me")!;
  for (const o of base) {
    if (o === me0) continue;
    for (let t = o.a.from ?? 0; t <= s.decisionAt; t += 0.05)
      if (gapBetween("me", movingPose(me0, t), o.a.kind, movingPose(o, t)) <= 0) return { ok: false, why: `chạm ${o.a.id} trước lúc chọn` };
  }
  // xe phụ: không lựa chọn nào được chạm / sát xe phụ (hậu quả chỉ do xe gây nguy hiểm đã nêu)
  const extraIds = new Set((s.extras ?? []).map((a) => a.id));
  if (extraIds.size)
    for (const c of s.choices) {
      const list = actorsFor(s, c);
      const me = list.find((x) => x.a.kind === "me")!;
      for (const o of list) {
        if (!extraIds.has(o.a.id)) continue;
        for (let t = o.a.from ?? 0; t <= s.duration; t += 0.05)
          if (gapBetween("me", movingPose(me, t), o.a.kind, movingPose(o, t)) <= 0.3) return { ok: false, why: `${c.id}: sát xe phụ ${o.a.id}` };
      }
    }
  for (const c of s.choices) {
    const r = replay(s, c);
    if (c.outcome === "safe") {
      if (r.outcome !== "safe" || r.minGap < SAFE_GAP) return { ok: false, why: `${c.id}: không còn an toàn (hở ${r.minGap.toFixed(2)} m)` };
      const list = actorsFor(s, c);
      const me = list.find((x) => x.a.kind === "me")!;
      for (const o of list) {
        if (o === me) continue;
        for (let t = o.a.from ?? 0; t <= s.duration; t += 0.05)
          if (gapBetween("me", movingPose(me, t), o.a.kind, movingPose(o, t)) <= 0.3) return { ok: false, why: `${c.id}: sát ${o.a.id}` };
      }
    } else {
      if (r.outcome === "safe") return { ok: false, why: `${c.id}: lựa chọn sai lại an toàn` };
      if (r.minAt - s.decisionAt <= 0.5) return { ok: false, why: `${c.id}: nguy hiểm quá sớm` };
      if (r.crashAt !== null && r.crashAt - s.decisionAt <= 0.5) return { ok: false, why: `${c.id}: va chạm quá sớm` };
    }
  }
  return { ok: true };
}

/**
 * Biên độ biến đổi riêng của từng tình huống – hiệu chỉnh bằng kiểm định (biên độ lớn nhất đạt ≥ 99,5% trên 200 hạt
 * giống, 30/10/2026). 0 = mốc thời gian quá chặt: chỉ đổi màu xe + thứ tự lựa chọn. Không có trong bảng = mặc định (1).
 */
export const SIT_AMP: Readonly<Record<string, SitAmp>> = {
  "kd-bong-lan": { speed: 0.32, shift: 0.32 },
  "kd-xe-do-chiem": { speed: 0.1, shift: 0.1 },
  "kd-cho-hang": { speed: 0, shift: 0 },
  "kd-xe-rac": { speed: 0.6, shift: 0.6 },
  "th-quay-dau": { speed: 0.8, shift: 0.8 },
  "th-mo-cua": { speed: 0, shift: 0 },
  "th-be-chay-qua": { speed: 0, shift: 0 },
  "th-xe-banh-mi": { speed: 0.45, shift: 0.45 },
  "th-roi-mu": { speed: 0.32, shift: 0.32 },
  "th-bao-ve": { speed: 0.45, shift: 0.45 },
  "vx-xe-truoc-phanh-gap": { speed: 0.8, shift: 0.8 },
  "nt-den-vang": { speed: 0.45, shift: 0.45 },
  "nt-re-phai-do": { speed: 0.32, shift: 0.32 },
  "nt-ho-ga": { speed: 0.6, shift: 0.6 },
  "nt-dan-hang-ngang": { speed: 0.32, shift: 0.32 },
  "nt-container": { speed: 0.6, shift: 0.6 },
  "nt-nguoc-nang": { speed: 0.6, shift: 0.6 },
  "ct-lang-lach": { speed: 0.22, shift: 0.22 },
  "ct-re-trai": { speed: 0.22, shift: 0.22 },
  "ct-via-he": { speed: 0.22, shift: 0.22 },
  "nb-xe-tai-om-cua": { speed: 0.45, shift: 0.45 },
};

export type SitGenerated = { ok: true; situation: Situation; variant: SitVariant; tries: number } | { ok: false; tries: number; last: string };

export function generateSituation(s: Situation, seed: number, opt: { maxTries?: number; recent?: ReadonlySet<string> } = {}): SitGenerated {
  const spec = specOf(s);
  const n = opt.maxTries ?? 30;
  let last = "";
  for (let k = 0; k < n; k++) {
    const v = sampleSituationVariant(spec, (seed + k) >>> 0, SIT_AMP[s.id]);
    if (opt.recent?.has(v.hash)) {
      last = "trùng biến thể gần đây";
      continue;
    }
    const sv = applyVariant(s, v);
    const chk = verifySituation(sv);
    if (chk.ok) return { ok: true, situation: sv, variant: v, tries: k + 1 };
    last = chk.why;
  }
  return { ok: false, tries: n, last };
}

/** Hạt giống ngẫu nhiên cho một biến thể (học sinh bấm "Cảnh khác" / "Tình huống ngẫu nhiên"). */
export function randomVariantSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0];
}
