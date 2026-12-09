import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { BadgeCheck, Search, CircleX } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { verifyCertificate, type VerifyResult } from "@/lib/api";
import { verifyCodeSchema } from "@/lib/schemas";
import { isDemoMode } from "@/lib/supabase";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";

export default function Verify() {
  const { code } = useParams();
  const navigate = useNavigate();
  const tx = useTx("chungNhan");
  const loc = DATE_LOCALE[useLang()];
  const [input, setInput] = useState(code ?? "");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "missing" | "error">("idle");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setInput(code ?? "");
    if (!code || isDemoMode) return;
    const parsed = verifyCodeSchema.safeParse(code);
    if (!parsed.success) {
      setStatus("error");
      setMessage(parsed.error.issues[0]?.message ?? "Mã không hợp lệ");
      return;
    }
    setStatus("loading");
    verifyCertificate(parsed.data)
      .then((r) => {
        setResult(r);
        setStatus(r ? "found" : "missing");
      })
      .catch((e: Error) => {
        setStatus("error");
        setMessage(e.message);
      });
  }, [code]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = verifyCodeSchema.safeParse(input);
    if (!parsed.success) {
      setStatus("error");
      setMessage(parsed.error.issues[0]?.message ?? "Mã không hợp lệ");
      return;
    }
    navigate(`/verify/${parsed.data}`);
  }

  return (
    <>
      <PageHeader
        eyebrow={tx("Tra cứu")}
        title={tx("Kiểm tra chứng nhận")}
        intro={tx("Nhập mã 18 ký tự in trên chứng nhận, hoặc quét mã QR. Trang này chỉ hiện thông tin cần thiết để xác minh – họ tên được che bớt.")}
      />
      <Container className="grid max-w-2xl gap-6 py-10">
        {isDemoMode && <Notice tone="info">{tx("Chế độ demo: chưa kết nối máy chủ nên chưa tra cứu được.")}</Notice>}
        <form onSubmit={submit} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1 block font-bold">{tx("Mã chứng nhận")}</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tx("VD: {ma}", { ma: "3f9a1c0b7e2d4a6b8c" })}
              maxLength={18}
              autoComplete="off"
              spellCheck={false}
              className="min-h-12 w-full rounded-2xl border-2 border-line px-4 font-mono text-lg"
            />
          </label>
          <Button type="submit" disabled={isDemoMode}>
            <Search className="size-5" aria-hidden /> {tx("Tra cứu")}
          </Button>
        </form>

        {status === "loading" && <Spinner label={tx("Đang tra cứu…")} />}
        {status === "error" && message && <Notice tone="warn">{tx(message)}</Notice>}
        {status === "missing" && (
          <div className="card flex items-center gap-4 p-6">
            <CircleX className="size-10 shrink-0 text-danger-ink" aria-hidden />
            <div>
              <p className="text-lg font-bold">{tx("Không tìm thấy chứng nhận")}</p>
              <p className="text-muted">{tx("Mã này không tồn tại. Hãy kiểm tra lại từng ký tự.")}</p>
            </div>
          </div>
        )}
        {status === "found" && result && (
          <div className="card overflow-hidden">
            <div className="flex items-center gap-3 bg-safe-soft p-5 text-safe-ink">
              <BadgeCheck className="size-10 shrink-0" aria-hidden />
              <p className="text-xl font-extrabold">{tx("Chứng nhận hợp lệ")}</p>
            </div>
            <dl className="grid gap-3 p-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">{tx("Học sinh")}</dt>
                <dd className="text-lg font-bold">{result.masked_name}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{tx("Trường")}</dt>
                <dd className="text-lg font-bold">{result.school_name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{tx("Tuần bắt đầu")}</dt>
                <dd className="text-lg font-bold">{new Date(result.week_start).toLocaleDateString(loc)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{tx("Tổng điểm")}</dt>
                <dd className="text-lg font-bold">{result.total_score}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{tx("Ngày cấp")}</dt>
                <dd className="text-lg font-bold">{new Date(result.issued_at).toLocaleDateString(loc)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Container>
    </>
  );
}
