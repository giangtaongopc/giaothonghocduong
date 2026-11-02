// Tên + ý nghĩa biển (qcvn41.ts) do Claude chép từ ẢNH trang QCVN 41:2024. Không có lớp chữ thật để so từng chữ, nên
// so GẦN ĐÚNG với chữ OCR của đúng trang (Doc/Văn Bản luật/_text): mỗi câu phải khớp ≥ 85% theo từ (bỏ dấu, bỏ dấu
// câu) – bắt lỗi chép nhầm trang, sót / thừa cả cụm từ. Chữ đúng từng dấu vẫn phải thầy cô đối chiếu ảnh. Thiếu tệp
// OCR (chỉ có thư mục website) thì bỏ qua.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { QCVN41, QCVN41_ARTICLES, type Qcvn41Sign } from "./qcvn41";
import { drawSign, SHAPE_OF } from "./draw";

/** Trang OCR nhòe hẳn (chữ rác) – chỉ kiểm có mã biển; câu chữ PHẢI đối chiếu ảnh trang. */
const OCR_UNREADABLE = new Set([102, 106, 107, 108, 137, 142]);

const OCR = fileURLToPath(new URL("../../../Doc/Văn Bản luật/_text/QCVN41_2024_BGTVT_921296.txt", import.meta.url));

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Hai từ coi là một nếu lệch ≤ 1 ký tự (từ ≥ 6 ký tự: ≤ 2) – lỗi OCR hay gặp: mất "h" (ciều), "u" ↔ "ư"… */
function near(x: string, y: string): boolean {
  if (x === y) return true;
  const k = Math.max(x.length, y.length) >= 6 ? 2 : x.length >= 3 ? 1 : 0;
  if (k === 0 || Math.abs(x.length - y.length) > k) return false;
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length] <= k;
}

/** Tỉ lệ từ của câu xuất hiện theo đúng thứ tự trong đoạn chữ (dãy con chung dài nhất / số từ). */
function coverage(sentence: string, page: string): number {
  const a = plain(sentence).split(" ");
  const b = plain(page).split(" ");
  let best = 0;
  // cửa sổ trượt quanh từ đầu tiên khớp để không phải so cả trang
  for (let start = 0; start < b.length; start++) {
    if (!near(b[start], a[0]) && !near(b[start], a[1] ?? "")) continue;
    const win = b.slice(start, start + a.length + 12);
    const dp = new Array(win.length + 1).fill(0);
    for (const w of a) {
      let prev = 0;
      for (let j = 1; j <= win.length; j++) {
        const tmp = dp[j];
        dp[j] = near(w, win[j - 1]) ? prev + 1 : Math.max(dp[j], dp[j - 1]);
        prev = tmp;
      }
    }
    best = Math.max(best, dp[win.length] / a.length);
  }
  return best;
}

describe.skipIf(!existsSync(OCR))("biển QCVN 41 – tên và ý nghĩa khớp chữ OCR của đúng trang", () => {
  const text = existsSync(OCR) ? readFileSync(OCR, "utf8") : "";
  const pages = new Map<number, string>();
  const parts = text.split(/=== \[trang (\d+)\] ===/);
  for (let i = 1; i < parts.length; i += 2) pages.set(Number(parts[i]), parts[i + 1]);

  for (const s of Object.values(QCVN41) as Qcvn41Sign[]) {
    it(`${s.code}: tên + mã có ở trang ${s.page}`, () => {
      const p = pages.get(s.page) ?? "";
      // OCR hay đọc "I" thành "1", "l", "|", "/"
      const flat = plain(p.replace(/[1l|/](?=\.?\s?4\d\d)/g, "I")).replace(/ /g, "");
      const base = s.code.replace(/[a-z]$/, "");
      expect(flat, base).toContain(plain(base).replace(/ /g, ""));
      if (OCR_UNREADABLE.has(s.page)) return;
      expect(coverage(s.name, p), s.name).toBeGreaterThanOrEqual(0.85);
      for (const m of s.meaning ?? []) expect(coverage(m, p), m.slice(0, 50)).toBeGreaterThanOrEqual(0.85);
    });
  }
});

describe.skipIf(!existsSync(OCR))("mục QCVN 41 dùng làm căn cứ (đèn mũi tên…) – khớp chữ OCR của đúng trang", () => {
  const text = existsSync(OCR) ? readFileSync(OCR, "utf8") : "";
  const parts = text.split(/=== \[trang (\d+)\] ===/);
  const pages = new Map<number, string>();
  for (let i = 1; i < parts.length; i += 2) pages.set(Number(parts[i]), parts[i + 1]);
  for (const [ref, a] of Object.entries(QCVN41_ARTICLES)) {
    it(`mục ${ref} (trang ${a.page})`, () => {
      for (const l of a.lines) expect(coverage(l, pages.get(a.page) ?? ""), l.slice(0, 50)).toBeGreaterThanOrEqual(0.85);
    });
  }
});

describe("hình vẽ biển", () => {
  it("mọi biển trong danh mục đều có hình dạng + hàm vẽ (không ném lỗi trên canvas giả)", () => {
    const calls: string[] = [];
    const ctx = new Proxy(
      {},
      {
        get: (_t, k) => (k === "measureText" ? () => ({ width: 10 }) : typeof k === "string" ? (..._a: unknown[]) => void calls.push(k) : undefined),
        set: () => true,
      },
    ) as unknown as CanvasRenderingContext2D;
    for (const code of Object.keys(QCVN41) as (keyof typeof QCVN41)[]) {
      expect(SHAPE_OF[code], code).toBeDefined();
      calls.length = 0;
      drawSign(ctx, code, 256);
      expect(calls.length, code).toBeGreaterThan(3);
    }
  });
});
