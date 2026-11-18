// Trò "Góc sạc an toàn": trích dẫn khớp NGUYÊN VĂN bài khuyến cáo của Bộ Công an (khi có tệp chữ), lượt tái lập, chấm đúng.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { gradeScene, HAZARDS, makeScene, type HazardId } from "./charging";

const TEXT = fileURLToPath(new URL("../../../Doc/Văn Bản luật/_text/VB12_BCA_sac-xe-dien.txt", import.meta.url));
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

describe.skipIf(!existsSync(TEXT))("Góc sạc an toàn – trích nguyên văn khuyến cáo Bộ Công an 25/07/2023", () => {
  const body = norm(existsSync(TEXT) ? readFileSync(TEXT, "utf8") : "");
  for (const h of HAZARDS) it(h.id, () => expect(body.includes(norm(h.quote)), h.quote.slice(0, 60)).toBe(true));
});

describe("Góc sạc an toàn", () => {
  it("8 điểm, mã không trùng, trạng thái an toàn khác nguy hiểm", () => {
    expect(HAZARDS).toHaveLength(8);
    expect(new Set(HAZARDS.map((h) => h.id)).size).toBe(8);
    for (const h of HAZARDS) expect(h.safe).not.toBe(h.danger);
  });

  it("lượt tái lập theo hạt giống, luôn 2–4 điểm nguy hiểm, đủ các số lượng", () => {
    const counts = new Set<number>();
    for (let seed = 1; seed <= 300; seed++) {
      const a = makeScene(seed);
      expect([...makeScene(seed).danger]).toEqual([...a.danger]);
      expect(a.danger.size).toBeGreaterThanOrEqual(2);
      expect(a.danger.size).toBeLessThanOrEqual(4);
      counts.add(a.danger.size);
    }
    expect([...counts].sort()).toEqual([2, 3, 4]);
  });

  it("chấm điểm: tìm đúng hết 100; không chạm gì → bỏ sót; chạm hết → báo nhầm chỗ an toàn", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const s = makeScene(seed);
      const perfect = gradeScene(s, s.danger);
      expect(perfect.score).toBe(100);
      const none = gradeScene(s, new Set());
      expect(none.missed).toHaveLength(s.danger.size);
      expect(none.right).toBe(8 - s.danger.size);
      const all = gradeScene(s, new Set<HazardId>(HAZARDS.map((h) => h.id)));
      expect(all.falseAlarm).toHaveLength(8 - s.danger.size);
      expect(all.found).toHaveLength(s.danger.size);
    }
  });
});
