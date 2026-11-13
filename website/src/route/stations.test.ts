// Dữ liệu "Con đường đến trường": mỗi câu đúng một đáp án, biển nhiễu không trùng, mức Dễ cùng hình dạng, mức Khó có biển
// khác hình dạng hoặc biển "anh em" gần giống; tuyến chỉ gồm trạm có thật; căn cứ trỏ tới đoạn trích có thật.
import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { isAnySign, isRoadSign, signInfo } from "@/signs/anySign";
import { ROUTES, STATIONS } from "./stations";

/** Biển "anh em": cùng số hiệu gốc (W.216a / W.216b, I.424a / I.424c…) hoặc cùng hình vẽ khác nhóm đã biết. */
const twin = (a: string, b: string) => a.replace(/[a-z]$/, "") === b.replace(/[a-z]$/, "");

describe("Con đường đến trường – dữ liệu trạm", () => {
  it("13 trạm, số thứ tự 1…13, mã không trùng", () => {
    expect(STATIONS.map((s) => s.no)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
    expect(new Set(STATIONS.map((s) => s.id)).size).toBe(13);
  });

  for (const s of STATIONS)
    for (const q of s.questions)
      it(`${s.id}/${q.id}: một đáp án, biển nhiễu hợp lệ`, () => {
        for (const set of [q.easy, q.hard]) {
          expect(set.length).toBe(2);
          expect(set).not.toContain(q.answer);
          expect(new Set(set).size).toBe(2);
          for (const c of set) expect(isAnySign(c), c).toBe(true);
          // không trộn biển đường bộ (QCVN 41) với báo hiệu đường thủy (QCVN 39) trong một câu
          for (const c of set) expect(isRoadSign(c), `${c} cùng bộ quy chuẩn với ${q.answer}`).toBe(isRoadSign(q.answer));
        }
        // Dễ: cùng hình dạng (trừ biển bát giác R.122 – không có biển nào khác cùng hình)
        const A = signInfo(q.answer);
        if (A.shape !== "octagon") for (const c of q.easy) expect(signInfo(c).shape, `${c} (dễ)`).toBe(A.shape);
        // Khó: có biển khác hình dạng, hoặc biển anh em gần giống, hoặc biển cùng nhóm hình vẽ gần nghĩa
        // báo hiệu đường thủy đều hình vuông: khác nhóm (C1 trắng – đỏ / C4 xanh lam) tính là khác hình
        const water = !isRoadSign(q.answer);
        const mixed =
          q.hard.some((c) => signInfo(c).shape !== A.shape) ||
          q.hard.some((c) => twin(c, q.answer)) ||
          (water && q.hard.some((c) => signInfo(c).group !== A.group));
        expect(mixed || q.hard.every((c) => signInfo(c).group === A.group), "mức khó").toBe(true);
        expect(q.prompt.length).toBeLessThan(140);
      });

  it("mỗi phần 1–8 ý, mỗi ý ≤ 400 ký tự, ≤ 4 căn cứ (giống bộ kiểm learn_check trong database)", () => {
    for (const s of STATIONS)
      for (const tips of [s.recognize, s.safe]) {
        expect(tips.length, s.id).toBeGreaterThanOrEqual(1);
        expect(tips.length, s.id).toBeLessThanOrEqual(8);
        for (const t of tips) {
          expect(t.text.length, t.text).toBeLessThanOrEqual(400);
          expect((t.basis ?? []).length, t.text).toBeLessThanOrEqual(4);
        }
      }
  });

  it("căn cứ trỏ tới đoạn trích có thật", () => {
    for (const s of STATIONS)
      for (const t of [...s.recognize, ...s.safe])
        for (const b of t.basis ?? []) {
          if ("law36" in b) expect(LAW36[b.law36], b.law36).toBeDefined();
          else if ("other" in b) expect(OTHER_LAWS[b.other], b.other).toBeDefined();
          else expect(isAnySign(b.sign), b.sign).toBe(true);
        }
  });

  it("tuyến chỉ gồm trạm có thật và đều kết thúc ở cổng trường", () => {
    const ids = new Set(STATIONS.map((s) => s.id));
    for (const r of ROUTES) {
      for (const id of r.stations) expect(ids.has(id), id).toBe(true);
      expect(r.stations.at(-1)).toBe("cong-truong-hoc");
    }
    // mọi trạm thuộc ít nhất một tuyến
    const used = new Set<string>(ROUTES.flatMap((r) => [...r.stations]));
    for (const s of STATIONS) expect(used.has(s.id), s.id).toBe(true);
  });
});
