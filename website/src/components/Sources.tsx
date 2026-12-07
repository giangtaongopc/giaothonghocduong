import { ExternalLink, TriangleAlert, CircleCheck } from "lucide-react";
import type { Source } from "@/content/types";
import { useT } from "@/i18n";

/** Danh sách nguồn. Nguồn chưa đối chiếu (checked = null) được gắn nhãn để nhóm dự án rà lại. */
export function Sources({ sources, title }: { sources: Source[]; title?: string }) {
  const { t } = useT();
  if (sources.length === 0) return null;
  title ??= t("src.title");
  return (
    <section className="rounded-2xl border border-line bg-white p-5" aria-label={title}>
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-3 grid gap-3">
        {sources.map((s) => (
          <li key={s.name} className="text-[15px]">
            <p className="font-medium">
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 py-1 underline underline-offset-4">
                  {s.name} <ExternalLink className="size-4" aria-hidden />
                </a>
              ) : (
                s.name
              )}
            </p>
            {s.note && <p className="text-muted">{s.note}</p>}
            {s.checked ? (
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-safe-ink">
                <CircleCheck className="size-4" aria-hidden /> {t("src.checked", { d: s.checked })}
              </p>
            ) : (
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-muted">
                <TriangleAlert className="size-4" aria-hidden /> {t("src.pending")}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
