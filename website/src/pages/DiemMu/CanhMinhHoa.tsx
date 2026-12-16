// Cảnh minh hoạ BM001 (xe máy tránh ô tô đỗ, không quan sát sau): khung trình diễn vừa một màn hình, chia 6:4 trên màn rộng.
// Hai cách làm (sai / đúng) chạy trên cùng dòng thời gian src/diemMu/canh/bm001.ts; xem bằng 3D (tải lười) hoặc 2D nhìn từ trên.
// Số đo trong cảnh là giả định để dựng hình – ghi rõ trên trang.
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleCheck, CircleX, Pause, Play, RotateCcw } from "lucide-react";
import { DUONG, GOC, quyDao, sXeNen, thoiLuong, trangThai, XE_DO, XE_NEN, type CheDo, type TrangThai } from "@/diemMu/canh/bm001";
import { cacBuoc, getTinhHuong } from "@/diemMu/data";
import type { GocMay } from "./CanhMinhHoa3D";

// memo: cảnh 3D tự đọc đồng hồ trong vòng vẽ, không vẽ lại theo React mỗi khung hình
const Canh3D = lazy(() => import("./CanhMinhHoa3D").then((m) => ({ default: memo(m.CanhMinhHoa3D) })));

const GOC_MAY: { id: GocMay; ten: string }[] = [
  { id: "toan-canh", ten: "Toàn cảnh" },
  { id: "tren-cao", ten: "Từ trên cao" },
  { id: "tai-xe", ten: "Mắt tài xế ô tô sau" },
  { id: "tu-do", ten: "Xoay tự do" },
];

