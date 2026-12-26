// Phần dùng chung để tách văn bản luật thành chương – điều – khoản – điểm (gen_van_ban_luat.ts, ghep_nd238.ts, tach_qcvn41.ts).
import { cleanLawText, type Khoi, type OBang } from "./law_docx.ts";
import type { Chuong, Dieu, Doan, VanBan } from "../src/vanBanLuat/types.ts";

export const KHOAN = /^(\d+[a-zđ]?)\.(?:\[\d+\])* ?/;
export const DIEM = /^([a-zđ]\d?)\)(?:\[\d+\])* ?/;
export const slugChu = (s: string) => s.replace("đ", "dd");
export const boChuThich = (s: string) => s.replace(/\[\d+\]/g, "");

/** Đoạn bảng: chữ các ô nối lại để tìm kiếm. */
export const doanBang = (bang: OBang[][]): Doan => ({
  c: "b",
  t: bang.map((h) => h.map((o) => (typeof o === "string" ? o : o.t)).join(" | ")).join("; "),
  bang,
});

/** Theo dõi khối trong ngoặc kép “…” (nội dung sửa luật khác): trong đó "Điều 5.", "1.", "a)" không phải của văn bản đang tách. */
export function trongNgoac() {
  let mo = false;
  return (t: string) => {
    if (/^“/.test(t)) mo = true;
    const o = mo;
    if (/”[.;]*$/.test(t)) mo = false;
    return o;
  };
}

/** Các đoạn của một điều → khoản / điểm có neo. */
export function tachDoan(idDieu: string, dong: readonly Khoi[]): Doan[] {
  let khoan = "";
  const co = new Set<string>();
  const ngoac = trongNgoac();
  return dong.map((t): Doan => {
    if (typeof t !== "string") return doanBang(t);
    if (ngoac(t)) return { c: "p", t };
    const k = t.match(KHOAN);
    const d = t.match(DIEM);
    if (k) khoan = `${idDieu}-khoan-${slugChu(k[1])}`;
    const id = k ? khoan : d ? `${khoan || idDieu}-diem-${slugChu(d[1])}` : undefined;
    if (id && co.has(id)) throw new Error(`Trùng neo ${id}: ${t.slice(0, 60)}`);
    if (id) co.add(id);
    return { c: k ? "k" : d ? "d" : "p", ...(id && { id }), t };
  });
}

export function tachVanBan(slug: string, paras: readonly Khoi[]): VanBan {
  const chuong: Chuong[] = [];
  let tenChuong = "";
  let dieu: { so: string; ten: string; dong: Khoi[] } | undefined;
  let cho: "chuong" | "muc" | undefined; // dòng kế tiếp là tên chương / mục
  const dong = () => {
    if (!dieu) return;
    const id = `dieu-${slugChu(dieu.so)}`;
    chuong.at(-1)!.dieu.push({ so: dieu.so, id, ten: dieu.ten, doan: tachDoan(id, dieu.dong) });
    dieu = undefined;
  };
  const ngoac = trongNgoac();
  for (const p of paras) {
    if (typeof p !== "string" && /Nơi nhận|XÁC THỰC VĂN BẢN/.test(doanBang(p).t)) break; // khung ký tên
    if (typeof p !== "string" || (dieu && ngoac(p))) {
      dieu?.dong.push(p);
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = p.match(/^(Chương [IVXLC]+[a-z]?)((?:\[\d+\])*)[.:]?\s*(.*)$/))) {
      dong();
      tenChuong = m[1];
      chuong.push({ id: tenChuong.toLowerCase().replace("chương ", "chuong-"), so: tenChuong, ten: m[3] + m[2], dieu: [] });
      cho = m[3] ? undefined : "chuong";
    } else if (chuong.length && (m = p.match(/^(Mục \d+[a-z]?)[.:]?\s*(.*)$/i)) && !/^Mục \d+ /.test(p.replace(/^Mục \d+[.:]/i, ""))) {
      dong();
      const muc = m[1].replace(/^MỤC/, "Mục");
      const truoc = chuong.at(-1)!;
      const id = `${tenChuong.toLowerCase().replace("chương ", "chuong-")}-${muc.toLowerCase().replace("mục ", "muc-")}`;
      chuong.push({ id, so: `${tenChuong} – ${muc}`, ten: m[2], dieu: [] });
      if (!truoc.dieu.length && truoc.so === tenChuong) chuong.at(-1)!.ten = m[2];
      cho = m[2] ? undefined : "muc";
    } else if (chuong.length && (m = p.match(/^Điều (\d+[a-zđ]?)\.\s*(.*)$/))) {
      dong();
      cho = undefined;
      dieu = { so: m[1], ten: m[2], dong: [] };
    } else if (cho && !dieu) {
      const c = chuong.at(-1)!;
      c.ten = cleanLawText(`${c.ten} ${p}`);
    } else if (dieu) {
      // phần ký tên cuối văn bản
      if (/^(Luật này (đã )?được Quốc hội|VĂN PHÒNG QUỐC HỘI|TM\. CHÍNH PHỦ|XÁC THỰC VĂN BẢN|CHỦ (TỊCH|NHIỆM)|Nơi nhận)/.test(p)) break;
      dieu.dong.push(p);
    }
  }
  dong();
  return { slug, chuong };
}

export const timDieu = (vb: VanBan, so: string): Dieu => {
  const d = vb.chuong.flatMap((c) => c.dieu).find((x) => x.so === so);
  if (!d) throw new Error(`Không thấy Điều ${so}`);
  return d;
};

/** Chú thích [1], [2]… đặt ở cuối văn bản hợp nhất. */
export function chuThichCuoi(paras: readonly Khoi[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  let n = 0;
  for (const p of paras.slice(paras.findIndex((x) => typeof x === "string" && x.startsWith("[1] ")))) {
    if (typeof p !== "string") continue;
    // vài số trong tệp Word thiếu ngoặc vuông: "6 Tên Mục này được sửa đổi…"
    const m = p.match(/^\[(\d+)\] /) ?? p.match(/^(\d+) (?=\p{Lu})/u);
    if (m && Number(m[1]) === n + 1) out[++n] = [p.slice(m[0].length)];
    else out[n].push(p);
  }
  return out;
}
