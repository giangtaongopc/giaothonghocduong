// Chế độ "Dễ hiểu": bạn đặt trong vùng mù nằm trọn trong vùng; vùng quét khi rẽ có diện tích và nằm ngoài thân xe lúc đứng.
import { describe, expect, it } from "vitest";
import { BIG_VEHICLE_IDS, BIG_VEHICLES, zonesAtLocal } from "@/game/logic/bigVehicles";
import { BIKE_LENGTH } from "@/game/logic/world";
import { easyRiders, easySteps } from "./easySteps";
import { turnSweep } from "./storyTurn";
import { signedArea } from "@/game/vision/visionData";

describe("chế độ Dễ hiểu", () => {
  for (const id of BIG_VEHICLE_IDS)
    it(id, () => {
      const v = BIG_VEHICLES[id];
      const [overview, turn] = easySteps(id);
      const zones = easyRiders(id).map((r) => r.zone);
      expect(overview.riders).toHaveLength(zones.length);
      // vùng bên phải và phía sau luôn đủ chỗ cho một bạn
      expect(zones).toEqual(expect.arrayContaining(["RIGHT", "REAR"]));
      overview.riders!.forEach((r, k) => {
        const at = r.at as { u: number; v: number };
        for (const du of [-0.35, 0, 0.35])
          for (const dv of [-BIKE_LENGTH / 2, 0, BIKE_LENGTH / 2]) expect(zonesAtLocal({ u: at.u + du, v: at.v + dv }, v)).toContain(zones[k]);
      });
      expect(turn.scene).toBe("turn");
      const area = turnSweep(id).reduce((a, l) => a + Math.abs(signedArea(l.map((p) => ({ u: p.x, v: p.y })))), 0);
      // thân xe quét qua phải lớn hơn hẳn diện tích thân xe
      expect(area).toBeGreaterThan(v.width * v.length * 1.5);
    });
});
