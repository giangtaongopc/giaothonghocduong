// Trò "Kiểm tra xe trước khi đi" – dữ liệu và chấm điểm (thuần TypeScript, tách khỏi React/Three.js).
//
// Mỗi lượt máy chọn ngẫu nhiên (theo hạt giống, tái lập được) 1–3 bộ phận "có lỗi" trên xe. Với từng mục kiểm tra, học sinh
// đọc điều mình thấy khi kiểm (ok hoặc một trong các dấu hiệu lỗi) rồi chọn Đạt / Cần sửa; cuối cùng kết luận xe đi được
// hay phải sửa trước. Căn cứ:
//  - Xe đạp, xe đạp điện (xe thô sơ): Nghị định 151/2024 Điều 26 khoản 1 (hãm, còi/chuông, đèn/phản quang); xe đạp điện
//    thêm QCVN 68:2013 (đèn, phản quang, còi, hiển thị mức điện; hai hệ thống phanh).
//  - Xe máy điện, xe gắn máy (xe cơ giới): Nghị định 168/2024 Điều 14 – các hành vi vi phạm về điều kiện của phương tiện.
//  - Lốp, xích, tay lái, gương xe đạp điện, mức pin/xăng: KỸ NĂNG kiểm tra, các văn bản đang có chưa quy định riêng → không gắn căn cứ.

import type { PartBasis } from "@/content/vehicleParts";
import { Rng } from "@/game/logic/random";

/** Trùng mã xe của mô hình bóc tách 3D (explode/vehicles.ts). */
export type CheckVehicle = "xe-dap" | "xe-dap-dien" | "xe-may-dien" | "xe-may";

export interface CheckItem {
  id: string;
  /** Bộ phận trên mô hình 3D để làm nổi bật khi kiểm. */
  part: string;
  name: string;
  /** Cách kiểm (một câu). */
  how: string;
  /** Điều em thấy khi bộ phận tốt. */
  ok: string;
  /** Các dấu hiệu lỗi có thể gặp (mỗi lượt lấy một). */
  bad: readonly string[];
  /** Thấy lỗi thì làm gì. */
  fix: string;
  basis?: readonly PartBasis[];
}

const ND151: PartBasis = { std: "ND151_D26_K1" };

