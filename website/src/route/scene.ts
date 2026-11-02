// Mô tả cảnh 2D của chế độ "Con đường đến trường" (dữ liệu – không có JSX, để test được). Cảnh nhìn từ chỗ người đi đường,
// hướng về phía trước: mặt đường chạy vào xa, cột biển "?" bên phải đường. Mỗi câu hỏi ghép một cảnh từ nền + kiểu đường +
// các vật thể.

/** Nền phía xa / hai bên đường. */
export type Backdrop = "pho" | "ngo" | "lang" | "nui" | "song" | "vao-pho" | "ra-pho";

/** Hình dạng mặt đường. */
export type RoadShape = "thang" | "cua-trai" | "doc-xuong" | "doc-len" | "cau" | "ngam";

export type Prop =
  | "vach-qua-duong"
  | "duong-sat-rao"
  | "duong-sat-tran"
  | "o-ga"
  | "bo"
  | "tre-em-qua-duong"
  | "hoc-sinh-via-he"
  | "xe-dap-nhap"
  | "cong-truong"
  | "rao-giua-duong"
  | "nga-tu"
  | "den-tin-hieu"
  | "vong-xuyen"
  | "ben-xe-buyt"
  | "ben-pha"
  | "da-lo"
  | "cau-vuot"
  | "ham-chui"
  | "pho-di-bo"
  | "xe-chay-nhanh"
  | "nuoc-tran"
  | "lu-quet"
  | "truong-hoc"
  | "vach-dung";

export interface SceneArt {
  backdrop: Backdrop;
  road: RoadShape;
  props?: readonly Prop[];
  /** Trời mưa, mặt đường ướt. */
  rain?: boolean;
}
