// Trò "Góc sạc an toàn" – an toàn khi sạc pin xe điện (thuần TypeScript, tách khỏi React).
//
// Một căn phòng có xe điện đang sạc gồm 8 điểm cần để ý. Mỗi lượt máy chọn (theo hạt giống, tái lập được) 2–4 điểm ở trạng
// thái NGUY HIỂM, các điểm còn lại an toàn; học sinh chạm vào những điểm mình cho là nguy hiểm rồi bấm Kiểm tra.
//
// Căn cứ DUY NHẤT: bài khuyến cáo của Cục Cảnh sát PCCC và CNCH đăng trên Cổng thông tin điện tử Bộ Công an ngày 25/07/2023
// (Doc/Văn Bản luật/VB12_…, chữ: _text/VB12_BCA_sac-xe-dien.txt). Đây là KHUYẾN CÁO, không phải văn bản quy phạm pháp luật.
// Mỗi `quote` là một đoạn chép NGUYÊN VĂN từ bài (test charging.test.ts so từng chữ khi có tệp).

import { Rng } from "@/game/logic/random";

export const CHARGING_SOURCE = {
  title: "Khuyến cáo người dân các kỹ năng phòng, chống cháy, nổ khi sạc xe điện",
  org: "Cục Cảnh sát Phòng cháy, chữa cháy và cứu nạn, cứu hộ – Cổng thông tin điện tử Bộ Công an",
  date: "25/07/2023",
  url: "https://bocongan.gov.vn/bai-viet/khuyen-cao-nguoi-dan-cac-ky-nang-phong-chong-chay-no-khi-sac-xe-dien-d22-t35817",
} as const;

export type HazardId = "qua-dem" | "de-chay" | "pin-phu" | "bo-sac" | "vua-ve" | "khoa-dien" | "day-o-cam" | "phong-kin";

export interface Hazard {
  id: HazardId;
  /** Tên điểm cần để ý (nhãn trên hình). */
  name: string;
  /** Điều em thấy khi điểm này AN TOÀN. */
  safe: string;
  /** Điều em thấy khi điểm này NGUY HIỂM. */
  danger: string;
  /** Vì sao nguy hiểm / nên làm gì (lời giản dị). */
  why: string;
  /** Đoạn trích nguyên văn khuyến cáo. */
  quote: string;
}

