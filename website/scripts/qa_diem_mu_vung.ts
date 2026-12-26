// Visual QA vùng mù thống nhất (MT-045 GĐ4) – chạy: npm run diem-mu:qa-vung
// Quét MỌI cảnh Thoát Điểm Mù, cả hai cách làm, mỗi 0,25 s: tính vùng mù đỏ / bóng che tím / vùng quét cam đúng như trang vẽ,
// đo diện tích theo loại nền (vùng có tràn ra ngoài chỗ người / xe có mặt không), số tam giác phải vẽ và thời gian tính.
// Ghi báo cáo docs/diem-mu/qa-vung-mu.md. Thoát mã 1 nếu có vùng nằm ngoài mặt đi được (lỗi phải sửa).
// Chỉ kiểm vài cảnh vừa sửa (in kết quả, không ghi báo cáo): đặt biến môi trường CHI=BM061,BM062
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { apVungMu, type VungMuBo } from "../src/diemMu/vungMu";
import { pointInPoly } from "../src/diemMu/scene/engine";
import { DY, giaoKhoang, hinhThang, matDiDuoc, tinhTamNhin, vungQuet, type Khoang } from "../src/diemMu/scene/tamNhin";
import type { Scene, VariantId, Vocab } from "../src/diemMu/scene/types";

const D = resolve(import.meta.dirname, "../src/data/diem-mu/scenes");
const vocab = apVungMu(
  JSON.parse(readFileSync(resolve(D, "vocab.json"), "utf8")) as Vocab,
  JSON.parse(readFileSync(resolve(D, "../vung-mu.json"), "utf8")) as VungMuBo,
);

/** Loại nền tại điểm (đa giác vẽ sau đè đa giác trước, như trên hình). */
function nenTai(s: Scene, x: number, y: number): string {
  let k = "ngoai";
  for (const g of s.ground) if (pointInPoly([x, y], g.poly)) k = g.kind;
  return k;
}

type DienTich = Record<string, number>;
const cong = (d: DienTich, k: string, v: number) => (d[k] = (d[k] ?? 0) + v);

function doLop(s: Scene, y0: number, m: Map<number, Khoang>, dt: DienTich, md: Khoang[]): { tam: number; ngoai: number } {
  let tam = 0;
  hinhThang(y0, m, () => (tam += 2));
  let ngoai = 0;
  for (const [i, k] of m) {
    const di = md[i] ?? [];
    const trong = giaoKhoang(k, di);
    const a = k.reduce((x, [p, q]) => x + q - p, 0);
    const b = trong.reduce((x, [p, q]) => x + q - p, 0);
    ngoai += (a - b) * DY;
    // phân loại theo nền: lấy mẫu mỗi 0,5 m
    const y = y0 + i * DY;
    for (const [p, q] of k) for (let x = p + 0.25; x < q; x += 0.5) cong(dt, nenTai(s, x, y), Math.min(0.5, q - x + 0.25) * DY);
  }
  return { tam, ngoai };
}

const pct = (a: number[], p: number) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * p))] : 0;
};
const f1 = (n: number) => n.toFixed(1).replace(".", ",");

