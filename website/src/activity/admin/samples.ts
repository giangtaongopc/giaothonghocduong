// Ảnh minh hoạ có sẵn cho phân hệ Hoạt động (public/activity-samples/, thu nhỏ ≤ 1600 px, bỏ EXIF). Chọn ngày 09/11/2026 từ
// Wikimedia Commons: giấy phép tự do, KHÔNG có mặt trẻ em / người nhìn rõ. Mỗi ảnh ghi đủ tác giả – trang gốc – giấy phép
// (cũng hiện ở trang /nguon và CREDITS.md). Quản trị bấm "Thêm vào thư viện" → ảnh đi qua đúng quy trình tải ảnh thường.
export interface SampleImage {
  file: string;
  alt: string;
  caption: string;
  author: string;
  source: string;
  license: string;
}

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    file: "/activity-samples/den-tin-hieu-xe-may.jpg",
    alt: "Cột đèn tín hiệu giao thông đang bật đèn đỏ, bên cạnh có đèn xanh hình xe máy kèm mũi tên rẽ trái",
    caption: "Đèn tín hiệu có đèn riêng cho xe máy rẽ trái",
    author: "Andrew Crump",
    source: "https://commons.wikimedia.org/wiki/File:Saigon_Traffic_Signal.jpg",
    license: "CC BY 2.0",
  },
  {
    file: "/activity-samples/den-tin-hieu-dem.jpg",
    alt: "Đèn tín hiệu giao thông buổi tối ở ngã tư, đèn đỏ có đồng hồ đếm ngược và đèn mũi tên xanh",
    caption: "Đèn tín hiệu có đồng hồ đếm ngược tại một ngã tư ở Thành phố Hồ Chí Minh",
    author: "Kd289",
    source: "https://commons.wikimedia.org/wiki/File:Traffic_light_at_Pasteur%E2%80%93Dien_Bien_Phu,_HCMC,_2025.jpg",
    license: "CC BY-SA 4.0",
  },
  {
    file: "/activity-samples/mu-bao-hiem-trum-dau.jpg",
    alt: "Mũ bảo hiểm trùm kín đầu màu trắng có kính chắn trong suốt, đặt trên nền trắng",
    caption: "Mũ bảo hiểm che cả đầu, tai và hàm",
    author: "Ashley Pomeroy",
    source: "https://commons.wikimedia.org/wiki/File:Full-Face_Helmet_9274.jpg",
    license: "CC BY-SA 4.0",
  },
  {
    file: "/activity-samples/cong-truong-trung-vuong.jpg",
    alt: "Cổng chính Trường THCS Trưng Vương ở Hà Nội, cổng sắt màu xanh, mái ngói, hai bên cắm cờ",
    caption: "Cổng trường – nơi cần đi chậm, quan sát kỹ giờ tan học",
    author: "Trần Cương Thiết",
    source: "https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg",
    license: "Phạm vi công cộng (Public domain)",
  },
  {
    file: "/activity-samples/vach-qua-duong-au-co.jpg",
    alt: "Đường Âu Cơ ở Hà Nội có vạch kẻ đường cho người đi bộ qua đường, xe máy và ô tô đi phía xa",
    caption: "Vạch đi bộ qua đường trên đường Âu Cơ, Hà Nội",
    author: "David McKelvey",
    source: "https://commons.wikimedia.org/wiki/File:Don%27t_be_fooled_by_the_zebra_crossing,_Au_Co_Road,_T%C3%A2y_H%E1%BB%93_(7067710607).jpg",
    license: "CC BY 2.0",
  },
  {
    file: "/activity-samples/vach-qua-duong-le-huu-tuu.jpg",
    alt: "Ngã tư rộng trên đường Lê Hữu Tựu, Hà Nội, có vạch đi bộ qua đường kẻ trắng, đường vắng xe",
    caption: "Vạch đi bộ qua đường tại một ngã tư mới ở Hà Nội",
    author: "Ltn12345",
    source: "https://commons.wikimedia.org/wiki/File:L%C3%AA_H%E1%BB%AFu_T%E1%BB%B1u_Road,_Hanoi_30.jpg",
    license: "CC BY-SA 4.0",
  },
];
