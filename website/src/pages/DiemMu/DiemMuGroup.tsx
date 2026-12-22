// /thoat-diem-mu/nhom/:so – các tình huống trong một nhóm (giữ bộ lọc ?vai= từ trang 26 nhóm).
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { getNhom, NGAN_HANG, soNhom, tinhHuongTrongNhom } from "@/diemMu/data";
import { metaNhom, tinhHuongMo } from "@/diemMu/timKiem";
import { AnhNho, Crumbs, ThamDinhNote, useDiemMuMeta, VaiBadge } from "./shared";
import { useDmCovers } from "./useDm";

export default function DiemMuGroup() {
  const { so } = useParams();
  const covers = useDmCovers();
  const [q] = useSearchParams();
  const vai = q.get("vai");
  const n = Number(so);
  const nhom = getNhom(n);
  const meta = nhom ? metaNhom(nhom) : { title: "Thoát Điểm Mù", description: "" };
  useDiemMuMeta(meta.title, meta.description, tinhHuongMo(n).length > 0);
  if (!nhom) return <Navigate to="/thoat-diem-mu" replace />;

  const all = tinhHuongTrongNhom(n);
  const list = vai ? all.filter((t) => t.vai_choi === vai) : all;
  const i = NGAN_HANG.nhom.findIndex((x) => x.so === n);
  const prev = NGAN_HANG.nhom[i - 1];
  const next = NGAN_HANG.nhom[i + 1];

  return (
    <>
      <PageHeader eyebrow={`Thoát Điểm Mù · Nhóm ${soNhom(n)}`} title={nhom.ten} intro={`${all.length} tình huống`} />
      <Container className="py-8">
        <Crumbs items={[{ to: "/thoat-diem-mu", label: "Thoát Điểm Mù" }, { label: `Nhóm ${soNhom(n)}` }]} />
        <ThamDinhNote className="mb-6" />
        {vai && list.length < all.length && (
          <p className="mb-4 text-[15px] text-muted">
            Đang lọc theo vai: hiện {list.length}/{all.length} tình huống.{" "}
            <Link to={`/thoat-diem-mu/nhom/${n}`} className="font-bold text-ink underline">
              Xem tất cả
            </Link>
          </p>
        )}

        <ol className="grid gap-4 md:grid-cols-2">
          {list.map((t) => (
            <li key={t.id}>
              <Link
                to={`/thoat-diem-mu/${t.id}`}
                className="group flex h-full gap-4 overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-white p-3 shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:border-primary"
              >
                <AnhNho img={covers[t.id]} className="w-28 shrink-0 self-start overflow-hidden rounded-xl sm:w-36 [&>span]:hidden" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-sm font-bold text-muted">{t.id}</span>
                  <span className="text-lg font-extrabold leading-snug">{t.ten}</span>
                  <span className="flex flex-wrap gap-1.5">
                    <VaiBadge vai={t.vai_choi} />
                    {t.do_kho && <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold">{t.do_kho}</span>}
                  </span>
                  <span className="text-[15px] text-muted">{t.loai_diem_mu}</span>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        <nav aria-label="Nhóm khác" className="mt-10 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Link to={`/thoat-diem-mu/nhom/${prev.so}`} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
              <ArrowLeft className="size-5" aria-hidden /> Nhóm {soNhom(prev.so)}: {prev.ten}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/thoat-diem-mu/nhom/${next.so}`} className="inline-flex min-h-11 items-center gap-2 text-right font-bold hover:underline">
              Nhóm {soNhom(next.so)}: {next.ten} <ArrowRight className="size-5" aria-hidden />
            </Link>
          )}
        </nav>
      </Container>
    </>
  );
}
