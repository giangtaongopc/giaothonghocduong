import { describe, expect, it } from "vitest";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { buildScene } from "./builderModel";
import { appliedLaws, rulesOf } from "./lawExampleRules";
import { simulate } from "./sim/simulate";
import { fold, fromAi, parseSituation, SITUATION_SAMPLES, type AiSituation } from "./situationParse";

const run = (text: string) => {
  const p = parseSituation(text);
  const scene = buildScene(p.cfg, p.lightKey ?? "", "");
  const sol = solve(scene);
  return { p, scene, sol };
};

describe("Đọc tình huống người dùng kể", () => {
  it("bỏ dấu", () => expect(fold("  Xe ĐẠP   điện ")).toBe("xe dap dien"));

  it("nhường xe bên phải – không có đèn", () => {
    const { p, sol } = run(SITUATION_SAMPLES[0]);
    expect(p.cfg).toMatchObject({ kind: "nga-tu", control: "khong" });
    expect(p.cfg.veh).toEqual([
      { kind: "xe-dap-dien", rel: "ban", move: "thang" },
      { kind: "mo-to", rel: "phai", move: "thang" },
    ]);
    expect(p.notes).toEqual([]);
    expect(rulesOf(sol)).toContain("BEN-PHAI");
  });

  it("đèn đỏ – bạn phải chờ", () => {
    const { p, sol } = run(SITUATION_SAMPLES[1]);
    expect(p.cfg.control).toBe("den");
    expect(p.lightKey).toBe("do|xanh");
    expect(p.cfg.veh[0]).toEqual({ kind: "xe-dap", rel: "ban", move: "thang" });
    expect(p.cfg.veh[1]).toEqual({ kind: "xe-con", rel: "trai", move: "thang" });
    expect(sol.waiting.map((w) => w.id)).toContain("x1");
  });

  it("rẽ trái nhường xe ngược chiều", () => {
    const { p, sol } = run(SITUATION_SAMPLES[2]);
    expect(p.cfg.veh).toEqual([
      { kind: "xe-may-dien", rel: "ban", move: "trai" },
      { kind: "xe-tai", rel: "truoc", move: "thang" },
    ]);
    expect(sol.edges.some((e) => e.rule === "CHUYEN-HUONG-NHUONG-NGUOC-CHIEU" && e.yield === "x1")).toBe(true);
  });

  it("đường nhánh có biển ưu tiên", () => {
    const { p, sol } = run(SITUATION_SAMPLES[3]);
    expect(p.cfg).toMatchObject({ control: "uu-tien", main: "dt" });
    expect(sol.edges.some((e) => e.rule === "BIEN-DUONG-UU-TIEN" && e.yield === "x1")).toBe(true);
  });

  it("vòng xuyến có biển", () => {
    const { p, sol } = run(SITUATION_SAMPLES[4]);
    expect(p.cfg).toMatchObject({ kind: "vong-xuyen", control: "co-bien" });
    expect(rulesOf(sol)).toContain("VONG-XUYEN-BEN-TRAI");
  });

  it("xe cứu thương", () => {
    const { p, sol } = run(SITUATION_SAMPLES[5]);
    expect(p.cfg.veh[1]).toEqual({ kind: "xe-cuu-thuong", rel: "trai", move: "thang" });
    expect(rulesOf(sol)).toContain("XE-UU-TIEN");
  });

  it("gõ không dấu, rẽ tay phải không bị hiểu thành vị trí", () => {
    const p = parseSituation("em di xe may dien re tay phai, ben trai co xe buyt di thang");
    expect(p.cfg.veh).toEqual([
      { kind: "xe-may-dien", rel: "ban", move: "phai" },
      { kind: "xe-buyt", rel: "trai", move: "thang" },
    ]);
  });

  it("không thấy xe của bạn / xe không rõ vị trí / hướng không có → ghi chú, không đoán", () => {
    const a = parseSituation("Có xe tải đi thẳng.");
    expect(a.notes.map((n) => n.code)).toEqual(["bo-xe", "khong-thay-ban"]);
    const b = parseSituation("Ngã ba, em đi xe đạp đi thẳng, trước mặt có xe con đi thẳng");
    expect(b.notes.map((n) => n.code)).toContain("huong-khong-co");
    expect(buildScene(b.cfg, "", "").vehicles.length).toBe(b.cfg.veh.length);
  });

  it("mọi câu mẫu: giải được, xe chạy được, có luật áp dụng trích nguyên văn", () => {
    for (const s of SITUATION_SAMPLES) {
      const { scene, sol } = run(s);
      expect(sol.status, s).toBe("ok");
      expect(simulate(scene, { solution: sol }).status, s).toBe("ok");
      expect(appliedLaws(sol).flatMap((a) => a.law).length, s).toBeGreaterThan(0);
    }
  });

  it("chuỗi bất kỳ không làm hỏng (luôn ra cảnh dựng được)", () => {
    for (const s of [
      "",
      "....",
      "xe xe xe",
      "bên phải bên trái",
      "a".repeat(2000),
      "Em đi ô tô, ô tô, ô tô, bên phải có xe tải, bên trái có xe con, phía sau có xe buýt, trước mặt có xe khách, bên phải có xe máy, bên trái có xe đạp",
    ]) {
      const p = parseSituation(s);
      expect(p.cfg.veh.length).toBeGreaterThan(0);
      expect(p.cfg.veh.length).toBeLessThanOrEqual(6);
      expect(buildScene(p.cfg, p.lightKey ?? "", "").vehicles.length).toBe(p.cfg.veh.length);
    }
  });
});

