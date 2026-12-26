// Tìm trong văn bản luật, không cần gõ dấu.
import { nhanDieu } from "./neo";
import type { VanBan } from "./types";

/** Bỏ dấu nhưng giữ nguyên độ dài để tô đậm đúng chỗ. */
export function boDau(s: string): string {
  let out = "";
  for (const c of s.normalize("NFC")) {
    const b = c.normalize("NFD")[0].toLowerCase();
    out += (b === "đ" ? "d" : b).padEnd(c.length, " ").slice(0, c.length);
  }
  return out;
}

export interface KetQua {
  /** neo của đoạn (đoạn không có neo thì dùng neo của điều) */
  neo: string;
  /** "Điều 27", "khoản 3, điểm b" */
  nhan: string;
  tenDieu: string;
  /** đoạn quanh chỗ khớp */
  truoc: string;
  khop: string;
  sau: string;
}

const nhanDoan = (id: string | undefined) => {
  const k = id?.match(/khoan-([\w-]+?)(?=-diem|$)/)?.[1].replaceAll("-", ".");
  const d = id?.match(/diem-(\w+)/)?.[1];
  const chu = (s: string) => s.replace("dd", "đ");
  return [k && `khoản ${chu(k)}`, d && `điểm ${chu(d)}`].filter(Boolean).join(", ");
};

export function timTrongVanBan(vb: VanBan, cau: string, toiDa = 40): { tong: number; ds: KetQua[] } {
  const q = boDau(cau).replace(/\s+/g, " ").trim();
  if (q.length < 2 && !/^\d$/.test(q)) return { tong: 0, ds: [] };
  const dau: KetQua[] = [];
  const ds: KetQua[] = [];
  let tong = 0;
  const so = q.match(/^(?:dieu )?(\d+[a-z]?)$/)?.[1];
  for (const d of vb.chuong.flatMap((c) => c.dieu)) {
    if (so) {
      if (d.so === so) dau.push({ neo: d.id, nhan: nhanDieu(d), tenDieu: d.ten, truoc: "", khop: "", sau: "" });
      if (q.startsWith("dieu") || so.length < 3) continue;
    }
    const xet = (goc: string, neo: string, nhan: string) => {
      const chu = goc.normalize("NFC");
      const i = boDau(chu).indexOf(q);
      if (i < 0) return;
      tong++;
      if (ds.length >= toiDa) return;
      const tu = Math.max(0, i - 50);
      const den = i + q.length + 90;
      ds.push({
        neo,
        nhan,
        tenDieu: d.ten,
        truoc: (tu ? "…" : "") + chu.slice(tu, i),
        khop: chu.slice(i, i + q.length),
        sau: chu.slice(i + q.length, den) + (den < chu.length ? "…" : ""),
      });
    };
    xet(d.ten, d.id, nhanDieu(d));
    for (const x of d.doan) xet(x.t, x.id ?? d.id, [nhanDieu(d), nhanDoan(x.id)].filter(Boolean).join(", "));
  }
  return { tong: tong + dau.length, ds: [...dau, ...ds] };
}
