// /thoat-diem-mu/:id (ví dụ BM002) – một tình huống: ảnh thật, hiện trường, cái gì che ai, đừng làm / nên làm,
// các bước xử lý theo thứ tự (dịch mã bat_buoc bằng từ điển). KHÔNG hiện điều luật (chủ dự án chưa cho phép).
// Cảnh minh hoạ vùng mù dựng sau theo 7 mục bối cảnh (boi_canh).
import type { ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft, ArrowRight, BookMarked, CircleCheck, CircleX, ExternalLink, Eye, MapPin, Scale, Truck } from "lucide-react";
import { Container } from "@/components/ui";
import { cacBuoc, CAN_CU_NOTE, CAN_CU_VAN_BAN, canCuCua, getNhom, getTinhHuong, soNhom, tinhHuongTrongNhom } from "@/diemMu/data";
import type { XeLonId } from "@/diemMu/types";
import { CanhMinhHoa } from "./CanhMinhHoa";
import { Gallery } from "./Gallery";
import { Crumbs, ThamDinhNote, useDiemMuMeta, VaiBadge } from "./shared";
import { useDmSituation } from "./useDm";

/** Tên các trang điểm mù xe lớn có sẵn (/chuyen-de/diem-mu/:xe). */
const XE_LON_TEN: Record<XeLonId, string> = {
  "xe-tai": "Xe tải",
  "xe-buyt": "Xe buýt",
  "xe-giuong-nam": "Xe khách giường nằm",
  "xe-bon-xang-dau": "Xe bồn xăng dầu",
  container: "Xe container",
  "xe-tron-be-tong": "Xe trộn bê tông",
};

