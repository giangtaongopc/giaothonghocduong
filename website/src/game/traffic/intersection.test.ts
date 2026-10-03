// Tiêu chí nghiệm thu GĐ2 – ngã tư có đèn + ô giữ chỗ, 30 xe, 10 phút, nhiều seed:
//  1. Không chồng xe: OBB không giao nhau (cả trong ngã tư), khoảng cách đầu–đuôi cùng làn > 0.
//  2. Không kẹt cứng: không xe nào đứng yên liên tục quá 60 s khi đèn của làn đang xanh.
//  3. Xe máy tính tuân thủ đèn (không vượt đỏ) và chỉ vào nút khi đã giữ đủ ô.
// Kèm kiểm tra ĐỘC LẬP: mọi điểm trên thân xe nằm trong vùng nút giao đều thuộc ô do chính xe đó giữ.

import { describe, expect, it } from "vitest";
import { buildNetwork } from "./network";
import { INTERSECTION } from "./maps/intersection";
import { checkInvariants } from "./invariants";

const net = buildNetwork(INTERSECTION);
const SEEDS = [1, 2, 3, 4, 5, 6];

describe("ngã tư – 30 xe, 10 phút, nhiều seed", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, { timeout: 120_000 }, () => {
      const r = checkInvariants(net, { seed, targetCount: 30 }, 600);
      expect(r.overlapSteps, `chồng xe lần đầu: ${JSON.stringify(r.firstOverlap)}`).toBe(0);
      expect(r.minGap).toBeGreaterThan(0);
      expect(r.maxStoppedGreen).toBeLessThan(60);
      expect(r.redLightRuns).toBe(0);
      expect(r.unreservedEntries).toBe(0);
      expect(r.coverageSteps, `thân xe ngoài ô đang giữ lần đầu: ${JSON.stringify(r.firstCoverage)}`).toBe(0);
      // Giao thông thông suốt: giữ quanh 30 xe, mỗi phút ≥ 25 lượt qua nút
      expect(r.avgVehicles).toBeGreaterThan(29);
      expect(r.junctionGrants).toBeGreaterThan(250);
      // Chuyển làn vẫn đúng luật như GĐ1
      expect(r.laneChanges).toBeGreaterThan(50);
      expect(r.shortSignals).toBe(0);
      expect(r.unsafeLaneChanges).toBe(0);
      expect(r.emergencyBrakes).toBe(0);
      expect(r.forcedManeuverEnd).toBe(0);
    });
  }
});
