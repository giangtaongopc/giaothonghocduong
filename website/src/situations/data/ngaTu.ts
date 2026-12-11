// CHẶNG 4 – ĐƯỜNG TRỤC VÀ NGÃ TƯ CÓ ĐÈN (tài liệu Doc/xaydungcactinhhuong.docx, góc nhìn học sinh đi xe đạp điện).
// Ngã tư dùng chung cảnh ngã tư gần trường (World.tsx: mỗi chiều 2 làn 3,5 m – làn ô tô sát tim đường, làn xe máy sát
// lề; vạch dừng cách tâm 11 m). Đèn hướng Bắc – Nam đổi màu theo `lights`, hướng cắt ngang ngược pha.
// Thời điểm, tốc độ là thông số trò chơi – test kiểm hậu quả từng lựa chọn khớp `outcome`.
import { PathBuilder, type Speed } from "../timeline";
import { LANE_X, north } from "../street";
import type { Actor, Situation } from "../types";

const BIKE_X = 5.25; // làn xe máy hướng Bắc ở ngã tư (3,5 – 7 m)
const STOP_Y = -11; // vạch dừng hướng Bắc
const E = 0;

const keep = (at: number, v: number): Speed => [[at + 0.1, v]];
const parked = (id: string, x: number, y: number, color: string): Actor => ({ id, kind: "moto", path: north(x, y, 1), speed: [[0, 0]], color });

// 1 ─ Đèn vàng: rồ ga hay dừng? ──────────────────────────────────────────────────────────────────────────────
const DV_Y = 4.0; // lúc đèn chuyển vàng
const DV_GO = 5.6; // lúc ô tô hướng cắt ngang xuất phát sớm (đèn bên đó còn đỏ)
const denVang: Situation = {
  id: "nt-den-vang",
  stage: "nga-tu-den",
  no: 1,
  title: "Đèn chuyển vàng",
  brief: "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.",
  question: "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?",
  scene: "nga-tu",
  lights: [
    [0, "green"],
    [DV_Y, "yellow"],
    [DV_Y + 3, "red"],
  ],
  decisionAt: DV_Y + 0.2,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: north(BIKE_X, -60), speed: [[0, 6.5]] },
    {
      id: "o-to-ngang",
      kind: "car",
      color: "#C0392B",
      // hướng Tây → Đông (làn ô tô), đứng chờ ở vạch dừng rồi đề-pa sớm khi đèn bên đó chưa xanh
      path: new PathBuilder(-11.6, -1.75, E).straight(120).build(),
      speed: [
        [DV_GO, 0],
        [DV_GO + 1.8, 6],
      ],
      label: "Xe đề-pa sớm",
    },
  ],
  hazard: "o-to-ngang",
  choices: [
    {
      id: "dung",
      text: "Giảm tốc, dừng lại trước vạch dừng.",
      outcome: "safe",
      me: [
        [DV_Y + 0.5, 6.5],
        [DV_Y + 4.3, 0],
      ],
      explain: "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em.",
    },
    {
      id: "giu-toc",
      text: "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.",
      outcome: "crash",
      me: keep(DV_Y + 0.2, 6.5),
      explain: "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em.",
    },
    {
      id: "ro-ga",
      text: "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.",
      outcome: "near",
      me: [[DV_Y + 1.2, 6.7]],
      explain: "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn.",
    },
  ],
  lesson: "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.",
  basis: {
    laws: [
      { key: "D11_K4_B", gist: "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp)." },
      { key: "D11_K4_C", gist: "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm." },
    ],
    skill: "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.",
  },
};

// 2 ─ Đèn đỏ mà rẽ phải luôn ─────────────────────────────────────────────────────────────────────────────────
const rePhaiDo: Situation = {
  id: "nt-re-phai-do",
  stage: "nga-tu-den",
  no: 2,
  title: "Đèn đỏ – rẽ phải luôn?",
  brief: "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.",
  question: "Đèn đỏ, em muốn rẽ phải. Em làm gì?",
  scene: "nga-tu",
  lights: [[0, "red"]],
  decisionAt: 3.4,
  duration: 11,
  actors: [
    {
      id: "me",
      kind: "me",
      path: new PathBuilder(BIKE_X, -35, Math.PI / 2)
        .straight(35 + STOP_Y)
        .arc(5.75, -90)
        .straight(50)
        .build(),
      speed: [[0, 4.5]],
      signals: [{ side: "right", from: 0, to: 30 }],
    },
    { id: "di-thang", kind: "moto", color: "#1E6FD9", helmet: "#FFC20E", path: new PathBuilder(-80, -BIKE_X, E).straight(200).build(), s0: 34, speed: [[0, 7]], label: "Xe đi thẳng đèn xanh" },
    { id: "o-to", kind: "car", color: "#E9ECEF", path: new PathBuilder(-80, -1.75, E).straight(200).build(), s0: 30, speed: [[0, 8]] },
  ],
  hazard: "di-thang",
  choices: [
    {
      id: "cho-xanh",
      text: "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.",
      outcome: "safe",
      me: [
        [3.6, 4.5],
        [5.3, 0],
      ],
      explain: "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn.",
    },
    {
      id: "re-luon",
      text: "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.",
      outcome: "crash",
      me: keep(3.4, 4.5),
      explain: "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn.",
    },
    {
      id: "re-cham",
      text: "Rẽ chậm chậm, vừa đi vừa quan sát.",
      outcome: "near",
      me: [[4.4, 3.0]],
      explain: "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm.",
    },
  ],
  lesson: "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.",
  basis: {
    laws: [{ key: "D11_K4_C", gist: "Tín hiệu đèn màu đỏ là cấm đi." }],
    skill: "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).",
  },
};