export default function DiemMuSituation() {
  const { id } = useParams();
  const t = getTinhHuong(id);
  const dm = useDmSituation(t?.id);
  useDiemMuMeta(t ? `${t.ten} – Thoát Điểm Mù` : "Thoát Điểm Mù", t ? t.mo_ta : "");
  if (!t) return <Navigate to="/thoat-diem-mu" replace />;
  if (id !== t.id) return <Navigate to={`/thoat-diem-mu/${t.id}`} replace />;

  const nhom = getNhom(t.nhom);
  const cung = tinhHuongTrongNhom(t.nhom);
  const i = cung.findIndex((x) => x.id === t.id);
  const prev = cung[i - 1];
  const next = cung[i + 1];
  const buoc = cacBuoc(t);

  return (
    <Container className="py-6 md:py-10">
      <Crumbs
        items={[
          { to: "/thoat-diem-mu", label: "Thoát Điểm Mù" },
          { to: `/thoat-diem-mu/nhom/${t.nhom}`, label: `Nhóm ${soNhom(t.nhom)}${nhom ? `: ${nhom.ten}` : ""}` },
          { label: t.id },
        ]}
      />
      <h1 className="text-3xl md:text-4xl">{t.ten}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <VaiBadge vai={t.vai_choi} />
        {t.do_kho && <Chip>Độ khó: {t.do_kho}</Chip>}
        {t.do_tuoi && <Chip>Độ tuổi: {t.do_tuoi}</Chip>}
      </div>
      <ThamDinhNote className="mt-5" />

      <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Gallery images={dm?.images ?? []} loading={!dm} />
        <div className="space-y-4">
          <Block icon={<MapPin className="size-5" aria-hidden />} title="Hiện trường">
            <p>{t.mo_ta}</p>
          </Block>
          <Block icon={<Eye className="size-5" aria-hidden />} title="Loại điểm mù">
            <p>{t.loai_diem_mu}</p>
          </Block>
        </div>
      </div>

      <section className="mt-6 rounded-[var(--radius-card)] border-2 border-ink bg-ink p-5 text-white md:p-6">
        <h2 className="text-xl md:text-2xl">Cái gì che ai?</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-white/90">{t.giai_thich_replay}</p>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-[var(--radius-card)] border-2 border-danger/40 bg-danger-soft p-5">
          <h2 className="flex items-center gap-2 text-xl text-danger-ink">
            <CircleX className="size-6" aria-hidden /> Đừng làm
          </h2>
          <List items={t.hanh_dong_sai} />
        </section>
        <section className="rounded-[var(--radius-card)] border-2 border-safe/40 bg-safe-soft p-5">
          <h2 className="flex items-center gap-2 text-xl text-safe-ink">
            <CircleCheck className="size-6" aria-hidden /> Nên làm
          </h2>
          <List items={t.dap_an} />
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-2xl">Các bước xử lý</h2>
        <p className="mt-1 text-muted">Làm theo đúng thứ tự.</p>
        <ol className="mt-4 space-y-3">
          {buoc.map((b, k) => (
            <li key={b.ma} className="flex gap-3 rounded-2xl border-2 border-line bg-white p-4">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-ink">{k + 1}</span>
              <div>
                {b.nhom && <span className="text-sm font-bold text-muted">{b.nhom}</span>}
                <p className="text-[17px] leading-snug">{b.mo_ta}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={t.id === "BM001" ? "mt-6" : "mt-6 rounded-[var(--radius-card)] border-2 border-dashed border-line bg-cream p-5"}>
        <h2 className="text-xl">Cảnh minh hoạ vùng mù</h2>
        {t.id === "BM001" ? (
          <div className="mt-3">
            <CanhMinhHoa />
          </div>
        ) : (
          <p className="mt-1 text-muted">Đang dựng.</p>
        )}
      </section>

      {(() => {
        const cc = canCuCua(t.id);
        if (!cc.trich.length && !cc.ghi_chu) return null;
        return (
          <section className="mt-6">
            <h2 className="flex items-center gap-2 text-xl">
              <Scale className="size-5" aria-hidden /> Căn cứ pháp luật
            </h2>
            <p className="mt-1 text-[15px] text-muted">{CAN_CU_NOTE}</p>
            {cc.ghi_chu && <p className="mt-2 rounded-2xl border-2 border-line bg-cream p-3">{cc.ghi_chu}</p>}
            <ul className="mt-3 space-y-2">
              {cc.trich.map((x) => (
                <li key={x.ma} className="rounded-2xl border-2 border-line bg-white p-4">
                  <p className="font-bold">
                    {x.dieu}
                    {x.vi_tri ? `, ${x.vi_tri}` : ""} – {CAN_CU_VAN_BAN}
                  </p>
                  <p className="text-[15px] text-muted">{x.ten_dieu}</p>
                  {x.lines.map((l, i) => (
                    <p key={i} className="mt-1.5 leading-snug">
                      {l}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        );
      })()}

      {!!dm?.sources.length && (
        <section className="mt-6">
          <h2 className="flex items-center gap-2 text-xl">
            <BookMarked className="size-5" aria-hidden /> Nguồn tham khảo
          </h2>
          <ul className="mt-3 space-y-2">
            {dm.sources.map((s) => (
              <li key={s.id} className="rounded-2xl border-2 border-line bg-white p-4">
                <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 font-bold text-info underline">
                  {s.title} <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
                {(s.publisher || s.note) && <p className="mt-1 text-[15px] text-muted">{[s.publisher, s.note].filter(Boolean).join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {t.xe_lon.length > 0 && (
        <section className="mt-6">
          <h2 className="text-xl">Xem thêm điểm mù xe lớn</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {t.xe_lon.map((x) => (
              <Link
                key={x}
                to={`/chuyen-de/diem-mu/${x}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-4 font-bold hover:border-primary"
              >
                <Truck className="size-5" aria-hidden /> {XE_LON_TEN[x]}
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Tình huống khác trong nhóm" className="mt-10 flex flex-wrap justify-between gap-3 border-t-2 border-line pt-6">
        {prev ? (
          <Link to={`/thoat-diem-mu/${prev.id}`} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
            <ArrowLeft className="size-5" aria-hidden /> {prev.ten}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/thoat-diem-mu/${next.id}`} className="inline-flex min-h-11 items-center gap-2 text-right font-bold hover:underline">
            {next.ten} <ArrowRight className="size-5" aria-hidden />
          </Link>
        ) : (
          <Link to={`/thoat-diem-mu/nhom/${t.nhom}`} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
            Về nhóm {soNhom(t.nhom)} <ArrowRight className="size-5" aria-hidden />
          </Link>
        )}
      </nav>
    </Container>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold">{children}</span>;
}

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] border-2 border-line bg-white p-5">
      <h2 className="flex items-center gap-2 text-lg">
        {icon} {title}
      </h2>
      <div className="mt-2 text-[17px] leading-relaxed">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  if (items.length === 1) return <p className="mt-2 text-[17px] leading-relaxed">{items[0]}</p>;
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 text-[17px] leading-relaxed">
      {items.map((x, k) => (
        <li key={k}>{x}</li>
      ))}
    </ul>
  );
}
