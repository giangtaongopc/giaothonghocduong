// Dựng lại nội dung từ các mục database phải ra đúng bản trong code (mục gốc chưa sửa → trang hiển thị y như cũ),
// và bỏ mã lạ thay vì hiển thị sai.
import { describe, expect, it } from "vitest";
import { codeItems } from "./codeContent";
import { buildContent, CODE_CONTENT } from "./store";

const plain = (x: unknown) => JSON.parse(JSON.stringify(x));

describe("buildContent", () => {
  const built = buildContent(codeItems());

  it("mục gốc → đúng bản trong code", () => {
    expect(plain(built.stations)).toEqual(plain(CODE_CONTENT.stations));
    expect(plain(built.routes)).toEqual(plain(CODE_CONTENT.routes));
    expect(plain(built.vehicles)).toEqual(plain(CODE_CONTENT.vehicles));
    expect(plain(built.rules)).toEqual(plain(CODE_CONTENT.rules));
    expect(plain(built.helmets)).toEqual(plain(CODE_CONTENT.helmets));
    expect(built.parts.size).toBeGreaterThan(40);
  });

  it("bỏ mã lạ: căn cứ không có, câu có đáp án lạ, xe có mẫu hình lạ", () => {
    const items = codeItems().map((i) => {
      if (i.kind === "route-question" && i.id === codeItems().find((x) => x.kind === "route-question")!.id) return { ...i, data: { ...i.data, answer: "X.1" } };
      if (i.kind === "route-station") return { ...i, data: { ...i.data, safe: [{ text: "Ý thử", basis: [{ law36: "KHONG_CO" }] }] } };
      if (i.kind === "vehicle" && i.id === "xe-dap") return { ...i, data: { ...i.data, model: "may-bay" } };
      return i;
    });
    const c = buildContent(items);
    expect(c.stations.reduce((n, s) => n + s.questions.length, 0)).toBe(CODE_CONTENT.stations.reduce((n, s) => n + s.questions.length, 0) - 1);
    expect(c.stations[0].safe).toEqual([{ text: "Ý thử" }]);
    expect(c.vehicles.some((v) => v.id === "xe-dap")).toBe(false);
    expect(c.rules.every((r) => !r.yes.includes("xe-dap") && !r.no.includes("xe-dap"))).toBe(true);
  });
});
