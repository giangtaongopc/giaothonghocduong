// Quản trị – "Tự dựng ngã tư" (Thuật toán E): dựng nút giao, giải, lưu thành câu hỏi CHỜ DUYỆT; duyệt / loại các cảnh
// đã lưu (xem lại hình + lời giải; máy giải lại ngay trên trình duyệt để so với lời giải lúc lưu).
// SECURITY: chỉ ẩn / hiện giao diện – hàm SQL (migration 040) tự kiểm quyền "contest_bank" + đăng nhập 2 lớp.
import { useCallback, useEffect, useState } from "react";
import { RULESET_VERSION } from "../../../supabase/functions/_shared/algo/yield/rules.ts";
import { solve } from "../../../supabase/functions/_shared/algo/yield/solve.ts";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import { adminYieldSceneReview, adminYieldSceneSave, adminYieldScenes, type YieldSceneRow } from "@/lib/yieldApi";
import { YieldBuilder } from "@/yield/YieldBuilder";
import { YieldDiagram } from "@/yield/YieldDiagram";

const STATUS: Record<YieldSceneRow["status"], string> = { "cho-duyet": "Chờ duyệt", "da-duyet": "Đã duyệt", loai: "Đã loại" };

function Row({ r, onChange }: { r: YieldSceneRow; onChange: () => void }) {
  const [err, setErr] = useState("");
  const again = solve(r.scene);
  const same = again.status === r.solution.status && JSON.stringify(again.layers) === JSON.stringify(r.solution.layers);
  const set = async (s: YieldSceneRow["status"]) => {
    try {
      await adminYieldSceneReview(r.id, s);
      onChange();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const name = (id: string) => r.scene.vehicles.find((v) => v.id === id)?.label ?? id;
  const order = (layers: string[][]) => layers.map((l) => l.map(name).join(" + ")).join(" → ");
  return (
    <details className="card p-3">
      <summary className="flex cursor-pointer flex-wrap items-center gap-2">
        <b>{r.title}</b>
        <Badge tone={r.status === "da-duyet" ? "safe" : r.status === "loai" ? "danger" : "warn"}>{STATUS[r.status]}</Badge>
        <span className="text-sm text-muted">
          {new Date(r.created_at).toLocaleString("vi-VN")} · {r.ruleset}
          {r.mine ? " · của tôi" : ""}
        </span>
      </summary>
      <div className="mt-3 grid gap-3 md:grid-cols-[18rem_1fr]">
        <YieldDiagram scene={r.scene} className="aspect-square w-full rounded-xl" />
        <div className="grid content-start gap-2 text-sm">
          <p className="font-bold">Thứ tự lúc lưu: {order(r.solution.layers)}</p>
          {r.ruleset !== RULESET_VERSION || !same ? (
            <Notice tone="warn">
              Giải lại với bảng quy tắc hiện tại ({RULESET_VERSION}): {again.status === "ok" ? order(again.layers) : "luật không xác định được"} – xem lại trước
              khi duyệt.
            </Notice>
          ) : (
            <p className="text-safe-ink">Giải lại với bảng quy tắc hiện tại: khớp.</p>
          )}
          <ol className="list-decimal pl-5">
            {again.proof.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => set("da-duyet")} disabled={!same || again.status !== "ok"}>
              Duyệt
            </Button>
            <Button variant="secondary" onClick={() => set("loai")}>
              Loại
            </Button>
            {r.status !== "cho-duyet" && (
              <Button variant="ghost" onClick={() => set("cho-duyet")}>
                Trả về chờ duyệt
              </Button>
            )}
          </div>
          {err && <Notice tone="danger">{err}</Notice>}
        </div>
      </div>
    </details>
  );
}

export default function AdminYieldScenes() {
  const [rows, setRows] = useState<YieldSceneRow[] | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(() => {
    adminYieldScenes()
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(load, [load]);
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold">Tự dựng ngã tư (Thuật toán E)</h1>
      <Notice tone="info">
        Dựng nút giao, bấm “Giải”: máy suy luận theo Luật 36/2024/QH15 và QCVN 41:2024 (chỉ quy tắc có căn cứ nguyên văn). Cảnh luật không xác định được thì
        không lưu được. Câu lưu ở trạng thái chờ duyệt.
      </Notice>
      <YieldBuilder
        onSave={async (title, scene, sol) => {
          await adminYieldSceneSave(title, scene, sol);
          load();
        }}
      />
      <h2 className="text-xl font-extrabold">Cảnh đã lưu</h2>
      {err && <Notice tone="warn">{err}</Notice>}
      {!rows && !err && <Spinner label="Đang tải…" />}
      {rows?.length === 0 && <p className="text-muted">Chưa có cảnh nào.</p>}
      {rows?.map((r) => (
        <Row key={r.id} r={r} onChange={load} />
      ))}
    </div>
  );
}
