// Mô tả cảnh 2D của chế độ "Con đường đến trường" (dữ liệu – không có JSX, để test được). Cảnh nhìn từ chỗ người đi đường,
// hướng về phía trước: mặt đường chạy vào xa, cột biển "?" bên phải đường. Mỗi câu hỏi ghép một cảnh từ nền + kiểu đường +
// các vật thể. Các danh sách dưới đây cũng là danh mục mã được phép trong database (migration 042 – learn_refs).

/** Nền phía xa / hai bên đường – kèm tên hiển thị trên trang quản trị. */
export const BACKDROPS = {
  pho: "Phố, nhà cao tầng",
  ngo: "Ngõ hẻm, nhà sát đường",
  lang: "Làng quê, ruộng",
  nui: "Núi, vách đá",
  song: "Sông, bến phà",
  "vao-pho": "Từ đồng vào xóm",
  "ra-pho": "Từ xóm ra đồng",
} as const;
export type Backdrop = keyof typeof BACKDROPS;

/** Hình dạng mặt đường. */
export const ROADS = {
  thang: "Đường thẳng",
  "cua-trai": "Cua sang trái",
  "doc-xuong": "Xuống dốc",
  "doc-len": "Lên dốc",
  cau: "Qua cầu hẹp",
  ngam: "Đường ngầm qua suối",
  "mat-song": "Mặt sông (nhìn từ trên đò)",
} as const;
export type RoadShape = keyof typeof ROADS;

export const PROPS = {
  "vach-qua-duong": "Vạch qua đường",
  "duong-sat-rao": "Đường sắt có rào chắn",
  "duong-sat-tran": "Đường sắt không rào chắn",
  "o-ga": "Ổ gà",
  bo: "Đàn bò qua đường",
  "tre-em-qua-duong": "Trẻ em qua đường",
  "hoc-sinh-via-he": "Học sinh trên vỉa hè",
  "xe-dap-nhap": "Xe đạp từ ngõ nhập ra",
  "cong-truong": "Công trường đang sửa đường",
  "rao-giua-duong": "Rào chắn giữa đường",
  "nga-tu": "Ngã tư",
  "den-tin-hieu": "Đèn tín hiệu",
  "vong-xuyen": "Vòng xuyến",
  "ben-xe-buyt": "Bến xe buýt",
  "ben-pha": "Bến phà",
  "da-lo": "Đá lở",
  "cau-vuot": "Cầu vượt cho người đi bộ",
  "ham-chui": "Hầm chui cho người đi bộ",
  "pho-di-bo": "Phố đi bộ",
  "xe-chay-nhanh": "Xe chạy nhanh, lan can cầu",
  "nuoc-tran": "Nước tràn qua đường",
  "lu-quet": "Lũ quét",
  "truong-hoc": "Trường học",
  "vach-dung": "Vạch dừng",
  "ben-do": "Bến đò bên bờ sông",
} as const;
export type Prop = keyof typeof PROPS;

export interface SceneArt {
  backdrop: Backdrop;
  road: RoadShape;
  props?: readonly Prop[];
  /** Trời mưa, mặt đường ướt. */
  rain?: boolean;
}
