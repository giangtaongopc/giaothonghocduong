// CHẶNG "NGÃ BA, KHÚC CUA, XE ƯU TIÊN" – tình huống NHIỀU XE CÙNG LÚC (2–4 xe / người tương tác) có BIỂN BÁO QCVN 41
// trong cảnh. Học sinh đi xe đạp điện / xe máy. Mỗi lựa chọn sai nguy hiểm với một xe cụ thể (Choice.hazard).
// Xe bị nhà / tường che khuất KHÔNG có nhãn nổi (nhãn vẽ đè lên mọi thứ – sẽ lộ xe đang khuất).
// Thời điểm, tốc độ là thông số trò chơi – test kiểm hậu quả từng lựa chọn khớp `outcome`; biến thể (variants.ts) đổi
// tốc độ / vị trí / xe phụ / cách bố trí biển cùng ý nghĩa rồi mô phỏng lại.
import { signAhead } from "@/signs/place";
import { NB, NB_BRANCH_X, NB_LANE, nbBranchLeft, nbEast, nbWest, KC, kcDown, kcDownEdge, kcUp, HEADINGS } from "../roads";
import { north } from "../street";
import { PathBuilder, type Speed } from "../timeline";
import type { Situation } from "../types";

const { N, S, E, W } = HEADINGS;
const keep = (at: number, v: number): Speed => [[at + 0.1, v]];

/** Biển trên đường chính của ngã ba (cho xe đi trên đường chính – đường ưu tiên). */
const NB_MAIN_SIGNS = [signAhead(["W.207b"], -45, -NB_LANE.moto, E, 3), signAhead(["W.207c"], 45, NB_LANE.moto, W, 3)];

// 1 ─ Từ đường nhánh ra đường chính, rẽ trái: xe hai phía ─────────────────────────────────────────────────────
const D1 = 6.5;
const D1_A = 11.9; // xe máy bên trái (đi Đông) cắt qua đường đi của em
const D1_GO = 16.6; // em đi khi ô tô đã qua hẳn
const nbRaDuongChinh: Situation = {
  id: "nb-ra-duong-chinh",
  stage: "nga-ba-khuc-cua",
  no: 1,
  title: "Từ đường nhánh ra đường chính",
  brief:
    "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.",
  question: "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?",
  scene: "nga-ba",
  decisionAt: D1,
  duration: 20,
  signs: NB_MAIN_SIGNS,
  signAlts: [[signAhead(["R.122"], NB_BRANCH_X, NB.stopY - 0.5, N, 3)], [signAhead(["W.208"], NB_BRANCH_X, NB.stopY - 1.5, N, 3)]],
  actors: [
    { id: "me", kind: "me", path: nbBranchLeft(NB_LANE.moto, -50), speed: [[0, 4.5]], signals: [{ side: "left", from: 2, to: 40 }] },
    { id: "xe-may-trai", kind: "moto", color: "#1E6FD9", helmet: "#FFC20E", path: nbEast(-NB_LANE.moto), s0: 34.6, speed: [[0, 9]] },
    { id: "o-to-phai", kind: "car", color: "#C0392B", path: nbWest(NB_LANE.car, 170), s0: 14.5, speed: [[0, 10]] },
  ],
  extras: [
    { id: "xe-may-cung-luong", kind: "moto", color: "#2E7D4F", helmet: "#FFFFFF", path: nbWest(NB_LANE.moto, 60), speed: [[0, 8]] },
    { id: "nguoi-via-he", kind: "pedestrian", path: new PathBuilder(-30, NB.half + 1.5, E).straight(80).build(), speed: [[0, 1.2]] },
    { id: "xe-dap-nguoc", kind: "moto", color: "#8E44AD", helmet: "#3498DB", path: new PathBuilder(-NB_BRANCH_X, -2, S).straight(90).build(), speed: [[0, 4]] },
  ],
  hazard: "o-to-phai",
  choices: [
    {
      id: "dung-nhin-hai-phia",
      text: "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.",
      outcome: "safe",
      me: [
        [D1 + 1, 4.5],
        [D1 + 5, 0],
        [D1_GO, 0],
        [D1_GO + 2, 4.5],
      ],
      explain:
        "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ.",
    },
    {
      id: "chi-nhin-trai",
      text: "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.",
      outcome: "crash",
      hazard: "o-to-phai",
      me: [
        [D1 + 1, 4.5],
        [D1 + 5, 0],
        [D1_A + 0.5, 0],
        [D1_A + 2.5, 4.5],
      ],
      explain:
        "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa.",
    },
    {
      id: "di-cham-qua",
      text: "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.",
      outcome: "crash",
      hazard: "xe-may-trai",
      me: [
        [D1 + 0.5, 4.5],
        [D1 + 2.5, 2.5],
      ],
      explain:
        "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường.",
    },
  ],
  lesson: "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.",
  basis: {
    laws: [{ key: "D22_K1", gist: "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới." }],
    skill:
      'Biển ở đầu đường nhánh – R.122 "Dừng lại" hoặc W.208 "Giao nhau với đường ưu tiên" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.',
  },
};

