// HỎI – ĐÁP (trang /hoi-dap). QUY TẮC:
// - Câu trả lời chỉ diễn đạt lại nội dung đã có trên web: đoạn luật NGUYÊN VĂN trong law36.ts (test so từng chữ với
//   tệp luật) hoặc nội dung chuyên đề điểm mù (vehicleBlindSpots.ts, blindZone.ts). Không viết luật từ trí nhớ.
// - `laws`: hiện nguyên văn ngay dưới câu trả lời. `advice: true`: câu trả lời là lời khuyên an toàn, KHÔNG phải câu chữ
//   của luật (ghi rõ trên trang).
import { ZONE_INFO } from "@/game/logic/blindZone";
import type { LawKey } from "./law36";
import { GENERAL_LAWS, VEHICLE_CONTENT } from "./vehicleBlindSpots";

export interface FaqItem {
  id: string;
  q: string;
  a: readonly string[];
  laws?: readonly LawKey[];
  advice?: boolean;
  links?: readonly { to: string; label: string }[];
}

const CT = VEHICLE_CONTENT.container;
const gist = (k: LawKey) => GENERAL_LAWS.find((g) => g.key === k)!.gist;

export const FAQ: readonly FaqItem[] = [
  {
    id: "thoat-diem-mu-la-gi",
    q: "Giao Thông Học Đường (giaothonghocduong.com) là gì?",
    a: [
      "Giao Thông Học Đường là website miễn phí tại giaothonghocduong.com, giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, cảnh 3D, tình huống trên đường đến trường và trò chơi. Web chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.",
      "Đây là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước. Nội dung luật trên web trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 và ghi rõ điều, khoản.",
    ],
    links: [
      { to: "/kien-thuc", label: "7 bài kiến thức" },
      { to: "/minh-bach", label: "Nguồn và độ chính xác" },
    ],
  },
  {
    id: "diem-mu-xe-tai-o-dau",
    q: "Điểm mù của xe tải, xe container nằm ở đâu?",
    a: [
      "Điểm mù là những chỗ quanh xe mà tài xế không nhìn thấy, kể cả khi nhìn gương. " + CT.summary,
      `${ZONE_INFO.FRONT.name}: ${ZONE_INFO.FRONT.explain} ${ZONE_INFO.RIGHT.name}: ${ZONE_INFO.RIGHT.explain} ${ZONE_INFO.LEFT.name}: ${ZONE_INFO.LEFT.explain} ${ZONE_INFO.REAR.name}: ${ZONE_INFO.REAR.explain}`,
    ],
    advice: true,
    links: [{ to: "/chuyen-de/diem-mu", label: "Xem điểm mù xe container 3D" }],
  },
  {
    id: "dung-den-do-canh-xe-tai",
    q: "Dừng đèn đỏ cạnh xe tải, xe container thì nên đứng ở đâu?",
    a: [CT.zones.FRONT.tip, CT.zones.RIGHT.tip, `Ba điều cần nhớ với xe container: ${CT.tips.join("; ")}.`],
    advice: true,
    links: [{ to: "/chuyen-de/diem-mu/xe-tai", label: "Xem điểm mù xe tải 3D" }],
  },
  {
    id: "xe-dap-dien-di-lan-nao",
    q: "Đi xe đạp điện thì đi làn nào, vì sao dễ ở cạnh vùng mù của xe lớn?",
    a: [gist("D13_K3"), gist("D34_K2_B")],
    laws: ["D13_K3", "D34_K2_B"],
  },
  {
    id: "xe-dap-dien-di-hang-may",
    q: "Đi xe đạp, xe đạp điện có được đi hàng hai, hàng ba không?",
    a: [
      "Không. Người điều khiển xe thô sơ (gồm cả xe đạp điện) chỉ được cho xe đi hàng một; nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định.",
    ],
    laws: ["D31_K4", "D34_K2_B"],
  },
  {
    id: "cho-may-nguoi",
    q: "Đi xe đạp, xe đạp điện được chở mấy người?",
    a: ["Chỉ được chở một người. Trường hợp chở thêm một trẻ em dưới 7 tuổi thì được chở tối đa hai người. Xe đạp máy trong luật gồm cả xe đạp điện."],
    laws: ["D31_K1", "D34_K2_B"],
  },
  {
    id: "den-buoi-toi",
    q: "Đi xe đạp, xe đạp điện buổi tối có phải bật đèn không?",
    a: [
      "Có. Từ 18 giờ hôm trước đến 6 giờ sáng hôm sau, người điều khiển xe thô sơ (gồm xe đạp, xe đạp điện) phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.",
    ],
    laws: ["D31_K4", "D34_K2_A", "D34_K2_B"],
  },
  {
    id: "xe-dap-dien-mu-bao-hiem",
    q: "Đi xe đạp điện có phải đội mũ bảo hiểm không?",
    a: [
      "Có. Người điều khiển và người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách. Xe đạp máy gồm cả xe đạp điện.",
    ],
    laws: ["D31_K3", "D34_K2_B"],
    links: [{ to: "/kien-thuc/mu-bao-hiem", label: "Bài học: mũ bảo hiểm" }],
  },
  {
    id: "vuot-ben-phai-xe-tai",
    q: "Có được vượt lên bên phải xe tải không?",
    a: [gist("D14_K2")],
    laws: ["D14_K2"],
  },
  {
    id: "xe-tai-re",
    q: "Vì sao đứng gần xe tải, xe container đang rẽ rất nguy hiểm?",
    a: [
      // không dùng CT.special.text: câu đó là chú thích hình 3D ("vệt vàng", "như bạn trong hình"), trang này không có hình
      "Khi xe tải, xe container rẽ, đuôi thùng đi lệch vào phía trong góc cua khá nhiều so với đầu xe – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Lời khuyên an toàn (không phải câu chữ của luật): dừng chờ phía sau xe, tránh xa góc cua cho tới khi xe rẽ xong.",
      "Luật yêu cầu trước khi chuyển hướng, người lái xe phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; khi chuyển hướng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều. Dù vậy, đừng trông chờ tài xế nhìn thấy bạn khi bạn đang ở vùng mù.",
    ],
    laws: ["D15_K2", "D15_K3"],
  },
  {
    id: "den-vang-den-do",
    q: "Đèn vàng có được đi tiếp không? Đèn đỏ thì sao?",
    a: [
      "Đèn vàng phải dừng lại trước vạch dừng; nếu đang ở trên vạch dừng hoặc đã qua vạch dừng khi đèn vàng thì được đi tiếp. Đèn vàng nhấp nháy thì được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác.",
      "Đèn đỏ là cấm đi.",
    ],
    laws: ["D11_K4_B", "D11_K4_C"],
    links: [{ to: "/mo-phong-tinh-huong-giao-thong", label: "Tự dựng ngã tư có đèn" }],
  },
  {
    id: "nhuong-duong-noi-giao-nhau",
    q: "Ở nơi đường giao nhau, xe nào phải nhường đường?",
    a: [
      "Khi đến gần đường giao nhau, phải quan sát, giảm tốc độ và nhường đường theo quy định của luật cho từng trường hợp:",
      "Nơi giao nhau giữa đường không ưu tiên với đường ưu tiên, hoặc giữa đường nhánh với đường chính: xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới.",
      "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: phải nhường đường cho xe đi đến từ bên phải.",
    ],
    laws: ["D22_DAN", "D22_K1", "D22_K2"],
    links: [{ to: "/nhuong-duong", label: "Luyện “Xe nào đi trước?”" }],
  },
  {
    id: "nhuong-duong-vong-xuyen",
    q: "Ở vòng xuyến phải nhường đường cho xe nào?",
    a: ["Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái."],
    laws: ["D22_K3"],
    links: [{ to: "/nhuong-duong", label: "Luyện “Xe nào đi trước?”" }],
  },
  {
    id: "gap-xe-uu-tien",
    q: "Nghe còi xe cứu thương, xe chữa cháy thì phải làm gì?",
    a: [
      "Khi có tín hiệu của xe ưu tiên, phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở. Không được vượt xe khi gặp xe ưu tiên.",
    ],
    laws: ["D27_K5", "D14_K6_G"],
  },
  {
    id: "thu-tu-xe-uu-tien",
    q: "Qua đường giao nhau, các xe ưu tiên đi trước theo thứ tự nào?",
    a: [
      "Từ trên xuống dưới: (1) xe chữa cháy; (2) xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp, đoàn xe có xe Cảnh sát giao thông dẫn đường; (3) xe cứu thương đi làm nhiệm vụ cấp cứu; (4) xe hộ đê, xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc trong tình trạng khẩn cấp; (5) đoàn xe tang.",
    ],
    laws: ["D27_K2"],
  },
  {
    id: "gan-truong-hoc",
    q: "Đi qua khu vực trường học, người điều khiển xe phải làm gì?",
    a: ["Phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn khi qua khu vực có trường học (cũng như bệnh viện, chợ, khu đông dân cư…)."],
    laws: ["D12_K3_E"],
    links: [{ to: "/kien-thuc/bien-bao-quanh-truong", label: "Bài học: biển báo quanh trường" }],
  },
];
