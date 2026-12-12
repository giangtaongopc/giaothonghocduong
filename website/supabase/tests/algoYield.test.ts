// Thuật toán E – máy suy luận nhường đường: bộ kiểm tra chính thức Chương VI (20 câu), kiểm tra biến hình, kiểm tra đột
// biến (độ phủ quy tắc), kiểm tra ngẫu nhiên diện rộng, căn cứ mọi quy tắc đang hiệu lực có nguyên văn.
import { describe, expect, it } from "vitest";
import { LAW36 } from "../../src/content/law36";
import { QCVN41, QCVN41_ARTICLES } from "../../src/signs/qcvn41";
import { CHUONG6 } from "../functions/_shared/algo/yield/chuong6";
import { evaluateAll, evaluateCase } from "../functions/_shared/algo/yield/evaluate";
import { rotateScene, sampleYieldScene } from "../functions/_shared/algo/yield/generate";
import { activeRules, RULES } from "../functions/_shared/algo/yield/rules";
import { conflict, isOnRight, moveOf, validateScene, type Scene } from "../functions/_shared/algo/yield/scene";
import { orderConsistent, solve } from "../functions/_shared/algo/yield/solve";
import { generateYieldQuestion, publicYieldQuestion } from "../functions/_shared/algo/yield/question";
import { misconceptionByCode, MISCONCEPTIONS } from "../functions/_shared/algo/yield/misconceptions";

/** Kết quả đã chốt với bảng quy tắc CÓ CĂN CỨ (30/10/2026) – đổi quy tắc / mô tả mà kết quả đổi thì test đỏ để xem lại. */
const KNOWN_MISMATCH: Record<number, string> = {
  493: "khac-dap-an", // đáp án chính thức cần "xe đã vào nơi giao nhau đi trước" – chưa có nguyên văn
  496: "khong-du-xac-dinh", // cần "rẽ phải trước rẽ trái" – chưa có nguyên văn
  517: "khong-du-xac-dinh",
  534: "khong-du-xac-dinh",
  551: "khong-du-xac-dinh", // xe con rẽ phải – xe tải rẽ trái ngược chiều cùng vào một nhánh: luật không phân định
  568: "khong-du-xac-dinh", // vòng lặp: bạn nhường xe con bên phải, xe con nhường xe mô tô bên phải nó, xe mô tô rẽ trái nhường bạn
  593: "nhieu-phuong-an", // bạn rẽ phải – xe tải rẽ trái không cắt nhau: máy cho đi cùng lượt, đáp án xếp bạn trước
};

describe("Thuật toán E – hình học nút giao", () => {
  it("bên phải: xe từ Tây (180°) thấy nhánh Nam (270°) ở bên phải, nhánh Bắc ở bên trái, nhánh Đông đối diện", () => {
    expect(isOnRight(180, 270)).toBe(true);
    expect(isOnRight(180, 90)).toBe(false);
    expect(isOnRight(180, 0)).toBe(false);
    expect(isOnRight(0, 180)).toBe(false);
  });

  it("hướng đi theo nhánh ra; hai xe đi thẳng ngược chiều không xung đột; đi thẳng cắt ngang thì xung đột; cùng nhánh ra là hợp dòng", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms: [
        { id: "E", angle: 0 },
        { id: "N", angle: 90 },
        { id: "W", angle: 180 },
        { id: "S", angle: 270 },
      ],
      vehicles: [
        { id: "a", kind: "xe-con", label: "a", arm: "W", exit: "N" },
        { id: "b", kind: "xe-con", label: "b", arm: "E", exit: "W" },
        { id: "c", kind: "xe-con", label: "c", arm: "W", exit: "E" },
        { id: "d", kind: "xe-con", label: "d", arm: "S", exit: "N" },
      ],
    };
    const [a, b, c, d] = s.vehicles;
    expect(moveOf(s, a)).toBe("trai");
    expect(moveOf(s, b)).toBe("thang");
    expect(conflict(s, b, c)).toBe("khong");
    expect(conflict(s, b, d)).toBe("cat-ngang");
    expect(conflict(s, a, d)).toBe("hop-dong");
    expect(validateScene(s)).toEqual([]);
  });

  it("cảnh không hợp lệ bị từ chối: đèn hai trục cắt nhau cùng xanh, xe ở nhánh không có", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms: [
        { id: "E", angle: 0, light: "xanh" },
        { id: "N", angle: 90, light: "xanh" },
        { id: "W", angle: 180 },
        { id: "S", angle: 270 },
      ],
      vehicles: [{ id: "a", kind: "xe-con", label: "a", arm: "X", move: "thang" }],
    };
    const sol = solve(s);
    expect(sol.status).toBe("khong-hop-le");
    expect(sol.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Thuật toán E – bảng quy tắc có căn cứ", () => {
  it("mọi quy tắc HIỆU LỰC trỏ về căn cứ có nguyên văn (law36.ts / qcvn41.ts); quy tắc đề xuất không có căn cứ và tắt mặc định", () => {
    for (const r of RULES) {
      if (r.status === "hieu-luc") {
        expect(r.basis.length, r.code).toBeGreaterThan(0);
        for (const b of r.basis) {
          if (b.doc === "LUAT36") expect(LAW36[b.ref as keyof typeof LAW36], `${r.code}: ${b.ref}`).toBeDefined();
          if (b.doc === "QCVN41-DIEU") expect(QCVN41_ARTICLES[b.ref], `${r.code}: mục ${b.ref}`).toBeDefined();
          if (b.doc === "QCVN41") expect(QCVN41[b.ref as keyof typeof QCVN41], `${r.code}: ${b.ref}`).toBeDefined();
        }
      } else {
        expect(r.basis).toEqual([]);
        expect(activeRules().some((x) => x.code === r.code)).toBe(false);
      }
    }
  });
});