// 2 ─ Xe cứu thương hú còi phía sau, phía trước có xe chở hàng chậm ─────────────────────────────────────────────
const D2 = 5;
const nbCuuThuong: Situation = {
  id: "nb-xe-cuu-thuong",
  stage: "nga-ba-khuc-cua",
  no: 2,
  title: "Xe cứu thương hú còi phía sau",
  brief:
    "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.",
  question: "Xe cứu thương đang tới gần phía sau. Em làm gì?",
  scene: "nga-ba",
  sound: { text: "Tiếng còi hú phía sau", from: 1 },
  decisionAt: D2,
  duration: 12,
  signs: NB_MAIN_SIGNS,
  actors: [
    { id: "me", kind: "me", path: nbEast(-NB_LANE.moto, -110), speed: [[0, 5.5]] },
    { id: "xe-hang", kind: "cargo", color: "#7F8C8D", helmet: "#E74C3C", path: nbEast(-NB_LANE.moto, -80), speed: [[0, 2.8]], fixed: true },
    {
      id: "cuu-thuong",
      kind: "ambulance",
      path: nbEast(-NB_LANE.car, -200),
      s0: 14,
      speed: [[0, 15]],
      label: "Xe cứu thương làm nhiệm vụ",
    },
    { id: "xe-sau", kind: "moto", color: "#34495E", helmet: "#FFFFFF", path: nbEast(-NB_LANE.moto, -117), speed: [[0, 5.5]], fixed: true },
  ],
  extras: [
    { id: "xe-nguoc-chieu", kind: "car", color: "#E9ECEF", path: nbWest(NB_LANE.car, 60), speed: [[0, 9]] },
    { id: "xe-may-nguoc", kind: "moto", color: "#E67E22", helmet: "#2ECC71", path: nbWest(NB_LANE.moto, 20), speed: [[0, 7]] },
  ],
  hazard: "cuu-thuong",
  choices: [
    {
      id: "nep-phai-giam-toc",
      text: "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.",
      outcome: "safe",
      me: [
        [D2 + 0.3, 5.5],
        [D2 + 2.3, 2.6],
      ],
      meShift: [
        [D2 + 0.3, 0],
        [D2 + 1.5, -0.7],
      ],
      others: {
        "xe-sau": [
          [D2 + 0.8, 5.5],
          [D2 + 2.8, 2.6],
        ],
      },
      explain:
        "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo.",
    },
    {
      id: "vuot-xe-hang",
      text: "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.",
      outcome: "crash",
      hazard: "cuu-thuong",
      me: [
        [D2 + 0.3, 5.5],
        [D2 + 1.8, 7],
      ],
      meShift: [
        [D2 + 0.5, 0],
        [D2 + 1.6, 3],
      ],
      others: {
        "xe-sau": [
          [D2 + 1, 5.5],
          [D2 + 3, 2.6],
        ],
      },
      explain:
        "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em.",
    },
    {
      id: "phanh-gap",
      text: "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.",
      outcome: "near",
      hazard: "xe-sau",
      me: [
        [D2 + 0.2, 5.5],
        [D2 + 1.1, 0],
      ],
      others: {
        "xe-sau": [
          [D2 + 0.9, 5.5],
          [D2 + 2.2, 0],
        ],
      },
      explain:
        "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề.",
    },
  ],
  lesson: "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.",
  basis: {
    laws: [
      { key: "D27_K5", gist: "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở." },
      { key: "D14_K6_G", gist: "Không được vượt xe khi gặp xe ưu tiên." },
    ],
    skill: "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.",
  },
};

