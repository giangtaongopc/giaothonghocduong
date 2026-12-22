// Tách văn bản luật (.docx) thành dữ liệu cho trang /van-ban-luat: src/vanBanLuat/data/<slug>.json. Không sửa tay các tệp đó.
//   npm run luat:gen
// Luật 36/2024/QH15 được ghép phần sửa đổi ở Điều 7 Luật 118/2025/QH15 (giữ cả chữ cũ để người đọc so sánh); kết quả đối chiếu với
// văn bản hợp nhất 55/VBHN-VPQH ngày 23/3/2026 (Công báo số 193 ngày 09/4/2026).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";
import { cleanLawText, LAW36_DOCX, lawParagraphs } from "./law_docx.ts";
import type { Chuong, Dieu, Doan, VanBan } from "../src/vanBanLuat/types.ts";

const doc = (f: string) => fileURLToPath(new URL(`../../Doc/${f}`, import.meta.url));
const KHOAN = /^(\d+[a-zđ]?)\. ?/;
const DIEM = /^([a-zđ])\) ?/;
const slugChu = (s: string) => s.replace("đ", "dd");
const boChuThich = (s: string) => s.replace(/\[\d+\]/g, "");

/** Các đoạn của một điều → khoản / điểm có neo. */
function tachDoan(idDieu: string, dong: readonly string[]): Doan[] {
  let khoan = "";
  const co = new Set<string>();
  return dong.map((t): Doan => {
    const k = t.match(KHOAN);
    const d = t.match(DIEM);
    if (k) khoan = `${idDieu}-khoan-${slugChu(k[1])}`;
    const id = k ? khoan : d ? `${khoan || idDieu}-diem-${slugChu(d[1])}` : undefined;
    if (id && co.has(id)) throw new Error(`Trùng neo ${id}: ${t.slice(0, 60)}`);
    if (id) co.add(id);
    return { c: k ? "k" : d ? "d" : "p", ...(id && { id }), t };
  });
}

function tachVanBan(slug: string, paras: readonly string[]): VanBan {
  const chuong: Chuong[] = [];
  let tenChuong = "";
  let dieu: { so: string; ten: string; dong: string[] } | undefined;
  let cho: "chuong" | "muc" | undefined; // dòng kế tiếp là tên chương / mục
  const dong = () => {
    if (!dieu) return;
    const id = `dieu-${slugChu(dieu.so)}`;
    chuong.at(-1)!.dieu.push({ so: dieu.so, id, ten: dieu.ten, doan: tachDoan(id, dieu.dong) });
    dieu = undefined;
  };
  for (const p of paras) {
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
      if (/^(Luật này (đã )?được Quốc hội|XÁC THỰC VĂN BẢN|CHỦ (TỊCH|NHIỆM)|Nơi nhận)/.test(p)) break;
      dieu.dong.push(p);
    }
  }
  dong();
  return { slug, chuong };
}

const timDieu = (vb: VanBan, so: string): Dieu => {
  const d = vb.chuong.flatMap((c) => c.dieu).find((x) => x.so === so);
  if (!d) throw new Error(`Không thấy Điều ${so}`);
  return d;
};

/** "điểm d khoản 1 Điều 49" → đoạn trong văn bản. */
const timDoan = (vb: VanBan, noi: string): Doan => {
  const m = noi.match(/^(?:điểm ([a-zđ]) )?khoản (\d+) Điều (\d+)$/);
  if (!m) throw new Error(`Không hiểu vị trí "${noi}"`);
  const id = `dieu-${m[3]}-khoan-${m[2]}${m[1] ? `-diem-${slugChu(m[1])}` : ""}`;
  const x = timDieu(vb, m[3]).doan.find((y) => y.id === id);
  if (!x) throw new Error(`Không thấy ${noi}`);
  return x;
};

