// BỘ KIỂM TRA CHÍNH THỨC của Thuật toán E (đặc tả E9): các câu về thứ tự nhường đường trong Chương VI bộ 600 câu hỏi
// sát hạch (Công văn 2262/CSGT-P5, Cục CSGT, 07/5/2025), MÔ TẢ LẠI thành cảnh có cấu trúc.
//
// Quy ước đọc hình (hình phối cảnh 3D của bộ đề): nhánh trên-trái = Bắc (90°), trên-phải = Đông (0°), dưới-phải = Nam
// (270°), dưới-trái = Tây (180°). Biển của xe đi vào từ nhánh a đứng ở góc đường bên PHẢI xe đó (QCVN 41 Điều 16); mặt
// biển màu trắng = nhìn thấy mặt SAU của biển (hình dạng cho biết loại biển). Hướng đi đọc theo mũi tên đỏ.
//
// Người mô tả: Claude, 30/10/2026, đọc ảnh _text/2262_media/imageN.jpeg phóng to. Người soát: CHƯA (cần thầy cô soát lại
// từng hình – "mô tả sai" là một nguyên nhân lệch phải loại trừ trước khi kết luận "quy tắc sai").
// Không sửa mô tả cho khớp đáp án: chỗ nào đọc hình không chắc ghi ở `note`.
// Đợt 2 (GĐ4, 30/10/2026): thêm 6 câu (499, 536, 540, 549, 551, 575); đợt 3: 500, 553 (đèn mũi tên theo từng hướng).
// Chưa mô tả: 529 (hướng mặt người điều khiển không đọc chắc), các câu ảnh góc nhìn người lái "xe của bạn" có mũi
// tên khó đọc (567, 568, 583–593), 576 (không phải nơi giao nhau).

import type { Scene } from "./scene.ts";

export type Ask = "thu-tu" | "di-truoc" | "nhuong" | "cuoi" | "duoc-di" | "phai-dung";

export interface OfficialCase {
  so: number;
  image: string;
  question: string;
  ask: Ask;
  /** Phương án: thứ tự (các nhóm xe đi cùng lượt) hoặc một xe. */
  options: readonly { text: string; groups?: readonly (readonly string[])[]; vehicle?: string; set?: readonly string[] }[];
  /** Chỉ số phương án đúng (0 = phương án 1) theo đáp án chính thức (phần gạch chân trong Công văn 2262). */
  answer: number;
  scene: Scene;
  describedBy: string;
  reviewedBy: string | null;
  note?: string;
}

const N = 90;
const E = 0;
const S = 270;
const W = 180;
const BY = "Claude 30/10/2026";
const BY2 = "Claude 30/10/2026 (đợt 2)";

const cross = (signs: Partial<Record<"N" | "E" | "S" | "W", string[]>> = {}, lights: Partial<Record<"N" | "E" | "S" | "W", "xanh" | "do">> = {}) => [
  { id: "N", angle: N, signs: signs.N, light: lights.N },
  { id: "E", angle: E, signs: signs.E, light: lights.E },
  { id: "S", angle: S, signs: signs.S, light: lights.S },
  { id: "W", angle: W, signs: signs.W, light: lights.W },
];

