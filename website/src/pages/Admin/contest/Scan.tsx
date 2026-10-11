// Kiểm tra căn cứ toàn kho (mở rộng check_content_basis cho dữ liệu trong database – đặc tả mục 12):
// mọi câu hỏi / biển / tệp chưa ngừng dùng còn thiếu căn cứ; mục ĐÃ DUYỆT mà nay có lỗi hiện lên đầu.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { RefreshCw } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { scanBank, type ScanRow } from "@/lib/contestApi";
import { problemText } from "@/contest/problems";
import { errText, StatusBadge } from "./shared";

const ENTITY: Record<ScanRow["entity"], string> = { question: "Câu hỏi", sign: "Biển báo", media: "Tệp" };

export default function Scan() {
  const [rows, setRows] = useState<ScanRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(async () => {
    setRows(null);
    try {
      setRows(await scanBank());
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, []);
  useEffect(() => {
    void run();
  }, [run]);

  const approvedBad = rows?.filter((r) => r.status === "approved").length ?? 0;
  return (
    <section className="grid gap-4" aria-label="Kiểm tra căn cứ">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 text-muted">
          Quét toàn kho theo cùng quy tắc chặn duyệt của máy chủ: thiếu căn cứ, còn “TODO”, có mức phạt tiền, kỹ năng an toàn dùng chữ “luật / quy định / phạt”,
          hình chưa duyệt, video tự quay chưa làm mờ…
        </p>
        <Button variant="secondary" onClick={() => void run()}>
          <RefreshCw className="size-5" aria-hidden /> Quét lại
        </Button>
      </div>
      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !rows ? (
        <Spinner label="Đang quét kho…" />
      ) : rows.length === 0 ? (
        <Notice tone="safe" title="Kho sạch">Mọi mục chưa ngừng dùng đều đủ căn cứ.</Notice>
      ) : (
        <>
          {approvedBad > 0 && (
            <Notice tone="danger" title={`${approvedBad} mục ĐÃ DUYỆT nay có lỗi`}>
              Thường do hình / biển bị ngừng dùng sau khi duyệt. Sửa lại hoặc ngừng dùng mục đó trước khi ra đề.
            </Notice>
          )}
          <ul className="grid gap-2">
            {rows.map((r) => (
              <li key={`${r.entity}-${r.id}`} className="card grid gap-1 p-3">
                <p className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={r.status} />
                  <span className="text-sm font-bold text-muted">{ENTITY[r.entity]}</span>
                  {r.entity === "question" ? (
                    <Link to={`../cau-hoi/${r.id}`} relative="path" className="font-bold underline underline-offset-4">
                      {r.label}
                    </Link>
                  ) : (
                    <Link to={r.entity === "sign" ? "../bien-bao" : "../media"} relative="path" className="font-bold underline underline-offset-4">
                      {r.label}
                    </Link>
                  )}
                </p>
                <ul className="list-disc pl-6 text-sm">
                  {r.problems.map((p) => (
                    <li key={p}>{problemText(p)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
