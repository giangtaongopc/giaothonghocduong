// TÀI LIỆU PHƯƠNG PHÁP (đặc tả mục 9) → docs/vung-mu-phuong-phap.md. Lời viết sẵn ở đây, MỌI CON SỐ lấy từ dữ liệu / báo
// cáo đã tính (data/<xe>.json, docs/vung-mu/*-bao-cao.md, gd3-bao-cao.md, hieu-chinh-guong.md) + đo đồng nhất 2D–3D ngay
// khi chạy – tài liệu luôn khớp phiên bản đang dùng.
//   npm run vision:method   (chạy sau vision:calibrate → vision:specs-doc → vision:export → vision:compute → vision:gd3)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildScene } from "../src/game/vision/scene";
import { pointChannels } from "../src/game/vision/query";
import { classify, FEATURE_TOL, featureSamples, meets, meetsIndirect, personHeights, STATE, traceVision, ALGO_VERSION } from "../src/game/vision/trace";
import {
  MIRROR_SETUPS,
  PERSONS,
  SOURCES,
  SPEC_VERSION,
  VISION_VEHICLES,
  flattenParams,
  type MirrorClass,
  type VisionVehicleId,
} from "../src/game/vision/specs";
import { STANDARD_SETUP, VisionTable, type VisionDataFile } from "../src/game/vision/visionData";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const IDS = Object.keys(VISION_VEHICLES) as VisionVehicleId[];
const f1 = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const read = (p: string) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const section = (md: string, from: string, to?: RegExp) => {
  const i = md.indexOf(from);
  if (i < 0) return "_(chưa có – chạy lại script tương ứng)_";
  const rest = md.slice(i + from.length);
  const j = to ? rest.search(to) : -1;
  return (j >= 0 ? rest.slice(0, j) : rest).trim();
};

// ---- diện tích (cấu hình chuẩn, cả 3 loại người) ----
const tables = Object.fromEntries(IDS.map((id) => [id, new VisionTable(JSON.parse(read(`src/game/vision/data/${id}.json`)) as VisionDataFile)]));
const areaRows = IDS.map((id) => {
  const t = tables[id];
  const z = t.zoneAreas("xe-may");
  return `| ${VISION_VEHICLES[id].name} | ${f1(z.FRONT)} | ${f1(z.RIGHT)} | ${f1(z.LEFT)} | ${f1(z.REAR)} | **${f1(t.area("xe-may"))}** | ${f1(t.area("xe-dap"))} | ${f1(t.area("di-bo"))} | ${f1(t.area("xe-may", "b"))} |`;
});
const setupRows = IDS.map(
  (id) => `| ${VISION_VEHICLES[id].name} | ${(["a", "b", "c", "d"] as const).map((s) => f1(tables[id].area("xe-may", s))).join(" | ")} |`,
);

// ---- hội tụ (báo cáo vision:compute) ----
const convRows = IDS.map((id) => {
  const md = read(`docs/vung-mu/${id}-bao-cao.md`);
  const diffs = [...md.matchAll(/\|\s*([\d,]+)%\s*[✓✗]\s*\|/g)].map((m) => Number(m[1].replace(",", ".")));
  return `| ${VISION_VEHICLES[id].name} | ${diffs.length ? f1(Math.max(...diffs)) + "%" : "–"} | ${diffs.length} | ${diffs.length && Math.max(...diffs) < 2 ? "ĐẠT" : "–"} |`;
});

