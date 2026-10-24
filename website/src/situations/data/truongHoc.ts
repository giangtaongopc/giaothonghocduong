// CHẶNG 2 – QUA TRƯỜNG TIỂU HỌC và CHẶNG 6 – CỔNG TRƯỜNG (tài liệu Doc/xaydungcactinhhuong.docx, viết lại theo góc
// nhìn học sinh đi xe đạp điện). Thời điểm, tốc độ các xe là thông số trò chơi – test (situations.test.ts) tính lại hậu
// quả từng lựa chọn từ khoảng cách thân xe và kiểm khớp với `outcome` khai báo ở đây.
// Căn cứ: chỉ ghi "luật" khi Luật 36/2024/QH15 thật sự nói điều đó (đoạn nguyên văn trong law36.ts). Các con số của tài
// liệu (cách 3 – 5 m, cách ngang 1 – 1,2 m, dưới 20 km/h, xi nhan từ 30 m…) là KHUYẾN CÁO kỹ năng, không phải luật.
import { PathBuilder, type Speed } from "../timeline";
import { across, LANE_X, north, south, ST } from "../street";
import type { Actor, Situation } from "../types";

const V = 5; // xe đạp điện ~18 km/h
const N = Math.PI / 2;
const S = -Math.PI / 2;

const keep = (at: number, v = V): Speed => [[at + 0.1, v]];
/** Phanh về 0 trong `dur` giây kể từ lúc chọn (+ trễ phản xạ `react`), đứng yên tới hết cảnh. */
const stop = (at: number, dur: number, react = 0.3): Speed => [
  [at + react, V],
  [at + react + dur, 0],
];
const stand = (id: string, x: number, y: number, h: number, look?: Actor["look"]): Actor => ({
  id,
  kind: "pedestrian",
  path: new PathBuilder(x, y, h).straight(1).build(),
  speed: [[0, 0]],
  look,
});
const parkedMoto = (id: string, x: number, y: number, color: string, helmet = "#FFFFFF"): Actor => ({
  id,
  kind: "moto",
  path: north(x, y, 1),
  speed: [[0, 0]],
  color,
  helmet,
});

// ── CHẶNG 2: QUA TRƯỜNG TIỂU HỌC ──────────────────────────────────────────────────────────────────────────────

