import { describe, expect, it } from "vitest";
import { bestOffset, sampleFrom, secondsUntil } from "./clock";

describe("đồng bộ giờ server", () => {
  it("lệch giờ = giờ server − điểm giữa lúc gửi / nhận; chọn lần đo có RTT nhỏ nhất", () => {
    // Máy chậm 30 giây so với server; lần 1 mạng chậm (RTT 800 ms, server trả lời lệch về phía sau)
    const slow = sampleFrom(1_000_000, new Date(1_000_000 + 30_000 + 700).toISOString(), 1_000_800);
    const fast = sampleFrom(2_000_000, new Date(2_000_000 + 30_000 + 40).toISOString(), 2_000_080);
    expect(slow).toEqual({ offsetMs: 30_300, rttMs: 800 });
    expect(fast).toEqual({ offsetMs: 30_000, rttMs: 80 });
    expect(bestOffset([slow, fast])).toBe(fast);
    expect(bestOffset([])).toBeNull();
  });

  it("đếm ngược theo giờ server – sửa giờ máy không đổi kết quả", () => {
    const start = new Date(10_000).toISOString();
    expect(secondsUntil(start, 7_100)).toBe(3);
    expect(secondsUntil(start, 9_999)).toBe(1);
    expect(secondsUntil(start, 10_000)).toBe(0);
    expect(secondsUntil(null, 0)).toBe(0);
  });
});
