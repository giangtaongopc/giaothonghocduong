// /thoat-diem-mu – 26 nhóm điểm mù (trang kiến thức; phần chơi làm sau). Lọc theo vai: ?vai=XE_MAY
import { Link, useSearchParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { NGAN_HANG, soNhom, tenVai, tinhHuongTrongNhom } from "@/diemMu/data";
import { VAI_IDS, type Vai } from "@/diemMu/types";
import { AnhNho, ChuaCoDuLieu, ThamDinhNote, useDiemMuMeta } from "./shared";
import { useDmCovers } from "./useDm";

export default function DiemMuIndex() {
  useDiemMuMeta("Thoát Điểm Mù – 26 nhóm tình huống bị che khuất", "Nhận ra cái gì đang che ai trên đường và cách xử lý an toàn trước khi người bị che lộ ra.");
  const covers = useDmCovers();
  const [q, setQ] = useSearchParams();
  const vaiQ = q.get("vai");
  const vai = (VAI_IDS as readonly string[]).includes(vaiQ ?? "") ? (vaiQ as Vai) : null;
  const all = NGAN_HANG.tinh_huong;
  const list = vai ? all.filter((t) => t.vai_choi === vai) : all;
  const groups = NGAN_HANG.nhom.map((n) => ({ ...n, count: list.filter((t) => t.nhom === n.so).length })).filter((n) => !vai || n.count > 0);
  const setVai = (v: Vai | null) => setQ(v ? { vai: v } : {}, { replace: true });

  return (
    <>
      <PageHeader
        eyebrow="Thoát Điểm Mù"
        title="Thấy được cái bị che"
        intro={`Mỗi tình huống có một vật che (xe đỗ, xe buýt, tường, cột xe…) và một người hoặc xe bị che. ${all.length ? `${all.length} tình huống chia thành ${NGAN_HANG.nhom.length} nhóm.` : ""}`}
      >
        <ThamDinhNote className="mt-6 max-w-2xl" />
      </PageHeader>

      <Container className="py-8">
        {!all.length ? (
          <ChuaCoDuLieu />
        ) : (
          <>
            <div role="group" aria-label="Lọc theo vai" className="mb-6 flex flex-wrap gap-2">
              <FilterChip active={!vai} onClick={() => setVai(null)} label={`Tất cả (${all.length})`} />
              {VAI_IDS.map((v) => {
                const n = all.filter((t) => t.vai_choi === v).length;
                return n ? <FilterChip key={v} active={vai === v} onClick={() => setVai(v)} label={`${tenVai(v)} (${n})`} /> : null;
              })}
            </div>

            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((n) => (
                <li key={n.so}>
                  <Link
                    to={`/thoat-diem-mu/nhom/${n.so}${vai ? `?vai=${vai}` : ""}`}
                    className="group flex h-full overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-white shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:border-primary sm:flex-col"
                  >
                    <AnhNho
                      img={tinhHuongTrongNhom(n.so)
                        .map((t) => covers[t.id])
                        .find(Boolean)}
                      className="w-28 shrink-0 sm:w-full [&>span]:hidden sm:[&>span]:inline"
                    />
                    <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
                      <span className="text-sm font-bold text-muted">Nhóm {soNhom(n.so)}</span>
                      <span className="mt-1 text-lg font-extrabold leading-snug">{n.ten}</span>
                      <span className="mt-auto flex items-center justify-between pt-3 font-bold">
                        {n.count} tình huống
                        <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </Container>
    </>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 rounded-full border-2 px-4 text-[15px] font-bold transition-colors ${
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-primary"
      }`}
    >
      {label}
    </button>
  );
}
