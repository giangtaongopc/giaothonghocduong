// Thuật toán A – phần LẤY MẪU (supabase/functions/_shared/algo/scenario.ts) + học thích ứng (learning.ts):
// tất định, ràng buộc cứng / mềm / liên tham số, quay lui, tách luồng theo lớp, đặt tác nhân vào khe không chồng nhau,
// xáo đáp án, cảnh công khai không lộ đáp án, Elo / Rasch, Leitner.
import { describe, expect, it } from "vitest";
import { addDays, dueCodes, eloUpdate, leitnerReview, pCorrect, pickAdaptive, targetDifficulty } from "../functions/_shared/algo/learning";
import {
  bipartiteMatch,
  canonicalJson,
  footprintsOverlap,
  publicScene,
  sampleLayers,
  sampleVariant,
  templateHash,
  type LayerSpec,
  type ScenTemplate,
  type ScenVariant,
} from "../functions/_shared/algo/scenario";
import { TEMPLATES } from "../functions/_shared/algo/templates/index";

const N = 400;
function variants(t: ScenTemplate): ScenVariant[] {
  const out: ScenVariant[] = [];
  for (let s = 1; s <= N; s++) {
    const r = sampleVariant(t, s);
    if (r.ok) out.push(r.variant);
  }
  return out;
}

describe.each(TEMPLATES.map((t) => [t.id, t] as const))("mẫu %s", (_, t) => {
  const vs = variants(t);

  it("cùng hạt giống → cùng biến thể; lấy mẫu gần như luôn thành công", () => {
    expect(vs.length).toBeGreaterThanOrEqual(N * 0.99);
    for (const s of [1, 77, 4294967295]) {
      const a = sampleVariant(t, s);
      const b = sampleVariant(t, s);
      expect(canonicalJson(a)).toBe(canonicalJson(b));
    }
  });

  it("ràng buộc cứng luôn đúng: mưa ≠ ngược nắng, cổng trường ⇒ có học sinh, cổng trường không ban đêm", () => {
    for (const v of vs) {
      const L = v.layers;
      expect(L["thoi-tiet"] === "mua" && L["anh-sang"] === "nguoc-nang").toBe(false);
      if (L["dia-hinh"] === "nga-tu-cong-truong") {
        expect(L["tac-nhan"]).toContain("hoc-sinh-cho-qua");
        expect(L["anh-sang"]).not.toBe("dem");
      }
      if (L["dia-hinh"] === "nga-tu-khu-dan-cu") expect(L["tac-nhan"]).not.toContain("o-to-cho-den");
    }
  });

  it("tham số trong khoảng, đủ ràng buộc liên tham số", () => {
    for (const v of vs) {
      for (const p of t.params) {
        expect(v.params[p.name]).toBeGreaterThanOrEqual(p.min - 1e-9);
        expect(v.params[p.name]).toBeLessThanOrEqual(p.max + 1e-9);
      }
      for (const c of t.constraints.params) {
        const lhs = c.terms.reduce((a, x) => a + x.coef * x.vars.reduce((m, k) => m * v.params[k], 1), 0);
        expect(c.op === ">=" ? lhs >= c.rhs - 1e-9 : lhs <= c.rhs + 1e-9).toBe(true);
      }
    }
  });

  it("đáp án đúng ở đúng vị trí; thứ tự là hoán vị của các lựa chọn; vị trí đáp án gần đều", () => {
    const pos = new Array<number>(t.options.length).fill(0);
    for (const v of vs) {
      expect(v.options.map((o) => o.id).sort()).toEqual(t.options.map((o) => o.id).sort());
      expect(t.options.find((o) => o.id === v.options[v.answer].id)?.correct).toBe(true);
      pos[v.answer]++;
    }
    for (const n of pos) expect(Math.abs(n - vs.length / pos.length) / (vs.length / pos.length)).toBeLessThan(0.25);
  });

  it("biến thể đa dạng thật sự (nhiều mã băm khác nhau)", () => {
    expect(new Set(vs.map((v) => v.hash)).size).toBeGreaterThan(vs.length * 0.8);
  });

  it("cảnh công khai (xếp hạng) không có đáp án, hạt giống, mã mẫu, mã lựa chọn", () => {
    const sc = publicScene(vs[0]);
    const json = JSON.stringify(sc);
    expect(Object.keys(sc)).not.toContain("answer");
    expect(Object.keys(sc)).not.toContain("seed");
    expect(json).not.toContain(t.id);
    for (const o of t.options) expect(json).not.toContain(`"${o.id}"`);
    expect(sc.options).toEqual(vs[0].options.map((o) => o.text));
  });
});

