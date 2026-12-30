// /thoat-diem-mu – 26 nhóm điểm mù (trang kiến thức; phần chơi làm sau). Lọc theo vai: ?vai=XE_MAY. Ô tìm: ?q=xe+buyt – đang gõ thì
// lưới nhóm đổi ngay thành thẻ tình huống khớp (tìm trên máy người xem, src/diemMu/timTinhHuong.ts); địa chỉ giữ chữ đang tìm để
// bấm vào xem rồi quay lại vẫn còn kết quả, và gửi link cho người khác được.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Search, X } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { NGAN_HANG, soNhom, tenVai, tinhHuongTrongNhom } from "@/diemMu/data";
import { VAI_IDS, type Vai } from "@/diemMu/types";
import { timTinhHuong } from "@/diemMu/timTinhHuong";
import { metaTrangChinh } from "@/diemMu/timKiem";
import { AnhNho, ChoDich, ChuaCoDuLieu, ThamDinhNote, TheTinhHuong, useDich, useDiemMuMeta } from "./shared";
import { useDmCovers } from "./useDm";

const GOI_Y = ["xe buýt", "xe tải lùi", "trẻ em", "ngã tư", "trời mưa", "hầm"];

export default function DiemMuIndex() {
  const { tx, san } = useDich();
  const meta = metaTrangChinh(tx);
  useDiemMuMeta(meta.title, meta.description, true);
  const covers = useDmCovers();
  const [q, setQ] = useSearchParams();
  const vaiQ = q.get("vai");
  const vai = (VAI_IDS as readonly string[]).includes(vaiQ ?? "") ? (vaiQ as Vai) : null;
  const all = NGAN_HANG.tinh_huong;
  // chữ trong ô giữ riêng (gõ tiếng Việt không bị địa chỉ trang chen ngang), ngừng gõ một chút mới ghi vào địa chỉ
  const tuDiaChi = q.get("q") ?? "";
  const [chu, setChu] = useState(tuDiaChi);
  const daGhi = useRef(tuDiaChi);
  useEffect(() => {
    if (tuDiaChi !== daGhi.current) {
      daGhi.current = tuDiaChi;
      setChu(tuDiaChi); // bấm Quay lại / mở link khác
    }
  }, [tuDiaChi]);
  useEffect(() => {
    const moi = chu.trim();
    if (moi === daGhi.current) return;
    const h = setTimeout(() => {
      daGhi.current = moi;
      setQ(
        (cu) => {
          const p = new URLSearchParams(cu);
          if (moi) p.set("q", moi);
          else p.delete("q");
          return p;
        },
        { replace: true, preventScrollReset: true },
      );
    }, 350);
    return () => clearTimeout(h);
  }, [chu, setQ]);
  const tim = useDeferredValue(chu.trim());
  const khop = useMemo(() => (tim ? timTinhHuong(tim, null, tx) : all), [tim, all, tx]);
  const ketQua = vai ? khop.filter((t) => t.vai_choi === vai) : khop;
  const list = vai ? all.filter((t) => t.vai_choi === vai) : all;
  const groups = NGAN_HANG.nhom.map((n) => ({ ...n, count: list.filter((t) => t.nhom === n.so).length })).filter((n) => !vai || n.count > 0);
  const setVai = (v: Vai | null) =>
    setQ(
      (cu) => {
        const p = new URLSearchParams(cu);
        if (v) p.set("vai", v);
        else p.delete("vai");
        return p;
      },
      { replace: true, preventScrollReset: true },
    );

  if (!san) return <ChoDich />;
  return (
    <>
      <PageHeader
        eyebrow={tx("Thoát Điểm Mù")}
        title={tx("Thấy được cái bị che")}
        intro={`${tx("Mỗi tình huống có một vật che (xe đỗ, xe buýt, tường, cột xe…) và một người hoặc xe bị che.")} ${all.length ? tx("{n} tình huống chia thành {m} nhóm.", { n: all.length, m: NGAN_HANG.nhom.length }) : ""}`}
      >
        <ThamDinhNote className="mt-6 max-w-2xl" />
      </PageHeader>

      <Container className="py-8">
        {!all.length ? (
          <ChuaCoDuLieu />
        ) : (
          <>
            <OTim chu={chu} setChu={setChu} />

            <div role="group" aria-label={tx("Lọc theo vai")} className="hang-truot mb-6">
              <FilterChip active={!vai} onClick={() => setVai(null)} label={tx("Tất cả ({n})", { n: khop.length })} />
              {VAI_IDS.map((v) => {
                const n = khop.filter((t) => t.vai_choi === v).length;
                return n || vai === v ? <FilterChip key={v} active={vai === v} onClick={() => setVai(v)} label={`${tx(tenVai(v))} (${n})`} /> : null;
              })}
            </div>

            <p role="status" className={tim ? "mb-4 text-[15px] font-bold text-muted" : "sr-only"}>
              {tim &&
                (ketQua.length ? tx("{n} tình huống khớp với “{tim}”", { n: ketQua.length, tim }) : tx("Chưa có tình huống nào khớp với “{tim}”", { tim }))}
            </p>

            {tim ? (
              ketQua.length ? (
                <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {ketQua.map((t) => (
                    <li key={t.id}>
                      <TheTinhHuong t={t} img={covers[t.id]} tim={tim} nhom={tx("Nhóm {n}", { n: soNhom(t.nhom) })} />
                    </li>
                  ))}
                </ol>
              ) : (
                <div>
                  {vai && khop.length > 0 ? (
                    <FilterChip active={false} onClick={() => setVai(null)} label={tx("Xem {n} tình huống ở mọi vai", { n: khop.length })} />
                  ) : (
                    <>
                      <p className="mb-3">{tx("Bạn thử chữ ngắn hơn, hoặc một trong các gợi ý này:")}</p>
                      <div className="flex flex-wrap gap-2">
                        {GOI_Y.map((g) => (
                          <FilterChip key={g} active={false} onClick={() => setChu(tx(g))} label={tx(g)} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )
            ) : (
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
                        <span className="text-sm font-bold text-muted">{tx("Nhóm {n}", { n: soNhom(n.so) })}</span>
                        <span className="mt-1 text-lg font-extrabold leading-snug">{tx(n.ten)}</span>
                        <span className="mt-auto flex items-center justify-between pt-3 font-bold">
                          {tx("{n} tình huống", { n: n.count })}
                          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </Container>
    </>
  );
}

/** Ô tìm tình huống: kết quả đổi theo từng chữ gõ. Phím "/" nhảy vào ô, Esc xoá chữ, Enter cất bàn phím điện thoại để thấy kết quả. */
function OTim({ chu, setChu }: { chu: string; setChu: (s: string) => void }) {
  const { tx } = useDich();
  const o = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable=true]")) return;
      e.preventDefault();
      o.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div role="search" className="relative mb-5 max-w-2xl">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        ref={o}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        aria-label={tx("Tìm tình huống")}
        placeholder={tx("Tìm tình huống: xe buýt, trẻ em, BM012…")}
        value={chu}
        onChange={(e) => setChu(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") setChu("");
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        className="min-h-13 w-full rounded-full border-2 border-line bg-white pl-12 pr-14 text-base font-bold text-ink placeholder:font-normal placeholder:text-muted hover:border-primary focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-info"
      />
      {chu && (
        <button
          type="button"
          aria-label={tx("Xoá chữ đang tìm")}
          onClick={() => {
            setChu("");
            o.current?.focus();
          }}
          className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink"
        >
          <X className="size-5" aria-hidden />
        </button>
      )}
    </div>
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
