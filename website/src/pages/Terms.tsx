import { Link } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { PRIVACY_VERSION, SITE } from "@/lib/site";

// Điều khoản sử dụng – lời dễ hiểu cho học sinh và phụ huynh. Bản nháp: nhóm dự án / nhà trường duyệt trước khi dùng thật.
const SECTIONS = [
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
    items: [
      "Quản trị viên có thể đổi biệt danh vi phạm, gỡ khỏi bảng xếp hạng hoặc khoá tài khoản. Mọi thao tác của quản trị viên đều được ghi nhật ký.",
    ],
  },
  {
    title: "Dữ liệu",
    items: ["Website thu những gì, dùng làm gì, ai xem được và xoá thế nào: xem Chính sách dữ liệu."],
  },
];

export default function Terms() {
  return (
    <>
      <PageHeader title="Điều khoản sử dụng" intro="Vài điều cần biết khi dùng website – ngắn gọn, dễ hiểu." />
      <Container className="grid max-w-3xl gap-5 py-10">
        {SECTIONS.map((s) => (
          <section key={s.title} className="card p-6">
            <h2 className="text-xl">{s.title}</h2>
            <ul className="mt-3 grid gap-2">
              {s.items.map((i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-primary-dark" aria-hidden />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-muted">
          Phiên bản {PRIVACY_VERSION}.{" "}
          <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
            Chính sách dữ liệu
          </Link>
        </p>
      </Container>
    </>
  );
}
