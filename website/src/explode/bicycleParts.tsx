// Hai xe đạp (vehicles3d/bicycles.tsx) cho trang bóc tách "Cấu tạo xe": xe đạp thông thường (khung nữ inox) và xe đạp thể
// thao. Mô hình dựng theo mét; cảnh bóc tách dùng đơn vị của xe đạp cũ (bánh bán kính 0,66) nên phóng ×2. Bộ phận có căn cứ
// thì `basis` trỏ tới đoạn trích nguyên văn (Luật 36 Điều 31, 34; Nghị định 151 Điều 26); không có thì để trống.
import { CITY, CITY_PARTS, SPORT, SPORT_COLORS, SPORT_PARTS, type BikePart } from "@/vehicles3d/bicycles";
import type { V3 } from "./kit";
import type { VehiclePart } from "./vehicles";

const K = 2;
// mô hình lật gương trái ↔ phải (xem vehicles3d/ebikeScooter.tsx) → điểm neo cũng đổi dấu z
const m = (x: number, y: number, z = 0): V3 => [x * K, y * K, -z * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

type Spec = Omit<VehiclePart, "label" | "node" | "anchor"> & { at: V3; lbl: V3 };

function build(parts: readonly BikePart[], accent: string, spec: readonly Spec[]): VehiclePart[] {
  return spec.map(({ at, lbl, ...p }) => {
    const src = parts.find((x) => x.id === p.id);
    if (!src) throw new Error(`Không có bộ phận ${p.id} trong mô hình xe đạp`);
    const anchor = m(...at);
    return { ...p, anchor, label: add(add(anchor, p.off), lbl), node: <group scale={[K, K, -K]}>{src.node({ accent })}</group> };
  });
}

const BRAKE_LAW = [{ std: "ND151_D26_K1" as const }];

// ── Xe đạp thông thường ────────────────────────────────────────────────────────────────────────────────────
export const CITY_BIKE_EXPLODE: readonly VehiclePart[] = build(CITY_PARTS, "#C8202A", [
  {
    id: "khung",
    name: "Khung xe (khung nữ)",
    note: "Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp.",
    basis: [{ law36: "D34_K2_A" }],
    at: [0.05, 0.5, 0.02],
    off: [0, 0.2, 0],
    lbl: [-0.2, -0.75, 0],
  },
  {
    id: "phuoc",
    name: "Phuộc, cổ phuộc",
    note: "Giữ bánh trước, xoay theo tay lái.",
    at: [0.48, 0.5, 0.05],
    off: [1.0, 0.25, 0],
    lbl: [0.7, -0.2, 0],
  },
  {
    id: "ghi-dong",
    name: "Tay lái (ghi đông)",
    note: "Giữ hướng xe – luôn cầm lái bằng hai tay.",
    at: [0.16, 1.04, 0.27],
    off: [0.2, 1.1, 0],
    lbl: [0.9, 0.3, 0],
  },
  {
    id: "phanh",
    name: "Phanh, tay phanh",
    note: "Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực.",
    basis: BRAKE_LAW,
    at: [0.47, 0.64, 0.04],
    off: [0.3, -1.45, 0.4],
    lbl: [0.9, -0.2, 0],
  },
  {
    id: "chuong",
    name: "Chuông",
    note: "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.",
    basis: BRAKE_LAW,
    at: [0.3, 1.04, -0.16],
    off: [-0.6, 1.5, 0],
    lbl: [-0.4, 0.35, 0],
  },
  {
    id: "gio",
    name: "Giỏ xe",
    note: "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.",
    at: [0.69, 0.95, 0.15],
    off: [1.35, 0.85, 0],
    lbl: [0.4, 0.35, 0],
  },
  {
    id: "yen",
    name: "Yên lò xo, cọc yên",
    note: "Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.",
    at: [-0.3, 1.0, 0.1],
    off: [-0.45, 1.05, 0],
    lbl: [-0.4, 0.4, 0],
  },
  {
    id: "ba-ga",
    name: "Ba-ga",
    note: "Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi).",
    basis: [{ law36: "D31_K1" }],
    at: [-0.56, 0.79, 0.07],
    off: [-1.35, 0.8, 0],
    lbl: [-0.5, 0.35, 0],
  },
  {
    id: "chan-bun",
    name: "Chắn bùn",
    note: "Che nước, bùn bắn lên người khi trời mưa.",
    at: [0.6, 0.62, 0.03],
    off: [0, 0.45, 1.0],
    lbl: [0.5, 0.45, 0],
  },
  {
    id: "chan-vay",
    name: "Tấm chắn váy",
    note: "Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe.",
    at: [-0.62, 0.56, 0.07],
    off: [-0.55, 0.3, 1.0],
    lbl: [-1.1, 0.4, 0],
  },
  {
    id: "banh-truoc",
    name: "Bánh trước",
    note: "Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông.",
    at: [CITY.front + 0.22, CITY.r + 0.2, 0],
    off: [1.45, -0.35, 0],
    lbl: [0.4, -0.8, 0],
  },
  {
    id: "banh-sau",
    name: "Bánh sau",
    note: "Nhận lực từ bàn đạp qua xích và líp.",
    at: [CITY.rear - 0.22, CITY.r - 0.2, 0],
    off: [-1.45, -0.35, 0],
    lbl: [-0.3, -0.6, 0],
  },
  {
    id: "dui-dia",
    name: "Đùi đĩa, xích, bàn đạp",
    note: "Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam.",
    basis: [{ law36: "D34_K2_A" }],
    at: [CITY.bb[0], CITY.bb[1], 0.1],
    off: [0.35, -1.25, 0.5],
    lbl: [0.5, -0.45, 0],
  },
  {
    id: "hop-xich",
    name: "Hộp che xích",
    note: "Che kín xích để quần áo không bị cuốn vào.",
    at: [-0.3, 0.33, -0.1],
    off: [-0.25, -0.95, -0.3],
    lbl: [-0.9, -0.35, 0],
  },
  {
    id: "phan-quang-sau",
    name: "Phản quang sau",
    note: "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).",
    basis: BRAKE_LAW,
    at: [-0.84, 0.42, 0],
    off: [-1.1, 0.25, 0],
    lbl: [-0.3, -0.45, 0],
  },
  {
    id: "chan-chong",
    name: "Chân chống",
    note: "Gạt lên trước khi đi để không quệt xuống đường.",
    at: [-0.42, 0.15, 0.13],
    off: [-0.45, -0.75, 0.5],
    lbl: [-0.6, -0.35, 0],
  },
]);

// ── Xe đạp thể thao ────────────────────────────────────────────────────────────────────────────────────────
export const SPORT_BIKE_EXPLODE: readonly VehiclePart[] = build(SPORT_PARTS, SPORT_COLORS.xanh, [
  {
    id: "khung",
    name: "Khung xe",
    note: "Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp.",
    basis: [{ law36: "D34_K2_A" }],
    at: [0.08, 0.6, 0.02],
    off: [0, 0.15, 0],
    lbl: [-0.3, -0.85, 0],
  },
  {
    id: "phuoc",
    name: "Phuộc nhún",
    note: "Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún.",
    at: [0.41, 0.6, 0.07],
    off: [1.1, 0.3, 0],
    lbl: [0.8, -0.1, 0],
  },
  {
    id: "ghi-dong",
    name: "Ghi đông, tay phanh – tay đề",
    note: "Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay.",
    at: [0.33, 0.96, 0.27],
    off: [0.25, 1.05, 0],
    lbl: [0.9, 0.35, 0],
  },
  {
    id: "chuong",
    name: "Chuông",
    note: "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.",
    basis: BRAKE_LAW,
    at: [0.36, 0.975, -0.12],
    off: [-0.45, 1.5, 0],
    lbl: [-0.5, 0.3, 0],
  },
  {
    id: "phan-quang-truoc",
    name: "Phản quang trước",
    note: "Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn.",
    basis: BRAKE_LAW,
    at: [0.385, 0.94, 0.06],
    off: [1.2, 0.95, 0],
    lbl: [0.6, 0.3, 0],
  },
  {
    id: "yen",
    name: "Yên, cọc yên",
    note: "Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.",
    at: [-0.32, 0.96, 0.07],
    off: [-0.45, 1.0, 0],
    lbl: [-0.4, 0.4, 0],
  },
  {
    id: "phan-quang-sau",
    name: "Phản quang sau",
    note: "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).",
    basis: BRAKE_LAW,
    at: [-0.295, 0.82, 0.015],
    off: [-1.15, 0.6, 0],
    lbl: [-0.9, 0.55, 0],
  },
  {
    id: "chan-bun",
    name: "Chắn bùn",
    note: "Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa.",
    at: [-0.56, 0.71, 0.03],
    off: [-0.5, 0.55, 0.8],
    lbl: [-0.6, -0.45, 0],
  },
  {
    id: "banh-truoc",
    name: "Bánh trước",
    note: "Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan.",
    at: [SPORT.front + 0.24, SPORT.r + 0.24, 0],
    off: [1.5, -0.35, 0],
    lbl: [0.4, -0.95, 0],
  },
  {
    id: "banh-sau",
    name: "Bánh sau",
    note: "Nhận lực từ bàn đạp qua xích và líp nhiều tầng.",
    at: [SPORT.rear - 0.24, SPORT.r - 0.24, 0],
    off: [-1.5, -0.35, 0],
    lbl: [-0.3, -0.55, 0],
  },
  {
    id: "phanh",
    name: "Phanh đĩa trước, sau",
    note: "Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực.",
    basis: BRAKE_LAW,
    at: [0.48, 0.42, 0.075],
    off: [0.45, -1.35, 0.6],
    lbl: [0.9, -0.3, 0],
  },
  {
    id: "bo-de",
    name: "Giò đĩa, xích, líp, bộ đề",
    note: "Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc.",
    basis: [{ law36: "D34_K2_A" }],
    at: [SPORT.bb[0], SPORT.bb[1], 0.09],
    off: [-0.15, -1.35, 0.3],
    lbl: [-0.4, -0.6, 0],
  },
  {
    id: "binh-nuoc",
    name: "Bình nước",
    note: "Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn.",
    at: [0.13, 0.6, 0.03],
    off: [0.35, 0.85, 0.9],
    lbl: [0.5, 0.45, 0],
  },
  {
    id: "chan-chong",
    name: "Chân chống",
    note: "Gạt lên trước khi đi để không quệt xuống đường.",
    at: [-0.55, 0.3, 0.07],
    off: [-0.35, -0.95, 0.5],
    lbl: [-0.6, -0.35, 0],
  },
]);