/** Ghép Điều 7 Luật 118/2025/QH15 vào Luật 36. */
function ghepLuat118(vb: VanBan) {
  const p = lawParagraphs(doc("118_2025_QH15_682798.docx"));
  const tu = p.findIndex((x) => x.startsWith("Điều 7. "));
  const den = p.findIndex((x) => x.startsWith("Điều 8. Sửa đổi"));
  let dieu = "";
  let khoanSua = "";
  let khoan = "";
  let canCu = "";
  let soLuot = 0;
  for (let i = tu + 1; i < den; i++) {
    const s = p[i];
    if (!s.startsWith("“")) {
      // dòng dẫn: "4. Sửa đổi, bổ sung điểm a và điểm b khoản 3 Điều 27 như sau:" / "a) Sửa đổi, bổ sung khoản 4 như sau:"
      const k = s.match(KHOAN);
      const d = s.match(DIEM);
      if (k) {
        khoanSua = `khoản ${k[1]} Điều 7 Luật số 118/2025/QH15`;
        canCu = khoanSua;
        dieu = s.match(/Điều (\d+)/)?.[1] ?? "";
        khoan = "";
      } else if (d) canCu = `điểm ${d[1]} ${khoanSua}`;
      khoan = s.match(/điểm.*khoản (\d+)/)?.[1] ?? khoan;
      if (/^21\. Thay thế cụm từ/.test(s)) {
        const [, cuTu, moiTu, noi] = s.match(/cụm từ “([^”]+)” bằng cụm từ “([^”]+)” tại (.+)\.$/)!;
        for (const n of noi.split(/, | và /)) {
          const x = timDoan(vb, n);
          if (!x.t.includes(cuTu)) throw new Error(`Thay cụm từ: không thấy "${cuTu}" ở ${n}`);
          x.cu ??= [x.t];
          x.t = x.t.replaceAll(cuTu, moiTu);
          x.sua = `Sửa đổi theo ${canCu}`;
          soLuot++;
        }
      }
      // "22. Bỏ một số cụm từ …: a) Bỏ cụm từ “…” tại khoản 3 Điều 6;" (chữ hoa / thường đầu cụm giữ theo văn bản)
      const bo = s.match(/[Bb]ỏ cụm từ “([^”]+)” tại (.+?)[.;]$/);
      if (bo) {
        for (const n of bo[2].split(/, | và /)) {
          const x = timDoan(vb, n);
          if (!x.t.includes(bo[1])) throw new Error(`Bỏ cụm từ: không thấy "${bo[1]}" ở ${n}`);
          x.cu ??= [x.t];
          x.t = cleanLawText(x.t.replaceAll(bo[1], "")).replace(/ ([.,;])/g, "$1");
          x.sua = `Sửa đổi theo ${canCu}`;
          soLuot++;
        }
      }
      const bai = s.match(/^\d+\. Bãi bỏ (.+)\.$/);
      if (bai) {
        for (const n of bai[1].split(/, | và /)) {
          const x = timDoan(vb, n);
          const D = timDieu(vb, n.match(/Điều (\d+)/)![1]);
          const a = D.doan.indexOf(x);
          let b = a + 1;
          while (b < D.doan.length && D.doan[b].c !== "k") b++;
          const cu = D.doan.slice(a, b).map((y) => y.t);
          D.doan.splice(a, b - a, { ...x, t: `${x.t.match(KHOAN)![0].trim()} (được bãi bỏ)`, cu, sua: `Bãi bỏ theo ${canCu}` });
          soLuot++;
        }
      }
      continue;
    }
    // khối trong ngoặc kép
    const khoi: string[] = [];
    for (; ; i++) {
      khoi.push(p[i]);
      if (/”[.;]?$/.test(p[i])) break;
      if (i >= den) throw new Error("Thiếu ngoặc đóng");
    }
    khoi[0] = khoi[0].replace(/^“\s*/, "");
    khoi[khoi.length - 1] = khoi[khoi.length - 1].replace(/”[.;]?$/, "");
    const D = timDieu(vb, dieu);
    if (/^Điều \d+\. /.test(khoi[0])) {
      const cu = [`Điều ${dieu}. ${D.ten}`, ...D.doan.map((x) => x.t)];
      D.ten = khoi[0].replace(/^Điều \d+\. /, "");
      D.doan = tachDoan(D.id, khoi.slice(1));
      for (const x of D.doan) x.sua = `Sửa đổi cả điều theo ${canCu}`;
      D.doan[0].cu = cu;
      soLuot++;
      continue;
    }
    const laDiem = DIEM.test(khoi[0]);
    const nhom: string[][] = [];
    for (const t of khoi) (laDiem ? DIEM : KHOAN).test(t) ? nhom.push([t]) : nhom.at(-1)!.push(t);
    for (const g of nhom) {
      const so = g[0].match(laDiem ? DIEM : KHOAN)![1];
      const goc = laDiem ? `${D.id}-khoan-${khoan}` : D.id;
      if (laDiem && !khoan) throw new Error(`Điều ${dieu}: không rõ khoản của điểm ${so}`);
      const id = `${goc}-${laDiem ? "diem" : "khoan"}-${slugChu(so)}`;
      const moi = tachDoan(D.id, g).map((x) => (laDiem && x.c === "d" ? { ...x, id } : x));
      const a = D.doan.findIndex((x) => x.id === id);
      const het = (x: Doan) => x.c === "k" || (laDiem && x.c === "d");
      const cuoi = (tuDo: number) => {
        let b = tuDo + 1;
        while (b < D.doan.length && !het(D.doan[b])) b++;
        return b;
      };
      if (a >= 0) {
        const b = cuoi(a);
        moi[0].cu = D.doan.slice(a, b).map((x) => x.t);
        for (const x of moi) x.sua = `Sửa đổi theo ${canCu}`; // đoạn nối tiếp cũng là chữ mới, chữ cũ để ở đoạn đầu
        D.doan.splice(a, b - a, ...moi);
      } else {
        // bổ sung: 18a sau khoản 18, khoản 9 sau khoản 8
        if (laDiem) throw new Error(`Điều ${dieu} khoản ${khoan}: chưa có điểm ${so}`);
        const truoc = /[a-z]$/.test(so) ? so.slice(0, -1) : String(Number(so) - 1);
        const t = D.doan.findIndex((x) => x.id === `${D.id}-khoan-${truoc}`);
        if (t < 0) throw new Error(`Điều ${dieu}: không thấy khoản ${truoc} để chèn khoản ${so}`);
        moi[0].cu = [];
        for (const x of moi) x.sua = `Bổ sung theo ${canCu}`;
        D.doan.splice(cuoi(t), 0, ...moi);
      }
      soLuot++;
    }
  }
  console.log(`Luật 118 → Luật 36: ${soLuot} chỗ`);
}

