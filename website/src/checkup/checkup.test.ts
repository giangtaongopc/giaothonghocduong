// Trò "Kiểm tra xe trước khi đi": dữ liệu khớp mô hình 3D, căn cứ tồn tại, lượt chơi tái lập được, chấm điểm đúng.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { VEHICLE_STD } from "@/content/vehicleParts";
import { CHECK_ITEMS, CHECK_VEHICLES, gradeRound, makeRound, type CheckVehicle } from "./checkup";
import { riderById } from "@/game/drive/riders";

/** Danh sách bộ phận bóc tách 3D của từng xe (explode/vehicles.tsx dùng đúng các danh sách này). */
const SRC: Record<CheckVehicle, { file: string; until?: string }> = {
  "xe-dap": { file: "../explode/bicycleParts.tsx", until: "SPORT_BIKE_EXPLODE" },
  "xe-dap-dien": { file: "../explode/ebikeScooterParts.tsx" },
  "xe-may-dien": { file: "../explode/eScooterParts.tsx" },
  "xe-may": { file: "../explode/mopedParts.tsx" },
};

function partIds(v: CheckVehicle): Set<string> {
  let s = readFileSync(fileURLToPath(new URL(SRC[v].file, import.meta.url)), "utf8");
  if (SRC[v].until) s = s.slice(0, s.indexOf(SRC[v].until!));
  return new Set([...s.matchAll(/^\s+id: "([a-z-]+)"/gm)].map((m) => m[1]));
}

describe("Kiểm tra xe trước khi đi", () => {
  it("mỗi mục trỏ tới một bộ phận có thật trên mô hình 3D; mã mục không trùng; có dấu hiệu lỗi", () => {
    for (const v of CHECK_VEHICLES) {
      const ids = partIds(v.id);
      expect(ids.size, v.id).toBeGreaterThan(5);
      const items = CHECK_ITEMS[v.id];
      expect(new Set(items.map((i) => i.id)).size, v.id).toBe(items.length);
      for (const it of items) {
        expect(ids.has(it.part), `${v.id}: ${it.id} → ${it.part}`).toBe(true);
        expect(it.bad.length, `${v.id}: ${it.id}`).toBeGreaterThan(0);
        expect(it.bad).not.toContain(it.ok);
      }
    }
  });

  it("căn cứ trỏ tới đoạn trích có thật; xe cơ giới dùng Nghị định 168, xe thô sơ dùng Nghị định 151", () => {
    for (const v of CHECK_VEHICLES)
      for (const it of CHECK_ITEMS[v.id])
        for (const b of it.basis ?? []) {
          if ("law36" in b) expect(LAW36[b.law36], `${v.id}: ${it.id}`).toBeDefined();
          else expect(VEHICLE_STD[b.std], `${v.id}: ${it.id}`).toBeDefined();
        }
    const docs = (v: CheckVehicle) => new Set(CHECK_ITEMS[v].flatMap((i) => (i.basis ?? []).flatMap((b) => ("std" in b ? [VEHICLE_STD[b.std].doc] : []))));
    for (const v of ["xe-dap", "xe-dap-dien"] as const) expect(docs(v).has("ND168"), v).toBe(false);
    for (const v of ["xe-may-dien", "xe-may"] as const) expect(docs(v).has("ND151"), v).toBe(false);
  });

  it("mỗi xe nối được sang vai lái tương ứng", () => {
    for (const v of CHECK_VEHICLES) expect(riderById(v.rider), v.id).not.toBeNull();
  });

  it("lượt chơi tái lập theo hạt giống, 0–3 lỗi, đủ các trường hợp", () => {
    const counts = new Set<number>();
    for (const v of CHECK_VEHICLES)
      for (let seed = 1; seed <= 200; seed++) {
        const a = makeRound(v.id, seed);
        expect(makeRound(v.id, seed)).toEqual(a);
        const n = a.seen.filter((s) => s.faulty).length;
        expect(n).toBeLessThanOrEqual(3);
        counts.add(n);
        for (const s of a.seen) expect(s.faulty ? s.item.bad : [s.item.ok]).toContain(s.text);
      }
    expect([...counts].sort()).toEqual([0, 1, 2, 3]);
  });

  it("chấm điểm: đúng hết 100; bỏ sót lỗi và báo nhầm bị trừ; kết luận đúng khi xe có lỗi là phải sửa", () => {
    let withFault = 0;
    let clean = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const r = makeRound("xe-may", seed);
      const truth = Object.fromEntries(r.seen.map((s) => [s.item.id, s.faulty]));
      const anyFault = r.seen.some((s) => s.faulty);
      anyFault ? withFault++ : clean++;
      const perfect = gradeRound(r, truth, anyFault ? "sua" : "di");
      expect(perfect.score).toBe(100);
      expect(perfect.missed).toHaveLength(0);
      expect(perfect.falseAlarm).toHaveLength(0);
      // Chọn "Đạt" hết rồi kết luận "đi được": bỏ sót đúng các mục có lỗi
      const lazy = gradeRound(r, {}, "di");
      expect(lazy.missed.map((i) => i.id)).toEqual(r.seen.filter((s) => s.faulty).map((s) => s.item.id));
      expect(lazy.verdictRight).toBe(!anyFault);
      // Báo lỗi tất cả: báo nhầm các mục tốt
      const all = gradeRound(r, Object.fromEntries(r.seen.map((s) => [s.item.id, true])), "sua");
      expect(all.falseAlarm.length).toBe(r.seen.filter((s) => !s.faulty).length);
      expect(all.score).toBeLessThan(100);
    }
    expect(withFault).toBeGreaterThan(0);
    expect(clean).toBeGreaterThan(0);
  });
});
