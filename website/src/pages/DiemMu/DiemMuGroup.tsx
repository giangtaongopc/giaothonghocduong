// /thoat-diem-mu/nhom/:so – các tình huống trong một nhóm (giữ bộ lọc ?vai= từ trang 26 nhóm).
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { getNhom, NGAN_HANG, soNhom, tinhHuongTrongNhom } from "@/diemMu/data";
import { metaNhom, tinhHuongMo } from "@/diemMu/timKiem";
import { useTxs } from "@/i18n/tx";
import { ChoDich, Crumbs, ThamDinhNote, TheTinhHuong, useDich, useDiemMuMeta } from "./shared";
import { useDmCovers } from "./useDm";

export default function DiemMuGroup() {
  const { so } = useParams();
  const covers = useDmCovers();
  const [q] = useSearchParams();
  const vai = q.get("vai");
  const n = Number(so);
  const nhom = getNhom(n);
  const { tx, san } = useDich();
  // Từ điển riêng của nhóm: chỉ để dịch mô tả ảnh bìa, trang không phải chờ.
  const { tx: txNhom } = useTxs([`tdm${n}`]);
  const meta = nhom ? metaNhom(nhom, tx) : { title: tx("Thoát Điểm Mù"), description: "" };
  useDiemMuMeta(meta.title, meta.description, tinhHuongMo(n).length > 0);
  if (!nhom) return <Navigate to="/thoat-diem-mu" replace />;
  if (!san) return <ChoDich />;

  const all = tinhHuongTrongNhom(n);
  const list = vai ? all.filter((t) => t.vai_choi === vai) : all;
  const i = NGAN_HANG.nhom.findIndex((x) => x.so === n);
  const prev = NGAN_HANG.nhom[i - 1];
  const next = NGAN_HANG.nhom[i + 1];

  return (
    <>
      <PageHeader
        eyebrow={`${tx("Thoát Điểm Mù")} · ${tx("Nhóm {n}", { n: soNhom(n) })}`}
        title={tx(nhom.ten)}
        intro={tx("{n} tình huống", { n: all.length })}
      />
      <Container className="py-8">
        <Crumbs items={[{ to: "/thoat-diem-mu", label: tx("Thoát Điểm Mù") }, { label: tx("Nhóm {n}", { n: soNhom(n) }) }]} />
        <ThamDinhNote className="mb-6" />
        {vai && list.length < all.length && (
          <p className="mb-4 text-[15px] text-muted">
            {tx("Đang lọc theo vai: hiện {n}/{m} tình huống.", { n: list.length, m: all.length })}{" "}
            <Link to={`/thoat-diem-mu/nhom/${n}`} className="font-bold text-ink underline">
              {tx("Xem tất cả")}
            </Link>
          </p>
        )}

        <ol className="grid gap-4 md:grid-cols-2">
          {list.map((t) => (
            <li key={t.id}>
              <TheTinhHuong t={t} img={covers[t.id]} dich={txNhom} />
            </li>
          ))}
        </ol>

        <nav aria-label={tx("Nhóm khác")} className="mt-10 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Link to={`/thoat-diem-mu/nhom/${prev.so}`} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
              <ArrowLeft className="size-5" aria-hidden /> {tx("Nhóm {n}: {ten}", { n: soNhom(prev.so), ten: tx(prev.ten) })}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/thoat-diem-mu/nhom/${next.so}`} className="inline-flex min-h-11 items-center gap-2 text-right font-bold hover:underline">
              {tx("Nhóm {n}: {ten}", { n: soNhom(next.so), ten: tx(next.ten) })} <ArrowRight className="size-5" aria-hidden />
            </Link>
          )}
        </nav>
      </Container>
    </>
  );
}