export const CHECK_ITEMS: Record<CheckVehicle, readonly CheckItem[]> = {
  "xe-dap": [
    {
      id: "phanh",
      part: "phanh",
      name: "Phanh trước, phanh sau",
      how: "Dắt xe đi chậm, bóp từng tay phanh.",
      ok: "Bóp tay phanh nào, bánh xe đó dừng ngay; tay phanh còn cách tay nắm.",
      bad: ["Bóp hết tay phanh trước, tay phanh chạm sát tay nắm mà bánh trước vẫn lăn.", "Bóp phanh sau nghe rít, xe vẫn trôi – má phanh đã mòn."],
      fix: "Nhờ người lớn chỉnh dây phanh hoặc thay má phanh ở tiệm sửa xe. Phanh chưa ăn thì không đi.",
      basis: [ND151],
    },
    {
      id: "chuong",
      part: "chuong",
      name: "Chuông",
      how: "Gạt chuông.",
      ok: "Chuông kêu to, rõ.",
      bad: ["Gạt chuông không kêu – chuông bị kẹt, gỉ."],
      fix: "Tra dầu hoặc thay chuông mới.",
      basis: [ND151],
    },
    {
      id: "phan-quang-truoc",
      part: "phuoc",
      name: "Đèn, phản quang trước",
      how: "Nhìn phía trước xe.",
      ok: "Tấm phản quang trước còn nguyên, sạch.",
      bad: ["Tấm phản quang trước đã vỡ, rơi mất."],
      fix: "Gắn lại tấm phản quang hoặc lắp đèn trước – nhất là khi đi học sớm, về muộn.",
      basis: [ND151],
    },
    {
      id: "phan-quang-sau",
      part: "phan-quang-sau",
      name: "Phản quang sau",
      how: "Nhìn phía sau xe.",
      ok: "Tấm phản quang đỏ phía sau còn nguyên, sạch.",
      bad: ["Tấm phản quang sau bám đầy bùn đất, gần như không còn thấy."],
      fix: "Lau sạch; vỡ thì thay mới.",
      basis: [ND151],
    },
    {
      id: "lop",
      part: "banh-truoc",
      name: "Lốp xe",
      how: "Bóp mạnh hai lốp, nhìn mặt lốp.",
      ok: "Lốp căng, bóp lún rất ít; mặt lốp còn gai, không nứt.",
      bad: ["Bóp lốp lún sâu – lốp non hơi.", "Mặt lốp mòn trơ, có vết nứt."],
      fix: "Bơm đủ hơi; lốp mòn, nứt thì thay.",
    },
    {
      id: "xich",
      part: "hop-xich",
      name: "Xích",
      how: "Nhấc bánh sau lên, quay bàn đạp.",
      ok: "Xích căng vừa, quay êm, không kêu.",
      bad: ["Xích chùng võng xuống, khô dầu, quay kêu lạch cạch – dễ tuột xích."],
      fix: "Tra dầu, chỉnh độ căng xích.",
    },
    {
      id: "tay-lai",
      part: "ghi-dong",
      name: "Tay lái",
      how: "Kẹp bánh trước giữa hai chân, xoay tay lái.",
      ok: "Tay lái chắc, bánh trước quay theo tay lái.",
      bad: ["Tay lái lỏng: xoay tay lái mà bánh trước đứng yên."],
      fix: "Siết lại cổ lái ở tiệm sửa xe.",
    },
  ],
  "xe-dap-dien": [
    {
      id: "phanh",
      part: "phanh",
      name: "Hai phanh (trước, sau)",
      how: "Dắt xe đi chậm, bóp từng tay phanh.",
      ok: "Bóp tay phanh nào, bánh xe đó dừng ngay.",
      bad: ["Bóp hết tay phanh sau mà bánh sau vẫn lăn.", "Bóp phanh trước nghe rít, xe vẫn trôi – má phanh đã mòn."],
      fix: "Mang xe ra tiệm chỉnh hoặc thay má phanh. Phanh chưa ăn thì không đi.",
      basis: [ND151, { std: "Q68_2_1_10_1" }],
    },
    {
      id: "coi",
      part: "phanh",
      name: "Còi",
      how: "Bật khóa điện, bấm nút còi trên tay lái.",
      ok: "Còi kêu rõ.",
      bad: ["Bấm nút còi không kêu."],
      fix: "Nhờ tiệm sửa kiểm tra nút còi, dây điện.",
      basis: [ND151, { std: "Q68_2_1_1_4" }],
    },
    {
      id: "den-truoc",
      part: "den-truoc",
      name: "Đèn chiếu sáng trước",
      how: "Bật khóa điện, bật đèn.",
      ok: "Đèn trước sáng.",
      bad: ["Bật công tắc mà đèn trước không sáng."],
      fix: "Thay bóng đèn hoặc sửa dây điện trước khi đi buổi sớm, buổi tối.",
      basis: [ND151, { std: "Q68_2_1_1_4" }],
    },
    {
      id: "den-sau",
      part: "den-sau",
      name: "Đèn hậu, phản quang sau",
      how: "Nhìn phía sau xe, bóp phanh.",
      ok: "Tấm phản quang sau còn nguyên; bóp phanh thì đèn hậu sáng.",
      bad: ["Tấm phản quang sau vỡ mất một nửa."],
      fix: "Thay tấm phản quang mới.",
      basis: [ND151, { std: "Q68_2_1_1_4" }],
    },
    {
      id: "pin",
      part: "dong-ho",
      name: "Mức pin",
      how: "Bật khóa điện, nhìn đồng hồ.",
      ok: "Đồng hồ báo pin còn 4/5 vạch – đủ đi học và về.",
      bad: ["Đồng hồ chỉ còn 1 vạch pin, nhấp nháy – có thể hết pin giữa đường."],
      fix: "Sạc đầy pin trước khi đi.",
      basis: [{ std: "Q68_2_1_1_4" }],
    },
    {
      id: "guong",
      part: "guong",
      name: "Gương chiếu hậu",
      how: "Ngồi lên xe, nhìn vào hai gương.",
      ok: "Gương chắc, nhìn rõ phía sau.",
      bad: ["Gương bị lỏng, quay lệch, chỉ thấy cánh tay mình."],
      fix: "Chỉnh lại góc gương cho thấy phía sau, siết chặt.",
    },
    {
      id: "lop",
      part: "banh-truoc",
      name: "Lốp xe",
      how: "Bóp mạnh hai lốp, nhìn mặt lốp.",
      ok: "Lốp căng, mặt lốp còn gai.",
      bad: ["Bóp lốp lún sâu – lốp non hơi.", "Mặt lốp mòn trơ, có vết nứt."],
      fix: "Bơm đủ hơi; lốp mòn, nứt thì thay.",
    },
  ],
  "xe-may-dien": [
    {
      id: "phanh",
      part: "phanh",
      name: "Phanh trước, phanh sau",
      how: "Dắt xe, bóp từng tay phanh.",
      ok: "Bóp tay phanh nào, bánh xe đó dừng ngay.",
      bad: ["Bóp hết tay phanh trước mà bánh trước vẫn lăn.", "Bóp phanh sau thấy tay phanh lỏng, xe vẫn trôi."],
      fix: "Mang xe ra tiệm chỉnh phanh. Phanh chưa ăn thì không đi.",
      basis: [{ std: "ND168_D14_K1_D" }],
    },
    {
      id: "coi",
      part: "phanh",
      name: "Còi",
      how: "Bật khóa điện, bấm nút còi bên tay lái trái.",
      ok: "Còi kêu rõ.",
      bad: ["Bấm nút còi không kêu."],
      fix: "Nhờ tiệm sửa kiểm tra còi, dây điện.",
      basis: [{ std: "ND168_D14_K1_A" }],
    },
    {
      id: "guong",
      part: "guong",
      name: "Gương chiếu hậu",
      how: "Ngồi lên xe, nhìn vào hai gương.",
      ok: "Hai gương chắc, nhìn rõ phía sau.",
      bad: ["Gương bên trái bị gãy mất."],
      fix: "Lắp gương mới trước khi đi.",
      basis: [{ std: "ND168_D14_K1_A" }],
    },
    {
      id: "den-truoc",
      part: "den-truoc",
      name: "Đèn pha (gần, xa)",
      how: "Bật khóa điện, bật đèn gần rồi đèn xa.",
      ok: "Đèn gần, đèn xa đều sáng.",
      bad: ["Bật đèn mà đèn pha không sáng."],
      fix: "Sửa đèn trước khi đi buổi sớm, buổi tối.",
      basis: [{ std: "ND168_D14_K1_C" }],
    },
    {
      id: "den-sau",
      part: "den-sau",
      name: "Đèn phanh, xi nhan",
      how: "Nhờ bạn đứng sau xe, bóp phanh rồi bật xi nhan hai bên.",
      ok: "Bóp phanh thì đèn hậu sáng hơn; xi nhan hai bên đều nháy.",
      bad: ["Bật xi nhan phải mà đèn xi nhan bên phải không nháy.", "Bóp phanh mà đèn phanh (đèn báo hãm) không sáng."],
      fix: "Thay bóng đèn hoặc sửa dây điện ở tiệm.",
      basis: [{ std: "ND168_D14_K1_A" }, { std: "ND168_D14_K1_B" }],
    },
    {
      id: "bien-so",
      part: "bien-so",
      name: "Biển số",
      how: "Nhìn phía sau xe.",
      ok: "Biển số gắn chắc, chữ số rõ.",
      bad: ["Biển số bị bẻ cong, bùn che mất mấy chữ số."],
      fix: "Lau sạch, nắn lại hoặc nhờ người lớn đi làm lại biển số.",
      basis: [{ law36: "D35_K1_A" }, { std: "ND168_D14_K3_B" }],
    },
    {
      id: "pin",
      part: "dong-ho",
      name: "Mức pin",
      how: "Bật khóa điện, nhìn đồng hồ.",
      ok: "Đồng hồ báo pin còn nhiều – đủ đi học và về.",
      bad: ["Đồng hồ báo pin gần cạn, nhấp nháy – có thể hết pin giữa đường."],
      fix: "Sạc đầy pin trước khi đi.",
    },
    {
      id: "lop",
      part: "banh-truoc",
      name: "Lốp xe",
      how: "Bóp mạnh hai lốp, nhìn mặt lốp.",
      ok: "Lốp căng, mặt lốp còn gai.",
      bad: ["Bóp lốp lún sâu – lốp non hơi.", "Mặt lốp mòn trơ, có vết nứt."],
      fix: "Bơm đủ hơi; lốp mòn, nứt thì thay.",
    },
  ],
  "xe-may": [
    {
      id: "phanh",
      part: "tay-lai",
      name: "Phanh trước (tay), phanh sau (chân)",
      how: "Dắt xe, bóp tay phanh phải rồi đạp bàn đạp phanh bên phải.",
      ok: "Bóp tay phanh, đạp phanh chân đều làm bánh xe dừng ngay.",
      bad: ["Đạp hết bàn đạp phanh sau mà bánh sau vẫn lăn.", "Bóp phanh trước nghe rít, xe vẫn trôi."],
      fix: "Mang xe ra tiệm chỉnh phanh. Phanh chưa ăn thì không đi.",
      basis: [{ std: "ND168_D14_K1_D" }],
    },
    {
      id: "coi",
      part: "tay-lai",
      name: "Còi",
      how: "Bật khóa điện, bấm nút còi bên tay lái trái.",
      ok: "Còi kêu rõ.",
      bad: ["Bấm nút còi không kêu."],
      fix: "Nhờ tiệm sửa kiểm tra còi, dây điện.",
      basis: [{ std: "ND168_D14_K1_A" }],
    },
    {
      id: "guong",
      part: "guong",
      name: "Gương chiếu hậu",
      how: "Ngồi lên xe, nhìn vào hai gương.",
      ok: "Hai gương chắc, nhìn rõ phía sau.",
      bad: ["Gương bên trái bị gãy mất."],
      fix: "Lắp gương mới trước khi đi.",
      basis: [{ std: "ND168_D14_K1_A" }],
    },
    {
      id: "den-truoc",
      part: "den-pha",
      name: "Đèn pha (gần, xa)",
      how: "Bật khóa điện, bật đèn gần rồi đèn xa.",
      ok: "Đèn gần, đèn xa đều sáng.",
      bad: ["Bật đèn xa mà đèn pha không sáng."],
      fix: "Sửa đèn trước khi đi buổi sớm, buổi tối.",
      basis: [{ std: "ND168_D14_K1_C" }],
    },
    {
      id: "den-sau",
      part: "den-hau",
      name: "Đèn phanh, xi nhan",
      how: "Nhờ bạn đứng sau xe, bóp phanh rồi bật xi nhan hai bên.",
      ok: "Bóp phanh thì đèn hậu sáng hơn; xi nhan hai bên đều nháy.",
      bad: ["Bật xi nhan trái mà đèn xi nhan bên trái không nháy.", "Bóp phanh mà đèn phanh (đèn báo hãm) không sáng."],
      fix: "Thay bóng đèn hoặc sửa dây điện ở tiệm.",
      basis: [{ std: "ND168_D14_K1_A" }, { std: "ND168_D14_K1_B" }],
    },
    {
      id: "bien-so",
      part: "bien-so",
      name: "Biển số",
      how: "Nhìn phía sau xe.",
      ok: "Biển số gắn chắc, chữ số rõ.",
      bad: ["Biển số bị bẻ cong, bùn che mất mấy chữ số."],
      fix: "Lau sạch, nắn lại hoặc nhờ người lớn đi làm lại biển số.",
      basis: [{ law36: "D35_K1_A" }, { std: "ND168_D14_K3_B" }],
    },
    {
      id: "xang",
      part: "dong-ho",
      name: "Mức xăng",
      how: "Bật khóa điện, nhìn kim xăng trên đồng hồ.",
      ok: "Kim xăng chỉ quá nửa – đủ đi học và về.",
      bad: ["Kim xăng chạm vạch đỏ – có thể hết xăng giữa đường."],
      fix: "Nhờ người lớn đổ thêm xăng (tắt máy khi đổ xăng).",
    },
    {
      id: "xich",
      part: "hop-xich",
      name: "Xích",
      how: "Nhìn khe hộp xích, lắc nhẹ xích bằng que.",
      ok: "Xích căng vừa, có dầu.",
      bad: ["Xích chùng, khô dầu, chạy kêu lạch cạch."],
      fix: "Mang ra tiệm tăng xích, tra dầu.",
    },
    {
      id: "lop",
      part: "banh-truoc",
      name: "Lốp xe",
      how: "Bóp mạnh hai lốp, nhìn mặt lốp.",
      ok: "Lốp căng, mặt lốp còn gai.",
      bad: ["Bóp lốp lún sâu – lốp non hơi.", "Mặt lốp mòn trơ, có vết nứt."],
      fix: "Bơm đủ hơi; lốp mòn, nứt thì thay.",
    },
  ],
};

