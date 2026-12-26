// /van-ban-luat/:slug – đọc một văn bản luật: thẻ thông tin, mục lục, ô tìm không dấu, toàn văn có neo từng điều – khoản – điểm
// (#dieu-27-khoan-3-diem-b). Dữ liệu ở src/vanBanLuat/data (tải riêng từng văn bản). Chưa có toàn văn thì hiện các đoạn đang trích.
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import { Check, ChevronDown, ExternalLink, Link2, ListTree, PlayCircle, Search, X } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { useDiemMuMeta } from "@/pages/DiemMu/shared";
import { SignIcon } from "@/signs/SignIcon";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { doanDangTrich, trangDungDieu, type NoiDung } from "@/vanBanLuat/dangTrich";
import { metaVanBan, napVanBan, timVanBan, type MucVanBan } from "@/vanBanLuat/danhMuc";
import { bienTrongTenHinh, goc, nhanDieu } from "@/vanBanLuat/neo";
import { timTrongVanBan } from "@/vanBanLuat/tim";
import type { Dieu, Doan, OBang, VanBan } from "@/vanBanLuat/types";

const khongSo = (s: string) => s.replace(/\[\d+\]/g, "").trim();

export default function ChiTiet() {
  const v = timVanBan(useParams().slug);
  if (!v) return <Navigate to={goc} replace />;
  return <TrangVanBan key={v.slug} v={v} />;
}

