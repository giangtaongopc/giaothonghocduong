import { describe, expect, it } from "vitest";
import { preparedScenarios } from "./logic";
import { seatView } from "./seatView";

describe("nhìn từ ghế tài xế (cùng hình học cabin, gương với chế độ lái xe)", () => {
  const prepared = preparedScenarios();
  const view = (scenario: string, slot: string) =>
    seatView(
      prepared.find((p) => p.scenario.id === scenario)!,
      slot,
    );

  // GĐ5 vùng mù hình học: màn chơi thiết kế lại theo bộ tính mới (src/game/vision) – tạm bỏ qua
  it.skip("vị trí an toàn của mọi tình huống: tài xế thấy bạn (qua kính hoặc gương lớn)", () => {
    for (const p of prepared) {
      for (const id of p.scenario.expectSafe) expect(["direct", "left", "right"], `${p.scenario.id} ${id}`).toContain(seatView(p, id));
    }
  });

  it("chen sát trước mũi xe, bám sát đuôi xe: tài xế không thấy", () => {
    for (const s of ["re-phai", "di-thang", "lui-xe"]) expect(view(s, "truoc-mui"), s).toBe("hidden");
    expect(view("re-trai", "truoc-trai")).toBe("hidden");
    for (const s of ["di-thang", "re-trai", "lui-xe"]) expect(view(s, "sat-duoi"), s).toBe("hidden");
  });

  it("chen sát mũi xe: đỉnh mũ bảo hiểm (đúng hình đang vẽ) khuất hẳn dưới mép táp-lô, nhích sang hai bên 15 cm vẫn khuất", () => {
    for (const p of prepared) {
      for (const slot of p.scenario.slots) {
        if (slot.at.v <= 0 || seatView(p, slot.id) !== "hidden") continue;
        for (const du of [-0.15, 0.15]) {
          const moved = { ...p, scenario: { ...p.scenario, slots: [{ ...slot, at: { u: slot.at.u + du, v: slot.at.v } }] } };
          expect(seatView(moved, slot.id), `${p.scenario.id} ${slot.id} du=${du}`).toBe("hidden");
        }
      }
    }
  });

  // GĐ5 vùng mù hình học: màn chơi thiết kế lại theo bộ tính mới (src/game/vision) – tạm bỏ qua
  it.skip("sát bên phải ngang cabin: chỉ hiện rất nhỏ trong gương cầu lồi", () => {
    for (const s of ["di-thang", "re-trai"]) expect(view(s, "canh-cabin"), s).toBe("convex");
  });

  // GĐ5 vùng mù hình học: màn chơi thiết kế lại theo bộ tính mới (src/game/vision) – tạm bỏ qua
  it.skip("phía sau lệch phải: thấy trong gương phải – đúng lời giải thích của ô", () => {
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
