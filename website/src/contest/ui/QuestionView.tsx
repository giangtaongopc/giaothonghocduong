// Màn hình MỘT CÂU của học sinh trong chế độ thi đấu (kiểu Kahoot) – vẽ từ RoundView (hàm SQL contest_round_view).
// Dùng cho trận thật (giai đoạn 5) và cho "Xem trước đúng như học sinh sẽ thấy" ở dashboard.
// - 4 khối màu lớn, có HÌNH (▲ ◆ ● ■) để bạn mù màu vẫn phân biệt; chữ đạt tương phản WCAG AA.
// - Đồng hồ lớn, đổi màu 10 giây cuối; trạng thái gửi "Đang gửi… / Đã ghi nhận ✓".
// - Biệt danh mờ trên khung câu hỏi (hạn chế chụp đề phát tán).
// - Bố cục theo bề rộng KHUNG (container query) → xem trước khung điện thoại trên máy tính vẫn đúng như điện thoại.
// SECURITY: chỉ hiển thị những gì RoundView có (máy chủ đã ẩn đáp án trước khi câu đóng); chữ hiển thị dạng text.

import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, CircleCheck, CircleX, GripVertical, LoaderCircle, Play, X } from "lucide-react";
import type { ContestResponse, MediaRef, OptionItem, RoundView } from "../types";
import { PART_LABELS, type ContestPart } from "../types";
import { ROAD_VEHICLES, type RoadVehicleId } from "@/content/roadVehicles";
import { RouteScene } from "@/route/RouteScene";
import type { SceneArt } from "@/route/scene";
import { SignIcon } from "@/signs/SignIcon";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { VehicleSvg } from "@/vehicles3d/VehicleSvg";
import { YieldDiagram } from "@/yield/YieldDiagram";
import { answerFx } from "@/components/fx/answerFx";
import { playSound } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { withChoices } from "@/fx/voice";
import { ReadAloud } from "@/components/fx/ReadAloud";
import type { Scene as YieldSceneData } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import { useTx, type Tx } from "@/i18n/tx";
import { useLang } from "@/i18n";
import { useQuickText } from "./quickText";

export type SendState = "idle" | "sending" | "sent";

interface Props {
  view: RoundView;
  /** Giờ máy chủ hiện tại (ms) – đồng hồ trên màn hình chỉ để hiển thị. */
  nowMs: number;
  mediaUrl: (m: MediaRef) => string | undefined;
  watermark?: string;
  sendState?: SendState;
  /** Không truyền → chỉ xem (không bấm được). */
  onAnswer?: (r: ContestResponse) => void;
  /** Màn hình người điều khiển (chủ phòng không tham gia chơi): không hiện kết quả cá nhân, chỉ đáp án đúng. */
  spectator?: boolean;
  /** Hiện nút "Đọc to" (chỉ Chơi nhanh tự luyện một mình – phòng thi / phòng nhiều máy KHÔNG bật để tránh ồn). */
  readAloud?: boolean;
}

// ---------------------------------------------------------------------------------------------------------------
// 4 khối màu + hình
// ---------------------------------------------------------------------------------------------------------------
const BLOCKS = [
  { name: "đỏ, tam giác", bg: "bg-[#c62828]", text: "text-white", ring: "ring-[#c62828]", shape: "M12 3 22 20H2Z" },
  { name: "xanh dương, hình thoi", bg: "bg-[#1565c0]", text: "text-white", ring: "ring-[#1565c0]", shape: "M12 2 22 12 12 22 2 12Z" },
  { name: "vàng, hình tròn", bg: "bg-primary", text: "text-ink", ring: "ring-primary-dark", shape: "circle" },
  { name: "xanh lá, hình vuông", bg: "bg-[#2e7d32]", text: "text-white", ring: "ring-[#2e7d32]", shape: "M4 4h16v16H4Z" },
] as const;

