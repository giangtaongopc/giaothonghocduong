// Chữ của thẻ "Đoạn đường" (thuần TypeScript – bộ kiểm từ điển dịch đọc được).
import type { NoteCode, RoadCase } from "./roadSim";

export const CASE_INFO: Record<RoadCase, { title: string; intro: string; contrast: string; contrastWhy: string }> = {
  "truong-hoc": {
    title: "Gần trường học",
    intro: 'Biển W.225 "Trẻ em" báo sắp tới trường học. Trước cổng trường có vạch kẻ đường cho người đi bộ, học sinh đang qua đường.',
    contrast: "Không có học sinh qua đường",
    contrastWhy: "Không có ai qua đường: các xe vẫn phải đi chậm trong khu vực trường học và khi tới vạch người đi bộ, nhưng không phải dừng lại.",
  },
  "cong-truong": {
    title: "Công trường đang thi công",
    intro:
      'Biển W.227 "Công trường" báo đoạn đường đang thi công. Rào chắn chiếm hết làn đi về bên phải (hướng Đông) – xe phải tránh sang phần đường bên trái.',
    contrast: "Không có xe đi ngược chiều",
    contrastWhy: "Không có xe đi ngược chiều: xe bị rào chắn tránh sang bên trái và đi qua luôn, không phải dừng chờ – nhưng vẫn phải giảm tốc độ.",
  },
  "dam-chay": {
    title: "Có đám cháy – xe chữa cháy",
    intro: "Một toà nhà đang cháy. Xe chữa cháy bật đèn đỏ nhấp nháy và còi, chạy tới đám cháy. Các xe khác trên đường làm gì?",
    contrast: "Xe chữa cháy không bật đèn, còi ưu tiên",
    contrastWhy:
      "Xe ưu tiên phải có tín hiệu ưu tiên (Điều 27 khoản 3); các xe khác chỉ phải nhường khi có tín hiệu của xe ưu tiên (khoản 5). Không bật tín hiệu thì xe chữa cháy đi như xe thường, theo sau các xe phía trước.",
  },
};

export const LINE: Record<NoteCode, string> = {
  "cham-khu-truong": "{a} đang trong khu vực trường học: đi chậm, quan sát.",
  "dung-nhuong-di-bo": "{a} dừng trước vạch kẻ đường, nhường học sinh đang qua đường.",
  "khong-vuot": "{a} đi sau xe phía trước, không vượt.",
  "qua-duong": "{a} qua đường trên vạch kẻ đường dành cho người đi bộ.",
  "cham-cong-truong": "{a} tới đoạn đường đang thi công: giảm tốc độ.",
  "cho-xe-nguoc-chieu": "{a} có rào chắn phía trước: dừng chờ xe đi ngược chiều qua hết.",
  "tranh-cong-trinh": "{a} tránh đoạn thi công sang phần đường bên trái (không còn xe ngược chiều tới), qua rồi trở về làn của mình.",
  "giu-ben-phai": "{a} đi chậm qua đoạn thi công, giữ bên phải phần đường của mình.",
  "theo-sau": "{a} đứng sau xe phía trước, chờ tới lượt.",
  "nhuong-uu-tien": "{a} thấy đèn, nghe còi xe chữa cháy: giảm tốc độ, đi sát lề phải để nhường đường.",
  "xe-uu-tien": "{a} bật đèn đỏ nhấp nháy và còi, đi làm nhiệm vụ chữa cháy – được đi vào phần đường ngược chiều.",
  "do-xe-chua-chay": "{a} đã tới đám cháy, đỗ vào sân toà nhà.",
  "khong-tin-hieu": "{a} không bật tín hiệu ưu tiên: đi như xe thường, không được các xe khác nhường đường.",
};
/** Câu chọn theo điều kiện trong YieldRoadCases (bộ kiểm từ điển chỉ đọc chữ trong tx("…") trực tiếp). */
export const EXTRA_LINES = [
  "{a} đi sau xe chữa cháy, không vượt xe ưu tiên.",
  "{a} đã đi qua đoạn có tình huống.",
  "{a} đang chạy bình thường trên làn của mình.",
  "{a} đã qua đường, vào cổng trường.",
  "{a} đứng trên vỉa hè, chờ qua đường.",
  "Đoạn đường",
] as const;
