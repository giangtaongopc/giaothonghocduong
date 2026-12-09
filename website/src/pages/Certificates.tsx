import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Award, CircleCheck, Circle, Printer, Search } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { CertificateView } from "@/components/CertificateView";
import { getMyAttemptsThisWeek, getMyCertificates, vnWeekStart, type AttemptRow, type Certificate } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { LEVELS } from "@/game/levels";
import { passesCertificate } from "@/game/logic/scoring";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";

const OPEN_LEVELS = LEVELS.filter((l) => l.status === "open");

export default function Certificates() {
  const { user, profile, schoolName, loading } = useAuth();
  const tx = useTx("chungNhan");
  const loc = DATE_LOCALE[useLang()];
  const [certs, setCerts] = useState<Certificate[] | null>(null);
  const [attempts, setAttempts] = useState<AttemptRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode || !user) return;
    Promise.all([getMyCertificates(), getMyAttemptsThisWeek()])
      .then(([c, a]) => {
        setCerts(c);
        setAttempts(a);
        setOpenId(c[0]?.id ?? null);
      })
      .catch((e: Error) => setError(e.message));
  }, [user]);

  const progress = useMemo(
    () =>
      OPEN_LEVELS.map((l) => {
        const best = Math.max(0, ...(attempts ?? []).filter((a) => a.level_id === l.id).map((a) => a.score));
        return { level: l, best, ok: passesCertificate(best, l.maxScore) };
      }),
    [attempts],
  );

  const header = (
    <PageHeader
      eyebrow={tx("Phần 4 · Thành tích")}
      title={tx("Chứng nhận của tôi")}
      intro={tx(
        "Mỗi tuần, ai đạt từ 80% điểm ở tất cả các màn đang mở sẽ được cấp chứng nhận vào 0 giờ thứ Hai. Chứng nhận có mã QR để thầy cô, bố mẹ kiểm tra.",
      )}
    >
      <div className="mt-6">
        <LinkButton to="/tra-cuu" variant="secondary">
          <Search className="size-5" aria-hidden /> {tx("Tra cứu một chứng nhận")}
        </LinkButton>
      </div>
    </PageHeader>
  );

  if (isDemoMode) {
    return (
      <>
        {header}
        <Container className="grid gap-6 py-10">
          <Notice tone="info" title={tx("Chế độ demo")}>
            {tx("Chưa kết nối máy chủ nên chưa cấp chứng nhận thật. Dưới đây là bản mẫu để bạn xem trước.")}
          </Notice>
          <CertificateView
            sample
            name={tx("Nguyễn Văn An")}
            school={tx("Trường mẫu")}
            className="7A2"
            weekStart={vnWeekStart().toISOString()}
            totalScore={100}
            issuedAt={new Date().toISOString()}
            verifyCode="000000000000000000"
          />
        </Container>
      </>
    );
  }

  if (loading) return <Spinner />;

  if (!user || !profile) {
    return (
      <>
        {header}
        <Container className="py-10">
          <div className="card mx-auto max-w-lg p-8 text-center">
            <Award className="mx-auto size-12" aria-hidden />
            <p className="mt-3 text-lg font-bold">{tx("Đăng nhập để lưu điểm và nhận chứng nhận")}</p>
            <p className="mt-1 text-muted">{tx("Chỉ cần biệt danh và lớp – không cần email.")}</p>
            <LinkButton to="/dang-nhap?from=/chung-nhan" className="mt-5">
              {tx("Đăng nhập")}
            </LinkButton>
          </div>
        </Container>
      </>
    );
  }

  const open = certs?.find((c) => c.id === openId) ?? null;

  return (
    <>
      {header}
      <Container className="grid gap-8 py-10">
        {error && <Notice tone="warn">{tx(error)}</Notice>}

        <section className="card p-6" aria-labelledby="week-progress">
          <h2 id="week-progress" className="text-xl">
            {tx("Tiến độ tuần này")}
          </h2>
          {!attempts ? (
            <Spinner />
          ) : (
            <ul className="mt-4 grid gap-3">
              {progress.map((p) => (
                <li key={p.level.id} className="flex items-center gap-3">
                  {p.ok ? <CircleCheck className="size-6 text-safe-ink" aria-hidden /> : <Circle className="size-6 text-muted" aria-hidden />}
                  <span className="flex-1 font-medium">{tx(p.level.title)}</span>
                  <span className="font-bold">
                    {p.best}/{p.level.maxScore}
                  </span>
                </li>
              ))}
              <li className="mt-2 rounded-2xl bg-cream p-3 text-[15px]">
                {progress.every((p) => p.ok) ? (
                  <strong>{tx("Tuyệt vời! Bạn đã đủ điều kiện – chứng nhận sẽ được cấp vào 0 giờ thứ Hai tới.")}</strong>
                ) : (
                  <>
                    {tx("Cần đạt từ 80% ở mọi màn.")}{" "}
                    <Link to="/choi" className="font-bold underline underline-offset-4">
                      {tx("Chơi tiếp")}
                    </Link>
                  </>
                )}
              </li>
            </ul>
          )}
        </section>

        <section aria-labelledby="my-certs">
          <h2 id="my-certs" className="mb-4 text-xl">
            {tx("Chứng nhận đã nhận")}
          </h2>
          {!certs ? (
            <Spinner />
          ) : certs.length === 0 ? (
            <p className="text-muted">{tx("Bạn chưa có chứng nhận nào. Hoàn thành thử thách tuần này nhé!")}</p>
          ) : (
            <>
              <div className="no-print mb-4 flex flex-wrap gap-2">
                {certs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setOpenId(c.id)}
                    className={`min-h-11 rounded-full border-2 px-4 font-bold ${c.id === openId ? "border-ink bg-primary" : "border-line bg-white"}`}
                  >
                    {tx("Tuần {ngay}", { ngay: new Date(c.week_start).toLocaleDateString(loc) })}
                  </button>
                ))}
              </div>
              {open && (
                <>
                  <CertificateView
                    name={profile.certificate_name || profile.display_name}
                    school={schoolName}
                    className={profile.class_name}
                    weekStart={open.week_start}
                    totalScore={open.total_score}
                    issuedAt={open.issued_at}
                    verifyCode={open.verify_code}
                  />
                  <div className="no-print mt-4 flex flex-wrap gap-3">
                    <Button onClick={() => window.print()}>
                      <Printer className="size-5" aria-hidden /> {tx("In / Lưu PDF")}
                    </Button>
                    {!profile.certificate_name && (
                      <LinkButton to="/ho-so" variant="secondary">
                        {tx("Thêm họ tên in trên chứng nhận")}
                      </LinkButton>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </Container>
    </>
  );
}
