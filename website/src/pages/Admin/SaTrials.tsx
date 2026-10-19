// Mục "Buổi thử Sa hình A1" trong trang Thống kê (quyền "stats" + 2 lớp): tổng hợp theo thiết bị để quyết định cách
// điều khiển, kết quả kiểm tra bàn phím phòng máy, tải Excel. Chỉ số liệu ẩn danh.
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminSaTrials, type SaTrialRow } from "@/lib/saHinhApi";
import { ASSIST_LABEL, DEVICE_LABEL, saTrialSheets, summarizeKeyboard, summarizeRuns } from "@/lib/saHinhTrialStats";
import { formatNumber } from "@/lib/chart";
import { downloadXlsxBook } from "@/lib/xlsx";

const show = (v: number | null, unit = "") => (v === null ? "—" : `${formatNumber(v)}${unit}`);

export function SaTrials() {
  const [rows, setRows] = useState<SaTrialRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminSaTrials(60)
      .then(setRows)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được."));
  }, []);

  return (
    <section className="card grid gap-4 p-4 md:p-5" aria-labelledby="sa-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="sa-h" className="text-lg">
          Buổi thử Sa hình A1 (60 ngày)
        </h2>
        <Button variant="secondary" disabled={!rows?.length} onClick={() => rows && downloadXlsxBook(`buoi-thu-sa-hinh-a1_${new Date().toISOString().slice(0, 10)}.xlsx`, saTrialSheets(rows))}>
          <Download className="size-5" aria-hidden /> Tải Excel
        </Button>
      </div>
      {error && <Notice tone="warn">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-muted">Chưa có lượt thử nào. Trang thử: /sa-hinh-a1</p>
      ) : (
        <>
          <div className="overflow-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-1 pr-3">Thiết bị · mức hỗ trợ · engine</th>
                  <th className="py-1 pr-3">Lượt</th>
                  <th className="py-1 pr-3">Chạm vạch / lượt</th>
                  <th className="py-1 pr-3">Lệch đường lý tưởng</th>
                  <th className="py-1 pr-3">Về đích</th>
                  <th className="py-1 pr-3">Chạm chân / phút</th>
                  <th className="py-1 pr-3">Đổ xe / lượt</th>
                  <th className="py-1">FPS TB</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {summarizeRuns(rows).map((d) => (
                  <tr key={`${d.device}|${d.assist}|${d.engine}`} className="border-t border-line">
                    <td className="py-1 pr-3 font-bold">
                      {DEVICE_LABEL[d.device]} · {ASSIST_LABEL[d.assist] ?? d.assist} · v{d.engine}
                    </td>
                    <td className="py-1 pr-3">{d.runs}</td>
                    <td className="py-1 pr-3">{show(d.lineTouchesPerRun)}</td>
                    <td className="py-1 pr-3">{show(d.routeDevCm, " cm")}</td>
                    <td className="py-1 pr-3">{show(d.completedRate, "%")}</td>
                    <td className="py-1 pr-3">{show(d.footDownsPerMin)}</td>
                    <td className="py-1 pr-3">{show(d.fallsPerRun)}</td>
                    <td className="py-1">{show(d.fps)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(() => {
            const k = summarizeKeyboard(rows);
            if (!k.checks) return null;
            return (
              <p className="text-sm">
                Kiểm tra bàn phím: {k.checks} lần · {k.withStuck} lần có tổ hợp kẹt phím · {k.imeDetected} lần bộ gõ tiếng Việt chặn phím
                {k.stuckByCombo.length > 0 && <> · kẹt nhiều nhất: {k.stuckByCombo.slice(0, 3).map((c) => `${c.label} (${c.times})`).join(", ")}</>}
              </p>
            );
          })()}
        </>
      )}
    </section>
  );
}
