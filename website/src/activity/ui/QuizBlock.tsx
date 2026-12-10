// Câu hỏi nhanh trong bài viết: đề + lựa chọn lấy từ kho câu hỏi ĐÃ DUYỆT có căn cứ (máy chủ không gửi đáp án theo đề);
// bấm chọn → máy chủ chấm (activity_quiz_check) và trả lời giải. GĐ4 thêm điểm theo luật "lần đầu đúng trong ngày".
import { useState } from "react";
import { CircleCheck, CircleX, CircleHelp } from "lucide-react";
import { checkQuiz, type PubQuiz } from "../publicApi";
import { answerQuiz, type QuizResult } from "../interactApi";
import { useTx } from "@/i18n/tx";

export function QuizBlock({ slug, id, q }: { slug: string; id: string; q: PubQuiz }) {
  const tx = useTx("hoatDong");
  const [picked, setPicked] = useState<string | null>(null);
  const [res, setRes] = useState<(Partial<QuizResult> & { correct: boolean; answer: string; explanation?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const pick = async (choice: string) => {
    if (res || busy) return;
    setPicked(choice);
    setBusy(true);
    setErr(null);
    try {
      // có đăng nhập: chấm + cộng điểm (lần đầu đúng trong ngày); máy chủ chưa cập nhật (061) → chỉ chấm
      setRes(await answerQuiz(slug, id, choice).catch(() => checkQuiz(slug, id, choice)));
    } catch {
      setErr(tx("Chưa chấm được – kiểm tra mạng rồi bấm lại."));
      setPicked(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="not-prose my-8 rounded-3xl border-2 border-primary bg-primary-soft p-4 md:p-6" aria-label={tx("Câu hỏi nhanh")}>
      <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-0.5 text-sm font-extrabold">
        <CircleHelp className="size-4" aria-hidden /> {tx("Câu hỏi nhanh")}
      </p>
      <p className="text-lg font-bold leading-snug">{q.prompt}</p>
      {q.media?.kind === "image" && (
        <img
          src={q.media.src}
          alt={q.media.title ?? tx("Hình của câu hỏi")}
          width={q.media.width}
          height={q.media.height}
          loading="lazy"
          className="mt-3 h-auto w-full rounded-2xl bg-white"
        />
      )}
      {q.media?.kind === "video" && (
        // không tự phát, không có tiếng tự bật
        <video
          src={q.media.src}
          controls
          preload="metadata"
          playsInline
          className="mt-3 w-full rounded-2xl bg-ink"
          aria-label={q.media.title ?? tx("Video của câu hỏi")}
        />
      )}
      <ul className="mt-3 grid gap-2">
        {q.options.map((o) => {
          const isAns = res?.answer === o.id;
          const isPick = picked === o.id;
          const tone = !res
            ? "border-ink bg-white hover:bg-cream"
            : isAns
              ? "border-safe-ink bg-safe-soft"
              : isPick
                ? "border-danger-ink bg-danger-soft"
                : "border-line bg-white opacity-70";
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={!!res || busy}
                aria-pressed={isPick}
                onClick={() => void pick(o.id)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left font-semibold ${tone}`}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-extrabold uppercase text-white">{o.id}</span>
                <span className="flex-1">{o.text}</span>
                {res && isAns && <CircleCheck className="size-6 text-safe-ink" aria-label={tx("Đáp án đúng")} />}
                {res && isPick && !isAns && <CircleX className="size-6 text-danger-ink" aria-label={tx("Em chọn")} />}
              </button>
            </li>
          );
        })}
      </ul>
      {err && <p className="mt-2 text-sm font-bold text-danger-ink">{tx(err)}</p>}
      {res && (
        <div className={`mt-3 rounded-2xl p-3 ${res.correct ? "bg-safe-soft" : "bg-white"}`} role="status">
          <p className="font-extrabold">{res.correct ? tx("Chính xác! 🎉") : tx("Chưa đúng – xem đáp án được tô xanh nhé.")}</p>
          {res.correct && res.saved && <p className="font-bold text-safe-ink">{tx("+{p} điểm xếp hạng", { p: res.points ?? 0 })}</p>}
          {res.correct && res.saved === false && (
            <p className="text-sm text-muted">
              {res.signed_in
                ? tx("Không cộng thêm điểm: câu này hôm nay đã được cộng, hoặc tài khoản chưa đủ điều kiện lưu điểm.")
                : tx("Đăng nhập để được cộng điểm xếp hạng khi trả lời đúng.")}
            </p>
          )}
          {res.explanation && <p className="mt-1 text-[15px]">{res.explanation}</p>}
        </div>
      )}
    </section>
  );
}