describe("Thuật toán E – bộ kiểm tra chính thức Chương VI (bộ 600 câu, Cục CSGT 2025)", () => {
  const results = evaluateAll(CHUONG6);

  it("đủ 38 câu, mỗi câu có số câu gốc, hình, người mô tả; cảnh hợp lệ", () => {
    expect(CHUONG6).toHaveLength(38);
    expect(new Set(CHUONG6.map((c) => c.so)).size).toBe(38);
    for (const c of CHUONG6) {
      expect(c.describedBy).toBeTruthy();
      expect(validateScene(c.scene), `câu ${c.so}`).toEqual([]);
      expect(c.answer).toBeLessThan(c.options.length);
    }
  });

  it("khớp 31/38 với bảng quy tắc có căn cứ; 7 câu lệch đúng nguyên nhân đã ghi (không chỉnh quy tắc cho khớp)", () => {
    for (const r of results) {
      if (KNOWN_MISMATCH[r.so]) expect(r.cause, `câu ${r.so}`).toBe(KNOWN_MISMATCH[r.so]);
      else expect(r.match, `câu ${r.so}: chọn ${r.pick} – đáp án ${r.answer}`).toBe(true);
    }
    expect(results.filter((r) => r.match)).toHaveLength(31);
  });

  it("đo quy tắc ĐỀ XUẤT (chưa có căn cứ): bật thêm thì khớp bao nhiêu – để người dùng quyết", () => {
    const rePhai = evaluateAll(CHUONG6, { enable: ["DX-RE-PHAI-TRUOC-RE-TRAI"] });
    expect(rePhai.filter((r) => r.match)).toHaveLength(35);
    const ca2 = evaluateAll(CHUONG6, { enable: ["DX-RE-PHAI-TRUOC-RE-TRAI", "DX-DA-VAO-NUT"] });
    expect(ca2.filter((r) => r.match)).toHaveLength(36);
  });

  it("lời giải có giải thích từng bước kèm căn cứ", () => {
    const r = evaluateCase(CHUONG6.find((c) => c.so === 488)!);
    expect(r.solution.proof.length).toBeGreaterThanOrEqual(4);
    expect(r.solution.edges.every((e) => e.basis.length > 0)).toBe(true);
    expect(r.solution.rulesUsed).toContain("XE-UU-TIEN");
  });
});

