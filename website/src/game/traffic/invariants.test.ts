// Bất biến bắt buộc (đặc tả 6.8) – tiêu chí nghiệm thu GĐ1:
//  1. Không có hai xe máy tính nào chồng lên nhau: OBB không giao nhau, khoảng cách đầu–đuôi cùng làn > 0,
//     suốt 10 phút mô phỏng với 30 xe, nhiều seed.
//  2. Không xe nào đứng yên quá 60 giây (không kẹt cứng).
//  3. Cùng seed → kết quả giống hệt (xem thêm sim.test.ts).
// Kèm các kiểm tra ĐỘC LẬP: xi nhan ≥ 1 s trước khi lượn, chuyển làn không ép xe sau phanh gắt hơn b_safe.

import { describe, expect, it } from "vitest";
import { buildNetwork } from "./network";
import { STRAIGHT_ROAD } from "./maps/straightRoad";
import { checkInvariants } from "./invariants";

const net = buildNetwork(STRAIGHT_ROAD);
const SEEDS = [1, 2, 3, 4, 5, 6];

describe("bất biến 6.8 – 30 xe, 10 phút, nhiều seed", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, { timeout: 60_000 }, () => {
      const r = checkInvariants(net, { seed, targetCount: 30 }, 600);
      expect(r.overlapSteps, `chồng xe lần đầu: ${JSON.stringify(r.firstOverlap)}`).toBe(0);
      expect(r.minGap).toBeGreaterThan(0);
      expect(r.maxStopped).toBeLessThan(60);
      // Giữ quanh 30 xe sau 60 s khởi động (có thể hụt vài xe trong chốc lát khi nhiều xe cùng ra khỏi đường)
      expect(r.avgVehicles).toBeGreaterThan(29);
      expect(r.minVehicles).toBeGreaterThanOrEqual(22);
      // Chuyển làn có xảy ra, và luôn đúng luật an toàn
      expect(r.laneChanges).toBeGreaterThan(50);
      expect(r.signalTooShort).toBe(0);
      expect(r.shortSignals).toBe(0);
      expect(r.unsafeLaneChanges).toBe(0);
      // IDM tự phanh kịp – lưới an toàn chưa từng phải can thiệp
      expect(r.emergencyBrakes).toBe(0);
      expect(r.forcedManeuverEnd).toBe(0);
    });
  }
});
