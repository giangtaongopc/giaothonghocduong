// "Xem trước đúng như học sinh sẽ thấy" (đặc tả mục 9.2): chạy thử một câu theo đúng dòng thời gian của trận
// (đọc đề → trả lời → đóng câu) trong khung ĐIỆN THOẠI hoặc MÁY TÍNH. Màn hình dựng bằng buildRoundView – bản sao
// của hàm SQL contest_round_view (test so khớp từng trường) – nên ẩn / hiện đáp án đúng như máy học sinh.

import { useEffect, useMemo, useState } from "react";
import { FastForward, Monitor, Pause, Play, RotateCcw, SkipForward, Smartphone } from "lucide-react";
import { buildRoundView, GRACE_MS, type ViewAnswer, type ViewItem } from "../roundView";
import { isCorrect, speedPoints } from "../scoring";
import type { ContestResponse, ItemPayload } from "../types";
import { QuestionView } from "./QuestionView";
import { useMediaUrls } from "./useMediaUrls";
import { useTx } from "@/i18n/tx";

type Device = "phone" | "desktop";

/** Thứ tự mở 4 mảnh khi xem trước: mảnh đặc trưng (nếu có) mở sau cùng, các mảnh khác theo thứ tự. */
function previewPieceOrder(keyTile: number | null | undefined): number[] {
  const base = [1, 2, 3, 4];
  return keyTile ? [...base.filter((p) => p !== keyTile), keyTile] : base;
}

export function PreviewPanel({ payload, watermark = "Biệt danh học sinh" }: { payload: ItemPayload; watermark?: string }) {
  const tx = useTx("thiDauGv");
  const [device, setDevice] = useState<Device>("phone");
  const [t0, setT0] = useState(() => Date.now());
  const [frozenAt, setFrozenAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [mine, setMine] = useState<ViewAnswer | null>(null);

  useEffect(() => {
    if (frozenAt !== null) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [frozenAt]);

  const shownNow = frozenAt ?? now;
  const item: ViewItem = useMemo(
    () => ({
      id: "xem-truoc",
      part: payload.part,
      position: 1,
      kind: payload.kind,
      scoring: payload.scoring,
      content: payload.content,
      answer: payload.answer,
      explanation: payload.explanation,
      basis: payload.basis,
      answer_sec: payload.answer_sec,
      max_points: payload.max_points,
      piece_sec: payload.piece_sec,
    }),
    [payload],
  );
  const round = useMemo(() => {
    const revealed = t0 + payload.read_sec * 1000;
    return {
      id: "xem-truoc",
      attempt: 1,
      read_at: new Date(t0).toISOString(),
      revealed_at: new Date(revealed).toISOString(),
      deadline_at: new Date(revealed + payload.answer_sec * 1000).toISOString(),
      piece_order: payload.kind === "sign_puzzle" ? previewPieceOrder(payload.content.key_tile) : null,
      per_seat: true,
    };
  }, [t0, payload]);
  const built = buildRoundView(item, round, shownNow, mine);
  // Giáo viên xem trước: không có đáp án → không chấm, không hiện kết quả (chỉ báo đã ghi nhận)
  const view = payload.answer_hidden ? { ...built, result: undefined } : built;

  const media = [payload.content.media, payload.content.full_image, ...(payload.content.tiles ?? [])];
  const { url, error } = useMediaUrls(media);

  const restart = () => {
    setMine(null);
    setFrozenAt(null);
    setT0(Date.now());
    setNow(Date.now());
  };
  /** Dời mốc bắt đầu để "lúc này" rơi vào thời điểm mong muốn của lượt. */
  const jumpTo = (msFromStart: number) => {
    const n = frozenAt ?? Date.now();
    setT0(n - msFromStart);
    setNow(n);
  };
  const answer = (response: ContestResponse) => {
    const elapsed = Math.max(0, shownNow - Date.parse(round.revealed_at));
    const correct = isCorrect(payload.kind, payload.answer, response);
    setMine({
      response,
      received_at: new Date(shownNow).toISOString(),
      elapsed_ms: elapsed,
      is_correct: correct,
      // Câu 40–30–20–10: điểm chốt khi cả phòng đã trả lời → xem trước hiện "chờ xếp hạng"
      points: payload.scoring === "rank" ? null : speedPoints(correct, payload.max_points, payload.min_points, payload.answer_sec, elapsed),
      rank: null,
    });
  };

  const btn = "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-3 text-sm font-bold hover:bg-cream";
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={tx("Khung xem")} className="inline-flex rounded-full bg-cream p-1">
          {(
            [
              ["phone", tx("Điện thoại"), Smartphone],
              ["desktop", tx("Máy tính"), Monitor],
            ] as const
          ).map(([d, label, Icon]) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${device === d ? "bg-white shadow" : "text-muted"}`}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
        <button type="button" className={btn} onClick={restart}>
          <RotateCcw className="size-4" aria-hidden /> {tx("Chạy lại")}
        </button>
        <button type="button" className={btn} onClick={() => jumpTo(payload.read_sec * 1000)} disabled={view.phase !== "reading"}>
          <SkipForward className="size-4" aria-hidden /> {tx("Bỏ qua đọc đề")}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => jumpTo((payload.read_sec + payload.answer_sec) * 1000 + GRACE_MS + 50)}
          disabled={view.phase === "closed"}
        >
          <FastForward className="size-4" aria-hidden /> {tx("Tới lúc hết giờ")}
        </button>
        <button type="button" className={btn} onClick={() => setFrozenAt(frozenAt === null ? Date.now() : null)} disabled={view.phase === "closed"}>
          {frozenAt === null ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {frozenAt === null ? tx("Dừng hình") : tx("Chạy tiếp")}
        </button>
      </div>
      {error && <p className="text-sm text-danger-ink">{tx("Không tải được hình / video: {error}", { error: tx(error) })}</p>}
      <div
        className={
          device === "phone"
            ? "mx-auto w-[375px] max-w-full rounded-[2.5rem] border-[10px] border-ink bg-ink p-1 shadow-xl"
            : "w-full rounded-3xl border-2 border-line"
        }
      >
        <div className={device === "phone" ? "max-h-[740px] overflow-y-auto rounded-[1.8rem] bg-cream" : "bg-cream p-2"}>
          {/* key: dựng lại khi chạy lại để ô sắp xếp / ghép trở về ban đầu */}
          <QuestionView key={t0} view={view} nowMs={shownNow} mediaUrl={url} watermark={tx(watermark)} onAnswer={answer} />
        </div>
      </div>
      {payload.answer_hidden && (
        <p className="rounded-2xl bg-info-soft p-3 text-center text-sm font-bold">
          {view.phase === "closed" ? (mine ? tx("Đã ghi nhận câu trả lời. ") : tx("Hết giờ. ")) : ""}
          {tx("Đáp án đúng và lời giải thích không gửi tới tài khoản giáo viên trước trận – học sinh thấy khi câu đóng.")}
        </p>
      )}
      <p className="text-center text-sm text-muted">
        {tx("Xem trước dùng đúng dữ liệu học sinh nhận theo từng pha. Biệt danh mờ là ví dụ; trong trận là biệt danh của chính học sinh.")}
      </p>
    </div>
  );
}