describe("Thuật toán E – kiểm tra biến hình (metamorphic)", () => {
  const scenes = [...CHUONG6.map((c) => c.scene), ...Array.from({ length: 400 }, (_, i) => sampleYieldScene(i + 1))];

  it("xoay cả cảnh 90° / 180° / 270° → thứ tự không đổi", () => {
    for (const s of scenes) {
      const base = solve(s);
      for (const d of [90, 180, 270]) {
        const r = solve(rotateScene(s, d));
        expect(r.status).toBe(base.status);
        expect(r.layers).toEqual(base.layers);
      }
    }
  });

  it("đổi loại / tên xe thường (cơ giới) → thứ tự không đổi", () => {
    for (const s of scenes) {
      const base = solve(s);
      const swapped: Scene = {
        ...s,
        vehicles: s.vehicles.map((v) =>
          v.emergency || v.kind === "xe-dap" ? v : { ...v, kind: v.kind === "xe-tai" ? "xe-con" : "xe-tai", label: `${v.label}*` },
        ),
      };
      expect(solve(swapped).layers).toEqual(base.layers);
    }
  });

  it("thêm một xe ưu tiên đang làm nhiệm vụ (không phải đoàn xe tang) → xe đó ở lớp đầu (trừ khi có xe ưu tiên hạng cao hơn)", () => {
    for (const s of scenes) {
      // có người điều khiển: xe ưu tiên cũng theo hiệu lệnh (Điều 27 khoản 4) – có thể phải dừng, bỏ qua
      if (s.officer || s.vehicles.some((v) => v.emergency) || solve(s).status !== "ok") continue;
      const arm = s.arms[0].id;
      const exit = s.arms[1].id;
      const t: Scene = {
        ...s,
        vehicles: [...s.vehicles, { id: "uu-tien", kind: "xe-chua-chay", label: "Xe chữa cháy", arm, exit, emergency: "a", queue: -1 }],
      };
      const r = solve(t);
      if (r.status === "ok") expect(r.layers[0], JSON.stringify(t)).toContain("uu-tien");
    }
  });

  it("thêm một xe không xung đột với ai (đứng sau cùng hàng chờ không có) → thứ tự tương đối các xe cũ không đổi", () => {
    for (const s of scenes) {
      const base = solve(s);
      if (base.status !== "ok" || s.officer) continue;
      // xe đạp chờ đèn đỏ / không vào nút: dùng nhánh có đèn đỏ nếu có; nếu không, bỏ qua
      const red = s.arms.find((a) => a.light === "do");
      if (!red) continue;
      const t: Scene = {
        ...s,
        vehicles: [...s.vehicles, { id: "cho", kind: "xe-dap", label: "Xe đạp chờ", arm: red.id, exit: s.arms.find((a) => a.id !== red.id)!.id, queue: 99 }],
      };
      expect(solve(t).layers).toEqual(base.layers);
    }
  });
});

describe("Thuật toán E – kiểm tra đột biến (độ phủ quy tắc)", () => {
  it("bỏ từng quy tắc hiệu lực: quy tắc nào bỏ đi mà không câu chính thức nào đổi kết quả = CHƯA kiểm chứng (cần thẩm định)", () => {
    const base = evaluateAll(CHUONG6).map((r) => r.pick);
    const unverified: string[] = [];
    for (const r of activeRules()) {
      const mut = evaluateAll(CHUONG6, { disable: [r.code] }).map((x) => x.pick);
      if (mut.every((p, i) => p === base[i])) unverified.push(r.code);
    }
    // ghi nhận (báo cáo): 30/10/2026 bộ 20 câu chưa có câu dùng quy tắc vòng xuyến có báo hiệu ngoài câu 491…
    // 6.4.3 (mũi tên xanh khi đèn chính đỏ / vàng) chưa có câu chính thức → "cần thẩm định"; có test riêng bên dưới
    expect(unverified).toEqual(["MUI-TEN-XANH-NHUONG"]);
  });
});

describe("Thuật toán E – kiểm tra ngẫu nhiên diện rộng", () => {
  it('5.000 cảnh: không lỗi, không treo, kết quả tất định; thời gian giải trung bình < 1 ms; báo tỉ lệ "không đủ xác định"', () => {
    const t0 = performance.now();
    const stat: Record<string, { n: number; khong: number }> = {};
    for (let i = 1; i <= 5000; i++) {
      const s = sampleYieldScene(i * 7919);
      const a = solve(s);
      expect(a.status).not.toBe("khong-hop-le");
      const k = s.kind;
      stat[k] ??= { n: 0, khong: 0 };
      stat[k].n++;
      if (a.status === "khong-du-xac-dinh") stat[k].khong++;
    }
    const ms = (performance.now() - t0) / 5000;
    expect(ms).toBeLessThan(1);
    const again = solve(sampleYieldScene(123));
    expect(solve(sampleYieldScene(123))).toEqual(again);
    for (const k of Object.keys(stat)) expect(stat[k].n).toBeGreaterThan(100);
  }, 120_000);
});

