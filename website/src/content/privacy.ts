// Chính sách dữ liệu – nội dung dùng chung cho trang /quyen-rieng-tu (src/pages/Privacy.tsx) và HTML xuất sẵn lúc build
// (src/seo/pages.ts – trình kiểm tra của Facebook / Google không chạy JavaScript vẫn đọc được). Khớp PRIVACY.md.
// Đổi nội dung → tăng PRIVACY_VERSION (src/lib/site.ts) + migration mới đặt app_settings.privacy_version.
export interface PrivacySection {
  /** id neo – vd. #xoa-du-lieu (URL hướng dẫn xoá dữ liệu khai cho ứng dụng Facebook) */
  id?: string;
  title: string;
  items: readonly string[];
}

export const PRIVACY_SECTIONS: readonly PrivacySection[] = [
  {
    title: "Website thu những gì?",
    items: [
      "Biệt danh và ảnh đại diện em tự chọn: chọn từ bộ hình có sẵn, hoặc tự tải một ảnh lên (JPG, PNG, WebP, tối đa 5 MB). Ảnh tự tải lên hiện công khai cạnh biệt danh – em nên chọn ảnh không lộ mặt, tên thật, trường hay số điện thoại.",
      "Năm sinh – chỉ năm, không hỏi ngày tháng. Dùng để biết có cần xin phép bố mẹ hay không; không hiện cho ai xem.",
      "Khu vực (tỉnh/thành phố) – để xếp hạng theo tỉnh. Tài khoản mã học sinh: khu vực theo tỉnh của trường.",
      "Email – khi em đăng ký bằng email, Google hoặc Facebook. Đăng nhập bằng Google hoặc Facebook: website chỉ giữ email (nếu tài khoản có cung cấp) và mã định danh tài khoản mà Google / Facebook cấp cho website; KHÔNG giữ họ tên, ảnh, danh sách bạn bè hay bài đăng của em.",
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
      "Camera, micro, vị trí và ảnh trong máy của em (trừ ảnh đại diện em tự chọn tải lên).",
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
      "Em có thể bấm “Xoá tài khoản” trong trang Hồ sơ bất cứ lúc nào – hồ sơ, ảnh đại diện tự tải lên, điểm, chứng nhận, email bố mẹ đều bị xoá vĩnh viễn và em biến mất khỏi bảng xếp hạng. Cách làm chi tiết ở mục “Hướng dẫn xoá dữ liệu” bên dưới.",
      "Năm sinh khai nhầm: gửi yêu cầu sửa trong trang Hồ sơ, quản trị viên sẽ duyệt.",
    ],
  },
  {
    id: "xoa-du-lieu",
    title: "Hướng dẫn xoá dữ liệu (kể cả khi đăng nhập bằng Facebook hoặc Google)",
    items: [
      "Bước 1: đăng nhập website bằng đúng cách em đã dùng (email, Google hoặc Facebook), mở trang Hồ sơ.",
      "Bước 2: bấm “Xoá tài khoản” ở cuối trang và xác nhận. Website xoá vĩnh viễn hồ sơ, ảnh đại diện tự tải lên, điểm, chứng nhận, email bố mẹ và liên kết với tài khoản Google / Facebook. Thao tác này không hoàn tác được.",
      "Bước 3 (nếu đăng nhập bằng Facebook): trên Facebook vào Cài đặt & quyền riêng tư → Cài đặt → Ứng dụng và trang web, chọn ứng dụng “Giao Thông Học Đường” rồi bấm Gỡ để Facebook ngừng chia sẻ thông tin với website.",
      "Không đăng nhập được nữa? Nhắn tin cho trang Facebook “Giao thông học đường” (đường dẫn ở cuối trang), ghi email hoặc cách đăng nhập của tài khoản cần xoá. Quản trị viên sẽ xác minh rồi xoá giúp và báo lại cho em.",
    ],
  },
];