const CHI = process.env.CHI?.split(",");
const dong: string[] = [];
let loi = 0;
const tong: { mu: DienTich; che: DienTich; quet: DienTich } = { mu: {}, che: {}, quet: {} };
const tg: number[] = [];
for (const f of readdirSync(D)
  .filter((x) => /^BM\d+\.json$/.test(x) && (!CHI || CHI.includes(x.slice(0, -5))))
  .sort()) {
  const s = JSON.parse(readFileSync(resolve(D, f), "utf8")) as Scene;
  const md = matDiDuoc(s).dai;
  for (const v of ["wrong", "right"] as VariantId[]) {
    const V = s.variants[v];
    const dt = { mu: {} as DienTich, che: {} as DienTich, quet: {} as DienTich };
    let ngoai = 0;
    let tamMax = 0;
    const ms: number[] = [];
    let coXiNhan = 0;
    let coQuet = 0;
    let khung = 0;
    for (let t = 0; t <= V.duration; t += 0.25) {
      const a = performance.now();
      const kq = tinhTamNhin(s, vocab, v, t);
      const q = vungQuet(s, vocab, v, t);
      ms.push(performance.now() - a);
      khung++;
      let tam = 0;
      for (const l of kq.lop) {
        for (const [ten, m] of [
          ["mu", l.mu],
          ["mu", l.muThap],
        ] as const) {
          const r = doLop(s, kq.y0, m, dt[ten], md);
          tam += r.tam;
          ngoai += r.ngoai;
        }
        tam += doLop(s, kq.y0, l.muNoi, {}, md).tam;
        if (l.muNoi.size) coXiNhan++;
      }
      if (kq.ban) {
        // tím: chỗ Bạn không thấy
        const r = doLop(s, kq.y0, kq.ban.che, dt.che, md);
        tam += r.tam;
        ngoai += r.ngoai;
      }
      for (const x of q) {
        const r = doLop(s, kq.y0, x.dai, dt.quet, md);
        tam += r.tam;
        ngoai += r.ngoai;
        coQuet++;
      }
      tamMax = Math.max(tamMax, tam);
    }
    for (const k of ["mu", "che", "quet"] as const) for (const [n, x] of Object.entries(dt[k])) cong(tong[k], n, x / khung);
    tg.push(...ms);
    if (ngoai > 0.01) loi++;
    const tb = (d: DienTich) => Object.values(d).reduce((a, b) => a + b, 0) / khung;
    const duong = (d: DienTich) => {
      const t = Object.values(d).reduce((a, b) => a + b, 0);
      return t ? Math.round((100 * ((d.asphalt ?? 0) + (d.concrete ?? 0) + (d.parking ?? 0))) / t) + "%" : "–";
    };
    dong.push(
      `| ${s.id} | ${V.label} | ${f1(tb(dt.mu))} | ${duong(dt.mu)} | ${f1(tb(dt.che))} | ${f1(tb(dt.quet))} | ${coXiNhan ? "có" : ""} | ${coQuet ? "có" : ""} | ${tamMax} | ${f1(pct(ms, 0.5))} / ${f1(pct(ms, 0.95))} | ${ngoai > 0.01 ? "**" + f1(ngoai) + " m²**" : "0"} |`,
    );
  }
}

const phan = (d: DienTich) => {
  const t = Object.values(d).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(d)
    .sort((a, b) => b[1] - a[1])
    .map(([k, x]) => `${k} ${Math.round((100 * x) / t)}%`)
    .join(", ");
};

const md = `# Visual QA vùng mù (MT-045 GĐ4) – tự sinh

> Sinh bằng \`npm run diem-mu:qa-vung\` (\`scripts/qa_diem_mu_vung.ts\`) – KHÔNG sửa tay. Mỗi cảnh, mỗi cách làm, mỗi 0,25 s: tính đúng
> các lớp như trang vẽ (vùng mù đỏ, bóng che tím, vùng quét cam), đo diện tích theo loại nền, số tam giác lớn nhất một khung (máy
> thường; máy yếu nối dải cách một ≈ một nửa) và thời gian tính trên máy chạy script (điện thoại chậm hơn vài lần).

- Cột **Ngoài mặt đi được**: diện tích vùng nằm ngoài chỗ người / xe có thể có mặt (trong nhà, trên sông, sau vật đặc) – phải bằng 0.
  Số cảnh lỗi: **${loi}**.
- Thời gian tính một lần đầy đủ (vùng mù + bóng che + vùng quét): trung vị ${f1(pct(tg, 0.5))} ms, 95% ≤ ${f1(pct(tg, 0.95))} ms, lớn nhất
  ${f1(Math.max(...tg))} ms. Trang tính vùng mù mỗi khung, bóng che + vùng quét ~10 lần / giây; máy yếu tất cả ≤ 12 lần / giây.
- Vùng đỏ nằm trên: ${phan(tong.mu)}.
- Vùng tím nằm trên: ${phan(tong.che)}.
- Vùng cam nằm trên: ${phan(tong.quet)}.
- Cầu vượt / hầm nhiều tầng: chỉ BM040 có cầu vượt, mọi người / xe đều ở mặt đất dưới gầm → chưa cần tính tầm nhìn nhiều tầng.

Diện tích tính theo trung bình mỗi khung (m²); "% trên đường" = phần vùng đỏ nằm trên mặt đường (nhựa, bê tông, bãi đỗ), phần còn lại
là vỉa hè, lề cỏ, đảo… (người đi bộ / xe có thể có mặt).

| Cảnh | Cách | Đỏ m² | % trên đường | Tím m² | Cam m² | Xi nhan | Rẽ | Tam giác max | ms trung vị / 95% | Ngoài mặt đi được |
|---|---|---|---|---|---|---|---|---|---|---|
${dong.join("\n")}
`;
if (CHI) console.log(dong.join("\n"));
else writeFileSync(resolve(import.meta.dirname, "../docs/diem-mu/qa-vung-mu.md"), md);
console.log(`QA vùng mù: ${dong.length} dòng, lỗi ngoài mặt đi được: ${loi}; ms trung vị ${f1(pct(tg, 0.5))}, 95% ${f1(pct(tg, 0.95))}`);
if (loi) process.exit(1);