// 1 ─ Phụ huynh trả con xong quay đầu đột ngột
const QD_T = 6.8; // lúc xe phụ huynh bắt đầu quay đầu
const quayDau: Situation = {
  id: "th-quay-dau",
  stage: "cong-truong-tieu-hoc",
  no: 1,
  title: "Xe vừa trả con bỗng quay đầu",
  brief: "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.",
  question: "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc" },
  decisionAt: 5.6,
  duration: 13,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -14), speed: [[0, V]] },
    {
      id: "phu-huynh",
      kind: "moto",
      color: "#C0392B",
      helmet: "#FFC20E",
      // đứng sát lề trước cổng, rồi vòng trái quay đầu cắt ngang làn để đi về phía Nam
      path: new PathBuilder(LANE_X.curb, 27, N).straight(0.6).arc(2.9, 180).straight(60).build(),
      speed: [
        [QD_T, 0],
        [QD_T + 1.2, 3.2],
        [QD_T + 3, 4.5],
      ],
      signals: [{ side: "left", from: QD_T - 1.6, to: QD_T + 2.5 }],
      label: "Quay đầu đột ngột",
    },
    stand("be", LANE_X.curb + 2.4, 28.5, 0),
    { id: "xe-sau", kind: "moto", color: "#2D6CDF", path: north(LANE_X.curb, 34, 1), speed: [[0, 0]] },
  ],
  hazard: "phu-huynh",
  choices: [
    {
      id: "giam-toc",
      text: "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.",
      outcome: "safe",
      me: stop(5.6, 2.6, 0.2),
      explain: "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng.",
    },
    {
      id: "di-tiep",
      text: "Cứ đi tiếp – xe đó đang đứng yên mà.",
      outcome: "crash",
      me: keep(5.6),
      explain: "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh.",
    },
    {
      id: "lach-trai",
      text: "Bấm còi rồi lách sang trái vượt lên cho nhanh.",
      outcome: "near",
      me: keep(5.6, 5.6),
      meShift: [[7.0, 1.6]],
      explain: "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp.",
    },
  ],
  lesson: "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.",
  basis: {
    laws: [
      { key: "D12_K3_E", gist: "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K3_H", gist: "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).",
  },
};

// 2 ─ Cửa ô tô mở bất ngờ
const MC_T = 4.15; // lúc cửa ô tô bật mở
const CAR_X = ST.half - 0.9 - 0.15; // ô tô đỗ sát lề: thân từ 4,2 tới 6,0
const moCua: Situation = {
  id: "th-mo-cua",
  stage: "cong-truong-tieu-hoc",
  no: 2,
  title: "Cửa ô tô bật mở",
  brief: "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.",
  question: "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc" },
  decisionAt: 2.9,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(3.55, -8), speed: [[0, V]] },
    { id: "o-to", kind: "car", color: "#2D6CDF", path: north(CAR_X, 16.6, 1), speed: [[0, 0]] },
    {
      id: "cua",
      kind: "door",
      color: "#2D6CDF",
      // mép ngoài cánh cửa: từ trong thân xe chìa ngang ra 0,9 m về phía làn em
      path: new PathBuilder(CAR_X - 0.85, 15.2, Math.PI).straight(2).build(),
      speed: [
        [MC_T, 0],
        [MC_T + 0.25, 3.6],
        [MC_T + 0.5, 0],
      ],
      label: "Cửa xe bật mở",
    },
  ],
  hazard: "cua",
  choices: [
    {
      id: "cach-xa",
      text: "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).",
      outcome: "safe",
      me: [
        [3.3, 4.2],
        [6, 4.2],
        [7, V],
      ],
      meShift: [
        [4.2, 2.3],
        [8, 2.3],
      ],
      explain: "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em.",
    },
    {
      id: "sat-suon",
      text: "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.",
      outcome: "crash",
      me: keep(2.9),
      explain: "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường.",
    },
    {
      id: "nhich-it",
      text: "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.",
      outcome: "near",
      me: keep(2.9),
      meShift: [[3.9, 0.95]],
      explain: "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc.",
    },
  ],
  lesson: "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.",
  basis: {
    laws: [
      { key: "D19_K2", gist: "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu." },
      { key: "D12_K3_E", gist: "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.",
  },
};

// 3 ─ Em bé chạy băng qua đường từ khe giữa hai ô tô đỗ
const BC_T = 4.6; // lúc em bé lao ra
const beChay: Situation = {
  id: "th-be-chay-qua",
  stage: "cong-truong-tieu-hoc",
  no: 3,
  title: "Em bé lao ra từ khe hai ô tô",
  brief: "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.",
  question: "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc" },
  decisionAt: 5.2,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -13), speed: [[0, V]] },
    { id: "o-to-1", kind: "car", color: "#E9ECEF", path: south(-CAR_X, 24, 1), speed: [[0, 0]] },
    { id: "o-to-2", kind: "car", color: "#2B3140", path: south(-CAR_X, 31.2, 1), speed: [[0, 0]] },
    {
      id: "be",
      kind: "pedestrian",
      look: "child",
      path: across(-CAR_X, 12, 25.6),
      // chạy qua đường tới vỉa hè trước cổng trường thì dừng (không chạy xuyên hàng rào)
      speed: [
        [BC_T, 0],
        [BC_T + 0.4, 2.8],
        [BC_T + 5.0, 2.8],
        [BC_T + 5.4, 0],
      ],
      label: "Em bé chạy qua đường",
    },
  ],
  hazard: "be",
  choices: [
    {
      id: "phanh",
      text: "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.",
      outcome: "safe",
      me: stop(5.2, 1.6, 0.3),
      explain: "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn.",
    },
    {
      id: "bam-coi",
      text: "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.",
      outcome: "crash",
      me: keep(5.2),
      explain: "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh.",
    },
    {
      id: "tang-toc",
      text: "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.",
      outcome: "near",
      me: [[6.0, 7.2]],
      explain: "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm.",
    },
  ],
  lesson: "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.",
  basis: {
    laws: [
      { key: "D12_K3_E", gist: "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D30_K2_A", gist: "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường." },
    ],
    skill: "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.",
  },
};

