import { describe, expect, it } from "vitest";
import { initialRide, updateRide } from "./rideSession";

describe("Điện thoại và cuốc xe trong phòng thử Codex", () => {
  it("chặn lấy máy và xử lý cuốc nếu xe chưa đỗ an toàn", () => {
    expect(updateRide(initialRide, "take", false)).toBe(initialRide);
    const held = updateRide(initialRide, "take", true);
    expect(updateRide(held, "accept", false)).toBe(held);
    expect(updateRide(held, "decline", false)).toBe(held);
  });

  it("cho phép nhận cuốc, gắn máy và hoàn tất khi đỗ", () => {
    const held = updateRide(initialRide, "take", true);
    const accepted = updateRide(held, "accept", true);
    const mounted = updateRide(accepted, "mount", true);
    expect(mounted).toEqual({ phone: "mount", status: "accepted" });
    expect(updateRide(mounted, "complete", false)).toBe(mounted);
    expect(updateRide(mounted, "complete", true).status).toBe("complete");
  });

  it("cho phép từ chối và cất máy khi đỗ", () => {
    const held = updateRide(initialRide, "take", true);
    const declined = updateRide(held, "decline", true);
    expect(updateRide(declined, "stow", true)).toEqual({
      phone: "pocket",
      status: "declined",
    });
  });
});
