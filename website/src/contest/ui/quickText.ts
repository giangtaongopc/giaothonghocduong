// Dịch nội dung câu Chơi nhanh do MÁY CHỦ gửi xuống (MT-015 GĐ3 đợt 2). Câu tự sinh ở máy chủ (SQL 043–045, Edge Function
// quick-room) ghép từ nội dung học tập đã có từ điển: Con đường đến trường (duongDen), tên biển (bienBao), tên xe (nhanBietXe),
// Tình huống trên đường (tinhHuong), Xe nào đi trước (nhuongDuong), Điều 27 Luật 36 (choiNhanh). Trang web dịch ở tầng hiển
// thị – KHÔNG đổi dữ liệu máy chủ, mã phương án hay đáp án nên chấm điểm không bị ảnh hưởng.
//  - Mẫu câu SQL ghép chuỗi ("Biển P.106a: … – đáp án: …") → tách phần, dịch từng phần, ghép lại theo mẫu đã dịch.
//  - Lời giải nối nhiều câu → tách theo dấu chấm, dịch từng câu tra được.
//  - Câu của kho đề (bộ 600 câu, câu thầy cô soạn) không có trong từ điển → giữ nguyên tiếng Việt.
import { useMemo } from "react";
import { useLang, type Lang } from "@/i18n";
import { lawRef, useTx, type Tx } from "@/i18n/tx";
import { makeYieldText, splitNames } from "@/yield/yieldText";
import type { OptionItem, QuickScene, RoundView } from "../types";

/** Câu cố định trong SQL 043 / 045 (test quickText.test.ts đối chiếu với tệp migration). */
export const QUICK_SQL_TEXTS = [
  "Xe nào dừng đón, trả khách ở chỗ có biển này?",
  "Biển này KHÔNG cấm xe nào?",
  "Biển này CẤM xe nào đi vào?",
  "Các xe ưu tiên sau cùng tới một nơi giao nhau. Sắp xếp theo thứ tự được đi trước (trên cùng = đi trước nhất).",
  "Các xe ưu tiên sau cùng tới một nơi giao nhau. Xe nào được đi trước nhất?",
  "Ghép mỗi nhóm xe ưu tiên với màu đèn nhấp nháy của nhóm đó.",
  "Màu tín hiệu đèn ưu tiên theo Điều 27 khoản 3.",
] as const;

