import { describe, expect, it } from "vitest";
import { blurBoxes, fitSize, rejectReason, VARIANTS } from "./imagePipeline";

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

describe("vùng làm mờ (GĐ5)", () => {
  it("đổi tỉ lệ → điểm ảnh, nới 8%, kẹp trong ảnh, bỏ vùng rỗng", () => {
    const [b] = blurBoxes([{ x: 0.5, y: 0.25, w: 0.2, h: 0.4 }], 1000, 500);
    expect(b).toEqual({ x: 484, y: 109, w: 232, h: 232 });
    expect(blurBoxes([{ x: 0.95, y: -0.1, w: 0.2, h: 0.3 }], 100, 100)[0]).toEqual({ x: 93, y: 0, w: 7, h: 23 });
    expect(blurBoxes([{ x: 1.2, y: 0, w: 0.1, h: 0.1 }], 100, 100)).toEqual([]);
  });
});