// ---- đồng nhất 2D–3D (đặc tả 8.7): bản đồ tính sẵn vs truy vấn từng điểm, 1.000 điểm, bỏ ô biên ----
function consistency(id: VisionVehicleId, seed: number) {
  const spec = VISION_VEHICLES[id];
  const map = traceVision(spec, "xe-may", { cell: 0.25, mirrorSamples: 256 });
  const st = classify(map, "b");
  const sc = buildScene(spec);
  const heights = personHeights("xe-may");
  const ids = sc.mirrors.filter((m) => (MIRROR_SETUPS.b.classes as readonly MirrorClass[]).includes(m.cls)).map((m) => m.id);
  const g = map.grid;
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 2 ** 32);
  const vis = (x: number) => (x === STATE.BLIND ? 0 : 1);
  let tested = 0;
  let boundary = 0;
  let bad = 0;
  while (tested + boundary < 1000) {
    const i = 1 + Math.floor(rnd() * (g.nu - 2));
    const j = 1 + Math.floor(rnd() * (g.nv - 2));
    const v0 = st[j * g.nu + i];
    if (v0 === STATE.BODY) continue;
    let edge = false;
    for (let dj = -1; dj <= 1 && !edge; dj++)
      for (let di = -1; di <= 1; di++) if (vis(st[(j + dj) * g.nu + i + di]) !== vis(v0) || st[(j + dj) * g.nu + i + di] === STATE.BODY) edge = true;
    if (edge) {
      boundary++;
      continue;
    }
    tested++;
    const u = g.u0 + (i + 0.5) * g.cell;
    const v = g.v0 + (j + 0.5) * g.cell;
    let direct = 0;
    let all = 0;
    heights.forEach((z, k) => {
      for (const zk of featureSamples(k, z)) {
        const ch = pointChannels(sc, [u, v, zk], { mirrors: ids });
        if (ch.includes("direct")) direct |= 1 << k;
        if (ch.length) all |= 1 << k;
      }
    });
    const q = meets(direct, heights.length, "macDinh") || meetsIndirect(all, heights.length, "macDinh") ? 1 : 0;
    if (q !== vis(v0)) bad++;
  }
  return { tested, boundary, bad };
}
const cons = (["container", "xe-buyt"] as const).map((id, k) => ({ id, ...consistency(id, k ? 11 : 7) }));

