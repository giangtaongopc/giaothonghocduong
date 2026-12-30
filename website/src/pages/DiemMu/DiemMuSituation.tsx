// /thoat-diem-mu/:id (ví dụ BM002) – một tình huống, bố cục chốt 16/12/2026 (website/docs/diem-mu/bo-cuc-trang-tinh-huong.md):
//  - Máy tính: mô phỏng lên đầu, chia 8–4. Trái: mô phỏng + thanh thời gian. Dưới: Căn cứ pháp luật → Đừng làm / Nên làm → …, Nguồn tham khảo.
//    Phải: ảnh thật / minh hoạ (dải ảnh nhỏ + lightbox), Hiện trường, Loại điểm mù, Cái gì che ai, Đừng làm / Nên làm, Các bước, 7 mục bối cảnh (đủ).
//    Máy tính bảng cầm ngang 8–4; cầm dọc: mô phỏng trải hết bề ngang, thông tin nhanh hai cột bên dưới. Khung tự giãn theo chữ, không thanh cuộn con; chỉ khung mô phỏng cao cố định.
//  - Điện thoại: mô phỏng ghim đầu màn (~40%), thanh nút dính đáy [Trước][Chạy][Cách sai|Cách đúng][Sau][Danh sách], nội dung chia thẻ gập.
//  - Trước / Sau đi trong nhóm, hết nhóm thì sang nhóm kế (không quay vòng), báo ngắn khi sang nhóm khác.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  ChevronDown,
  CircleCheck,
  CircleX,
  ExternalLink,
  Eye,
  Images,
  ListOrdered,
  ListTree,
  MapPin,
  Pause,
  Play,
  Scale,
  ScanEye,
  Truck,
  X,
} from "lucide-react";
import { taiLaiNeuBanCu } from "@/app/staleChunk";
import { BOI_CANH_MUC } from "@/diemMu/build";
import {
  boiCanhGoc,
  cacBuoc,
  CAN_CU_NOTE,
  CAN_CU_NOTE_QCVN,
  CAN_CU_VAN_BAN,
  canCuCua,
  getNhom,
  getTinhHuong,
  laBoiCanhTruong,
  NGAN_HANG,
  soNhom,
  tinhHuongTrongNhom,
} from "@/diemMu/data";
import { tieuDeAnh } from "@/diemMu/constants";
import { coMoPhong } from "@/diemMu/scene/load";
import type { VariantId } from "@/diemMu/scene/types";
import type { TinhHuong, XeLonId } from "@/diemMu/types";
import { metaTinhHuong, moTimKiem } from "@/diemMu/timKiem";
import { useLang, useT } from "@/i18n";
import { lawRef, localize, type Tx } from "@/i18n/tx";
import { ChiaSe } from "./ChiaSe";
import { Gallery } from "./Gallery";
import { ChoDich, Crumbs, ThamDinhNote, useDich, useDiemMuMeta, VaiBadge } from "./shared";
import { ScenePlayer, type DieuKhienPlayer } from "./Sim/ScenePlayer";
import { doiHocSinh } from "@/diemMu/vaiNguoi";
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

interface LanCan {
  th: TinhHuong;
  /** Tên nhóm khi nút dẫn sang nhóm khác */
  sangNhom?: string;
}

/** Trước / Sau: trong nhóm; ở đầu/cuối nhóm thì sang cuối nhóm trước / đầu nhóm kế; không quay vòng. */
function lanCan(t: TinhHuong, tx: Tx): { prev?: LanCan; next?: LanCan } {
  const cung = tinhHuongTrongNhom(t.nhom);
  const i = cung.findIndex((x) => x.id === t.id);
  const nhom = [...NGAN_HANG.nhom].sort((a, b) => a.so - b.so).filter((n) => tinhHuongTrongNhom(n.so).length);
  const k = nhom.findIndex((n) => n.so === t.nhom);
  const ten = (so: number) => tx("Nhóm {n}: {ten}", { n: soNhom(so), ten: tx(getNhom(so)?.ten ?? "") });
  let prev: LanCan | undefined = cung[i - 1] ? { th: cung[i - 1] } : undefined;
  let next: LanCan | undefined = cung[i + 1] ? { th: cung[i + 1] } : undefined;
  if (!prev && k > 0) {
    const ds = tinhHuongTrongNhom(nhom[k - 1].so);
    prev = { th: ds[ds.length - 1], sangNhom: ten(nhom[k - 1].so) };
  }
  if (!next && k >= 0 && k < nhom.length - 1) next = { th: tinhHuongTrongNhom(nhom[k + 1].so)[0], sangNhom: ten(nhom[k + 1].so) };
  return { prev, next };
}