export const CHUONG6: readonly OfficialCase[] = [
  {
    so: 487,
    image: "image171.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe tải, xe khách, xe con, xe mô tô.", groups: [["tai"], ["khach"], ["con"], ["moto"]] },
      { text: "Xe tải, xe mô tô, xe khách, xe con.", groups: [["tai"], ["moto"], ["khach"], ["con"]] },
      { text: "Xe khách, xe tải, xe con, xe mô tô.", groups: [["khach"], ["tai"], ["con"], ["moto"]] },
      { text: "Xe mô tô, xe khách, xe tải, xe con.", groups: [["moto"], ["khach"], ["tai"], ["con"]] },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.207a"], E: ["W.208"], S: ["W.207a"], W: ["W.208"] }),
      vehicles: [
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "N", move: "trai" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "E", move: "thang" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "S", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Biển nhánh Bắc nhìn thấy mặt sau (tam giác đỉnh lên) – đọc là W.207 như nhánh Nam.",
  },
  {
    so: 488,
    image: "image172.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe con, xe tải, xe khách.", groups: [["ca"], ["con"], ["tai"], ["khach"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe khách, xe con, xe tải.", groups: [["ca"], ["khach"], ["con"], ["tai"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe tải, xe khách, xe con.", groups: [["ca"], ["tai"], ["khach"], ["con"]] },
      { text: "Xe con, xe công an đi làm nhiệm vụ khẩn cấp, xe tải, xe khách.", groups: [["con"], ["ca"], ["tai"], ["khach"]] },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.207a"], E: ["W.208"], S: ["W.207a"], W: ["W.208"] }),
      vehicles: [
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "N", move: "thang", emergency: "b" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "S", move: "thang" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 489,
    image: "image173.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe tải, xe công an đi làm nhiệm vụ khẩn cấp, xe khách, xe con.", groups: [["tai"], ["ca"], ["khach"], ["con"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe khách, xe con, xe tải.", groups: [["ca"], ["khach"], ["con"], ["tai"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe con, xe tải, xe khách.", groups: [["ca"], ["con"], ["tai"], ["khach"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe tải, xe khách, xe con.", groups: [["ca"], ["tai"], ["khach"], ["con"]] },
    ],
    answer: 3,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.208"], E: ["I.401"], S: ["I.401"], W: ["W.208"] }),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "N", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "thang" },
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "S", move: "thang", emergency: "b" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Đường ưu tiên đổi hướng (Nam – Đông có biển I.401, Bắc – Tây có biển W.208). Mũi tên xe con: rẽ trái ra nhánh Đông (đọc hình chưa chắc).",
  },
  {
    so: 490,
    image: "image174.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe tải, xe con, xe mô tô.", groups: [["tai"], ["con"], ["moto"]] },
      { text: "Xe con, xe tải, xe mô tô.", groups: [["con"], ["tai"], ["moto"]] },
      { text: "Xe mô tô, xe con, xe tải.", groups: [["moto"], ["con"], ["tai"]] },
      { text: "Xe con, xe mô tô, xe tải.", groups: [["con"], ["moto"], ["tai"]] },
    ],
    answer: 2,
    scene: {
      kind: "nga-tu",
      arms: cross(),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "N", move: "thang" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "trai" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 491,
    image: "image175.jpeg",
    question: "Xe nào phải nhường đường trong trường hợp này?",
    ask: "nhuong",
    options: [
      { text: "Xe con.", vehicle: "con" },
      { text: "Xe tải.", vehicle: "tai" },
    ],
    answer: 0,
    scene: {
      kind: "vong-xuyen",
      ringSigned: true,
      arms: cross({ N: ["R.303"], E: ["R.303"], S: ["R.303"], W: ["R.303"] }),
      vehicles: [
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "W", exit: "N" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "S", exit: "N" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Xe tải đang chạy trên vòng xuyến (vào từ phía Tây), sắp qua miệng vào của xe con; cả hai ra nhánh Bắc.",
  },
  {
    so: 492,
    image: "image176.jpeg",
    question: "Trường hợp này xe nào được quyền đi trước?",
    ask: "di-truoc",
    options: [
      { text: "Xe mô tô.", vehicle: "moto" },
      { text: "Xe con.", vehicle: "con" },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ S: ["R.122"] }),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "N", move: "trai" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "S", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 493,
    image: "image177.jpeg",
    question: "Thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe con (A), xe cứu thương đi làm nhiệm vụ cấp cứu, xe con (B).", groups: [["A"], ["ct"], ["B"]] },
      { text: "Xe cứu thương đi làm nhiệm vụ cấp cứu, xe con (B), xe con (A).", groups: [["ct"], ["B"], ["A"]] },
      { text: "Xe con (B), xe con (A), xe cứu thương đi làm nhiệm vụ cấp cứu.", groups: [["B"], ["A"], ["ct"]] },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross(),
      vehicles: [
        { id: "A", kind: "xe-con", label: "Xe con (A)", arm: "W", move: "thang", entered: true },
        { id: "ct", kind: "xe-cuu-thuong", label: "Xe cứu thương đi làm nhiệm vụ cấp cứu", arm: "E", move: "trai", emergency: "c" },
        { id: "B", kind: "xe-con", label: "Xe con (B)", arm: "S", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Xe con (A) đứng ngay mép vạch người đi bộ, có thể coi là đã vào nơi giao nhau (cờ entered – chỉ quy tắc ĐỀ XUẤT dùng).",
  },
  {
    so: 494,
    image: "image178.jpeg",
    question: "Thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe cứu thương đi làm nhiệm vụ cấp cứu, xe chữa cháy đi làm nhiệm vụ chữa cháy, xe con.", groups: [["ct"], ["cc"], ["con"]] },
      { text: "Xe chữa cháy đi làm nhiệm vụ chữa cháy, xe cứu thương đi làm nhiệm vụ cấp cứu, xe con.", groups: [["cc"], ["ct"], ["con"]] },
      { text: "Xe cứu thương đi làm nhiệm vụ cấp cứu, xe con, xe chữa cháy đi làm nhiệm vụ chữa cháy.", groups: [["ct"], ["con"], ["cc"]] },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross(),
      vehicles: [
        { id: "ct", kind: "xe-cuu-thuong", label: "Xe cứu thương đi làm nhiệm vụ cấp cứu", arm: "E", move: "thang", emergency: "c" },
        { id: "cc", kind: "xe-chua-chay", label: "Xe chữa cháy đi làm nhiệm vụ chữa cháy", arm: "S", move: "thang", emergency: "a" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 495,
    image: "image179.jpeg",
    question: "Xe nào được quyền đi trước trong trường hợp này?",
    ask: "di-truoc",
    options: [
      { text: "Xe mô tô.", vehicle: "moto" },
      { text: "Xe cứu thương đi làm nhiệm vụ cấp cứu.", vehicle: "ct" },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["I.401"], E: ["W.208"], S: ["W.208"], W: ["I.401"] }),
      vehicles: [
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "W", move: "trai" },
        { id: "ct", kind: "xe-cuu-thuong", label: "Xe cứu thương đi làm nhiệm vụ cấp cứu", arm: "S", move: "thang", emergency: "c" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 496,
    image: "image180.jpeg",
    question: "Theo hướng mũi tên, xe nào phải nhường đường đi cuối cùng qua nơi giao nhau này?",
    ask: "cuoi",
    options: [
      { text: "Xe khách.", vehicle: "khach" },
      { text: "Xe tải.", vehicle: "tai" },
      { text: "Xe con.", vehicle: "con" },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.207a"], E: ["W.208"], S: ["W.207a"], W: ["W.208"] }),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "N", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "phai" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 497,
    image: "image181.jpeg",
    question: "Theo hướng mũi tên, xe nào phải nhường đường là đúng quy tắc giao thông?",
    ask: "nhuong",
    options: [
      { text: "Xe con.", vehicle: "con" },
      { text: "Xe tải.", vehicle: "tai" },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["I.401"], E: ["I.401"], S: ["W.208"], W: ["W.208"] }),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "thang" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "S", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 498,
    image: "image182.jpeg",
    question: "Xe nào được quyền đi trước trong trường hợp này?",
    ask: "di-truoc",
    options: [
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp.", vehicle: "ca" },
      { text: "Xe chữa cháy đi làm nhiệm vụ chữa cháy.", vehicle: "cc" },
    ],
    answer: 1,
    scene: {
      kind: "nga-ba",
      arms: [
        { id: "W", angle: W, signs: ["W.207b"] },
        { id: "E", angle: E },
        { id: "S", angle: S, signs: ["W.208"] },
      ],
      vehicles: [
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "W", move: "thang", emergency: "b" },
        { id: "cc", kind: "xe-chua-chay", label: "Xe chữa cháy đi làm nhiệm vụ chữa cháy", arm: "S", move: "phai", emergency: "a" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 501,
    image: "image185.jpeg",
    question: "Trong trường hợp này xe nào được quyền đi trước?",
    ask: "di-truoc",
    options: [
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp.", vehicle: "ca" },
      { text: "Xe quân sự đi làm nhiệm vụ khẩn cấp.", vehicle: "qs" },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.208"], E: ["W.208"], S: ["I.401"], W: ["I.401"] }),
      vehicles: [
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "W", move: "trai", emergency: "b" },
        { id: "qs", kind: "xe-quan-su", label: "Xe quân sự đi làm nhiệm vụ khẩn cấp", arm: "S", move: "thang", emergency: "b" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 504,
    image: "image187.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe khách, xe tải, xe mô tô, xe con.", groups: [["khach"], ["tai"], ["moto"], ["con"]] },
      { text: "Xe con, xe khách, xe tải, xe mô tô.", groups: [["con"], ["khach"], ["tai"], ["moto"]] },
      { text: "Xe mô tô, xe tải, xe khách, xe con.", groups: [["moto"], ["tai"], ["khach"], ["con"]] },
      { text: "Xe mô tô, xe tải, xe con, xe khách.", groups: [["moto"], ["tai"], ["con"], ["khach"]] },
    ],
    answer: 2,
    scene: {
      kind: "vong-xuyen",
      ringSigned: false,
      arms: [
        { id: "dong", angle: 10 },
        { id: "bac", angle: 95 },
        { id: "tay-bac", angle: 150 },
        { id: "tay-nam", angle: 205 },
        { id: "dong-nam", angle: 295 },
      ],
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "bac", exit: "dong" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "tay-bac", exit: "dong" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "tay-nam", exit: "dong" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "dong-nam", exit: "dong" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Vòng xuyến KHÔNG có biển R.303 / W.206 trong hình. Mọi mũi tên đều ra nhánh phía Đông (đọc hình chưa chắc nhánh ra của xe khách, xe tải).",
  },
  {
    so: 506,
    image: "image189.jpeg",
    question: "Theo hướng mũi tên, xe nào được quyền đi trước?",
    ask: "di-truoc",
    options: [
      { text: "Xe tải.", vehicle: "tai" },
      { text: "Xe con (B).", vehicle: "B" },
      { text: "Xe con (A).", vehicle: "A" },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.207a"], E: ["W.208"], S: ["W.207b"], W: ["W.208"] }),
      vehicles: [
        { id: "A", kind: "xe-con", label: "Xe con (A)", arm: "W", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "thang" },
        { id: "B", kind: "xe-con", label: "Xe con (B)", arm: "S", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 517,
    image: "image200.jpeg",
    question: "Xe nào được quyền đi trước trong trường hợp này?",
    ask: "di-truoc",
    options: [
      { text: "Xe con.", vehicle: "con" },
      { text: "Xe mô tô.", vehicle: "moto" },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({}, { N: "xanh", S: "xanh", E: "do", W: "do" }),
      vehicles: [
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "N", move: "phai" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "S", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 520,
    image: "image203.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe con (A), xe mô tô, xe con (B), xe đạp.", groups: [["A"], ["moto"], ["B"], ["dap"]] },
      { text: "Xe con (B), xe đạp, xe mô tô, xe con (A).", groups: [["B"], ["dap"], ["moto"], ["A"]] },
      { text: "Xe con (A), xe con (B), xe mô tô + xe đạp.", groups: [["A"], ["B"], ["moto", "dap"]] },
      { text: "Xe mô tô + xe đạp, xe con (A), xe con (B).", groups: [["moto", "dap"], ["A"], ["B"]] },
    ],
    answer: 3,
    scene: {
      kind: "nga-tu",
      arms: cross(),
      vehicles: [
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "E", move: "thang" },
        { id: "dap", kind: "xe-dap", label: "Xe đạp", arm: "E", move: "trai" },
        { id: "A", kind: "xe-con", label: "Xe con (A)", arm: "S", move: "thang" },
        { id: "B", kind: "xe-con", label: "Xe con (B)", arm: "W", move: "thang" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Xe mô tô và xe đạp cùng nhánh Đông, đứng ngang nhau; đọc là xe đạp rẽ trái (vòng cung), xe mô tô đi thẳng – chưa chắc xe nào rẽ.",
  },
  {
    so: 525,
    image: "image208.jpeg",
    question: "Xe nào được quyền đi trước trong trường hợp này?",
    ask: "di-truoc",
    options: [
      { text: "Xe mô tô.", vehicle: "moto" },
      { text: "Xe con.", vehicle: "con" },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.208"], E: ["W.208"], S: ["I.401"], W: ["I.401"] }),
      vehicles: [
        { id: "con", kind: "xe-con", label: "Xe con", arm: "E", move: "thang" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "S", move: "trai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  {
    so: 533,
    image: "image216.jpeg",
    question: "Thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe khách, xe tải, xe con.", groups: [["khach"], ["tai"], ["con"]] },
      { text: "Xe con, xe tải, xe khách.", groups: [["con"], ["tai"], ["khach"]] },
      { text: "Xe tải, xe khách, xe con.", groups: [["tai"], ["khach"], ["con"]] },
    ],
    answer: 2,
    scene: {
      kind: "nga-ba",
      arms: [
        { id: "W", angle: W, signs: ["W.205d"] },
        { id: "E", angle: E, signs: ["W.205d"] },
        { id: "S", angle: S, signs: ["W.205d"] },
      ],
      vehicles: [
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "E", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "S", move: "phai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
    note: "Biển hình chữ T (đường giao nhau cùng cấp – nhóm W.205); mã chính xác a/b/c/d chưa đọc được, không ảnh hưởng quyền ưu tiên.",
  },
  {
    so: 534,
    image: "image217.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe khách và xe tải, xe con.", groups: [["khach", "tai"], ["con"]] },
      { text: "Xe tải, xe khách, xe con.", groups: [["tai"], ["khach"], ["con"]] },
      { text: "Xe con, xe khách, xe tải.", groups: [["con"], ["khach"], ["tai"]] },
    ],
    answer: 0,
    scene: {
      kind: "nga-ba",
      arms: [
        { id: "W", angle: W, signs: ["W.205d"] },
        { id: "E", angle: E, signs: ["W.205d"] },
        { id: "S", angle: S, signs: ["W.205d"] },
      ],
      vehicles: [
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "phai" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "E", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "S", move: "phai" },
      ],
    },
    describedBy: BY,
    reviewedBy: null,
  },
  // ── Đợt 2 ─────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    so: 499,
    image: "image183.jpeg",
    question: "Theo tín hiệu đèn, xe nào được phép đi?",
    ask: "duoc-di",
    options: [
      { text: "Xe con và xe khách.", set: ["con", "khach"] },
      { text: "Xe mô tô.", set: ["moto"] },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({}, { N: "do", S: "do", E: "xanh", W: "xanh" }),
      vehicles: [
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "trai" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "thang" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "S", move: "thang" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
    note: "Xe khách và xe con đứng song song ở nhánh Tây (đèn xanh); đèn nhánh Bắc, Đông không thấy mặt đèn – đọc theo pha (Đông – Tây xanh).",
  },
  {
    so: 536,
    image: "image219.jpeg",
    question: "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng?",
    ask: "thu-tu",
    options: [
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe con, xe tải, xe khách.", groups: [["ca"], ["con"], ["tai"], ["khach"]] },
      { text: "Xe con, xe khách và xe công an đi làm nhiệm vụ khẩn cấp, xe tải.", groups: [["con"], ["khach", "ca"], ["tai"]] },
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe con, xe khách, xe tải.", groups: [["ca"], ["con"], ["khach"], ["tai"]] },
      { text: "Xe con, xe tải, xe khách, xe công an đi làm nhiệm vụ khẩn cấp.", groups: [["con"], ["tai"], ["khach"], ["ca"]] },
    ],
    answer: 0,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.207a"], E: ["W.208"], S: ["W.207a"], W: ["W.208"] }),
      vehicles: [
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "N", move: "trai" },
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "E", move: "thang", emergency: "b" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "S", move: "thang" },
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "thang" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
    note: "Mũi tên vòng qua tâm đọc là xe tải rẽ trái ra nhánh Đông (chưa chắc).",
  },
  {
    so: 540,
    image: "image223.jpeg",
    question: "Trong trường hợp này, thứ tự xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe công an đi làm nhiệm vụ khẩn cấp, xe quân sự đi làm nhiệm vụ khẩn cấp, xe con + xe mô tô.", groups: [["ca"], ["qs"], ["con", "moto"]] },
      { text: "Xe quân sự đi làm nhiệm vụ khẩn cấp, xe công an đi làm nhiệm vụ khẩn cấp, xe con + xe mô tô.", groups: [["qs"], ["ca"], ["con", "moto"]] },
      { text: "Xe mô tô + xe con, xe quân sự đi làm nhiệm vụ khẩn cấp, xe công an đi làm nhiệm vụ khẩn cấp.", groups: [["moto", "con"], ["qs"], ["ca"]] },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: cross({ N: ["W.208"], E: ["W.208"], S: ["I.401"], W: ["I.401"] }),
      vehicles: [
        { id: "ca", kind: "xe-cong-an", label: "Xe công an đi làm nhiệm vụ khẩn cấp", arm: "W", move: "trai", emergency: "b" },
        { id: "qs", kind: "xe-quan-su", label: "Xe quân sự đi làm nhiệm vụ khẩn cấp", arm: "S", move: "thang", emergency: "b" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "E", move: "thang" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "E", move: "thang" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
  },
  {
    so: 549,
    image: "image232.jpeg",
    question: "Xe nào đi trước là đúng quy tắc giao thông?",
    ask: "di-truoc",
    options: [
      { text: "Xe của bạn.", vehicle: "ban" },
      { text: "Xe tải.", vehicle: "tai" },
    ],
    answer: 1,
    scene: {
      kind: "nga-ba",
      arms: [
        { id: "W", angle: W },
        { id: "E", angle: E },
        { id: "S", angle: S, signs: ["W.208"] },
      ],
      vehicles: [
        { id: "ban", kind: "xe-con", label: "Xe của bạn", arm: "S", move: "phai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "W", move: "thang" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
    note: "Ảnh góc nhìn người lái: biển W.208 trước mặt, xe tải từ bên trái đi thẳng, xe của bạn rẽ phải.",
  },
  {
    so: 551,
    image: "image234.jpeg",
    question: "Thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
    ask: "thu-tu",
    options: [
      { text: "Xe con và xe tải, xe của bạn.", groups: [["con", "tai"], ["ban"]] },
      { text: "Xe của bạn, xe tải, xe con.", groups: [["ban"], ["tai"], ["con"]] },
      { text: "Xe của bạn và xe con, xe tải.", groups: [["ban", "con"], ["tai"]] },
      { text: "Xe của bạn, xe tải + xe con.", groups: [["ban"], ["tai", "con"]] },
    ],
    answer: 2,
    scene: {
      kind: "nga-tu",
      arms: cross({ S: ["W.207a"] }),
      vehicles: [
        { id: "ban", kind: "xe-con", label: "Xe của bạn", arm: "S", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "phai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "E", move: "trai" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
    note: "Ảnh góc nhìn người lái: biển W.207 (đường ưu tiên) trước mặt; xe con bên trái rẽ phải, xe tải bên phải rẽ trái – cùng vào nhánh của bạn.",
  },
  {
    so: 575,
    image: "image257.jpeg",
    question: "Xe nào phải nhường đường trong trường hợp này?",
    ask: "nhuong",
    options: [
      { text: "Xe con.", vehicle: "con" },
      { text: "Xe tải.", vehicle: "tai" },
      { text: "Xe của bạn.", vehicle: "ban" },
    ],
    answer: 1,
    scene: {
      kind: "nga-ba",
      arms: [
        { id: "N", angle: N },
        { id: "S", angle: S, signs: ["W.207c"] },
        { id: "W", angle: W, signs: ["W.208"] },
      ],
      vehicles: [
        { id: "ban", kind: "xe-con", label: "Xe của bạn", arm: "S", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "N", move: "phai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "W", move: "trai" },
      ],
    },
    describedBy: BY2,
    reviewedBy: null,
    note: "Ảnh góc nhìn người lái: biển W.207 (đường nhánh bên trái) trước mặt; xe tải ở đường nhánh có biển W.208.",
  },
  // ── Đợt 3: đèn mũi tên theo từng hướng ─────────────────────────────────────────────────────────────────────────
  {
    so: 500,
    image: "image184.jpeg",
    question: "Theo tín hiệu đèn, xe nào đi là đúng quy tắc giao thông?",
    ask: "duoc-di",
    options: [
      { text: "Xe khách, xe mô tô.", set: ["khach", "moto"] },
      { text: "Xe con, xe tải.", set: ["con", "tai", "con2", "tai2"] },
      { text: "Xe tải, xe mô tô.", set: ["tai", "tai2", "moto"] },
    ],
    answer: 1,
    scene: {
      kind: "nga-tu",
      arms: [
        { id: "N", angle: N },
        { id: "E", angle: E, arrows: { trai: "xanh", thang: "xanh", phai: "do" } },
        { id: "S", angle: S },
        { id: "W", angle: W, arrows: { trai: "do", thang: "xanh", phai: "xanh" } },
      ],
      vehicles: [
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "W", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "phai" },
        { id: "tai2", kind: "xe-tai", label: "Xe tải (phía trước)", arm: "E", move: "trai" },
        { id: "con2", kind: "xe-con", label: "Xe con (phía trước)", arm: "E", move: "thang" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "E", move: "phai" },
      ],
    },
    describedBy: "Claude 30/10/2026 (đợt 3)",
    reviewedBy: null,
    note: 'Hình không có mũi tên hướng đi: đọc hướng theo làn (làn trái – rẽ trái, giữa – đi thẳng, phải – rẽ phải) ứng với 3 đèn mũi tên trên giá long môn. Đáp án "xe con, xe tải" hiểu là mọi xe con, xe tải ở cả hai nhánh.',
  },
  {
    so: 553,
    image: "image236.jpeg",
    question: "Theo tín hiệu đèn, xe nào phải dừng lại là đúng quy tắc giao thông?",
    ask: "phai-dung",
    options: [
      { text: "Xe khách, xe mô tô.", set: ["khach", "moto"] },
      { text: "Xe tải, xe mô tô.", set: ["tai", "tai2", "moto"] },
      { text: "Xe con, xe tải.", set: ["con", "tai", "con2", "tai2"] },
    ],
    answer: 2,
    scene: {
      kind: "nga-tu",
      arms: [
        { id: "N", angle: N },
        { id: "E", angle: E, arrows: { trai: "do", thang: "do", phai: "xanh" } },
        { id: "S", angle: S },
        { id: "W", angle: W, arrows: { trai: "xanh", thang: "do", phai: "do" } },
      ],
      vehicles: [
        { id: "khach", kind: "xe-khach", label: "Xe khách", arm: "W", move: "trai" },
        { id: "tai", kind: "xe-tai", label: "Xe tải", arm: "W", move: "thang" },
        { id: "con", kind: "xe-con", label: "Xe con", arm: "W", move: "phai" },
        { id: "tai2", kind: "xe-tai", label: "Xe tải (phía trước)", arm: "E", move: "trai" },
        { id: "con2", kind: "xe-con", label: "Xe con (phía trước)", arm: "E", move: "thang" },
        { id: "moto", kind: "mo-to", label: "Xe mô tô", arm: "E", move: "phai" },
      ],
    },
    describedBy: "Claude 30/10/2026 (đợt 3)",
    reviewedBy: null,
    note: "Như câu 500: hướng đọc theo làn; đèn nhánh phía trước (trên – phải) đọc là đỏ, đỏ, mũi tên rẽ phải xanh (hình nhỏ, chưa chắc màu mũi tên rẽ phải).",
  },
];
