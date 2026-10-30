// Tình huống biến đổi – tiện ích phía trình duyệt:
//  - bản ghi duyệt của mẫu (gửi lên máy chủ khi đăng ký): mã băm nội dung, mã căn cứ, chữ học sinh thấy, mã hiểu sai;
//  - LUYỆN TẬP (trình duyệt tự sinh, tự chấm): lịch sử M mã băm gần nhất (A5), θ (A6), thẻ Leitner (A7) lưu trên máy
//    này (localStorage – chỉ tiện cho người học, mất cũng không sao; xếp hạng lưu ở máy chủ);
//  - đổi kết quả kiểm chứng của một biến thể thành kết quả hiển thị.
import { ENGINE_VERSION, templateHash, type ScenTemplate, type ScenVariant } from "../../supabase/functions/_shared/algo/scenario.ts";
import { eloUpdate, leitnerReview, type LeitnerCard } from "../../supabase/functions/_shared/algo/learning.ts";
import type { PublicProvision } from "../lib/legalApi";
import type { QuestionResult } from "./QuestionView";
import type { Verification } from "./sim";

export function templateMeta(t: ScenTemplate) {
  return {
    id: t.id,
    version: t.version,
    content_hash: templateHash(t),
    engine: ENGINE_VERSION,
    title: t.title,
    basis_type: t.basisType,
    provisions: t.provisions,
    texts: [t.question, t.lesson, ...t.options.flatMap((o) => [o.text, o.explain])],
    misconceptions: t.options.flatMap((o) => (o.misconception ? [o.misconception] : [])),
  };
}

export interface PracticeState {
  hashes: string[];
  templates: string[];
  theta: number;
  n: number;
  cards: LeitnerCard[];
}

const KEY = "tinh-huong-bien-doi:v1";
const M = 50;

export function loadPractice(): PracticeState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as PracticeState | null;
    if (s && Array.isArray(s.hashes)) return s;
  } catch {
    /* trình duyệt chặn lưu trữ – dùng trạng thái mới */
  }
  return { hashes: [], templates: [], theta: 0, n: 0, cards: [] };
}

export function savePractice(s: PracticeState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* bỏ qua */
  }
}

/** Ghi một câu luyện tập: lịch sử, θ (Elo), thẻ Leitner theo mã hiểu sai. */
export function recordPractice(s: PracticeState, t: ScenTemplate, v: ScenVariant, choice: number, today: string): PracticeState {
  const ok = choice === v.answer;
  const elo = eloUpdate(s.theta, v.difficulty, ok ? 1 : 0, s.n, 0);
  let cards = [...s.cards];
  const codes = t.options.flatMap((o) => (o.misconception ? [o.misconception] : []));
  const picked = t.options.find((o) => o.id === v.options[choice].id)?.misconception;
  for (const code of codes) {
    if (!ok && code !== picked) continue;
    const next = leitnerReview(cards.find((c) => c.code === code) ?? null, code, ok, today);
    cards = cards.filter((c) => c.code !== code);
    if (next) cards.push(next);
  }
  return {
    hashes: [...s.hashes, v.hash].slice(-M),
    templates: [...s.templates, t.id].slice(-20),
    theta: elo.theta,
    n: s.n + 1,
    cards,
  };
}

/** Kết quả hiển thị từ biến thể + kiểm chứng chạy trên máy (luyện tập, hoặc phát lại sau khi máy chủ chấm). */
export function localResult(t: ScenTemplate, v: ScenVariant, ver: Verification | null, choice: number, provisions: PublicProvision[]): QuestionResult {
  return {
    choice,
    isCorrect: choice === v.answer,
    lesson: t.lesson,
    provisions,
    provisionCodes: t.provisions,
    options: v.options.map((o, k) => {
      const run = ver?.runs.find((r) => r.option === o.id);
      return {
        text: o.text,
        explain: t.options.find((x) => x.id === o.id)?.explain ?? "",
        correct: k === v.answer,
        sim: run
          ? { outcome: run.outcome, minGap: run.metrics.minGap, collisionAt: run.metrics.collision?.t ?? null, hiddenTime: run.metrics.hiddenTime }
          : null,
        clip: run?.clip ?? null,
      };
    }),
  };
}

/** Hạt giống ngẫu nhiên cho luyện tập (trên máy học sinh – chấp nhận đáp án nằm phía máy học sinh). */
export function practiceSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0];
}
