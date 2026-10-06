// 12 nguyên tắc vàng tránh điểm mù xe lớn (container, xe tải, xe trộn bê tông, xe bồn, xe buýt, xe khách).
// SOURCE: tổng hợp từ các khuyến cáo phổ biến về điểm mù. CẦN ĐỐI CHIẾU với khuyến cáo chính thức
// của Cục Cảnh sát giao thông trước khi phát hành (xem `RULES_SOURCE.checked`).

import type { Source } from "./types";

export interface GoldenRule {
  title: string;
  detail: string;
}

export const GOLDEN_RULES: GoldenRule[] = [
  {
    title: "Không thấy tài xế = tài xế không thấy bạn",
    detail: "Nếu bạn không nhìn thấy mặt tài xế trong gương chiếu hậu, tài xế cũng không nhìn thấy bạn.",
  },
  {
    title: "Không đi song song bên hông xe lớn",
    detail: "Nhất là bên phải. Hãy đi chậm lại để xe lớn vượt qua, hoặc giữ khoảng cách phía sau.",
  },
  {
    title: "Không vượt bên phải xe lớn",
    detail: "Bên phải là vùng mù lớn nhất. Xe lớn có thể rẽ hoặc tấp vào lề bất cứ lúc nào.",
  },
  {
    title: "Không chen lên trước mũi xe",
    detail: "Khi dừng đèn đỏ, đừng len lên đứng sát trước đầu xe lớn – tài xế không nhìn thấy bạn.",
  },
  {
    title: "Không bám sát đuôi xe",
    detail: "Giữ khoảng cách đủ xa phía sau để tài xế thấy bạn trong gương và bạn kịp phanh.",
  },
  {
    title: "Xe lớn bật xi nhan: nhường đường",
    detail: "Thấy xe lớn bật xi nhan rẽ, hãy dừng lại phía sau, chờ xe rẽ xong rồi mới đi.",
  },
  {
    title: "Tránh xa góc cua khi xe lớn rẽ",
    detail: "Bánh sau và thùng xe đi lệch vào phía trong cua. Đứng sát góc cua là đứng trên đường quét của thùng xe.",
  },
  {
    title: "Đèn lùi, tiếng “tít tít”: tránh xa phía sau",
    detail: "Xe lớn đang lùi thì không đi vòng ra phía sau. Chờ ở nơi tài xế nhìn thấy bạn.",
  },
  {
    title: "Xuống xe buýt: đừng băng qua đầu xe",
    detail: "Chờ xe buýt, xe đưa đón đi khỏi rồi quan sát hai phía, qua đường ở nơi có vạch kẻ. Xe đang dừng che khuất bạn với xe phía sau.",
  },
  {
    title: "Gặp xe chở hàng nguy hiểm: tránh xa",
    detail: "Xe bồn xăng dầu, xe có biểu trưng hàng nguy hiểm, chữ CẤM LỬA: không đi sát, không bám đuôi, không vượt ẩu.",
  },
  {
    title: "Để mình được nhìn thấy",
    detail: "Mặc áo sáng màu, bật đèn khi trời tối hoặc mưa, không đi vào góc khuất.",
  },
  {
    title: "Tập trung khi đi đường",
    detail: "Không dùng điện thoại, không đeo tai nghe – để nghe được còi và tiếng xe lớn đến gần.",
  },
];

export const RULES_SOURCE: Source = {
  name: "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn",
  note: "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.",
  checked: null,
};
