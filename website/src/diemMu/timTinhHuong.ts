// Ô tìm kiếm của trang /thoat-diem-mu: gõ tới đâu ra tình huống tới đó, chạy ngay trên máy người xem (100 tình huống nằm sẵn trong web,
// không gọi máy chủ). Thuần TS, có test.
//  – Gõ không dấu vẫn ra ("xe buyt" → xe buýt). Gõ CÓ dấu thì khớp đúng dấu trước ("tải" không ra "tài xế"); không có kết quả mới bỏ dấu.
//  – Chữ đang gõ dở (chữ cuối) khớp phần đầu từ; các chữ trước phải trọn từ, để "o to" không ra "to lớn".
//  – Xếp hạng: mã, tên tình huống, nhóm, loại điểm mù, rồi mới tới mô tả.
import { NGAN_HANG, tenVai } from "./data";
import type { TinhHuong, Vai } from "./types";
import type { Tx } from "@/i18n/tx";
import { boDau } from "@/vanBanLuat/tim";
import { dien } from "./dien";

const thuong = (s: string) => Array.from(s.normalize("NFC"), (c) => (c.toLowerCase().length === c.length ? c.toLowerCase() : c)).join("");

/** Cách gọi quen miệng → chữ dùng trong ngân hàng (so theo chữ đã bỏ dấu). */
const GOI_KHAC: [RegExp, string][] = [
  [/(^| )(oto|xe hoi|xe con)(?= |$)/g, "$1o to"],
  [/(^| )(bus|xe bus)(?= |$)/g, "$1xe buyt"],
  [/(^| )(cong ten no|congtenno|xe cong)(?= |$)/g, "$1container"],
  [/(^| )(honda|xe gan may)(?= |$)/g, "$1xe may"],
  [/(^| )(xe lua)(?= |$)/g, "$1tau hoa"],
];

const LA_CHU = /[\p{L}\p{N}]/u;
/** Chữ Hán, Nhật, Hàn viết liền hoặc dính trợ từ nên không đòi đứng đầu từ. */
const CHU_A_DONG = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/** Các chỗ `tu` xuất hiện từ ĐẦU một từ trong `chu`; `tronTu`: phải hết từ luôn. */
function choKhop(chu: string, tu: string, tronTu: boolean): number[] {
  const ra: number[] = [];
  const lien = CHU_A_DONG.test(tu);
  for (let i = chu.indexOf(tu); i >= 0; i = chu.indexOf(tu, i + 1)) {
    if (!lien && i > 0 && LA_CHU.test(chu[i - 1])) continue;
    if (!lien && tronTu && LA_CHU.test(chu[i + tu.length] ?? " ")) continue;
    ra.push(i);
  }
  return ra;
}

const tach = (s: string) => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

interface Muc {
  t: TinhHuong;
  /** [chữ thường còn dấu, chữ bỏ dấu, điểm] */
  o: [string, string, number][];
}
const NHOM = new Map(NGAN_HANG.nhom.map((n) => [n.so, n.ten]));
/** Thứ tiếng khác: tìm cả trong tên, nhóm, loại điểm mù, vai đã dịch – và vẫn tìm được bằng tiếng Việt. */
const muc = (t: TinhHuong, tx: Tx): Muc => ({
  t,
  o: (
    [
      [t.ten, 10],
      [NHOM.get(t.nhom) ?? "", 6],
      [t.loai_diem_mu, 5],
      [tenVai(t.vai_choi), 3],
      [t.mo_ta, 2],
      [[...t.hanh_dong_sai, ...t.dap_an].join(" "), 1],
      ...(tx === dien
        ? []
        : ([
            [tx(t.ten), 10],
            [tx(NHOM.get(t.nhom) ?? ""), 6],
            [tx(t.loai_diem_mu), 5],
            [tx(tenVai(t.vai_choi)), 3],
          ] as const)),
    ] as const
  ).map(([s, d]) => [thuong(s), boDau(s), d]),
});
let chiMuc: { tx: Tx; ds: Muc[] } | null = null;

function cham(m: Muc, tu: string[], coDau: boolean): number {
  let tong = 0;
  for (const [i, x] of tu.entries()) {
    const tronTu = i < tu.length - 1;
    // chữ gõ không dấu luôn so theo chữ bỏ dấu, kể cả khi các chữ khác có dấu
    const k = coDau && boDau(x) !== x ? 0 : 1;
    const o = m.o.find((v) => choKhop(v[k], k ? boDau(x) : x, tronTu).length);
    if (!o) return 0;
    tong += o[2];
  }
  // cả cụm nằm liền nhau trong tên → lên đầu
  const cum = tu.join(" ");
  if (m.o.some((v) => v[2] === 10 && choKhop(v[coDau ? 0 : 1], coDau ? cum : boDau(cum), false).length)) tong += 15;
  return tong;
}

/** Tìm tình huống; ô trống → rỗng (trang hiện danh sách nhóm như thường). */
export function timTinhHuong(cau: string, vai: Vai | null = null, tx: Tx = dien): TinhHuong[] {
  const tu = tach(thuong(cau));
  if (!tu.length) return [];
  if (chiMuc?.tx !== tx) chiMuc = { tx, ds: NGAN_HANG.tinh_huong.map((t) => muc(t, tx)) };
  const ds = vai ? chiMuc.ds.filter((m) => m.t.vai_choi === vai) : chiMuc.ds;
  // mã: "BM012", "bm 12", "12"
  const ma = /^(?:bm)?\s*0*(\d{1,3})$/i.exec(cau.trim());
  if (ma) return ds.filter((m) => Number(m.t.id.slice(2)) === Number(ma[1])).map((m) => m.t);
  const thu = (ts: string[], coDau: boolean) =>
    ds
      .map((m, i) => ({ m, i, d: cham(m, ts, coDau) }))
      .filter((x) => x.d > 0)
      .sort((a, b) => b.d - a.d || a.i - b.i)
      .map((x) => x.m.t);
  const ra = thu(tu, true);
  if (ra.length || CHU_A_DONG.test(cau)) return ra;
  const khac = GOI_KHAC.reduce((s, [r, moi]) => s.replace(r, moi), boDau(tu.join(" ")));
  return thu(tach(khac), false);
}

/** Cắt chữ thành các đoạn [chữ, có khớp không] để tô đậm phần khớp. */
export function toDam(chu: string, cau: string): [string, boolean][] {
  const goc = chu.normalize("NFC");
  const tu = tach(thuong(cau));
  const [co, khong] = [thuong(goc), boDau(goc)];
  const dau = new Array<boolean>(goc.length).fill(false);
  tu.forEach((x, i) => {
    const tronTu = i < tu.length - 1;
    const dung = boDau(x) !== x ? choKhop(co, x, tronTu) : [];
    for (const a of dung.length || CHU_A_DONG.test(x) ? dung : choKhop(khong, boDau(x), tronTu)) dau.fill(true, a, a + x.length);
  });
  const ra: [string, boolean][] = [];
  for (let i = 0; i < goc.length; i++) {
    const cuoi = ra.at(-1);
    if (cuoi && cuoi[1] === dau[i]) cuoi[0] += goc[i];
    else ra.push([goc[i], dau[i]]);
  }
  return ra;
}
