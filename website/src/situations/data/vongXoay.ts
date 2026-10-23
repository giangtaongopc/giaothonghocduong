// CHẶNG 3 – VÒNG XOAY (tài liệu Doc/xaydungcactinhhuong.docx, viết lại theo góc nhìn học sinh đi xe đạp điện / xe máy
// điện). Thời điểm, tốc độ các xe là thông số trò chơi – test (situations.test.ts) tính lại hậu quả từng lựa chọn từ
// khoảng cách thân xe và kiểm khớp với `outcome` khai báo ở đây.
// Căn cứ: chỉ ghi "luật" khi Luật 36/2024/QH15 thật sự nói điều đó (đoạn nguyên văn trong law36.ts); còn lại là kỹ năng.
import { PathBuilder, type Speed } from "../timeline";
import { CAR_LANE, CAR_RIM, MOTO_LANE, route } from "../roundabout";
import type { Situation } from "../types";

const V = 5; // xe đạp điện ~18 km/h

/** Phanh từ tốc độ hiện tại về v trong `dur` giây, giữ `hold` giây, rồi tăng lại tới V trong 2 giây. */
const yieldThen = (at: number, v: number, dur: number, hold: number): Speed => [
  [at + dur, v],
  [at + dur + hold, v],
  [at + dur + hold + 2, V],
];
const keep = (at: number, v = V): Speed => [[at + 0.1, v]];
const speedUp = (at: number, v: number, dur = 1.2): Speed => [[at + dur, v]];

// 1 ─ Nhập vòng xoay: nhường xe đến từ bên trái ──────────────────────────────────────────────────────────────
const nhuongTrai: Situation = {
  id: "vx-nhuong-ben-trai",
  stage: "vong-xoay",
  no: 1,
  title: "Nhập vòng xoay – ai đi trước?",
  brief: "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.",
  question: "Sắp tới chỗ nhập vào vòng xoay, em làm gì?",
  scene: "vong-xoay",
  decisionAt: 3.2,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: route("nam", "bac", MOTO_LANE, 22), speed: [[0, V]] },
    { id: "oto", kind: "car", color: "#1E6FD9", path: route("tay", "dong", CAR_RIM, 10), speed: [[0, 6]], s0: 13, label: "Xe trong vòng xoay" },
  ],
  hazard: "oto",
  choices: [
    {
      id: "nhuong",
      text: "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.",
      outcome: "safe",
      me: yieldThen(3.2, 0.6, 1.6, 2.2),
      explain: "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào.",
    },
    {
      id: "vao-luon",
      text: "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.",
      outcome: "crash",
      me: keep(3.2),
      explain: "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe.",
    },
    {
      id: "tang-toc",
      text: "Tăng tốc thật nhanh để vào trước ô tô.",
      outcome: "crash",
      me: speedUp(3.2, 7.2, 1),
      explain: "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước.",
    },
  ],
  lesson: "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.",
  basis: {
    laws: [{ key: "D22_K3", gist: "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái." }],
    skill: "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.",
  },
};

// 2 ─ Xe tải ôm cua: đừng chạy song song bên hông ─────────────────────────────────────────────────────────────
const xeTaiOmCua: Situation = {
  id: "vx-xe-tai-om-cua",
  stage: "vong-xoay",
  no: 2,
  title: "Xe tải ôm cua – em ở đâu?",
  brief: "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.",
  question: "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?",
  scene: "vong-xoay",
  decisionAt: 4.2,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: route("nam", "tay", MOTO_LANE, 4), speed: [[0, V]] },
    {
      id: "xe-tai",
      kind: "truck",
      // đã chạy trong vòng xoay từ phía Tây, vòng qua phía Nam, Đông rồi ôm cua ra lối phía Bắc
      path: route("tay", "bac", CAR_LANE, 4),
      speed: [[0, 5]],
      s0: 18,
      signals: [{ side: "right", from: 3.5, to: 12 }],
      label: "Xe tải sắp ra",
    },
  ],
  hazard: "xe-tai",
  choices: [
    {
      id: "lui-lai",
      text: "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.",
      outcome: "safe",
      me: yieldThen(4.2, 0, 1.4, 2.4),
      explain: "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra.",
    },
    {
      id: "song-song",
      text: "Cứ chạy song song bên hông xe tải.",
      outcome: "crash",
      me: keep(4.2, 5),
      explain: "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em.",
    },
    {
      id: "vuot-dau",
      text: "Tăng tốc vượt lên trước đầu xe tải.",
      outcome: "crash",
      me: speedUp(4.2, 6.2, 1.5),
      explain: "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe.",
    },
  ],
  lesson: "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.",
  basis: {
    skill: "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.",
  },
};

