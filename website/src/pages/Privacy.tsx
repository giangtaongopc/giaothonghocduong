import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { Container, Notice, PageHeader } from "@/components/ui";
import { PRIVACY_VERSION, SITE } from "@/lib/site";
import { useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";

// Chính sách dữ liệu – viết bằng lời dễ hiểu cho học sinh và phụ huynh. Nội dung khớp file PRIVACY.md trong repo.
// Bản tiếng Việt: src/content/privacy.ts; bản dịch tham khảo: src/i18n/locales/* (cùng số mục, cùng id neo).
// Đổi nội dung → tăng PRIVACY_VERSION (src/lib/site.ts) và app_settings.privacy_version (bằng chứng phụ huynh đồng ý).

export default function Privacy() {
  const { hash } = useLocation();
  const { t, pack, lang } = useT();
  // menu Minh bạch → "Hướng dẫn xoá dữ liệu" (/quyen-rieng-tu#xoa-du-lieu): cuộn tới mục sau khi trang vẽ xong
  useEffect(() => {
    if (!hash) return;
    const timer = window.setTimeout(
      () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "start" }),
      60,
    );
    return () => window.clearTimeout(timer);
  }, [hash]);
  return (
    <>
      <PageHeader title={t("privacy.title")} intro={t("privacy.intro", { name: SITE.name })} />
      <Container className="grid max-w-3xl gap-5 py-10">
        {lang !== "vi" && <Notice tone="info">{t("common.refTranslation")}</Notice>}
        {pack.privacy.map((s) => (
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
          <Rich
            text={t("privacy.footer", { v: PRIVACY_VERSION })}
            tags={{
              l: (c) => (
                <Link to="/dieu-khoan" className="font-bold underline underline-offset-4">
                  {c}
                </Link>
              ),
            }}
          />
        </p>
      </Container>
    </>
  );
}
