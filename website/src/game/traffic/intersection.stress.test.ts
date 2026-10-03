// Ngã tư ở mật độ cao hơn mức dùng thật (nút gần bão hoà, hàng chờ dài): vẫn không chồng xe, không kẹt cứng.
// Tách file riêng để Vitest chạy song song với intersection.test.ts.

import { describe, expect, it } from "vitest";
import { buildNetwork } from "./network";
import { INTERSECTION } from "./maps/intersection";
import { checkInvariants } from "./invariants";

const net = buildNetwork(INTERSECTION);

const CASES = [
  { name: "60 xe hỗn hợp", seed: 21, targetCount: 60 },
  { name: "60 xe, nửa số là container", seed: 22, targetCount: 60, mix: { container: 0.5, car: 0.2, motorbike: 0.3 } },
  { name: "80 xe máy (làn con đông)", seed: 23, targetCount: 80, mix: { motorbike: 1 } },
];

describe("ngã tư mật độ cao – vẫn không chồng xe, không kẹt", () => {
  for (const c of CASES) {
    it(c.name, { timeout: 180_000 }, () => {
      const r = checkInvariants(net, { seed: c.seed, targetCount: c.targetCount, mix: c.mix }, 600);
      expect(r.overlapSteps, `chồng xe lần đầu: ${JSON.stringify(r.firstOverlap)}`).toBe(0);
      expect(r.minGap).toBeGreaterThan(0);
      expect(r.maxStoppedGreen).toBeLessThan(60);
      expect(r.redLightRuns).toBe(0);
      expect(r.unreservedEntries).toBe(0);
      expect(r.coverageSteps, `thân xe ngoài ô đang giữ lần đầu: ${JSON.stringify(r.firstCoverage)}`).toBe(0);
      expect(r.unsafeLaneChanges).toBe(0);
      expect(r.shortSignals).toBe(0);
      expect(r.emergencyBrakes).toBe(0);
      expect(r.avgVehicles).toBeGreaterThan(c.targetCount * 0.9);
    });
  }
});
