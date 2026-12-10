import { Link } from "react-router";
import { ArrowRight, Scale, ShieldCheck } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { FAQ } from "@/content/faq";
import { LAW36 } from "@/content/law36";
import { useMemo } from "react";
import { lawRef, localize, useTx } from "@/i18n/tx";
import { QuoteLines } from "@/i18n/RefQuote";

export default function Faq() {
  const tx = useTx("trangPhu");
  const tl = useTx("luat36");
  const faq = useMemo(() => localize(FAQ, tx), [tx]);
  return (
    <>
      <PageHeader
        eyebrow={tx("Hỏi – đáp")}
        title={tx("Hỏi – đáp an toàn giao thông")}
        intro={tx(
          "Những câu học sinh hay hỏi về điểm mù xe lớn, xe đạp điện, đèn tín hiệu và nhường đường – trả lời ngắn, kèm nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15.",
        )}
      />
      <Container className="grid max-w-3xl grid-cols-1 gap-5 py-10">
        <nav aria-label={tx("Danh sách câu hỏi")} className="card min-w-0 p-4 break-words sm:p-5">
          <ol className="grid list-decimal gap-1 pl-5">
            {faq.map((f) => (
              <li key={f.id}>
                <a className="inline-block py-1 underline-offset-4 hover:underline" href={`#${f.id}`}>
                  {f.q}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {faq.map((f) => (
          <section key={f.id} id={f.id} className="card min-w-0 scroll-mt-24 p-4 break-words sm:p-6">
            <h2 className="text-xl leading-snug">{f.q}</h2>
            <div className="mt-3 grid gap-2 text-lg">
              {f.a.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {f.advice && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-sm font-bold text-muted">
                <ShieldCheck className="size-4" aria-hidden /> {tx("Lời khuyên an toàn – không phải câu chữ của luật")}
              </p>
            )}
            {f.laws?.map((k) => {
              const law = LAW36[k];
              return (
                <figure key={k} className="mt-4">
                  <figcaption className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted">
                    <Scale className="size-4" aria-hidden />{" "}
                    {tx("Luật 36/2024/QH15 – {dieu}, {khoan}", { dieu: lawRef(law.article, tl), khoan: lawRef(law.clause, tl) })}
                  </figcaption>
                  <QuoteLines lines={law.lines} area="luat36" className="mt-2 grid gap-1 border-l-4 border-primary pl-3 text-[15px] italic text-muted" />
                </figure>
              );
            })}
            {f.links && (
              <ul className="mt-4 flex flex-wrap gap-3">
                {f.links.map((l) => (
                  <li key={l.to}>
                    <Link className="inline-flex min-h-11 items-center gap-1 font-bold underline-offset-4 hover:underline" to={l.to}>
                      {l.label} <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </Container>
    </>
  );
}
