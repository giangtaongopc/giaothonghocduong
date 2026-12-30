// Trình phát chung cho mọi tình huống Thoát Điểm Mù có dữ liệu mô phỏng (src/data/diem-mu/scenes/BMxxx.json) – không viết tay từng cảnh.
// Một đồng hồ chung {moc, batDau, chay, T}: 3D đọc layT() trong vòng vẽ (không setState mỗi khung → hết rung), 2D + thanh thời gian
// cập nhật theo requestAnimationFrame. Tự dừng ở lúc va chạm và hiện chữ giải thích; máy yếu mặc định hình 2D.
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { CircleCheck, CircleX, Maximize, Minimize, Pause, Play, RectangleHorizontal, RotateCcw, Square } from "lucide-react";
import { TrafficLight } from "@/components/fx/TrafficLight";
import { guessQuality } from "@/game/drive/quality";
import { chuGon, khongVachDiBo, mocSuKien, quanSat, thoiDiemVaCham } from "@/diemMu/scene/engine";
import { DAI_XE_QUET, LOP_HIEN_DU, MAU_CHE, MAU_MU, MAU_QUET, type LopHien } from "@/diemMu/scene/tamNhin";
import { loadScene, loadVocab } from "@/diemMu/scene/load";
import { chiTrongHam } from "@/diemMu/scene/ham";
import { quangNhin } from "@/diemMu/scene/moiTruong";
import type { MoiTruong, Scene, VariantId, Vocab } from "@/diemMu/scene/types";
import { getTinhHuong } from "@/diemMu/data";
import { useLang } from "@/i18n";
import { localize, type Tx } from "@/i18n/tx";
import { useDich } from "../shared";
import type { GocMay } from "./Scene3D";
import { Scene2D } from "./Scene2D";

// memo: cảnh 3D tự đọc đồng hồ trong vòng vẽ, không vẽ lại theo React mỗi khung hình
// tải gói 3D càng sớm càng tốt (song song với dữ liệu tình huống), dùng chung một lời hứa
let goi3D: Promise<typeof import("./Scene3D")> | null = null;
const taiGoi3D = () => (goi3D ??= import("./Scene3D"));
/** Lựa chọn 3D/2D người xem đã bấm trong phiên (giữ khi sang tình huống khác); null = chưa chọn. */
let cheDoDaChon: boolean | null = null;

const Canh3D = lazy(() => taiGoi3D().then((m) => ({ default: memo(m.Canh3D) })));

export const GOC_MAY: { id: GocMay; ten: string }[] = [
  { id: "toan-canh", ten: "Toàn cảnh" },
  { id: "tren-cao", ten: "Trên cao" },
  { id: "theo-sau", ten: "Theo sau" },
  { id: "nguoi-lai", ten: "Mắt bạn" },
  { id: "tu-do", ten: "Nhìn tự do" },
];

