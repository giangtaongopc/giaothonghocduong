// CHẶNG 1 – KHU DÂN CƯ, HẺM NHỎ (tài liệu Doc/xaydungcactinhhuong.docx, viết lại theo góc nhìn học sinh đi xe đạp điện).
// Thời điểm, tốc độ các xe là thông số trò chơi – test (situations.test.ts) tính lại hậu quả từng lựa chọn từ khoảng
// cách thân xe và kiểm khớp với `outcome` khai báo ở đây. Căn cứ "luật" chỉ ghi khi Luật 36/2024/QH15 thật sự nói điều
// đó (nguyên văn trong law36.ts); lời khuyên của tài liệu (bấm còi, rà phanh…) ghi là kỹ năng / khuyến cáo.
import { PathBuilder, type Speed } from "../timeline";
import { HEM, north, south } from "../street";
import type { Situation } from "../types";

const V = 5; // xe đạp điện ~18 km/h
const X = 2.3; // xe em đi lệch bên phải làn (làn 0 – 3,5 m)
const N = Math.PI / 2;

const keep = (at: number, v = V): Speed => [[at + 0.1, v]];
const stop = (at: number, dur: number, react = 0.3, v = V): Speed => [
  [at + react, v],
  [at + react + dur, 0],
];

// 1 ─ Xe lao ra từ hẻm khuất ────────────────────────────────────────────────────────────────────────────────
const HR_T = 4.8; // lúc xe trong hẻm bắt đầu lao ra
const hemLaoRa: Situation = {
  id: "kd-hem-lao-ra",
  stage: "khu-dan-cu",
  no: 1,
  title: "Xe lao ra từ hẻm khuất",
  brief: "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.",
  question: "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?",
  scene: "hem",
  decisionAt: 3.5,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: north(X, -12), speed: [[0, V]] },
    {
      id: "xe-hem",
      kind: "moto",
      color: "#E67E22",
      helmet: "#2D6CDF",
      // từ trong hẻm (phía Đông) phóng ra, rẽ trái cắt ngang làn em để đi về phía Nam
      path: new PathBuilder(16, HEM.alleyEastY - 0.6, Math.PI).straight(13).arc(4, 90).straight(60).build(),
      speed: [
        [HR_T, 0],
        [HR_T + 0.8, 6],
      ],
      label: "Xe lao ra từ hẻm",
    },
  ],
  hazard: "xe-hem",
  choices: [
    {
      id: "ra-phanh",
      text: "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.",
      outcome: "safe",
      me: [
        [4.3, 2.2],
        [7, 2.2],
        [8.5, 0],
      ],
      explain: "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra.",
    },
    {
      id: "giu-toc",
      text: "Giữ tốc độ – em đang đi trên đường chính mà.",
      outcome: "crash",
      me: keep(3.5),
      explain: "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh.",
    },
    {
      id: "nep-le",
      text: "Nép sát lề phải cho an toàn rồi đi tiếp.",
      outcome: "crash",
      me: keep(3.5),
      meShift: [[4.6, -0.8]],
      explain: "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em.",
    },
  ],
  lesson: "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.",
  basis: {
    laws: [
      { key: "D12_K3_C", gist: "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K3_D", gist: "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).",
  },
};

// 2 ─ Quả bóng lăn ra – em nhỏ chạy theo ──────────────────────────────────────────────────────────────────────
const BL_T = 2.6; // lúc quả bóng lăn ra
const bongLan: Situation = {
  id: "kd-bong-lan",
  stage: "khu-dan-cu",
  no: 2,
  title: "Quả bóng lăn ra đường",
  brief: "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.",
  question: "Quả bóng vừa lăn ra trước mặt em. Em làm gì?",
  scene: "hem",
  decisionAt: 3.1,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(X, -4), speed: [[0, V]] },
    {
      id: "bong",
      kind: "ball",
      color: "#FFC20E",
      path: new PathBuilder(-HEM.half - 0.6, 24, 0).straight(16).build(),
      // lăn qua đường rồi dừng sát vỉa hè bên kia (không lăn xuyên vào nhà)
      speed: [
        [BL_T, 0],
        [BL_T + 0.2, 2.6],
        [BL_T + 4, 1.4],
        [BL_T + 4.8, 0],
      ],
    },
    {
      id: "em-nho",
      kind: "pedestrian",
      look: "child",
      path: new PathBuilder(-HEM.half - 1.4, 24.6, 0).straight(16).build(),
      // chạy qua đường đuổi theo bóng, dừng lại trên vỉa hè bên kia
      speed: [
        [BL_T + 1.0, 0],
        [BL_T + 1.4, 3],
        [BL_T + 4.0, 3],
        [BL_T + 4.4, 0],
      ],
      label: "Em nhỏ chạy theo bóng",
    },
    { id: "ban-1", kind: "pedestrian", look: "child", path: north(-HEM.half - 0.7, 27, 1), speed: [[0, 0]] },
  ],
  hazard: "em-nho",
  choices: [
    {
      id: "dung",
      text: "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.",
      outcome: "safe",
      me: stop(3.1, 1.6, 0.3),
      explain: "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn.",
    },
    {
      id: "lach",
      text: "Lách qua quả bóng rồi đi tiếp.",
      outcome: "crash",
      me: keep(3.1),
      explain: "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ.",
    },
    {
      id: "coi",
      text: "Bấm còi, giảm tốc một chút rồi đi tiếp.",
      outcome: "near",
      me: [[3.8, 3.6]],
      explain: "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn.",
    },
  ],
  lesson: "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.",
  basis: {
    laws: [
      { key: "D12_K3_E", gist: "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K3_B", gist: "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).",
  },
};

// 3 ─ Ô tô đỗ chiếm làn trước quán ăn sáng ──────────────────────────────────────────────────────────────────
const xeDoChiem: Situation = {
  id: "kd-xe-do-chiem",
  stage: "khu-dan-cu",
  no: 3,
  title: "Ô tô đỗ chiếm làn",
  brief: "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.",
  question: "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?",
  scene: "hem",
  decisionAt: 2.4,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: north(X, -8), speed: [[0, V]] },
    { id: "o-to", kind: "car", color: "#E9ECEF", path: north(2.45, 22.4, 1), speed: [[0, 0]] },
    { id: "nguoc-chieu", kind: "moto", color: "#2D6CDF", helmet: "#FFC20E", path: south(-1.75, 70), s0: 4, speed: [[0, 5.5]], label: "Xe chiều ngược lại" },
  ],
  hazard: "nguoc-chieu",
  choices: [
    {
      id: "nhuong",
      text: "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.",
      outcome: "safe",
      me: [
        [2.8, V],
        [4.8, 0],
        [9.4, 0],
        [10.4, 3],
      ],
      meShift: [
        [9.4, 0],
        [10.6, 2.6],
      ],
      explain: "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua.",
    },
    {
      id: "danh-lai",
      text: "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.",
      outcome: "crash",
      me: keep(2.4),
      meShift: [[4.2, 3.4]],
      explain: "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện.",
    },
    {
      id: "tang-toc",
      text: "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.",
      outcome: "near",
      me: [[3.4, 6.6]],
      meShift: [[4.1, 2.6]],
      explain: "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm.",
    },
  ],
  lesson: "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.",
  basis: {
    laws: [
      { key: "D17_K2_C", gist: "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước." },
      { key: "D12_K3_B", gist: "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).",
  },
};

// 4 ─ Xe đi ngược chiều sát lề để rẽ vào hẻm ────────────────────────────────────────────────────────────────
const nguocChieu: Situation = {
  id: "kd-nguoc-chieu",
  stage: "khu-dan-cu",
  no: 4,
  title: "Xe ngược chiều sát lề",
  brief: "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.",
  question: "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?",
  scene: "hem",
  decisionAt: 2.4,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(2.7, -6), speed: [[0, V]] },
    {
      id: "nguoc-chieu",
      kind: "moto",
      color: "#8E44AD",
      helmet: "#E5383B",
      path: south(2.95, 52, 80),
      speed: [[0, 4.2]],
      label: "Xe đi ngược chiều",
    },
  ],
  hazard: "nguoc-chieu",
  choices: [
    {
      id: "giam-toc",
      text: "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.",
      outcome: "safe",
      me: [
        [3, 2.5],
        [9, 2.5],
      ],
      meShift: [
        [3.8, 2.2],
        [9, 2.2],
      ],
      explain: "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau.",
    },
    {
      id: "om-le",
      text: "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.",
      outcome: "crash",
      me: keep(2.4),
      explain: "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện.",
    },
    {
      id: "bam-coi",
      text: "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.",
      outcome: "near",
      me: keep(2.4),
      meShift: [[3.6, 1.15]],
      explain: "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm.",
    },
  ],
  lesson: "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.",
  basis: {
    laws: [
      { key: "D10_K1", gist: "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm." },
      { key: "D12_K3_H", gist: "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
    ],
    skill: "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).",
  },
};

