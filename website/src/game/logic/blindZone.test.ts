import { describe, expect, it } from "vitest";
import { NORTH, toWorld } from "./geometry";
import { zonesAt } from "./blindZone";
import { truckFromFront } from "./truck";
import { setHeavy } from "./heavy";

// Các test này kiểm mô hình XE CONTAINER (vẫn là một lựa chọn; màn chơi mặc định xe tải – heavy.test.ts)
setHeavy("container");

const front = { x: 0, y: 0, theta: NORTH };
const truck = truckFromFront(front);
const at = (u: number, v: number) => zonesAt(toWorld({ u, v }, front), truck);

describe("blind zones", () => {
  it("sát mũi xe là vùng mù phía trước", () => expect(at(0, 1)).toContain("FRONT"));
  it("cách mũi xe xa thì tài xế thấy", () => expect(at(0, 6)).toEqual([]));
  it("sát bên phải cabin là vùng mù bên phải", () => expect(at(3, -1)).toContain("RIGHT"));
  it("bên phải ngang thùng xe là vùng mù bên phải", () => expect(at(2.5, -10)).toContain("RIGHT"));
  it("bên trái ngay sau cửa tài xế là vùng mù bên trái", () => expect(at(-1.8, -5)).toContain("LEFT"));
  it("ngang cửa tài xế (tài xế nhìn thấy qua cửa sổ) không phải vùng mù trái", () =>
    expect(at(-2, -0.5)).not.toContain("LEFT"));
  it("sát đuôi xe là vùng mù phía sau", () => expect(at(0, -18)).toContain("REAR"));
  it("phía sau lệch phải, cách xa là an toàn", () => expect(at(3.5, -21)).toEqual([]));
  it("vùng mù bên phải lớn hơn bên trái", () => {
    expect(at(4.5, -2)).toContain("RIGHT");
    expect(at(-4.5, -5)).toEqual([]);
  });
});
