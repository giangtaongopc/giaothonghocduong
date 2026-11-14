// Xe đạp điện kiểu tay ga (vehicles3d/ebikeScooter.tsx) cho trang bóc tách "Cấu tạo xe". Mô hình dựng theo mét; cảnh bóc
// tách dùng đơn vị của xe đạp (bánh xe bán kính 0,66) nên phóng ×2. Bộ phận có căn cứ thì `basis` trỏ tới đoạn trích nguyên
// văn (Luật 36, QCVN 68, sửa đổi 1 QCVN 68); bộ phận không có căn cứ trong văn bản đang có thì để trống.
import { EBIKE_COLORS, EBIKE_SCOOTER_PARTS } from "@/vehicles3d/ebikeScooter";
import type { V3 } from "./kit";
import type { VehiclePart } from "./vehicles";

const K = 2; // mét → đơn vị cảnh bóc tách
// mô hình lật gương trái ↔ phải (xem vehicles3d/ebikeScooter.tsx) → điểm neo cũng đổi dấu z
const m = (x: number, y: number, z = 0): V3 => [x * K, y * K, -z * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Mô tả từng bộ phận: mã bộ phận trong mô hình, chữ, điểm neo (mét), hướng bóc (đơn vị cảnh), lệch nhãn. */
const SPEC: readonly (Omit<VehiclePart, "label" | "node" | "anchor"> & { model: string; at: V3; lbl: V3; open?: boolean })[] = [
  {
    id: "than-xe",
    model: "than-xe",
    name: "Thân xe, sàn để chân",
    note: "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ.",
    basis: [{ law36: "D34_K2_B" }],
    at: [0.15, 0.36, 0.15],
    off: [0, 0, 0],
    lbl: [-0.2, -0.75, 0],
  },
  {
    id: "yen",
    model: "yen",
    name: "Yên xe, tay dắt",
    note: "Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe.",
    at: [-0.3, 0.76, 0.1],
    off: [-0.3, 1.25, 0],
    lbl: [-0.9, 0.45, 0],
  },
  {
    id: "hoc-yen",
    model: "hoc-yen",
    name: "Hộc dưới yên (mũ bảo hiểm)",
    note: "Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách.",
    basis: [{ law36: "D31_K3" }],
    at: [-0.26, 0.74, 0.08],
    off: [0, 0.5, 0],
    lbl: [1.15, 0.35, 0],
    open: true,
  },
  {
    id: "ac-quy",
    model: "ac-quy",
    name: "Pin (ắc quy) dưới sàn",
    note: "Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V.",
    basis: [{ std: "SD1_2_1_8_2" }],
    at: [0.17, 0.235, 0.1],
    off: [0.35, -1.05, 0],
    lbl: [1.05, -0.7, 0],
  },
  {
    id: "bo-dieu-khien",
    model: "bo-dieu-khien",
    name: "Bộ điều khiển điện",
    note: "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.",
    basis: [{ std: "Q68_2_1_9_4_B" }],
    at: [-0.17, 0.5, 0.05],
    off: [0.15, -1.6, 0.5],
    lbl: [-0.4, -1.15, 0],
  },
  {
    id: "dong-co",
    model: "banh-sau",
    name: "Bánh sau – động cơ điện",
    note: "Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.",
    basis: [{ std: "SD1_2_1_3_2" }, { std: "SD1_2_1_4" }],
    at: [-0.61, 0.2, 0.06],
    off: [-1.35, -0.35, 0],
    lbl: [-0.4, -0.85, 0],
  },
  {
    id: "banh-truoc",
    model: "banh-truoc",
    name: "Bánh trước, phanh tang trống",
    note: "Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước.",
    at: [0.61, 0.2, 0.06],
    off: [1.35, -0.35, 0],
    lbl: [0.6, -0.6, 0],
  },
  {
    id: "phuoc",
    model: "phuoc",
    name: "Giảm xóc trước",
    note: "Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà.",
    at: [0.55, 0.42, 0.08],
    off: [1.05, 0.55, 0.3],
    lbl: [1.0, -0.1, 0],
  },
  {
    id: "chan-bun",
    model: "chan-bun",
    name: "Chắn bùn",
    note: "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.",
    at: [-0.66, 0.45, 0.08],
    off: [0, 0.35, 1.0],
    lbl: [0.1, 1.0, 0],
  },
  {
    id: "phanh",
    model: "tay-lai",
    name: "Tay lái, hai tay phanh",
    note: "Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.",
    basis: [{ std: "Q68_2_1_10_1" }],
    at: [0.25, 1.0, 0.3],
    off: [0.45, 1.05, 0],
    lbl: [1.1, 0.25, 0],
  },
  {
    id: "guong",
    model: "guong",
    name: "Gương chiếu hậu",
    note: "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.",
    at: [0.24, 1.15, 0.31],
    off: [0.15, 1.65, 0],
    lbl: [-0.9, 0.35, 0],
  },
  {
    id: "dong-ho",
    model: "dong-ho",
    name: "Đồng hồ (mức pin, tốc độ)",
    note: "Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường.",
    basis: [{ std: "Q68_2_1_1_4" }],
    at: [0.37, 1.03, 0],
    off: [1.1, 1.45, 0],
    lbl: [0.9, 0.25, 0],
  },
  {
    id: "den-truoc",
    model: "den-truoc",
    name: "Đèn chiếu sáng, xi nhan trước",
    note: "Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng.",
    basis: [{ std: "Q68_2_1_1_4" }],
    at: [0.61, 0.66, 0],
    off: [1.45, 0.45, 0],
    lbl: [0.8, 0.3, 0],
  },
  {
    id: "den-sau",
    model: "den-sau",
    name: "Đèn hậu, phản quang, xi nhan sau",
    note: "Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết.",
    basis: [{ std: "Q68_2_1_1_4" }],
    at: [-0.87, 0.58, 0],
    off: [-1.35, 0.35, 0],
    lbl: [-0.6, 0.45, 0],
  },
  {
    id: "truyen-dong",
    model: "truyen-dong",
    name: "Càng sau, giảm xóc sau, chân chống",
    note: "Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe.",
    at: [-0.42, 0.3, 0.11],
    off: [-0.45, -1.1, 0.4],
    lbl: [-0.6, -0.55, 0],
  },
  {
    id: "dui-dia",
    model: "ban-dap",
    name: "Bàn đạp",
    note: "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.",
    basis: [{ std: "SD1_1_4" }, { law36: "D34_K2_B" }],
    at: [-0.09, 0.26, 0.22],
    off: [0.25, -1.35, 0.6],
    lbl: [0.5, -0.45, 0],
  },
];

const COLOR = EBIKE_COLORS.tim;

export const EBIKE_SCOOTER_EXPLODE: readonly VehiclePart[] = SPEC.map(({ model, at, lbl, open, ...p }) => {
  const src = EBIKE_SCOOTER_PARTS.find((x) => x.id === model);
  if (!src) throw new Error(`Không có bộ phận ${model} trong mô hình xe đạp điện`);
  const anchor = m(...at);
  return {
    ...p,
    anchor,
    label: add(add(anchor, p.off), lbl),
    node: <group scale={[K, K, -K]}>{src.node({ color: COLOR, seatOpen: open })}</group>,
  };
});