export const HAZARDS: readonly Hazard[] = [
  {
    id: "qua-dem",
    name: "Giờ sạc",
    safe: "Đồng hồ chỉ 19:30, bố mẹ đang ở nhà, mọi người còn thức.",
    danger: "Đồng hồ chỉ 23:30, cả nhà đã đi ngủ mà xe vẫn cắm sạc tới sáng.",
    why: "Sạc lúc có người lớn thức để kịp phát hiện sự cố. Rút sạc trước khi đi ngủ hoặc ra khỏi nhà – không sạc qua đêm.",
    quote: "ngừng sạc điện trước khi ra khỏi nhà hoặc đi ngủ, tuyệt đối không sạc qua đêm và không có người lớn ở nhà.",
  },
  {
    id: "de-chay",
    name: "Đồ quanh xe",
    safe: "Quanh xe để trống, không có đồ dễ cháy.",
    danger: "Thùng các-tông, chăn cũ chất sát bên xe đang sạc.",
    why: "Pin, bộ sạc nóng lên khi sạc. Để đồ dễ cháy sát bên, chỉ một tia lửa là cháy lan.",
    quote:
      "Khi sạc điện không để xe, ắc quy, pin, bộ sạc bên trên hoặc gần các vật dụng, hàng hóa dễ cháy, nổ gần nguồn lửa, nguồn nhiệt, thiết bị sinh lửa sinh nhiệt.",
  },
  {
    id: "pin-phu",
    name: "Pin",
    safe: "Vỏ pin phẳng, không nứt.",
    danger: "Vỏ pin phồng lên, có vết nứt.",
    why: "Pin phồng, nứt là dấu hiệu hỏng – không sạc nữa, nhờ người lớn mang đi thay pin mới.",
    quote: "khi ắc quy, pin có dấu hiệu phù, nứt… cần thay thế ắc quy, pin mới.",
  },
  {
    id: "bo-sac",
    name: "Bộ sạc",
    safe: "Bộ sạc đi theo xe, đúng loại của hãng.",
    danger: "Bộ sạc cũ hỏng, nhà mua tạm một cái ngoài chợ, không rõ có hợp với xe không.",
    why: "Bộ sạc phải đúng loại, đồng bộ với pin của xe và rõ nguồn gốc.",
    quote:
      "khi thay thế các thiết bị, linh kiện, ắc quy, pin, bộ sạc… cần lựa chọn đúng chủng loại ắc quy, pin phù hợp, đồng bộ với các thông số quy định của sạc điện, động cơ và bộ điều khiển, không sử dụng loại không rõ nguồn gốc;",
  },
  {
    id: "vua-ve",
    name: "Lúc cắm sạc",
    safe: "Đi học về, em để xe nghỉ hơn 20 phút rồi mới cắm sạc.",
    danger: "Vừa đi học về 2 phút, xe còn nóng, em cắm sạc ngay.",
    why: "Chạy xong pin còn nóng – chờ khoảng 20 phút cho nguội rồi mới sạc; không sạc quá 8 giờ liên tục.",
    quote: "sau khi sử dụng phải chờ bình điện nguội khoảng 20 phút rồi mới bắt đầu sạc, không sạc ngay sau khi chạy xe, không sạc quá 8 giờ liên tục",
  },
  {
    id: "khoa-dien",
    name: "Khóa điện xe",
    safe: "Khóa điện của xe đã tắt trước khi cắm sạc.",
    danger: "Khóa điện của xe vẫn bật trong lúc sạc.",
    why: "Vừa sạc vừa để khóa điện bật làm bộ sạc hoạt động sai, pin có thể nóng lên – tắt khóa điện rồi mới sạc.",
    quote: "khi sạc điện cần ngắt khóa điện nguồn, nếu không sẽ ảnh hưởng đến quá trình sạc điện",
  },
  {
    id: "day-o-cam",
    name: "Dây sạc, ổ cắm",
    safe: "Dây sạc còn nguyên vỏ, ổ cắm khô ráo.",
    danger: "Dây sạc bị chuột cắn tróc vỏ, ổ cắm ẩm ướt.",
    why: "Dây hở, ổ cắm ẩm dễ chập điện – báo người lớn thay dây, sửa ổ cắm trước khi sạc.",
    quote: "Ổ sạc bị ẩm ướt, sạc nơi không thông thoáng để thiết bị có thể tản nhiệt; dây dẫn điện được đấu nối không bảo đảm yêu cầu kỹ thuật",
  },
  {
    id: "phong-kin",
    name: "Nơi sạc",
    safe: "Góc sạc khô ráo, cửa sổ mở, thoáng gió.",
    danger: "Xe sạc trong kho nhỏ đóng kín cửa, nóng bức.",
    why: "Sạc ở nơi khô ráo, thoáng gió để pin, bộ sạc tản nhiệt; tránh phòng kín.",
    quote: "Sạc điện ở nơi khô ráo thoáng mát, khi sạc trong phòng cần tránh nơi kín đảm bảo điều kiện thông thoáng gió tốt",
  },
];

export interface ChargingScene {
  seed: number;
  /** Các điểm đang NGUY HIỂM ở lượt này. */
  danger: ReadonlySet<HazardId>;
}

/** Một lượt: 2–4 điểm nguy hiểm, chọn theo hạt giống (cùng hạt giống → cùng lượt). */
export function makeScene(seed: number): ChargingScene {
  const rng = new Rng(seed);
  const n = 2 + rng.int(3);
  const ids = HAZARDS.map((h) => h.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return { seed, danger: new Set(ids.slice(0, n)) };
}

export interface ChargingResult {
  /** Số điểm đánh giá đúng (chạm đúng chỗ nguy hiểm + để yên chỗ an toàn) / 8. */
  right: number;
  total: number;
  found: readonly HazardId[];
  missed: readonly HazardId[];
  falseAlarm: readonly HazardId[];
  score: number;
}

export function gradeScene(scene: ChargingScene, marked: ReadonlySet<HazardId>): ChargingResult {
  const found: HazardId[] = [];
  const missed: HazardId[] = [];
  const falseAlarm: HazardId[] = [];
  for (const h of HAZARDS) {
    const d = scene.danger.has(h.id);
    const m = marked.has(h.id);
    if (d && m) found.push(h.id);
    else if (d) missed.push(h.id);
    else if (m) falseAlarm.push(h.id);
  }
  const total = HAZARDS.length;
  const right = total - missed.length - falseAlarm.length;
  return { right, total, found, missed, falseAlarm, score: Math.round((100 * right) / total) };
}
