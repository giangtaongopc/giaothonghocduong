// Xe máy điện tay ga (vehicles3d/eScooter.tsx) cho trang bóc tách "Cấu tạo xe". Mô hình dựng theo mét; cảnh bóc tách dùng
// đơn vị của xe đạp (bánh xe bán kính 0,66) nên phóng ×2. Bộ phận có căn cứ thì `basis` trỏ tới đoạn trích nguyên văn Luật 36;
// bộ phận không có căn cứ trong văn bản đang có thì để trống.
import { ESCOOTER_COLORS, E_SCOOTER_PARTS } from "@/vehicles3d/eScooter";
import type { V3 } from "./kit";
import type { VehiclePart } from "./vehicles";

const K = 2; // mét → đơn vị cảnh bóc tách
// mô hình lật gương trái ↔ phải → điểm neo cũng đổi dấu z
const m = (x: number, y: number, z = 0): V3 => [x * K, y * K, -z * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const SPEC: readonly (Omit<VehiclePart, "label" | "node" | "anchor"> & { model: string; at: V3; lbl: V3; open?: boolean })[] = [
  {
    id: "than-xe",
    model: "than-xe",
    name: "Thân xe, yếm, sàn để chân",
    note: "Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô.",
    basis: [{ law36: "D34_K1_G" }, { law36: "D34_K1_E" }],
    at: [0.05, 0.33, 0.15],
    off: [0, 0, 0],
    lbl: [-0.2, -0.8, 0],
  },
  {
    id: "yen",
    model: "yen",
    name: "Yên xe, tay dắt sau",
    note: "Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi.",
    basis: [{ law36: "D33_K1_C" }],
    at: [-0.45, 0.86, 0.1],
    off: [-0.3, 1.3, 0],
    lbl: [-0.95, 0.45, 0],
  },
  {
    id: "cop",
    model: "cop",
    name: "Cốp dưới yên (pin, mũ bảo hiểm)",
    note: "Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.",
    basis: [{ law36: "D33_K2" }],
    at: [-0.5, 0.8, 0.08],
    off: [0, 0.55, 0],
    lbl: [0.4, 0.5, 0],
    open: true,
  },
  {
    id: "ac-quy",
    model: "ac-quy",
    name: "Pin",
    note: "Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin.",
    at: [-0.16, 0.6, 0.1],
    off: [0.5, -1.15, 0.4],
    lbl: [1.0, -0.6, 0],
  },
  {
    id: "bo-dieu-khien",
    model: "bo-dieu-khien",
    name: "Bộ điều khiển động cơ",
    note: "Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh).",
    at: [-0.38, 0.52, 0.05],
    off: [-0.7, -1.35, 0.5],
    lbl: [-1.0, -0.6, 0],
  },
  {
    id: "dong-co",
    model: "banh-sau",
    name: "Bánh sau – động cơ điện",
    note: "Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái.",
    at: [-0.64, 0.25, 0.07],
    off: [-1.45, -0.35, 0],
    lbl: [-0.4, -0.85, 0],
  },
  {
    id: "banh-truoc",
    model: "banh-truoc",
    name: "Bánh trước, phanh đĩa",
    note: "Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải.",
    at: [0.66, 0.25, 0.07],
    off: [1.45, -0.35, 0],
    lbl: [0.6, -0.6, 0],
  },
  {
    id: "phuoc",
    model: "phuoc",
    name: "Giảm xóc trước",
    note: "Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà.",
    at: [0.57, 0.45, 0.09],
    off: [1.1, 0.6, 0.3],
    lbl: [1.0, -0.1, 0],
  },
  {
    id: "giam-xoc-sau",
    model: "giam-xoc-sau",
    name: "Càng sau, giảm xóc sau",
    note: "Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản.",
    at: [-0.58, 0.5, 0.155],
    off: [-0.55, -0.3, 1.1],
    lbl: [-0.8, 0.6, 0],
  },
  {
    id: "chan-bun",
    model: "chan-bun",
    name: "Chắn bùn",
    note: "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.",
    at: [0.66, 0.54, 0.07],
    off: [0, 0.4, 1.0],
    lbl: [0.1, 1.0, 0],
  },
  {
    id: "phanh",
    model: "tay-lai",
    name: "Tay lái, hai tay phanh",
    note: "Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh.",
    at: [0.2, 0.985, 0.3],
    off: [0.45, 1.1, 0],
    lbl: [1.1, 0.25, 0],
  },
  {
    id: "guong",
    model: "guong",
    name: "Gương chiếu hậu",
    note: "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.",
    at: [0.245, 1.235, 0.33],
    off: [0.15, 1.7, 0],
    lbl: [-0.9, 0.35, 0],
  },
  {
    id: "dong-ho",
    model: "dong-ho",
    name: "Đồng hồ (tốc độ, mức pin)",
    note: "Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép.",
    at: [0.178, 1.04, 0],
    off: [1.1, 1.5, 0],
    lbl: [0.9, 0.25, 0],
  },
  {
    id: "den-truoc",
    model: "den-truoc",
    name: "Đèn pha LED, xi nhan trước",
    note: "Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ.",
    at: [0.45, 0.95, 0],
    off: [1.5, 0.5, 0],
    lbl: [0.8, 0.3, 0],
  },
  {
    id: "den-sau",
    model: "den-sau",
    name: "Đèn hậu, xi nhan sau, phản quang",
    note: "Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.",
    at: [-0.9, 0.79, 0],
    off: [-1.4, 0.45, 0],
    lbl: [-0.6, 0.45, 0],
  },
  {
    id: "bien-so",
    model: "bien-so",
    name: "Biển số xe",
    note: "Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số.",
    basis: [{ law36: "D35_K1_A" }],
    at: [-1.01, 0.52, 0],
    off: [-1.2, -0.55, 0.3],
    lbl: [-0.5, -0.45, 0],
  },
  {
    id: "chan-chong",
    model: "chan-chong",
    name: "Chân chống giữa, chân chống nghiêng",
    note: "Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy.",
    at: [-0.4, 0.12, 0.17],
    off: [0.15, -1.0, 0.8],
    lbl: [1.0, -0.35, 0],
  },
];

const COLOR = ESCOOTER_COLORS.do;

export const E_SCOOTER_EXPLODE: readonly VehiclePart[] = SPEC.map(({ model, at, lbl, open, ...p }) => {
  const src = E_SCOOTER_PARTS.find((x) => x.id === model);
  if (!src) throw new Error(`Không có bộ phận ${model} trong mô hình xe máy điện`);
  const anchor = m(...at);
  return {
    ...p,
    anchor,
    label: add(add(anchor, p.off), lbl),
    node: <group scale={[K, K, -K]}>{src.node({ color: COLOR, seatOpen: open })}</group>,
  };
});
