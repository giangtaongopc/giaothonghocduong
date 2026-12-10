// /giao-vien/khao-sat, /giao-vien/khao-sat/:id – thầy cô tạo đợt đo hiệu quả trước – sau cho một lớp, phát mã / QR,
// chuyển từ bài TRƯỚC sang bài SAU, xem kết quả so sánh, xuất Excel (migration 065).
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import QRCode from "qrcode";
import { ArrowLeft, Download, GraduationCap, Plus, Printer, Trash2 } from "lucide-react";
import { Badge, Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/api";
import { isDemoMode } from "@/lib/supabase";
import { downloadXlsxBook } from "@/lib/xlsx";
import { evalCreate, evalDeleteResponse, evalMyCampaigns, evalResults, evalSetPhase, type EvalCampaign } from "@/lib/evalApi";
import { EVAL_BY_ID } from "@/eval/questions";
import { evalSheets, rate, summarize, type EvalPhase, type EvalResults } from "@/eval/stats";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

// nhãn giai đoạn: chữ tiếng Việt, dịch lúc hiển thị (tx(PHASE[x].text))
const PHASE: Record<EvalPhase, { text: string; tone: "info" | "warn" | "safe" }> = {
  pre: { text: "Đang mở bài TRƯỚC", tone: "warn" },
  post: { text: "Đang mở bài SAU", tone: "safe" },
  closed: { text: "Đã đóng", tone: "info" },
};

function Gate({ from, children }: { from: string; children: ReactNode }) {
  const tx = useTx("khaoSat");
  const { user, profile, loading } = useAuth();
  if (isDemoMode) return <Notice tone="info">{tx("Chế độ demo: khảo sát cần website kết nối máy chủ.")}</Notice>;
  if (loading) return <Spinner />;
  if (!user)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted">{tx("Thầy cô đăng nhập bằng email để tạo đợt khảo sát.")}</p>
        <LinkButton to={`/dang-nhap?tab=teacher&from=${encodeURIComponent(from)}`} variant="secondary">
          <GraduationCap className="size-5" aria-hidden /> {tx("Đăng nhập giáo viên")}
        </LinkButton>
      </div>
    );
  if (!isStaffRole(profile?.role)) return <Notice tone="info">{tx("Tài khoản chưa có quyền giáo viên. Quản trị viên sẽ cấp quyền sau khi xác minh.")}</Notice>;
  return <>{children}</>;
}

export default function EvalTeacher() {
  const tx = useTx("khaoSat");
  const { id } = useParams();
  return (
    <>
      <PageHeader
        eyebrow={tx("Góc thầy cô")}
        title={tx("Đo hiệu quả trước – sau")}
        intro={tx("Cả lớp làm cùng 10 câu hai lần: trước khi học và sau khi học trên website. Học sinh không cần tài khoản, chỉ nhập số thứ tự trong lớp.")}
      />
      <Container className="py-8">
        <Gate from={id ? `/giao-vien/khao-sat/${id}` : "/giao-vien/khao-sat"}>{id ? <Manage id={id} /> : <List />}</Gate>
      </Container>
    </>
  );
}

