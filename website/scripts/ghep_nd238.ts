// Ghép Nghị định 238/2026/NĐ-CP (hiệu lực 15/8/2026) vào Nghị định 168/2024/NĐ-CP. Chỗ nào không khớp thì báo lỗi, không bỏ qua.
//  Điều 1–18: thay / thêm điểm, khoản, cả điều (nội dung mới nằm trong ngoặc kép). Điều 19: thêm, thay, bỏ cụm từ; bãi bỏ điểm.
import { cleanLawText } from "./law_docx.ts";
import { DIEM, KHOAN, slugChu, tachDoan, timDieu } from "./luat_tach.ts";
import type { Doan, VanBan } from "../src/vanBanLuat/types.ts";

const ND = "Nghị định số 238/2026/NĐ-CP";
const idCua = (dieu: string, khoan: string, diem = "") =>
  `dieu-${slugChu(dieu)}${khoan ? `-khoan-${slugChu(khoan)}` : ""}${diem ? `-diem-${slugChu(diem)}` : ""}`;

/** Vị trí [đầu, cuối) của một điểm / khoản cùng các đoạn nối tiếp (khoản: gồm cả các điểm). */
function vung(ds: readonly Doan[], id: string): [number, number] | null {
  const a = ds.findIndex((x) => x.id === id);
  if (a < 0) return null;
  let b = a + 1;
  while (b < ds.length && ds[b].c !== "k" && !(ds[a].c === "d" && ds[b].c === "d")) b++;
  return [a, b];
}

/** "điểm q, điểm r khoản 3 Điều 3; điểm d khoản 3 Điều 13" → từng vị trí (điểm thiếu khoản / điều thì theo cụm đứng sau). */
function cacNoi(s: string): { dieu: string; khoan: string; diem: string }[] {
  let dieu = "";
  let khoan = "";
  const out = [];
  for (const m of s
    .replace(/ (của )?Nghị định này/g, "")
    .split(/[;,] /)
    .reverse()) {
    const r = m.match(/^(?:điểm ([a-zđ]\d?))? ?(?:khoản (\d+[a-z]?))? ?(?:Điều (\d+))?$/);
    if (!r) throw new Error(`Không hiểu vị trí "${m}"`);
    if (r[3]) [dieu, khoan] = [r[3], ""];
    if (r[2]) khoan = r[2];
    if (r[1] && !khoan) throw new Error(`Điểm không rõ khoản: "${m}"`);
    out.unshift({ dieu, khoan: r[2] || r[1] ? khoan : "", diem: r[1] ?? "" });
  }
  return out;
}

function ghiSua(x: Doan, t: string, canCu: string) {
  if (x.sua) x.sua += x.sua.endsWith(canCu) ? "" : ` và ${canCu}`;
  else {
    x.cu = [x.t];
    x.sua = `Sửa đổi theo ${canCu}`;
  }
  x.t = t;
}

