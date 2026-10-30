// Danh mục mẫu tình huống (Thuật toán A). Mẫu là DỮ LIỆU có duyệt theo phiên bản (bảng scen_templates – migration 038):
// sửa nội dung mẫu phải tăng `version`; chỉ phiên bản đã duyệt (mã căn cứ đã đối chiếu, kiểm định 1.000 hạt giống đạt)
// mới được phát cho học sinh.

import type { ScenTemplate } from "../scenario.ts";
import { TAI_XE_RE_PHAI } from "./taiXeRePhai.ts";
import { XE_LON_VUOT_LEN_RE_PHAI } from "./xeLonVuotLenRePhai.ts";
import { XE_LON_XIN_RE_PHAI } from "./xeLonXinRePhai.ts";

export const TEMPLATES: readonly ScenTemplate[] = [XE_LON_XIN_RE_PHAI, XE_LON_VUOT_LEN_RE_PHAI, TAI_XE_RE_PHAI];

export function templateById(id: string, version?: number): ScenTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id && (version === undefined || t.version === version));
}