// 5 ─ Xe thồ ống nước dài rẽ vào hẻm ────────────────────────────────────────────────────────────────────────
const CH_T = 3.0; // lúc xe chở hàng bật xi nhan trái
const choHang: Situation = {
  id: "kd-cho-hang",
  stage: "khu-dan-cu",
  no: 5,
  title: "Xe thồ ống nước dài",
  brief: "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.",
  question: "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?",
  scene: "hem",
  decisionAt: 3.4,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: north(X, 18), speed: [[0, V]] },
    {
      id: "xe-cho-hang",
      kind: "cargo",
      color: "#7F8C8D",
      // đi giữa làn, chậm lại rồi rẽ trái vào hẻm phía Tây – bó ống dài quét ngang mặt đường
      path: new PathBuilder(1.6, 18, N).straight(HEM.alleyWestY - 4.4 - 18).arc(4.4, 90).straight(30).build(),
      s0: 12.5,
      speed: [
        [0, 4],
        [CH_T, 4],
        [CH_T + 2, 2.4],
      ],
      signals: [{ side: "left", from: CH_T, to: 20 }],
      label: "Xe chở hàng dài rẽ trái",
    },
  ],
  hazard: "xe-cho-hang",
  choices: [
    {
      id: "cho",
      text: "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.",
      outcome: "safe",
      me: [
        [3.7, V],
        [5.4, 0],
      ],
      explain: "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi.",
    },
    {
      id: "vuot-trai",
      text: "Tăng tốc vượt lên bên trái cho nhanh.",
      outcome: "crash",
      me: keep(3.4, 6.2),
      meShift: [[4.4, 1.4]],
      explain: "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang.",
    },
    {
      id: "bam-sat",
      text: "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.",
      outcome: "near",
      me: [[4, 3.0]],
      explain: "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau.",
    },
  ],
  lesson: "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.",
  basis: {
    laws: [
      { key: "D14_K2", gist: "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái." },
      { key: "D12_K3_H", gist: "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).",
  },
};

// 6 ─ Xe ép rác dừng thu gom, công nhân bước ra ────────────────────────────────────────────────────────────
const XR_T = 3.9; // lúc công nhân bước ra từ sau đuôi xe
const xeRac: Situation = {
  id: "kd-xe-rac",
  stage: "khu-dan-cu",
  no: 6,
  title: "Xe ép rác dừng thu gom",
  brief: "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.",
  question: "Em sắp vòng qua đuôi xe ép rác. Em làm gì?",
  scene: "hem",
  decisionAt: 2.6,
  duration: 11,
  decals: [{ kind: "wet", x: 1.6, y: 16.8, w: 3.4, d: 5 }],
  actors: [
    { id: "me", kind: "me", path: north(X, -6), speed: [[0, V]] },
    { id: "xe-rac", kind: "truck", color: "#2E7D4F", path: north(2.15, 28, 1), speed: [[0, 0]] },
    {
      id: "cong-nhan",
      kind: "pedestrian",
      look: "worker",
      // bước ra từ sau đuôi xe (thân xe tải vẽ dài 8,6 m) sang ngang làn ngược chiều nhặt túi rác
      path: new PathBuilder(1.6, 18.7, Math.PI).straight(4).build(),
      speed: [
        [XR_T, 0],
        [XR_T + 0.3, 1.4],
        [XR_T + 2.6, 1.4],
        [XR_T + 2.8, 0],
      ],
      label: "Công nhân bước ra",
    },
  ],
  hazard: "cong-nhan",
  choices: [
    {
      id: "cham-quan-sat",
      text: "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.",
      outcome: "safe",
      me: [
        [3, V],
        [5.2, 0],
      ],
      explain: "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời.",
    },
    {
      id: "vuot-nhanh",
      text: "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.",
      outcome: "crash",
      me: keep(2.6),
      meShift: [[3.8, 2.4]],
      explain: "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn.",
    },
    {
      id: "vuot-cham",
      text: "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.",
      outcome: "near",
      me: [[3.6, 3.4]],
      meShift: [[4.2, 2.4]],
      explain: "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt.",
    },
  ],
  lesson: "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.",
  basis: {
    laws: [
      { key: "D12_K3_B", gist: "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K2", gist: "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn." },
    ],
    skill: "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).",
  },
};

export const KHU_DAN_CU: Situation[] = [hemLaoRa, bongLan, xeDoChiem, nguocChieu, choHang, xeRac];
