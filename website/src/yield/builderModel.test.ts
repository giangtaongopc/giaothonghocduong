import { describe, expect, it } from "vitest";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { buildScene, generateSituation, lightKeysAt, type Level } from "./builderModel";

const LEVELS: Level[] = ["de", "vua", "kho"];

describe("tự sinh tình huống", () => {
  it("cùng mã + độ khó → cùng tình huống", () => {
    for (const lv of LEVELS) expect(generateSituation("abc234", lv)).toEqual(generateSituation("abc234", lv));
  });

  it("mọi tình huống sinh ra đều giải được, xe A là bạn, đủ số xe theo độ khó", () => {
    const want: Record<Level, [number, number]> = { de: [2, 2], vua: [3, 4], kho: [4, 6] };
    for (const lv of LEVELS)
      for (let i = 0; i < 150; i++) {
        const g = generateSituation(`m${i}`, lv);
        const { lightKey, arrowKey } = lightKeysAt(g.cfg, g.t);
        const scene = buildScene(g.cfg, lightKey, arrowKey);
        const sol = solve(scene);
        expect(sol.status, `${lv} m${i}`).toBe("ok");
        expect(scene.vehicles.length).toBe(g.cfg.veh.length);
        expect(g.cfg.veh[0].rel).toBe("ban");
        expect(g.cfg.veh.length).toBeGreaterThanOrEqual(want[lv][0]);
        expect(g.cfg.veh.length).toBeLessThanOrEqual(want[lv][1]);
        if (lv === "de") expect(["nguoi", "den-mui-ten"]).not.toContain(g.cfg.control);
      }
  });
});
