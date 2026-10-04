import { describe, expect, it } from "vitest";
import { clampScore, DRIVE_CODES, DRIVE_POINTS, DRIVE_ROLE_CODES, driveMistakes, passesCertificate, scoreDriveRun, starsFor, type DriveEvent } from "./scoring";

describe("scoring", () => {
  it("clampScore giới hạn trong [0, max]", () => {
    expect(clampScore(150, 100)).toBe(100);
    expect(clampScore(-5, 100)).toBe(0);
    expect(clampScore(Number.NaN, 100)).toBe(0);
    expect(clampScore(74.6, 100)).toBe(75);
  });

  it("sao theo ngưỡng 50% / 80% / 100% không lỗi", () => {
    expect(starsFor(40, 100, 3)).toBe(0);
    expect(starsFor(50, 100, 2)).toBe(1);
    expect(starsFor(80, 100, 1)).toBe(2);
    expect(starsFor(100, 100, 0)).toBe(3);
    expect(starsFor(100, 100, 1)).toBe(2);
  });

  it("ngưỡng chứng nhận 80%", () => {
    expect(passesCertificate(80, 100)).toBe(true);
    expect(passesCertificate(79, 100)).toBe(false);
  });
});

describe("chấm điểm chế độ lái (GĐ5)", () => {
  it("không lỗi → 100 điểm, 3 sao", () => {
    const r = scoreDriveRun([]);
    expect(r.score).toBe(100);
    expect(starsFor(r.score, 100, r.mistakeCount)).toBe(3);
  });

  it("vùng mù: trừ theo số giây, 1 giây đầu không bị trừ, có mức tối đa", () => {
    expect(scoreDriveRun([{ code: "IN_BLIND_ZONE", t: 3, dur: 0.8 }]).score).toBe(100);
    expect(scoreDriveRun([{ code: "IN_BLIND_ZONE", t: 3, dur: 3.5 }]).score).toBe(90);
    const long = scoreDriveRun([
      { code: "IN_BLIND_ZONE", t: 3, dur: 9 },
      { code: "IN_BLIND_ZONE", t: 30, dur: 12 },
    ]);
    expect(long.deductions.IN_BLIND_ZONE).toBe(DRIVE_POINTS.IN_BLIND_ZONE.cap);
    expect(long.score).toBe(60);
  });

  it("mỗi mã lỗi có mức trừ tối đa; điểm không âm", () => {
    const many: DriveEvent[] = [];
    for (let i = 0; i < 10; i++) many.push({ code: "COLLISION", t: i }, { code: "RED_LIGHT", t: i }, { code: "TURN_WITH_BIKE_RIGHT", t: i });
    const r = scoreDriveRun(many);
    expect(r.deductions.COLLISION).toBe(50);
    expect(r.score).toBe(0);
    expect(r.mistakeCount).toBe(30);
  });

  it("phát hiện xe máy (điểm cộng) chỉ bù điểm đã mất, không vượt 100, không tính là lỗi", () => {
    const r = scoreDriveRun([
      { code: "MOTORBIKE_MISSED", t: 10 },
      { code: "MOTORBIKE_SPOTTED", t: 20 },
      { code: "MOTORBIKE_SPOTTED", t: 30 },
    ]);
    expect(r.score).toBe(85);
    expect(r.mistakeCount).toBe(1);
    expect(scoreDriveRun([{ code: "MOTORBIKE_SPOTTED", t: 1 }]).score).toBe(100);
    for (let n = 4; n < 8; n++) {
      const ev: DriveEvent[] = [{ code: "MOTORBIKE_MISSED", t: 0 }, { code: "MOTORBIKE_MISSED", t: 1 }];
      for (let i = 0; i < n; i++) ev.push({ code: "MOTORBIKE_SPOTTED", t: i });
      expect(scoreDriveRun(ev).bonus).toBe(DRIVE_POINTS.MOTORBIKE_SPOTTED.cap);
    }
  });

  it("danh sách gửi máy chủ bỏ điểm cộng, mã hợp lệ với kiểm tra phía server", () => {
    const m = driveMistakes([
      { code: "MOTORBIKE_SPOTTED", t: 1 },
      { code: "LANE_CHANGE_NO_SIGNAL", t: 12.345 },
    ]);
    expect(m).toEqual([{ code: "LANE_CHANGE_NO_SIGNAL", t: 12.3 }]);
    for (const c of DRIVE_CODES) expect(c).toMatch(/^[A-Z_]{2,40}$/);
  });

  it("mỗi vai chỉ dùng mã đã khai báo", () => {
    for (const role of ["motorbike", "container"] as const) for (const c of DRIVE_ROLE_CODES[role]) expect(DRIVE_CODES).toContain(c);
  });
});