/** Màn chờ tải mô phỏng: đèn giao thông tự đổi màu (không để khung trống/đứng yên lúc chờ). */
function ChoTai({ chu, className = "" }: { chu: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 bg-[#A8C98A] text-ink ${className}`} role="status" aria-label={chu}>
      <span className="rounded-2xl bg-ink px-3 py-2 shadow-lg">
        <TrafficLight lit="cycle" horizontal className="h-8 w-auto" />
      </span>
      <span className="rounded-md bg-ink/75 px-3 py-1 text-sm font-bold text-white">{chu}</span>
    </div>
  );
}

/** Vì sao Bạn khó nhìn (cảnh thời tiết / ánh sáng). */
const VI_SAO: Record<MoiTruong["loai"], string> = {
  mua: "mưa, bụi nước",
  nang: "chói nắng",
  loa: "đêm tối, lóa đèn pha",
  suong: "sương mù",
  toi: "đường tối",
  ham: "mắt chưa quen với bóng tối trong hầm",
};
const viSao = (mt: MoiTruong, tx: Tx) => (mt.cua?.kieu === "ra" ? tx("chói sáng ở cửa hầm") : tx(VI_SAO[mt.loai]));

export const TEN_CACH: Record<VariantId, string> = { wrong: "Đừng làm", right: "Nên làm" };

export interface DieuKhienPlayer {
  /** Chạy / tạm dừng (hết giờ thì chạy lại từ đầu) */
  batTat(): void;
}

interface Props {
  id: string;
  variant: VariantId;
  onVariant: (v: VariantId) => void;
  /** Gắn để nút ngoài (thanh đáy điện thoại) bấm Chạy / Dừng */
  dieuKhien?: RefObject<DieuKhienPlayer | null>;
  onChay?: (chay: boolean) => void;
  /** Điện thoại: thanh thời gian nằm đè đáy khung, ẩn nút chọn cách (đã có ở thanh đáy) */
  gon?: boolean;
  /** Lớp chiều cao khung hình (cố định) */
  khung?: string;
  /** Chế độ rạp (như YouTube): khung trải hết bề ngang trang – trang tự đổi bố cục theo onRap */
  rap?: boolean;
  onRap?: (b: boolean) => void;
  /** Phát thử trên trang chủ: người xem đã bấm "Xem mô phỏng" nên hình vẽ xong là tự chạy một lần; chú thích cuối rút gọn */
  trangChu?: boolean;
}

const nut = (on: boolean) =>
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3.5 text-[15px] font-bold transition-colors " +
  (on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-primary");

type ThongBao = "va-cham" | "het" | null;

export function ScenePlayer({ id, variant, onVariant, dieuKhien, onChay, gon = false, khung = "h-[min(62vh,560px)]", rap, onRap, trangChu }: Props) {
  const [data, setData] = useState<{ id: string; scene: Scene; vocab: Vocab } | null>(null);
  const [loi, setLoi] = useState(false);
  // chữ trong cảnh (nhãn xe, biển, lời kể) đổi sang thứ tiếng đang chọn TRƯỚC khi dựng cảnh, vì nhãn 3D vẽ thành ảnh một lần
  const { tx, san } = useDich(getTinhHuong(id)?.nhom);
  const scene = useMemo(() => (data ? localize(data.scene, tx) : null), [data, tx]);
  useEffect(() => {
    if (guessQuality() !== "low") void taiGoi3D().catch(() => {});
  }, []);
  useEffect(() => {
    let alive = true;
    setLoi(false);
    Promise.all([loadScene(id), loadVocab()])
      .then(([scene, vocab]) => alive && setData({ id, scene, vocab }))
      .catch(() => alive && setLoi(true));
    return () => {
      alive = false;
    };
  }, [id]);

  if (loi)
    return (
      <div className={`${khung} flex items-center justify-center rounded-[var(--radius-card)] border-2 border-line bg-cream p-4 text-muted`}>
        {tx("Không tải được mô phỏng. Vui lòng tải lại trang.")}
      </div>
    );
  if (!data || !scene || !san || data.id !== id)
    return <ChoTai chu={tx("Đang tải mô phỏng…")} className={`${khung} rounded-[var(--radius-card)] border-2 border-ink`} />;
  return (
    <PlayerCore
      key={id}
      scene={scene}
      tx={tx}
      vocab={data.vocab}
      variant={variant}
      onVariant={onVariant}
      dieuKhien={dieuKhien}
      onChay={onChay}
      gon={gon}
      khung={khung}
      rap={rap}
      onRap={onRap}
      trangChu={trangChu}
    />
  );
}

/** Toàn màn hình kiểu YouTube: dùng Fullscreen API cho khung mô phỏng; trình duyệt không cho (iPhone) thì phủ kín cửa sổ bằng CSS. */
function useToanManHinh() {
  const vo = useRef<HTMLDivElement>(null);
  const [that, setThat] = useState(false);
  const [gia, setGia] = useState(false);
  useEffect(() => {
    const f = () => setThat(!!vo.current && document.fullscreenElement === vo.current);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  useEffect(() => {
    if (!gia) return;
    const of = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setGia(false);
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = of;
      window.removeEventListener("keydown", k);
    };
  }, [gia]);
  const mo = useCallback(() => {
    const el = vo.current;
    if (el?.requestFullscreen) {
      el.requestFullscreen()
        .then(() => {
          // điện thoại: xoay ngang nếu trình duyệt cho phép
          const o = screen.orientation as ScreenOrientation & { lock?: (x: string) => Promise<void> };
          if (window.matchMedia("(pointer: coarse)").matches) void o.lock?.("landscape").catch(() => {});
        })
        .catch(() => setGia(true));
    } else setGia(true);
  }, []);
  const dong = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setGia(false);
  }, []);
  return { vo, full: that || gia, gia, mo, dong };
}

function PlayerCore({
  scene,
  vocab,
  variant,
  onVariant,
  dieuKhien,
  onChay,
  gon,
  khung,
  rap,
  onRap,
  trangChu = false,
  tx,
}: Omit<Props, "id"> & { tx: Tx; scene: Scene; vocab: Vocab; gon: boolean; khung: string }) {
  const { vo, full, gia, mo: moToanMan, dong: dongToanMan } = useToanManHinh();
  const lang = useLang();
  /** Số một chữ số thập phân: tiếng Việt dùng dấu phẩy. */
  const so = (x: number) => (lang === "vi" ? x.toFixed(1).replace(".", ",") : x.toFixed(1));
  const V = scene.variants[variant];
  const T = V.duration;
  // có vùng đỏ để vẽ không (cảnh che bởi địa hình / công trình thì tắt hết vùng khuất của xe – zonesOff)
  const nguoiCoVung = useMemo(() => {
    const off = new Set(scene.zonesOff?.[variant] ?? []);
    return quanSat(scene)
      .map((id) => scene.actors.find((x) => x.id === id))
      .filter((a): a is NonNullable<typeof a> => {
        const d = a ? vocab.vehicles[a.type] : undefined;
        return !!a && [...(d?.zones ?? []), ...(d?.trailer?.zones ?? []), ...(a.extraZones ?? [])].some((z) => !off.has(z.name));
      });
  }, [scene, vocab, variant]);
  const coVungDo = nguoiCoVung.length > 0;
  // nút bật / tắt từng lớp vùng (giáo viên có thể cho xem riêng từng loại)
  const [hien, setHien] = useState<LopHien>(LOP_HIEN_DU);
  // có xe dài / container (có thể có vùng quét khi rẽ) → thêm chú giải vùng cam
  const coXeDai = useMemo(
    () =>
      scene.actors.some((a) => {
        const d = vocab.vehicles[a.type];
        return d?.kind === "vehicle" && (d.L >= DAI_XE_QUET || !!d.trailer) && (V.tracks[a.id]?.length ?? 0) > 1;
      }),
    [scene, vocab, V],
  );
  const tc = thoiDiemVaCham(V);
  const moc = useMemo(() => mocSuKien(scene, variant, tx), [scene, variant, tx]);
  // 3D hay 2D CHỈ đổi khi người xem bấm nút – không bao giờ tự chuyển (kể cả khi máy chậm hoặc đang tải).
  // Lần đầu: máy yếu mặc định 2D; sau đó giữ đúng lựa chọn khi sang tình huống khác.
  const [che3d, datChe3dState] = useState(() => cheDoDaChon ?? guessQuality() !== "low");
  const setChe3d = useCallback((b: boolean) => {
    cheDoDaChon = b;
    datChe3dState(b);
  }, []);
  const [goc, setGoc] = useState<GocMay>("toan-canh");
  const [t, setT] = useState(0);
  const [chay, setChay] = useState(false);
  const [tb, setTb] = useState<ThongBao>(null);
  const [perf, setPerf] = useState<{ fps: number; calls: number } | null>(null);

  // Đồng hồ chung: thời điểm = mốc + thời gian thật đã trôi khi đang chạy. 3D và 2D cùng đọc nên luôn khớp nhau.
  const dongHo = useRef({ moc: 0, batDau: 0, chay: false, T, tc, daDung: false });
  dongHo.current.T = T;
  dongHo.current.tc = tc;
  const layT = useCallback(() => {
    const c = dongHo.current;
    return c.chay ? Math.min(c.T, c.moc + (performance.now() - c.batDau) / 1000) : c.moc;
  }, []);
  const datT = useCallback(
    (v: number, ch: boolean) => {
      const c = dongHo.current;
      c.moc = v;
      c.batDau = performance.now();
      c.chay = ch;
      // tua về trước lúc va chạm thì lần chạy sau lại dừng ở va chạm
      if (c.tc !== null && v < c.tc) c.daDung = false;
      setT(v);
      setChay(ch);
      onChay?.(ch);
    },
    [onChay],
  );
  const onPerf = useCallback((fps: number, calls: number) => setPerf({ fps, calls }), []);

  // đổi cách làm → về đầu, dừng
  useEffect(() => {
    datT(0, false);
    setTb(null);
  }, [variant, datT]);

  useEffect(() => {
    if (!chay) return;
    let raf = 0;
    const step = () => {
      const c = dongHo.current;
      const v = layT();
      if (c.tc !== null && !c.daDung && v >= c.tc) {
        c.daDung = true;
        datT(c.tc, false);
        setTb("va-cham");
        return;
      }
      if (v >= c.T) {
        datT(c.T, false);
        setTb("het");
        return;
      }
      setT(v);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [chay, layT, datT]);

  const batTat = useCallback(() => {
    setTb(null);
    if (chay) datT(layT(), false);
    else datT(layT() >= T - 0.01 ? 0 : layT(), true);
  }, [chay, datT, layT, T]);
  // trang chủ: tự chạy một lần khi cảnh 3D đã vẽ (có số đo khung hình) hoặc đang ở hình 2D
  const daTuChay = useRef(false);
  const sanSang = !che3d || perf !== null;
  useEffect(() => {
    if (!trangChu || daTuChay.current || !sanSang) return;
    daTuChay.current = true;
    if (!dongHo.current.chay && dongHo.current.moc === 0) batTat();
  }, [trangChu, sanSang, batTat]);
  useEffect(() => {
    if (!dieuKhien) return;
    dieuKhien.current = { batTat };
    return () => {
      dieuKhien.current = null;
    };
  }, [dieuKhien, batTat]);

  // phím tắt như YouTube: F toàn màn hình, T chế độ rạp, K / cách chạy – dừng (khi không gõ chữ)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) || el?.isContentEditable) return;
      const ch = e.key.toLowerCase();
      if (ch === "f") (full ? dongToanMan : moToanMan)();
      else if (ch === "t" && onRap && !full) onRap(!rap);
      else if (ch === "k" || (ch === " " && full)) {
        e.preventDefault();
        batTat();
      } else return;
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [full, moToanMan, dongToanMan, onRap, rap, batTat]);

  const tua = (v: number) => {
    setTb(null);
    datT(Math.max(0, Math.min(T, v)), false);
  };
  const dangXay = [...moc].reverse().find((m) => m.t <= t + 0.01 && t - m.t < 2.5);
  const ev = V.events.find((e) => e.type === "collision");
  const voi = scene.actors.find((a) => a.id === (ev?.b === scene.actors.find((x) => x.role === "player")?.id ? ev?.a : ev?.b))?.label;

  // phu: thanh nằm đè đáy khung hình (điện thoại / toàn màn hình), chữ trắng trên nền tối
  const phu = gon || full;
  const nutPhu = "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/20";
  const nutKieu = (
    <>
      {onRap && !gon && !full && (
        <button
          type="button"
          onClick={() => onRap(!rap)}
          className={`${nut(!!rap)} max-lg:hidden`}
          aria-pressed={!!rap}
          title={rap ? tx("Khung mặc định (phím T)") : tx("Chế độ rạp – trải hết bề ngang (phím T)")}
          aria-label={rap ? tx("Khung mặc định") : tx("Chế độ rạp")}
        >
          {rap ? <Square className="size-5" aria-hidden /> : <RectangleHorizontal className="size-5" aria-hidden />}
        </button>
      )}
      <button
        type="button"
        onClick={full ? dongToanMan : moToanMan}
        className={phu ? nutPhu : nut(false)}
        title={full ? tx("Thoát toàn màn hình (phím F)") : tx("Toàn màn hình (phím F)")}
        aria-label={full ? tx("Thoát toàn màn hình") : tx("Toàn màn hình")}
      >
        {full ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}
      </button>
    </>
  );
  // Đừng làm / Nên làm + 3D / 2D nằm chung thanh điều khiển dưới khung (như YouTube): đầu khung thẳng hàng cột bên phải
  const chonCach = (
    <div className="inline-flex shrink-0 rounded-full border-2 border-line bg-white p-0.5" role="group" aria-label={tx("Cách làm")}>
      {(["wrong", "right"] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={variant === v}
          onClick={() => onVariant(v)}
          className={`inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-[15px] font-bold ${variant === v ? (v === "wrong" ? "bg-danger text-white" : "bg-safe text-white") : "hover:bg-cream"}`}
        >
          {v === "wrong" ? <CircleX className="size-4" aria-hidden /> : <CircleCheck className="size-4" aria-hidden />} {tx(TEN_CACH[v])}
        </button>
      ))}
    </div>
  );
  const chon3d = (
    <div className="inline-flex shrink-0 rounded-full border-2 border-line bg-white p-0.5" role="group" aria-label={tx("Kiểu hình")}>
      {[true, false].map((b) => (
        <button
          key={String(b)}
          type="button"
          aria-pressed={che3d === b}
          onClick={() => setChe3d(b)}
          className={`min-h-10 rounded-full px-3 font-bold ${che3d === b ? "bg-ink text-white" : "hover:bg-cream"}`}
        >
          {b ? "3D" : "2D"}
        </button>
      ))}
    </div>
  );
  const thanhThoiGian = (
    <div className={phu ? "flex items-center gap-2" : "mt-2 flex flex-wrap items-center gap-2"}>
      {(!gon || full) && (
        <>
          <button type="button" onClick={batTat} className={phu ? nutPhu : nut(false)} aria-label={chay ? tx("Tạm dừng") : tx("Chạy")}>
            {chay ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}{" "}
            {!phu && <span className="hidden xl:inline">{chay ? tx("Dừng") : tx("Chạy")}</span>}
          </button>
          <button type="button" onClick={() => tua(0)} className={phu ? nutPhu : nut(false)} aria-label={tx("Xem lại từ đầu")}>
            <RotateCcw className="size-5" aria-hidden />
          </button>
        </>
      )}
      <div className={`relative min-w-0 flex-1 ${phu ? "" : "min-w-[100px]"}`}>
        <input
          type="range"
          min={0}
          max={T}
          step={0.05}
          value={t}
          onChange={(e) => tua(Number(e.target.value))}
          aria-label={tx("Thanh thời gian")}
          aria-valuetext={tx("{n} giây", { n: so(t) })}
          className="h-11 w-full cursor-pointer accent-[var(--color-ink,#1F2A44)]"
        />
        <div className="pointer-events-none absolute inset-x-[8px] top-0.5 h-2">
          {moc.map((m) => (
            <span
              key={m.t}
              title={`${so(m.t)} s: ${m.chu.join("; ")}`}
              className={`absolute top-0 size-2.5 -translate-x-1/2 rounded-full border border-white ${m.loai === "collision" ? "bg-danger" : m.loai === "brake" ? "bg-[#F08C00]" : "bg-info"}`}
              style={{ left: `${(m.t / T) * 100}%` }}
            />
          ))}
        </div>
      </div>
      <span className={`shrink-0 tabular-nums ${phu ? "text-xs font-bold text-white" : "text-sm font-bold text-muted"}`}>
        {so(t)}/{so(T)} s
      </span>
      {!phu && chonCach}
      {!phu && chon3d}
      {nutKieu}
    </div>
  );

  // điện thoại: bảng kết quả nằm DƯỚI khung (đè lên khung thì che kín lúc va chạm, truyện dài còn đẩy mất nút – BM044)
  const duoiKhung = gon && !full;
  const bangKetQua = tb && (
    <div
      className={duoiKhung ? "mt-1.5" : `absolute flex justify-center ${gon ? "inset-x-2 top-14 landscape:right-auto landscape:w-[44%]" : "inset-x-2 top-12"}`}
      role="status"
    >
      <div
        className={`rounded-2xl border-2 ${duoiKhung ? "" : "max-w-xl shadow-lg"} ${gon ? "px-2.5 py-1.5 text-sm" : "p-3 md:p-4"} ${tb === "va-cham" ? "border-danger bg-white" : V.outcome.collision || V.outcome.suyt ? "border-danger bg-white" : "border-safe bg-white"}`}
      >
        {V.outcome.collision ? (
          <p className="flex items-center gap-2 font-extrabold text-danger-ink">
            <CircleX className="size-5 shrink-0" aria-hidden />{" "}
            {voi
              ? tx("Va chạm với {ten} ở khoảng {v} km/h", { ten: lang === "vi" ? voi.toLowerCase() : voi, v: Math.round(V.outcome.impactKmh) })
              : tx("Va chạm ở khoảng {v} km/h", { v: Math.round(V.outcome.impactKmh) })}
          </p>
        ) : V.outcome.suyt ? (
          <p className="flex items-center gap-2 font-extrabold text-danger-ink">
            <CircleX className="size-5 shrink-0" aria-hidden /> {V.outcome.suyt}
          </p>
        ) : (
          <p className="flex items-center gap-2 font-extrabold text-safe-ink">
            <CircleCheck className="size-5 shrink-0" aria-hidden /> {tx("An toàn – không va chạm")}
          </p>
        )}
        <p className={gon ? "mt-0.5 max-h-[4.6rem] overflow-y-auto overscroll-contain text-[13px] leading-snug" : "mt-1 text-[15px] leading-snug"}>{V.story}</p>
        <div className={`flex flex-wrap ${gon ? "mt-1 gap-1 [&>button]:px-2.5 [&>button]:text-sm [&_svg]:hidden" : "mt-2 gap-2"}`}>
          {tb === "va-cham" && t < T && (
            <button type="button" onClick={batTat} className={nut(false)}>
              <Play className="size-4" aria-hidden /> {tx("Xem tiếp")}
            </button>
          )}
          <button type="button" onClick={() => tua(0)} className={nut(false)}>
            <RotateCcw className="size-4" aria-hidden /> {tx("Xem lại")}
          </button>
          {variant === "wrong" && (
            <button type="button" onClick={() => onVariant("right")} className={nut(true)}>
              <CircleCheck className="size-4" aria-hidden /> {tx("Xem nên làm")}
            </button>
          )}
          {(!gon || t >= T) && (
            <button type="button" onClick={() => setTb(null)} className="min-h-11 px-2 font-bold text-muted underline">
              {tx("Đóng")}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {gon && khongVachDiBo(scene, vocab) && (
        <p className="mb-1 rounded-xl border-2 border-dashed border-line bg-cream px-3 py-1.5 text-[13px] font-bold">
          {tx("Lưu ý: đoạn đường trong tình huống này KHÔNG có vạch kẻ đường cho người đi bộ.")}
        </p>
      )}

      <div ref={vo} className={full ? `flex h-full w-full flex-col bg-ink ${gia ? "dm-gia fixed inset-0 z-[100] h-[100dvh]" : ""}` : ""}>
        <div className={`relative overflow-hidden bg-[#A8C98A] ${full ? "min-h-0 flex-1" : `rounded-[var(--radius-card)] border-2 border-ink ${khung}`}`}>
          {che3d ? (
            <Suspense
              // đang tải cảnh 3D: giữ khung 3D chờ (KHÔNG thay bằng hình 2D – đã chọn 3D thì chỉ hiện 3D)
              fallback={<ChoTai chu={tx("Đang tải hình 3D…")} className="h-full w-full" />}
            >
              <Canh3D scene={scene} vocab={vocab} variant={variant} goc={goc} layT={layT} onPerf={onPerf} hien={hien} phu={phu} tx={tx} />
            </Suspense>
          ) : (
            <Scene2D scene={scene} vocab={vocab} variant={variant} t={t} hien={hien} phu={phu} tx={tx} />
          )}

          {/* góc trên bên phải: FPS đứng ngay trước các nút góc máy (góc trên bên trái để khung Toàn cảnh thu nhỏ của Mắt bạn); điện thoại thêm nút 3D/2D */}
          <div className="absolute top-3 right-3 left-3 flex flex-wrap items-start justify-end gap-1.5">
            {che3d && perf && (
              <span className="self-center rounded-md bg-ink/70 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {perf.fps} FPS · {tx("{n} lệnh vẽ", { n: perf.calls })}
              </span>
            )}
            {che3d &&
              (gon && !full ? (
                <select
                  value={goc}
                  onChange={(e) => setGoc(e.target.value as GocMay)}
                  aria-label={tx("Góc máy")}
                  className="min-h-9 rounded-full border-2 border-ink bg-white/95 px-2 text-sm font-bold"
                >
                  {GOC_MAY.map((g) => (
                    <option key={g.id} value={g.id}>
                      {tx(g.ten)}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex flex-wrap justify-end gap-1" role="group" aria-label={tx("Góc máy")}>
                  {GOC_MAY.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={goc === g.id}
                      onClick={() => setGoc(g.id)}
                      className={`min-h-9 rounded-full border-2 px-2.5 text-sm font-bold ${goc === g.id ? "border-ink bg-ink text-white" : "border-white/80 bg-white/90 text-ink hover:border-primary"}`}
                    >
                      {tx(g.ten)}
                    </button>
                  ))}
                </div>
              ))}
            {(gon || full) && (
              <button
                type="button"
                onClick={() => setChe3d(!che3d)}
                className="min-h-9 rounded-full border-2 border-ink bg-white/95 px-3 text-sm font-bold"
                aria-label={che3d ? tx("Chuyển sang hình 2D") : tx("Chuyển sang hình 3D")}
              >
                {che3d ? "2D" : "3D"}
              </button>
            )}
          </div>

          {/* Nhìn tự do: cách điều khiển (chuột / bàn phím trên máy tính, ngón tay trên điện thoại) */}
          {che3d && goc === "tu-do" && (
            <p
              className={`pointer-events-none absolute rounded-xl bg-ink/75 px-2.5 py-1.5 text-xs font-semibold text-white ${gon ? "top-14 left-2 max-w-[70%]" : `right-2 max-w-[50%] text-right ${phu ? "bottom-14" : "bottom-2"}`}`}
            >
              {gon ? (
                tx("1 ngón kéo: xoay · 2 ngón: chụm phóng to, kéo để dời")
              ) : (
                <>
                  {tx("Kéo chuột trái: xoay · Lăn chuột: gần / xa · Kéo chuột phải (Shift + kéo): dời khung")}
                  <br />
                  {tx("W A S D / mũi tên: đi tới, lui, sang ngang · Q / E: hạ, nâng · giữ Shift: nhanh hơn")}
                </>
              )}
            </p>
          )}

          {/* sự kiện vừa xảy ra */}
          {dangXay && !tb && (chay || t > 0) && (
            <p
              aria-live="polite"
              className={`absolute left-2 rounded-xl font-bold text-white shadow ${gon && !full ? "right-2 w-fit px-2 py-0.5 text-xs leading-snug" : "px-2.5 py-1 text-sm"} ${goc === "tu-do" && che3d && !gon ? "max-w-[46%]" : gon && !full ? "" : "max-w-[80%]"} ${phu ? "bottom-14" : "bottom-2"} ${dangXay.loai === "collision" ? "bg-danger" : "bg-ink/80"}`}
            >
              {gon && !full ? chuGon(dangXay.chu.join(" · "), tx("Bạn")) : dangXay.chu.join(" · ")}
            </p>
          )}

          {scene.moiTruong && !chiTrongHam(scene.moiTruong) && !tb && (
            <p
              className={`pointer-events-none absolute right-3 rounded-lg bg-white/90 px-2 py-0.5 font-bold text-ink shadow ${gon ? "top-14 text-xs" : "top-14 text-sm"}`}
            >
              {scene.moiTruong.loai === "nang" || scene.moiTruong.cua?.kieu === "ra"
                ? tx("Trong vùng chói nhìn được ≈ {n} m", { n: Math.round(quangNhin(scene.moiTruong, variant, t)) })
                : tx("Phía trước nhìn được ≈ {n} m", { n: Math.round(quangNhin(scene.moiTruong, variant, t)) })}
            </p>
          )}

          {/* chưa chạy: nút chạy to giữa khung */}
          {!chay && t === 0 && !tb && (
            <button
              type="button"
              onClick={batTat}
              className={`absolute top-1/2 left-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border-2 border-ink bg-primary font-extrabold whitespace-nowrap text-ink shadow-lg ${gon ? "min-h-12 px-4" : "min-h-14 px-6 text-lg"}`}
            >
              <Play className="size-6" aria-hidden /> {variant === "wrong" ? tx("Xem đừng làm") : tx("Xem nên làm")}
            </button>
          )}

          {tb && !duoiKhung && bangKetQua}

          {phu && <div className="absolute inset-x-0 bottom-0 bg-ink/60 px-2">{thanhThoiGian}</div>}
        </div>
      </div>

      {duoiKhung && bangKetQua}
      {!phu && thanhThoiGian}
      {!gon && <p className="mt-2 text-[15px] leading-snug">{V.text}</p>}
      {!gon && khongVachDiBo(scene, vocab) && (
        <p className="mt-2 rounded-xl border-2 border-dashed border-line bg-cream px-3 py-1.5 text-sm font-bold">
          {tx("Lưu ý: đoạn đường trong tình huống này KHÔNG có vạch kẻ đường cho người đi bộ.")}
        </p>
      )}
      {!gon && (
        <ol className="mt-2 flex flex-wrap gap-1.5" aria-label={tx("Các mốc sự kiện")}>
          {moc.map((m) => (
            <li key={m.t}>
              <button
                type="button"
                onClick={() => tua(m.t)}
                className={`rounded-full border px-2.5 py-1 text-left text-sm font-bold ${m.loai === "collision" ? "border-danger/50 bg-danger-soft text-danger-ink" : "border-line bg-white hover:border-primary"}`}
              >
                {so(m.t)} s · {m.chu.join("; ")}
              </button>
            </li>
          ))}
        </ol>
      )}
      {!gon && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label={tx("Bật / tắt các vùng trên hình")}>
          {(
            [
              ["mu", MAU_MU, tx("Vùng mù"), coVungDo],
              [
                "che",
                MAU_CHE,
                scene.moiTruong && !chiTrongHam(scene.moiTruong)
                  ? tx("Bạn không thấy ({ten})", { ten: viSao(scene.moiTruong, tx) })
                  : tx("Bạn không thấy (bị che)"),
                true,
              ],
              ["quet", MAU_QUET, tx("Vùng quét khi rẽ"), coXeDai],
            ] as const
          )
            .filter(([, , , co]) => co)
            .map(([k, mau, chu]) => (
              <button
                key={k}
                type="button"
                aria-pressed={hien[k]}
                onClick={() => setHien((h) => ({ ...h, [k]: !h[k] }))}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 px-2.5 text-sm font-bold ${hien[k] ? "border-ink bg-white" : "border-line bg-cream text-muted line-through"}`}
              >
                <span aria-hidden className="inline-block h-3.5 w-3.5 rounded-sm" style={{ background: mau, opacity: hien[k] ? 0.75 : 0.3 }} />
                {chu}
              </button>
            ))}
        </div>
      )}
      {trangChu && <p className="mt-2 text-sm text-muted">{tx("Hình mô phỏng; kích thước, tốc độ, vùng khuất là số giả định để dựng hình.")}</p>}
      {!gon && !trangChu && (
        <p className="mt-2 text-sm text-muted">
          {tx("Hình mô phỏng tự sinh từ dữ liệu ({ten}); kích thước, tốc độ, vùng khuất là số giả định để dựng hình.", {
            ten: scene.status.toLowerCase(),
          })}{" "}
          {scene.moiTruong && !chiTrongHam(scene.moiTruong)
            ? tx(
                "Ở cảnh này Bạn khó nhìn không phải do vật che mà vì {ten}: vùng tím là chỗ BẠN không nhìn rõ (tính trong 40 m quanh Bạn), vòng tím: người, xe Bạn chưa nhìn thấy. Quãng nhìn là số giả định.",
                {
                  ten: viSao(scene.moiTruong, tx),
                },
              )
            : coVungDo
              ? tx(
                  "Vùng đỏ: vùng người lái {ten} không nhìn thấy (hai vùng chồng nhau thì đỏ đậm hơn); vùng tím: chỗ BẠN không nhìn thấy vì bị nhà, trụ, bồn cây, xe khác hoặc đỉnh dốc che (tính trong 40 m quanh Bạn); vòng đỏ: người, xe đang trong vùng mù; vòng tím: người, xe đang bị che khuất với Bạn. Vùng chỉ vẽ trên lòng đường, lề, vỉa hè – nơi người và xe có thể có mặt. Xe bật xi nhan: vùng mù bên rẽ đỏ đậm hơn.",
                  { ten: nguoiCoVung.map((a) => (lang === "vi" ? a.label.toLowerCase() : a.label)).join(tx(" và ")) },
                )
              : tx(
                  "Ở cảnh này tầm nhìn bị che bởi địa hình, công trình (núi, đỉnh dốc, trụ cầu, vách hầm…), không phải vùng mù của xe nên không vẽ vùng đỏ; vùng tím là chỗ BẠN không nhìn thấy vì bị che (trong 40 m quanh Bạn).",
                )}
          {coXeDai && (
            <>
              {" "}
              {tx(
                "Vùng cam: chỗ thân sau, rơ-moóc xe dài sắp quét qua khi rẽ – bánh sau đi vào phía trong cua, chỗ đầu xe không đi qua; vòng cam: người, xe đang đứng trong vùng đó.",
              )}
            </>
          )}
        </p>
      )}
    </div>
  );
}
