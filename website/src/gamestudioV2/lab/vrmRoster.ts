import type { Customization } from "../v9/vrm/vrmCustomize";

type Body = "PRIMARY" | "MIDDLE" | "STUDENT" | "ADULT" | "SENIOR";
type Sex = "MALE" | "FEMALE";
type Group = "Học sinh" | "Gia đình" | "Nhà trường" | "Đường phố" | "Mẫu thử";

interface VrmLabModel {
  id: string;
  label: string;
  group: Group;
  url: string;
  palette: Customization;
  child?: true;
}

function avatar(id: string, label: string, group: Group, body: Body, sex: Sex, palette: Customization = {}): VrmLabModel {
  return {
    id, label, group, palette,
    url: `/gs2/assets/vrm/CHAR-${body}-${sex}-VRM-001.vrm`,
    child: body === "PRIMARY" || body === "MIDDLE" ? true : undefined,
  };
}

export const VRM_LAB_GROUPS = ["Học sinh", "Gia đình", "Nhà trường", "Đường phố", "Mẫu thử"] as const;
export const VRM_SAMPLE_URL = "/gs2/lab/vrm/VRM1_Constraint_Twist_Sample.vrm";
export const VRM_LAB_MODELS: readonly VrmLabModel[] = [
  avatar("nam", "Nam sinh THPT", "Học sinh", "STUDENT", "MALE"),
  avatar("nu", "Nữ sinh THPT", "Học sinh", "STUDENT", "FEMALE"),
  avatar("be-trai", "Bé trai tiểu học", "Học sinh", "PRIMARY", "MALE"),
  avatar("be-gai", "Bé gái tiểu học", "Học sinh", "PRIMARY", "FEMALE"),
  avatar("nam-thcs", "Nam sinh THCS", "Học sinh", "MIDDLE", "MALE"),
  avatar("nu-thcs", "Nữ sinh THCS", "Học sinh", "MIDDLE", "FEMALE"),
  avatar("sinh-vien", "Sinh viên", "Học sinh", "ADULT", "FEMALE", { top: "#C3DCF8" }),
  avatar("cha", "Cha", "Gia đình", "ADULT", "MALE", { top: "#9FBCBD" }),
  avatar("me", "Mẹ", "Gia đình", "ADULT", "FEMALE", { top: "#E0B5A5" }),
  avatar("ong", "Ông", "Gia đình", "SENIOR", "MALE", { top: "#C5B8A4" }),
  avatar("ba", "Bà", "Gia đình", "SENIOR", "FEMALE", { top: "#CAB3CC" }),
  avatar("giao-vien", "Giáo viên", "Nhà trường", "ADULT", "FEMALE", { top: "#D4C6E9" }),
  avatar("bao-ve", "Bảo vệ", "Nhà trường", "ADULT", "MALE", { top: "#8FAAC8" }),
  avatar("nguoi-di-bo", "Người đi bộ", "Đường phố", "ADULT", "FEMALE", { top: "#ABC8B2" }),
  avatar("tai-xe-cong-nghe", "Tài xế công nghệ", "Đường phố", "ADULT", "MALE", { top: "#5AA588" }),
  avatar("tai-xe-taxi", "Tài xế taxi", "Đường phố", "ADULT", "MALE", { top: "#E7D5AC" }),
  avatar("tai-xe-xe-buyt", "Tài xế xe buýt", "Đường phố", "ADULT", "MALE", { top: "#AAC4E7" }),
  avatar("giao-hang", "Nhân viên giao hàng", "Đường phố", "ADULT", "MALE", { top: "#E59B70" }),
  { id: "pixiv", label: "Mẫu thử pixiv", group: "Mẫu thử", url: VRM_SAMPLE_URL, palette: {} },
];

export function findVrmLabModel(id: string | null) {
  return VRM_LAB_MODELS.find((model) => model.id === id) ?? VRM_LAB_MODELS[0];
}
