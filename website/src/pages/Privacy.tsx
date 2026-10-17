import { Link } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { PRIVACY_VERSION, SITE } from "@/lib/site";

// Chính sách dữ liệu – viết bằng lời dễ hiểu cho học sinh và phụ huynh. Nội dung khớp file PRIVACY.md trong repo.
// Đổi nội dung → tăng PRIVACY_VERSION (src/lib/site.ts) và app_settings.privacy_version (bằng chứng phụ huynh đồng ý).
const SECTIONS = [
  {
    title: "Website thu những gì?",
    items: [
      "Biệt danh và ảnh đại diện em tự chọn (ảnh lấy từ bộ hình có sẵn của website – website không nhận ảnh tải lên).",
      "Năm sinh – chỉ năm, không hỏi ngày tháng. Dùng để biết có cần xin phép bố mẹ hay không; không hiện cho ai xem.",
      "Khu vực (tỉnh/thành phố) – để xếp hạng theo tỉnh. Tài khoản mã học sinh: khu vực theo tỉnh của trường.",
      "Email – khi em đăng ký bằng email hoặc Google. Đăng nhập Google: website chỉ giữ email, KHÔNG giữ họ tên hay ảnh tài khoản Google.",
      "Email của bố mẹ / người giám hộ (nếu tài khoản cần bố mẹ xác nhận), thời điểm bố mẹ trả lời và phiên bản chính sách lúc đó.",
      "Lớp và trường (nếu có). Họ tên in trên chứng nhận – chỉ khi em tự điền, và chỉ em nhìn thấy.",
      "Với tài khoản mã học sinh: thầy cô của trường có thể ghi họ tên thật của em để đối chiếu khi cho em vào phòng thi đấu.",
      "Điểm và các lỗi trong từng lượt chơi (ví dụ: “đứng trong vùng mù bên phải”).",
    ],
  },
  {
    title: "Website KHÔNG thu",
    items: [
      "Họ tên thật (trừ khi thầy cô ghi cho tài khoản trường cấp, hoặc em tự điền tên in chứng nhận), số điện thoại, ngày tháng sinh, địa chỉ nhà.",
      "Ảnh, camera, micro, vị trí của em.",
      "Không gắn quảng cáo, không theo dõi bằng công cụ của bên thứ ba.",
    ],
  },
  {
    title: "Khi nào điểm được lưu?",
    items: [
      "Không đăng nhập: vẫn học và chơi đầy đủ, chỉ là điểm không được lưu.",
      "Đăng nhập: điểm được lưu khi email đã xác minh và hồ sơ đã đủ (biệt danh, năm sinh, khu vực, ảnh đại diện).",
      "Một số tài khoản cần bố mẹ / người giám hộ đồng ý qua email trước. Website gửi thư cho bố mẹ; bố mẹ bấm “Đồng ý” thì điểm mới được lưu và lên bảng xếp hạng. Bố mẹ rút lại đồng ý được bất cứ lúc nào bằng chính đường dẫn trong thư.",
      "Tài khoản mã học sinh do trường cấp: nhà trường đã chịu trách nhiệm thông báo và xin ý kiến phụ huynh, nên không cần bước này.",
    ],
  },
  {
    title: "Dùng để làm gì?",
    items: [
      "Tính điểm, xếp hạng và cấp chứng nhận.",
      "Chế độ thi đấu: thầy cô đối chiếu đúng người trước khi cho vào phòng; điểm từng phần ghi đúng bạn đã thi phần đó.",
      "Giúp thầy cô xem lớp mình đang hay mắc lỗi gì để dạy tốt hơn (chỉ số liệu tổng hợp).",
    ],
  },
  {
    title: "Ai nhìn thấy gì?",
    items: [
      "Mọi người: biệt danh, ảnh đại diện, lớp, trường, tỉnh và điểm trên bảng xếp hạng. Không lộ email, năm sinh.",
      "Trang tra cứu chứng nhận: họ tên đã che bớt (VD: N. V. An), trường, tuần và điểm.",
      "Bố mẹ (qua đường dẫn trong thư): biệt danh, ảnh đại diện và trạng thái đồng ý của tài khoản.",
      "Thầy cô có quyền giáo viên: số liệu tổng hợp của trường mình. Quản trị website: khi xử lý yêu cầu (ví dụ sửa năm sinh) hoặc vi phạm.",
      "Họ tên thật (nếu thầy cô ghi): chỉ thầy cô của trường em và quản trị website thấy – không hiện trên máy chiếu hay bảng điểm.",
    ],
  },
  {
    title: "Giữ bao lâu, xoá thế nào?",
    items: [
      "Hồ sơ, điểm và bằng chứng bố mẹ đồng ý được giữ tới khi em xoá tài khoản.",
      "Lượt chơi bỏ dở hoặc không hợp lệ được tự động dọn sau 30 ngày.",
      "Em có thể bấm “Xoá tài khoản” trong trang Hồ sơ bất cứ lúc nào – hồ sơ, điểm, chứng nhận, email bố mẹ đều bị xoá vĩnh viễn và em biến mất khỏi bảng xếp hạng.",
      "Năm sinh khai nhầm: gửi yêu cầu sửa trong trang Hồ sơ, quản trị viên sẽ duyệt.",
    ],
  },
];

export default function Privacy() {
  return (
    <>
      <PageHeader title="Chính sách dữ liệu" intro={`${SITE.name} giữ thông tin của em ít nhất có thể. Đây là toàn bộ những gì em và bố mẹ cần biết.`} />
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
          Phiên bản {PRIVACY_VERSION}. Xem thêm{" "}
          <Link to="/dieu-khoan" className="font-bold underline underline-offset-4">
            Điều khoản sử dụng
          </Link>
          . Lưu ý cho nhóm dự án: trước khi triển khai thật, cần đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân (đặc biệt với trẻ em) và xin ý kiến nhà trường.
        </p>
      </Container>
    </>
  );
}
