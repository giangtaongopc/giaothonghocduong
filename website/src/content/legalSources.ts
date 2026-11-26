// Nguồn văn bản của các phần làm sau 23/10/2026 (vùng mù hình học, Con đường đến trường, mũ bảo hiểm, sạc pin, thi đấu,
// quyền riêng tư) – hiện ở trang /minh-bach. Ghi chú từng văn bản: Doc/Văn Bản luật/GHI-CHU/.
// `checked` chỉ ghi ngày khi thầy cô / nhóm dự án đã đối chiếu với văn bản gốc; còn lại để null (trang hiện "chờ đối chiếu").
import type { Source } from "./types";

export const LEGAL_SOURCES: Source[] = [
  {
    name: "QCVN 09:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về chất lượng an toàn kỹ thuật và bảo vệ môi trường đối với xe ô tô",
    note: "Ban hành theo Thông tư 48/2024/TT-BGTVT ngày 15/11/2024. Dùng ở Điểm mù xe lớn: số gương tối thiểu theo Phụ lục C mục C.1 (cấu hình gương chuẩn của 6 xe) và trần kích thước khi kiểm tra mô hình xe.",
    checked: null,
  },
  {
    name: "QCVN 33:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về gương dùng cho xe ô tô",
    note: "Ban hành theo Thông tư 48/2024/TT-BGTVT ngày 15/11/2024 (tham khảo UNECE R46). Dùng ở Điểm mù xe lớn: loại gương, kích thước, bán kính cong và phạm vi quan sát (Phụ lục A) để tính vùng tài xế nhìn thấy qua gương.",
    checked: null,
  },
  {
    name: "Thông tư 12/2025/TT-BXD – Tải trọng, khổ giới hạn đường bộ; lưu hành xe quá tải, quá khổ",
    note: "Bộ Xây dựng, 30/6/2025, hiệu lực 01/7/2025. Dùng ở Điểm mù xe lớn: đối chiếu kích thước tối đa cho phép khi kiểm tra mô hình xe.",
    checked: null,
  },
  {
    name: "TCVN 5756:2017 – Mũ bảo hiểm cho người đi mô tô và xe máy",
    note: "Tiêu chuẩn được QCVN 2:2021/BKHCN dẫn chiếu cho loại, kết cấu, cỡ mũ. Dùng ở chuyên đề Mũ bảo hiểm: cấu tạo các lớp của mũ (đoạn trích chép từ ảnh trang văn bản vì bản PDF là bản quét).",
    checked: null,
  },
  {
    name: "Thông tư 04/2021/TT-BKHCN ban hành QCVN 2:2021/BKHCN và Thông tư 28/2012/TT-BKHCN (Phụ lục I – dấu hợp quy)",
    note: "Dùng ở chuyên đề Mũ bảo hiểm: hình dạng, kích thước dấu hợp quy CR trên nhãn mũ.",
    checked: null,
  },
  {
    name: "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15, hiệu lực 01/7/2026)",
    note: "Dùng ở Con đường đến trường: phân loại đường (đường thôn, đường đô thị) và thi công trên đường đang khai thác. Đoạn trích Điều 8 lấy theo Luật 118/2025/QH15; máy so từng chữ với tệp luật.",
    checked: null,
  },
  {
    name: "Luật Đường sắt số 95/2025/QH15",
    note: "Hiệu lực 01/01/2026. Dùng ở Con đường đến trường: hành vi bị cấm quanh đường sắt (lấn chiếm hành lang an toàn, tự mở lối đi qua đường sắt). Máy so từng chữ với tệp luật.",
    checked: null,
  },
  {
    name: "Luật Giao thông đường thủy nội địa – Văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026",
    note: "Hợp nhất Luật số 23/2004/QH11 và các lần sửa đổi. Dùng ở Con đường đến trường (trạm 13 – đi đò): sức chở người, bến thủy nội địa, an toàn phương tiện và hành khách. Máy so từng chữ với tệp hợp nhất.",
    checked: null,
  },
  {
    name: "QCVN 39:2020/BGTVT – Quy chuẩn kỹ thuật quốc gia về báo hiệu đường thủy nội địa Việt Nam",
    note: "Dùng ở Con đường đến trường: hình dạng, màu sắc và ý nghĩa các báo hiệu đường thủy ở trạm 13.",
    checked: null,
  },
  {
    name: "Bộ Công an – Khuyến cáo người dân các kỹ năng phòng, chống cháy, nổ khi sạc xe điện (25/07/2023)",
    url: "https://bocongan.gov.vn/bai-viet/khuyen-cao-nguoi-dan-cac-ky-nang-phong-chong-chay-no-khi-sac-xe-dien-d22-t35817",
    note: "Khuyến cáo của Cục Cảnh sát PCCC và CNCH – không phải văn bản quy phạm pháp luật. Dùng ở chuyên đề Sạc pin an toàn; trích nguyên văn, máy so với bản đã lưu.",
    checked: null,
  },
  {
    name: "Công văn 2262/CSGT-P5 ngày 07/5/2025 của Cục Cảnh sát giao thông – Bộ 600 câu hỏi sát hạch lái xe",
    note: "Áp dụng từ 01/6/2025. Dùng cho một phần câu hỏi ở Thi đấu và Chơi nhanh (câu hỏi, đáp án và hình biển lấy từ bộ 600 câu).",
    checked: null,
  },
  {
    name: "Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP",
    note: "Hiệu lực 01/01/2026. Căn cứ cho giấy đồng ý chụp và đăng ảnh học sinh ở phần Hoạt động: đồng ý theo từng mục đích (Điều 9), rút lại đồng ý (Điều 10), trẻ em từ đủ 07 tuổi cần đồng ý của trẻ và cha mẹ (Điều 24); lưu trữ sự đồng ý theo Nghị định 356/2025/NĐ-CP.",
    checked: null,
  },
];
