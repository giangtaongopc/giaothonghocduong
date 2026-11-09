// /hoat-dong/yeu-cau-go: hướng dẫn yêu cầu gỡ ảnh. Biểu mẫu trực tuyến (có Turnstile, xử lý trong 48 giờ) làm ở GĐ5;
// trong lúc chờ, nhắn trang Facebook của dự án. Không công khai email cá nhân.
import { ShieldAlert } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";

export default function Takedown() {
  return (
    <>
      <PageHeader
        eyebrow="Hoạt động"
        title="Yêu cầu gỡ ảnh"
        intro="Em, phụ huynh hoặc thầy cô thấy ảnh có mình hay con em mình mà không muốn đăng? Báo cho chúng tôi để gỡ."
      />
      <Container className="mt-8 grid max-w-3xl gap-4">
        <Notice tone="info" title="Cần gửi những gì?">
          <ul className="list-disc pl-5">
            <li>Đường dẫn trang có ảnh (bấm "Sao chép link" ở cuối bài / album).</li>
            <li>Ảnh thứ mấy trong album (nếu là album).</li>
            <li>Lý do – ví dụ: ảnh có con tôi nhưng tôi chưa đồng ý, hoặc tôi rút lại đồng ý.</li>
          </ul>
        </Notice>
        <p className="text-lg">
          Ban quản trị sẽ <b>ẩn ảnh ngay khi xác nhận</b> yêu cầu, mục tiêu xử lý trong <b>48 giờ</b>. Khi phụ huynh rút lại đồng ý, mọi album gắn với giấy đồng
          ý đó tự ẩn.
        </p>
        <a
          href={SITE.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-ink shadow-[0_3px_0_#B88A00] hover:bg-primary-dark"
        >
          <ShieldAlert className="size-5" aria-hidden /> Nhắn trang Facebook Giao thông học đường
        </a>
        <p className="text-sm text-muted">Biểu mẫu gửi yêu cầu ngay trên website sẽ có trong đợt cập nhật tới.</p>
      </Container>
    </>
  );
}