/** Chiều cao thanh đầu trang đang ghim (điện thoại có thể cao hơn 64 px khi tên web xuống dòng) – để ghim mô phỏng ngay dưới nó. */
function useCaoDauTrang() {
  const [cao, setCao] = useState(64);
  useEffect(() => {
    const h = document.querySelector("header.sticky");
    if (!h) return;
    const ro = new ResizeObserver(() => setCao(Math.round(h.getBoundingClientRect().height)));
    ro.observe(h);
    return () => ro.disconnect();
  }, []);
  return cao;
}

/** Chế độ rạp giữ nguyên khi sang tình huống khác (như YouTube). */
let rapDaChon = false;

function useManHep() {
  const q = "(max-width: 767px)";
  const [hep, setHep] = useState(() => typeof window !== "undefined" && window.matchMedia?.(q).matches);
  useEffect(() => {
    // đo lại cả khi đổi cỡ cửa sổ / thu phóng / thoát toàn màn hình – không để kẹt kiểu điện thoại trên màn rộng
    const m = window.matchMedia(q);
    const f = () => setHep(window.matchMedia(q).matches);
    f();
    m.addEventListener("change", f);
    window.addEventListener("resize", f);
    document.addEventListener("fullscreenchange", f);
    return () => {
      m.removeEventListener("change", f);
      window.removeEventListener("resize", f);
      document.removeEventListener("fullscreenchange", f);
    };
  }, []);
  return hep;
}

export default function DiemMuSituation() {
  const { id } = useParams();
  const t = getTinhHuong(id);
  const { tx, san } = useDich(t?.nhom);
  const meta = t ? metaTinhHuong(t, tx) : { title: tx("Thoát Điểm Mù"), description: "" };
  useDiemMuMeta(meta.title, meta.description, moTimKiem(t?.id));
  if (!t) return <Navigate to="/thoat-diem-mu" replace />;
  if (id !== t.id) return <Navigate to={`/thoat-diem-mu/${t.id}`} replace />;
  if (!san) return <ChoDich />;
  return <TinhHuongView key={t.id} t={t} />;
}

