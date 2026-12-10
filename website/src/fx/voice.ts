// LỜI ĐỌC (GĐ5 bản sắc giao thông): nút "Đọc to" ở tình huống, câu hỏi ôn tập / chơi nhanh tự luyện, bài kiến thức.
//   * Dùng giọng CÓ SẴN trên máy (Web Speech API) – miễn phí, không tệp âm thanh, không lo giấy phép.
//     Đọc bằng giọng của thứ tiếng đang hiển thị (MT-015: chữ đã dịch thì đọc giọng thứ tiếng đó, mặc định tiếng Việt).
//     Máy không có giọng thứ tiếng đó → không đọc (báo nhẹ cho em), chữ vẫn hiện như cũ.
//   * Chỉ đọc khi em BẤM nút (không tự đọc). Bật / tắt nút trên toàn web + tốc độ đọc do quản trị chỉnh (fx_settings,
//     SQL 068: voice, voiceRate).
//   * Câu dài được cắt theo câu (Chrome hay ngắt giữa chừng lời đọc dài quá ~15 giây).
import { useSyncExternalStore } from "react";
import { getFxSettings } from "./store";

const voices = new Map<string, SpeechSynthesisVoice | null>();
let speakingKey: string | null = null;
let run = 0;
const subs = new Set<() => void>();

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

/** Giọng của một thứ tiếng (mã 2 chữ: vi, en, zh, ja, ko) – ưu tiên giọng chạy trên máy (đọc ngay, không cần mạng). */
function pick(lang = "vi"): SpeechSynthesisVoice | null {
  if (!supported()) return null;
  try {
    const all = window.speechSynthesis.getVoices();
    const list = all.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith(lang));
    const v = list.find((x) => x.localService) ?? list[0] ?? null;
    voices.set(lang, v);
    return v;
  } catch {
    voices.set(lang, null);
    return null;
  }
}

const voiceFor = (lang: string) => voices.get(lang) ?? pick(lang);

if (supported()) {
  pick();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => voices.clear());
}

function setKey(k: string | null) {
  if (speakingKey === k) return;
  speakingKey = k;
  for (const f of subs) f();
}

/** Trình duyệt có đọc được không (chưa chắc có giọng tiếng Việt). */
export const canSpeak = supported;

/** Máy có giọng đọc của thứ tiếng này không (mặc định tiếng Việt). */
export function hasVoice(lang = "vi"): boolean {
  return voiceFor(lang) !== null;
}

/** Máy có giọng đọc tiếng Việt không. */
export const hasVietnameseVoice = () => hasVoice("vi");

/** Nút "Đọc to" có được hiện không (quản trị tắt / trình duyệt không hỗ trợ → ẩn). */
export const voiceEnabled = () => supported() && getFxSettings().voice;

