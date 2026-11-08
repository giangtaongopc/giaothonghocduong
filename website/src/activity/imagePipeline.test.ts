import { describe, expect, it } from "vitest";
import { fitSize, rejectReason, VARIANTS } from "./imagePipeline";

describe("imagePipeline", () => {
  it("thu nhỏ giữ tỉ lệ, không phóng to", () => {
    expect(fitSize(4000, 3000, VARIANTS.lg)).toEqual({ w: 1920, h: 1440 });
    expect(fitSize(3000, 4000, VARIANTS.sm)).toEqual({ w: 360, h: 480 });
    expect(fitSize(300, 200, VARIANTS.lg)).toEqual({ w: 300, h: 200 });
  });
  it("chỉ nhận jpg / png / webp ≤ 10 MB; từ chối SVG", () => {
    expect(rejectReason({ type: "image/jpeg", size: 5e6 })).toBeNull();
    expect(rejectReason({ type: "image/svg+xml", size: 100 })).toMatch(/JPG/);
    expect(rejectReason({ type: "image/heic", size: 100 })).toMatch(/JPG/);
    expect(rejectReason({ type: "image/png", size: 11 * 1024 * 1024 })).toMatch(/10 MB/);
  });
});
