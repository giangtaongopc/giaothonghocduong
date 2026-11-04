// Thống kê câu NGOÀI kho đề của Chơi nhanh (migration 047): Ghép biển, Tình huống 3D, Sắp xếp xe, Xe nào đi trước.
// Loại câu nào hay sai, tình huống / biển nào hay sai, học sinh hay chọn sai gì – câu "Xe nào đi trước" ghi rõ HIỂU SAI
// (phương án nhiễu sinh từ bảng quy tắc lỗi của Thuật toán E) để thầy cô dạy lại đúng chỗ.
import { useEffect, useState } from "react";
import { Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { statsGenerated, type GeneratedStats } from "@/lib/adminUsersApi";
import { formatNumber } from "@/lib/chart";
import { misconceptionByCode } from "../../../supabase/functions/_shared/algo/yield/misconceptions.ts";

const KIND: Record<string, string> = {
  route_sign: "Ghép biển vào cảnh",
  sign_vehicle: "Biển – xe",
  situation_3d: "Tình huống 3D",
  yield_scene: "Xe nào đi trước",
  priority_order: "Xếp thứ tự xe ưu tiên",
  priority_choice: "Xe ưu tiên đi trước nhất",
  priority_match: "Ghép xe ưu tiên – màu đèn",
};
const kindName = (k: string) => KIND[k] ?? k;
const rate = (part: number, all: number) => (all ? `${formatNumber(Math.round((part / all) * 1000) / 10)}%` : "—");

export function QuickGenStats({ from, to }: { from: string; to: string }) {
  const [data, setData] = useState<GeneratedStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    statsGenerated(from, to)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : "Không tải được số liệu câu tự sinh (cần chạy migration 047)."));
    return () => {
      alive = false;
    };
  }, [from, to]);

  return (
    <section className="card grid gap-5 p-4 md:p-5" aria-labelledby="gen-h">
      <div>
        <h2 id="gen-h" className="text-lg">
          Câu máy tự sinh & nội dung học tập
        </h2>
        <p className="text-sm text-muted">
          Ghép biển, Tình huống 3D, Sắp xếp xe, Xe nào đi trước – mỗi lượt máy sinh câu mới nên thống kê theo loại và chủ đề.
        </p>
      </div>
      {error && <Notice tone="warn">{error}</Notice>}
      {!data && !error && <Spinner />}
      {data && (
        <>
          {data.kinds.length === 0 ? (
            <p className="text-muted">Chưa có câu trả lời nào trong khoảng thời gian này.</p>
          ) : (
            <ul className="grid gap-2">
              {data.kinds.map((k) => (
                <li key={k.kind} className="grid grid-cols-[minmax(0,14rem)_1fr_8rem] items-center gap-3 text-sm">
                  <span className="font-bold">{kindName(k.kind)}</span>
                  <span className="h-4 overflow-hidden rounded-full bg-cream" aria-hidden>
                    <span className="block h-full rounded-full bg-safe" style={{ width: `${k.answers ? (k.correct / k.answers) * 100 : 0}%` }} />
                  </span>
                  <span className="tabular-nums">
                    {rate(k.correct, k.answers)} đúng · {formatNumber(k.answers)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <MiniTable
            title="Chủ đề sai nhiều nhất (≥ 3 lượt)"
            head={["Loại", "Tình huống / biển / câu", "Lượt", "% sai"]}
            rows={data.topics.map((t) => [kindName(t.kind), t.label ?? t.topic, formatNumber(t.answers), rate(t.wrong, t.answers)])}
          />
          <MiniTable
            title="Học sinh hay chọn sai gì"
            head={["Loại", "Chọn sai / hiểu sai", "Lượt"]}
            rows={data.misses.map((m) => {
              const mc = m.kind === "yield_scene" ? misconceptionByCode(m.miss) : undefined;
              return [kindName(m.kind), mc ? `${mc.name} – ${mc.fix}` : m.miss, formatNumber(m.n)];
            })}
          />
        </>
      )}
    </section>
  );
}

function MiniTable({ title, head, rows }: { title: string; head: string[]; rows: string[][] }) {
  return (
    <div>
      <h3 className="mb-2 font-bold">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Chưa có dữ liệu.</p>
      ) : (
        <div className="max-h-[24rem] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-muted">
              <tr>
                {head.map((h) => (
                  <th key={h} className="py-1 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line align-top">
                  {r.map((c, j) => (
                    <td key={j} className={`py-1 pr-3 ${j >= 2 ? "tabular-nums" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
