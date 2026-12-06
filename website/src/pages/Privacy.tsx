import { Link } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { PRIVACY_SECTIONS as SECTIONS } from "@/content/privacy";
import { PRIVACY_VERSION, SITE } from "@/lib/site";

// Chính sách dữ liệu – viết bằng lời dễ hiểu cho học sinh và phụ huynh. Nội dung khớp file PRIVACY.md trong repo.
// Đổi nội dung → tăng PRIVACY_VERSION (src/lib/site.ts) và app_settings.privacy_version (bằng chứng phụ huynh đồng ý).

export default function Privacy() {
  return (
    <>
      <PageHeader title="Chính sách dữ liệu" intro={`${SITE.name} giữ thông tin của em ít nhất có thể. Đây là toàn bộ những gì em và bố mẹ cần biết.`} />
      <Container className="grid max-w-3xl gap-5 py-10">
        {SECTIONS.map((s) => (
          <section key={s.title} id={s.id} className="card scroll-mt-24 p-6">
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
          . Lưu ý cho nhóm dự án: trước khi triển khai thật, cần đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân (đặc biệt với trẻ em) và xin ý kiến nhà
          trường.
        </p>
      </Container>
    </>
  );
}