export const CHECK_VEHICLES: readonly { id: CheckVehicle; name: string; rider: string }[] = [
  { id: "xe-dap", name: "Xe đạp", rider: "xe-dap" },
  { id: "xe-dap-dien", name: "Xe đạp điện", rider: "xe-dap-dien" },
  { id: "xe-may-dien", name: "Xe máy điện", rider: "xe-may-dien" },
  { id: "xe-may", name: "Xe gắn máy", rider: "xe-gan-may" },
];

export interface CheckRound {
  vehicle: CheckVehicle;
  seed: number;
  /** Điều học sinh thấy ở từng mục (theo thứ tự CHECK_ITEMS). */
  seen: readonly { item: CheckItem; faulty: boolean; text: string }[];
}

/** Số mục có lỗi của một lượt: thường 1–3; khoảng 1/6 số lượt xe tốt hoàn toàn (để câu kết luận không đoán mò được). */
const FAULT_COUNTS = [0, 1, 1, 2, 2, 3] as const;

/** Một lượt kiểm tra: 0–3 mục có lỗi, chọn theo hạt giống (cùng hạt giống → cùng lượt). */
export function makeRound(vehicle: CheckVehicle, seed: number): CheckRound {
  const items = CHECK_ITEMS[vehicle];
  const rng = new Rng(seed);
  const n = rng.pick(FAULT_COUNTS);
  const order = items.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const faulty = new Set(order.slice(0, n));
  return {
    vehicle,
    seed,
    seen: items.map((item, i) => (faulty.has(i) ? { item, faulty: true, text: rng.pick(item.bad) } : { item, faulty: false, text: item.ok })),
  };
}

