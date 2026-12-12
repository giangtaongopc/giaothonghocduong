import { describe, expect, it } from "vitest";
import { CHUONG6 } from "../../supabase/functions/_shared/algo/yield/chuong6.ts";
import { evaluateCase } from "../../supabase/functions/_shared/algo/yield/evaluate.ts";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { LAW36 } from "@/content/law36";
import { buildScene } from "./builderModel";
import { examQuestionsFor, rulesOf } from "./lawExampleRules";
import { LAW_EXAMPLES } from "./lawExamples";
import { simulate } from "./sim/simulate";

describe("Thư viện ví dụ của luật", () => {
  it("mã ví dụ không trùng, khoản luật có trong kho trích nguyên văn", () => {
    expect(new Set(LAW_EXAMPLES.map((e) => e.id)).size).toBe(LAW_EXAMPLES.length);
    for (const e of LAW_EXAMPLES) for (const k of e.law) expect(LAW36[k], `${e.id}: ${k}`).toBeTruthy();
  });

  for (const e of LAW_EXAMPLES)
    it(`${e.id}: Thuật toán E dùng đúng quy tắc + căn cứ, xe chạy được`, () => {
      const scene = buildScene(e.cfg, e.lightKey ?? "", "");
      expect(scene.vehicles.length).toBe(e.cfg.veh.length);
      const sol = solve(scene);
      expect(sol.status).toBe("ok");
      expect(rulesOf(sol)).toContain(e.rule);
      const refs = [...sol.edges, ...sol.waiting].filter((x) => ("rule" in x ? x.rule : x.code) === e.rule).flatMap((x) => x.basis.map((b) => b.ref));
      for (const k of e.law) expect(refs, `${e.id}: căn cứ ${k}`).toContain(k);
      const run = simulate(scene, { solution: sol });
      expect(run.status).toBe("ok");
      if (e.contrast) {
        const c = buildScene(e.contrast.cfg, e.contrast.lightKey ?? "", "");
        const cs = solve(c);
        expect(cs.status).toBe("ok");
        // đổi một điều → thứ tự đi (hoặc xe phải chờ) đổi theo
        const order = (x: typeof sol) => JSON.stringify([x.layers, x.waiting.map((w) => w.id)]);
        expect(order(cs), `${e.id}: cảnh đổi`).not.toBe(order(sol));
        expect(simulate(c, { solution: cs }).status).toBe("ok");
      }
    });

  it("câu trong đề thi cùng quy tắc: chỉ câu máy giải khớp đáp án, có dùng quy tắc", () => {
    const ok = new Set(CHUONG6.filter((c) => evaluateCase(c).match).map((c) => c.so));
    for (const e of LAW_EXAMPLES) for (const so of examQuestionsFor(e.rule)) expect(ok.has(so)).toBe(true);
    expect(LAW_EXAMPLES.some((e) => examQuestionsFor(e.rule).length > 0)).toBe(true);
  });
});

describe("Mở ví dụ trong Tự dựng ngã tư (?dung=)", () => {
  it("đèn đúng màu và đọc lại đúng cảnh", async () => {
    const { cycleAt } = await import("./lightCycle");
    const { dungParam, parseDung } = await import("./lawExamples");
    for (const e of LAW_EXAMPLES) {
      for (const c of [e, ...(e.contrast ? [e.contrast] : [])]) {
        const d = parseDung(dungParam(c.cfg, c.lightKey));
        expect(d?.cfg).toEqual(c.cfg);
        if (c.lightKey) {
          const l = cycleAt(d!.t, "bn").light;
          expect(`${l.bn}|${l.dt}`).toBe(c.lightKey);
        }
      }
    }
  });
  it("từ chối đường dẫn sai", async () => {
    const { parseDung } = await import("./lawExamples");
    for (const bad of [null, "", "x", "{}", '{"cfg":{"kind":"nga-tu","control":"bay"}}', JSON.stringify({ cfg: { ...LAW_EXAMPLES[0].cfg, veh: [] } })])
      expect(parseDung(bad)).toBeNull();
  });
});
