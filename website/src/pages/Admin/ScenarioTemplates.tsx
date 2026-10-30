// Quản trị "Tình huống biến đổi" (Thuật toán A – migration 038): mẫu tình huống có duyệt + kho câu sinh sẵn.
//  - Mẫu (nội dung trong mã nguồn): đăng ký bản ghi duyệt → kiểm định 1.000 hạt giống NGAY TRÊN TRÌNH DUYỆT (A8) → duyệt
//    (máy chủ chặn khi kiểm định chưa đạt / chưa khớp nội dung / mã căn cứ chưa đối chiếu) → xem thử từng hạt giống.
//  - Kho câu: sinh lô (hạt giống ngẫu nhiên an toàn, phân tầng địa hình × độ khó) → nhập → người duyệt xem câu NGẪU
//    NHIÊN trong lô (máy dựng lại + chạy lại mô phỏng từng câu) → bật lô cho chế độ xếp hạng.
// Quyền: contest_bank (đăng ký, kiểm định, sinh lô), contest_review (duyệt mẫu, duyệt lô) + đăng nhập 2 lớp.
import { useCallback, useEffect, useState } from "react";
import { sampleVariant, type ScenTemplate } from "../../../supabase/functions/_shared/algo/scenario.ts";
import { TEMPLATES, templateById } from "../../../supabase/functions/_shared/algo/templates/index.ts";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import { LEGAL_CODE_PROBLEM_LABELS } from "@/lib/legal";
import { publicProvisions } from "@/lib/legalApi";
import {
  adminScenImport,
  adminScenOverview,
  adminScenRegister,
  adminScenReview,
  adminScenSample,
  adminScenSaveValidation,
  adminScenStatus,
  type AdminScenBatch,
  type AdminScenOverview,
  type AdminScenTemplate,
} from "@/lib/scenarioApi";
import { buildBank, generateFrom, validateTemplate, type ValidationReport } from "@/scenarioA/generate";
import { localResult, practiceSeed, templateMeta } from "@/scenarioA/local";
import { QuestionView, type QuestionResult } from "@/scenarioA/QuestionView";
import { verifyVariant } from "@/scenarioA/sim";

