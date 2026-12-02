import { describe, expect, it } from "vitest";
import { movementSpeed } from "./movementProfile";

describe("nhịp độ di chuyển V2", () => {
  it("tăng dần theo lựa chọn gameplay", () => {
    expect(movementSpeed("walk")).toBeLessThan(movementSpeed("bike"));
    expect(movementSpeed("bike")).toBeLessThan(movementSpeed("ebike"));
  });
});
