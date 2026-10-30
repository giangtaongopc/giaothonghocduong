// Quản trị – "Tự dựng ngã tư" (Thuật toán E): dựng nút giao, giải, lưu thành câu hỏi CHỜ DUYỆT; duyệt / loại các cảnh
// đã lưu (xem lại hình + lời giải; máy giải lại ngay trên trình duyệt để so với lời giải lúc lưu).
// SECURITY: chỉ ẩn / hiện giao diện – hàm SQL (migration 040) tự kiểm quyền "contest_bank" + đăng nhập 2 lớp.
import { useCallback, useEffect, useState } from "react";
import { RULESET_VERSION } from "../../../supabase/functions/_shared/algo/yield/rules.ts";
import { solve } from "../../../supabase/functions/_shared/algo/yield/solve.ts";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import {
  adminYieldBatchImport,
  adminYieldBatchReview,
  adminYieldBatches,
  adminYieldBatchSample,
  adminYieldSceneReview,
  adminYieldSceneSave,
  adminYieldScenes,
  type YieldBatch,
  type YieldSceneRow,
} from "@/lib/yieldApi";
import { generateYieldQuestion, yieldBankItem, yieldDigest, type YieldQuestion } from "../../../supabase/functions/_shared/algo/yield/question.ts";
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

const BATCH_STATUS: Record<YieldBatch["status"], string> = { pending: "Chờ duyệt", approved: "Đang dùng", rejected: "Đã loại", disabled: "Đã tắt" };

function secureSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0];
}

interface Sampled {
  id: string;
  q: YieldQuestion | null;
  match: boolean;
  ok: boolean;
}

/** Kho câu xếp hạng: sinh lô (hạt giống ngẫu nhiên an toàn) → nhập → xem 10 câu ngẫu nhiên (dựng lại, so mã băm) → duyệt. */
function YieldBank() {
  const [batches, setBatches] = useState<YieldBatch[] | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [sample, setSample] = useState<Sampled[]>([]);
  const load = useCallback(() => {
    adminYieldBatches()
      .then(setBatches)
      .catch((e: Error) => setMsg(e.message));
  }, []);
  useEffect(load, [load]);

  const make = async (n: number) => {
    setBusy(true);
    setMsg("");
    try {
      const items = [];
      for (let k = 0; k < n * 2 && items.length < n; k++) {
        const q = generateYieldQuestion(secureSeed());
        if (q) items.push(yieldBankItem(q));
      }
      const r = await adminYieldBatchImport(items);
      setMsg(`Đã nhập ${r.inserted} câu (bỏ qua ${r.skipped} câu trùng).`);
      load();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const view = async (b: YieldBatch) => {
    setOpen(b.id);
    setSample([]);
    try {
      const rows = await adminYieldBatchSample(b.id, 10);
      setSample(
        rows.map((r) => {
          const q = generateYieldQuestion(Number(r.seed));
          const match = !!q && yieldDigest(q) === r.digest && q.answer === r.answer;
          return { id: r.id, q, match, ok: match };
        }),
      );
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const review = async (b: YieldBatch, status: "approved" | "rejected" | "disabled") => {
    try {
      await adminYieldBatchReview(
        b.id,
        status,
        sample.map((x) => ({ id: x.id, ok: x.ok })),
      );
      setOpen(null);
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-extrabold">Kho câu xếp hạng “Xe nào đi trước?”</h2>
      <p className="text-sm text-muted">
        Máy sinh lô câu từ hạt giống ngẫu nhiên an toàn (chỉ cảnh luật xác định được). Lô chỉ được dùng ở chế độ xếp hạng sau khi người có quyền duyệt xem đủ 10
        câu ngẫu nhiên và đánh dấu đạt. Máy chủ dựng lại câu từ hạt giống và đối chiếu mã băm trước khi chấm.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => make(200)} disabled={busy}>
          Sinh lô 200 câu
        </Button>
        <Button variant="secondary" onClick={() => make(50)} disabled={busy}>
          Sinh lô 50 câu
        </Button>
      </div>
      {msg && <Notice tone="info">{msg}</Notice>}
      {batches?.length === 0 && <p className="text-muted">Chưa có lô nào.</p>}
      {batches?.map((b) => (
        <div key={b.id} className="card grid gap-2 p-3">
          <p className="flex flex-wrap items-center gap-2">
            <Badge tone={b.status === "approved" ? "safe" : b.status === "pending" ? "warn" : "danger"}>{BATCH_STATUS[b.status]}</Badge>
            <b>{b.n_items} câu</b>
            <span className="text-sm text-muted">
              {b.ruleset} · cách sinh v{b.engine} · {b.plays} lượt trả lời · {new Date(b.created_at).toLocaleString("vi-VN")}
            </span>
            <Button variant="ghost" onClick={() => view(b)}>
              Xem 10 câu ngẫu nhiên
            </Button>
          </p>
          {open === b.id && (
            <div className="grid gap-3">
              {sample.map((x, i) => (
                <div key={x.id} className="grid gap-2 rounded-xl border border-line p-2 md:grid-cols-[12rem_1fr]">
                  {x.q ? <YieldDiagram scene={x.q.scene} className="aspect-square w-full rounded-lg" /> : <span>Không dựng lại được</span>}
                  <div className="grid content-start gap-1 text-sm">
                    <p className="font-bold">
                      {i + 1}. {x.q?.question}
                    </p>
                    {x.q && <p>Đáp án: {x.q.options[x.q.answer].text}</p>}
                    {x.q && <p className="text-muted">{x.q.proof.join(" ")}</p>}
                    <p className={x.match ? "text-safe-ink" : "text-danger-ink"}>
                      {x.match ? "Dựng lại khớp kho (mã băm + đáp án)." : "KHÔNG khớp kho – không duyệt được."}
                    </p>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={x.ok}
                        disabled={!x.match}
                        onChange={(e) => setSample(sample.map((y) => (y.id === x.id ? { ...y, ok: e.target.checked } : y)))}
                      />
                      Câu đạt (đúng luật, hình rõ)
                    </label>
                  </div>
                </div>
              ))}
              {sample.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => review(b, "approved")} disabled={!sample.every((x) => x.ok)}>
                    Duyệt lô
                  </Button>
                  <Button variant="secondary" onClick={() => review(b, "rejected")}>
                    Loại lô
                  </Button>
                  {b.status === "approved" && (
                    <Button variant="ghost" onClick={() => review(b, "disabled")}>
                      Tắt lô
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </section>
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
      <YieldBank />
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
