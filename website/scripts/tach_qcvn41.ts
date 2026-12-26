// Tách QCVN 41:2024/BGTVT: 84 điều (khoản đánh số "4.1", "4.1.1") + Phụ lục A–G (đèn tín hiệu, ý nghĩa biển báo, vạch kẻ đường).
// Không lấy hình (788 ảnh) và Phụ lục I–P (cột kilômét, kích thước chữ, bản vẽ chi tiết của biển).
import type { Khoi } from "./law_docx.ts";
import { DIEM, doanBang } from "./luat_tach.ts";
import type { Chuong, Doan, VanBan } from "../src/vanBanLuat/types.ts";

const chuO = (o: Khoi[number]) => (typeof o === "string" ? o : (o as { t: string }).t);

export function tachQcvn41(slug: string, khoi: readonly Khoi[]): VanBan {
  const tu = khoi.findIndex((x) => typeof x === "string" && x.startsWith("PHẦN 1:"));
  const den = khoi.indexOf("Phụ lục I");
  if (tu < 0 || den < tu) throw new Error("QCVN 41: không thấy phần thân");
  const chuong: Chuong[] = [];
  const co = new Set<string>();
  let muc: { id: string; so: string; doan: Doan[]; khoan: string } | undefined;
  let phuLuc = "";
  let choTen = false;
  const mo = (id: string, so: string, ten: string, nhan?: string) => {
    if (co.has(id)) throw new Error(`Trùng ${id}`);
    co.add(id);
    const doan: Doan[] = [];
    chuong.at(-1)!.dieu.push({ so, ...(nhan && { nhan }), id, ten, doan });
    muc = { id, so, doan, khoan: "" };
  };
  const them = (t: string) => {
    if (!muc) throw new Error(`Đoạn ngoài điều: ${t.slice(0, 60)}`);
    const k = phuLuc ? null : t.match(/^(\d+(?:\.\d+)+)\.? /);
    const d = t.match(DIEM);
    let id = k ? `${muc.id}-khoan-${k[1].replaceAll(".", "-")}` : d ? `${muc.khoan || muc.id}-diem-${d[1].replace("đ", "dd")}` : undefined;
    if (k && k[1].split(".")[0] !== muc.so) throw new Error(`Khoản ${k[1]} nằm trong Điều ${muc.so}`);
    if (k && co.has(id!)) throw new Error(`Trùng ${id}`);
    if (k) muc.khoan = id!;
    if (id && co.has(id)) id = undefined; // a), b) đánh lại trong cùng một mục
    if (id) co.add(id);
    muc.doan.push({ c: k ? "k" : d ? "d" : "p", ...(id && { id }), t });
  };
  for (const x of khoi.slice(tu, den)) {
    if (typeof x !== "string") {
      const chu = x.flat().map(chuO).filter(Boolean);
      // bảng chỉ để xếp hình cạnh nhau: giữ tên hình; công thức (1) ở Phụ lục G: V bình phương nhân W chia 155
      if (chu.join("|") === "L|=|V2W|(khi V ≤ 60km/h)|(1)|155") them("L = V²W / 155 (khi V ≤ 60km/h) (1)");
      else if (x[0].every((o) => !chuO(o))) chu.forEach(them);
      else muc!.doan.push(doanBang(x));
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = x.match(/^PHẦN (\d): (.+)$/))) {
      chuong.push({ id: `phan-${m[1]}`, so: `Phần ${m[1]}`, ten: m[2], dieu: [] });
      muc = undefined;
    } else if ((m = x.match(/^CHƯƠNG (\d+)$/))) {
      chuong.push({ id: `chuong-${m[1]}`, so: `Chương ${m[1]}`, ten: "", dieu: [] });
      muc = undefined;
      choTen = true;
    } else if ((m = x.match(/^Phụ lục ([A-G])$/))) {
      phuLuc = m[1];
      chuong.push({ id: `phu-luc-${phuLuc.toLowerCase()}`, so: x, ten: "", dieu: [] });
      muc = undefined;
      choTen = true;
    } else if (choTen) {
      chuong.at(-1)!.ten = x;
      choTen = false;
    } else if (!phuLuc && (m = x.match(/^Điều (\d+)\. (.+)$/))) mo(`dieu-${m[1]}`, m[1], m[2]);
    else if (phuLuc && (m = x.match(new RegExp(`^${phuLuc}\\.? ?(\\d+[a-z]?(?:\\.\\d+)?)\\.? (.+)$`)))) {
      const so = `${phuLuc}.${m[1]}`;
      mo(`phu-luc-${so.toLowerCase().replaceAll(".", "-")}`, so, m[2], so);
    } else them(x);
  }
  return { slug, chuong };
}