// ---- hiệu chỉnh gương, độ nhạy, so sánh ----
const calib = section(read("docs/vung-mu/hieu-chinh-guong.md"), "| Xe | Gương |", /\n\n/);
const gd3 = read("docs/vung-mu/gd3-bao-cao.md");
const sens = section(gd3, "### Thông số ảnh hưởng mạnh nhất", /\n## /);
const compare = section(gd3, "## 3. So sánh định tính", /\n## /);
const sweep = section(gd3, "## 1. Vùng quét khi rẽ", /\n## /);

// ---- thông số + nguồn ----
const params = IDS.flatMap((id) => flattenParams(VISION_VEHICLES[id]));
const assumed = params.filter((p) => SOURCES[p.s].kind === "gia-dinh").length;
const usedSources = [...new Set(params.map((p) => p.s))];
const sourceRows = Object.entries(SOURCES).map(
  ([k, s]) =>
    `| \`${k}\` | ${s.kind === "gia-dinh" ? "giả định" : s.kind} | ${s.title} | ${usedSources.includes(k as keyof typeof SOURCES) || k === "qcvn09-2024-pl-c" ? "có" : "–"} |`,
);
const persons = Object.values(PERSONS).map((p) => `| ${p.name} | ${p.points.map((q) => `${q.label} ${f1(q.z.v)} m`).join("; ")} |`);

const doc = `# Phương pháp tính vùng mù hình học – Giao Thông Học Đường

> Sinh tự động bằng \`npm run vision:method\` (scripts/vision_method.ts) – không sửa tay. Phiên bản thông số **${SPEC_VERSION}**, thuật toán **${ALGO_VERSION}**.
> Hình minh hoạ: \`docs/vung-mu/hinh/<xe>.png\` (6 xe). Bảng thông số đầy đủ: \`docs/vung-mu-thong-so.md\`.

Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.

---

## PHẦN A – DỄ HIỂU

### 1. Mô hình làm gì?

Tài xế chỉ thấy được một chỗ trên đường khi có **một đường nhìn không bị che** từ mắt tới chỗ đó: hoặc nhìn thẳng qua kính (kính chắn gió, kính cửa hai bên), hoặc nhìn vào gương rồi ánh nhìn **phản xạ** ra ngoài. Mô hình dựng lại cabin, thân xe, gương của từng loại xe bằng các khối hình học đơn giản, rồi **thử từng đường nhìn** (dò tia) tới mọi ô vuông 25 cm × 25 cm quanh xe:

- Nhìn thẳng: từ mắt tới ô, đường nhìn phải đi ra **qua ô kính** (không qua vách cabin, táp-lô, cột kính) và **không bị thân xe che**.
- Qua gương: đường nhìn từ mắt tới mặt gương, phản xạ theo đúng định luật phản xạ (góc tới bằng góc phản xạ – gương lồi thì pháp tuyến đổi theo từng điểm), rồi đi tới ô mà không bị thân xe che.
- Một ô là **vùng mù** khi người đứng ở đó **không lộ đủ** cho tài xế thấy bằng bất kỳ cách nào.

### 2. Người bị khuất cao bao nhiêu?

Mỗi người được biểu diễn bằng vài điểm đặc trưng theo chiều cao (giả định – chờ số liệu nhân trắc học):

| Người | Điểm đặc trưng |
|---|---|
${persons.join("\n")}

**Tiêu chí "tài xế thấy"** (mặc định): thấy được **đỉnh đầu / đỉnh mũ**, hoặc thấy **≥ 30%** số điểm đặc trưng. Một người chỉ lộ chút ít không được tính là "thấy".

### 3. Gương: căn cứ quy chuẩn

- **QCVN 09:2024/BGTVT Phụ lục C mục C.1:** xe phải lắp ít nhất **02 gương chính loại II hoặc III**, mỗi bên một gương; gương loại I, IV (góc rộng), V (quan sát gần), VI (phía trước) là **tuỳ chọn** của nhà sản xuất. → **Vùng mù chuẩn** của trang web (sơ đồ đỏ, chấm điểm màn chơi) dùng **cấu hình (${STANDARD_SETUP}) – chỉ 2 gương chính**, đúng mức bắt buộc.
- **QCVN 33:2024/BGTVT Phụ lục A:** mỗi loại gương phải cho người lái thấy một phần mặt đường quy định (gương chính: dải 1 m sát thân xe từ 4 m sau điểm mắt, dải 5 m từ 30 m). Mô hình **xoay gương** cho tới khi thấy trọn phần đường bắt buộc và chọn **gương ít cong nhất còn đạt** (mục 2.1.3.2: gương lồi r ≥ 1.200 mm với loại II) – nghĩa là vùng mù tính ra là **lớn nhất có thể** với một chiếc xe vẫn đúng quy chuẩn (nghiêng về phía an toàn cho học sinh).
- Phần "Thí nghiệm" trên trang cho bật thêm: (b) gương góc rộng, (c) gương quan sát gần + gương phía trước, (d) camera – để thấy vùng mù thu hẹp tới đâu.

### 4. Kết quả: 6 loại xe (cấu hình ${STANDARD_SETUP}, người đi xe máy)

| Xe | Phía trước (m²) | Bên phải | Bên trái | Phía sau | Tổng | Tổng – xe đạp | Tổng – đi bộ | Tổng nếu có gương góc rộng (b) |
|---|---|---|---|---|---|---|---|---|
${areaRows.join("\n")}

"Phía sau" tính tới hết khung lưới phía sau đuôi xe (10 m), hai bên tính tới 8 m ngoài thân xe – vùng mù thật còn kéo dài hơn khung tính.

**Thêm gương làm vùng mù nhỏ lại (m², người đi xe máy):**

| Xe | (a) 2 gương chính | (b) + góc rộng | (c) + quan sát gần, phía trước | (d) + camera |
|---|---|---|---|---|
${setupRows.join("\n")}

### 5. Mô hình cho thấy gì?

- **Bên phải luôn mù rộng hơn bên trái** (tài xế ngồi bên trái, gương phải ở xa) – ở cả 6 xe.
- **Ngay sát mũi xe** cabin cao (container, xe tải, xe trộn, xe bồn) che khuất người thấp; xe đầu bằng kính thấp (xe buýt, xe giường nằm) gần như chỉ còn "bóng" của hai cột kính.
- **Ngay sau đuôi xe** thân xe che kín – không gương nào thấy.
- **Gương chính chỉ bắt buộc thấy dải sát thân xe:** cách thân xe hơn một mét, ngang thân xe, là chỗ cả gương lẫn mắt tài xế không với tới (cấu hình bắt buộc tối thiểu).
- **Thêm gương góc rộng xoá gần hết vùng mù hai bên** – nhưng hình trong gương lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót; vì vậy màn chơi vẫn coi "chỉ hiện trong gương cầu lồi" là chỗ nguy hiểm.

### 6. Giới hạn của mô hình

- Kích thước xe, vị trí ghế lái, chỗ lắp và cỡ gương là **giả định** (chưa có catalogue): **${assumed}/${params.length}** thông số còn là giả định. Hình dạng vùng mù đúng về nguyên lý; con số cụ thể khác theo từng mẫu xe.
- Cabin, thân xe là **khối hộp**; chưa có gạt mưa, khung cửa, hàng hoá, người ngồi ghế phụ, kính bẩn / mưa / đêm.
- Tài xế được coi là quay đầu tối đa ±60° và thấy thêm ±60° quanh hướng nhìn; không mô hình sự chú ý (có thấy nhưng không để ý).
- Mặt đường phẳng, xe đi thẳng (trừ phần "vùng quét khi rẽ" và rơ moóc gập khi tính từng điểm).
- Người được biểu diễn bằng 4 điểm theo chiều cao, không có bề rộng thân người.

---

## PHẦN B – PHỤ LỤC KỸ THUẬT

### B1. Cảnh hình học (src/game/vision/scene.ts)

- Toạ độ \`[u, v, z]\`: u sang phải, v về phía trước (âm = sau cản trước), z lên; gốc tại tâm cản trước trên mặt đường.
- Cabin: hộp kín; **ô kính** = kính chắn gió (trên mép táp-lô, giữa hai cột A) + kính cửa trái / phải (giữa bệ cửa và mép trên, trước mép sau kính).
- Vật che: thân sau / bồn / khoang khách (hộp), rơ moóc (hộp xoay quanh chốt kéo khi gập), khung gầm đầu kéo, chính cabin (với tia đi từ gương).
- **Vùng mắt:** tâm + 6 điểm biên của elipxoit (ngang ±0,10 m, dọc ±0,05 m, trước–sau ±0,10 m). Một điểm thấy được nếu thấy từ ÍT NHẤT một điểm của vùng mắt.
- **Gương:** hướng chỉnh \`aim\` = tia phản xạ tại tâm gương; pháp tuyến n ∝ aim − d₀ (d₀: mắt → tâm gương); gương lồi: tâm cầu = tâm gương − n·r.

### B2. Thuật toán (src/game/vision/trace.ts)

\`\`\`
với mỗi loại người, mỗi ô lưới 0,25 m quanh xe:
  NHÌN TRỰC TIẾP – dò ngược: với mỗi điểm đặc trưng (dải dày ${2 * FEATURE_TOL} m – đỉnh đầu chỉ tính xuống dưới), với mỗi điểm mắt:
      tia mắt → điểm: ra khỏi cabin qua ô kính? lệch hướng ≤ quay đầu + nửa góc nhìn? không bị vật che chắn?
  QUA GƯƠNG – dò thuận: lấy mẫu N×N điểm trên mặt gương (N = 256), với mỗi điểm mắt:
      tia mắt → điểm gương (ra qua ô kính) → phản xạ r = d − 2(d·n)n → đi tới độ cao từng điểm đặc trưng,
      đánh dấu mọi ô trong VẾT CHÙM TIA (bán kính theo khoảng cách giữa các tia), dừng khi gặp vật che
  CAMERA – dò thuận trong hình chóp góc nhìn
  PHÂN LOẠI ô theo cấu hình gương: trực tiếp / chỉ qua gương / chỉ qua camera / MÙ (tiêu chí mục A2)
\`\`\`

- Hội tụ: so diện tích vùng mù với N và 2N tia / cạnh gương – phải đổi < 2% (đặc tả 3.4).
- **Truy vấn từng điểm (src/game/vision/query.ts)** cho thời gian thực (màn chơi, chế độ lái, thuật toán A): gương phẳng – phương pháp ảnh ảo; gương lồi – lặp tìm điểm phản xạ (pháp tuyến là phân giác); camera – thử hình chóp. Dùng CÙNG cảnh và cùng phép thử che khuất với bản đồ.
- **Hiệu chỉnh gương (src/game/vision/calibrate.ts):** điểm mặt đường bắt buộc theo QCVN 33 Phụ lục A; thử bán kính cho phép từ ít cong tới cong nhất, xoay hướng ±30° (bước 2°), chọn gương ít cong nhất có hướng thấy 100%, hướng ở giữa vùng đạt.

### B3. Hiệu chỉnh gương theo QCVN 33:2024 (docs/vung-mu/hieu-chinh-guong.md)

| Xe | Gương |${calib}

### B4. Kiểm chứng (đặc tả mục 8)

**8.1–8.4 test tự động** (\`src/game/vision/*.test.ts\`, chạy mỗi lần build): phản xạ gương phẳng = ảnh ảo đối xứng; tấm chắn đơn giản che đúng; gương lồi thấy rộng hơn gương phẳng cùng cỡ; xe đối xứng + tài xế giữa → vùng mù đối xứng; thêm gương / camera không bao giờ làm vùng mù lớn hơn; người thấp hơn → vùng mù phía trước không nhỏ hơn.

**8.3 Hội tụ** (N = 256 so với 512 tia / cạnh gương, mọi loại người × cấu hình):

| Xe | Chênh lệch diện tích lớn nhất | Số phép so | Kết quả |
|---|---|---|---|
${convRows.join("\n")}

**8.7 Đồng nhất 2D–3D** – bản đồ tính sẵn so với hàm truy vấn từng điểm (cấu hình b, người đi xe máy), 1.000 ô ngẫu nhiên, bỏ ô biên vùng mù:

| Xe | Ô đem so (không ở biên) | Ô biên bỏ qua | Ô lệch | Tỉ lệ lệch |
|---|---|---|---|---|
${cons.map((c) => `| ${VISION_VEHICLES[c.id].name} | ${c.tested} | ${c.boundary} | ${c.bad} | ${f1((c.bad / c.tested) * 100)}% |`).join("\n")}

**8.5 Độ nhạy** (đổi chiều cao mắt ±10 cm, góc gương ±5°, vị trí ghế ±10 cm – docs/vung-mu/gd3-bao-cao.md):

${sens}

**8.6 So sánh định tính với hình minh hoạ chính thống:**

${compare}

Câu khuyến cáo của Cục Cảnh sát giao thông ("Không thấy gương chiếu hậu của xe lớn – Tuyệt đối không đi gần!") **chưa có văn bản gốc trong kho** – chưa đưa lên trang.

### B5. Vùng quét khi rẽ

${sweep}

### B6. Dùng chung một nguồn

| Nơi dùng | Cách dùng |
|---|---|
| Trang chuyên đề (sơ đồ 6 xe, câu chuyện 3D) | đa giác 4 vùng từ \`data/zones.json\` (cấu hình ${STANDARD_SETUP}, người đi xe đạp) |
| Thí nghiệm trên trang chuyên đề | bảng tra \`data/<xe>.json\` (3 người × 4 cấu hình) + mô hình 3D sinh từ cảnh (model3d.ts) |
| 3 màn chơi (6 xe) | vùng mù = đa giác hình học (heavy.ts); nhìn từ ghế lái = truy vấn từng điểm (query.ts); vị trí ô / xe máy tự dời theo hình học từng xe |
| Chế độ lái xe | cabin + gương sinh từ thông số (cabin.ts), tầm nhìn = truy vấn từng điểm |
| Thuật toán A (kiểm định tình huống) | tầm nhìn tài xế xe lớn = truy vấn từng điểm (motorbikeVisibility → query.ts); "chỉ thấy qua gương cầu lồi" được tính như khuất (đúng cấu hình chuẩn) |

### B7. Nguồn thông số

| Mã | Loại | Nội dung | Đang dùng |
|---|---|---|---|
${sourceRows.join("\n")}

### B8. Tái lập kết quả

\`\`\`
npm run vision:calibrate   # hiệu chỉnh gương theo QCVN 33 → data/mirrorCalibration.ts
npm run vision:specs-doc   # bảng thông số → docs/vung-mu-thong-so.md
npm run vision:export      # bản đồ tính sẵn 6 xe → data/<xe>.json + zones.json (~45 phút)
npm run vision:compute -- <xe>   # báo cáo + hội tụ từng xe → docs/vung-mu/<xe>-bao-cao.md
npm run vision:gd3         # vùng quét, độ nhạy, so sánh → docs/vung-mu/gd3-bao-cao.md
npm run vision:figures     # 6 hình SVG → docs/vung-mu/hinh/ (PNG: chụp SVG bằng trình duyệt, tỉ lệ 2x)
npm run vision:method      # tài liệu này
\`\`\`

### B9. Còn cần nguồn

- Catalogue 6 xe: kích thước, vị trí ghế lái (điểm H), chỗ lắp + cỡ gương, bán kính quay vòng – thay ${assumed} thông số giả định.
- Bảng chiều cao học sinh 11–15 tuổi (THCS) – thay chiều cao người đi xe đạp tạm 1,70 m.
- Văn bản gốc khuyến cáo "4 vùng mù" của Cục Cảnh sát giao thông.
- Gương quan sát gần (loại V) và gương phía trước (loại VI) của một số xe chưa đạt phạm vi QCVN 33 với vị trí / cỡ giả định – cần vị trí, cỡ gương thật (chỉ ảnh hưởng cấu hình c, d).
`;
writeFileSync(join(ROOT, "docs", "vung-mu-phuong-phap.md"), doc);
console.log("→ docs/vung-mu-phuong-phap.md", cons.map((c) => `${c.id} lệch ${c.bad}/${c.tested}`).join(", "));
