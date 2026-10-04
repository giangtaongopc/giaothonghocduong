// GĐ6 – Nhật ký hiệu năng: số liệu tóm tắt đúng, bản chữ để sao chép có đủ thông tin cần ghi lại.

import { describe, expect, it } from "vitest";
import { newPerfLog, perfReport, perfStats, type DeviceInfo } from "./perfLog";

const DEVICE: DeviceInfo = { userAgent: "Mozilla/5.0 (Linux; Android 13)", cores: 8, memoryGb: 4, screen: "412×915", viewport: "915×412", dpr: 2.63 };

describe("nhật ký hiệu năng", () => {
  it("chưa có mẫu → null", () => {
    expect(perfStats(newPerfLog("medium"))).toBeNull();
  });

  it("trung bình, thấp nhất, trung vị, tỉ lệ giây đạt 30 FPS", () => {
    const log = newPerfLog("medium");
    log.fps.push(60, 58, 31, 24, 47);
    const st = perfStats(log)!;
    expect(st.seconds).toBe(5);
    expect(st.avg).toBeCloseTo(44);
    expect(st.min).toBe(24);
    expect(st.median).toBe(47);
    expect(st.okShare).toBeCloseTo(0.8);
    expect(st.calls).toBeNull();
    log.calls.push(80, 90);
    expect(perfStats(log)!.calls).toBe(85);
  });

  it("bản chữ có bậc đồ hoạ (kể cả lần tự hạ), FPS, máy, GPU", () => {
    const log = newPerfLog("high");
    log.tiers.push("medium");
    log.fps.push(30, 32, 28);
    log.gpu = "Adreno (TM) 610";
    const text = perfReport(log, { role: "Vai xe máy", date: new Date(2026, 9, 4, 9, 5), device: DEVICE });
    expect(text).toContain("04/10/2026 09:05");
    expect(text).toContain("Vừa (đã đổi: Cao → Vừa)");
    expect(text).toContain("trung bình 30");
    expect(text).toContain("67% số giây");
    expect(text).toContain("Adreno (TM) 610");
    expect(text).toContain("8 nhân CPU · RAM 4 GB");
    expect(text).toContain("Draw call: chưa đo");
  });
});
