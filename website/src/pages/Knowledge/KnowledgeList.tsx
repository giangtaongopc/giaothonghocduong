import { Link } from "react-router";
import { ArrowRight, CircleCheck } from "lucide-react";
import { LESSONS } from "@/content/lessons";
import { LESSON_ICONS } from "@/components/LessonVisual";
import { Container, PageHeader } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useTx } from "@/i18n/tx";

export default function KnowledgeList() {
  const tx = useTx("kienThuc");
  const done = useProgress((s) => s.lessonsDone);
  const count = LESSONS.filter((l) => done.includes(l.slug)).length;

  return (
    <>
      <PageHeader
        eyebrow={tx("Phần 2")}
        title={tx("Khám phá kiến thức giao thông")}
        intro={tx("7 bài học ngắn, mỗi bài khoảng 3 phút. Lật thẻ, trả lời câu hỏi nhanh – bài cuối cùng dẫn bạn vào thế giới điểm mù.")}
      >
        <div className="mt-6 max-w-md">
          <div className="flex justify-between text-sm font-bold">
            <span>{tx("Tiến độ của bạn")}</span>
            <span>{tx("{n}/{tong} bài", { n: count, tong: LESSONS.length })}</span>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-valuenow={count}
            aria-valuemin={0}
            aria-valuemax={LESSONS.length}
            aria-label={tx("Số bài đã hoàn thành")}
          >
            <div className="h-full rounded-full bg-safe transition-all" style={{ width: `${(count / LESSONS.length) * 100}%` }} />
          </div>
        </div>
      </PageHeader>

      <Container className="py-10">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => {
            const Icon = LESSON_ICONS[l.icon];
            const isDone = done.includes(l.slug);
            const isBridge = l.slug === "diem-mu-xe-lon";
            return (
              <li key={l.slug}>
                <Link
                  to={`/kien-thuc/${l.slug}`}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border-2 p-6 shadow-[var(--shadow-card)] transition-colors ${
                    isBridge ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-primary"
                  }`}
                >
                  {isBridge && <span aria-hidden className="hazard-stripe absolute inset-x-0 top-0 h-2" />}
                  <div className="flex items-start justify-between gap-3">
                    <span className={`inline-flex size-12 items-center justify-center rounded-2xl ${isBridge ? "bg-primary text-ink" : "bg-primary-soft"}`}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-safe-soft px-2.5 py-1 text-sm font-bold text-safe-ink">
                        <CircleCheck className="size-4" aria-hidden /> {tx("Đã học")}
                      </span>
                    )}
                  </div>
                  <span className={`mt-4 text-sm font-bold ${isBridge ? "text-primary" : "text-muted"}`}>
                    {tx("Bài {n}", { n: l.order })}
                    {isBridge && ` · ${tx("Cầu nối sang trò chơi")}`}
                  </span>
                  <span className="mt-1 text-xl font-extrabold">{tx(l.title)}</span>
                  <span className={`mt-2 flex-1 ${isBridge ? "text-white/80" : "text-muted"}`}>{tx(l.summary)}</span>
                  <span className="mt-4 inline-flex items-center gap-2 font-bold">
                    {isDone ? tx("Ôn lại") : tx("Bắt đầu học")}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Container>
    </>
  );
}