// 4 ─ Xe dừng mua đồ ăn sáng che khuất vạch qua đường
const BM_T = 2.1; // lúc bạn học sinh bước xuống vạch
const banhMi: Situation = {
  id: "th-xe-banh-mi",
  stage: "cong-truong-tieu-hoc",
  no: 4,
  title: "Đám đông che vạch qua đường",
  brief: "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.",
  question: "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc", cart: true },
  decisionAt: 2.0,
  duration: 9,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -4), speed: [[0, 6]] },
    parkedMoto("m1", LANE_X.curb, 11.5, "#E67E22"),
    parkedMoto("m2", LANE_X.curb - 0.1, 14, "#8E44AD", "#FFC20E"),
    parkedMoto("m3", LANE_X.curb, 16.5, "#16A085"),
    parkedMoto("m4", LANE_X.curb + 0.1, 18.6, "#C0392B", "#2D6CDF"),
    {
      id: "hoc-sinh",
      kind: "pedestrian",
      look: "child",
      path: across(ST.half + 1.2, -ST.half - 1.5, ST.zebraY - 0.6),
      speed: [
        [BM_T, 0],
        [BM_T + 0.3, 1.5],
      ],
      label: "Bạn nhỏ qua đường",
    },
  ],
  hazard: "hoc-sinh",
  choices: [
    {
      id: "cham-lai",
      text: "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.",
      outcome: "safe",
      me: [
        [2.3, 6],
        [3.4, 1.5],
        [4.2, 0],
      ],
      explain: "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch.",
    },
    {
      id: "giu-toc",
      text: "Giữ tốc độ – vạch qua đường phía trước đang trống mà.",
      outcome: "crash",
      me: keep(2.0, 6),
      explain: "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh.",
    },
    {
      id: "bam-coi",
      text: "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.",
      outcome: "near",
      me: [[2.5, 7.5]],
      explain: "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe.",
    },
  ],
  lesson: "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.",
  basis: {
    laws: [
      { key: "D12_K3_A", gist: "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại." },
      { key: "D12_K3_C", gist: "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).",
  },
};

// 5 ─ Bé ngồi sau làm rơi mũ, nhảy xuống nhặt
const RM_T = 4.4; // lúc xe phía trước phanh gấp
const roiMu: Situation = {
  id: "th-roi-mu",
  stage: "cong-truong-tieu-hoc",
  no: 5,
  title: "Bé làm rơi mũ bảo hiểm",
  brief: "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.",
  question: "Em đang bám khá sát sau xe chở bé. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc" },
  decisionAt: 2.4,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -40), speed: [[0, V]] },
    {
      id: "xe-cho-be",
      kind: "moto",
      color: "#16A085",
      helmet: "#E5383B",
      path: north(LANE_X.motoLeft, -40),
      s0: 4.6,
      speed: [
        [0, V],
        [RM_T, V],
        [RM_T + 0.9, 0],
      ],
      // bé ngồi sau cầm mũ trên tay; lúc xe phanh gấp thì mũ tuột rơi, bé nhảy xuống nhặt
      passenger: { until: RM_T + 1.1, dropAt: RM_T, helmet: "#E5383B" },
    },
    {
      id: "mu",
      kind: "helmet",
      color: "#E5383B",
      // rơi từ tay bé (bên trái, sau người lái) xuống mặt đường, lăn ngược lại một chút
      path: new PathBuilder(LANE_X.motoLeft - 0.36, -40 + 4.6 + V * RM_T - 0.95 - 0.58, S).straight(2).build(),
      from: RM_T,
      speed: [
        [RM_T, 0],
        [RM_T + 0.35, 0.6],
        [RM_T + 0.8, 0],
      ],
      label: "Mũ bảo hiểm rơi",
    },
    {
      id: "be",
      kind: "pedestrian",
      look: "child",
      // nhảy xuống bên trái phía sau xe, lùi lại nhặt mũ giữa làn
      path: new PathBuilder(LANE_X.motoLeft - 0.5, -40 + 4.6 + V * RM_T + (V * 0.9) / 2 - 1.6, S).straight(3).build(),
      from: RM_T + 1.1,
      speed: [
        [RM_T + 1.1, 0],
        [RM_T + 1.4, 1.3],
        [RM_T + 2.6, 1.3],
        [RM_T + 2.8, 0],
      ],
      label: "Bé nhảy xuống nhặt mũ",
    },
  ],
  hazard: "be",
  choices: [
    {
      id: "gian-ra",
      text: "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.",
      outcome: "safe",
      me: [
        [3.4, 3.2],
        [RM_T + 0.3, 3.2],
        [RM_T + 1.5, 0],
      ],
      explain: "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp.",
    },
    {
      id: "bam-sat",
      text: "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.",
      outcome: "crash",
      me: [
        [RM_T + 0.5, V],
        [RM_T + 1.3, 0],
      ],
      explain: "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp.",
    },
    {
      id: "vuot-trai",
      text: "Lách sang trái vượt lên trước xe chở bé.",
      outcome: "crash",
      me: keep(2.4, 5.3),
      meShift: [
        [3.6, 0.7],
        [9, 0.7],
      ],
      explain: "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách.",
    },
  ],
  lesson: "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.",
  basis: {
    laws: [{ key: "D12_K3_E", gist: "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." }],
    skill: "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.",
  },
};

