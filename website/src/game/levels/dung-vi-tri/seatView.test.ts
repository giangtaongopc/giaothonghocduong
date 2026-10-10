import { describe, expect, it } from "vitest";
import { preparedScenarios } from "./logic";
import { seatView } from "./seatView";

describe("nhìn từ ghế tài xế (cùng hình học cabin, gương với chế độ lái xe)", () => {
  const prepared = preparedScenarios();
  const view = (scenario: string, slot: string) => seatView(prepared.find((p) => p.scenario.id === scenario)!, slot);

  it("vị trí an toàn của mọi tình huống: tài xế thấy bạn (qua kính hoặc gương lớn)", () => {
    for (const p of prepared) {
      for (const id of p.scenario.expectSafe) expect(["direct", "left", "right"], `${p.scenario.id} ${id}`).toContain(seatView(p, id));
    }
  });

  it("chen sát trước mũi xe, bám sát đuôi xe: tài xế không thấy", () => {
    for (const s of ["re-phai", "di-thang", "lui-xe"]) expect(view(s, "truoc-mui"), s).toBe("hidden");
    expect(view("re-trai", "truoc-trai")).toBe("hidden");
    for (const s of ["di-thang", "re-trai", "lui-xe"]) expect(view(s, "sat-duoi"), s).toBe("hidden");
  });

  it("sát bên phải ngang cabin: chỉ hiện rất nhỏ trong gương cầu lồi", () => {
    for (const s of ["re-phai", "di-thang", "re-trai"]) expect(view(s, "canh-cabin"), s).toBe("convex");
  });

  it("phía sau lệch phải: thấy trong gương phải – đúng lời giải thích của ô", () => {
    expect(view("re-phai", "phia-sau")).toBe("right");
    expect(view("di-thang", "phia-sau-phai")).toBe("right");
  });

  it("đứng sát thành thùng xe lọt vào gương lớn – lời giải thích không được nói “khuất gương”", () => {
    const re = prepared.find((p) => p.scenario.id === "re-phai")!;
    expect(view("re-phai", "cho-noi")).toBe("right");
    expect(re.scenario.slots.find((s) => s.id === "cho-noi")!.note).not.toMatch(/khuất gương/);
    const lui = prepared.find((p) => p.scenario.id === "lui-xe")!;
    expect(view("lui-xe", "ben-trai")).toBe("left");
    expect(lui.scenario.slots.find((s) => s.id === "ben-trai")!.note).not.toMatch(/vùng mù|khuất gương/);
  });
});