function List() {
  const tx = useTx("khaoSat");
  const lang = useLang();
  const navigate = useNavigate();
  const [rows, setRows] = useState<EvalCampaign[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [seats, setSeats] = useState("40");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    evalMyCampaigns()
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, []);
  return (
    <div className="grid gap-6">
      <section className="card grid gap-3 p-6">
        <h2 className="text-xl">{tx("Cách làm")}</h2>
        <ol className="grid list-decimal gap-1 pl-5">
          <li>
            <Rich text={tx("Tạo đợt cho một lớp, chiếu mã / QR lên bảng. Học sinh làm <b>bài trước</b> (khoảng 10 phút).")} />
          </li>
          <li>
            {tx("Cho lớp học trên website:")}{" "}
            <Link className="underline underline-offset-4" to="/kien-thuc">
              {tx("bài kiến thức")}
            </Link>
            ,{" "}
            <Link className="underline underline-offset-4" to="/tinh-huong">
              {tx("tình huống")}
            </Link>
            ,{" "}
            <Link className="underline underline-offset-4" to="/chuyen-de/cau-tao-xe">
              {tx("cấu tạo xe")}
            </Link>
            ,{" "}
            <Link className="underline underline-offset-4" to="/chuyen-de/diem-mu">
              {tx("điểm mù")}
            </Link>
            .
          </li>
          <li>{tx("Bấm “Mở bài SAU” (cuối tiết hoặc sau 1–2 tuần). Học sinh dùng lại đúng số thứ tự cũ.")}</li>
          <li>{tx("Xem kết quả so sánh, xuất Excel. Chỉ em làm đủ hai bài mới được tính vào phần so sánh.")}</li>
        </ol>
      </section>
      <form
        className="card grid gap-3 p-6 sm:grid-cols-[1fr_9rem_auto] sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const r = await evalCreate(title.trim(), Number(seats));
            navigate(`/giao-vien/khao-sat/${r.id}`);
          } catch (err) {
            setError((err as Error).message);
            setBusy(false);
          }
        }}
      >
        <label className="grid gap-1 font-bold">
          {tx("Tên lớp / đợt")}
          <input
            className="min-h-12 rounded-xl border-2 border-line px-3"
            value={title}
            maxLength={80}
            placeholder={tx("Ví dụ: Lớp 9A – tháng 11")}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="grid gap-1 font-bold">
          {tx("Sĩ số")}
          <input
            className="min-h-12 rounded-xl border-2 border-line px-3"
            inputMode="numeric"
            value={seats}
            onChange={(e) => setSeats(e.target.value.replace(/\D/g, "").slice(0, 2))}
          />
        </label>
        <Button type="submit" loading={busy} disabled={title.trim().length < 2 || !(Number(seats) >= 1 && Number(seats) <= 60)}>
          <Plus className="size-5" aria-hidden /> {tx("Tạo đợt")}
        </Button>
      </form>
      {error && <Notice tone="danger">{tx(error)}</Notice>}
      {!rows && !error && <Spinner />}
      {rows && rows.length === 0 && <p className="rounded-2xl bg-white p-4 text-muted">{tx("Chưa có đợt nào.")}</p>}
      {rows && rows.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <li key={r.id} className="card grid gap-2 p-4">
              <Link to={`/giao-vien/khao-sat/${r.id}`} className="text-lg font-extrabold underline-offset-4 hover:underline">
                {r.title}
              </Link>
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Badge tone={PHASE[r.phase].tone}>{tx(PHASE[r.phase].text)}</Badge> {tx("mã")} <b className="font-mono">{r.code}</b>
              </p>
              <p className="text-sm text-muted">
                {tx("Bài trước {a}/{n} · bài sau {b}/{n} · tạo {ngay}", {
                  a: r.pre,
                  b: r.post,
                  n: r.seats,
                  ngay: new Date(r.created_at).toLocaleDateString(DATE_LOCALE[lang]),
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Manage({ id }: { id: string }) {
  const tx = useTx("khaoSat");
  const lang = useLang();
  const [data, setData] = useState<EvalResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      evalResults(id)
        .then(setData)
        .catch((e: Error) => setError(e.message)),
    [id],
  );
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 15000); // cập nhật số bài đã nộp trong lúc lớp đang làm
    return () => window.clearInterval(t);
  }, [load]);
  const url = data ? `${window.location.origin}/khao-sat/${data.campaign.code}` : "";
  useEffect(() => {
    if (url) void QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: "#1F2A44", light: "#FFFFFF" } }).then(setQr);
  }, [url]);

  if (error && !data) return <Notice tone="danger">{tx(error)}</Notice>;
  if (!data) return <Spinner />;
  const c = data.campaign;
  const s = summarize(data);
  const setPhase = async (p: EvalPhase, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    setBusy(true);
    try {
      await evalSetPhase(id, p);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6">
      <Link to="/giao-vien/khao-sat" className="no-print inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> {tx("Tất cả đợt")}
      </Link>
      <section className="card grid gap-4 p-6 md:grid-cols-[1fr_auto]">
        <div className="grid content-start gap-2">
          <h2 className="text-2xl">{c.title}</h2>
          <p className="flex flex-wrap items-center gap-2">
            <Badge tone={PHASE[c.phase].tone}>{tx(PHASE[c.phase].text)}</Badge> {tx("Sĩ số {n}", { n: c.seats })}
          </p>
          {c.phase !== "closed" && (
            <>
              <p className="text-lg">
                <Rich text={tx("Học sinh vào <b>{url}</b>, nhập mã:", { url: url.replace(/^https?:\/\//, "").replace(/\/khao-sat\/\d+$/, "/khao-sat") })} />
              </p>
              <p className="font-mono text-5xl font-black tracking-[0.2em]">{c.code}</p>
            </>
          )}
          <div className="no-print mt-2 flex flex-wrap gap-2">
            {c.phase === "pre" && (
              <Button loading={busy} onClick={() => setPhase("post", tx("Chuyển sang bài SAU? Từ lúc này học sinh nộp vào lượt bài sau."))}>
                {tx("Mở bài SAU")}
              </Button>
            )}
            {c.phase === "post" && (
              <Button variant="secondary" loading={busy} onClick={() => setPhase("pre", tx("Quay lại bài TRƯỚC? Chỉ dùng khi lỡ bấm nhầm."))}>
                {tx("Quay lại bài TRƯỚC")}
              </Button>
            )}
            {c.phase !== "closed" ? (
              <Button variant="secondary" loading={busy} onClick={() => setPhase("closed", tx("Đóng đợt? Học sinh sẽ không nộp bài được nữa."))}>
                {tx("Đóng đợt")}
              </Button>
            ) : (
              <Button variant="secondary" loading={busy} onClick={() => setPhase("post")}>
                {tx("Mở lại (bài SAU)")}
              </Button>
            )}
            <Button variant="secondary" onClick={() => downloadXlsxBook(`khao-sat-${c.code}.xlsx`, evalSheets(data, s, tx, DATE_LOCALE[lang]))}>
              <Download className="size-5" aria-hidden /> {tx("Xuất Excel")}
            </Button>
            <Button variant="ghost" onClick={() => window.print()}>
              <Printer className="size-5" aria-hidden /> {tx("In")}
            </Button>
          </div>
          {error && <Notice tone="danger">{tx(error)}</Notice>}
        </div>
        {qr && c.phase !== "closed" && (
          <img src={qr} alt={tx("Mã QR vào khảo sát {ma}", { ma: c.code })} className="size-48 justify-self-center rounded-xl border border-line" />
        )}
      </section>

      <section aria-labelledby="eval-sum" className="grid gap-3">
        <h2 id="eval-sum" className="text-xl">
          {tx("Tổng hợp")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label={tx("Đã làm bài trước")} value={`${s.preCount}/${c.seats}`} />
          <Stat label={tx("Đã làm bài sau")} value={`${s.postCount}/${c.seats}`} />
          <Stat label={tx("Điểm TB trước → sau (em làm đủ 2 bài)")} value={s.paired ? `${s.preAvg}% → ${s.postAvg}%` : "—"} />
          <Stat label={tx("Tiến bộ / giữ nguyên / giảm")} value={s.paired ? `${s.improved} / ${s.same} / ${s.worse}` : "—"} />
        </div>
        {s.paired === 0 && <p className="text-sm text-muted">{tx("Phần so sánh hiện khi có em làm đủ cả bài trước và bài sau với cùng số thứ tự.")}</p>}
      </section>

      <section aria-labelledby="eval-q" className="grid gap-3">
        <h2 id="eval-q" className="text-xl">
          {tx("Tỉ lệ đúng từng câu")}
        </h2>
        <ul className="grid gap-2">
          {data.questions.map((q) => {
            const a = rate(q.pre);
            const b = rate(q.post);
            return (
              <li key={q.id} className="card grid gap-2 p-4">
                <p className="font-bold">
                  {tx("Câu {n}.", { n: q.ord })} {tx(EVAL_BY_ID.get(q.id)?.topic ?? q.prompt)}
                </p>
                <Bar label={tx("Trước")} value={a} n={q.pre.n} tone="bg-line" />
                <Bar label={tx("Sau")} value={b} n={q.post.n} tone="bg-safe-ink" />
                <details className="text-sm text-muted">
                  <summary className="cursor-pointer">{tx("Câu hỏi, đáp án")}</summary>
                  <p className="mt-1">{tx(q.prompt)}</p>
                  <p>{tx("Đáp án: {x}", { x: tx(q.choices[q.correct]) })}</p>
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="eval-seat" className="grid gap-3">
        <h2 id="eval-seat" className="text-xl">
          {tx("Từng số thứ tự")}
        </h2>
        {s.seats.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-muted">{tx("Chưa có bài nộp.")}</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[28rem] text-left">
              <thead className="bg-cream">
                <tr>
                  <th className="p-2">{tx("Số TT")}</th>
                  <th className="p-2">{tx("Bài trước")}</th>
                  <th className="p-2">{tx("Bài sau")}</th>
                  <th className="p-2">{tx("Chênh lệch")}</th>
                </tr>
              </thead>
              <tbody>
                {s.seats.map((x) => (
                  <tr key={x.seat} className="border-t border-line">
                    <td className="p-2 font-bold">{x.seat}</td>
                    {(["pre", "post"] as const).map((p) => (
                      <td key={p} className="p-2">
                        {x[p] === null ? (
                          "—"
                        ) : (
                          <span className="inline-flex items-center gap-2">
                            {x[p]}/{x.total}
                            <button
                              type="button"
                              className="no-print text-muted hover:text-danger-ink"
                              aria-label={tx(p === "pre" ? "Xoá bài trước của số {n}" : "Xoá bài sau của số {n}", { n: x.seat })}
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    tx(p === "pre" ? "Xoá bài trước của số thứ tự {n} để em làm lại?" : "Xoá bài sau của số thứ tự {n} để em làm lại?", {
                                      n: x.seat,
                                    }),
                                  )
                                )
                                  return;
                                try {
                                  await evalDeleteResponse(id, p, x.seat);
                                  await load();
                                } catch (e) {
                                  setError((e as Error).message);
                                }
                              }}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="p-2">{x.pre === null || x.post === null ? "—" : `${x.post - x.pre > 0 ? "+" : ""}${x.post - x.pre}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-2xl font-black">{value}</p>
    </div>
  );
}

function Bar({ label, value, n, tone }: { label: string; value: number | null; n: number; tone: string }) {
  const tx = useTx("khaoSat");
  return (
    <div className="grid grid-cols-[3.5rem_1fr_6.5rem] items-center gap-2 text-sm">
      <span>{label}</span>
      <span className="h-4 overflow-hidden rounded-full bg-cream" role="img" aria-label={tx("{x}: {n}% đúng", { x: label, n: value ?? 0 })}>
        <span className={`block h-full ${tone}`} style={{ width: `${value ?? 0}%` }} />
      </span>
      <span className="text-right">{value === null ? tx("chưa có") : tx("{v}% ({n} em)", { v: value, n })}</span>
    </div>
  );
}