function TinhHuongView({ t: goc }: { t: TinhHuong }) {
  const { tx } = useDich(goc.nhom);
  const lang = useLang();
  const { t: tUi } = useT();
  // chữ của tình huống theo thứ tiếng đang chọn (mã, nhóm, vai giữ nguyên)
  const t = useMemo(() => localize(goc, tx), [goc, tx]);
  const dm = useDmSituation(t.id);
  const boiCanh = boiCanhGoc(t.id);
  const truong = laBoiCanhTruong(goc);
  const hep = useManHep();
  const caoDau = useCaoDauTrang();
  const location = useLocation();
  const [variant, setVariant] = useState<VariantId>("wrong");
  const [chay, setChay] = useState(false);
  const [ds, setDs] = useState(false);
  const [rapState, setRapState] = useState(rapDaChon);
  const secRef = useRef<HTMLElement>(null);
  const setRap = useCallback(
    (b: boolean) => {
      rapDaChon = b;
      setRapState(b);
      // như YouTube: đổi chế độ xong cuộn cho khung mô phỏng nằm ngay dưới thanh đầu trang, thấy trọn khung + thanh điều khiển
      requestAnimationFrame(() => {
        const el = secRef.current;
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - caoDau - 8, behavior: "smooth" });
      });
    },
    [caoDau],
  );
  const rap = rapState && !hep;
  const dieuKhien = useRef<DieuKhienPlayer | null>(null);
  const coSim = coMoPhong(t.id);
  // tab mở từ trước khi thêm mô phỏng này: tải lại một lần để lấy bản web mới
  useEffect(() => {
    if (!coSim) void taiLaiNeuBanCu();
  }, [coSim]);
  const nhom = getNhom(t.nhom);
  const { prev, next } = lanCan(t, tx);
  const buoc = cacBuoc(t);
  const cc = canCuCua(t.id, variant);

  // thông báo ngắn khi vừa sang nhóm khác bằng nút Trước / Sau
  const tuNhom = (location.state as { tuNhom?: number } | null)?.tuNhom;
  const [baoNhom, setBaoNhom] = useState(tuNhom !== undefined && tuNhom !== t.nhom);
  useEffect(() => {
    if (!baoNhom) return;
    const h = setTimeout(() => setBaoNhom(false), 4000);
    return () => clearTimeout(h);
  }, [baoNhom]);
  const onChay = useCallback((b: boolean) => setChay(b), []);

  return (
    <div className="mx-auto w-full max-w-[1800px] px-4 pt-4 pb-28 md:pt-6 md:pb-10 xl:px-8">
      <Crumbs
        items={[
          { to: "/thoat-diem-mu", label: tx("Thoát Điểm Mù") },
          {
            to: `/thoat-diem-mu/nhom/${t.nhom}`,
            label: nhom ? tx("Nhóm {n}: {ten}", { n: soNhom(t.nhom), ten: tx(nhom.ten) }) : tx("Nhóm {n}", { n: soNhom(t.nhom) }),
          },
          { label: t.id },
        ]}
      />
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl md:text-3xl">{t.ten}</h1>
        <ChiaSe ten={t.ten} ma={t.id} />
      </div>
      <div className="hang-truot mt-2">
        <VaiBadge vai={t.vai_choi} />
        {t.do_kho && <Chip>{tx("Độ khó: {ten}", { ten: t.do_kho })}</Chip>}
        {t.do_tuoi && <Chip>{tx("Độ tuổi: {ten}", { ten: t.do_tuoi })}</Chip>}
      </div>
      <ThamDinhNote className="mt-2 max-sm:p-2.5 sm:mt-3" />

      {/* Lưới 12 cột trải hết bề ngang. Hàng trên: mô phỏng (8) + thông tin nhanh (4); các hàng dưới trải ngang toàn trang.
          Điện thoại: cột flex (KHÔNG dùng lưới – ô lưới giới hạn vùng ghim) theo đúng thứ tự này, mô phỏng ghim đầu màn suốt trang. */}
      <div className="mt-4 flex flex-col gap-4 md:grid md:grid-cols-12 md:items-start md:gap-5 xl:gap-6">
        <section
          ref={secRef}
          aria-label={tx("Mô phỏng tình huống")}
          style={coSim && hep ? { top: caoDau } : undefined}
          className={`min-w-0 has-[.dm-gia]:z-[100] ${rap ? "md:col-span-12" : "md:col-span-12 lg:col-span-8"} ${coSim ? "sticky z-30 -mx-4 bg-cream px-4 py-2 shadow-[0_6px_8px_-6px_rgb(31_42_68/0.25)] md:static md:mx-0 md:bg-transparent md:p-0 md:shadow-none" : ""}`}
        >
          {coSim ? (
            <ScenePlayer
              id={t.id}
              variant={variant}
              onVariant={setVariant}
              dieuKhien={dieuKhien}
              onChay={onChay}
              gon={hep}
              // máy tính: khung 16:9 như YouTube (mặc định theo bề rộng cột; rạp trải hết bề ngang), không cao quá màn hình
              khung={
                hep
                  ? "h-[40svh] landscape:h-[54svh]"
                  : rap
                    ? "aspect-video max-h-[calc(100svh-150px)] min-h-[300px] w-full"
                    : "aspect-video max-h-[calc(100svh-350px)] min-h-[300px] w-full"
              }
              rap={rap}
              onRap={setRap}
            />
          ) : (
            <div className="rounded-[var(--radius-card)] border-2 border-dashed border-line bg-cream p-5">
              <h2 className="text-xl">{tx("Mô phỏng tình huống")}</h2>
              <p className="mt-1 text-muted">{tx("Đang dựng mô phỏng cho tình huống này.")}</p>
            </div>
          )}
        </section>

        {/* thông tin nhanh bên phải mô phỏng */}
        <div
          className={`flex min-w-0 flex-col gap-4 ${rap ? "md:col-span-12 md:grid md:grid-cols-2 md:items-start md:gap-5 xl:grid-cols-4" : "md:col-span-12 md:grid md:grid-cols-2 md:items-start md:gap-5 lg:col-span-4 lg:flex lg:items-stretch lg:gap-4"}`}
        >
          <The icon={<Images className="size-5" aria-hidden />} title={tx(tieuDeAnh((dm?.images ?? []).map((im) => im.kind)))} macDinhMo>
            <Gallery images={dm?.images ?? []} loading={!dm} tx={tx} />
          </The>
          <The icon={<MapPin className="size-5" aria-hidden />} title={tx("Hiện trường")} macDinhMo>
            <p>{t.mo_ta}</p>
          </The>
          <The icon={<Eye className="size-5" aria-hidden />} title={tx("Loại điểm mù")}>
            <p>{t.loai_diem_mu}</p>
          </The>
          <The icon={<ScanEye className="size-5" aria-hidden />} title={tx("Cái gì che ai?")} tone="ink">
            <p>{t.giai_thich_replay}</p>
          </The>
        </div>

        {/* Căn cứ pháp luật – đặt trên Đừng làm / Nên làm (chủ dự án 17/12) */}
        {(cc.trich.length > 0 || cc.ghi_chu) && (
          <The icon={<Scale className="size-5" aria-hidden />} title={tx("Căn cứ pháp luật")} className="md:col-span-12">
            {/* đổi theo cách làm đang xem ở mô phỏng: Đừng làm → điều bị làm trái, Nên làm → điều được làm đúng (chủ dự án 27/12) */}
            <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Căn cứ của cách làm nào")}>
              {(["wrong", "right"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={variant === v}
                  onClick={() => setVariant(v)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 font-bold ${
                    variant === v ? (v === "wrong" ? "border-danger bg-danger text-white" : "border-safe bg-safe text-white") : "border-line bg-white text-ink"
                  }`}
                >
                  {v === "wrong" ? <CircleX className="size-5" aria-hidden /> : <CircleCheck className="size-5" aria-hidden />}
                  {v === "wrong" ? tx("Đừng làm") : tx("Nên làm")}
                </button>
              ))}
            </div>
            {cc.trich.length > 0 && (
              <p aria-live="polite" className={`mt-3 font-bold ${variant === "wrong" ? "text-danger-ink" : "text-safe-ink"}`}>
                {cc.xeKia
                  ? tx("Quy định liên quan đến cách làm này")
                  : variant === "wrong"
                    ? tx("Cách làm sai: trái với các quy định sau")
                    : tx("Cách làm đúng: làm theo các quy định sau")}
              </p>
            )}
            <p className="mt-1 text-[15px] text-muted">
              {tx(CAN_CU_NOTE)}
              {cc.trich.some((x) => x.van_ban) && ` ${tx(CAN_CU_NOTE_QCVN)}`}
            </p>
            {cc.ghi_chu && <p className="mt-2 rounded-2xl border-2 border-line bg-cream p-3">{cc.ghi_chu.map((x) => tx(x)).join(" ")}</p>}
            <ul className="mt-3 grid items-start gap-3 lg:grid-cols-2">
              {cc.trich.map((x) => (
                <li key={x.ma} className={`rounded-2xl border-2 bg-white p-4 ${variant === "wrong" ? "border-danger/50" : "border-safe/50"}`}>
                  <p className="font-bold">
                    {lawRef(tx(x.dieu), tx)}
                    {x.vi_tri ? `, ${lawRef(x.vi_tri, tx)}` : ""} – {tx(x.van_ban ?? CAN_CU_VAN_BAN)}
                  </p>
                  <p className="text-[15px] text-muted">{tx(x.ten_dieu)}</p>
                  {x.lines.map((l, i) => (
                    <p key={i} className="mt-1.5 leading-snug">
                      {tx(l)}
                    </p>
                  ))}
                  {/* thứ tiếng khác: bản dịch tham khảo ở trên, nguyên văn tiếng Việt (bản chính thức) ở dưới */}
                  {lang !== "vi" && (
                    <>
                      <p className="mt-2 text-xs font-semibold text-muted">{tUi("common.refShort")}</p>
                      <blockquote lang="vi" className="mt-1 grid gap-1 border-l-2 border-line pl-2 text-sm text-muted">
                        {x.lines.map((l, i) => (
                          <span key={i}>{l}</span>
                        ))}
                      </blockquote>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </The>
        )}

        {/* Đừng làm | Nên làm – hai ô ngang nhau */}
        <div className="grid min-w-0 gap-4 md:col-span-12 md:grid-cols-2 md:gap-5">
          <The icon={<CircleX className="size-5" aria-hidden />} title={tx("Đừng làm")} tone="danger">
            <List items={t.hanh_dong_sai} />
            {coSim && (
              <button type="button" onClick={() => setVariant("wrong")} className="mt-2 min-h-11 font-bold text-danger-ink underline">
                {tx("Xem mô phỏng cách sai")}
              </button>
            )}
          </The>
          <The icon={<CircleCheck className="size-5" aria-hidden />} title={tx("Nên làm")} tone="safe">
            <List items={t.dap_an} />
            {coSim && (
              <button type="button" onClick={() => setVariant("right")} className="mt-2 min-h-11 font-bold text-safe-ink underline">
                {tx("Xem mô phỏng cách đúng")}
              </button>
            )}
          </The>
        </div>

        {/* Các bước – thẻ đánh số xếp ngang, đọc trái sang phải */}
        <The icon={<ListOrdered className="size-5" aria-hidden />} title={tx("Các bước xử lý")} className="md:col-span-12">
          <p className="text-[15px] text-muted">{tx("Làm theo đúng thứ tự.")}</p>
          <ol className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {buoc.map((b, k) => (
              <li key={b.ma} className="flex gap-3 rounded-2xl border-2 border-line bg-white p-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-extrabold text-ink">{k + 1}</span>
                <div>
                  {b.nhom && <span className="text-sm font-bold text-muted">{tx(b.nhom)}</span>}
                  <p className="leading-snug">{tx(b.mo_ta)}</p>
                </div>
              </li>
            ))}
          </ol>
        </The>

        {/* Bối cảnh 7 mục – đủ chữ, chia cột ngang */}
        <The icon={<ListTree className="size-5" aria-hidden />} title={tx("Bối cảnh tình huống")} className="md:col-span-12">
          <dl className="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
            {BOI_CANH_MUC.map((m) => {
              const db = dm?.context?.[m.key]?.trim();
              const v = (db && (truong ? db : doiHocSinh(db))) || boiCanh[m.key];
              return (
                <div key={m.key} className="rounded-2xl bg-cream/60 p-3">
                  <dt className="text-base font-extrabold text-ink">{tx(m.hoi)}</dt>
                  <dd className={v ? "mt-0.5 leading-snug" : "mt-0.5 text-muted italic"}>{v ? tx(v) : tx("Đang cập nhật")}</dd>
                </div>
              );
            })}
          </dl>
        </The>

        {!!dm?.sources.length && (
          <The icon={<BookMarked className="size-5" aria-hidden />} title={tx("Nguồn tham khảo")} className="md:col-span-12">
            <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {dm.sources.map((s) => (
                <li key={s.id} className="rounded-2xl border-2 border-line bg-white p-3">
                  <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 font-bold text-info underline">
                    {s.title} <ExternalLink className="size-4 shrink-0" aria-hidden />
                  </a>
                  {(s.publisher || s.note) && <p className="mt-1 text-[15px] text-muted">{[s.publisher, s.note].filter(Boolean).join(" · ")}</p>}
                </li>
              ))}
            </ul>
          </The>
        )}

        {t.xe_lon.length > 0 && (
          <section className="md:col-span-12">
            <h2 className="text-lg">{tx("Xem thêm điểm mù xe lớn")}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {t.xe_lon.map((x) => (
                <Link
                  key={x}
                  to={`/chuyen-de/diem-mu/${x}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-4 font-bold hover:border-primary"
                >
                  <Truck className="size-5" aria-hidden /> {tx(XE_LON_TEN[x])}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Trước / Sau – máy tính (điện thoại dùng thanh đáy) */}
      <nav aria-label={tx("Tình huống trước và sau")} className="mt-10 hidden justify-between gap-3 border-t-2 border-line pt-6 md:flex">
        {prev ? <NutDi lc={prev} t={t} huong="truoc" /> : <span />}
        {next ? (
          <NutDi lc={next} t={t} huong="sau" />
        ) : (
          <Link to={`/thoat-diem-mu/nhom/${t.nhom}`} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
            {tx("Về nhóm {n}", { n: soNhom(t.nhom) })} <ArrowRight className="size-5" aria-hidden />
          </Link>
        )}
      </nav>

      {/* Thanh nút dính đáy – điện thoại */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink/15 bg-white px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between gap-1.5">
          <NutDay lc={prev} t={t} huong="truoc" />
          <button
            type="button"
            disabled={!coSim}
            onClick={() => dieuKhien.current?.batTat()}
            className="flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl bg-primary px-2 text-[11px] font-bold text-ink disabled:opacity-40"
          >
            {chay ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
            {chay ? tx("Dừng") : tx("Chạy")}
          </button>
          <div className="flex rounded-xl border-2 border-line p-0.5" role="group" aria-label={tx("Cách làm")}>
            {(["wrong", "right"] as const).map((v) => (
              <button
                key={v}
                type="button"
                disabled={!coSim}
                aria-pressed={variant === v}
                onClick={() => setVariant(v)}
                className={`min-h-11 rounded-lg px-2 text-[13px] leading-tight font-bold disabled:opacity-40 ${
                  variant === v ? (v === "wrong" ? "bg-danger text-white" : "bg-safe text-white") : "text-ink"
                }`}
              >
                {v === "wrong" ? tx("Cách sai") : tx("Cách đúng")}
              </button>
            ))}
          </div>
          <NutDay lc={next} t={t} huong="sau" />
          <button
            type="button"
            onClick={() => setDs(true)}
            className="flex min-h-12 min-w-11 flex-col items-center justify-center rounded-xl border-2 border-line px-1 text-[11px] font-bold"
          >
            <ListTree className="size-5" aria-hidden /> {tx("D.sách")}
          </button>
        </div>
      </div>

      {baoNhom && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-md rounded-2xl bg-ink px-4 py-3 text-center font-bold text-white shadow-lg md:bottom-6"
        >
          {tx("Bạn đã sang Nhóm {n}: {ten}", { n: soNhom(t.nhom), ten: tx(nhom?.ten ?? "") })}
        </div>
      )}
      {ds && <DanhSach t={t} dong={() => setDs(false)} />}
    </div>
  );
}

function NutDi({ lc, t, huong }: { lc: LanCan; t: TinhHuong; huong: "truoc" | "sau" }) {
  const { tx } = useDich();
  return (
    <Link
      to={`/thoat-diem-mu/${lc.th.id}`}
      state={{ tuNhom: t.nhom }}
      className={`inline-flex min-h-11 max-w-[48%] items-center gap-2 font-bold hover:underline ${huong === "sau" ? "text-right" : ""}`}
    >
      {huong === "truoc" && <ArrowLeft className="size-5 shrink-0" aria-hidden />}
      <span>
        {lc.sangNhom && (
          <span className="block text-sm text-muted">{huong === "truoc" ? tx("Về {ten}", { ten: lc.sangNhom }) : tx("Sang {ten}", { ten: lc.sangNhom })}</span>
        )}
        {tx(lc.th.ten)}
      </span>
      {huong === "sau" && <ArrowRight className="size-5 shrink-0" aria-hidden />}
    </Link>
  );
}

function NutDay({ lc, t, huong }: { lc?: LanCan; t: TinhHuong; huong: "truoc" | "sau" }) {
  const { tx } = useDich();
  const nhan = lc?.sangNhom ? tx("Nhóm {n}", { n: soNhom(lc.th.nhom) }) : huong === "truoc" ? tx("Trước") : tx("Sau");
  const icon = huong === "truoc" ? <ArrowLeft className="size-5" aria-hidden /> : <ArrowRight className="size-5" aria-hidden />;
  const cls = "flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl border-2 border-line px-1.5 text-[11px] font-bold leading-tight";
  if (!lc)
    return (
      <span className={`${cls} opacity-35`} aria-hidden>
        {icon}
        {nhan}
      </span>
    );
  return (
    <Link
      to={`/thoat-diem-mu/${lc.th.id}`}
      state={{ tuNhom: t.nhom }}
      className={cls}
      aria-label={`${huong === "truoc" ? tx("Tình huống trước") : tx("Tình huống sau")}: ${tx(lc.th.ten)}${lc.sangNhom ? ` (${lc.sangNhom})` : ""}`}
    >
      {icon}
      {nhan}
    </Link>
  );
}

function DanhSach({ t, dong }: { t: TinhHuong; dong: () => void }) {
  const { tx } = useDich();
  const cung = tinhHuongTrongNhom(t.nhom);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && dong();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [dong]);
  return (
    <div className="fixed inset-0 z-[60] flex items-end bg-ink/50 md:items-center md:justify-center" onClick={(e) => e.target === e.currentTarget && dong()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx("Danh sách tình huống trong nhóm")}
        className="max-h-[80svh] w-full overflow-y-auto rounded-t-3xl bg-white p-4 md:max-w-lg md:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">{tx("Nhóm {n}: {ten}", { n: soNhom(t.nhom), ten: tx(getNhom(t.nhom)?.ten ?? "") })}</h2>
          <button type="button" onClick={dong} aria-label={tx("Đóng")} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-cream">
            <X className="size-6" aria-hidden />
          </button>
        </div>
        <ul className="mt-2 space-y-1.5">
          {cung.map((x) => (
            <li key={x.id}>
              <Link
                to={`/thoat-diem-mu/${x.id}`}
                onClick={dong}
                aria-current={x.id === t.id ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3 py-2 font-bold ${x.id === t.id ? "border-ink bg-primary-soft" : "border-line hover:border-primary"}`}
              >
                <span className="shrink-0 text-sm text-muted">{x.id}</span> {tx(x.ten)}
              </Link>
            </li>
          ))}
        </ul>
        <Link to={`/thoat-diem-mu/nhom/${t.nhom}`} className="mt-3 inline-flex min-h-11 items-center font-bold underline">
          {tx("Xem trang nhóm")}
        </Link>
      </div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold">{children}</span>;
}

const TONE = {
  plain: { box: "border-line bg-white", h: "" },
  ink: { box: "border-ink bg-ink text-white", h: "" },
  danger: { box: "border-danger/40 bg-danger-soft", h: "text-danger-ink" },
  safe: { box: "border-safe/40 bg-safe-soft", h: "text-safe-ink" },
} as const;

/**
 * Thẻ nội dung: máy tính luôn mở; điện thoại gập/mở được. Khi mở luôn hiện TRỌN chữ (không thanh cuộn con).
 */
function The({
  icon,
  title,
  children,
  className = "",
  tone = "plain",
  macDinhMo = false,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  /** Lớp thêm (vị trí trong lưới) */
  className?: string;
  tone?: keyof typeof TONE;
  macDinhMo?: boolean;
}) {
  const [mo, setMo] = useState(macDinhMo);
  const c = TONE[tone];
  return (
    <section className={`min-w-0 rounded-[var(--radius-card)] border-2 p-4 md:p-5 ${c.box} ${className}`}>
      <h2 className={`text-lg ${c.h}`}>
        <button
          type="button"
          onClick={() => setMo(!mo)}
          aria-expanded={mo}
          className="-my-2 flex min-h-11 w-full items-center gap-2 text-left md:pointer-events-none"
        >
          {icon} <span className="flex-1">{title}</span>
          <ChevronDown className={`size-5 shrink-0 transition-transform md:hidden ${mo ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </h2>
      <div className={`mt-2 text-[17px] leading-relaxed ${mo ? "block" : "hidden md:block"}`}>{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  if (items.length === 1) return <p>{items[0]}</p>;
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((x, k) => (
        <li key={k}>{x}</li>
      ))}
    </ul>
  );
}
