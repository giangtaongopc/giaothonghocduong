// THOÁT ĐIỂM MÙ – lời của tình huống sửa theo góp ý của chủ dự án. Tệp ngân hàng giữ nguyên; các script sinh dữ liệu
// (diem-mu:gen, diem-mu:boi-canh, diem-mu:scenes) + test áp phần ghi đè này. Chỉ ghi các mục cần đổi.
import type { TinhHuong } from "./types.ts";

export interface ChinhLoi {
  tinhHuong: Partial<Pick<TinhHuong, "ten" | "mo_ta" | "giai_thich_replay" | "hanh_dong_sai" | "dap_an">>;
  boiCanh?: Record<string, string>;
}

const BIEN = "Biển W.210 “Giao nhau với đường sắt có rào chắn”, đèn đỏ nhấp nháy, chuông báo, cần chắn, vạch dừng xe.";

export const CHINH_LOI: Record<string, ChinhLoi> = {
  // 28/12/2026 – chủ dự án: đường ngang phải có rào chắn, đèn, chuông, người gác; lỗi sai là lách qua lúc chắn sắp đóng, người gác ra ngăn.
  BM096: {
    tinhHuong: {
      ten: "Lách qua rào chắn sắp đóng khi nhà che khuất tàu",
      mo_ta:
        "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ. Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên người đi xe máy không thấy tàu đang tới.",
      giai_thich_replay:
        "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên không thấy tàu không có nghĩa là không có tàu. Đèn đỏ nhấp nháy, chuông kêu, cần chắn bắt đầu hạ là báo tàu sắp tới, mà tàu không thể dừng nhanh như xe. Dừng trước vạch, chờ tàu qua, đèn tắt và cần chắn mở hẳn mới đi.",
      hanh_dong_sai: ["Thấy đèn đỏ nhấp nháy, cần chắn đang hạ mà vẫn cố lách qua."],
      dap_an: [
        "Dừng trước vạch ngay khi đèn đỏ nhấp nháy, chuông kêu; theo hiệu lệnh của người gác chắn; tàu qua hết, cần chắn mở hẳn, nhìn hai phía rồi mới đi.",
      ],
    },
    boiCanh: {
      loai_duong: "Đường khu dân cư cắt ngang đường sắt, có người gác, đèn, chuông và cần chắn; nhà xây sát hai bên.",
      xe_co_mat: "Xe máy tới đường ngang; đoàn tàu đang tới; người gác chắn; nhà che dọc đường ray.",
      bien_bao: BIEN,
      dac_biet:
        "Đường ngang có nơi do người gác đóng chắn, có nơi chắn tự động hạ. Nơi nào cũng vậy: đèn nháy, chuông kêu hoặc chắn đang hạ là phải dừng trước vạch, không cố lách qua.",
    },
  },
  BM098: { tinhHuong: {}, boiCanh: { loai_duong: "Đường khu dân cư cắt ngang đường sắt có rào chắn, có xe lớn dừng gần lối qua.", bien_bao: BIEN } },
};

export const chinhLoi = (t: TinhHuong): TinhHuong => ({ ...t, ...CHINH_LOI[t.id]?.tinhHuong });
