import type { Viseme } from "./arkit";

/**
 * Khẩu hình tiếng Việt → viseme Oculus (TalkingHead không có tiếng Việt). Cùng dạng kết quả với `wordsToVisemes` của
 * TalkingHead (lipsync-*.mjs): { visemes, times, durations } theo đơn vị tương đối, nhân `UNIT_SEC` ra giây.
 * Tiếng Việt viết gần như theo âm → tách âm tiết: phụ âm đầu (kể cả ghép) + vần + phụ âm cuối. Dấu thanh không đổi khẩu hình.
 * Ước lượng hình môi, không phải ngữ âm học đầy đủ: ơ/â → E (môi không tròn), ư → I (môi dẹt), ô/o → O, u → U.
 */

export const UNIT_SEC = 0.085;

const ONSETS: [string, Viseme][] = [
  ["ngh", "kk"],
  ["ng", "kk"],
  ["nh", "nn"],
  ["ch", "CH"],
  ["tr", "CH"],
  ["th", "DD"],
  ["ph", "FF"],
  ["kh", "kk"],
  ["gh", "kk"],
  ["gi", "SS"],
  ["qu", "U"],
  ["b", "PP"],
  ["m", "PP"],
  ["p", "PP"],
  ["v", "FF"],
  ["f", "FF"],
  ["t", "DD"],
  ["đ", "DD"],
  ["d", "SS"],
  ["r", "RR"],
  ["s", "SS"],
  ["x", "SS"],
  ["c", "kk"],
  ["k", "kk"],
  ["q", "kk"],
  ["g", "kk"],
  ["h", "kk"],
  ["n", "nn"],
  ["l", "nn"],
  ["z", "SS"],
  ["j", "CH"],
  ["w", "U"],
];
const FINALS: [string, Viseme][] = [
  ["ng", "kk"],
  ["nh", "nn"],
  ["ch", "kk"],
  ["c", "kk"],
  ["t", "DD"],
  ["p", "PP"],
  ["m", "PP"],
  ["n", "nn"],
];
const VOWEL: Record<string, Viseme> = {
  a: "aa",
  ă: "aa",
  â: "E",
  e: "E",
  ê: "E",
  i: "I",
  y: "I",
  o: "O",
  ô: "O",
  ơ: "E",
  u: "U",
  ư: "I",
};
const DUR: Partial<Record<Viseme, number>> = {
  aa: 1.1,
  E: 1.0,
  I: 0.95,
  O: 1.1,
  U: 1.0,
  PP: 0.9,
  FF: 0.9,
  SS: 1.05,
  DD: 0.8,
  kk: 0.85,
  CH: 1.0,
  nn: 0.8,
  RR: 0.85,
};
const PAUSE: Record<string, number> = { " ": 0.6, ",": 3, ";": 3, ":": 3, ".": 5, "!": 5, "?": 5, "-": 0.5 };

/** Bỏ dấu thanh (huyền, sắc, hỏi, ngã, nặng), giữ ă â ê ô ơ ư đ. */
export function stripTones(s: string): string {
  return s.normalize("NFD").replace(/[̣̀́̃̉]/g, "").normalize("NFC");
}

const SO = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function numberWords(n: string): string {
  return [...n].map((d) => SO[Number(d)] ?? "").join(" ");
}

/** Một âm tiết → chuỗi viseme. */
export function syllableVisemes(syl: string): Viseme[] {
  let s = stripTones(syl.toLowerCase());
  if (s === "gi") return ["SS", "I"];
  const out: Viseme[] = [];
  for (const [p, v] of ONSETS) {
    if (s.startsWith(p) && s.length > p.length) {
      // "gi" + nguyên âm i (gì → gi) – vẫn là SS + I
      out.push(v);
      s = s.slice(p === "gi" && s[2] && !"aăâeêoôơuư".includes(s[2]) ? 1 : p.length);
      break;
    }
  }
  let fin: Viseme | null = null;
  for (const [p, v] of FINALS) {
    if (s.endsWith(p) && s.length > p.length) {
      fin = v;
      s = s.slice(0, -p.length);
      break;
    }
  }
  for (const ch of s) {
    const v = VOWEL[ch];
    if (v && out[out.length - 1] !== v) out.push(v);
  }
  if (fin) out.push(fin);
  return out;
}

export interface VisemeTrack {
  visemes: Viseme[];
  /** Thời điểm bắt đầu (giây). */
  times: number[];
  durations: number[];
  /** Chỉ số ký tự bắt đầu mỗi từ + thời điểm (để đồng bộ với sự kiện boundary của giọng đọc). */
  words: { char: number; time: number }[];
  total: number;
}

export function textToVisemes(text: string, rate = 1): VisemeTrack {
  const unit = UNIT_SEC / Math.max(0.3, rate);
  const src = text.replace(/\d+/g, (m) => numberWords(m));
  const track: VisemeTrack = { visemes: [], times: [], durations: [], words: [], total: 0 };
  let t = 0;
  const re = /[\p{L}]+|[^\p{L}]/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const tok = m[0];
    if (/\p{L}/u.test(tok)) {
      track.words.push({ char: m.index, time: t });
      for (const v of syllableVisemes(tok)) {
        const d = (DUR[v] ?? 1) * unit;
        track.visemes.push(v);
        track.times.push(t);
        track.durations.push(d);
        t += d;
      }
    } else t += (PAUSE[tok] ?? 0) * unit;
  }
  track.total = t;
  return track;
}
