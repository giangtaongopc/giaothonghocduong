import type { Tx } from "@/i18n/tx";
import type { Station } from "@/route/stations";
import { pageMeta, STATIC_META, trMeta } from "./meta";

/** Câu giới thiệu và tiêu đề đã dùng trên các trang, dịch bằng từ điển của từng khu vực. */
export const LEARNING_INTRO = {
  "/chuyen-de/mu-bao-hiem": [
    "Mũ bảo hiểm",
    "Ai phải đội, mũ gồm những bộ phận gì, làm sao biết mũ đạt chuẩn – theo Luật Trật tự, an toàn giao thông đường bộ 2024, QCVN 2:2021/BKHCN và TCVN 5756:2017.",
  ],
  "/chuyen-de/nhan-biet-xe": [
    "Nhận biết các loại xe",
    "{n} loại xe em hay gặp trên đường đi học: xe này thuộc loại gì theo luật, nhận ra bằng dấu hiệu nào, gặp nó em cần làm gì.",
  ],
  "/chuyen-de/cau-tao-xe": [
    "Cấu tạo xe đạp, xe đạp điện, xe máy",
    "Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.",
  ],
  "/chuyen-de/kiem-tra-xe": [
    "Kiểm tra xe trước khi đi",
    "Trước khi dắt xe ra đường, kiểm nhanh phanh, còi, đèn, gương, lốp… Mỗi lượt xe có thể có vài chỗ hỏng (cũng có lượt xe tốt hoàn toàn) – đọc điều em thấy khi kiểm, chọn Đạt hay Cần sửa, rồi kết luận xe có đi được không.",
  ],
  "/chuyen-de/sac-pin-an-toan": [
    "Sạc pin xe điện an toàn",
    "Nhiều vụ cháy xe điện bắt đầu từ lúc sạc pin. Tìm những điều nguy hiểm trong góc sạc này – mỗi lượt có 2 đến 4 chỗ cần sửa.",
  ],
  "/duong-den-truong": [
    "Con đường đến trường",
    "Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.",
  ],
  "/diem-nguy-hiem": [
    "Điểm nguy hiểm quanh trường",
    "Các bạn học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường. Thầy cô duyệt trước khi đăng; khuôn mặt, biển số đã được làm mờ.",
  ],
} as const;

export type LearningPath = keyof typeof LEARNING_INTRO;

export function learningMeta(path: LearningPath, tx: Tx, vehicles?: number) {
  const [heading, intro] = LEARNING_INTRO[path];
  const description = tx(intro, vehicles !== undefined ? { n: vehicles } : undefined);
  if (path === "/diem-nguy-hiem") return trMeta(STATIC_META[path], tx);
  return pageMeta(tx(heading), description);
}

export const stationMeta = (station: Pick<Station, "name" | "short">, tx: Tx) =>
  pageMeta(tx(station.name), tx(station.short));