// 6 ─ Bảo vệ trường dừng xe cho đoàn học sinh qua đường
const baoVe: Situation = {
  id: "th-bao-ve",
  stage: "cong-truong-tieu-hoc",
  no: 6,
  title: "Bảo vệ giơ biển dừng",
  brief: "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.",
  question: "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "tieu-hoc" },
  decisionAt: 4.2,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -24), speed: [[0, V]] },
    stand("bao-ve", 0.4, ST.zebraY + 1.6, S, "guard"),
    ...[0, 1, 2].map(
      (i): Actor => ({
        id: `hs-${i + 2}`,
        kind: "pedestrian",
        look: "child",
        path: across(-ST.half - 1, ST.half + 2, ST.zebraY - 0.9 + i * 0.9),
        s0: -1.3 * (i + 1),
        speed: [[0, 1.2]],
      }),
    ),
    {
      id: "hs-1",
      kind: "pedestrian",
      look: "child",
      path: across(-ST.half - 1, ST.half + 2, ST.zebraY - 0.6),
      s0: 0,
      speed: [[0, 1.2]],
      label: "Đoàn học sinh qua đường",
    },
  ],
  hazard: "hs-1",
  choices: [
    {
      id: "dung",
      text: "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.",
      outcome: "safe",
      me: [
        [5.4, 3],
        [8.6, 0],
      ],
      explain: "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn.",
    },
    {
      id: "tang-toc",
      text: "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.",
      outcome: "near",
      me: [[5.2, 6.6]],
      explain: "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được.",
    },
    {
      id: "di-tiep",
      text: "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.",
      outcome: "crash",
      me: keep(4.2),
      explain: "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu.",
    },
  ],
  lesson: "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.",
  basis: {
    laws: [
      { key: "D12_K3_K", gist: "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K3_A", gist: "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.",
  },
};

// ── CHẶNG 6: CỔNG TRƯỜNG ──────────────────────────────────────────────────────────────────────────────────────

// 7 ─ Sắp trễ giờ, lạng lách qua khe giữa dòng xe
const LL_T = 3.2; // lúc xe bên trái nhích sang phải
const langLach: Situation = {
  id: "ct-lang-lach",
  stage: "cong-truong",
  no: 1,
  title: "Sắp trễ giờ – có nên len lỏi?",
  brief: "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.",
  question: "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "thpt" },
  decisionAt: 2.2,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -6), speed: [[0, V]] },
    { id: "xe-phai", kind: "moto", color: "#E67E22", path: north(LANE_X.moto + 0.4, 10), speed: [[0, 1.2]] },
    {
      id: "xe-trai",
      kind: "moto",
      color: "#8E44AD",
      helmet: "#FFC20E",
      // nhích dần sang phải (chiếm khe) khi dòng xe dồn lại
      path: new PathBuilder(2.4, 10, N).straight(3.5).to(3.6, 18).straight(40).build(),
      speed: [
        [0, 1.2],
        [LL_T, 1.2],
        [LL_T + 0.6, 2],
      ],
      label: "Xe bên cạnh nhích sang",
    },
    { id: "xe-truoc", kind: "moto", color: "#2D6CDF", path: north(LANE_X.motoLeft, 27), speed: [[0, 1.2]] },
    { id: "o-to", kind: "car", color: "#E9ECEF", path: north(LANE_X.car - 0.6, 14), speed: [[0, 1.2]] },
  ],
  hazard: "xe-trai",
  choices: [
    {
      id: "theo-hang",
      text: "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.",
      outcome: "safe",
      me: [
        [3, 2.5],
        [4.4, 1.2],
      ],
      explain: "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai.",
    },
    {
      id: "len-khe",
      text: "Tăng ga lách vào khe giữa hai xe để lên trước.",
      outcome: "crash",
      me: keep(2.2, 5.4),
      explain: "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã.",
    },
    {
      id: "len-cham",
      text: "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.",
      outcome: "near",
      me: [[3.2, 2.6]],
      explain: "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn.",
    },
  ],
  lesson: "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.",
  basis: {
    laws: [{ key: "D9_K5", gist: "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng." }],
    skill: "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.",
  },
};