describe("Kết quả AI → cảnh (kiểm lại từng trường)", () => {
  const base: AiSituation = {
    junction: "nga-tu",
    control: "khong",
    light: "khong",
    priority: "khong-ro",
    officer: { pose: "khong", facing: "khong-ro" },
    me: { kind: "xe-dap-dien", move: "trai", known: true },
    others: [
      { kind: "mo-to", rel: "phai", move: "thang" },
      { kind: "xe-con", rel: "truoc", move: "thang" },
    ],
  };
  it("hình không phải câu hỏi nhường đường (xe tải vượt – hình thật 13/12) → không dựng ngã tư; giữ điều luật đúng dạng, bỏ mã lạ", () => {
    const p = fromAi({
      ...base,
      me: { kind: "xe-dap-dien", move: "thang", known: false },
      others: [],
      yieldScene: false,
      seen: "  Hai xe tải chạy cùng chiều trên đường hai làn.  ",
      findings: [
        { what: "Xe tải vượt lấn sang phần đường ngược chiều", who: "xe-tai", laws: ["D14_K3", "D14_K3", "D99_bia", "<script>"] },
        { what: "Không có mã", laws: ["bia"] },
        { what: "", laws: ["D14_K2"] },
      ],
      explain: "Chỉ được vượt khi không có xe ngược chiều.",
      ask: { question: "Đường hai chiều hay một chiều?", options: ["Hai chiều", "Một chiều", ""] },
    });
    expect(p.yieldScene).toBe(false);
    expect(p.notes.some((n) => n.code === "khong-thay-ban")).toBe(false);
    expect(p.seen).toBe("Hai xe tải chạy cùng chiều trên đường hai làn.");
    expect(p.findings).toEqual([{ what: "Xe tải vượt lấn sang phần đường ngược chiều", laws: ["D14_K3"] }]);
    expect(p.ask).toEqual({ question: "Đường hai chiều hay một chiều?", options: ["Hai chiều", "Một chiều"] });
    expect(fromAi({ ...base, ask: { question: "Một lựa chọn?", options: ["Có"] } }).ask).toBeNull();
    expect(fromAi(base).yieldScene).toBe(true);
    expect(fromAi(base).findings).toEqual([]);
  });
  it("câu kể tự nhiên (kết quả thật của Gemini 13/12) ra đúng cảnh, giải được", () => {
    const p = fromAi(base);
    expect(p.cfg.veh).toEqual([
      { kind: "xe-dap-dien", rel: "ban", move: "trai" },
      { kind: "mo-to", rel: "phai", move: "thang" },
      { kind: "xe-con", rel: "truoc", move: "thang" },
    ]);
    expect(p.notes).toEqual([]);
    expect(solve(buildScene(p.cfg, "", "")).status).toBe("ok");
  });
  it("đèn nhưng light khong → không có báo hiệu; đèn đỏ → lightKey; ngã ba không có đèn", () => {
    expect(fromAi({ ...base, control: "den", light: "khong" }).cfg.control).toBe("khong");
    const r = fromAi({ ...base, control: "den", light: "do" });
    expect([r.cfg.control, r.lightKey]).toEqual(["den", "do|xanh"]);
    expect(fromAi({ ...base, junction: "nga-ba", control: "den", light: "do", others: [] }).cfg.control).toBe("khong");
  });
  it("giá trị lạ bị bỏ, hướng không có thì ghi chú, không quá 6 xe, xe của bạn không rõ thì ghi chú", () => {
    const bad = {
      ...base,
      me: { kind: "xe-bay", move: "bay", known: false },
      others: [{ kind: "tau-hoa", rel: "phai", move: "thang" }, ...Array(7).fill({ kind: "xe-con", rel: "trai", move: "thang" })],
    } as unknown as AiSituation;
    const p = fromAi(bad);
    expect(p.cfg.veh[0]).toEqual({ kind: "xe-dap-dien", rel: "ban", move: "thang" });
    expect(p.cfg.veh.length).toBe(6);
    expect(p.notes.map((n) => n.code)).toEqual(expect.arrayContaining(["khong-thay-ban", "qua-6-xe"]));
    const t = fromAi({ ...base, junction: "nga-ba", others: [{ kind: "xe-con", rel: "truoc", move: "thang" }] });
    expect(t.notes.map((n) => n.code)).toContain("huong-khong-co");
    expect(buildScene(t.cfg, "", "").vehicles.length).toBe(t.cfg.veh.length);
  });
  it("bộ đọc từ khoá: câu kể tự nhiên (thử trên web 13/12) – xưng con, quẹo trái ở đoạn riêng, từ phía tay phải", () => {
    const p = parseSituation(
      "Sáng nay con chạy chiếc xe đạp điện tới cái ngã tư gần trường, đèn hư rồi, con tính quẹo trái thì có ông chạy xe máy từ phía tay phải lao ra, còn đằng trước có chiếc taxi đang chạy thẳng tới.",
    );
    expect(p.cfg.control).toBe("khong");
    expect(p.cfg.veh).toEqual([
      { kind: "xe-dap-dien", rel: "ban", move: "trai" },
      { kind: "mo-to", rel: "phai", move: "thang" },
      { kind: "xe-con", rel: "truoc", move: "thang" },
    ]);
    expect(p.notes).toEqual([]);
  });
  it("bộ đọc từ khoá: đèn hư = không có báo hiệu", () => {
    expect(parseSituation("Em đi xe đạp tới ngã tư, đèn hư rồi, bên phải có xe máy đi thẳng").cfg.control).toBe("khong");
  });
});
