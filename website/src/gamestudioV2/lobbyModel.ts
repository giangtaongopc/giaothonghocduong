/** Trạng thái khởi tạo tất định của sảnh GameStudio V2, tách khỏi React/Three. */
export const V2_LOBBY = {
  title: "Game 3D – Đi học an toàn",
  place: "Phố đi bộ Nguyễn Huệ",
  missions: ["Chuẩn bị an toàn", "Đi đến trường", "Quan sát giao thông"],
} as const;

export const AVATARS = [
  { id: "minh", name: "Minh", shirt: "#F6D953", hair: "#273B75" },
  { id: "an", name: "An", shirt: "#F58A7D", hair: "#542E23" },
  { id: "linh", name: "Linh", shirt: "#63B7AF", hair: "#241A42" },
] as const;

export const START_OPTIONS = [
  { id: "walk", name: "Đi bộ", note: "Quan sát – qua đường đúng nơi" },
  { id: "bike", name: "Xe đạp", note: "Mũ bảo hiểm, phanh và chuông" },
  { id: "ebike", name: "Xe đạp điện", note: "Đội mũ, đi đúng phần đường" },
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
  };
}
