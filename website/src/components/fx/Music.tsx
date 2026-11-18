// NHẠC NỀN của một nơi (quản trị chọn bài ở /admin/am-thanh-hieu-ung → Nhạc nền). Đặt <Music slot="…" /> vào chỗ
// đang hiện là phát, rời đi là dừng; học sinh tắt tiếng thì không phát. Chưa chọn bài thì im lặng.
// QUY ƯỚC: chỉ đặt ở trang chủ và MÀN HÌNH CHỦ PHÒNG / MÁY CHIẾU – không đặt trên điện thoại học sinh trong phòng
// (40 máy cùng phát rất ồn) và không đặt trong lúc đang lái / đang làm bài.
import type { MusicSlotId } from "@/fx/catalog";
import { useMusic } from "@/fx/sound";

export function Music({ slot, active = true }: { slot: MusicSlotId; active?: boolean }) {
  useMusic(slot, active);
  return null;
}