// 3 ─ Nắp hố ga trồi lên sau mưa ─────────────────────────────────────────────────────────────────────────────
const HG_Y = 34; // vị trí nắp hố ga
const hoGa: Situation = {
  id: "nt-ho-ga",
  stage: "nga-tu-den",
  no: 3,
  title: "Nắp hố ga trồi lên",
  brief: "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.",
  question: "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "none" },
  decals: [{ kind: "wet", x: LANE_X.moto - 0.2, y: HG_Y, w: 3.4, d: 5 }],
  decisionAt: 2.2,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.moto, -8), speed: [[0, 6]] },
    { id: "ho-ga", kind: "obstacle", path: north(LANE_X.moto, HG_Y, 1), speed: [[0, 0]], label: "Nắp hố ga trồi" },
    { id: "o-to", kind: "car", color: "#E9ECEF", path: north(LANE_X.car, -40), s0: 22, speed: [[0, 9]] },
  ],
  hazard: "ho-ga",
  choices: [
    {
      id: "giam-ga",
      text: "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.",
      outcome: "safe",
      me: [
        [3.2, 4.2],
        [7, 4.2],
        [8, 6],
      ],
      meShift: [
        [4.4, 0],
        [5.6, 2.4],
      ],
      explain: "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt.",
    },
    {
      id: "di-thang",
      text: "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.",
      outcome: "crash",
      me: keep(2.2, 6),
      explain: "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái.",
    },
    {
      id: "phanh-gap",
      text: "Đi tới sát mới phanh gấp và đánh lái tránh.",
      outcome: "near",
      me: [
        [3.9, 6],
        [4.9, 3.5],
      ],
      meShift: [
        [4.3, 0],
        [4.9, 1.3],
      ],
      explain: "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc.",
    },
  ],
  lesson: "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.",
  basis: {
    laws: [
      { key: "D12_K3_B", gist: "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D12_K2", gist: "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn." },
    ],
    skill: "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).",
  },
};

// 4 ─ Nhóm bạn dàn hàng ngang ───────────────────────────────────────────────────────────────────────────────
const DH_T = 3.6; // lúc bạn ngoài cùng bên trái bất ngờ lạng sang trái
const danHang: Situation = {
  id: "nt-dan-hang-ngang",
  stage: "nga-tu-den",
  no: 4,
  title: "Nhóm bạn dàn hàng ngang",
  brief: "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.",
  question: "Nhóm bạn đi chậm, che hết làn. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "none" },
  decisionAt: 2.2,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.moto, -10), speed: [[0, 5.5]] },
    { id: "ban-phai", kind: "moto", ride: "xe-dap-dien", color: "#16A085", path: north(5.1, 4), speed: [[0, 3.5]] },
    { id: "ban-giua", kind: "moto", ride: "xe-dap-dien", color: "#E67E22", helmet: "#2D6CDF", path: north(4.0, 4.4), speed: [[0, 3.5]] },
    {
      id: "ban-trai",
      kind: "moto", ride: "xe-dap-dien",
      color: "#8E44AD",
      helmet: "#FFC20E",
      // không xi nhan, bất ngờ lạng sang trái
      path: new PathBuilder(2.9, 4.2, Math.PI / 2).straight(3.5 * DH_T).to(1.2, 4.2 + 3.5 * DH_T + 5).straight(60).build(),
      speed: [[0, 3.5]],
      label: "Bạn lạng trái không xi nhan",
    },
  ],
  hazard: "ban-trai",
  choices: [
    {
      id: "giu-khoang-cach",
      text: "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.",
      outcome: "safe",
      me: [
        [2.6, 5.5],
        [3.8, 3.5],
      ],
      explain: "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em.",
    },
    {
      id: "vuot-ngay",
      text: "Tăng ga vượt ngay bên trái nhóm bạn.",
      outcome: "crash",
      me: keep(2.2, 6.4),
      meShift: [[3.2, 2.7]],
      explain: "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau.",
    },
    {
      id: "bam-coi",
      text: "Bấm còi liên tục rồi lách sát qua bên trái nhóm.",
      outcome: "near",
      me: [[3.2, 5.5]],
      meShift: [[3.4, 3.0]],
      explain: "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa.",
    },
  ],
  lesson: "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.",
  basis: {
    laws: [
      { key: "D31_K4", gist: "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một." },
      { key: "D33_K3_A", gist: "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2)." },
    ],
    skill: "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).",
  },
};

