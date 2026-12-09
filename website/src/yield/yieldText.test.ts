// Lớp dịch chữ Thuật toán E (MT-015 GĐ2 đợt 8): tên xe, phương án, lời giải, căn cứ dịch được; tiếng Việt giữ nguyên.
import { describe, expect, it } from "vitest";
import { fill } from "@/i18n";
import en from "@/i18n/dict/en/nhuongDuong";
import zh from "@/i18n/dict/zh/nhuongDuong";
import { generateYieldQuestion } from "../../supabase/functions/_shared/algo/yield/question.ts";
import { makeYieldText, splitNames, templateKey } from "./yieldText";

const txOf = (d: Record<string, string>) => (s: string, v?: Record<string, string | number>) => fill(d[s] ?? s, v);
const scene = { vehicles: [{ label: "Xe con (A)" }, { label: "Xe tải (B)" }, { label: "Xe cứu thương đi làm nhiệm vụ cấp cứu (C)" }] };

describe("yieldText", () => {
  it("mẫu câu quy tắc và lời giải cùng cách đánh dấu {a}, {b}", () => {
    expect(templateKey("{nhuong} chuyển hướng nên phải nhường {di} đang đi ngược chiều (đi thẳng).")).toBe(
      "{a} chuyển hướng nên phải nhường {b} đang đi ngược chiều (đi thẳng).",
    );
    expect(splitNames("Hai xe ngang quyền; Xe tải (B) đến từ bên phải Xe con (A) nên Xe con (A) phải nhường.", ["Xe con (A)", "Xe tải (B)"])).toEqual({
      key: "Hai xe ngang quyền; {a} đến từ bên phải {b} nên {b} phải nhường.",
      names: ["Xe tải (B)", "Xe con (A)"],
    });
  });

  it("tiếng Anh: tên xe, phương án, lời giải, căn cứ", () => {
    const y = makeYieldText(txOf(en), "en");
    expect(y.option("Xe con (A) + Xe tải (B), Xe cứu thương đi làm nhiệm vụ cấp cứu (C).", scene)).toBe(
      "Car (A) + Truck (B), Ambulance on an emergency call (C).",
    );
    expect(y.option("Không xe nào.", scene)).toBe("No vehicle.");
    expect(y.line("Xe tải (B) đứng sau Xe con (A) trong cùng hàng chờ.", scene)).toBe("Truck (B) is behind Car (A) in the same queue.");
    expect(y.line("Các quy tắc tạo thành vòng lặp: Xe con (A) → Xe tải (B) – luật không đủ xác định.", scene)).toBe(
      "The rules form a loop: Car (A) → Truck (B) – the law is not enough to decide.",
    );
    expect(y.basis("Luật 36/2024/QH15 Điều 11 khoản 4 điểm b")).toBe("Law 36/2024/QH15 Article 11 clause 4 point b");
    expect(y.basis("QCVN 41:2024/BGTVT biển số W.208")).toBe("QCVN 41:2024/BGTVT sign W.208");
  });

  it("tiếng Trung dùng dấu phẩy liệt kê và dấu chấm tròn", () => {
    const y = makeYieldText(txOf(zh), "zh");
    expect(y.option("Xe con (A), Xe tải (B).", scene)).toBe("小汽车 (A)、货车 (B)。");
  });

  it("tiếng Việt giữ nguyên chữ máy sinh", () => {
    const y = makeYieldText((s, v) => fill(s, v), "vi");
    for (let seed = 1; seed <= 30; seed++) {
      const q = generateYieldQuestion(seed);
      if (!q) continue;
      for (const o of q.options) expect(y.option(o.text, q.scene)).toBe(o.text);
      for (const p of q.proof) expect(y.line(p, q.scene)).toBe(p);
    }
  });

  it("câu máy sinh dịch hết sang tiếng Anh (không còn chữ tiếng Việt)", () => {
    const y = makeYieldText(txOf(en), "en");
    const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
    for (let seed = 1; seed <= 60; seed++) {
      const q = generateYieldQuestion(seed);
      if (!q) continue;
      for (const o of q.options) expect(y.option(o.text, q.scene)).not.toMatch(vi);
      for (const p of q.proof) expect(y.line(p, q.scene)).not.toMatch(vi);
      for (const b of q.basis) expect(y.basis(b.label)).not.toMatch(vi);
      expect(y.tx(q.question)).not.toMatch(vi);
    }
  });
});
