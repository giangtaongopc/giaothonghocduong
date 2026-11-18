// Trang "Tình huống biến đổi" (Thuật toán A): mỗi lần là một CẢNH MỚI do máy sinh từ mẫu đã duyệt (đổi địa hình, hướng,
// thời tiết, xe xung quanh, khoảng cách, tốc độ…) nhưng ĐÁP ÁN và lời giải thích giữ nguyên theo mẫu – học hiểu, không
// học thuộc. Mỗi biến thể đã được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.
//  - Luyện tập: trình duyệt tự sinh, tự chấm; ưu tiên mẫu ít gặp và mã hiểu sai đến hạn ôn; không lặp biến thể gần đây.
//  - Xếp hạng: máy chủ chọn câu trong kho đã duyệt, chỉ gửi cảnh; máy chủ chấm (Edge Function scenario-play).
import { useEffect, useMemo, useState } from "react";
import { sampleVariant, type ScenTemplate, type ScenVariant } from "../../../supabase/functions/_shared/algo/scenario.ts";
import { dueCodes } from "../../../supabase/functions/_shared/algo/learning.ts";
import { TEMPLATES, templateById } from "../../../supabase/functions/_shared/algo/templates/index.ts";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { deviceId } from "@/lib/contestRoomsApi";
import { vnToday } from "@/lib/legal";
import { publicProvisions } from "@/lib/legalApi";
import { approvedTemplates, rankAnswer, rankItem, rankStart, type RankItem, type RankStart } from "@/lib/scenarioApi";
import { generateFrom, pickTemplate } from "@/scenarioA/generate";
import { loadPractice, localResult, practiceSeed, recordPractice, savePractice, templateMeta } from "@/scenarioA/local";
import { QuestionView, type QuestionResult } from "@/scenarioA/QuestionView";
import { questionClipOf, verifyVariant, type Verification } from "@/scenarioA/sim";
import type { ReplayClip } from "@/game/replay/recorder";
import { RoadProgress } from "@/components/fx/RoadProgress";

interface Current {
  t: ScenTemplate;
  v: ScenVariant;
  ver: Verification;
}

function Practice({ pool }: { pool: ScenTemplate[] }) {
  const [cur, setCur] = useState<Current | null>(null);
  const [result, setResult] = useState<QuestionResult | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const next = () => {
    setBusy(true);
    setResult(null);
    setErr("");
    // sinh + mô phỏng kiểm chứng mất vài trăm mili giây – nhường một nhịp để hiện vòng quay
    setTimeout(() => {
      const st = loadPractice();
      const seed = practiceSeed();
      const t = pickTemplate(pool, seed, { recent: st.templates, due: dueCodes(st.cards, vnToday()) });
      const g = t ? generateFrom(t, seed, { recent: new Set(st.hashes) }) : null;
      if (!t || !g || !g.ok) setErr("Chưa sinh được tình huống, bấm thử lại nhé.");
      else setCur({ t, v: g.variant, ver: g.verification });
      setBusy(false);
    }, 30);
  };

  useEffect(next, []);

  if (err) return <Notice tone="warn">{err}</Notice>;
  if (!cur) return <Spinner label="Đang dựng tình huống mới…" />;
  const answer = async (choice: number) => {
    savePractice(recordPractice(loadPractice(), cur.t, cur.v, choice, vnToday()));
    setResult(localResult(cur.t, cur.v, cur.ver, choice, await publicProvisions(cur.t.provisions)));
  };
  return (
    <QuestionView
      title={cur.t.title}
      question={cur.v.question}
      options={cur.v.options.map((o) => o.text)}
      actors={cur.v.actors}
      layers={cur.v.layers}
      clip={cur.ver.questionClip}
      result={result}
      busy={busy}
      onAnswer={answer}
      footer={
        <Button onClick={next} loading={busy}>
          Tình huống mới
        </Button>
      }
    />
  );
}

