// Dịch câu Chơi nhanh do máy chủ sinh (MT-015 GĐ3 đợt 2): mẫu câu SQL + câu tự sinh dịch được, mã / đáp án giữ nguyên.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fill } from "@/i18n";
import type { Dict, Tx } from "@/i18n/tx";
import choiNhanh from "@/i18n/dict/en/choiNhanh";
import duongDen from "@/i18n/dict/en/duongDen";
import bienBao from "@/i18n/dict/en/bienBao";
import nhanBietXe from "@/i18n/dict/en/nhanBietXe";
import tinhHuong from "@/i18n/dict/en/tinhHuong";
import nhuongDuong from "@/i18n/dict/en/nhuongDuong";
import luat36 from "@/i18n/dict/en/luat36";
import { STATIONS } from "@/route/stations";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { SITUATIONS } from "@/situations/catalog";
import { generateYieldItems } from "../../../supabase/functions/_shared/algo/yield/quickItem.ts";
import type { RoundView } from "../types";
import { makeQuickText, QUICK_SQL_TEXTS } from "./quickText";

const mk =
  (d: Dict): Tx =>
  (s, vars) =>
    fill(d[s] ?? s, vars);
const qt = makeQuickText("en", {
  tx: mk(choiNhanh),
  areas: [mk(duongDen), mk(tinhHuong), mk(nhuongDuong), mk(nhanBietXe), mk(bienBao), mk(luat36)],
  vehicles: [mk(nhanBietXe), mk(nhuongDuong)],
  signs: mk(bienBao),
  law: mk(luat36),
  yieldTx: mk(nhuongDuong),
});
const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

const base = (v: Partial<RoundView>): RoundView =>
  ({
    round_id: "r",
    item_id: "i",
    part: 1,
    position: 1,
    scoring: "speed",
    attempt: 1,
    phase: "closed",
    read_at: "",
    revealed_at: "",
    deadline_at: "",
    answer_sec: 30,
    max_points: 100,
    paused: false,
    ...v,
  }) as RoundView;

describe("quickText", () => {
  it("câu cố định khớp nguyên văn trong SQL 043 / 045", () => {
    const sql = readFileSync("supabase/migrations/043_quick_sources.sql", "utf8") + readFileSync("supabase/migrations/045_quick_priority.sql", "utf8");
    for (const s of QUICK_SQL_TEXTS) expect(sql).toContain(`'${s}'`);
  });

  it("tiếng Việt: trả lại nguyên câu", () => {
    const v = base({ kind: "route_sign", prompt: "Câu bất kỳ" });
    expect(makeQuickText("vi", { tx: mk({}), areas: [], vehicles: [], signs: mk({}), law: mk({}), yieldTx: mk({}) }).view(v)).toBe(v);
  });

  it("Ghép biển: đề, lời giải + tên biển; mã biển ở phương án giữ nguyên", () => {
    const q = STATIONS[0].questions[0];
    const v = qt.view(
      base({
        kind: "route_sign",
        prompt: q.prompt,
        options: [{ id: "a", text: q.answer, sign: q.answer }],
        answer: { choice: "a" },
        explanation: `${q.why} Biển ${q.answer}: ${QCVN41[q.answer as SignCode].name}.`,
        basis: { sign_code: q.answer },
      }),
    );
    expect(v.prompt).not.toMatch(VI);
    expect(v.explanation).not.toMatch(VI);
    expect(v.explanation).toContain(`Sign ${q.answer}:`);
    expect(v.options?.[0]).toEqual({ id: "a", text: q.answer, sign: q.answer });
    expect(v.answer).toEqual({ choice: "a" });
  });

  it("Biển → xe và xe → biển", () => {
    const v = qt.view(
      base({
        kind: "sign_vehicle",
        prompt: "Biển này CẤM xe nào đi vào?",
        options: [{ id: "a", text: "Xe tải", vehicle: "truck" }],
        explanation: `Biển P.106a: ${QCVN41["P.106a" as SignCode].name} – đáp án: Xe tải.`,
      }),
    );
    expect(v.prompt).toBe("Which vehicle does this sign BAN from entering?");
    expect(v.options?.[0].text).not.toMatch(VI);
    expect(v.explanation).not.toMatch(VI);
    const w = qt.view(base({ kind: "sign_vehicle", prompt: "Biển nào cấm xe tải đi vào?", scene: { type: "vehicle", vehicle: "truck", label: "Xe tải" } }));
    expect(w.prompt).toMatch(/^Which sign bans [a-z]/);
    expect(w.prompt).not.toMatch(VI);
    expect(qt.prompt("Biển nào cấm xe tải đi vào?")).toBe(w.prompt);
  });

  it("Sắp xếp xe ưu tiên: đề, phương án, lời giải, căn cứ", () => {
    const sql = readFileSync("supabase/migrations/045_quick_priority.sql", "utf8");
    const d = JSON.parse(sql.slice(sql.indexOf("$p27$") + 5, sql.lastIndexOf("$p27$"))) as { levels: { level: number; text: string }[] };
    const opts = d.levels.slice(0, 3).map((l, i) => ({ id: "abc"[i], text: l.text }));
    const v = qt.view(
      base({
        kind: "priority_order",
        prompt: QUICK_SQL_TEXTS[3],
        options: opts,
        explanation: `Thứ tự đi trước khi qua đường giao nhau theo Điều 27 khoản 2: ${d.levels
          .slice(0, 3)
          .map((l) => `mức ${l.level} – ${l.text}`)
          .join("; ")}.`,
        basis: { document: "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15", article: "Điều 27", clause: "khoản 2" },
      }),
    );
    expect([v.prompt, ...(v.options ?? []).map((o) => o.text), v.explanation, v.basis?.document, v.basis?.article, v.basis?.clause].join(" ")).not.toMatch(VI);
    expect(v.basis?.article).toBe("Article 27");
  });

  it("Tình huống 3D: đề, tiêu đề, tóm tắt, phương án, lời giải + bài học", () => {
    const s = SITUATIONS[0];
    const c = s.choices[0];
    const v = qt.view(
      base({
        kind: "situation_3d",
        prompt: s.question,
        options: s.choices.map((x) => ({ id: x.id, text: x.text })),
        explanation: `${c.explain} ${s.lesson}`,
        scene: { type: "situation", situation: s.id, seed: 1, title: s.title, brief: s.brief },
      }),
    );
    const sc = v.scene as { title: string; brief: string };
    expect([v.prompt, ...(v.options ?? []).map((o) => o.text), v.explanation, sc.title, sc.brief].join(" ")).not.toMatch(VI);
  });

  it("Xe nào đi trước (tự sinh): đề, phương án, lời giải, căn cứ", () => {
    let seed = 7;
    const items = generateYieldItems(20, null, () => (seed = (seed * 1103515245 + 12345) >>> 0));
    expect(items.length).toBe(20);
    for (const it of items) {
      const v = qt.view(
        base({
          kind: "yield_scene",
          prompt: it.content.prompt,
          options: it.content.options,
          scene: { type: "yield", scene: it.content.scene.scene },
          answer: it.answer,
          explanation: it.explanation,
          basis: { codes: it.basis.codes },
        }),
      );
      expect(v.prompt).not.toMatch(VI);
      for (const o of v.options ?? []) expect(o.text).not.toMatch(VI);
      expect(v.explanation).not.toMatch(VI);
      expect(v.answer).toEqual(it.answer);
    }
  });
});