// 3 ─ Đèn xanh nhưng xe chữa cháy lao qua ngã tư ──────────────────────────────────────────────────────────────
const BIKE_X = 5.25; // làn xe máy hướng Bắc ở ngã tư (World.tsx)
const D3 = 6.3;
const D3_F = 9.6; // xe chữa cháy cắt qua đường đi của em
const nbChuaChay: Situation = {
  id: "nb-xe-chua-chay",
  stage: "nga-ba-khuc-cua",
  no: 3,
  title: "Đèn xanh – xe chữa cháy lao tới",
  brief:
    "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.",
  question: "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?",
  scene: "nga-tu",
  lights: [[0, "green"]],
  sound: { text: "Tiếng còi hú từ bên trái", from: 1.5 },
  decisionAt: D3,
  duration: 14,
  signs: [signAhead(["W.209"], BIKE_X, -45, N, 2.6)],
  actors: [
    { id: "me", kind: "me", path: north(BIKE_X, -60), speed: [[0, 6]] },
    {
      id: "chua-chay",
      kind: "firetruck",
      path: new PathBuilder(-130, -1.75, E).straight(260).build(),
      s0: 20,
      speed: [[0, 12]],
      label: "Xe chữa cháy làm nhiệm vụ",
    },
    {
      id: "o-to-ben-canh",
      kind: "car",
      color: "#2B3140",
      path: north(1.75, -52),
      speed: [
        [3.2, 6],
        [6.2, 0],
        [D3_F + 1.6, 0],
        [D3_F + 4, 6],
      ],
    },
  ],
  extras: [
    { id: "xe-cho-den-do", kind: "moto", color: "#C0392B", helmet: "#FFFFFF", path: new PathBuilder(-12.6, -5.25, E).straight(80).build(), speed: [[0, 0]] },
    {
      id: "xe-nguoc-chieu",
      kind: "moto",
      color: "#1E6FD9",
      helmet: "#F39C12",
      path: new PathBuilder(-BIKE_X, 70, S).straight(140).build(),
      speed: [
        [0, 5],
        [5, 5],
        [7.5, 0],
      ],
    },
  ],
  hazard: "chua-chay",
  choices: [
    {
      id: "dung-nhuong",
      text: "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.",
      outcome: "safe",
      me: [
        [D3 + 0.2, 6],
        [D3 + 3.2, 0],
        [D3_F + 1.6, 0],
        [D3_F + 3.8, 6],
      ],
      explain:
        "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy.",
    },
    {
      id: "den-xanh-cu-di",
      text: "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.",
      outcome: "crash",
      me: keep(D3, 6),
      explain: "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư.",
    },
    {
      id: "tang-ga-qua-truoc",
      text: "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.",
      outcome: "crash",
      me: [
        [D3 + 0.3, 6],
        [D3 + 1.5, 7],
      ],
      explain:
        "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ.",
    },
  ],
  lesson:
    "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.",
  basis: {
    laws: [
      { key: "D27_K4", gist: "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông." },
      { key: "D27_K5", gist: "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường." },
    ],
    skill: "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.",
  },
};

