import { useEffect, useMemo } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft, ArrowRight, CircleCheck, EyeOff } from "lucide-react";
import { getLesson, LESSONS } from "@/content/lessons";
import { FlipCard } from "@/components/FlipCard";
import { Quiz } from "@/components/Quiz";
import { ReadAloud } from "@/components/fx/ReadAloud";
import { Sources } from "@/components/Sources";
import { LESSON_ICONS, LessonVisual } from "@/components/LessonVisual";
import { LessonPracticeList, LessonSituations } from "@/components/LessonPractice";
import { TrafficSign } from "@/components/TrafficSign";
import { Container, HazardBar, LinkButton } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useAuth } from "@/lib/auth";
import { lessonSubmit } from "@/lib/badgeApi";
import { lessonMeta, orTx, setDocumentMeta } from "@/seo/meta";
import { localize, useTx } from "@/i18n/tx";
import { useLang } from "@/i18n";

export default function Lesson() {
  const { slug } = useParams();
  const tx = useTx("kienThuc");
  const seo = useTx("seo");
  const lang = useLang();
  const raw = getLesson(slug);
  // dịch cả bài (tiêu đề, ý ghi nhớ, thẻ lật, câu hỏi, nguồn) – slug giữ nguyên; thứ tự phương án giữ nguyên nên máy chủ vẫn chấm đúng
  const lesson = useMemo(() => raw && localize(raw, tx), [raw, tx]);
  const markLesson = useProgress((s) => s.markLesson);
  const { user } = useAuth();
  const done = useProgress((s) => (lesson ? s.lessonsDone.includes(lesson.slug) : false));

  useEffect(() => {
    if (raw) setDocumentMeta(lessonMeta(raw, orTx(seo, tx)));
  }, [raw, seo, tx]);

  if (!lesson) return <Navigate to="/kien-thuc" replace />;

  const Icon = LESSON_ICONS[lesson.icon];
  const next = LESSONS.find((l) => l.order === lesson.order + 1);
  const prev = LESSONS.find((l) => l.order === lesson.order - 1);
  const isBridge = lesson.slug === "diem-mu-xe-lon";

  return (
    <article>
      <header className="bg-cream">
        <HazardBar />
        <Container className="py-8 md:py-12">
          <Link to="/kien-thuc" className="inline-flex min-h-11 items-center gap-2 font-bold text-muted hover:text-ink">
            <ArrowLeft className="size-5" aria-hidden /> {tx("Tất cả bài học")}
          </Link>
          <div className="mt-4 flex items-start gap-4">
            <span className="hidden size-16 shrink-0 items-center justify-center rounded-3xl bg-primary sm:inline-flex">
              <Icon className="size-8" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Bài {n}/{tong}", { n: lesson.order, tong: LESSONS.length })}</p>
              <h1 className="mt-1 text-3xl md:text-5xl">{lesson.title}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted">{lesson.intro}</p>
              <ReadAloud
                label={tx("Đọc bài")}
                lang={lang}
                text={() => [lesson.title + ".", lesson.intro, tx("Ghi nhớ nhanh."), ...lesson.points].join(" ")}
                className="mt-3"
              />
              {done && (
                <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-safe-soft px-3 py-1 font-bold text-safe-ink">
                  <CircleCheck className="size-5" aria-hidden /> {tx("Bạn đã hoàn thành bài này")}
                </p>
              )}
            </div>
          </div>
        </Container>
      </header>

      <Container className="grid gap-10 py-10">
        <section aria-labelledby="key-points">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="key-points" className="text-2xl">
              {tx("Ghi nhớ nhanh")}
            </h2>
            <ReadAloud label={tx("Đọc phần ghi nhớ")} lang={lang} text={() => lesson.points.join(" ")} />
          </div>
          <ul className="grid gap-3">
            {lesson.points.map((p) => (
              <li key={p} className="flex gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)]">
                <CircleCheck className="mt-0.5 size-6 shrink-0 text-safe-ink" aria-hidden />
                <span className="text-[17px] leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
        </section>

        {lesson.visual && (
          <section aria-label={tx("Hình minh hoạ")}>
            <LessonVisual kind={lesson.visual} />
          </section>
        )}

        {/* Tự tay làm trước, rồi mới tới tình huống thực tế */}
        {lesson.practice && <LessonPracticeList kinds={lesson.practice} />}

        {lesson.situations && lesson.situations.length > 0 && <LessonSituations ids={lesson.situations} />}

        <section aria-labelledby="cards">
          <h2 id="cards" className="mb-1 text-2xl">
            {tx("Thẻ lật")}
          </h2>
          <p className="mb-4 text-muted">{tx("Đoán trước câu trả lời, rồi chạm vào thẻ để kiểm tra.")}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lesson.cards.map((c, i) => (
              <FlipCard
                key={c.front}
                index={c.sign ? undefined : i + 1}
                tone={c.tone}
                front={
                  <span className="flex flex-col gap-3">
                    {c.sign && <TrafficSign kind={c.sign} className="size-16" />}
                    {c.front}
                  </span>
                }
                back={c.back}
              />
            ))}
          </div>
        </section>

        <section aria-label={tx("Câu hỏi nhanh")}>
          <Quiz
            key={lesson.slug}
            questions={lesson.quiz}
            title={tx("Câu hỏi nhanh – tự kiểm tra")}
            speakLang={lang}
            onComplete={(correct, total, picks) => {
              if (correct >= Math.ceil(total / 2)) markLesson(lesson.slug);
              // đã đăng nhập: máy chủ chấm lại + ghi "đã học xong" (điều kiện huy hiệu Vàng – migration 048)
              if (user) void lessonSubmit(lesson.slug, picks);
            }}
          />
        </section>

        {isBridge && (
          <section className="overflow-hidden rounded-[var(--radius-card)] bg-ink text-white">
            <HazardBar />
            <div className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:p-8">
              <EyeOff className="size-12 shrink-0 text-primary" aria-hidden />
              <div className="flex-1">
                <h2 className="text-2xl">{tx("Xem tận mắt vùng mù của 6 loại xe lớn trong 3D")}</h2>
                <p className="mt-1 text-white/80">
                  {tx(
                    "Chọn xe container, xe tải, xe trộn bê tông, xe bồn, xe buýt hay xe giường nằm – cuộn trang, camera bay quanh xe và lần lượt bật từng vùng mù. Sau đó vào chơi thử!",
                  )}
                </p>
              </div>
              <LinkButton to="/chuyen-de/diem-mu" size="lg">
                {tx("Vào chuyên đề")} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
            </div>
          </section>
        )}

        <Sources sources={lesson.sources} />

        <nav className="flex flex-wrap justify-between gap-3" aria-label={tx("Chuyển bài")}>
          {prev ? (
            <LinkButton to={`/kien-thuc/${prev.slug}`} variant="secondary">
              <ArrowLeft className="size-5" aria-hidden /> {tx(prev.title)}
            </LinkButton>
          ) : (
            <span />
          )}
          {next ? (
            <LinkButton to={`/kien-thuc/${next.slug}`}>
              {tx("Bài tiếp: {ten}", { ten: tx(next.title) })} <ArrowRight className="size-5" aria-hidden />
            </LinkButton>
          ) : (
            <LinkButton to="/chuyen-de/diem-mu">
              {tx("Vào chuyên đề Điểm mù")} <ArrowRight className="size-5" aria-hidden />
            </LinkButton>
          )}
        </nav>
      </Container>
    </article>
  );
}