describe("Thuật toán E – sinh câu hỏi + đáp án nhiễu theo hiểu sai (GĐ4)", () => {
  it("cùng hạt giống ra cùng câu; đáp án đúng = lời giải của E; mỗi phương án nhiễu khác đáp án và KHÔNG vô tình cũng đúng", () => {
    let made = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const q = generateYieldQuestion(seed);
      if (!q) continue;
      made++;
      expect(JSON.stringify(generateYieldQuestion(seed))).toBe(JSON.stringify(q));
      const sol = solve(q.scene);
      expect(sol.status).toBe("ok");
      expect(q.options.filter((o) => o.misconception === null)).toHaveLength(1);
      expect(q.options[q.answer].misconception).toBeNull();
      expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
      for (const o of q.options) {
        if (o.misconception === null) continue;
        if (q.ask === "thu-tu") expect(orderConsistent(sol, o.groups!)).toBe(false);
        if (q.ask === "di-truoc") expect(o.vehicle).not.toBe(q.options[q.answer].vehicle);
      }
      // phương án nhiễu gắn mã hiểu sai thì đúng là kết quả của bảng lỗi đó
      for (const o of q.options) {
        const m = o.misconception && o.misconception !== "nhieu-thuong" ? misconceptionByCode(o.misconception) : null;
        if (!m || q.ask !== "thu-tu") continue;
        expect(solve(q.scene, m.options()).layers).toEqual(o.groups);
      }
      expect(q.basis.length).toBeGreaterThan(0);
    }
    expect(made).toBeGreaterThanOrEqual(396);
  }, 120_000);

  it("bản gửi xuống máy học sinh (xếp hạng) không có đáp án, mã hiểu sai, lời giải", () => {
    const q = generateYieldQuestion(42)!;
    const pub = JSON.stringify(publicYieldQuestion(q));
    expect(pub).not.toContain("misconception");
    expect(pub).not.toContain("answer");
    expect(pub).not.toContain("proof");
    expect(pub).not.toContain("HS-");
  });

  it("mọi bảng hiểu sai chạy được và cho ra thứ tự KHÁC lời giải đúng ở ít nhất một câu chính thức hoặc cảnh ngẫu nhiên", () => {
    const scenes = [...CHUONG6.map((c) => c.scene), ...Array.from({ length: 300 }, (_, i) => sampleYieldScene(i + 9000))];
    for (const m of MISCONCEPTIONS) {
      const differs = scenes.some((s) => {
        const a = solve(s);
        const b = solve(s, m.options());
        return a.status === "ok" && b.status === "ok" && JSON.stringify(a.layers) !== JSON.stringify(b.layers);
      });
      expect(differs, m.code).toBe(true);
    }
  });
});