/** Đổi chữ trên màn hình thành chữ dễ đọc: bỏ ký hiệu, đọc đơn vị, viết tắt văn bản luật (đơn vị, viết tắt: chỉ tiếng Việt). */
export function speechText(s: string, lang = "vi"): string {
  const base = s
    // ký hiệu trang trí / biểu tượng cảm xúc
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, " ")
    .replace(/[*_#`>|~]+/g, " ")
    .replace(/→|⇒/g, ", ")
    .replace(/[•·–—]/g, ", ");
  if (lang !== "vi")
    return base
      .replace(/\s+/g, " ")
      .replace(/\s+([,.!?;:])/g, "$1")
      .replace(/([,.!?;:])(?:\s*,)+/g, "$1")
      .trim();
  return (
    base
      // đơn vị (chỉ khi đứng riêng – "2 mũ" không thành "2 mét ũ")
      .replace(/(\d)\s*km\/h(?![\p{L}\d])/giu, "$1 ki-lô-mét một giờ")
      .replace(/(\d)\s*m\/s(?![\p{L}\d])/giu, "$1 mét một giây")
      .replace(/(\d)\s*km(?![\p{L}\d])/giu, "$1 ki-lô-mét")
      .replace(/(\d)\s*cm(?![\p{L}\d])/giu, "$1 xăng-ti-mét")
      .replace(/(\d)\s*m(?![\p{L}\d])/gu, "$1 mét")
      .replace(/(\d)\s*%/g, "$1 phần trăm")
      // số thập phân kiểu Việt Nam 3,5 → "3 phẩy 5"
      .replace(/(\d),(\d)/g, "$1 phẩy $2")
      // viết tắt (chỉ khi đứng riêng)
      .replace(/(?<![\p{L}\d])NĐ-CP(?![\p{L}\d])/gu, "Nghị định Chính phủ")
      .replace(/(?<![\p{L}\d])NĐ(?![\p{L}\d])/gu, "Nghị định")
      .replace(/(?<![\p{L}\d])QCVN(?![\p{L}\d])/gu, "Quy chuẩn Việt Nam")
      .replace(/(?<![\p{L}\d])TCVN(?![\p{L}\d])/gu, "Tiêu chuẩn Việt Nam")
      .replace(/(?<![\p{L}\d])QH(\d+)(?![\p{L}\d])/gu, "Quốc hội khoá $1")
      .replace(/(?<![\p{L}\d])Đ\.?\s?(\d+)(?![\p{L}\d])/gu, "Điều $1")
      .replace(/(?<![\p{L}\d])CSGT(?![\p{L}\d])/gu, "cảnh sát giao thông")
      .replace(/(?<![\p{L}\d])ATGT(?![\p{L}\d])/gu, "an toàn giao thông")
      // chữ viết hoa để nhấn mạnh ("KHÔNG", "BẮT BUỘC") → chữ thường, kẻo máy đánh vần từng chữ cái
      .replace(/(?<![\p{L}\d])\p{Lu}{4,}(?![\p{L}\d])/gu, (w) => (/[AĂÂEÊIOÔƠUƯYÀ-ỹ]/iu.test(w) ? w.toLowerCase() : w))
      .replace(/(?<![\p{L}\d])(\p{Lu}{2,3})(?![\p{L}\d])/gu, (w) => (/[À-ỹĂÂÊÔƠƯĐ]/u.test(w) ? w.toLowerCase() : w))
      .replace(/\s+/g, " ")
      .replace(/\s+([,.!?;:])/g, "$1")
      .replace(/([,.!?;:])(?:\s*,)+/g, "$1")
      .trim()
  );
}

/** Cắt thành từng đoạn ngắn theo câu (mỗi đoạn ≤ max ký tự) để đọc không bị ngắt. */
export function splitSpeech(s: string, max = 180): string[] {
  const out: string[] = [];
  const sentences = s.match(/[^.!?;:\n]+[.!?;:]*/g) ?? [s];
  let cur = "";
  const push = () => {
    if (cur.trim()) out.push(cur.trim());
    cur = "";
  };
  for (const raw of sentences) {
    const t = raw.trim();
    if (!t) continue;
    if (t.length > max) {
      push();
      // câu quá dài: cắt theo dấu phẩy, rồi theo từ
      let part = "";
      for (const w of t.split(/(?<=,)\s+|\s+/)) {
        if ((part + " " + w).trim().length > max) {
          if (part) out.push(part.trim());
          part = w;
        } else part = (part + " " + w).trim();
      }
      if (part) out.push(part.trim());
      continue;
    }
    if ((cur + " " + t).trim().length > max) push();
    cur = (cur + " " + t).trim();
  }
  push();
  return out;
}

/** Đọc một đoạn chữ bằng giọng thứ tiếng `lang`. `key` để nút biết mình đang đọc. Trả false nếu máy không có giọng đó. */
export function speak(text: string, key = "voice", lang = "vi"): boolean {
  if (!supported()) return false;
  const voice = voiceFor(lang);
  if (!voice) return false;
  const parts = splitSpeech(speechText(text, lang));
  if (!parts.length) return false;
  const st = getFxSettings();
  const my = ++run;
  try {
    window.speechSynthesis.cancel();
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = st.voiceRate;
      u.volume = Math.max(0.2, st.master);
      if (i === parts.length - 1) {
        u.onend = () => my === run && setKey(null);
      }
      u.onerror = () => my === run && setKey(null);
      window.speechSynthesis.speak(u);
    });
    setKey(key);
    return true;
  } catch {
    setKey(null);
    return false;
  }
}

/** Dừng đọc. Có `key` thì chỉ dừng khi đúng nút đó đang đọc. */
export function stopSpeech(key?: string): void {
  if (key !== undefined && speakingKey !== key) return;
  run++;
  setKey(null);
  try {
    if (supported()) window.speechSynthesis.cancel();
  } catch {
    /* không bắt buộc */
  }
}

/** Nút có `key` đang đọc không. */
export function useSpeaking(key: string): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => speakingKey === key,
    () => false,
  );
}

/** Câu hỏi kèm các đáp án để đọc: "Câu hỏi. Đáp án A: … . Đáp án B: …" (`option`: mẫu "Đáp án {x}" theo thứ tiếng). */
export function withChoices(question: string, choices: readonly string[], option = "Đáp án {x}"): string {
  const q = question.trim().replace(/[.?!:。？！]*$/, (m) => m || ".");
  return [q, ...choices.map((c, i) => `${option.replace("{x}", String.fromCharCode(65 + i))}: ${c.trim().replace(/[.!?。！？]*$/, "")}.`)].join(" ");
}