const tab = (on: boolean) =>
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 font-bold transition-colors " +
  (on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-primary");

export function CanhMinhHoa() {
  const [cd, setCd] = useState<CheDo>("sai");
  const [che3d, setChe3d] = useState(true);
  const [goc, setGoc] = useState<GocMay>("toan-canh");
  const [t, setT] = useState(0);
  const [chay, setChay] = useState(false);
  const [perf, setPerf] = useState<{ fps: number; calls: number } | null>(null);
  const T = thoiLuong(cd);
  // Một đồng hồ chung: thời điểm = mốc + thời gian thật đã trôi khi đang chạy. 3D và 2D cùng đọc nên luôn khớp nhau.
  const dongHo = useRef({ moc: 0, batDau: 0, chay: false, T });
  dongHo.current.T = T;
  const layT = useCallback(() => {
    const c = dongHo.current;
    return c.chay ? Math.min(c.T, c.moc + (performance.now() - c.batDau) / 1000) : c.moc;
  }, []);
  const datT = useCallback((v: number, ch: boolean) => {
    const c = dongHo.current;
    c.moc = v;
    c.batDau = performance.now();
    c.chay = ch;
    setT(v);
    setChay(ch);
  }, []);
  const onPerf = useCallback((fps: number, calls: number) => setPerf({ fps, calls }), []);

  // cập nhật chữ, thanh trượt, hình 2D theo đồng hồ
  useEffect(() => {
    if (!chay) return;
    let raf = 0;
    const step = () => {
      const v = layT();
      if (v >= dongHo.current.T) {
        datT(dongHo.current.T, false);
        return;
      }
      setT(v);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [chay, layT, datT]);

  const doiCheDo = (c: CheDo) => {
    setCd(c);
    dongHo.current.T = thoiLuong(c);
    datT(0, true);
  };
  const st = trangThai(cd, t);

  return (
    <div className="grid gap-4 lg:grid-cols-[6fr_4fr]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="flex gap-2" role="group" aria-label="Cách xử lý">
            <button type="button" aria-pressed={cd === "sai"} onClick={() => doiCheDo("sai")} className={tab(cd === "sai")}>
              <CircleX className="size-5" aria-hidden /> Cách sai
            </button>
            <button type="button" aria-pressed={cd === "dung"} onClick={() => doiCheDo("dung")} className={tab(cd === "dung")}>
              <CircleCheck className="size-5" aria-hidden /> Cách đúng
            </button>
          </div>
          <div className="ml-auto flex gap-2" role="group" aria-label="Kiểu hình">
            <button type="button" aria-pressed={che3d} onClick={() => setChe3d(true)} className={tab(che3d)}>
              3D
            </button>
            <button type="button" aria-pressed={!che3d} onClick={() => setChe3d(false)} className={tab(!che3d)}>
              2D
            </button>
          </div>
        </div>

        <div className="relative h-[min(60vh,540px)] min-h-[320px] overflow-hidden rounded-2xl border-2 border-line bg-[#CFE8F5]">
          {che3d ? (
            <Suspense fallback={<p className="p-4 text-muted">Đang tải cảnh 3D…</p>}>
              <Canh3D cd={cd} goc={goc} layT={layT} onPerf={onPerf} />
            </Suspense>
          ) : (
            <Canh2D cd={cd} st={st} />
          )}
          <p
            aria-live="polite"
            className={
              "pointer-events-none absolute inset-x-2 top-2 rounded-xl px-3 py-2 text-[15px] leading-snug font-bold shadow sm:inset-x-auto sm:left-2 sm:max-w-[70%] " +
              (st.nguyHiem ? "bg-danger text-white" : "bg-white/95 text-ink")
            }
          >
            {st.loi}
          </p>
          {che3d && perf && (
            <span
              className="pointer-events-none absolute top-2 right-2 rounded-lg bg-ink/80 px-2 py-1 text-xs font-bold text-white tabular-nums"
              title="Số khung hình mỗi giây · số lệnh vẽ mỗi khung"
            >
              {perf.fps} FPS · {perf.calls} lệnh vẽ
            </span>
          )}
          {che3d && (
            <div className="absolute inset-x-2 bottom-2 flex flex-wrap gap-1.5" role="group" aria-label="Góc máy quay">
              {GOC_MAY.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={goc === g.id}
                  onClick={() => setGoc(g.id)}
                  className={
                    "min-h-9 rounded-full px-3 text-sm font-bold shadow " + (goc === g.id ? "bg-ink text-white" : "bg-white/95 text-ink hover:bg-cream")
                  }
                >
                  {g.ten}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => (t >= T ? datT(0, true) : datT(layT(), !chay))} className={tab(false)}>
            {chay ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />} {chay ? "Tạm dừng" : "Chạy"}
          </button>
          <button type="button" onClick={() => datT(0, false)} className={tab(false)}>
            <RotateCcw className="size-5" aria-hidden /> Làm lại
          </button>
          <input
            type="range"
            min={0}
            max={T}
            step={0.02}
            value={t}
            onChange={(e) => datT(Number(e.target.value), false)}
            aria-label="Thời điểm trong tình huống"
            className="min-w-40 flex-1"
          />
          <span className="w-14 text-right font-bold tabular-nums">{t.toFixed(1)} s</span>
        </div>
      </div>

      <BangBen cd={cd} st={st} />
    </div>
  );
}

function BangBen({ cd, st }: { cd: CheDo; st: TrangThai }) {
  const th = getTinhHuong("BM001");
  const buoc = useMemo(() => (th ? cacBuoc(th) : []), [th]);
  const kmh = (v: number) => Math.round(v * 3.6);
  return (
    <aside className="space-y-3">
      {cd === "dung" ? (
        <section className="rounded-2xl border-2 border-safe/40 bg-[#EAF7EE] p-4">
          <h3 className="font-bold text-safe">Cách đúng – làm theo thứ tự</h3>
          <ol className="mt-2 space-y-1.5">
            {buoc.map((b, i) => (
              <li key={b.ma} className={"flex gap-2 rounded-xl px-2 py-1 " + (st.buoc === i ? "bg-white font-bold shadow-sm" : "")}>
                <span className={"grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold " + (st.buoc === i ? "bg-primary" : "bg-white")}>
                  {i + 1}
                </span>
                <span className="leading-snug">{b.mo_ta}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="rounded-2xl border-2 border-danger/40 bg-[#FBECEC] p-4">
          <h3 className="font-bold text-danger">Cách sai – người lái đã bỏ qua</h3>
          <ul className="mt-2 space-y-1.5">
            {buoc.map((b) => (
              <li key={b.ma} className="flex gap-2 leading-snug">
                <CircleX className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden /> {b.mo_ta}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border-2 border-line bg-white p-2">
          <div className="text-xs text-muted">Xe máy</div>
          <div className="text-lg font-bold tabular-nums">{kmh(st.xeMay.v)} km/h</div>
        </div>
        <div className="rounded-xl border-2 border-line bg-white p-2">
          <div className="text-xs text-muted">Ô tô phía sau</div>
          <div className="text-lg font-bold tabular-nums">{kmh(st.oTo.v)} km/h</div>
        </div>
        <div className={"rounded-xl border-2 p-2 " + (st.nguyHiem ? "border-danger bg-[#FBECEC]" : "border-line bg-white")}>
          <div className="text-xs text-muted">Ô tô cách xe máy</div>
          <div className="text-lg font-bold tabular-nums">{st.khoangHo === null ? "khác làn" : `${Math.max(0, st.khoangHo).toFixed(1)} m`}</div>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-line bg-white p-4 text-[15px]">
        <h3 className="font-bold">Chú thích</h3>
        <ul className="mt-2 space-y-1.5">
          <li className="flex items-center gap-2">
            <span className="size-4 shrink-0 rounded bg-[#2F80ED]/50" /> Vùng nhìn thấy qua gương chiếu hậu
          </li>
          <li className="flex items-center gap-2">
            <span className="size-4 shrink-0 rounded bg-[#E11D48]/50" /> Vùng mù bên trái: gương không thấy, mắt nhìn phía trước cũng không thấy
          </li>
          <li className="flex items-center gap-2">
            <span className="size-4 shrink-0 rounded bg-[#22C55E]/60" /> Đang ngoảnh đầu kiểm tra vùng mù
          </li>
          <li className="flex items-center gap-2">
            <span className="w-4 shrink-0 border-t-[3px] border-dashed border-[#F59E0B]" />
            <span className="w-4 shrink-0 border-t-[3px] border-dashed border-[#2563EB]" /> Quỹ đạo xe máy / ô tô phía sau
          </li>
        </ul>
        <p className="mt-2 text-sm text-muted">
          Hình minh hoạ. Bề rộng làn, tốc độ và góc nhìn của gương là số giả định để dựng hình, chưa phải số đo. Ô tô trong cảnh đỗ hợp lệ hay không tuỳ hiện
          trường thực tế.
        </p>
      </section>
    </aside>
  );
}

// ───────────── 2D nhìn từ trên (đường nằm ngang, đi sang phải; bên phải người lái ở phía dưới hình) ─────────────
function quat(sx: number, x: number, a0: number, a1: number, r: number, goc: [number, number] = [0, 0]) {
  const n = 16;
  const ax = sx - goc[1];
  const ay = x + goc[0];
  const pts: string[] = [`${ax},${ay}`];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    // a tính từ hướng thẳng ra sau, dương = sang trái (lên trên hình)
    pts.push(`${ax - Math.cos(a) * r},${ay - Math.sin(a) * r}`);
  }
  return pts.join(" ");
}

function XeHop({
  s,
  x,
  dai,
  rong,
  mau,
  lech = 0,
  phanh = false,
  chu,
}: {
  s: number;
  x: number;
  dai: number;
  rong: number;
  mau: string;
  lech?: number;
  phanh?: boolean;
  chu?: string;
}) {
  return (
    <g transform={`translate(${s} ${x})`}>
      <g transform={`rotate(${(-lech * 180) / Math.PI})`}>
        <rect x={-dai / 2} y={-rong / 2} width={dai} height={rong} rx={rong * 0.25} fill={mau} stroke="#1F2937" strokeWidth={0.06} />
        {dai > 3 && <rect x={dai * 0.05} y={-rong * 0.38} width={dai * 0.22} height={rong * 0.76} rx={0.1} fill="#DDE7F0" opacity={0.85} />}
        {phanh && (
          <>
            <rect x={-dai / 2 - 0.15} y={-rong / 2 + 0.1} width={0.2} height={0.4} fill="#FF1A1A" />
            <rect x={-dai / 2 - 0.15} y={rong / 2 - 0.5} width={0.2} height={0.4} fill="#FF1A1A" />
          </>
        )}
      </g>
      {chu && (
        <text
          x={0}
          y={-rong / 2 - 0.45}
          textAnchor="middle"
          fontSize={0.95}
          fontWeight={700}
          fill="#1F2937"
          stroke="#fff"
          strokeWidth={0.25}
          paintOrder="stroke"
        >
          {chu}
        </text>
      )}
    </g>
  );
}

const MAU_MAI = ["#E9B8A3", "#BFD8D2", "#F6E7C1", "#D7C3E8", "#C9DFA8", "#F2C2C2", "#AED6E8"];

function Canh2D({ cd, st }: { cd: CheDo; st: TrangThai }) {
  const m = st.xeMay;
  const o = st.oTo;
  const s0 = m.s - 15;
  const W = 36;
  const le = DUONG.le;
  const vh = DUONG.viaHe;
  const q = useMemo(() => quyDao(cd), [cd]);
  const nhay = st.t % 0.66 < 0.33;
  const nha: { s: number; rong: number; mau: string; mau2: string }[] = [];
  for (let i = Math.floor(s0 / 5) - 1; i * 5 < s0 + W; i++) {
    const k = ((i % 7) + 7) % 7;
    nha.push({ s: i * 5, rong: 5, mau: MAU_MAI[k], mau2: MAU_MAI[(k + 3) % 7] });
  }
  const dashes: number[] = [];
  for (let s = Math.floor(s0 / 9) * 9; s < s0 + W; s += 9) dashes.push(s);
  return (
    <svg
      viewBox={`${s0} ${-(le + vh + 5)} ${W} ${2 * (le + vh + 5)}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Hình nhìn từ trên: xe máy tránh ô tô đỗ sát lề, ô tô đang tới phía sau"
      className="h-full w-full bg-[#E8DCC6]"
    >
      {/* dãy nhà phố hai bên (mặt bằng mái) */}
      {nha.map((n) => (
        <g key={n.s}>
          <rect x={n.s} y={-(le + vh + 6)} width={n.rong - 0.2} height={6} fill={n.mau} stroke="#9C8F78" strokeWidth={0.06} />
          <rect x={n.s} y={le + vh} width={n.rong - 0.2} height={6} fill={n.mau2} stroke="#9C8F78" strokeWidth={0.06} />
        </g>
      ))}
      <rect x={s0} y={-(le + vh)} width={W} height={vh} fill="#CFC6B4" />
      <rect x={s0} y={le} width={W} height={vh} fill="#CFC6B4" />
      <rect x={s0} y={-le} width={W} height={2 * le} fill="#5B6068" />
      <line x1={s0} x2={s0 + W} y1={-0.12} y2={-0.12} stroke="#F2C200" strokeWidth={0.14} />
      <line x1={s0} x2={s0 + W} y1={0.12} y2={0.12} stroke="#F2C200" strokeWidth={0.14} />
      {dashes.map((s) => (
        <g key={s}>
          <line x1={s} x2={s + 3} y1={DUONG.lan} y2={DUONG.lan} stroke="#fff" strokeWidth={0.14} />
          <line x1={s} x2={s + 3} y1={-DUONG.lan} y2={-DUONG.lan} stroke="#fff" strokeWidth={0.14} />
        </g>
      ))}
      <text x={s0 + 1} y={le + vh - 1} fontSize={1.1} fill="#6B6152">
        Vỉa hè
      </text>
      <text x={s0 + 1} y={-0.9} fontSize={1} fill="#E5E7EB">
        ← Chiều ngược lại
      </text>
      <text x={s0 + 1} y={1.6} fontSize={1} fill="#E5E7EB">
        Chiều đi của xe máy →
      </text>

      <polyline points={q.xeMay.map(([s, x]) => `${s},${x}`).join(" ")} fill="none" stroke="#F59E0B" strokeWidth={0.18} strokeDasharray="0.8 0.5" />
      <polyline points={q.oTo.map(([s, x]) => `${s},${x}`).join(" ")} fill="none" stroke="#2563EB" strokeWidth={0.18} strokeDasharray="0.8 0.5" />

      <g transform={`rotate(${(-m.lech * 180) / Math.PI} ${m.s} ${m.x})`}>
        <polygon
          points={quat(m.s, m.x, GOC.guongTam - GOC.guongNua, GOC.guongTam + GOC.guongNua, GOC.guongDai, [-0.38, -0.3])}
          fill="#2F80ED"
          opacity={m.nhin === "guong" ? 0.45 : 0.18}
        />
        <polygon
          points={quat(m.s, m.x, -GOC.guongTam - GOC.guongNua, -GOC.guongTam + GOC.guongNua, GOC.guongDai, [0.38, -0.3])}
          fill="#2F80ED"
          opacity={m.nhin === "guong" ? 0.3 : 0.12}
        />
        <polygon
          points={quat(m.s, m.x, GOC.muTu, GOC.muDen, GOC.muDai)}
          fill={m.nhin === "ngoanh" ? "#22C55E" : "#E11D48"}
          opacity={m.nhin === "ngoanh" ? 0.5 : st.nguyHiem ? 0.6 : 0.35}
        />
      </g>

      {XE_NEN.map((x) => {
        const s = sXeNen(x, st.t);
        if (s < s0 - 5 || s > s0 + W + 5) return null;
        const oto = x.loai === "oto";
        return <XeHop key={x.id} s={s} x={x.x} dai={oto ? 4.6 : 1.9} rong={oto ? 1.8 : 0.7} mau={x.mau} lech={x.chieu < 0 ? Math.PI : 0} />;
      })}

      <XeHop s={(XE_DO.s0 + XE_DO.s1) / 2} x={XE_DO.x} dai={4.6} rong={1.8} mau="#C0392B" chu="Ô tô đang đỗ" />
      <XeHop s={o.s} x={o.x} dai={4.6} rong={1.8} mau="#2563EB" phanh={o.phanh} chu={o.phanh ? "Phanh gấp!" : "Ô tô phía sau"} />
      <XeHop s={m.s} x={m.x} dai={1.9} rong={0.7} mau="#F59E0B" lech={m.lech} phanh={m.phanh} chu="Xe máy" />
      {m.xiNhan && nhay && (
        <>
          <circle cx={m.s + 0.8} cy={m.x + (m.xiNhan === "trai" ? -0.45 : 0.45)} r={0.25} fill="#FFA000" />
          <circle cx={m.s - 0.85} cy={m.x + (m.xiNhan === "trai" ? -0.45 : 0.45)} r={0.25} fill="#FFA000" />
        </>
      )}
    </svg>
  );
}