export function ghepNd238(vb: VanBan, p: readonly string[]) {
  let dieuSua = "";
  let khoanSua = "";
  let diemSua = "";
  let dieu = "";
  let khoan = "";
  let soLuot = 0;
  const canCu = () => [diemSua && `điểm ${diemSua}`, khoanSua && `khoản ${khoanSua}`, `Điều ${dieuSua} ${ND}`].filter(Boolean).join(" ");
  const tu = p.findIndex((x) => x.startsWith("Điều 1. "));
  const cum = p.findIndex((x) => x.startsWith("Điều 19. "));
  const den = p.findIndex((x) => x === "Chương II");
  let dan = "";
  for (let i = tu; i < cum; i++) {
    let s = p[i];
    // khoản 3 Điều 8 trong tệp Word thiếu dấu ngoặc mở
    if (/^[a-zđ]\) (?!Sửa đổi|Bổ sung)/.test(s) && /"\.$/.test(s)) s = `"${s}`;
    if (!s.startsWith('"')) {
      dan = s;
      const d = s.match(/^Điều (\d+)\. /);
      const k = s.match(/^(\d+)\. /);
      const c = s.match(DIEM);
      if (d) [dieuSua, khoanSua, diemSua, dieu, khoan] = [d[1], "", "", s.match(/.*Điều (\d+)/)![1], ""];
      else if (k) [khoanSua, diemSua] = [k[1], ""];
      else if (c) diemSua = c[1];
      else throw new Error(`Dòng lạ: ${s.slice(0, 80)}`);
      khoan = s.replace(/^Điều \d+\. /, "").match(/(?:điểm|đoạn).*khoản (\d+[a-z]?)/)?.[1] ?? s.match(/bổ sung khoản (\d+[a-z]?) như sau/)?.[1] ?? khoan;
      continue;
    }
    const khoi: string[] = [s];
    while (!/"[.;]*$/.test(khoi.at(-1)!) || khoi.at(-1) === '"') {
      if (++i >= cum) throw new Error("Thiếu ngoặc đóng");
      khoi.push(p[i]);
    }
    khoi[0] = khoi[0].slice(1);
    khoi.push(khoi.pop()!.replace(/"[.;]*$/, ""));
    const D = timDieu(vb, dieu);
    const ds = D.doan;
    if (/^Điều \d+\. /.test(khoi[0])) {
      const cu = [`Điều ${dieu}. ${D.ten}`, ...ds.map((x) => x.t)];
      D.ten = khoi[0].replace(/^Điều \d+\. /, "");
      D.doan = tachDoan(D.id, khoi.slice(1));
      for (const x of D.doan) x.sua = `Sửa đổi cả điều theo ${canCu()}`;
      D.doan[0].cu = cu;
      soLuot++;
      continue;
    }
    if (/đoạn thứ hai điểm a khoản 3/.test(dan)) {
      const [a, b] = vung(ds, idCua(dieu, "3", "a"))!;
      if (b - a < 2 || khoi.length !== 1) throw new Error("Đoạn thứ hai điểm a khoản 3 Điều 50");
      ghiSua(ds[a + 1], khoi[0], canCu());
      soLuot++;
      continue;
    }
    const laDiem = DIEM.test(khoi[0]);
    const nhom: string[][] = [];
    for (const t of khoi) (laDiem ? DIEM : KHOAN).test(t) ? nhom.push([t]) : nhom.at(-1)!.push(t);
    if (laDiem && !khoan) throw new Error(`Không rõ khoản: ${dan}`);
    const vao = dan.match(/vào (sau|trước) (điểm|khoản) (\d+[a-z]?|[a-zđ])/);
    let truoc = vao && idCua(dieu, laDiem ? khoan : vao[3], laDiem ? vao[3] : "");
    for (const g of nhom) {
      const so = g[0].match(laDiem ? DIEM : KHOAN)![1];
      const id = laDiem ? idCua(dieu, khoan, so) : idCua(dieu, so);
      const moi = tachDoan(D.id, g).map((x) => (laDiem && x.c === "d" ? { ...x, id } : x));
      const v = vung(ds, id);
      if (!!v === !!vao) throw new Error(`${dan} – ${id} ${v ? "đã có" : "chưa có"}`);
      if (v) {
        moi[0].cu = ds.slice(...v).map((x) => x.t);
        for (const x of moi) x.sua = `Sửa đổi theo ${canCu()}`;
        ds.splice(v[0], v[1] - v[0], ...moi);
      } else {
        const w = vung(ds, truoc!);
        if (!w) throw new Error(`${dan} – không thấy ${truoc}`);
        moi[0].cu = [];
        for (const x of moi) x.sua = `Bổ sung theo ${canCu()}`;
        ds.splice(vao![1] === "trước" && truoc !== id ? w[0] : w[1], 0, ...moi);
        truoc = id;
      }
      soLuot++;
    }
  }

  /** Sửa chữ trong một vị trí: đúng một đoạn phải có cụm từ cần tìm. */
  const suaCum = (noi: string, tim: string, thay: (t: string) => string) => {
    for (const n of cacNoi(noi)) {
      const ds = timDieu(vb, n.dieu).doan;
      const id = idCua(n.dieu, n.khoan, n.diem);
      const v = n.khoan ? vung(ds, id) : ([0, ds.length] as [number, number]);
      const co = v ? ds.slice(...v).filter((x) => x.t.toLowerCase().includes(tim.toLowerCase())) : [];
      if (co.length !== 1) throw new Error(`Điều 19 khoản ${khoanSua}: "${tim}" ở ${id} có ${co.length} đoạn`);
      ghiSua(co[0], cleanLawText(thay(co[0].t)).replace(/ ([.,;])/g, "$1"), canCu());
      soLuot++;
    }
  };
  [dieuSua, diemSua] = ["19", ""];
  for (const s of p.slice(cum + 1, den)) {
    khoanSua = s.match(KHOAN)![1];
    const noi = s.match(/ tại ((?:điểm|khoản|Điều) [^"]+)\.$/)?.[1] ?? "";
    const chen = [...s.matchAll(/cụm từ "([^"]+)" vào (sau|trước) cụm từ "([^"]+)"/g)];
    if (/^\d+\. Bổ sung cụm từ/.test(s) && chen.length)
      for (const [, moi, cho, moc] of chen)
        suaCum(noi, moc, (t) => {
          if (t.split(moc).length !== 2) throw new Error(`"${moc}" có nhiều chỗ: ${t}`);
          return t.replace(moc, cho === "trước" ? `${moi} ${moc}` : `${moc}${/^[,;]/.test(moi) ? "" : " "}${moi}`);
        });
    else if (/^\d+\. Thay thế cụm từ/.test(s)) {
      const [, cu, moi] = s.match(/cụm từ "([^"]+)" bằng cụm từ "([^"]+)"/)!;
      suaCum(noi, cu, (t) => t.replaceAll(cu, moi));
    } else if (/^\d+\. Bỏ cụm từ/.test(s))
      for (const [, cu, o] of s.matchAll(/cụm từ "([^"]+)" tại ((?:điểm|khoản|Điều) [^"]+?)(?:, (?=cụm từ)|\.$)/g))
        suaCum(o, cu, (t) => t.replace(new RegExp(cu, "gi"), ""));
    else if (/^\d+\. Bãi bỏ/.test(s))
      for (const n of cacNoi(s.match(/Bãi bỏ (.+)\.$/)![1])) {
        const ds = timDieu(vb, n.dieu).doan;
        const [a, b] = vung(ds, idCua(n.dieu, n.khoan, n.diem))!;
        ds.splice(a, b - a, { ...ds[a], t: `${n.diem}) (được bãi bỏ)`, cu: ds.slice(a, b).map((x) => x.t), sua: `Bãi bỏ theo ${canCu()}` });
        soLuot++;
      }
    else throw new Error(`Không hiểu: ${s}`);
  }
  console.log(`Nghị định 238 → Nghị định 168: ${soLuot} chỗ`);
}