// 3 ─ Xe làn trong cắt ngang ra lối thoát ──────────────────────────────────────────────────────────────────────
const catNgang: Situation = {
  id: "vx-xe-trong-cat-ra",
  stage: "vong-xoay",
  no: 3,
  title: "Xe làn trong bất ngờ cắt ra",
  brief: "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.",
  question: "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?",
  scene: "vong-xoay",
  decisionAt: 3.6,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: route("nam", "tay", MOTO_LANE, 4), speed: [[0, V]] },
    {
      id: "oto",
      kind: "car",
      color: "#D62828",
      path: route("nam", "bac", CAR_LANE, 4),
      speed: [[0, 6]],
      s0: -13,
      signals: [{ side: "right", from: 3.2, to: 11 }],
      label: "Ô tô làn trong",
    },
  ],
  hazard: "oto",
  choices: [
    {
      id: "nhuong",
      text: "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.",
      outcome: "safe",
      me: yieldThen(3.6, 1.5, 1.4, 1.6),
      explain: "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái.",
    },
    {
      id: "giu-toc",
      text: "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.",
      outcome: "crash",
      me: keep(3.6),
      explain: "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn.",
    },
    {
      id: "coi-vuot",
      text: "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.",
      outcome: "crash",
      me: [[4.4, 4.8]],
      explain: "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp.",
    },
  ],
  lesson: "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.",
  basis: {
    laws: [{ key: "D13_K2", gist: "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai." }],
    skill: "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).",
  },
};

// 4 ─ Xe máy đi ngược chiều vòng xoay ──────────────────────────────────────────────────────────────────────────
// Xe máy đi tắt NGƯỢC chiều (theo chiều kim đồng hồ) sát mép ngoài, lao thẳng vào làn của em ở chỗ nhập.
const nguocChieuPath = (() => {
  const r = MOTO_LANE.ringR - 0.4;
  const a0 = 60; // bắt đầu ở góc 60° (phía Đông Bắc), chạy theo chiều kim đồng hồ sát mép ngoài
  const b = new PathBuilder(r * Math.cos((a0 * Math.PI) / 180), r * Math.sin((a0 * Math.PI) / 180), ((a0 - 90) * Math.PI) / 180);
  b.arc(r, -170).arc(5, 110).straight(30); // rời vòng bằng cung cua mềm (không gấp khúc)
  return b.build();
})();

const nguocChieu: Situation = {
  id: "vx-xe-may-nguoc-chieu",
  stage: "vong-xoay",
  no: 4,
  title: "Xe máy đi tắt ngược chiều",
  brief: "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.",
  question: "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?",
  scene: "vong-xoay",
  decisionAt: 2.6,
  duration: 10,
  actors: [
    { id: "me", kind: "me", path: route("nam", "bac", MOTO_LANE, 18), speed: [[0, V]] },
    { id: "nguoc", kind: "moto", color: "#8E44AD", helmet: "#FFFFFF", path: nguocChieuPath, speed: [[0, 6.5]], s0: -6, label: "Đi ngược chiều" },
  ],
  hazard: "nguoc",
  choices: [
    {
      id: "phanh",
      text: "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.",
      outcome: "safe",
      me: yieldThen(2.6, 0.3, 1.5, 2.2),
      explain: "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía.",
    },
    {
      id: "chi-nhin-trai",
      text: "Cứ vào vòng xoay – em đã nhìn bên trái rồi.",
      outcome: "crash",
      me: keep(2.6),
      explain: "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện.",
    },
    {
      id: "coi",
      text: "Bóp còi thật to rồi cứ đi tiếp.",
      outcome: "crash",
      me: keep(2.6, 4.6),
      explain: "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường.",
    },
  ],
  lesson: "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.",
  basis: {
    laws: [{ key: "D10_K1", gist: "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai." }],
    skill: "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.",
  },
};