function TrangVanBan({ v }: { v: MucVanBan }) {
  const meta = metaVanBan(v);
  useDiemMuMeta(meta.title, meta.description, true);
  return (
    <>
      <PageHeader eyebrow={`${v.loai} ${v.soHieu}`} title={v.ten} intro={v.gioiThieu}>
        <dl className="mt-5 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {(
            [
              ["Cơ quan ban hành", v.coQuan],
              ["Ngày ban hành", v.banHanh],
              ["Có hiệu lực từ", v.hieuLuc],
            ] as const
          ).map(([ten, chu]) => (
            <div key={ten} className="min-w-0">
              <dt className="text-sm text-muted">{ten}</dt>
              <dd className="font-bold">{chu}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>
      <Container className="grid min-w-0 grid-cols-1 gap-6 py-6 md:py-8">
        <Notice tone={v.nap ? "info" : "warn"}>
          {v.tinhTrang}
          {v.nguon?.map((n) => (
            <a
              key={n.url}
              href={n.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center gap-1 font-bold text-info underline underline-offset-4"
            >
              {n.ten} <ExternalLink className="size-4 shrink-0" aria-hidden />
            </a>
          ))}
        </Notice>
        {v.nap ? <ToanVan v={v} /> : <DangTrich slug={v.slug} />}
        <p className="text-sm text-muted">
          Trang này giúp học sinh đọc luật dễ hơn, không thay cho bản đăng Công báo. Thấy chỗ nào sai, bạn báo giúp qua trang{" "}
          <Link to="/minh-bach" className="font-bold text-info underline underline-offset-4">
            Nguồn và độ chính xác
          </Link>
          .
        </p>
      </Container>
    </>
  );
}

function DangTrich({ slug }: { slug: string }) {
  const ds = useMemo(() => doanDangTrich(slug), [slug]);
  if (!ds.length) return null;
  return (
    <section className="grid gap-4">
      <h2 className="text-2xl">Các đoạn đang được trích trên web</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {ds.map((d) => (
          <li key={d.nhan + d.lines[0]} className="card flex min-w-0 gap-4 p-4 break-words">
            {d.bien && (
              <span className="shrink-0">
                <SignIcon code={d.bien as SignCode} size={64} />
              </span>
            )}
            <div className="min-w-0">
              <p className="font-bold">{d.nhan}</p>
              {d.lines.map((l) => (
                <p key={l} className="mt-1 text-muted">
                  {l}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ToanVan({ v }: { v: MucVanBan }) {
  const [vb, setVb] = useState<VanBan | null>(null);
  const [loi, setLoi] = useState(false);
  const { hash, key } = useLocation();
  const neo = decodeURIComponent(hash.slice(1));
  const dung = useMemo(() => trangDungDieu(v.slug), [v.slug]);

  useEffect(() => {
    let con = true;
    napVanBan(v).then(
      (x) => con && setVb(x),
      () => con && setLoi(true),
    );
    return () => {
      con = false;
    };
  }, [v]);

  // Mở từ một trích dẫn: tới đúng đoạn sau khi chữ đã hiện. Điều ở xa chưa vẽ nên chiều cao chỉ là ước lượng → canh lại vài lần.
  useEffect(() => {
    if (!vb || !neo) return;
    const toi = () => document.getElementById(neo)?.scrollIntoView({ block: "start" });
    const hen = [0, 80, 250].map((ms) => setTimeout(toi, ms));
    return () => hen.forEach(clearTimeout);
  }, [vb, neo, key]);

  if (loi) return <Notice tone="danger">Không tải được văn bản. Bạn kiểm tra mạng rồi tải lại trang.</Notice>;
  if (!vb) return <div className="min-h-[60vh] animate-pulse rounded-2xl bg-ink/5" aria-label="Đang tải văn bản" />;
  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="card sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto p-4 lg:block">
        <h2 className="mb-2 text-lg">Mục lục</h2>
        <MucLuc vb={vb} neo={neo} />
      </aside>
      <div className="min-w-0" lang="vi">
        <ThanhTim vb={vb} neo={neo} />
        {vb.chuong.map((c) => (
          <section key={c.id} aria-labelledby={c.id}>
            <h2 id={c.id} className="mt-8 mb-3 text-center text-xl leading-snug">
              <span className="block text-base text-muted">{c.so}</span>
              <ChuCoChuThich t={c.ten} vb={vb} />
            </h2>
            {c.dieu.map((d) => (
              <MotDieu key={d.id} d={d} vb={vb} neo={neo === d.id || neo.startsWith(`${d.id}-`) ? neo : ""} dung={dung.get(d.id)} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function MucLuc({ vb, neo, onChon }: { vb: VanBan; neo: string; onChon?: () => void }) {
  return (
    <nav aria-label="Mục lục văn bản" className="grid gap-1">
      {vb.chuong.map((c) => (
        <details key={c.id} open={c.dieu.some((d) => neo === d.id || neo.startsWith(`${d.id}-`)) || undefined}>
          <summary className="cursor-pointer rounded-lg px-2 py-2 text-sm font-bold hover:bg-cream">
            {c.so}:{" "}
            {khongSo(c.ten)
              .toLocaleLowerCase("vi")
              .replace(/^./, (x) => x.toLocaleUpperCase("vi"))}
          </summary>
          <ul className="ml-2 border-l-2 border-line pl-2">
            {c.dieu.map((d) => (
              <li key={d.id}>
                <Link to={`#${d.id}`} onClick={onChon} className="block rounded-lg px-2 py-2 text-sm hover:bg-cream hover:underline">
                  <b>{nhanDieu(d)}.</b> {khongSo(d.ten)}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}

/** Ô tìm + nút mục lục (điện thoại), luôn nằm dưới thanh menu khi cuộn. */
function ThanhTim({ vb, neo }: { vb: VanBan; neo: string }) {
  const [q, setQ] = useState("");
  const [mo, setMo] = useState<"tim" | "muc-luc" | null>(null);
  const cau = useDeferredValue(q);
  const kq = useMemo(() => timTrongVanBan(vb, cau), [vb, cau]);
  const khung = useRef<HTMLDivElement>(null);
  const nav = useNavigate();

  useEffect(() => {
    if (!mo) return;
    const ngoai = (e: PointerEvent) => !khung.current?.contains(e.target as Node) && setMo(null);
    const thoat = (e: KeyboardEvent) => e.key === "Escape" && setMo(null);
    document.addEventListener("pointerdown", ngoai);
    document.addEventListener("keydown", thoat);
    return () => {
      document.removeEventListener("pointerdown", ngoai);
      document.removeEventListener("keydown", thoat);
    };
  }, [mo]);

  const hien = mo === "tim" && cau.trim().length > 0;
  return (
    <div ref={khung} className="no-print sticky top-16 z-20 -mx-1 bg-white/95 px-1 py-2">
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!kq.ds[0]) return;
          setMo(null);
          nav(`#${kq.ds[0].neo}`);
        }}
      >
        <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-info">
          <Search className="size-5 shrink-0" aria-hidden />
          <span className="sr-only">Tìm trong văn bản</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setMo("tim");
            }}
            onFocus={() => setMo("tim")}
            placeholder="Tìm trong luật"
            enterKeyHint="search"
            className="w-full min-w-0 bg-transparent py-2 text-base outline-none"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Xóa chữ đang tìm" className="-mr-2 grid size-10 shrink-0 place-items-center">
              <X className="size-5" aria-hidden />
            </button>
          )}
        </label>
        <button
          type="button"
          aria-expanded={mo === "muc-luc"}
          onClick={() => setMo(mo === "muc-luc" ? null : "muc-luc")}
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-4 font-bold text-white lg:hidden"
        >
          <ListTree className="size-5" aria-hidden /> Mục lục
        </button>
      </form>
      {(hien || mo === "muc-luc") && (
        <div className="absolute inset-x-1 top-full max-h-[60vh] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-3 shadow-xl">
          {mo === "muc-luc" ? (
            <MucLuc vb={vb} neo={neo} onChon={() => setMo(null)} />
          ) : (
            <>
              <p className="px-2 pb-2 text-sm text-muted" aria-live="polite">
                {kq.tong
                  ? `${kq.tong} chỗ${kq.tong > kq.ds.length ? `, hiện ${kq.ds.length} chỗ đầu` : ""}`
                  : "Không thấy. Bạn thử từ ngắn hơn, ví dụ “đèn vàng”."}
              </p>
              <ul className="grid gap-1">
                {kq.ds.map((k, i) => (
                  <li key={i}>
                    <Link to={`#${k.neo}`} onClick={() => setMo(null)} className="block rounded-xl px-2 py-2 break-words hover:bg-cream">
                      <span className="block text-sm font-bold">
                        {k.nhan} – {khongSo(k.tenDieu)}
                      </span>
                      {k.khop && (
                        <span className="block text-sm text-muted">
                          {k.truoc}
                          <mark className="rounded bg-primary px-0.5 text-ink">{k.khop}</mark>
                          {k.sau}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const MotDieu = memo(function MotDieu({ d, vb, neo, dung }: { d: Dieu; vb: VanBan; neo: string; dung?: NoiDung[] }) {
  return (
    <article
      id={d.id}
      className={`mb-4 scroll-mt-16 rounded-2xl border p-4 break-words [contain-intrinsic-size:auto_28rem] [content-visibility:auto] sm:p-5 ${neo ? "border-primary-dark" : "border-line"} ${neo === d.id ? "bg-primary-soft" : "bg-white"}`}
    >
      <div className="flex items-start gap-2">
        <h3 className="min-w-0 flex-1 text-lg leading-snug">
          {nhanDieu(d)}. <ChuCoChuThich t={d.ten} vb={vb} />
        </h3>
        <SaoChep id={d.id} ten={nhanDieu(d)} />
      </div>
      <div className="mt-2 grid gap-1.5">
        {d.doan.map((x, i) => (
          <MotDoan key={x.id ?? i} x={x} vb={vb} sang={!!x.id && x.id === neo} />
        ))}
      </div>
      {dung && (
        <div className="mt-4 rounded-xl bg-info-soft p-3">
          <p className="flex items-center gap-2 text-sm font-bold">
            <PlayCircle className="size-4 shrink-0" aria-hidden /> Xem điều này trong bài học, mô phỏng
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4">
            {dung.map((w) => (
              <Link key={w.to} to={w.to} className="inline-flex min-h-10 items-center text-sm font-bold text-info underline underline-offset-4">
                {w.label}
              </Link>
            ))}
          </p>
        </div>
      )}
    </article>
  );
});

/** Bảng trong văn bản: màn hẹp thì cuộn ngang trong khung. */
function Bang({ bang }: { bang: OBang[][] }) {
  return (
    <div className="my-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Bảng, cuộn ngang để xem hết">
      <table className="min-w-full border-collapse text-sm">
        <tbody>
          {bang.map((hang, i) => (
            <tr key={i}>
              {hang.map((o, j) => {
                const { t, cot, hang: so } = typeof o === "string" ? { t: o, cot: undefined, hang: undefined } : o;
                const O = i === 0 ? "th" : "td";
                return (
                  <O
                    key={j}
                    scope={i === 0 ? "col" : undefined}
                    colSpan={cot}
                    rowSpan={so}
                    className={`min-w-24 border border-line p-2 text-left align-top ${i === 0 ? "bg-cream font-bold" : ""}`}
                  >
                    {t}
                  </O>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tên hình của QCVN 41: vẽ các biển web có sẵn mẫu. */
function BienCuaHinh({ t }: { t: string }) {
  const ma = bienTrongTenHinh(t).filter((m): m is SignCode => m in QCVN41);
  if (!ma.length) return null;
  return (
    <span className="mb-1 flex flex-wrap gap-3">
      {ma.map((m) => (
        <SignIcon key={m} code={m} size={88} />
      ))}
    </span>
  );
}

function MotDoan({ x, vb, sang }: { x: Doan; vb: VanBan; sang: boolean }) {
  if (x.bang) return <Bang bang={x.bang} />;
  return (
    <div
      id={x.id}
      className={`scroll-mt-16 rounded-lg ${x.c === "d" ? "pl-5 sm:pl-8" : ""} ${sang ? "bg-primary-soft py-1 pr-2 shadow-[-4px_0_0_var(--color-primary-dark)]" : ""}`}
    >
      {x.c === "p" && x.t.startsWith("Hình ") && <BienCuaHinh t={x.t} />}
      <p className="leading-relaxed">
        <ChuCoChuThich t={x.t} vb={vb} />
      </p>
      {x.sua && x.cu && (
        <details className="group my-1 text-sm">
          <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1 rounded-full bg-safe-soft px-3 font-bold text-safe-ink">
            {x.sua.startsWith("Bãi bỏ") ? "Đã bãi bỏ" : x.cu.length ? "Đã sửa, xem chữ cũ" : "Mới thêm"}
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="mt-1 border-l-4 border-line pl-3 text-muted">
            <p className="font-semibold">{x.sua}.</p>
            {x.cu.length ? (
              <>
                <p className="mt-1">Nội dung trước khi sửa:</p>
                {x.cu.map((c) => (
                  <p key={c} className="italic">
                    {c}
                  </p>
                ))}
              </>
            ) : (
              <p className="mt-1">Đây là nội dung mới thêm, trước đó chưa có.</p>
            )}
          </div>
        </details>
      )}
    </div>
  );
}

/** Chữ của văn bản hợp nhất có số chú thích [12]: bấm số thì chú thích hiện ngay dưới đoạn. */
function ChuCoChuThich({ t, vb }: { t: string; vb: VanBan }) {
  const [mo, setMo] = useState<string | null>(null);
  if (!vb.chuThich || !/\[\d+\]/.test(t)) return t;
  return (
    <>
      {t.split(/(\[\d+\])/).map((m, i) => {
        const n = m.match(/^\[(\d+)\]$/)?.[1];
        if (!n || !vb.chuThich![n]) return m;
        return (
          <button
            key={i}
            type="button"
            aria-expanded={mo === n}
            aria-label={`Chú thích ${n}`}
            onClick={() => setMo(mo === n ? null : n)}
            className="mx-0.5 rounded bg-info-soft px-1.5 py-0.5 align-super text-xs font-bold text-info"
          >
            {n}
          </button>
        );
      })}
      {mo && (
        <span className="my-2 block border-l-4 border-info/40 bg-info-soft p-3 text-left text-sm font-normal">
          {vb.chuThich[mo].map((c) => (
            <span key={c} className="block">
              {c}
            </span>
          ))}
        </span>
      )}
    </>
  );
}

function SaoChep({ id, ten }: { id: string; ten: string }) {
  const [xong, setXong] = useState(false);
  return (
    <button
      type="button"
      title="Sao chép liên kết"
      aria-label={xong ? "Đã sao chép liên kết" : `Sao chép liên kết tới ${ten}`}
      onClick={() => {
        void navigator.clipboard?.writeText(`${window.location.origin}${window.location.pathname}#${id}`).then(() => {
          setXong(true);
          setTimeout(() => setXong(false), 1500);
        });
      }}
      className="no-print -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-cream"
    >
      {xong ? <Check className="size-5 text-safe-ink" aria-hidden /> : <Link2 className="size-5" aria-hidden />}
    </button>
  );
}
