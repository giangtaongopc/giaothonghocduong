import type { ReviewMap } from "./acceptance";

/**
 * Phiếu chấm của Claude cho /game-3d-lab – Claude ghi vào tệp này sau khi xem bản mẫu Codex bằng Playwright (ảnh + video),
 * kèm đường dẫn bằng chứng trong `note`. Chỉ là ĐỀ XUẤT; kết luận cuối do chủ dự án chấm trên trang.
 * Bằng chứng lượt 0.0.2: GameStudio-V2/evidence/lab/claude-cham-0.0.2/ (ảnh 01–18 + video, chơi trên web thật 1440×900).
 */
const E = "ảnh ";

export const CLAUDE_REVIEW: { reviewedAt: string | null; version: string | null; items: ReviewMap } = {
  reviewedAt: "04/12/2026",
  version: "Codex 0.0.2 (4e01c76)",
  items: {
    h1: { verdict: "chua-dat", note: `Tay là khối găng tròn, nhìn không ra ngón ôm tay nắm; cảnh là mặt phẳng xám trống (${E}10).` },
    h2: { verdict: "chua-dat", note: `Khi cầm máy gần như không thấy bàn tay, không có hai tay ôm thân máy, tay nắm trái bỏ trống (${E}13, 15).` },
    h3: {
      verdict: "chua-dat",
      note: "Có 3 xương mỗi ngón (dựng bằng code, khối tiện) nhưng lòng bàn tay là khối cầu, không có lưới bàn tay thật; chưa đạt mẫu ảnh.",
    },
    h4: { verdict: "dat", note: `Màn hình HTML thật, có bản đồ dải đường + điểm đến, gắn giá được – mức tối thiểu (${E}16, 17).` },
    h5: { verdict: "chua-dat", note: "Khối hình học đơn giản, chưa theo Smooth Stylized của V2 (V8.8 không nhận primitive là asset)." },
    a1: { verdict: "chua-dat", note: `Tay đặt đúng chỗ tay nắm nhưng ngón không thấy ôm sát (${E}10).` },
    a2: { verdict: "chua-dat", note: "Cổ tay chỉ nghiêng 0,22 rad, nhìn không thấy vặn ga." },
    a3: { verdict: "chua-dat", note: `Ảnh bóp phanh và không phanh giống hệt nhau, không thấy ngón kéo cần (${E}10 so với 11).` },
    a4: { verdict: "chua-dat", note: `Khi rẽ trái cánh tay phải biến dạng thành khối nón cam chĩa ra ngoài xe (${E}02).` },
    a5: { verdict: "chua-dat", note: "Điện thoại tự trượt từ hông lên, tay không thò vào túi." },
    a6: { verdict: "chua-dat", note: `Máy lên trước mặt nhưng không thấy tay cầm (${E}13).` },
    a7: { verdict: "chua-dat", note: `Lúc bấm Nhận cuốc chỉ thấy một mẩu cam + xanh dưới máy, không thấy ngón chạm nút (${E}15).` },
    a8: { verdict: "dat", note: "Nhận / từ chối hoạt động, đổi sang màn định tuyến." },
    a9: { verdict: "dat", note: `Gắn lên giá giữa tay lái, hai tay trở về tay nắm (${E}17).` },
    a10: { verdict: "dat", note: "Cất máy được (chức năng)." },
    a11: { verdict: "dat", note: "Tay trượt về tay lái mượt, không nhảy tức thời (chỉ xem chuyển động, ngón vẫn chưa đạt)." },
    a12: { verdict: "chua-dat", note: `Nhìn gương: cánh tay trái phình to chắn màn hình, gương chỉ là chấm nhỏ (${E}04).` },
    a13: { verdict: "chua-dat", note: "Đèn xi nhan xe nháy được nhưng không thấy ngón cái gạt công tắc." },
    a14: { verdict: "chua-dat", note: `Có tiếng còi, không thấy ngón cái bấm (${E}12).` },
    a15: { verdict: "chua-dat", note: "Không có chân chống xuống đất; chỉ hạ chân chống xe khi tắt máy." },
    s1: { verdict: "dat", note: `Đang chạy thì nút Lấy điện thoại bị khoá, rideSession chặn mọi thao tác khi chưa dừng trong vòng (${E}06).` },
    s2: { verdict: "dat", note: "Đồng bộ trạng thái trong phòng thử (cuốc, điểm đón/trả, bản đồ); chưa nối nhiệm vụ / GPS game chính – việc tích hợp sau." },
    x1: { verdict: "chua", note: "Ở góc lái 0 không xuyên; chưa kiểm đủ góc lái vì tay đã biến dạng khi rẽ." },
    x2: { verdict: "chua", note: "Không thấy tay khi cầm máy nên chưa kiểm được." },
    x3: { verdict: "chua-dat", note: `Lỗi rõ: tay phải khi rẽ (${E}02), tay trái khi nhìn gương (${E}04).` },
    k1: { verdict: "dat", note: "Đổi FPS ↔ TPS được, TPS dùng nhân vật học sinh có sẵn." },
    k2: { verdict: "dat", note: "Có video ba cuốc của Codex; Claude quay lại trên web thật." },
    k3: { verdict: "chua-dat", note: "Mới đo FPS trên máy giả lập kích thước, chưa đo điện thoại thật (Codex tự ghi)." },
    k4: { verdict: "dat", note: "Không chép mã / model ngoài; chỉ dùng thư viện MIT đã có." },
    k5: { verdict: "dat", note: "Commit 4e01c76 chỉ sửa trong lab/codex/ + nhật ký GameStudio-V2." },
  },
};