export function BlockShape({ index, className = "size-7" }: { index: number; className?: string }) {
  const b = BLOCKS[index % 4];
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden fill="currentColor">
      {b.shape === "circle" ? <circle cx="12" cy="12" r="10" /> : <path d={b.shape} />}
    </svg>
  );
}

function ChoiceBlocks({ view, onAnswer, sendState }: { view: RoundView; onAnswer?: (r: ContestResponse) => void; sendState: SendState }) {
  const tx = useTx("choiNhanh");
  const options = view.options ?? [];
  const mine = view.my_answer?.response.choice;
  const closed = view.phase === "closed";
  const correct = closed ? view.answer?.choice : undefined;
  // Đáp án không có (xem trước của giáo viên – máy chủ không gửi đáp án) → không đánh dấu đúng / sai
  const graded = closed && correct !== undefined;
  const locked = !onAnswer || !!view.my_answer || sendState !== "idle" || view.phase !== "answering";
  return (
    <div className="grid grid-cols-2 gap-2 @md:gap-3" role="group" aria-label={tx("Các đáp án")}>
      {options.map((o, i) => {
        const b = BLOCKS[i % 4];
        const isMine = mine === o.id;
        const isRight = correct === o.id;
        const dim = graded && !isRight && !isMine;
        // Ô có ảnh (biển / xe): khung hẹp (điện thoại, chữ to trong trình duyệt Messenger/Zalo) → hình + ảnh ở hàng trên,
        // chữ xuống hàng dưới đủ bề ngang; không để chữ bị ép còn vài pixel rồi bẻ từng ký tự.
        const pic = isSign(o.sign) || isModel(o.vehicle);
        return (
          <button
            key={o.id}
            type="button"
            disabled={locked}
            onClick={() => onAnswer?.({ choice: o.id })}
            aria-pressed={isMine}
            aria-label={`${tx("Đáp án {x} ({mau})", { x: o.id.toUpperCase(), mau: tx(b.name) })}: ${o.text}${isRight ? tx(" – đáp án đúng") : ""}`}
            className={`relative flex min-h-20 items-center rounded-2xl px-3 py-3 ${pic ? "flex-wrap gap-2 @md:flex-nowrap @md:gap-3" : "gap-3"} text-left font-bold shadow-[0_4px_0_rgba(0,0,0,.25)] transition-transform @md:min-h-28 @md:px-4 @md:text-lg ${b.bg} ${b.text} ${
              isMine ? `ring-4 ring-offset-2 ${b.ring}` : ""
            } ${dim ? "opacity-40" : ""} ${!locked ? "motion-safe:active:translate-y-0.5" : ""} disabled:cursor-default`}
          >
            <BlockShape index={i} />
            <OptionPicture o={o} />
            <span className={`min-w-0 break-words ${pic ? "order-last basis-full @md:order-none @md:basis-auto @md:flex-1" : "flex-1"}`}>{o.text}</span>
            {closed && isRight && <CircleCheck className="ml-auto size-7 shrink-0 rounded-full bg-white text-safe-ink" aria-hidden />}
            {graded && isMine && !isRight && <CircleX className="ml-auto size-7 shrink-0 rounded-full bg-white text-danger-ink" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Chơi nhanh: phương án là biển / xe, cảnh vẽ bằng code (migration 043)
// ---------------------------------------------------------------------------------------------------------------
const isSign = (c: string | undefined): c is SignCode => !!c && c in QCVN41;
const MODELS = new Set<string>(ROAD_VEHICLES.map((v) => v.model));
const isModel = (m: string | undefined): m is RoadVehicleId => !!m && MODELS.has(m);
const QUICK_LABEL: Record<string, string> = {
  route_sign: "Ghép biển",
  sign_vehicle: "Ghép biển – ghép xe",
  yield_scene: "Xe nào đi trước",
  situation_3d: "Tình huống 3D",
};
// cảnh 3D tải riêng – câu khác không phải tải three.js
const QuickClip = lazy(() => import("@/situations/QuickClip"));

export function OptionPicture({ o }: { o: OptionItem }) {
  if (isSign(o.sign))
    return (
      <span className="grid shrink-0 place-items-center rounded-xl bg-white p-1">
        <SignIcon code={o.sign} size={56} />
      </span>
    );
  if (isModel(o.vehicle))
    return (
      <span className="grid w-20 shrink-0 place-items-center rounded-xl bg-white p-1 @md:w-28">
        <VehicleSvg id={o.vehicle} label={o.text} className="w-full" />
      </span>
    );
  return null;
}

function QuestionScene({ view }: { view: RoundView }) {
  const tx = useTx("choiNhanh");
  const sc = view.scene;
  if (!sc) return null;
  if (sc.type === "route") {
    // câu đã đóng: cắm biển đúng lên cột "?"
    const right = view.phase === "closed" ? view.options?.find((o) => o.id === view.answer?.choice)?.sign : undefined;
    return (
      <div className="mx-auto w-full max-w-2xl">
        <RouteScene art={sc.art as SceneArt} sign={isSign(right) ? right : null} label={tx("Cảnh đường – cột biển “?” bên phải đường")} />
      </div>
    );
  }
  if (sc.type === "situation") {
    const closed = view.phase === "closed";
    const safeText = closed ? view.options?.find((o) => o.id === view.answer?.choice)?.text : undefined;
    return (
      <div className="mx-auto grid w-full max-w-3xl gap-2">
        <Suspense
          fallback={
            <div className="grid aspect-[16/10] w-full place-items-center rounded-2xl bg-[#1F2A44] font-bold text-white">{tx("Đang dựng cảnh 3D…")}</div>
          }
        >
          <QuickClip situation={sc.situation} seed={sc.seed} closed={closed} title={sc.title} safeText={safeText} />
        </Suspense>
        <p className="rounded-2xl bg-cream p-3 text-sm @md:text-base">{sc.brief}</p>
      </div>
    );
  }
  if (sc.type === "sign")
    return isSign(sc.sign) ? (
      <div className="grid place-items-center rounded-2xl bg-cream p-4">
        <SignIcon code={sc.sign} size={170} />
      </div>
    ) : null;
  if (sc.type === "vehicle")
    return isModel(sc.vehicle) ? (
      <div className="mx-auto grid w-full max-w-md place-items-center rounded-2xl bg-cream p-4">
        <VehicleSvg id={sc.vehicle} label={sc.label} className="w-full" />
      </div>
    ) : null;
  return (
    <div className="mx-auto w-full max-w-xl">
      <YieldDiagram scene={sc.scene as YieldSceneData} className="w-full rounded-2xl" />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Sắp xếp thứ tự (kéo thả + nút lên / xuống)
// ---------------------------------------------------------------------------------------------------------------
function OrderInput({ view, onAnswer, sendState }: { view: RoundView; onAnswer?: (r: ContestResponse) => void; sendState: SendState }) {
  const tx = useTx("choiNhanh");
  const options = view.options ?? [];
  const submitted = view.my_answer?.response.order;
  const [order, setOrder] = useState<string[]>(() => submitted ?? options.map((o) => o.id));
  const [drag, setDrag] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const locked = !onAnswer || !!view.my_answer || sendState !== "idle" || view.phase !== "answering";
  const shown = submitted ?? order;
  const byId = new Map(options.map((o) => [o.id, o]));
  const levels = view.phase === "closed" ? view.answer?.levels : undefined;

  useEffect(() => {
    if (submitted) setOrder(submitted);
  }, [submitted]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setOrder(next);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!drag || !listRef.current) return;
    const items = [...listRef.current.querySelectorAll<HTMLElement>("[data-order-id]")];
    const from = order.indexOf(drag);
    const to = items.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (to >= 0 && to !== from) move(from, to);
  };

  return (
    <div className="grid gap-3">
      <p className="text-sm font-bold text-muted">{tx("Trên cùng = được đi trước nhất. Kéo thả hoặc dùng nút ▲ ▼.")}</p>
      <ol ref={listRef} className="grid gap-2" onPointerMove={onPointerMove} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
        {shown.map((id, i) => {
          const o = byId.get(id);
          const ok = levels ? i === 0 || (levels[shown[i - 1]] ?? 0) <= (levels[id] ?? 0) : null;
          return (
            <li
              key={id}
              data-order-id={id}
              className={`flex min-h-14 items-center gap-2 rounded-2xl border-2 bg-white px-2 ${
                ok === false ? "border-danger" : ok ? "border-safe" : drag === id ? "border-info shadow-lg" : "border-line"
              }`}
            >
              <span
                className={`grid size-11 shrink-0 touch-none place-items-center rounded-xl text-muted ${locked ? "" : "cursor-grab"}`}
                onPointerDown={(e) => {
                  if (locked) return;
                  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                  setDrag(id);
                }}
                aria-hidden
              >
                <GripVertical className="size-5" />
              </span>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft font-extrabold">{i + 1}</span>
              <span className="min-w-0 flex-1 py-2 font-bold break-words">{o?.text ?? id}</span>
              {levels && <span className="shrink-0 rounded-full bg-cream px-2 py-1 text-xs font-bold">{tx("Mức {n}", { n: levels[id] })}</span>}
              {!locked && (
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-xl border-2 border-line disabled:opacity-30"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                    aria-label={tx("Đưa “{x}” lên", { x: o?.text ?? "" })}
                  >
                    <ArrowUp className="size-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-xl border-2 border-line disabled:opacity-30"
                    disabled={i === shown.length - 1}
                    onClick={() => move(i, i + 1)}
                    aria-label={tx("Đưa “{x}” xuống", { x: o?.text ?? "" })}
                  >
                    <ArrowDown className="size-5" aria-hidden />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!locked && (
        <button type="button" onClick={() => onAnswer?.({ order })} className="min-h-14 rounded-full bg-ink px-6 text-lg font-bold text-white">
          {tx("Xác nhận thứ tự")}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Ghép xe – chức năng (mỗi xe chọn một ô bên phải)
// ---------------------------------------------------------------------------------------------------------------
function MatchInput({ view, onAnswer, sendState }: { view: RoundView; onAnswer?: (r: ContestResponse) => void; sendState: SendState }) {
  const tx = useTx("choiNhanh");
  const options = view.options ?? [];
  const left = options.filter((o) => o.side === "left");
  const right = options.filter((o) => o.side === "right");
  const submitted = view.my_answer?.response.pairs;
  const [pairs, setPairs] = useState<Record<string, string>>(submitted ?? {});
  const locked = !onAnswer || !!view.my_answer || sendState !== "idle" || view.phase !== "answering";
  const shown = submitted ?? pairs;
  const truth = view.phase === "closed" ? view.answer?.pairs : undefined;
  const complete = left.every((l) => shown[l.id]);
  return (
    <div className="grid gap-3">
      <ul className="grid gap-2">
        {left.map((l, i) => {
          const ok = truth ? truth[l.id] === shown[l.id] : null;
          return (
            <li
              key={l.id}
              className={`grid gap-2 rounded-2xl border-2 bg-white p-3 @lg:grid-cols-[1fr_1fr] @lg:items-center ${ok === false ? "border-danger" : ok ? "border-safe" : "border-line"}`}
            >
              <span className="flex items-center gap-2 font-bold">
                <BlockShape index={i} className="size-5 text-muted" />
                {l.text}
              </span>
              {/* Bấm chọn (nút lớn – dễ dùng trên điện thoại hơn danh sách thả xuống); mỗi xe một chức năng */}
              <div role="radiogroup" aria-label={tx("Ghép với “{x}”", { x: l.text })} className="flex flex-wrap gap-2 @lg:justify-end">
                {right.map((r) => {
                  const on = shown[l.id] === r.id;
                  const usedElsewhere = !on && Object.entries(shown).some(([k, v]) => k !== l.id && v === r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={locked}
                      onClick={() => setPairs({ ...pairs, [l.id]: r.id })}
                      className={`min-h-11 rounded-xl border-2 px-3 py-1.5 text-left text-sm font-bold ${
                        on ? "border-ink bg-primary text-ink" : usedElsewhere ? "border-line bg-cream/60 text-muted" : "border-line bg-white"
                      } disabled:cursor-default`}
                    >
                      {r.text}
                    </button>
                  );
                })}
              </div>
              {truth && ok === false && (
                <span className="text-sm text-danger-ink @lg:col-span-2">{tx("Đúng: {x}", { x: right.find((r) => r.id === truth[l.id])?.text ?? "" })}</span>
              )}
            </li>
          );
        })}
      </ul>
      {!locked && (
        <button
          type="button"
          disabled={!complete}
          onClick={() => onAnswer?.({ pairs })}
          className="min-h-14 rounded-full bg-ink px-6 text-lg font-bold text-white disabled:opacity-40"
        >
          {tx("Xác nhận cách ghép")}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Hình / video / biển 4 mảnh
// ---------------------------------------------------------------------------------------------------------------
function MediaBox({ media, url, phase }: { media: MediaRef; url?: string; phase: RoundView["phase"] }) {
  const tx = useTx("choiNhanh");
  const videoRef = useRef<HTMLVideoElement>(null);
  if (!url) return <div className="grid aspect-video w-full place-items-center rounded-2xl bg-cream text-muted">{tx("Đang tải hình…")}</div>;
  if (media.kind === "video") {
    return (
      <div className="relative">
        {/* Đọc đề: video tự phát 1 lần (tắt tiếng để trình duyệt cho tự phát); khi trả lời có nút xem lại – giờ vẫn chạy */}
        <video ref={videoRef} src={url} className="aspect-video w-full rounded-2xl bg-black object-contain" autoPlay muted playsInline preload="auto" />
        {phase !== "reading" && (
          <button
            type="button"
            onClick={() => {
              if (!videoRef.current) return;
              videoRef.current.currentTime = 0;
              void videoRef.current.play();
            }}
            className="absolute right-2 bottom-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/90 px-4 font-bold text-ink shadow"
          >
            <Play className="size-4" aria-hidden /> {tx("Xem lại")}
          </button>
        )}
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={tx("Hình của câu hỏi")}
      className="mx-auto max-h-[42vh] w-full rounded-2xl bg-white object-contain @3xl:max-h-[50vh]"
      draggable={false}
    />
  );
}

function PuzzleBox({ view, mediaUrl }: { view: RoundView; mediaUrl: (m: MediaRef) => string | undefined }) {
  const tx = useTx("choiNhanh");
  if (view.phase === "closed" && view.full_image) {
    return (
      <img src={mediaUrl(view.full_image)} alt={tx("Biển báo đầy đủ")} className="mx-auto aspect-square w-full max-w-sm rounded-2xl bg-white object-contain" />
    );
  }
  const open = new Map((view.tiles ?? []).map((t) => [t.pos, t.media]));
  return (
    <div
      className="mx-auto grid aspect-square w-full max-w-sm grid-cols-2 gap-1 rounded-2xl bg-ink p-1"
      aria-label={tx("Biển 4 mảnh – đã mở {n}/4 mảnh", { n: view.pieces_open ?? 0 })}
    >
      {[1, 2, 3, 4].map((pos) => {
        const m = open.get(pos);
        return m ? (
          <img key={pos} src={mediaUrl(m)} alt={tx("Mảnh {n}", { n: pos })} className="size-full rounded-lg bg-white object-cover" draggable={false} />
        ) : (
          <div key={pos} className="hazard-stripe grid size-full place-items-center rounded-lg" aria-hidden>
            <span className="grid size-12 place-items-center rounded-full bg-white text-2xl font-black text-ink">?</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Đồng hồ, kết quả, căn cứ
// ---------------------------------------------------------------------------------------------------------------
function Timer({ view, nowMs }: { view: RoundView; nowMs: number }) {
  const tx = useTx("choiNhanh");
  const reading = view.phase === "reading";
  const end = Date.parse(reading ? view.revealed_at : view.deadline_at);
  const start = Date.parse(reading ? view.read_at : view.revealed_at);
  const left = Math.max(0, Math.ceil((end - nowMs) / 1000));
  const frac = Math.min(1, Math.max(0, (end - nowMs) / Math.max(1, end - start)));
  const urgent = !reading && view.phase === "answering" && left <= 10;
  // 5 giây cuối: mỗi giây kêu "tít" một lần (tắt tiếng thì im)
  const lastTick = useRef<number | null>(null);
  useEffect(() => {
    if (view.phase !== "answering" || view.paused || view.my_answer || left > 5 || left < 1 || lastTick.current === left) return;
    lastTick.current = left;
    playSound("ui.tick");
  }, [left, view.phase, view.paused, view.my_answer]);
  if (view.phase === "closed" || view.phase === "voided") return null;
  return (
    <div
      className="grid gap-1"
      role="timer"
      aria-live="off"
      aria-label={reading ? tx("Đọc đề, còn {n} giây", { n: left }) : tx("Còn {n} giây để trả lời", { n: left })}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-muted">
          {reading ? tx("Đọc đề – đáp án hiện sau") : view.paused ? tx("Đang tạm dừng") : tx("Thời gian trả lời")}
        </span>
        <span
          className={`grid min-w-16 place-items-center rounded-2xl px-3 py-1 text-3xl font-black tabular-nums @md:text-4xl ${urgent ? "bg-danger text-white" : "bg-primary text-ink"}`}
        >
          {left}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${urgent ? "bg-danger" : "bg-ink"}`} style={{ width: `${frac * 100}%` }} />
      </div>
    </div>
  );
}

function BasisLine({ view }: { view: RoundView }) {
  const tx = useTx("choiNhanh");
  const b = view.basis;
  if (!b) return null;
  const parts = [
    b.document,
    b.article,
    b.clause,
    b.question_no_600 ? tx("câu {n} bộ 600 câu", { n: b.question_no_600 }) : null,
    b.sign_code ? tx("biển {so}", { so: b.sign_code }) : null,
  ].filter(Boolean);
  if (b.codes?.length)
    return (
      <p className="text-sm">
        <span className="font-bold">{tx("Căn cứ:")}</span> {b.codes.map((c) => c.label).join("; ")}
      </p>
    );
  if (parts.length === 0 && !b.excerpt) return null;
  return (
    <div className="text-sm">
      <p>
        <span className="font-bold">{tx("Căn cứ:")}</span> {parts.join(", ") || tx("kỹ năng an toàn")}
      </p>
      {b.excerpt && (
        <details className="mt-1">
          <summary className="cursor-pointer font-bold text-info">{tx("Xem trích đoạn")}</summary>
          <p className="mt-1 whitespace-pre-line rounded-xl bg-cream p-3">{b.excerpt}</p>
        </details>
      )}
    </div>
  );
}

/** Màn hình người điều khiển / máy chiếu (không chơi): chỉ báo đáp án đúng + giải thích – không có "bạn chưa trả lời". */
function AnswerPanel({ view }: { view: RoundView }) {
  const tx = useTx("choiNhanh");
  const right = view.options?.find((o) => o.id === view.answer?.choice);
  return (
    <section className="grid gap-2 rounded-2xl border-2 border-safe bg-safe-soft p-4" aria-live="polite">
      <p className="flex items-center gap-2 text-lg font-extrabold">
        <CircleCheck className="size-6 text-safe-ink" aria-hidden />
        {right ? tx("Đáp án đúng: {x}", { x: right.text }) : tx("Đã đóng câu")}
      </p>
      {view.explanation && <p className="leading-relaxed">{view.explanation}</p>}
      <BasisLine view={view} />
    </section>
  );
}

/** Hiệu ứng khi khung kết quả hiện (máy chủ đã chấm) – mỗi câu / lần làm một lần: đúng → ting + pháo giấy, sai → bụp + rung. */
const resultFxDone = new Set<string>();
function ResultPanel({ view }: { view: RoundView }) {
  const tx = useTx("choiNhanh");
  const r = view.result;
  const ref = useRef<HTMLElement>(null);
  const key = `${view.round_id}:${view.attempt}`;
  const good = !!r && r.answered && r.is_correct;
  useEffect(() => {
    if (!r || resultFxDone.has(key)) return;
    resultFxDone.add(key);
    if (r.answered) answerFx(good, ref.current);
    else playSound("ui.wrong");
  }, [r, key, good]);
  if (!r) return null;
  return (
    <section
      ref={ref}
      className={`grid gap-2 rounded-2xl border-2 p-4 ${good ? "border-safe bg-safe-soft" : "border-danger/40 bg-danger-soft"}`}
      aria-live="polite"
    >
      <p className="flex items-center gap-2 text-lg font-extrabold">
        {good ? <CircleCheck className="size-6 text-safe-ink" aria-hidden /> : <CircleX className="size-6 text-danger-ink" aria-hidden />}
        {!r.answered ? tx("Hết giờ – bạn chưa trả lời") : good ? tx("Chính xác!") : tx("Chưa đúng")}
        <span className="ml-auto rounded-full bg-white px-3 py-1 text-base tabular-nums">
          {r.answered && r.points === null ? tx("Chờ xếp hạng") : tx("+{p} điểm", { p: r.answered ? (r.points ?? 0) : 0 })}
        </span>
      </p>
      {r.answered && r.rank && <p className="text-sm font-bold">{tx("Hạng {n} trong lượt này", { n: r.rank })}</p>}
      {view.explanation && <p className="leading-relaxed">{view.explanation}</p>}
      <BasisLine view={view} />
    </section>
  );
}

function Watermark({ text }: { text: string }) {
  const style: CSSProperties = { transform: "rotate(-24deg)" };
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden>
      <div className="absolute -inset-1/2 grid grid-cols-3 content-around gap-y-20 text-center text-lg font-black text-ink/[0.07]" style={style}>
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i}>{text}</span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
/** Chữ để đọc: đề + các đáp án ĐANG HIỆN; đã đóng câu thì thêm đáp án đúng + giải thích (máy chủ đã công bố). */
function speechOf(view: RoundView, tx: Tx): string {
  const opts = view.phase === "answering" || view.phase === "closed" ? (view.options ?? []).map((o) => o.text) : [];
  const prompt = view.prompt ?? "";
  const parts = [opts.length ? withChoices(prompt, opts, tx("Đáp án {x}")) : prompt];
  if (view.phase === "closed") {
    const right = view.options?.find((o) => o.id === view.answer?.choice)?.text;
    if (right) parts.push(`${tx("Đáp án đúng: {x}", { x: right })}.`);
    if (view.explanation) parts.push(view.explanation);
  }
  return parts.join(" ");
}

export function QuestionView({ view: raw, nowMs, mediaUrl, watermark, sendState = "idle", onAnswer: send, spectator = false, readAloud = false }: Props) {
  const tx = useTx("choiNhanh");
  const lang = useLang();
  // nội dung câu do máy chủ gửi → thứ tiếng đang chọn (câu không có trong từ điển giữ tiếng Việt)
  const qt = useQuickText();
  const view = useMemo(() => qt.view(raw), [qt, raw]);
  // bấm trả lời là thao tác chạm → mở tiếng ngay lúc này (tiếng kết quả phát sau, khi máy chủ chấm xong)
  const onAnswer = send
    ? (r: ContestResponse) => {
        fxActivityStart();
        send(r);
      }
    : undefined;
  let answerArea: ReactNode = null;
  if (view.phase === "reading") {
    answerArea = <p className="rounded-2xl bg-cream p-4 text-center font-bold text-muted">{tx("Đọc kỹ đề – các đáp án sắp hiện.")}</p>;
  } else if (view.phase === "answering" || view.phase === "closed") {
    answerArea =
      view.kind === "priority_order" ? (
        <OrderInput view={view} onAnswer={onAnswer} sendState={sendState} />
      ) : view.kind === "priority_match" ? (
        <MatchInput view={view} onAnswer={onAnswer} sendState={sendState} />
      ) : (
        <ChoiceBlocks view={view} onAnswer={onAnswer} sendState={sendState} />
      );
  }
  const options: OptionItem[] = view.options ?? [];
  return (
    <article className="@container relative isolate grid gap-3 overflow-hidden rounded-3xl bg-white p-3 @md:gap-4 @md:p-5" aria-label={tx("Câu hỏi thi đấu")}>
      {watermark && <Watermark text={watermark} />}
      <header className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <span className="rounded-full bg-ink px-3 py-1 text-white">
          {tx(QUICK_LABEL[view.kind] ?? PART_LABELS[view.part as ContestPart] ?? `Phần ${view.part}`)}
        </span>
        <span className="rounded-full bg-cream px-3 py-1">{tx("Câu {n}", { n: view.position })}</span>
        {view.attempt > 1 && <span className="rounded-full bg-primary-soft px-3 py-1">{tx("Làm lại lần {n}", { n: view.attempt })}</span>}
      </header>
      {view.phase === "voided" ? (
        <p className="rounded-2xl bg-cream p-6 text-center font-bold">{tx("Thầy cô đã cho làm lại câu này – chờ câu mới…")}</p>
      ) : (
        <>
          <Timer view={view} nowMs={nowMs} />
          {readAloud ? (
            <div className="flex items-start gap-2">
              <h2 className="flex-1 text-xl leading-snug font-extrabold @md:text-2xl @3xl:text-3xl">{view.prompt}</h2>
              <ReadAloud compact lang={lang} text={() => speechOf(view, tx)} />
            </div>
          ) : (
            <h2 className="text-xl leading-snug font-extrabold @md:text-2xl @3xl:text-3xl">{view.prompt}</h2>
          )}
          {view.kind === "sign_puzzle" ? (
            <PuzzleBox view={view} mediaUrl={mediaUrl} />
          ) : view.scene ? (
            <QuestionScene view={view} />
          ) : view.media ? (
            <MediaBox media={view.media} url={mediaUrl(view.media)} phase={view.phase} />
          ) : null}
          {answerArea}
          {view.my_answer && view.phase !== "closed" && (
            <p className="flex items-center justify-center gap-2 rounded-full bg-safe-soft px-4 py-3 font-bold text-safe-ink" aria-live="polite">
              <Check className="size-5" aria-hidden /> {tx("Đã ghi nhận ✓ – chờ hết giờ để xem kết quả")}
            </p>
          )}
          {!view.my_answer && sendState === "sending" && (
            <p className="flex items-center justify-center gap-2 rounded-full bg-cream px-4 py-3 font-bold" aria-live="polite">
              <LoaderCircle className="size-5 animate-spin" aria-hidden /> {tx("Đang gửi…")}
            </p>
          )}
          {view.phase === "closed" && (spectator ? <AnswerPanel view={view} /> : <ResultPanel view={view} />)}
          {view.phase === "closed" && options.length === 0 && view.kind !== "priority_order" && view.kind !== "priority_match" && (
            <p className="flex items-center gap-2 text-muted">
              <X className="size-4" aria-hidden /> {tx("Câu này chưa có lựa chọn.")}
            </p>
          )}
        </>
      )}
    </article>
  );
}