// 5 ─ Xe buýt tấp trạm ngay lối ra ──────────────────────────────────────────────────────────────────────────────
// Lối ra phía Bắc: làn xe máy x = +5,25; trạm xe buýt trên vỉa hè phía Đông. Xe buýt từ làn ô tô ép vào lề phải.
const busPath = (() => {
  const b = new PathBuilder(1.75, 18, Math.PI / 2);
  b.straight(8).arc(14, -30).arc(14, 30).straight(30); // ép sang phải ~3,9 m – sát lề, chắn cả làn xe máy
  return b.build();
})();

const xeBuyt: Situation = {
  id: "vx-xe-buyt-tap-tram",
  stage: "vong-xoay",
  no: 5,
  title: "Xe buýt tấp vào trạm ngay lối ra",
  brief: "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.",
  question: "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?",
  scene: "vong-xoay",
  decisionAt: 2.4,
  duration: 11,
  actors: [
    { id: "me", kind: "me", path: new PathBuilder(5.25, 14, Math.PI / 2).straight(60).build(), speed: [[0, V]] },
    {
      id: "buyt",
      kind: "bus",
      path: busPath,
      speed: [[0, 5.4], [4.6, 5], [8.2, 0]],
      s0: 15,
      signals: [{ side: "right", from: 1.2, to: 11 }],
      label: "Xe buýt vào trạm",
    },
  ],
  hazard: "buyt",
  choices: [
    {
      id: "nhuong",
      text: "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.",
      outcome: "safe",
      me: [[4.4, 0]],
      explain: "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái.",
    },
    {
      id: "lach-phai",
      text: "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.",
      outcome: "crash",
      me: speedUp(2.4, 6.5, 1),
      explain: "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè.",
    },
    {
      id: "giu-toc",
      text: "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.",
      outcome: "crash",
      me: keep(2.4),
      explain: "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông.",
    },
  ],
  lesson: "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.",
  basis: {
    laws: [{ key: "D12_K3_I", gist: "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại." }],
    skill: "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.",
  },
};

// 6 ─ Xe phía trước phanh gấp giữa vòng xoay ──────────────────────────────────────────────────────────────────
const phanhGap: Situation = {
  id: "vx-xe-truoc-phanh-gap",
  stage: "vong-xoay",
  no: 6,
  title: "Xe phía trước phanh gấp giữa vòng xoay",
  brief: "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.",
  question: "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?",
  scene: "vong-xoay",
  decisionAt: 3,
  duration: 9,
  actors: [
    { id: "me", kind: "me", path: route("nam", "tay", MOTO_LANE, 6), speed: [[0, V]] },
    {
      id: "truoc",
      kind: "moto",
      color: "#2E8B57",
      helmet: "#FFC20E",
      path: route("nam", "tay", MOTO_LANE, 6),
      speed: [[0, V], [3, V], [3.9, 0], [6, 0], [7.5, 3]],
      s0: 7,
      label: "Phanh gấp",
    },
  ],
  hazard: "truoc",
  choices: [
    {
      id: "phanh",
      text: "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.",
      outcome: "safe",
      me: [[4.4, 0], [6, 0], [7.8, 3]],
      explain: "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước.",
    },
    {
      id: "phanh-muon",
      text: "Cứ đi, đợi gần sát mới phanh.",
      outcome: "crash",
      me: [[4.2, V], [5, 1]],
      explain: "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước.",
    },
    {
      id: "lach",
      text: "Không phanh, lách sang trái vượt lên.",
      outcome: "near",
      me: keep(3, 5.4),
      meShift: [[3.8, 1.3]],
      explain: "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm.",
    },
  ],
  lesson: "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.",
  basis: {
    laws: [{ key: "D12_K3_D", gist: "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." }],
    skill: "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.",
  },
};

export const VONG_XOAY: readonly Situation[] = [nhuongTrai, xeTaiOmCua, catNgang, nguocChieu, xeBuyt, phanhGap];
