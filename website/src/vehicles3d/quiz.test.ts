// Mỗi câu "Ghép biển – ghép xe" đúng MỘT đáp án; bảng SIGN_RULES không mâu thuẫn và chỉ dùng biển / xe có thật.
import { describe, expect, it } from "vitest";
import { ROAD_VEHICLES, SIGN_RULES, vehicleById } from "@/content/roadVehicles";
import { LAW36 } from "@/content/law36";
import { QCVN41 } from "@/signs/qcvn41";
import { makeQuiz } from "./quiz";

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("Nhận biết các loại xe – dữ liệu", () => {
  it("17 xe, mã không trùng, căn cứ có thật", () => {
    expect(ROAD_VEHICLES.length).toBe(17);
    expect(new Set(ROAD_VEHICLES.map((v) => v.id)).size).toBe(17);
    for (const v of ROAD_VEHICLES) {
      for (const k of v.law) expect(LAW36[k], `${v.id}: ${k}`).toBeDefined();
      for (const t of v.todo) if (t.law) expect(LAW36[t.law], `${v.id}: ${t.law}`).toBeDefined();
      for (const s of v.signs ?? []) expect(QCVN41[s], `${v.id}: ${s}`).toBeDefined();
    }
  });

  it("bảng biển – xe: không xe nào vừa bị cấm vừa không bị cấm bởi cùng một biển", () => {
    for (const r of SIGN_RULES) {
      expect(QCVN41[r.sign], r.sign).toBeDefined();
      for (const v of [...r.yes, ...r.no]) expect(vehicleById(v), v).toBeDefined();
      expect(
        r.yes.filter((v) => r.no.includes(v)),
        r.sign,
      ).toEqual([]);
      expect(r.no.length, r.sign).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Nhận biết các loại xe – câu hỏi", () => {
  it("xe bị ẩn: câu hỏi không dùng xe đó; thiếu dữ liệu → không sinh câu", () => {
    const vehicles = ROAD_VEHICLES.filter((v) => v.id !== "xe-tai" && v.light === undefined);
    for (const q of makeQuiz(16, { vehicles, rules: SIGN_RULES }, seeded(3))) {
      expect(q.kind).not.toBe("light-to-vehicle");
      if (q.kind !== "vehicle-to-sign") expect(q.options).not.toContain("xe-tai");
      else expect(q.vehicle).not.toBe("xe-tai");
    }
    expect(makeQuiz(5, { vehicles: [], rules: SIGN_RULES })).toEqual([]);
  });

  it("1000 câu ngẫu nhiên: 3 phương án khác nhau, đúng một đáp án", () => {
    const rnd = seeded(7);
    for (let k = 0; k < 125; k++)
      for (const q of makeQuiz(8, undefined, rnd)) {
        expect(new Set(q.options as string[]).size).toBe(3);
        expect(q.options as string[]).toContain(q.answer);
        if (q.kind === "sign-to-vehicle") {
          const r = SIGN_RULES.find((x) => x.sign === q.sign)!;
          const good = q.ask === "khong-cam" ? r.no : r.yes;
          expect(q.options.filter((o) => good.includes(o))).toEqual([q.answer]);
        } else if (q.kind === "vehicle-to-sign") {
          const banning = SIGN_RULES.filter((r) => r.ban && r.yes.includes(q.vehicle)).map((r) => r.sign);
          expect(q.options.filter((s) => banning.includes(s))).toEqual([q.answer]);
        } else {
          expect(q.options.filter((o) => vehicleById(o).light === q.light)).toEqual([q.answer]);
        }
      }
  });
});
