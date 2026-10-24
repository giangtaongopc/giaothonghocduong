// CHẶNG 5 – ĐƯỜNG NGANG ĐƯỜNG SẮT VÀ CẦU VƯỢT (tài liệu Doc/xaydungcactinhhuong.docx, góc nhìn học sinh đi xe đạp điện).
// Thời điểm, tốc độ là thông số trò chơi – test kiểm hậu quả từng lựa chọn khớp `outcome`. Mã hiệu biển (P.104…) trong
// tài liệu KHÔNG có trong Luật 36 – không ghi; biển trong cảnh là hình minh hoạ.
import { north, OVER, trainPath } from "../street";
import type { Situation } from "../types";

const V = 5;

// 1 ─ Đường ngang có rào chắn: đèn đỏ nháy, chuông kêu ─────────────────────────────────────────────────────
const RW = 3.0; // đèn đỏ bắt đầu nháy, chuông kêu
const duongRay: Situation = {
  id: "cr-duong-ray",
  stage: "cau-duong-ray",
  no: 1,
  title: "Đèn đỏ nháy ở đường ray",
  brief: "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.",
  question: "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?",
  scene: "duong-ray",
  crossing: { warnFrom: RW, barrierFrom: RW + 5.2 },
  decisionAt: RW + 0.4,
  duration: 16,
  actors: [
    { id: "me", kind: "me", path: north(1.75, -20), speed: [[0, V]] },
    { id: "tau", kind: "train", path: trainPath(200), s0: 28, speed: [[0, 14]], label: "Tàu hoả" },
  ],
  hazard: "tau",
  choices: [
    {
      id: "dung",
      text: "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.",
      outcome: "safe",
      me: [
        [7.6, V],
        [10.6, 0],
      ],
      explain: "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối.",
    },
    {
      id: "di-tiep",
      text: "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.",
      outcome: "crash",
      me: [[RW + 0.5, V]],
      explain: "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới.",
    },
    {
      id: "tang-toc",
      text: "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.",
      outcome: "near",
      me: [[RW + 1.4, 5.2]],
      explain: "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi.",
    },
  ],
  lesson: "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.",
  basis: {
    laws: [
      {
        key: "D24_K1",
        gist: "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe.",
      },
      { key: "D12_K3_D", gist: "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại." },
    ],
    skill: "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).",
  },
};

// 2 ─ Biển cấm xe đạp điện lên cầu vượt ─────────────────────────────────────────────────────────────────────
const CV_X = 6.6; // làn xe máy trước chân cầu (đường gom 4,5 – 9 m)
const cauVuot: Situation = {
  id: "cr-cau-vuot",
  stage: "cau-duong-ray",
  no: 2,
  title: "Cầu vượt cấm xe đạp điện",
  brief: "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.",
  question: "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?",
  scene: "cau-vuot",
  decisionAt: 2.6,
  duration: 12,
  actors: [
    { id: "me", kind: "me", path: north(CV_X, -12), speed: [[0, 5.5]] },
    { id: "o-to", kind: "car", color: "#C0392B", path: north(OVER.ramp / 2, -120), s0: 44, speed: [[0, 14]], label: "Ô tô lên cầu" },
    { id: "o-to-2", kind: "car", color: "#E9ECEF", path: north(OVER.ramp / 2, -120), s0: 0, speed: [[0, 13]] },
  ],
  hazard: "o-to",
  choices: [
    {
      id: "duong-gom",
      text: "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.",
      outcome: "safe",
      me: [[2.7, 5.5]],
      explain: "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu.",
    },
    {
      id: "len-cau",
      text: "Chuyển sang làn trái để lên cầu cho gần.",
      outcome: "crash",
      me: [[2.7, 5.5]],
      meShift: [[4.6, CV_X - OVER.ramp / 2]],
      explain: "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em.",
    },
    {
      id: "sat-mep",
      text: "Lên cầu nhưng đi sát mép phải cầu cho an toàn.",
      outcome: "near",
      me: [[2.7, 5.5]],
      meShift: [[4.6, CV_X - OVER.ramp + 0.45]],
      explain: "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm.",
    },
  ],
  lesson: "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.",
  basis: {
    laws: [
      { key: "D11_K5_A", gist: "Biển báo cấm để biểu thị các điều cấm." },
      { key: "D10_K1", gist: "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ." },
    ],
    skill: "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.",
  },
};

export const CAU_DUONG_RAY: Situation[] = [duongRay, cauVuot];
