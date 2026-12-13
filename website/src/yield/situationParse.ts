// "LUẬT CHẠY ĐƯỢC" GĐ4 – NGƯỜI DÙNG TỰ KỂ TÌNH HUỐNG. Đọc một đoạn tiếng Việt ("Em đi xe đạp điện đi thẳng, bên phải có xe
// máy đi thẳng, ngã tư không có đèn") → cấu hình cảnh của trang Tự dựng ngã tư. Thuần TS, tất định, KHÔNG gọi AI (bước
// sau): đọc theo từ khoá, bỏ dấu để gõ không dấu vẫn hiểu. Không đoán bừa: chỗ không hiểu được ghi vào `notes` để trang
// nói rõ "máy tạm hiểu là…", người dùng sửa tiếp trong Tự dựng ngã tư.
import type { Move, Officer, VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { armListOf, armOfRel, exitOfMove, meArmOf, type BuilderCfg, type Control, type Kind, type Rel, type VehCfg } from "./builderModel";

/** Bỏ dấu, chữ thường, gộp khoảng trắng. */
export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Từ khoá loại xe – cụm dài đứng trước để "xe đạp điện" không bị đọc thành "xe đạp". */
const KIND_WORDS: [RegExp, VehicleKind][] = [
  [/xe (cuu thuong|cap cuu)/, "xe-cuu-thuong"],
  [/xe (chua chay|cuu hoa)/, "xe-chua-chay"],
  [/xe (cong an|canh sat)/, "xe-cong-an"],
  [/xe quan su/, "xe-quan-su"],
  [/xe dap dien/, "xe-dap-dien"],
  [/xe may dien/, "xe-may-dien"],
  [/xe (gan may|50 ?cc|so 50)/, "xe-gan-may"],
  [/container|cong ten no/, "xe-container"],
  [/xe bon|xe xang dau/, "xe-bon"],
  [/xe (buyt|bus|buyt)/, "xe-buyt"],
  [/xe khach/, "xe-khach"],
  [/xe tai/, "xe-tai"],
  [/(xe (con|hoi|o to|oto|taxi)|\bo to\b|\boto\b|\btaxi\b)/, "xe-con"],
  [/(xe may|mo to|moto|xe mo to)/, "mo-to"],
  [/xich lo/, "xich-lo"],
  [/xe dap/, "xe-dap"],
];
// "con" (học sinh xưng với người lớn) – bỏ "xe con" trước khi dò
const ME = /\b(toi|minh|em|con|tao|ban)\b/;
const isMeWord = (f: string) => ME.test(f.replace(/xe con/g, ""));

export type NoteCode = "khong-thay-ban" | "bo-xe" | "qua-6-xe" | "khong-ro-xe" | "huong-khong-co";
export interface Note {
  code: NoteCode;
  /** Đoạn câu liên quan (nguyên văn người dùng gõ). */
  part?: string;
}
/** Một điều AI thấy trong hình / câu: mô tả ngắn (AI viết) + mã điều / khoản / điểm Luật 36 (web hiện nguyên văn từ danh mục). */
export interface Finding {
  what: string;
  laws: string[];
}
export interface ParseResult {
  cfg: BuilderCfg;
  /** Màu đèn "Bắc–Nam|Đông–Tây" khi có đèn (bạn đi trục Bắc–Nam). */
  lightKey?: string;
  notes: Note[];
  /** false = không phải câu hỏi xe nào đi trước (vd hình chụp người không đội mũ) → không dựng ngã tư. Mặc định true. */
  yieldScene?: boolean;
  /** AI tả cảnh (theo ngôn ngữ trang). */
  seen?: string;
  /** Điều luật liên quan AI chọn trong danh mục (supabase/functions/_shared/law36Rules.json). */
  findings?: Finding[];
  /** AI giải thích vì sao – có thể sai, trang ghi rõ. */
  explain?: string;
  /** AI hỏi lại khi chưa chắc (2–4 lựa chọn). */
  ask?: { question: string; options: string[] } | null;
}

function kindOf(f: string): VehicleKind | null {
  for (const [re, k] of KIND_WORDS) if (re.test(f)) return k;
  return null;
}
function moveOf(f: string): Move {
  if (/quay dau|quay lai/.test(f)) return "quay-dau";
  if (/(re|queo|qua) (tay |ben |phia )?trai/.test(f)) return "trai";
  if (/(re|queo|qua) (tay |ben |phia )?phai/.test(f)) return "phai";
  return "thang";
}
function relOf(f: string): Exclude<Rel, "ban"> | null {
  const g = f.replace(/(re|queo|qua) (tay |ben |phia )?(trai|phai)/g, "");
  if (/ben trai|phia trai|tay trai/.test(g)) return "trai";
  if (/ben phai|phia phai|tay phai/.test(g)) return "phai";
  if (/truoc mat|doi dien|nguoc chieu|dang truoc/.test(g)) return "truoc";
  if (/phia sau|sau lung|dang sau|ben sau/.test(g)) return "sau";
  return null;
}

export function parseSituation(text: string): ParseResult {
  const all = fold(text);
  const notes: Note[] = [];
  // nút giao
  const kind: Kind = /vong xuyen|bung binh|vong xoay/.test(all) ? "vong-xuyen" : /nga ba/.test(all) ? "nga-ba" : "nga-tu";
  // cách điều khiển + đèn
  let control: Control = "khong";
  let main: BuilderCfg["main"] = "bn";
  let meRoad: BuilderCfg["meRoad"] = "nhanh";
  let lightKey: string | undefined;
  const officer: { pose: Officer["pose"]; facing: string } = { pose: "b", facing: "nam" };
  if (kind === "vong-xuyen") control = /bien (bao )?vong xuyen|r ?\.? ?303|co bien/.test(all) ? "co-bien" : "khong-bien";
  else if (/canh sat|csgt|cong an dieu khien|nguoi dieu khien|chu cong an/.test(all)) {
    control = "nguoi";
    officer.pose = /gio (tay )?(thang dung|len cao|thang len)/.test(all) ? "a" : /(gio|dua) tay (ve )?phia truoc/.test(all) ? "c" : "b";
    officer.facing = /(quay|xoay) (mat )?(ngang|sang ben|ve ben)|nghieng/.test(all) ? "dong" : "nam";
  } else if (/den (bi )?(hu|tat|hong|mat dien|chop|nhap nhay)|mat dien|cup dien|den vang nhap nhay/.test(all)) {
    // đèn hư / tắt / vàng nhấp nháy: không có tín hiệu đèn điều khiển
    control = "khong";
  } else if (kind === "nga-tu" && /den (do|vang|xanh)/.test(all)) {
    control = "den";
    const c = all.match(/den (do|vang|xanh)/)![1];
    lightKey = c === "do" ? "do|xanh" : c === "vang" ? "vang|do" : "xanh|do";
  } else if (/bien (stop|dung lai)|bien r ?\.? ?122/.test(all)) control = "dung-lai";
  else if (/uu tien|duong chinh|duong nhanh|duong phu/.test(all)) {
    control = "uu-tien";
    const meOnMain = /(toi|minh|em|con) (dang )?(di|chay) (tren|o|tren) (duong (uu tien|chinh|lon))/.test(all);
    if (kind === "nga-ba") meRoad = meOnMain ? "chinh" : "nhanh";
    else main = meOnMain ? "bn" : "dt";
  }
  // từng xe: chia câu theo dấu câu và "còn", "và có", "có một"
  const parts = text
    .split(/[,.;\n]|\s(?:còn|và|với|thì|nhưng)\s/i)
    .map((p) => p.trim())
    .filter(Boolean);
  const veh: VehCfg[] = [];
  let me: VehCfg | null = null;
  const armList = armListOf(kind);
  const meArm = meArmOf(kind, meRoad);
  for (const p of parts) {
    const f = fold(p);
    const k = kindOf(f);
    const rel = relOf(f);
    const isMe = !rel && isMeWord(f) && !/\bco (mot |1 )?xe\b/.test(f);
    // đoạn chỉ có hướng đi ("con tính quẹo trái thì…") → hướng của bạn
    if (!k && !rel && me && me.move === "thang" && moveOf(f) !== "thang") {
      me = { kind: (me as VehCfg).kind, rel: "ban", move: moveOf(f) };
      continue;
    }
    if (!k && !isMe) continue;
    if (!k && me) continue;
    if (!k) {
      if (isMe && !me) me = { kind: "xe-dap-dien", rel: "ban", move: moveOf(f) };
      if (isMe) notes.push({ code: "khong-ro-xe", part: p });
      continue;
    }
    if (isMe && !me) {
      me = { kind: k, rel: "ban", move: moveOf(f) };
      continue;
    }
    if (!rel) {
      notes.push({ code: "bo-xe", part: p });
      continue;
    }
    veh.push({ kind: k, rel, move: moveOf(f) });
  }
  if (!me) {
    notes.push({ code: "khong-thay-ban" });
    me = { kind: "xe-dap-dien", rel: "ban", move: "thang" };
  }
  // hướng không có ở nút giao này (vd. ngã ba không có nhánh trước mặt) → bỏ, nói rõ
  const ok = (v: VehCfg) => {
    const from = armOfRel(armList, meArm, v.rel);
    return !!from && !!exitOfMove(armList, from, v.move);
  };
  if (!ok(me)) {
    notes.push({ code: "huong-khong-co" });
    me = { ...me, move: "thang" };
    if (!ok(me)) me = { ...me, move: (["phai", "trai"] as Move[]).find((m) => ok({ ...me!, move: m }))! };
  }
  const others = veh.filter((v) => {
    if (ok(v)) return true;
    notes.push({ code: "huong-khong-co" });
    return false;
  });
  if (others.length > 5) notes.push({ code: "qua-6-xe" });
  return { cfg: { kind, control, main, meRoad, officer, veh: [me, ...others.slice(0, 5)] }, lightKey, notes };
}

/** Câu mẫu gợi ý (cũng là ca kiểm thử). */
export const SITUATION_SAMPLES: readonly string[] = [
  "Em đi xe đạp điện đi thẳng qua ngã tư không có đèn, bên phải có một xe máy đi thẳng.",
  "Mình đi xe đạp tới ngã tư gặp đèn đỏ, bên trái có ô tô đi thẳng.",
  "Em chạy xe máy điện rẽ trái, trước mặt có xe tải đi thẳng.",
  "Em đi trên đường nhánh có biển ưu tiên, bên trái có xe con đi thẳng trên đường chính.",
  "Em đi xe đạp vào vòng xuyến có biển, bên trái có xe buýt đi thẳng.",
  "Em đi xe đạp đi thẳng thì nghe còi, bên trái có xe cứu thương đi tới.",
];

/** Tên nút giao, lời ghi chú (tiếng Việt – dịch ở từ điển nhuongDuong). */
export const KIND_NAME = { "nga-tu": "Ngã tư", "nga-ba": "Ngã ba", "vong-xuyen": "Vòng xuyến" } as const;
export const NOTE: Record<NoteCode, string> = {
  "khong-thay-ban": 'Máy chưa thấy bạn đi xe gì – tạm cho bạn đi xe đạp điện, đi thẳng. Hãy kể thêm, vd. "Em đi xe đạp…".',
  "bo-xe": 'Chưa rõ xe này ở phía nào so với bạn nên máy bỏ qua: "{part}". Hãy thêm "bên trái", "bên phải", "trước mặt" hoặc "phía sau".',
  "khong-ro-xe": 'Chưa rõ bạn đi xe gì trong đoạn "{part}" – tạm cho là xe đạp điện.',
  "huong-khong-co": "Có xe đi hướng không có ở nút giao này (vd. ngã ba không có nhánh trước mặt) – máy đã bỏ hoặc đổi hướng xe đó.",
  "qua-6-xe": "Mỗi tình huống tối đa 6 xe – máy chỉ lấy 6 xe đầu.",
};

// ---- KẾT QUẢ AI (Edge Function situation-ai) → cảnh ----
/** Dạng mã điều / khoản / điểm (D14_K3, D14_K6_DD, D22_DAN…) – trang còn kiểm mã có trong danh mục trước khi hiện. */
const RULE_ID = /^D\d+_(DAN|K\d+A?(_([A-Z]|DD))?)$/;
type AiKind = VehicleKind;
/** Dữ liệu AI trả về (khuôn cố định ở máy chủ). */
export interface AiSituation {
  junction: Kind;
  control: Control;
  light: "do" | "vang" | "xanh" | "khong";
  priority: "duong-ban" | "duong-cat-ngang" | "khong-ro";
  officer: { pose: "a" | "b" | "c" | "khong"; facing: "ve-phia-ban" | "ngang" | "khong-ro" };
  me: { kind: AiKind; move: Move; known: boolean };
  others: { kind: AiKind; rel: Exclude<Rel, "ban">; move: Move }[];
  yieldScene?: boolean;
  seen?: string;
  findings?: { what: string; who?: string; laws: string[] }[];
  explain?: string;
  ask?: { question: string; options: string[] } | null;
}

/**
 * Đổi kết quả AI thành cấu hình Tự dựng ngã tư – KIỂM LẠI từng trường (không tin máy chủ / AI): giá trị lạ → bỏ, cách
 * điều khiển không có ở loại nút giao đó → "không có báo hiệu", hướng không có ở nút giao → bỏ xe / đổi hướng (ghi chú).
 */
export function fromAi(ai: AiSituation): ParseResult {
  const notes: Note[] = [];
  const kind: Kind = (["nga-tu", "nga-ba", "vong-xuyen"] as const).includes(ai.junction) ? ai.junction : "nga-tu";
  const KIND_OK = (k: unknown): k is VehicleKind => KIND_WORDS.some(([, v]) => v === k) || k === "xe-gan-may";
  const MOVE_OK = (m: unknown): m is Move => m === "thang" || m === "trai" || m === "phai" || m === "quay-dau";
  let control: Control = ai.control;
  let lightKey: string | undefined;
  if (kind === "vong-xuyen") control = control === "co-bien" ? "co-bien" : "khong-bien";
  else if (control === "co-bien" || control === "khong-bien") control = "khong";
  if (control === "den") {
    if (kind !== "nga-tu" || ai.light === "khong") control = "khong";
    else lightKey = ai.light === "do" ? "do|xanh" : ai.light === "vang" ? "vang|do" : "xanh|do";
  }
  if (!["khong", "den", "uu-tien", "dung-lai", "nguoi", "co-bien", "khong-bien"].includes(control)) control = "khong";
  const meRoad: BuilderCfg["meRoad"] = kind === "nga-ba" && ai.priority === "duong-ban" ? "chinh" : "nhanh";
  const main: BuilderCfg["main"] = kind === "nga-tu" && ai.priority === "duong-cat-ngang" ? "dt" : "bn";
  const officer = {
    pose: (["a", "b", "c"].includes(ai.officer?.pose) ? ai.officer.pose : "b") as Officer["pose"],
    facing: ai.officer?.facing === "ngang" ? "dong" : "nam",
  };
  if (control === "nguoi" && ai.officer?.pose === "khong") control = "khong";
  let me: VehCfg = { kind: KIND_OK(ai.me?.kind) ? ai.me.kind : "xe-dap-dien", rel: "ban", move: MOVE_OK(ai.me?.move) ? ai.me.move : "thang" };
  const yieldScene = ai.yieldScene !== false;
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const findings: Finding[] = [];
  for (const f of Array.isArray(ai.findings) ? ai.findings : []) {
    const laws = [...new Set((Array.isArray(f?.laws) ? f.laws : []).filter((id) => typeof id === "string" && RULE_ID.test(id)))].slice(0, 3);
    const what = str(f?.what, 160);
    if (what && laws.length) findings.push({ what, laws });
  }
  const opts = (Array.isArray(ai.ask?.options) ? ai.ask.options : [])
    .map((o) => str(o, 40))
    .filter(Boolean)
    .slice(0, 4);
  const ask = str(ai.ask?.question, 160) && opts.length >= 2 ? { question: str(ai.ask?.question, 160), options: opts } : null;
  if (!ai.me?.known && yieldScene) notes.push({ code: "khong-thay-ban" });
  const armList = armListOf(kind);
  const meArm = meArmOf(kind, meRoad);
  const ok = (v: VehCfg) => {
    const from = armOfRel(armList, meArm, v.rel);
    return !!from && !!exitOfMove(armList, from, v.move);
  };
  if (!ok(me)) {
    notes.push({ code: "huong-khong-co" });
    me = { ...me, move: (["thang", "phai", "trai"] as Move[]).find((m) => ok({ ...me, move: m }))! };
  }
  const others: VehCfg[] = [];
  for (const o of Array.isArray(ai.others) ? ai.others : []) {
    if (!KIND_OK(o?.kind) || !MOVE_OK(o?.move) || !["trai", "phai", "truoc", "sau"].includes(o?.rel)) continue;
    const v: VehCfg = { kind: o.kind, rel: o.rel, move: o.move };
    if (ok(v)) others.push(v);
    else notes.push({ code: "huong-khong-co" });
  }
  if (others.length > 5) notes.push({ code: "qua-6-xe" });
  return {
    cfg: { kind, control, main, meRoad, officer, veh: [me, ...others.slice(0, 5)] },
    lightKey,
    notes,
    yieldScene,
    seen: str(ai.seen, 400),
    findings: findings.slice(0, 4),
    explain: str(ai.explain, 700),
    ask,
  };
}
