// GĐ4 – Động học đầu kéo + rơ-moóc (đặc tả mục 7): off-tracking khi rẽ phải 90°, giới hạn góc lái,
// tốc độ đánh lái, góc gập; pure pursuit bám đường.

import { describe, expect, it } from "vitest";
import {
  articulatedAt,
  CONTAINER_KINEMATICS as P,
  followPolyline,
  frontOf,
  polyline,
  stepArticulated,
  trailerAxleOf,
} from "./articulated";
import { setHeavy } from "../logic/heavy";

// Các test này kiểm động học XE CONTAINER có rơ-moóc (vẫn là một lựa chọn; mặc định xe tải)
setHeavy("container");

const DT = 1 / 60;

/** Đường: thẳng lên Bắc tới gốc toạ độ, cua phải 90° bán kính R (tâm (R, 0)), rồi thẳng sang Đông. */
function rightTurn(R: number) {
  const pts = [{ x: 0, y: -40 }];
  for (let k = 0; k <= 60; k++) {
    const a = Math.PI - (k / 60) * (Math.PI / 2); // từ góc 180° (điểm (0,0)) tới 90° (điểm (R, R)) quanh tâm (R, 0)
    pts.push({ x: R + R * Math.cos(a), y: R * Math.sin(a) });
  }
  pts.push({ x: R + 40, y: R });
  return polyline(pts);
}

describe("động học xe container có rơ-moóc", () => {
  it("rẽ phải 90°: trục sau rơ-moóc đi vào phía trong cua nhiều hơn đầu xe (off-tracking > 0)", () => {
    const R = 12;
    const st = articulatedAt(0, -35, Math.PI / 2);
    let rFront = Infinity;
    let rTrailer = Infinity;
    followPolyline(st, rightTurn(R), 4, DT, P, (s) => {
      const f = frontOf(s, P);
      const t = trailerAxleOf(s, P);
      rFront = Math.min(rFront, Math.hypot(f.x - R, f.y));
      rTrailer = Math.min(rTrailer, Math.hypot(t.x - R, t.y));
    });
    const offTracking = rFront - rTrailer;
    expect(offTracking).toBeGreaterThan(0);
    // Với xe dài 16 m, cua 12 m: rơ-moóc cắt vào trong vài mét – đủ để đè lên người đứng sát góc
    expect(offTracking).toBeGreaterThan(2);
    expect(rTrailer).toBeLessThan(R);
    // Xe đã quay sang hướng Đông
    expect(Math.abs(st.th)).toBeLessThan(0.05);
  });

  it("góc lái không vượt giới hạn và không đánh lái nhanh hơn tốc độ cho phép", () => {
    const st = articulatedAt(0, 0, 0);
    let prev = st.steer;
    for (let i = 0; i < 240; i++) {
      stepArticulated(st, 0.1, i < 120 ? 10 : -10, DT, P);
      expect(Math.abs(st.steer)).toBeLessThanOrEqual(P.maxSteer + 1e-12);
      expect(Math.abs(st.steer - prev)).toBeLessThanOrEqual(P.maxSteerRate * DT + 1e-12);
      prev = st.steer;
    }
  });

  it("góc gập giữa đầu kéo và rơ-moóc không vượt giới hạn", () => {
    const st = articulatedAt(0, 0, 0);
    let maxArt = 0;
    for (let i = 0; i < 3000; i++) {
      stepArticulated(st, 0.05, P.maxSteer, DT, P);
      maxArt = Math.max(maxArt, Math.abs(st.th - st.tt));
    }
    expect(maxArt).toBeLessThanOrEqual(P.maxArticulation + 1e-9);
  });

  it("pure pursuit đưa xe lệch 2 m về tim đường thẳng, không lắc qua lại", () => {
    const st = articulatedAt(2, 0, Math.PI / 2);
    let overshoot = 0;
    let lastErr = 2;
    followPolyline(st, polyline([{ x: 0, y: -10 }, { x: 0, y: 120 }]), 8, DT, P, (s) => {
      if (s.x < 0) overshoot = Math.max(overshoot, -s.x);
      lastErr = Math.abs(s.x);
    });
    expect(lastErr).toBeLessThan(0.05);
    expect(overshoot).toBeLessThan(0.3);
  });

  it("đi vòng tròn bán kính 20 m: trục sau bám đúng vòng tròn sau khi vào cua", () => {
    const R = 20;
    const pts = [];
    for (let k = 0; k <= 200; k++) {
      const a = -Math.PI / 2 + (k / 200) * 1.5 * Math.PI;
      pts.push({ x: R * Math.cos(a), y: R * Math.sin(a) });
    }
    const st = articulatedAt(0, -R, 0);
    let maxErr = 0;
    let n = 0;
    followPolyline(st, polyline(pts), 5, DT, P, (s) => {
      if (++n > 400) maxErr = Math.max(maxErr, Math.abs(Math.hypot(s.x, s.y) - R));
    });
    expect(maxErr).toBeLessThan(0.3);
  });
});
