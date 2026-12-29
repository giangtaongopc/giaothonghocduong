import type { Tx } from "@/i18n/tx";
import type { Station } from "@/route/stations";
import { pageMeta, STATIC_META, trMeta, type PageMeta } from "./meta";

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

type SeoCopy = readonly [title: string, description: string];

const LEARNING_META = {
  "/chuyen-de/mu-bao-hiem": [
    "Mũ bảo hiểm đạt chuẩn: cấu tạo, nhãn và dấu CR",
    "Xem các loại mũ bảo hiểm và từng bộ phận. Học cách đọc nhãn, nhận ra dấu hợp quy CR và chọn mũ vừa đầu.",
  ],
  "/chuyen-de/nhan-biet-xe": [
    "Nhận biết xe trên đường: xe đạp điện, xe máy và ô tô",
    "Phân biệt các loại xe qua đặc điểm nhận biết, xem xe nào thuộc nhóm ưu tiên và thực hành ghép biển báo với xe.",
  ],
  "/chuyen-de/cau-tao-xe": [
    "Cấu tạo xe đạp, xe điện và xe máy qua mô hình 3D",
    "Bóc tách mô hình 3D để xem từng bộ phận của xe. Chọn phanh, đèn hoặc bộ phận khác để đọc công dụng và căn cứ liên quan.",
  ],
  "/chuyen-de/kiem-tra-xe": [
    "Kiểm tra xe trước khi đi: phanh, đèn, còi và lốp",
    "Thử kiểm tra xe đạp, xe điện hoặc xe gắn máy. Quan sát từng bộ phận, chọn Đạt hoặc Cần sửa rồi quyết định xe có nên đi tiếp.",
  ],
  "/chuyen-de/sac-pin-an-toan": [
    "Sạc pin xe điện an toàn: nhận ra nguy cơ cháy",
    "Tìm nguy cơ trong góc sạc mô phỏng, từ sạc qua đêm đến đồ dễ cháy gần xe, rồi đọc cách sửa từng lỗi.",
  ],
  "/duong-den-truong": [
    "Con đường đến trường: cách đi an toàn và ghép biển báo",
    "Qua 13 trạm, nhận biết các đoạn đường thường gặp như ngã tư, vòng xuyến và cổng trường, rồi luyện chọn biển báo phù hợp.",
  ],
} satisfies Record<Exclude<LearningPath, "/diem-nguy-hiem">, SeoCopy>;

const STATION_META: Readonly<Partial<Record<string, SeoCopy>>> = {
  "ngo-hem": [
    "Đi trong ngõ, hẻm an toàn: mép đường và lối ra khuất",
    "Nhận biết ngõ hẹp, học cách đi bộ khi không có vỉa hè và quan sát khi xe đạp ra đầu ngõ bị che tầm nhìn.",
  ],
  "duong-lang": [
    "Đi đường làng an toàn: gia súc, ổ gà và biển cảnh báo",
    "Tập nhận biết biển cảnh báo gia súc và đường gồ ghề. Học cách quan sát, giảm tốc và chờ khi có vật nuôi qua đường.",
  ],
  "cau-duong-ngam": [
    "Qua cầu hẹp và đường ngầm: nhường xe, tránh nước tràn",
    "Học khi nào nên chờ ở đầu cầu hẹp và vì sao phải tránh đường ngầm có nước tràn. Luyện nhận biết biển báo phù hợp.",
  ],
  "duong-sat": [
    "Qua đường ngang đường sắt: đèn đỏ, rào chắn và vạch dừng",
    "Nhận biết tín hiệu đường ngang, nơi dừng trước vạch và cách quan sát hai phía tại chỗ không có người gác hoặc rào chắn.",
  ],
  "duong-pho": [
    "Đi đường phố lớn: làn xe đạp và điểm mù xe tải, xe buýt",
    "Nhận biết phần đường dành cho xe thô sơ và những vị trí tài xế xe tải, xe buýt khó nhìn thấy khi đi trên đường nhiều làn.",
  ],
  "nga-tu": [
    "Qua ngã tư an toàn: đèn giao thông, vạch dừng và xe rẽ",
    "Học cách đọc tín hiệu đèn, nhận biết vạch dừng và quan sát xe rẽ khi đi bộ qua đường ở ngã tư.",
  ],
  "vong-xuyen": [
    "Qua vòng xuyến: nhận biết biển và nhường đường đúng bên",
    "So sánh nút giao có và không có báo hiệu vòng xuyến để biết phải nhường xe từ phía nào. Luyện nhận biết biển báo.",
  ],
  "thi-cong": [
    "Đi qua đoạn đường thi công an toàn: cách đi và biển báo",
    "Nhận biết biển công trường, rào chắn và lối đi được hướng dẫn. Tập quan sát và giảm tốc khi đường thu hẹp.",
  ],
  "ben-xe-buyt": [
    "Đi xe buýt đến trường: chờ xe, lên xuống và qua đường",
    "Học cách chờ và lên xuống ở điểm dừng xe buýt, nhận biết biển điểm dừng và chọn lúc, chỗ an toàn để qua đường sau khi xuống.",
  ],
  "qua-duong": [
    "Đi bộ qua đường an toàn: vạch kẻ, đèn và cầu vượt",
    "Nhận biết nơi sang đường dành cho người đi bộ. Học cách quan sát và ra hiệu khi không có đèn, vạch kẻ, cầu vượt hay hầm chui.",
  ],
  "cong-truong-hoc": [
    "An toàn trước cổng trường: đi trên vỉa hè và qua đường",
    "Nhận biết biển cảnh báo trẻ em. Học cách đi trên vỉa hè và qua đường tại vạch khi cổng trường đông lúc tan học.",
  ],
  "deo-nui": [
    "Đi đường đèo an toàn: cua gấp, dốc và đá lở",
    "Nhận biết biển cua nguy hiểm, dốc và đá lở. Học cách quan sát, giảm tốc khi đường hẹp, trơn hoặc có sương.",
  ],
  "ben-pha": [
    "Qua bến phà, bến đò an toàn: lên xuống và mặc áo phao",
    "Học cách xếp hàng, lên xuống theo hướng dẫn và mặc áo phao khi đi đò. Nhận biết biển báo ở bến và trên đường thủy.",
  ],
};

export function learningMeta(path: LearningPath, tx: Tx): PageMeta {
  if (path === "/diem-nguy-hiem") return trMeta(STATIC_META[path], tx);
  const [title, description] = LEARNING_META[path];
  return pageMeta(tx(title), tx(description));
}

export function stationMeta(station: Pick<Station, "id" | "name" | "short">, tx: Tx, contentTx: Tx = tx): PageMeta {
  const copy = STATION_META[station.id];
  return copy ? pageMeta(tx(copy[0]), tx(copy[1])) : pageMeta(contentTx(station.name), contentTx(station.short));
}
