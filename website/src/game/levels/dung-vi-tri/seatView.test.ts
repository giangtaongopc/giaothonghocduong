// GĐ5 vùng mù hình học: "nhìn từ ghế tài xế" (đúng cabin + gương + hình bạn trên xe đạp điện đang vẽ) phải nói CÙNG một
// điều với sơ đồ vùng mù (phép dò tia) cho cả 6 loại xe – ô an toàn thì tài xế thấy, ô trong vùng mù thì không thấy
// (hoặc chỉ hiện rất nhỏ trong gương cầu lồi).
import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "../../logic/heavy";
import { preparedScenarios } from "./logic";
import { seatView } from "./seatView";

afterAll(() => setHeavy(DEFAULT_HEAVY));

for (const id of LEVEL_HEAVY_IDS)
  describe(`nhìn từ ghế tài xế – ${id}`, () => {
    it("ô an toàn: tài xế thấy bạn qua kính hoặc gương lớn; ô trong vùng mù: không thấy hoặc chỉ hiện rất nhỏ trong gương cầu lồi", () => {
      setHeavy(id);
      for (const p of preparedScenarios())
        for (const s of p.scenario.slots) {
          const v = seatView(p, s.id);
          const where = `${p.scenario.id} ${s.id} (${s.at.u}, ${s.at.v})`;
          if (s.want === "safe") expect(["direct", "left", "right"], where).toContain(v);
          else if (s.want !== "path") expect(["hidden", "convex"], where).toContain(v);
        }
    });

    it("bám sát đuôi xe: tài xế không thấy", () => {
      setHeavy(id);
      for (const p of preparedScenarios()) if (p.evaluations["sat-duoi"]?.zones.includes("REAR")) expect(seatView(p, "sat-duoi"), p.scenario.id).toBe("hidden");
    });

    it("lời giải thích ô 'sát thân xe' không nói 'khuất gương' (ô này sai vì nằm trên đường xe quét)", () => {
      setHeavy(id);
      const re = preparedScenarios().find((p) => p.scenario.id === "re-phai")!;
      const slot = re.scenario.slots.find((s) => s.id === "cho-noi");
      if (slot) expect(slot.note).not.toMatch(/khuất gương/);
    });
  });
