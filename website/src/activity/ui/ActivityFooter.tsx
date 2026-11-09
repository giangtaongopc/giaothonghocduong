// Dòng cuối mọi trang Hoạt động (đặc tả 2.6): dự án độc lập + link "Yêu cầu gỡ ảnh".
import { Link } from "react-router";
import { ShieldAlert } from "lucide-react";
import { Container } from "@/components/ui";
import { SITE } from "@/lib/site";

export function ActivityFooter() {
  return (
    <Container className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream p-4 text-sm text-muted">
        <p className="max-w-3xl">
          {SITE.name} là dự án độc lập ({SITE.owner.toLowerCase()}), không phải trang thông tin của cơ quan nhà nước. Ảnh có học sinh chỉ được đăng khi có đồng
          ý của phụ huynh và của chính em; không ghi họ tên thật dưới ảnh.
        </p>
        <Link
          to="/hoat-dong/yeu-cau-go"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-ink hover:bg-primary-soft"
        >
          <ShieldAlert className="size-5" aria-hidden /> Yêu cầu gỡ ảnh
        </Link>
      </div>
    </Container>
  );
}