// 8 ─ Rẽ trái vào cổng trường cắt ngang xe đi thẳng
const RT_TURN = 34.5; // y bắt đầu cua trái vào cổng
const reTrai: Situation = {
  id: "ct-re-trai",
  stage: "cong-truong",
  no: 2,
  title: "Rẽ trái vào cổng trường",
  brief: "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.",
  question: "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "thpt" },
  decisionAt: 2.3,
  duration: 12,
  actors: [
    {
      id: "me",
      kind: "me",
      path: new PathBuilder(-LANE_X.motoLeft, 55, S)
        .straight(55 - RT_TURN)
        .arc(4.5, 90)
        .straight(16)
        .build(),
      speed: [[0, V]],
      signals: [{ side: "left", from: 0, to: 30 }],
    },
    { id: "di-thang", kind: "moto", color: "#C0392B", helmet: "#2D6CDF", path: north(LANE_X.moto - 0.3, -60), s0: 52.2, speed: [[0, 6]], label: "Xe đi thẳng" },
    { id: "o-to", kind: "car", color: "#E9ECEF", path: north(LANE_X.car, -60), s0: 64, speed: [[0, 6.5]] },
    stand("hs-cong-1", ST.half + 4.8, ST.gateY - 2.2, Math.PI),
    stand("hs-cong-2", ST.half + 5.4, ST.gateY + 1.5, Math.PI),
  ],
  hazard: "di-thang",
  choices: [
    {
      id: "nhuong",
      text: "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.",
      outcome: "safe",
      me: [
        [3, V],
        [4.1, 0],
        [8.4, 0],
        [9.6, 3.5],
      ],
      explain: "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng.",
    },
    {
      id: "re-luon",
      text: "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.",
      outcome: "crash",
      me: keep(2.3),
      explain: "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm.",
    },
    {
      id: "tang-toc",
      text: "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.",
      outcome: "near",
      me: [[3.2, 5.8]],
      explain: "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm.",
    },
  ],
  lesson: "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.",
  basis: {
    laws: [{ key: "D15_K2", gist: "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác." }],
    skill: "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).",
  },
};

// 9 ─ Leo vỉa hè để vào cổng cho nhanh
const viaHe: Situation = {
  id: "ct-via-he",
  stage: "cong-truong",
  no: 3,
  title: "Leo vỉa hè cho nhanh?",
  brief: "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.",
  question: "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "thpt" },
  decisionAt: 2.4,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.motoLeft, -10), speed: [[0, V]] },
    parkedMoto("q1", LANE_X.motoLeft, 9, "#E67E22"),
    parkedMoto("q2", LANE_X.moto + 0.6, 10.5, "#8E44AD", "#FFC20E"),
    { id: "q3", kind: "car", color: "#2D6CDF", path: north(LANE_X.car, 12), speed: [[0, 0]] },
    parkedMoto("q4", LANE_X.motoLeft, 12.5, "#16A085"),
    {
      id: "di-bo",
      kind: "pedestrian",
      path: south(ST.half + 1.6, 20, 40),
      speed: [[0, 1.3]],
      label: "Bạn đi bộ trên vỉa hè",
    },
  ],
  hazard: "di-bo",
  choices: [
    {
      id: "xep-hang",
      text: "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.",
      outcome: "safe",
      me: stop(2.4, 1.2, 0.2),
      explain: "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm.",
    },
    {
      id: "leo-via-he",
      text: "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.",
      outcome: "crash",
      me: keep(2.4),
      meShift: [
        [3.4, -3.9],
        [9, -2.6],
      ],
      explain: "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ.",
    },
    {
      id: "via-he-cham",
      text: "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.",
      outcome: "near",
      me: [
        [3.4, 2.4],
        [6.4, 2.4],
        [7.2, 0],
      ],
      meShift: [
        [3.4, -2.6],
        [9, -2.6],
      ],
      others: {
        "di-bo": [
          [4.4, 1.3],
          [4.8, 0],
        ],
      },
      explain: "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm.",
    },
  ],
  lesson: "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.",
  basis: {
    laws: [
      { key: "D31_K2", gist: "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33." },
      { key: "D33_K3_B", gist: "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác." },
    ],
    skill: "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.",
  },
};

export const TIEU_HOC: Situation[] = [quayDau, moCua, beChay, banhMi, roiMu, baoVe];
export const CONG_TRUONG: Situation[] = [langLach, reTrai, viaHe];