function Ranked() {
  const [s, setS] = useState<RankStart | null>(null);
  const [item, setItem] = useState<RankItem | null>(null);
  const [clip, setClip] = useState<ReplayClip | null>(null);
  const [result, setResult] = useState<QuestionResult | null>(null);
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = async (sess: RankStart, idx: number) => {
    setBusy(true);
    setResult(null);
    try {
      const it = await rankItem(sess, idx);
      setItem(it);
      setClip(questionClipOf(it.scene));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const start = async () => {
    setErr("");
    setBusy(true);
    try {
      const sess = await rankStart(deviceId(), 5);
      setS(sess);
      setScore(0);
      await load(sess, 0);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  const answer = async (choice: number) => {
    if (!s || !item) return;
    setBusy(true);
    try {
      const r = await rankAnswer(s, item.idx, choice);
      setScore((x) => x + (r.points ?? 0));
      // máy chủ đã chấm – giờ mới có mã mẫu + hạt giống: dựng lại trên máy để phát lại "nếu bạn chọn B thì…"
      const t = templateById(r.replay.template, r.replay.version);
      let res: QuestionResult | null = null;
      if (t) {
        const sv = sampleVariant(t, r.replay.seed);
        if (sv.ok) res = localResult(t, sv.variant, verifyVariant(t, sv.variant), choice, r.provisions);
      }
      setResult({
        choice,
        isCorrect: r.is_correct,
        points: r.points,
        lesson: r.lesson,
        provisions: r.provisions,
        provisionCodes: r.provision_codes,
        options: r.explain.map((o, k) => ({ ...o, clip: res?.options[k]?.clip ?? null })),
      });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!s)
    return (
      <div className="grid gap-3">
        <p>5 câu, mỗi câu 45 giây. Máy chủ chọn câu và chấm; đăng nhập (tài khoản được lưu điểm) thì điểm cộng vào bảng xếp hạng.</p>
        {err && <Notice tone="warn">{err}</Notice>}
        <Button onClick={start} loading={busy}>
          Bắt đầu xếp hạng
        </Button>
      </div>
    );
  if (!item || !clip) return err ? <Notice tone="warn">{err}</Notice> : <Spinner />;
  const last = item.idx + 1 >= item.total;
  return (
    <div className="grid gap-3">
      <p className="font-bold">{score} điểm</p>
      <RoadProgress current={item.idx + 1} total={item.total} />
      {err && <Notice tone="warn">{err}</Notice>}
      <QuestionView
        title={`Câu ${item.idx + 1}`}
        question={item.scene.question}
        options={item.scene.options}
        actors={item.scene.actors}
        layers={item.scene.layers}
        clip={clip}
        result={result}
        busy={busy}
        onAnswer={answer}
        footer={
          last ? (
            <Button onClick={() => setS(null)}>Xong – tổng {score} điểm. Chơi lượt mới</Button>
          ) : (
            <Button onClick={() => load(s, item.idx + 1)} loading={busy}>
              Câu tiếp
            </Button>
          )
        }
      />
    </div>
  );
}

export default function ScenarioPlay() {
  const [approved, setApproved] = useState<{ id: string; version: number; content_hash: string }[] | null>(null);
  const [tab, setTab] = useState<"luyen" | "xep-hang">("luyen");
  useEffect(() => {
    approvedTemplates().then(setApproved);
  }, []);
  // Chỉ mẫu ĐÃ DUYỆT và nội dung trong trang trùng đúng bản đã duyệt (mã băm)
  const pool = useMemo(
    () => TEMPLATES.filter((t) => approved?.some((a) => a.id === t.id && a.version === t.version && a.content_hash === templateMeta(t).content_hash)),
    [approved],
  );
  return (
    <Container className="py-6">
      <PageHeader
        eyebrow="Thử nghiệm"
        title="Tình huống biến đổi"
        intro="Mỗi lần một cảnh mới – đường, thời tiết, xe xung quanh, khoảng cách đều đổi – nhưng cách xử lý an toàn thì không đổi. Hiểu vì sao, đừng học thuộc."
      />
      <div className="my-4 flex gap-2" role="tablist">
        {(
          [
            ["luyen", "Luyện tập"],
            ["xep-hang", "Xếp hạng"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`min-h-11 rounded-full px-4 font-bold ${tab === k ? "bg-ink text-white" : "border-2 border-line bg-white"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {approved === null ? (
        <Spinner />
      ) : tab === "xep-hang" ? (
        <Ranked />
      ) : pool.length === 0 ? (
        <Notice tone="info" title="Chưa có mẫu tình huống nào được duyệt">
          Mẫu chỉ được dùng khi thầy cô đã đối chiếu căn cứ pháp lý và mẫu đã qua kiểm định 1.000 hạt giống.
        </Notice>
      ) : (
        <Practice pool={pool} />
      )}
    </Container>
  );
}
