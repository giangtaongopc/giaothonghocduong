// GĐ5 – Ghi / phát lại: bộ đệm vòng giữ đúng ~20 giây gần nhất, đoạn phát lại chứa đúng khoảnh khắc nguy hiểm
// nhất (kể cả khi nó xảy ra lâu trước khi kết thúc lượt), nội suy mượt giữa hai khung.

import { describe, expect, it } from "vitest";
import { locate, ReplayRecorder, RingBuffer, sampleAt, type ReplayFrame, type ReplayVehicle } from "./recorder";

function veh(id: number, x: number, h = 0): ReplayVehicle {
  return { id, type: "car", x, y: 0, h, kx: x, ky: 0, th: h, signal: "none", player: id === 1, actor: false };
}

function frame(t: number, danger: number, vehicles: ReplayVehicle[] = [veh(1, t * 10)]): ReplayFrame {
  return { t, simTime: 100 + t, danger, reason: danger > 0 ? "x" : "", vehicles };
}

describe("RingBuffer", () => {
  it("giữ đúng capacity phần tử mới nhất, theo thứ tự cũ → mới", () => {
    const r = new RingBuffer<number>(3);
    for (let i = 1; i <= 5; i++) r.push(i);
    expect(r.length).toBe(3);
    expect(r.toArray()).toEqual([3, 4, 5]);
    expect(r.at(0)).toBe(3);
    expect(() => r.at(3)).toThrow();
    r.clear();
    expect(r.length).toBe(0);
  });
});

describe("ReplayRecorder – khoảnh khắc nguy hiểm nhất", () => {
  it("bộ đệm chỉ chứa khoảng 20 giây gần nhất (10 khung/giây)", () => {
    const rec = new ReplayRecorder();
    for (let i = 0; i <= 600; i++) rec.record(frame(i / 10, 0));
    const all = rec.buffer.toArray();
    expect(all[all.length - 1].t).toBeCloseTo(60);
    expect(all[0].t).toBeGreaterThanOrEqual(39.9);
    expect(rec.clip).toBeNull();
  });

  it("đỉnh ở giây 12 của lượt 2 phút vẫn được giữ nguyên, đúng khung đỉnh", () => {
    const rec = new ReplayRecorder();
    for (let i = 0; i <= 1200; i++) {
      const t = i / 10;
      // Một đỉnh nhỏ ở 5 s, đỉnh lớn nhất ở 12 s, đỉnh nhỏ hơn ở 90 s
      const d = Math.abs(t - 5) < 0.05 ? 30 : Math.abs(t - 12) < 0.05 ? 95 : Math.abs(t - 90) < 0.05 ? 60 : 0;
      rec.record(frame(t, d));
    }
    const clip = rec.finish();
    expect(clip).not.toBeNull();
    expect(clip!.peakT).toBeCloseTo(12);
    expect(clip!.danger).toBe(95);
    expect(clip!.frames[clip!.peak].t).toBeCloseTo(12);
    expect(clip!.frames[0].t).toBeCloseTo(6);
    expect(clip!.frames[clip!.frames.length - 1].t).toBeCloseTo(16);
  });

  it("hai đỉnh bằng nhau: giữ đỉnh sớm hơn; lượt kết thúc ngay sau đỉnh vẫn có đoạn phát lại", () => {
    const rec = new ReplayRecorder();
    for (let i = 0; i <= 300; i++) {
      const t = i / 10;
      rec.record(frame(t, Math.abs(t - 10) < 0.05 || Math.abs(t - 20) < 0.05 ? 50 : 0));
    }
    expect(rec.finish()!.peakT).toBeCloseTo(10);

    const short = new ReplayRecorder();
    for (let i = 0; i <= 41; i++) short.record(frame(i / 10, i === 40 ? 70 : 0));
    const c = short.finish();
    expect(c!.peakT).toBeCloseTo(4);
    expect(c!.frames[c!.frames.length - 1].t).toBeCloseTo(4.1);
  });

  it("không bao giờ nguy hiểm → không có đoạn phát lại", () => {
    const rec = new ReplayRecorder();
    for (let i = 0; i < 50; i++) rec.record(frame(i / 10, 0));
    expect(rec.finish()).toBeNull();
  });
});

describe("phát lại bằng nội suy", () => {
  const frames = [frame(0, 0, [veh(1, 0), veh(2, 5, 3.1)]), frame(0.1, 0, [veh(1, 1), veh(2, 6, -3.1), veh(3, 9)])];

  it("nội suy vị trí và góc theo đường ngắn nhất (qua ±π)", () => {
    const s = sampleAt(frames, 0.05);
    const v1 = s.vehicles.find((v) => v.id === 1)!;
    const v2 = s.vehicles.find((v) => v.id === 2)!;
    expect(v1.x).toBeCloseTo(0.5);
    expect(Math.abs(Math.abs(v2.h) - Math.PI)).toBeLessThan(0.01);
    expect(s.simTime).toBeCloseTo(100.05);
  });

  it("xe vừa sinh chỉ hiện từ nửa sau khoảng nội suy; ngoài phạm vi thì kẹp vào khung đầu / cuối", () => {
    expect(sampleAt(frames, 0.02).vehicles.some((v) => v.id === 3)).toBe(false);
    expect(sampleAt(frames, 0.08).vehicles.some((v) => v.id === 3)).toBe(true);
    expect(locate(frames, -1)).toEqual({ i: 0, k: 0 });
    expect(locate(frames, 5)).toEqual({ i: 1, k: 0 });
  });
});
