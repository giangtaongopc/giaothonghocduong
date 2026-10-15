import { Container, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";

// Viết bằng lời dễ hiểu cho học sinh và phụ huynh. Nội dung khớp file PRIVACY.md trong repo.
const SECTIONS = [
  {
    title: "Website thu những gì?",
    items: [
      "Biệt danh do em tự chọn (hiện trên bảng xếp hạng).",
      "Lớp và trường (nếu em nhập mã trường do thầy cô phát).",
      "Họ tên in trên chứng nhận – chỉ khi em tự điền, và chỉ em nhìn thấy.",
      "Với tài khoản mã học sinh: thầy cô của trường có thể ghi họ tên thật của em để đối chiếu khi cho em vào phòng thi đấu.",
      "Điểm và các lỗi trong từng lượt chơi (ví dụ: “đứng trong vùng mù bên phải”).",
      "Email – chỉ khi em hoặc bố mẹ chủ động gắn để giữ tài khoản, hoặc khi thầy cô đăng nhập.",
    ],
  },
  {
    title: "Website KHÔNG thu",
    items: ["Số điện thoại, ngày sinh, địa chỉ nhà.", "Ảnh, camera, micro, vị trí của em.", "Không gắn quảng cáo, không theo dõi bằng công cụ của bên thứ ba."],
  },
  {
    title: "Dùng để làm gì?",
    items: [
      "Tính điểm, xếp hạng tuần và cấp chứng nhận.",
      "Chế độ thi đấu: thầy cô đối chiếu đúng người trước khi cho vào phòng; điểm từng phần ghi đúng bạn đã thi phần đó.",
      "Giúp thầy cô xem lớp mình đang hay mắc lỗi gì để dạy tốt hơn (chỉ số liệu tổng hợp theo lớp).",
    ],
  },
  {
    title: "Ai nhìn thấy gì?",
    items: [
      "Mọi người: chỉ biệt danh, lớp, trường và điểm trên bảng xếp hạng.",
      "Trang tra cứu chứng nhận: họ tên đã che bớt (VD: N. V. An), trường, tuần và điểm.",
      "Thầy cô có quyền giáo viên: số liệu tổng hợp của trường mình.",
      "Họ tên thật (nếu thầy cô ghi): chỉ thầy cô của trường em và quản trị website thấy – không hiện trên máy chiếu, bảng điểm hay máy của bạn khác (màn hình chung chỉ có biệt danh và tên đội).",
    ],
  },
  {
    title: "Giữ bao lâu, xoá thế nào?",
    items: [
      "Lượt chơi bỏ dở hoặc không hợp lệ được tự động dọn sau 30 ngày.",
      "Em có thể bấm “Xoá tài khoản” trong trang Hồ sơ bất cứ lúc nào – mọi điểm, chứng nhận, hồ sơ bị xoá vĩnh viễn.",
      "Khi triển khai qua nhà trường, nhà trường thông báo và xin ý kiến đồng ý của phụ huynh.",
    ],
  },
];

export default function Privacy() {
  return (
    <>
      <PageHeader title="Quyền riêng tư" intro={`${SITE.name} giữ thông tin của em ít nhất có thể. Đây là toàn bộ những gì bạn cần biết.`} />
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
          Lưu ý cho nhóm dự án: trước khi triển khai thật, cần đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân (đặc biệt với trẻ em) và xin ý kiến nhà trường.
        </p>
      </Container>
    </>
  );
}