describe("Thuật toán E – hiệu lệnh người điều khiển giao thông (Luật 36 Điều 11 khoản 3)", () => {
  const arms = [
    { id: "E", angle: 0 },
    { id: "N", angle: 90 },
    { id: "W", angle: 180 },
    { id: "S", angle: 270 },
  ];
  const all = [
    { id: "n", kind: "xe-con" as const, label: "n", arm: "N", exit: "S" },
    { id: "e", kind: "xe-con" as const, label: "e", arm: "E", exit: "W" },
    { id: "s", kind: "xe-con" as const, label: "s", arm: "S", exit: "E" },
    { id: "w", kind: "xe-con" as const, label: "w", arm: "W", exit: "N" },
  ];
  const waitIds = (s: Scene) =>
    solve(s)
      .waiting.map((w) => w.id)
      .sort();

  it("a) tay phải giơ thẳng đứng: mọi hướng phải dừng – kể cả xe ưu tiên (Điều 27 khoản 4)", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms,
      officer: { pose: "a" },
      vehicles: [...all, { id: "ct", kind: "xe-cuu-thuong", label: "ct", arm: "E", exit: "N", emergency: "c", queue: 1 }],
    };
    expect(waitIds(s)).toEqual(["ct", "e", "n", "s", "w"]);
  });

  it("b) dang ngang, mặt nhìn về nhánh Bắc: phía trước (Bắc) và phía sau (Nam) dừng; bên trái, bên phải được đi", () => {
    const s: Scene = { kind: "nga-tu", arms, officer: { pose: "b", facing: 90 }, vehicles: all };
    expect(waitIds(s)).toEqual(["n", "s"]);
  });

  it("c) tay phải giơ về phía trước, mặt nhìn về Bắc: phía sau + bên phải dừng; phía trước chỉ được rẽ phải; bên trái đi mọi hướng", () => {
    // mặt nhìn về Bắc: bên phải người điều khiển là Đông, bên trái là Tây
    const s: Scene = { kind: "nga-tu", arms, officer: { pose: "c", facing: 90 }, vehicles: all };
    expect(waitIds(s)).toEqual(["e", "n", "s"]);
    const right: Scene = { ...s, vehicles: [{ id: "n", kind: "xe-con", label: "n", arm: "N", exit: "W" }] };
    expect(waitIds(right)).toEqual([]);
  });

  it("có người điều khiển thì không xét đèn (hiệu lệnh đứng trên đèn – Điều 11 khoản 2)", () => {
    const lit = arms.map((a) => ({ ...a, light: (a.id === "N" || a.id === "S" ? "do" : "xanh") as "do" | "xanh" }));
    const s: Scene = { kind: "nga-tu", arms: lit, officer: { pose: "b", facing: 0 }, vehicles: all };
    // mặt nhìn về Đông: Đông + Tây dừng; Bắc, Nam được đi dù đèn đỏ
    expect(waitIds(s)).toEqual(["e", "w"]);
  });
});

describe("Thuật toán E – đèn mũi tên theo từng hướng (QCVN 41 mục 6.4)", () => {
  const arms = (main: "xanh" | "do" | undefined, arrows?: Record<string, "xanh" | "do">): Scene["arms"] => [
    { id: "E", angle: 0 },
    { id: "N", angle: 90 },
    { id: "W", angle: 180 },
    { id: "S", angle: 270, ...(main ? { light: main } : {}), ...(arrows ? { arrows } : {}) },
  ];
  it("6.4.1: nhánh chỉ có đèn mũi tên – hướng không có mũi tên xanh thì không được đi; quay đầu theo mũi tên rẽ trái", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms: arms(undefined, { trai: "xanh", thang: "do" }),
      vehicles: [
        { id: "a", kind: "xe-con", label: "a", arm: "S", exit: "N" },
        { id: "b", kind: "xe-con", label: "b", arm: "S", exit: "E", queue: 1 },
        { id: "c", kind: "xe-con", label: "c", arm: "S", exit: "W", queue: 2 },
        { id: "d", kind: "xe-con", label: "d", arm: "S", exit: "S", queue: 3 },
      ],
    };
    expect(
      solve(s)
        .waiting.map((w) => w.id)
        .sort(),
    ).toEqual(["a", "b"]);
  });
  it("6.4.3: mũi tên xanh khi đèn chính đỏ – đi được nhưng nhường xe hướng khác đang được phép đi", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms: [
        { id: "E", angle: 0, light: "xanh" },
        { id: "N", angle: 90, light: "do" },
        { id: "W", angle: 180, light: "xanh" },
        { id: "S", angle: 270, light: "do", arrows: { phai: "xanh" } },
      ],
      vehicles: [
        { id: "re", kind: "xe-con", label: "re", arm: "S", exit: "E" },
        { id: "thang", kind: "xe-con", label: "thang", arm: "W", exit: "E" },
      ],
    };
    const r = solve(s);
    expect(r.waiting).toEqual([]);
    expect(r.edges.find((e) => e.yield === "re")?.rule).toBe("MUI-TEN-XANH-NHUONG");
    expect(r.layers).toEqual([["thang"], ["re"]]);
  });
  it("6.4.4: mũi tên đỏ cùng đèn chính xanh – không được đi theo hướng mũi tên", () => {
    const s: Scene = {
      kind: "nga-tu",
      arms: arms("xanh", { trai: "do" }),
      vehicles: [
        { id: "a", kind: "xe-con", label: "a", arm: "S", exit: "W" },
        { id: "b", kind: "xe-con", label: "b", arm: "S", exit: "N", queue: 1 },
      ],
    };
    expect(solve(s).waiting.map((w) => w.id)).toEqual(["a"]);
  });
});