// 5 ─ Container chạy nhanh làn bên cạnh ─────────────────────────────────────────────────────────────────────
const container: Situation = {
  id: "nt-container",
  stage: "nga-tu-den",
  no: 5,
  title: "Xe tải lớn vượt sát bên",
  brief: "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.",
  question: "Xe phía trước đi chậm, em muốn vượt. Em làm gì?",
  scene: "truong-hoc",
  street: { school: "none" },
  decisionAt: 2.0,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: north(LANE_X.moto, -10), speed: [[0, 5.5]] },
    { id: "xe-cham", kind: "moto", color: "#7F8C8D", helmet: "#FFFFFF", path: north(LANE_X.moto, 6), speed: [[0, 3]] },
    { id: "xe-tai", kind: "truck", path: north(LANE_X.car, -80), s0: 20, speed: [[0, 14]], label: "Xe tải chạy nhanh" },
  ],
  hazard: "xe-tai",
  choices: [
    {
      id: "dung-lan",
      text: "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.",
      outcome: "safe",
      me: [
        [2.4, 5.5],
        [3.6, 3],
      ],
      meShift: [[3, -0.5]],
      explain: "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng.",
    },
    {
      id: "vuot-trai",
      text: "Lấn sang làn ô tô để vượt xe chậm cho nhanh.",
      outcome: "crash",
      me: keep(2.0, 6),
      meShift: [[3.4, 2.9]],
      explain: "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh.",
    },
    {
      id: "sat-vach",
      text: "Đi sát vạch chia làn để lách qua xe chậm.",
      outcome: "near",
      me: keep(2.0, 6),
      meShift: [[3.4, 1.2]],
      explain: "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo.",
    },
  ],
  lesson: "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.",
  basis: {
    laws: [{ key: "D13_K3", gist: "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng." }],
    skill: "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).",
  },
};

// 6 ─ Ngược nắng, khó thấy đèn ──────────────────────────────────────────────────────────────────────────────
const NN_Y = 3.4; // lúc đèn chuyển vàng
const nguocNang: Situation = {
  id: "nt-nguoc-nang",
  stage: "nga-tu-den",
  no: 6,
  title: "Ngược nắng sáng sớm",
  brief: "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.",
  question: "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?",
  scene: "nga-tu",
  glare: true,
  lights: [
    [0, "green"],
    [NN_Y, "yellow"],
    [NN_Y + 3, "red"],
  ],
  decisionAt: 2.6,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: north(BIKE_X, -56), speed: [[0, 6]] },
    {
      id: "xe-truoc",
      kind: "moto",
      color: "#2D6CDF",
      helmet: "#FFFFFF",
      path: north(BIKE_X, -56),
      s0: 9,
      speed: [
        [0, 6],
        [NN_Y + 0.3, 6],
        [NN_Y + 2.4, 0],
      ],
      label: "Xe phía trước phanh",
    },
    parked("cho-1", BIKE_X - 0.9, STOP_Y - 2.2, "#E67E22"),
  ],
  hazard: "xe-truoc",
  choices: [
    {
      id: "giam-toc",
      text: "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.",
      outcome: "safe",
      me: [
        [3.2, 3.6],
        [NN_Y + 1, 3.6],
        [NN_Y + 3.4, 0],
      ],
      explain: "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp.",
    },
    {
      id: "nheo-mat",
      text: "Giữ tốc độ, nheo mắt cố nhìn màu đèn.",
      outcome: "crash",
      me: keep(2.6, 6),
      explain: "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng.",
    },
    {
      id: "bam-theo",
      text: "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.",
      outcome: "near",
      me: [
        [5.1, 6],
        [6.7, 0],
      ],
      explain: "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay.",
    },
  ],
  lesson: "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.",
  basis: {
    laws: [
      { key: "D12_K2", gist: "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn." },
      { key: "D12_K3_C", gist: "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).",
  },
};

export const NGA_TU: Situation[] = [denVang, rePhaiDo, hoGa, danHang, container, nguocNang];
