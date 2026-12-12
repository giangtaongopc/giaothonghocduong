// Dịch chữ do Thuật toán E sinh ra (MT-015 GĐ2 đợt 8 – "Xe nào đi trước?", "Tự dựng ngã tư"). Câu hỏi, phương án và lời
// giải của máy nằm trong mã băm câu (yieldDigest) nên KHÔNG sửa câu chữ trong thuật toán: trang web dịch ở tầng hiển thị.
//  - Tên xe trong câu ("Xe con (A)") → tên dịch + chữ cái giữ nguyên.
//  - Lời giải: thay tên xe bằng {a}, {b}… theo thứ tự xuất hiện → tra mẫu câu trong từ điển "nhuongDuong" → điền tên dịch.
//  - Căn cứ: "Luật 36/2024/QH15 Điều 11 khoản 4 điểm b" → số hiệu dịch qua lawRef.
// Câu chưa có bản dịch tự hiện tiếng Việt (tx trả lại khoá đã điền).
import { useMemo } from "react";
import { useLang, type Lang } from "@/i18n";
import { lawRef, useTx, type Tx } from "@/i18n/tx";

const LETTER = "abcdefgh";
const MARK = "\u0000";

/** "{di} … {nhuong}" của bảng quy tắc → "{a} … {b}" theo thứ tự xuất hiện (cùng cách lời giải được chuẩn hoá). */
export function templateKey(text: string): string {
  const seen: string[] = [];
  return text.replace(/\{(\w+)\}/g, (_, v: string) => {
    if (!seen.includes(v)) seen.push(v);
    return `{${LETTER[seen.indexOf(v)]}}`;
  });
}

/** Thay tên xe trong một câu bằng dấu {a}, {b}… – trả về mẫu câu + tên xe theo thứ tự. */
export function splitNames(text: string, labels: readonly string[]): { key: string; names: string[] } {
  const sorted = [...new Set(labels)].filter(Boolean).sort((x, y) => y.length - x.length);
  let s = text;
  sorted.forEach((l, i) => (s = s.split(l).join(`${MARK}${i}${MARK}`)));
  const names: string[] = [];
  const key = s.replace(new RegExp(`${MARK}(\\d+)${MARK}`, "g"), (_, i: string) => {
    const l = sorted[Number(i)];
    if (!names.includes(l)) names.push(l);
    return `{${LETTER[names.indexOf(l)]}}`;
  });
  return { key, names };
}

const CYCLE = /^Các quy tắc tạo thành vòng lặp: (.*) – luật không đủ xác định\.$/;
export const CYCLE_KEY = "Các quy tắc tạo thành vòng lặp: {list} – luật không đủ xác định.";

/** Đổi tên xe khi hiển thị (nhận nhãn trong cảnh). */
export type Rename = (label: string) => string | undefined;

export function makeYieldText(tx: Tx, lang: Lang) {
  const cjk = lang === "zh" || lang === "ja";
  const comma = cjk ? "、" : ", ";
  const stop = cjk ? "。" : ".";
  /** "Xe con (A)" → "Car (A)"; "Xe con 2" → "Car 2". */
  const vehicle = (label: string) => {
    const m = label.match(/^(.*?)( \([A-H]\)| \d+)?$/);
    return m ? tx(m[1]) + (m[2] ?? "") : label;
  };
  const labelsOf = (scene: { vehicles: readonly { label: string }[] }) => scene.vehicles.map((v) => v.label);
  /**
   * Một dòng lời giải / lý do chờ. `rename`: trang tự gọi tên xe (vd. "bạn", "xe con bên trái bạn") thay tên trong cảnh –
   * trả undefined thì giữ tên dịch thường.
   */
  const line = (text: string, scene: { vehicles: readonly { label: string }[] }, rename?: Rename) => {
    const name = (l: string) => rename?.(l) ?? vehicle(l);
    const c = text.match(CYCLE);
    if (c) return tx(CYCLE_KEY, { list: c[1].split(" → ").map(name).join(" → ") });
    const { key, names } = splitNames(text, labelsOf(scene));
    return tx(key, Object.fromEntries(names.map((n, i) => [LETTER[i], name(n)])));
  };
  /** Chữ phương án ("Xe con (A) + Xe tải (B), Xe đạp (C)." / "Không xe nào."). */
  const option = (text: string, scene: { vehicles: readonly { label: string }[] }) => {
    if (text === "Không xe nào.") return tx(text);
    const { key, names } = splitNames(text, labelsOf(scene));
    const k = key.replace(/, /g, comma).replace(/\.$/, stop);
    return k.replace(/\{([a-h])\}/g, (_, x: string) => vehicle(names[LETTER.indexOf(x)]));
  };
  /** Danh sách tên xe ghép bằng dấu phẩy của thứ tiếng đang chọn. */
  const list = (labels: readonly string[], rename?: Rename) => labels.map((l) => rename?.(l) ?? vehicle(l)).join(comma);
  /** Tên căn cứ. */
  const basis = (label: string) => {
    let m = label.match(/^Luật 36\/2024\/QH15 (.*)$/);
    if (m) return tx("Luật 36/2024/QH15 {ref}", { ref: lawRef(m[1], tx) });
    m = label.match(/^QCVN 41:2024\/BGTVT biển số (.*)$/);
    if (m) return tx("QCVN 41:2024/BGTVT biển số {ref}", { ref: m[1] });
    m = label.match(/^QCVN 41:2024\/BGTVT mục (.*)$/);
    if (m) return tx("QCVN 41:2024/BGTVT mục {ref}", { ref: m[1] });
    return label;
  };
  return { tx, vehicle, line, option, list, basis, comma, stop };
}

export type YieldText = ReturnType<typeof makeYieldText>;

export function useYieldText(): YieldText {
  const tx = useTx("nhuongDuong");
  const lang = useLang();
  return useMemo(() => makeYieldText(tx, lang), [tx, lang]);
}
