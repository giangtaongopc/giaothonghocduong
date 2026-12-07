// Điều khoản sử dụng – lời dễ hiểu cho học sinh và phụ huynh. Bản nháp: nhóm dự án / nhà trường duyệt trước khi dùng thật.
// Bản dịch (src/i18n/locales/*) phải giữ đúng số mục và thứ tự (test src/i18n/i18n.test.ts).
import { SITE } from "@/lib/site";

export interface TermsSection {
  title: string;
  items: readonly string[];
}

export const TERMS_SECTIONS: readonly TermsSection[] = [
  {
    title: "Website này là gì?",
    items: [
      `${SITE.name} là website học và chơi về an toàn giao thông do ${SITE.owner.toLowerCase()} thực hiện. Không phải trang thông tin của cơ quan nhà nước.`,
      "Nội dung luật giao thông trong website có ghi nguồn. Khi tham gia giao thông thật, hãy làm theo luật hiện hành, biển báo và hướng dẫn của người điều khiển giao thông.",
    ],
  },
  {
    title: "Tài khoản",
    items: [
      "Không đăng nhập vẫn dùng được. Đăng nhập để lưu điểm, lên bảng xếp hạng và nhận chứng nhận.",
      "Mỗi người dùng một tài khoản của chính mình; giữ kín mật khẩu, không đưa cho người khác.",
      "Khai đúng năm sinh. Một số tài khoản cần bố mẹ / người giám hộ đồng ý qua email trước khi lưu điểm.",
      "Em xoá tài khoản được bất cứ lúc nào trong trang Hồ sơ.",
    ],
  },
  {
    title: "Ứng xử",
    items: [
      "Biệt danh lịch sự, không dùng họ tên thật của người khác, không dùng từ ngữ thô tục hay xúc phạm.",
      "Không gian lận điểm (dùng phần mềm, nhờ người khác chơi hộ, tạo nhiều tài khoản). Điểm luôn được tính ở máy chủ.",
      "Không tìm cách phá website, đọc dữ liệu của người khác hay làm website chậm đi.",
      "Thấy biệt danh không phù hợp hoặc nghi gian lận: bấm “Báo cáo” cạnh tên trên bảng xếp hạng.",
    ],
  },
  {
    title: "Khi vi phạm",
    items: ["Quản trị viên có thể đổi biệt danh vi phạm, gỡ khỏi bảng xếp hạng hoặc khoá tài khoản. Mọi thao tác của quản trị viên đều được ghi nhật ký."],
  },
  {
    title: "Dữ liệu",
    items: ["Website thu những gì, dùng làm gì, ai xem được và xoá thế nào: xem Chính sách dữ liệu."],
  },
];
