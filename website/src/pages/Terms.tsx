import { Link } from "react-router";
import { Container, Notice, PageHeader } from "@/components/ui";
import { PRIVACY_VERSION } from "@/lib/site";
import { useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";

// Điều khoản sử dụng – lời dễ hiểu cho học sinh và phụ huynh. Bản tiếng Việt: src/content/terms.ts; bản dịch tham khảo:
// src/i18n/locales/*. Bản nháp: nhóm dự án / nhà trường duyệt trước khi dùng thật.

export default function Terms() {
  const { t, pack, lang } = useT();
  return (
    <>
      <PageHeader title={t("terms.title")} intro={t("terms.intro")} />
      <Container className="grid max-w-3xl gap-5 py-10">
        {lang !== "vi" && <Notice tone="info">{t("common.refTranslation")}</Notice>}
        {pack.terms.map((s) => (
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
          <Rich
            text={t("terms.footer", { v: PRIVACY_VERSION })}
            tags={{
              l: (c) => (
                <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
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
