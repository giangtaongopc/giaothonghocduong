// Thuật toán A trên tình huống trên đường: biến thể tất định theo hạt giống, chỉ đổi CẢNH (tốc độ, vị trí xuất phát, màu
// xe, thứ tự lựa chọn) – câu hỏi, lựa chọn, đáp án, căn cứ giữ nguyên; mọi biến thể dùng được đều qua kiểm chứng bằng
// phát lại (đúng an toàn, sai nguy hiểm, kịp thấy); đủ đa dạng (nhiều mã băm khác nhau).
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleSituationVariant } from "../../supabase/functions/_shared/algo/situationVariant.ts";
import { SITUATIONS } from "./catalog";
import { replay, SAFE_GAP } from "./sim";
import { applyVariant, generateSituation, signsOf, SIT_AMP, specOf, verifySituation, withAllExtras } from "./variants";
import { QCVN41 } from "@/signs/qcvn41";

describe("biến thể tình huống (Thuật toán A)", () => {
  it("tình huống gốc qua kiểm chứng (cùng điều kiện với situations.test)", () => {
    for (const s of SITUATIONS) expect(verifySituation(s), s.id).toEqual({ ok: true });
  });

  it.each(SITUATIONS.map((s) => [s.id, s] as const))("%s: biến thể tất định, giữ nguyên nội dung, đúng an toàn / sai nguy hiểm", (_, s) => {
    const a = generateSituation(s, 12345);
    const b = generateSituation(s, 12345);
    expect(a.ok).toBe(true);
    if (!a.ok || !b.ok) return;
    expect(JSON.stringify(b.variant)).toBe(JSON.stringify(a.variant));
    const v = a.situation;
    expect(v.question).toBe(s.question);
    expect(v.lesson).toBe(s.lesson);
    expect(v.basis).toEqual(s.basis);
    expect(v.choices.map((c) => [c.id, c.text, c.outcome, c.explain])).toEqual(s.choices.map((c) => [c.id, c.text, c.outcome, c.explain]));
    expect(v.choices[a.variant.order[a.variant.answer]].outcome).toBe("safe");
    for (const c of v.choices) {
      const r = replay(v, c);
      if (c.outcome === "safe") expect(r.minGap).toBeGreaterThanOrEqual(SAFE_GAP);
      else expect(r.outcome).not.toBe("safe");
    }
  });

  it("xe phụ: có mặt tất cả cùng lúc vẫn đúng an toàn / sai nguy hiểm, không lựa chọn nào chạm xe phụ", () => {
    for (const s of SITUATIONS.filter((x) => x.extras?.length)) expect(verifySituation(withAllExtras(s)), s.id).toEqual({ ok: true });
  });

  it("thành phần cảnh đổi theo hạt giống: xe phụ có / không, cách bố trí biển – mọi cách đều xuất hiện", () => {
    for (const s of SITUATIONS.filter((x) => x.extras?.length || (x.signAlts?.length ?? 0) > 1)) {
      const seen = new Set<string>();
      const alts = new Set<number | null>();
      for (let seed = 1; seed <= 200; seed++) {
        const v = sampleSituationVariant(specOf(s), seed, SIT_AMP[s.id]);
        for (const id of v.extras) seen.add(id);
        alts.add(v.signAlt);
        const sv = applyVariant(s, v);
        expect(sv.actors.length).toBe(s.actors.length + v.extras.length);
        expect(sv.signs?.length).toBe((s.signs?.length ?? 0) + (s.signAlts?.[v.signAlt ?? 0]?.length ?? 0));
      }
      expect([...seen].sort(), s.id).toEqual((s.extras ?? []).map((a) => a.id).sort());
      if ((s.signAlts?.length ?? 0) > 1) expect(alts.size, s.id).toBe(s.signAlts!.length);
    }
  });

  it("biển trong cảnh: có trong danh mục QCVN 41 của web, tối đa 3 biển một cột", () => {
    for (const s of SITUATIONS) {
      for (const alt of [undefined, ...(s.signAlts ?? [])]) {
        const spots = alt ? [...(s.signs ?? []), ...alt] : signsOf(s);
        for (const p of spots) {
          expect(p.codes.length, s.id).toBeGreaterThanOrEqual(1);
          expect(p.codes.length, s.id).toBeLessThanOrEqual(3);
          for (const c of p.codes) expect(QCVN41[c], `${s.id}: ${c}`).toBeDefined();
        }
      }
    }
  });

  it("biên độ đã hiệu chỉnh: mỗi tình huống ≥ 99% trên 100 hạt giống; cả danh mục nhiều cảnh khác nhau", () => {
    const hashes = new Set<string>();
    for (const s of SITUATIONS) {
      let ok = 0;
      for (let seed = 1; seed <= 100; seed++) {
        const v = sampleSituationVariant(specOf(s), seed, SIT_AMP[s.id]);
        if (verifySituation(applyVariant(s, v)).ok) {
          ok++;
          hashes.add(v.hash);
        }
      }
      expect(ok, s.id).toBeGreaterThanOrEqual(99);
    }
    expect(hashes.size).toBeGreaterThan(1000);
  }, 300_000);
});

// Đo cho báo cáo: SCEN_SIT_OUT=<tệp> → 1.000 hạt giống mỗi tình huống
it.runIf(!!process.env.SCEN_SIT_OUT)(
  "báo cáo 1.000 hạt giống",
  () => {
    const rows: string[] = [];
    const all = new Set<string>();
    for (const s of SITUATIONS) {
      let ok = 0;
      const h = new Set<string>();
      for (let seed = 1; seed <= 1000; seed++) {
        const v = sampleSituationVariant(specOf(s), seed, SIT_AMP[s.id]);
        if (verifySituation(applyVariant(s, v)).ok) {
          ok++;
          h.add(v.hash);
          all.add(v.hash);
        }
      }
      rows.push(`| ${s.id} | ${(ok / 10).toFixed(1)}% | ${h.size} |`);
    }
    rows.push(`| TỔNG | | ${all.size} |`);
    writeFileSync(process.env.SCEN_SIT_OUT as string, rows.join(String.fromCharCode(10)));
  },
  3_600_000,
);