// 4 ─ Khúc cua khuất: xe chở hàng chậm phía trước, ô tô ngược chiều sau khúc cua ──────────────────────────────────
const D4 = 5.5;
const kcVuotOCua: Situation = {
  id: "nb-vuot-o-khuc-cua",
  stage: "nga-ba-khuc-cua",
  no: 4,
  title: "Vượt xe ở khúc cua khuất",
  brief:
    "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.",
  question: "Xe chở hàng phía trước đi chậm quá. Em làm gì?",
  scene: "khuc-cua",
  decisionAt: D4,
  duration: 16,
  signs: [signAhead(["W.201a"], 1.75, -40, N, 3.6)],
  actors: [
    { id: "me", kind: "me", path: kcUp(1.75, -80), speed: [[0, 5.5]] },
    {
      id: "xe-hang",
      kind: "cargo",
      color: "#7F8C8D",
      helmet: "#E74C3C",
      path: kcUp(1.75, -80),
      s0: 30,
      speed: [
        [0, 3.2],
        [8, 3.2],
        [9.5, 2.2],
      ],
      label: "Xe chở hàng cồng kềnh",
      fixed: true,
    },
    { id: "o-to-nguoc", kind: "car", color: "#1E6FD9", path: kcDown(1.75, 0.4), s0: 116, speed: [[0, 8.5]] },
  ],
  extras: [
    { id: "xe-may-nguoc", kind: "moto", color: "#8E44AD", helmet: "#FFFFFF", path: kcDownEdge(), s0: 215, speed: [[0, 6]] },
    { id: "nguoi-le-duong", kind: "pedestrian", path: new PathBuilder(KC.half + 1.6, -70, N).straight(40).build(), speed: [[0, 1]] },
  ],
  hazard: "o-to-nguoc",
  choices: [
    {
      id: "giu-khoang-cach",
      text: "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.",
      outcome: "safe",
      me: [
        [D4 + 0.3, 5.5],
        [D4 + 2.5, 3.2],
        [9.5, 3.2],
        [10.5, 2.2],
      ],
      explain:
        "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo.",
    },
    {
      id: "vuot-truoc-cua",
      text: "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.",
      outcome: "crash",
      hazard: "o-to-nguoc",
      me: [
        [D4 + 0.3, 5.5],
        [D4 + 2, 7.2],
      ],
      meShift: [
        [D4 + 0.4, 0],
        [D4 + 1.8, 3.4],
      ],
      explain: "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh.",
    },
    {
      id: "bam-sat",
      text: "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.",
      outcome: "near",
      hazard: "xe-hang",
      me: [
        [D4 + 0.3, 5.5],
        [7.5, 5],
        [9.9, 5],
        [10.9, 2.2],
      ],
      explain:
        "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường.",
    },
  ],
  lesson: "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.",
  basis: {
    laws: [{ key: "D14_K6_C", gist: "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế." }],
    skill: 'Biển W.201a "Chỗ ngoặt nguy hiểm" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.',
  },
};

// 5 ─ Xe tải ngược chiều ôm cua rộng, lấn sang làn em ──────────────────────────────────────────────────────────
const D5 = 9;
const D5_Y0 = -60;
const kcXeTaiOmCua: Situation = {
  id: "nb-xe-tai-om-cua",
  stage: "nga-ba-khuc-cua",
  no: 5,
  title: "Xe tải ôm cua rộng",
  brief:
    "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.",
  question: "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?",
  scene: "khuc-cua",
  decisionAt: D5,
  duration: 18,
  signs: [signAhead(["W.201a"], 1.75, -40, N, 3.6)],
  actors: [
    { id: "me", kind: "me", path: kcUp(1.75, D5_Y0), speed: [[0, 6]] },
    { id: "xe-tai", kind: "truck", path: kcDown(1.75, 3.4), s0: 30, speed: [[0, 8]] },
    { id: "xe-sau", kind: "moto", color: "#2E7D4F", helmet: "#FFC20E", path: kcUp(2.2, D5_Y0 - 8), speed: [[0, 6]], fixed: true },
  ],
  extras: [{ id: "xe-dap-truoc", kind: "moto", color: "#E67E22", helmet: "#FFFFFF", path: kcUp(2.6, D5_Y0), s0: 75, speed: [[0, 4]] }],
  hazard: "xe-tai",
  choices: [
    {
      id: "giam-toc-sat-phai",
      text: "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.",
      outcome: "safe",
      me: [
        [D5 + 0.3, 6],
        [D5 + 2.6, 1.2],
      ],
      meShift: [
        [D5 + 0.3, 0],
        [D5 + 1.6, -1.1],
      ],
      others: {
        "xe-sau": [
          [D5 + 0.9, 6],
          [D5 + 3.2, 1.2],
        ],
      },
      explain: "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em.",
    },
    {
      id: "giu-toc-giua-lan",
      text: "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.",
      outcome: "crash",
      me: keep(D5, 6),
      explain: "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải.",
    },
    {
      id: "chi-sat-phai",
      text: "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.",
      outcome: "near",
      me: keep(D5, 6),
      meShift: [
        [D5 + 0.3, 0],
        [D5 + 1.6, -1.0],
      ],
      explain: "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe.",
    },
  ],
  lesson: "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.",
  basis: {
    laws: [{ key: "D17_K1", gist: "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình." }],
    skill: "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.",
  },
};

export const NGA_BA_KHUC_CUA: readonly Situation[] = [nbRaDuongChinh, nbCuuThuong, nbChuaChay, kcVuotOCua, kcXeTaiOmCua];
