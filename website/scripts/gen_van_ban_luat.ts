// Tách văn bản luật (.docx) thành dữ liệu cho trang /van-ban-luat: src/vanBanLuat/data/<slug>.json. Không sửa tay các tệp đó.
//   npm run luat:gen
// Luật 36/2024/QH15 được ghép phần sửa đổi ở Điều 7 Luật 118/2025/QH15 (giữ cả chữ cũ để người đọc so sánh); kết quả đối chiếu với
// văn bản hợp nhất 55/VBHN-VPQH ngày 23/3/2026 (Công báo số 193 ngày 09/4/2026). Nghị định 168 ghép Nghị định 238/2026 (ghep_nd238.ts).
// Luật Đường bộ, Luật Đường sắt, Thông tư 38 lấy từ văn bản hợp nhất. QCVN 41: tach_qcvn41.ts.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { cleanLawText, khoiVanBan, LAW36_DOCX, lawParagraphs, mucWord, tepWord } from "./law_docx.ts";
import { ghepNd238 } from "./ghep_nd238.ts";
import { boChuThich, chuThichCuoi, DIEM, KHOAN, slugChu, tachDoan, tachVanBan, timDieu } from "./luat_tach.ts";
import { tachQcvn41 } from "./tach_qcvn41.ts";
import type { Doan, VanBan } from "../src/vanBanLuat/types.ts";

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
  const p = lawParagraphs(tepWord("118_2025_QH15_682798.docx"));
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
  const xml = mucWord(path, "word/footnotes.xml");
  const out: Record<string, string[]> = {};
  let thuTu = 0;
  for (const [, f] of xml.matchAll(/<w:footnote [^>]*>([\s\S]*?)<\/w:footnote>/g)) {
    const dong = f
      .split(/<w:p[ >]/)
      .slice(1)
      .map((x) =>
        cleanLawText(
          [...x.replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, "").matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\b[^>]*\/>/g)]
            .map((m) => m[1] ?? " ")
            .join("")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"'),
        ),
      )
      .filter(Boolean);
    const n = dong[0]?.match(/^\[(\d+)\]\s*/);
    if (!n && dong.length) out[++thuTu] = dong; // số chú thích do Word tự đánh
    if (n) out[n[1]] = [dong[0].slice(n[0].length), ...dong.slice(1)].filter(Boolean);
  }
  return out;
}

const luat36 = tachVanBan("luat-36-2024", lawParagraphs(LAW36_DOCX));
ghepLuat118(luat36);
const THUY = tepWord("56_VBHN-VPQH_698684.docx");
const thuy = tachVanBan("luat-duong-thuy-noi-dia", lawParagraphs(THUY));
thuy.chuThich = docChuThich(THUY);

/** Văn bản hợp nhất có chú thích gõ ở cuối văn bản. */
const hopNhat = (slug: string, tep: string) => {
  const k = khoiVanBan(tepWord(tep));
  return { ...tachVanBan(slug, k), chuThich: chuThichCuoi(k) };
};
const duongBo = hopNhat("luat-duong-bo-35-2024", "144_2026_VBHN-LQ-VPQH_726677.docx");
const duongSat = hopNhat("luat-duong-sat-95-2025", "75_VBHN-VPQH_699433.docx");

const TT38 = tepWord("74_2026_VBHN-TT-BXD.docx");
const tt38: VanBan = { ...tachVanBan("thong-tu-38-2024", khoiVanBan(TT38)), chuThich: docChuThich(TT38) };

const nd168 = tachVanBan("nghi-dinh-168-2024", khoiVanBan(tepWord("168_2024_ND-CP_619502.docx")));
ghepNd238(nd168, lawParagraphs(tepWord("238_2026_ND-CP_712521.docx")));

const qcvn41 = tachQcvn41("qcvn-41-2024", khoiVanBan(tepWord("QCVN41_2024_BGTVT_921296.docx")));
// Tệp Word gõ sai so với bản PDF ký số (đã nhìn ảnh trang 108, mục C.28 điểm c): "giảm tốc độ hợp ý" → "hợp lý".
const loiGo = qcvn41.chuong.flatMap((c) => c.dieu.flatMap((d) => d.doan)).filter((x) => x.t.includes("giảm tốc độ hợp ý."));
if (loiGo.length !== 1) throw new Error('QCVN 41: không còn đúng một chỗ gõ sai "hợp ý" – kiểm lại');
loiGo[0].t = loiGo[0].t.replace("giảm tốc độ hợp ý.", "giảm tốc độ hợp lý.");

for (const vb of [luat36, thuy, duongBo, duongSat, tt38, nd168, qcvn41]) {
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