const PROBLEM_LABELS: Record<string, string> = {
  validation_missing: "chưa có kiểm định khớp nội dung mẫu",
  validation_too_small: "kiểm định chưa đủ số hạt giống",
  validation_failed: "kiểm định chưa đạt ngưỡng",
  provisions_missing: "mẫu chưa có mã căn cứ",
  ...LEGAL_CODE_PROBLEM_LABELS,
};
const pct = (x: number) => `${(x * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;

function ValidationSummary({ r }: { r: ValidationReport }) {
  return (
    <p className="text-sm">
      {r.seeds} hạt giống · thành công {pct(r.successRate)} · {r.distinct} biến thể khác nhau · vị trí đáp án {r.answerPositions.join("/")} · loại do phản chứng{" "}
      {pct(r.counterfactualRejectRate)} · {r.avgMs} ms/câu · {r.pass ? "ĐẠT" : "CHƯA ĐẠT"}
    </p>
  );
}

function Preview({ t }: { t: ScenTemplate }) {
  const [seed, setSeed] = useState(1);
  const [view, setView] = useState<ReturnType<typeof build> | null>(null);
  const [result, setResult] = useState<QuestionResult | null>(null);
  function build(s: number) {
    const g = generateFrom(t, s, { maxTries: 1 });
    return g.ok ? g : null;
  }
  return (
    <div className="grid gap-2 rounded-2xl border border-line p-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid text-sm font-bold">
          Hạt giống
          <input
            type="number"
            min={0}
            max={4294967295}
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            className="min-h-11 w-40 rounded-xl border-2 border-line px-2"
          />
        </label>
        <Button
          variant="secondary"
          onClick={() => {
            setResult(null);
            setView(build(seed >>> 0));
          }}
        >
          Dựng cảnh
        </Button>
        {view && (
          <Button
            variant="secondary"
            onClick={async () => setResult(localResult(t, view.variant, view.verification, view.variant.answer, await publicProvisions(t.provisions)))}
          >
            Hiện đáp án + mô phỏng phản chứng
          </Button>
        )}
      </div>
      {view === null ? null : (
        <QuestionView
          title={t.title}
          question={view.variant.question}
          options={view.variant.options.map((o) => o.text)}
          actors={view.variant.actors}
          layers={view.variant.layers}
          clip={view.verification.questionClip}
          result={result}
          onAnswer={async (k) => setResult(localResult(t, view.variant, view.verification, k, await publicProvisions(t.provisions)))}
        />
      )}
    </div>
  );
}

function TemplateCard({ t, row, ov, reload }: { t: ScenTemplate; row: AdminScenTemplate | undefined; ov: AdminScenOverview; reload: () => void }) {
  const meta = templateMeta(t);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "danger" | "info"; text: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(false);
  const same = row?.content_hash === meta.content_hash;
  const act = async (label: string, fn: () => Promise<string>) => {
    setBusy(label);
    setMsg(null);
    try {
      setMsg({ tone: "safe", text: await fn() });
      reload();
    } catch (e) {
      setMsg({ tone: "danger", text: (e as Error).message });
    } finally {
      setBusy("");
    }
  };
  const problems = [...(row?.legal_problems ?? [])];
  return (
    <article className="grid gap-2 rounded-2xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-extrabold">{t.title}</h3>
        <code className="text-sm">
          {t.id}@{t.version}
        </code>
        {!row ? <Badge tone="warn">Chưa đăng ký</Badge> : !same ? <Badge tone="danger">Nội dung đã đổi so với bản đăng ký</Badge> : null}
        {row?.status === "approved" && same && <Badge tone="safe">Đã duyệt</Badge>}
        {row?.status === "draft" && <Badge tone="info">Nháp</Badge>}
        {row?.status === "retired" && <Badge tone="warn">Ngừng dùng</Badge>}
      </div>
      <p className="text-sm">{t.lesson}</p>
      <p className="text-sm">
        Căn cứ: {t.provisions.join(", ")} · vai: {t.role === "motorbike" ? "xe máy" : "tài xế xe tải"}
      </p>
      {row?.validation ? <ValidationSummary r={row.validation} /> : <p className="text-sm text-muted">Chưa kiểm định.</p>}
      {problems.length > 0 && <p className="text-sm text-danger-ink">Căn cứ chưa đạt: {problems.map((p) => PROBLEM_LABELS[p] ?? p).join("; ")}</p>}
      {busy === "validate" && <p className="text-sm font-bold">Đang kiểm định {progress}/1000…</p>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="flex flex-wrap gap-2">
        {ov.can_bank && !same && (
          <Button
            variant="secondary"
            loading={busy === "reg"}
            onClick={() => act("reg", async () => ((await adminScenRegister(meta)).changed ? "Đã đăng ký phiên bản mẫu." : "Không có gì thay đổi."))}
          >
            Đăng ký mẫu
          </Button>
        )}
        {ov.can_bank && same && (
          <Button
            variant="secondary"
            loading={busy === "validate"}
            onClick={() =>
              act("validate", async () => {
                const r = await validateTemplate(t, { seeds: ov.min_seeds, yieldEvery: 2, onProgress: (d) => setProgress(d) });
                await adminScenSaveValidation(t.id, t.version, r);
                return `Kiểm định xong: thành công ${pct(r.successRate)} – ${r.pass ? "ĐẠT" : "CHƯA ĐẠT"}.`;
              })
            }
          >
            Kiểm định {ov.min_seeds.toLocaleString("vi-VN")} hạt giống
          </Button>
        )}
        {ov.can_review && same && row?.status !== "approved" && (
          <Button
            loading={busy === "approve"}
            onClick={() => act("approve", async () => (await adminScenStatus(t.id, t.version, "approved"), "Đã duyệt mẫu."))}
          >
            Duyệt mẫu
          </Button>
        )}
        {ov.can_review && row?.status === "approved" && (
          <Button
            variant="secondary"
            loading={busy === "retire"}
            onClick={() => act("retire", async () => (await adminScenStatus(t.id, t.version, "retired"), "Đã ngừng dùng mẫu."))}
          >
            Ngừng dùng
          </Button>
        )}
        {ov.can_bank && same && (
          <Button
            variant="secondary"
            loading={busy === "bank"}
            onClick={() =>
              act("bank", async () => {
                const b = await buildBank(t, { count: 100, startSeed: practiceSeed(), yieldEvery: 2, onProgress: (d) => setProgress(d) });
                const r = await adminScenImport(b);
                return `Đã nhập lô ${r.inserted} câu (bỏ qua ${r.skipped} câu trùng). Lô chờ duyệt.`;
              })
            }
          >
            Sinh lô 100 câu
          </Button>
        )}
        <Button variant="secondary" onClick={() => setPreview((p) => !p)}>
          {preview ? "Đóng xem thử" : "Xem thử theo hạt giống"}
        </Button>
      </div>
      {preview && <Preview t={t} />}
    </article>
  );
}

interface Checked {
  id: string;
  seed: number;
  ok: boolean;
  why: string;
}

function BatchRow({ b, ov, reload }: { b: AdminScenBatch; ov: AdminScenOverview; reload: () => void }) {
  const [checked, setChecked] = useState<Checked[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const t = templateById(b.template_id, b.template_version);
  const check = async () => {
    setBusy(true);
    setMsg("");
    try {
      const sample = await adminScenSample(b.id, ov.review_sample);
      const out: Checked[] = [];
      for (const it of sample) {
        // dựng lại từ hạt giống + chạy lại mô phỏng: phải trùng kho và vẫn đạt (đúng an toàn, sai nguy hiểm)
        const r = t ? sampleVariant(t, Number(it.seed)) : null;
        let why = "";
        if (!t) why = "không có mẫu trong mã nguồn";
        else if (!r || !r.ok) why = "không dựng lại được";
        else if (r.variant.hash !== it.hash || r.variant.answer !== it.answer || r.variant.options.map((o) => o.id).join() !== it.options.join())
          why = "không trùng kho";
        else if (!verifyVariant(t, r.variant).ok) why = "mô phỏng không còn đạt";
        out.push({ id: it.id, seed: Number(it.seed), ok: why === "", why });
        await new Promise((res) => setTimeout(res, 0));
      }
      setChecked(out);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const review = async (status: "approved" | "rejected" | "disabled") => {
    setBusy(true);
    try {
      await adminScenReview(
        b.id,
        status,
        (checked ?? []).map(({ id, ok }) => ({ id, ok })),
      );
      reload();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const STATUS: Record<AdminScenBatch["status"], string> = { pending: "Chờ duyệt", approved: "Đang dùng", rejected: "Từ chối", disabled: "Đã tắt" };
  return (
    <li className="grid gap-2 rounded-2xl border border-line bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <code className="text-sm">
          {b.template_id}@{b.template_version}
        </code>
        <span className="text-sm">
          {b.n_items} câu · {b.plays} lượt chơi · {new Date(b.created_at).toLocaleString("vi-VN")}
        </span>
        <Badge tone={b.status === "approved" ? "safe" : b.status === "pending" ? "info" : "warn"}>{STATUS[b.status]}</Badge>
      </div>
      {msg && <Notice tone="danger">{msg}</Notice>}
      {ov.can_review && b.status === "pending" && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" loading={busy} onClick={check}>
            Xem {ov.review_sample} câu ngẫu nhiên
          </Button>
          {checked && checked.every((c) => c.ok) && (
            <Button loading={busy} onClick={() => review("approved")}>
              Bật lô
            </Button>
          )}
          <Button variant="secondary" loading={busy} onClick={() => review("rejected")}>
            Từ chối
          </Button>
        </div>
      )}
      {ov.can_review && b.status === "approved" && (
        <Button variant="secondary" loading={busy} onClick={() => review("disabled")}>
          Tắt lô
        </Button>
      )}
      {checked && (
        <ul className="text-sm">
          {checked.map((c) => (
            <li key={c.id}>
              Hạt giống {c.seed}: {c.ok ? "đạt (dựng lại trùng kho, mô phỏng đạt)" : `KHÔNG ĐẠT – ${c.why}`}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function ScenarioTemplates() {
  const [ov, setOv] = useState<AdminScenOverview | null>(null);
  const [err, setErr] = useState("");
  const reload = useCallback(() => {
    adminScenOverview()
      .then(setOv)
      .catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(reload, [reload]);
  if (err) return <Notice tone="danger">{err}</Notice>;
  if (!ov) return <Spinner />;
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold">Mẫu tình huống & kho câu sinh sẵn</h1>
      <Notice tone="info">
        Máy chỉ đổi CẢNH, không đổi ĐÁP ÁN. Duyệt mẫu khi: kiểm định {ov.min_seeds.toLocaleString("vi-VN")} hạt giống đạt từ {ov.min_success_pct}% và mọi mã căn
        cứ đã đối chiếu trong Kho căn cứ pháp lý. Bật lô câu sau khi xem {ov.review_sample} câu ngẫu nhiên đều đạt.
      </Notice>
      <section className="grid gap-3">
        {TEMPLATES.map((t) => (
          <TemplateCard key={`${t.id}@${t.version}`} t={t} row={ov.templates.find((r) => r.id === t.id && r.version === t.version)} ov={ov} reload={reload} />
        ))}
      </section>
      <section className="grid gap-2">
        <h2 className="text-xl font-extrabold">Lô câu</h2>
        {ov.batches.length === 0 ? (
          <p className="text-muted">Chưa có lô nào.</p>
        ) : (
          <ul className="grid gap-2">
            {ov.batches.map((b) => (
              <BatchRow key={b.id} b={b} ov={ov} reload={reload} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
