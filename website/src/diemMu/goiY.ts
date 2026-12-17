// Gợi ý điền sẵn 7 mục bối cảnh từ ngân hàng tình huống (boi-canh.gen.json trước) (chủ dự án chỉ cần sửa / xác nhận). Không bịa: chỉ ghép lại chữ
// đã có trong ngân hàng (mô tả, vai trò, tên nhóm) + phương tiện nhắc tới trong tên / mô tả.
import { BOI_CANH_MUC } from "./build";
import { boiCanhGoc, getNhom, tenVai } from "./data";
import type { BoiCanh, TinhHuong } from "./types";

const PHUONG_TIEN: readonly [RegExp, string][] = [
  [/xe buýt|xe bus/i, "xe buýt"],
  [/xe đưa đón/i, "xe đưa đón học sinh"],
  [/xe khách|giường nằm/i, "xe khách"],
  [/xe tải/i, "xe tải"],
  [/container|đầu kéo|rơ[- ]?moóc/i, "xe container"],
  [/xe bồn/i, "xe bồn"],
  [/bê tông/i, "xe trộn bê tông"],
  [/\bô tô\b|xe con|\bSUV\b/i, "ô tô"],
  [/xe máy|mô tô|xe gắn máy/i, "xe máy"],
  [/xe đạp điện/i, "xe đạp điện"],
  [/xe đạp(?! điện)/i, "xe đạp"],
  [/tàu hỏa|đoàn tàu|đường sắt/i, "tàu hỏa"],
  [/học sinh|người đi bộ|trẻ/i, "người đi bộ"],
];

export function goiYBoiCanh(t: TinhHuong): BoiCanh {
  const text = `${t.ten} ${t.mo_ta}`;
  const b = boiCanhGoc(t.id);
  const xe = PHUONG_TIEN.filter(([re]) => re.test(text)).map(([, n]) => n);
  // Ưu tiên chữ trong ngân hàng của chủ dự án; chỉ khi ngân hàng trống mới ghép tạm.
  return {
    nguyen_nhan: b.nguyen_nhan || t.mo_ta,
    loai_xe_thuong_gap: b.loai_xe_thuong_gap || [tenVai(t.vai_choi), t.vai_tro_goc].filter(Boolean).join(" – "),
    loai_duong: b.loai_duong || (getNhom(t.nhom)?.ten ?? ""),
    xe_co_mat: b.xe_co_mat || [...new Set(xe)].join(", "),
    mat_do: b.mat_do ?? "",
    bien_bao: b.bien_bao ?? "",
    dac_biet: b.dac_biet ?? "",
  };
}

export { BOI_CANH_MUC };