interface Dicts {
  /** choiNhanh */
  tx: Tx;
  /** các khu vực nội dung, tra lần lượt */
  areas: readonly Tx[];
  vehicles: readonly Tx[];
  signs: Tx;
  law: Tx;
  yieldTx: Tx;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function makeQuickText(lang: Lang, d: Dicts) {
  const { tx } = d;
  const cjk = lang === "zh" || lang === "ja";
  const yt = makeYieldText(d.yieldTx, lang);
  const hit = (t: Tx, s: string) => {
    const r = t(s);
    return r !== s ? r : null;
  };
  /** Tra một câu ở mọi khu vực; không có → null. */
  const find = (s: string): string | null => {
    for (const t of [tx, ...d.areas]) {
      const r = hit(t, s);
      if (r !== null) return r;
    }
    return null;
  };
  const word = (s: string) => find(s) ?? s;
  const vehicle = (name: string) => {
    for (const t of d.vehicles) {
      const r = hit(t, name);
      if (r !== null) return r;
    }
    return name;
  };
  const sign = (label: string) => {
    const w = label.match(/^Đường thủy – (.+)$/);
    if (w) return tx("Đường thủy – {ten}", { ten: hit(d.signs, w[1]) ?? w[1] });
    return hit(d.signs, label) ?? word(label);
  };

  /** Tách câu theo dấu chấm / chấm than / chấm hỏi, dịch được câu nào dịch câu đó (chọn cách tách dịch được nhiều chữ nhất). */
  const sentences = (s: string, f: (p: string) => string | null): string => {
    const whole = f(s);
    if (whole !== null) return whole;
    const cuts = [0];
    for (const m of s.matchAll(/[.!?]\s+/g)) cuts.push((m.index ?? 0) + m[0].length);
    cuts.push(s.length);
    if (cuts.length > 40) return s;
    const best: { score: number; out: string[] }[] = [{ score: 0, out: [] }];
    for (let j = 1; j < cuts.length; j++) {
      let pick = { score: -1, out: [] as string[] };
      for (let i = 0; i < j; i++) {
        const p = s.slice(cuts[i], cuts[j]).trim();
        const r = f(p);
        const score = best[i].score + (r !== null ? p.length : 0);
        if (score > pick.score) pick = { score, out: [...best[i].out, r ?? p] };
      }
      best.push(pick);
    }
    const end = best[cuts.length - 1];
    return end.score > 0 ? end.out.join(cjk ? "" : " ") : s;
  };

  const prompt = (s: string | null | undefined, view?: RoundView): string | null | undefined => {
    if (!s) return s;
    if (view?.kind === "yield_scene") return hit(d.yieldTx, s) ?? s;
    const direct = find(s);
    if (direct !== null) return direct;
    const m = s.match(/^Biển nào cấm (.+) đi vào\?$/);
    if (m) {
      const sc = view?.scene;
      const name = vehicle(sc?.type === "vehicle" ? sc.label : cap(m[1]));
      return tx("Biển nào cấm {xe} đi vào?", { xe: lang === "en" ? name.charAt(0).toLowerCase() + name.slice(1) : name });
    }
    return sentences(s, find);
  };

  const yieldScene = (view: RoundView) => (view.scene?.type === "yield" ? (view.scene.scene as { vehicles: readonly { label: string }[] }) : null);

  const option = (o: OptionItem, view: RoundView): OptionItem => {
    if (o.sign) return o; // chữ = mã biển
    const ys = yieldScene(view);
    if (ys) return { ...o, text: yt.option(o.text, ys) };
    if (o.vehicle) return { ...o, text: vehicle(o.text) };
    return { ...o, text: word(o.text) };
  };

  const explanation = (s: string | null | undefined, view: RoundView): string | null | undefined => {
    if (!s) return s;
    const ys = yieldScene(view);
    if (ys) {
      // chỉ nhận câu có mẫu trong từ điển (thay tên xe thôi chưa phải đã dịch)
      const labels = ys.vehicles.map((x) => x.label);
      return sentences(s, (p) =>
        p.startsWith("Các quy tắc tạo thành vòng lặp: ") || hit(d.yieldTx, splitNames(p, labels).key) !== null ? yt.line(p, ys) : null,
      );
    }
    const direct = find(s);
    if (direct !== null) return direct;
    let m = s.match(/^Biển ([^\s:]+): (.+) – đáp án: (.+)\.$/);
    if (m) return tx("Biển {so}: {ten} – đáp án: {xe}.", { so: m[1], ten: sign(m[2]), xe: vehicle(m[3]) });
    m = s.match(/^Biển ([^\s:]+): (.+)\.$/);
    if (m) return tx("Biển {so}: {ten}.", { so: m[1], ten: sign(m[2]) });
    // Ghép biển: lời giải của câu + " Biển <mã>: <tên biển>."
    m = s.match(/^(.*) Biển ([^\s:]+): (.+)\.$/s);
    if (m) return `${sentences(m[1], find)}${cjk ? "" : " "}${tx("Biển {so}: {ten}.", { so: m[2], ten: sign(m[3]) })}`;
    m = s.match(/^Thứ tự đi trước khi qua đường giao nhau theo Điều 27 khoản 2: (.+)\.$/s);
    if (m) {
      const parts = m[1].split("; ").map((x) => {
        const l = x.match(/^mức (\d+) – (.+)$/s);
        return l ? tx("mức {n} – {xe}", { n: l[1], xe: word(l[2]) }) : word(x);
      });
      return tx("Thứ tự đi trước khi qua đường giao nhau theo Điều 27 khoản 2: {ds}.", { ds: parts.join(cjk ? "；" : "; ") });
    }
    m = s.match(/^Theo Điều 27 khoản 2, xe ở điểm trên được đi trước: (.+)\.$/s);
    if (m) return tx("Theo Điều 27 khoản 2, xe ở điểm trên được đi trước: {xe}.", { xe: word(m[1]) });
    return sentences(s, find);
  };

  const scene = (sc: QuickScene | null | undefined): QuickScene | null | undefined => {
    if (!sc) return sc;
    if (sc.type === "situation") return { ...sc, title: word(sc.title), brief: sentences(sc.brief, find) };
    if (sc.type === "vehicle") return { ...sc, label: vehicle(sc.label) };
    return sc;
  };

  const basis = (b: RoundView["basis"]): RoundView["basis"] => {
    if (!b) return b;
    return {
      ...b,
      ...(b.document ? { document: word(b.document) } : {}),
      ...(b.article ? { article: lawRef(b.article, d.law) } : {}),
      ...(b.clause ? { clause: lawRef(b.clause, d.law) } : {}),
      ...(b.codes ? { codes: b.codes.map((c) => ({ ...c, label: yt.basis(c.label) })) } : {}),
    };
  };

  /** Câu hiển thị đã dịch (giữ nguyên mã câu, mã phương án, đáp án). */
  const view = (v: RoundView): RoundView => {
    if (lang === "vi") return v;
    return {
      ...v,
      prompt: prompt(v.prompt, v),
      options: v.options?.map((o) => option(o, v)) ?? v.options,
      explanation: explanation(v.explanation, v),
      scene: scene(v.scene),
      basis: basis(v.basis),
    };
  };

  return { view, prompt: (s: string) => (lang === "vi" ? s : (prompt(s) ?? s)) };
}

export type QuickText = ReturnType<typeof makeQuickText>;

/** Bộ dịch câu Chơi nhanh cho thứ tiếng đang chọn (tải từ điển các khu vực nội dung khi cần). */
export function useQuickText(): QuickText {
  const lang = useLang();
  const tx = useTx("choiNhanh");
  const duong = useTx("duongDen");
  const bien = useTx("bienBao");
  const xe = useTx("nhanBietXe");
  const tinh = useTx("tinhHuong");
  const nhuong = useTx("nhuongDuong");
  const luat = useTx("luat36");
  return useMemo(
    () => makeQuickText(lang, { tx, areas: [duong, tinh, nhuong, xe, bien, luat], vehicles: [xe, nhuong], signs: bien, law: luat, yieldTx: nhuong }),
    [lang, tx, duong, bien, xe, tinh, nhuong, luat],
  );
}