export type Verdict = "di" | "sua";

export interface CheckResult {
  /** Số mục đánh giá đúng / tổng số mục. */
  right: number;
  total: number;
  /** Mục có lỗi mà em chọn "Đạt". */
  missed: readonly CheckItem[];
  /** Mục tốt mà em chọn "Cần sửa". */
  falseAlarm: readonly CheckItem[];
  /** Kết luận đúng không (xe có lỗi → phải sửa trước khi đi). */
  verdictRight: boolean;
  /** Điểm 0–100: 80 cho các mục, 20 cho kết luận. */
  score: number;
}

export function gradeRound(round: CheckRound, answers: Readonly<Record<string, boolean>>, verdict: Verdict): CheckResult {
  const missed: CheckItem[] = [];
  const falseAlarm: CheckItem[] = [];
  let right = 0;
  for (const s of round.seen) {
    const saidBad = answers[s.item.id] === true;
    if (saidBad === s.faulty) right++;
    else if (s.faulty) missed.push(s.item);
    else falseAlarm.push(s.item);
  }
  const anyFault = round.seen.some((s) => s.faulty);
  const verdictRight = (verdict === "sua") === anyFault;
  const total = round.seen.length;
  return { right, total, missed, falseAlarm, verdictRight, score: Math.round((80 * right) / total) + (verdictRight ? 20 : 0) };
}