/** Chú thích cuối trang của văn bản hợp nhất. */
function docChuThich(path: string): Record<string, string[]> {
  const xml = strFromU8(unzipSync(new Uint8Array(readFileSync(path)))["word/footnotes.xml"]);
  const out: Record<string, string[]> = {};
  for (const [, f] of xml.matchAll(/<w:footnote [^>]*>([\s\S]*?)<\/w:footnote>/g)) {
    const dong = f
      .split(/<w:p[ >]/)
      .slice(1)
      .map((x) =>
        cleanLawText(
          [...x.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\b[^>]*\/>/g)]
            .map((m) => m[1] ?? " ")
            .join("")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"'),
        ),
      )
      .filter(Boolean);
    const n = dong[0]?.match(/^\[(\d+)\]\s*/);
    if (n) out[n[1]] = [dong[0].slice(n[0].length), ...dong.slice(1)].filter(Boolean);
  }
  return out;
}

const luat36 = tachVanBan("luat-36-2024", lawParagraphs(LAW36_DOCX));
ghepLuat118(luat36);
const THUY = doc("56_VBHN-VPQH_698684.docx");
const thuy = tachVanBan("luat-duong-thuy-noi-dia", lawParagraphs(THUY));
thuy.chuThich = docChuThich(THUY);

for (const vb of [luat36, thuy]) {
  vb.chuong = vb.chuong.filter((c) => c.dieu.length);
  const ds = vb.chuong.flatMap((c) => c.dieu);
  writeFileSync(fileURLToPath(new URL(`../src/vanBanLuat/data/${vb.slug}.json`, import.meta.url)), JSON.stringify(vb, null, 1) + "\n");
  console.log(
    vb.slug,
    "chương/mục",
    vb.chuong.length,
    "điều",
    ds.length,
    "trống",
    ds
      .filter((d) => !d.doan.length)
      .map((d) => boChuThich(d.so))
      .join(),
    "chú thích",
    Object.keys(vb.chuThich ?? {}).length,
  );
}