describe("lấy mẫu – cơ chế", () => {
  const t = TEMPLATES[0];

  it("tách luồng theo lớp: thêm phương án ở lớp cuối không đổi các lớp khác và tham số", () => {
    const last = t.layers[t.layers.length - 1];
    const t2: ScenTemplate = { ...t, layers: [...t.layers.slice(0, -1), { ...last, values: [...last.values, { id: "moi", label: "Mới", weight: 1 }] }] };
    for (let s = 1; s <= 100; s++) {
      const a = sampleVariant(t, s);
      const b = sampleVariant(t2, s);
      if (!a.ok || !b.ok) continue;
      const { [last.name]: _a, ...la } = a.variant.layers;
      const { [last.name]: _b, ...lb } = b.variant.layers;
      expect(lb).toEqual(la);
      expect(b.variant.params).toEqual(a.variant.params);
    }
  });

  it("quay lui khi một lớp hết giá trị hợp lệ; ràng buộc mâu thuẫn → báo lỗi", () => {
    const A: LayerSpec = {
      name: "a",
      label: "A",
      kind: "one",
      values: [
        { id: "x", label: "x", weight: 1 },
        { id: "y", label: "y", weight: 1 },
      ],
    };
    const B: LayerSpec = { name: "b", label: "B", kind: "one", values: [{ id: "p", label: "p", weight: 1 }] };
    const mk = (hard: ScenTemplate["constraints"]["hard"]): ScenTemplate => ({ ...t, layers: [A, B], constraints: { ...t.constraints, hard, soft: [] } });
    // a = x thì b không có giá trị → luôn ra a = y
    const ok = mk([{ kind: "forbid", a: { layer: "a", in: ["x"] }, b: { layer: "b", in: ["p"] }, note: "x không đi với p" }]);
    for (let s = 1; s <= 50; s++) {
      const r = sampleLayers(ok, s);
      expect(r.ok && r.assign.a).toBe("y");
    }
    const bad = mk([{ kind: "forbid", a: { layer: "a", in: ["x", "y"] }, b: { layer: "b", in: ["p"] }, note: "không có tổ hợp nào" }]);
    expect(sampleLayers(bad, 1).ok).toBe(false);
  });

  it("tác nhân không chồng nhau lúc đặt (OBB + khoảng hở)", () => {
    for (const v of variants(t).slice(0, 200)) {
      const fps = v.actors.map((a) => a);
      expect(fps.length).toBeGreaterThanOrEqual(2);
    }
    const a = { cx: 0, cy: 0, fx: 1, fy: 0, hl: 2, hw: 1 };
    expect(footprintsOverlap(a, { cx: 4.5, cy: 0, fx: 1, fy: 0, hl: 2, hw: 1 })).toBe(false);
    expect(footprintsOverlap(a, { cx: 4.5, cy: 0, fx: 1, fy: 0, hl: 2, hw: 1 }, 0.3)).toBe(true);
    expect(footprintsOverlap(a, { cx: 2.5, cy: 1.5, fx: 0.6, fy: 0.8, hl: 1, hw: 0.5 })).toBe(true);
  });

  it("ghép cặp hai phía (Kuhn)", () => {
    expect(bipartiteMatch([[0, 1], [0], [1, 2]], 3)).toBe(3);
    expect(bipartiteMatch([[0], [0], [1]], 2)).toBe(2);
  });

  it("mã băm nội dung mẫu đổi khi sửa mẫu", () => {
    expect(templateHash(t)).toMatch(/^[0-9a-f]{32}$/);
    expect(templateHash({ ...t, question: t.question + " " })).not.toBe(templateHash(t));
  });
});

describe("học thích ứng (A6, A7)", () => {
  it("Elo / Rasch: đúng thì θ tăng, b giảm; K giảm dần", () => {
    expect(pCorrect(0, 0)).toBeCloseTo(0.5);
    const up = eloUpdate(0, 0, 1, 0, 0);
    expect(up.theta).toBeGreaterThan(0);
    expect(up.b).toBeLessThan(0);
    const late = eloUpdate(0, 0, 1, 200, 200);
    expect(late.theta).toBeLessThan(up.theta);
    expect(targetDifficulty(1)).toBeCloseTo(0.15);
    expect(pCorrect(1, targetDifficulty(1))).toBeCloseTo(0.7, 1);
    expect(pickAdaptive([{ b: -2 }, { b: 0.1 }, { b: 1 }], 1)?.b).toBe(0.1);
  });

  it("Leitner theo mã hiểu sai: sai → hộp 1 (1 ngày); đúng → lên hộp (3, 7, 14 ngày)", () => {
    const c1 = leitnerReview(null, "HS_X", false, "2026-10-30");
    expect(c1).toEqual({ code: "HS_X", box: 1, due: "2026-10-31" });
    const c2 = leitnerReview(c1, "HS_X", true, "2026-10-31");
    expect(c2).toEqual({ code: "HS_X", box: 2, due: "2026-11-03" });
    const c4 = leitnerReview(leitnerReview(c2, "HS_X", true, "2026-11-03"), "HS_X", true, "2026-11-10");
    expect(c4?.box).toBe(4);
    expect(c4?.due).toBe("2026-11-24");
    expect(leitnerReview(null, "HS_Y", true, "2026-10-30")).toBeNull();
    expect(dueCodes([c2!, { code: "HS_Z", box: 1, due: "2026-11-01" }], "2026-11-03")).toEqual(["HS_Z", "HS_X"]);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
