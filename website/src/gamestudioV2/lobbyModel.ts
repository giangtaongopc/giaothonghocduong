/** Trạng thái khởi tạo tất định của sảnh GameStudio V2, tách khỏi React/Three. */
export const V2_LOBBY = {
  title: "Game 3D – Đi học an toàn",
  place: "Phố đi bộ Nguyễn Huệ",
  missions: ["Chuẩn bị an toàn", "Đi đến trường", "Quan sát giao thông"],
} as const;

/** Avatar trỏ tới mô hình GLB trong sổ asset (V8.8 ART-01); đồng phục học sinh nên không đổi màu áo tự do. */
export const AVATARS = [
  { id: "minh", name: "Minh", label: "Nam sinh", model: "male" },
  { id: "linh", name: "Linh", label: "Nữ sinh", model: "female" },
] as const;

export const START_OPTIONS = [
  { id: "walk", name: "Đi bộ", note: "Quan sát – qua đường đúng nơi" },
  { id: "bike", name: "Xe đạp", note: "Mũ bảo hiểm, phanh và chuông" },
  { id: "ebike", name: "Xe đạp điện", note: "Đội mũ, đi đúng phần đường" },
  { id: "moto", name: "Xe gắn máy 50 cm³", note: "Từ đủ 16 tuổi · mũ cài quai · dắt xe qua phố đi bộ, chạy trên làn xe" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];
export type StartOptionId = (typeof START_OPTIONS)[number]["id"];

export function initialPreparation() {
  return {
    avatar: AVATARS[0].id as AvatarId,
    option: START_OPTIONS[0].id as StartOptionId,
    helmet: false,
    helmetStrapped: false,
    tiresChecked: false,
    brakesChecked: false,
    bellOrLightsChecked: false,
    ageConfirmed: false,
    mirrorsChecked: false,
  };
}
