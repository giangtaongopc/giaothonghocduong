// Chuyên đề "Nhận biết các loại xe": 17 loại xe phổ thông, xem 3D (xoay, đèn ưu tiên nhấp nháy) hoặc 2D vẽ tay; mỗi xe: dấu
// hiệu nhận biết, thuộc loại gì theo Luật 36 (nguyên văn), gặp xe này em làm gì, biển báo liên quan. Cuối trang: trò
// "Ghép biển – ghép xe" (2D / 3D).
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Box, CheckCircle2, Image, RotateCcw, XCircle } from "lucide-react";
import { LawQuote } from "@/components/LawQuote";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import type { LawKey } from "@/content/law36";
import { GROUPS, type RoadVehicle } from "@/content/roadVehicles";
import { useLearn } from "@/learn/store";
import { SignIcon } from "@/signs/SignIcon";
import { QCVN41 } from "@/signs/qcvn41";
import { VehicleStage3D } from "@/vehicles3d/VehicleView3D";
import { VehicleSvg } from "@/vehicles3d/VehicleSvg";
import { makeQuiz, type QuizRound } from "@/vehicles3d/quiz";
import { answerFx } from "@/components/fx/answerFx";
import { RoadProgress } from "@/components/fx/RoadProgress";
import { playSound } from "@/fx/sound";
import { localize, useTx, type Tx } from "@/i18n/tx";
import { QuoteLines } from "@/i18n/RefQuote";
import { learningMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";

type Mode = "3d" | "2d";

function useMode(): [Mode, (m: Mode) => void] {
  const [mode, setMode] = useState<Mode>(() => {
    try {
      return (localStorage.getItem("nhan-biet-xe:mode") as Mode) || "3d";
    } catch {
      return "3d";
    }
  });
  const set = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem("nhan-biet-xe:mode", m);
    } catch {
      // bỏ qua
    }
  };
  return [mode, set];
}

function ModeSwitch({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  const tx = useTx("nhanBietXe");
  return (
    <div className="inline-flex rounded-full border-2 border-ink bg-white p-0.5" role="radiogroup" aria-label={tx("Cách xem")}>
      {(
        [
          ["3d", "3D", Box],
          ["2d", "2D", Image],
        ] as const
      ).map(([m, label, Icon]) => (
        <button
          key={m}
          role="radio"
          aria-checked={mode === m}
          onClick={() => setMode(m)}
          className={`inline-flex min-h-10 items-center gap-1 rounded-full px-4 font-bold ${mode === m ? "bg-primary" : "text-muted"}`}
        >
          <Icon className="size-4" aria-hidden /> {label}
        </button>
      ))}
    </div>
  );
}

/** Ô xem một xe: 3D (xoay) hoặc 2D. */
function Viewer({ v, mode, className = "h-[340px] md:h-[440px]" }: { v: RoadVehicle; mode: Mode; className?: string }) {
  const tx = useTx("nhanBietXe");
  const svg = <VehicleSvg id={v.model} label={tx("Hình 2D: {xe}", { xe: v.name })} className="h-full w-full" />;
  if (mode === "2d") return <div className={`grid place-items-center rounded-2xl border border-line bg-[#FFF8E7] p-4 ${className}`}>{svg}</div>;
  return (
    <SafeCanvas
      label={tx("{xe} 3D – kéo để xoay", { xe: v.name })}
      fallback={<div className={`grid place-items-center rounded-2xl border border-line bg-[#FFF8E7] p-4 ${className}`}>{svg}</div>}
      className={`overflow-hidden rounded-2xl border border-line bg-[#FFF8E7] ${className}`}
      allowShadows={false}
      quayZoom={1.4}
    >
      <VehicleStage3D id={v.model} />
    </SafeCanvas>
  );
}

// ── Trò chơi ghép biển – ghép xe ─────────────────────────────────────────────────────────────────────────────
const LIGHT_TEXT = { do: "đèn nhấp nháy màu ĐỎ", "xanh-do": "đèn nhấp nháy màu XANH và ĐỎ" } as const;

function question(q: QuizRound, name: (id: string) => string, tx: Tx): string {
  if (q.kind === "sign-to-vehicle")
    return q.ask === "cam"
      ? tx("Biển này CẤM xe nào đi vào?")
      : q.ask === "khong-cam"
        ? tx("Biển này KHÔNG cấm xe nào?")
        : tx("Xe nào dừng đón, trả khách ở chỗ có biển này?");
  if (q.kind === "vehicle-to-sign") return tx("Biển nào cấm {xe} đi vào?", { xe: name(q.vehicle).toLowerCase() });
  return tx("Xe ưu tiên nào có {den} khi đi làm nhiệm vụ?", { den: tx(LIGHT_TEXT[q.light]) });
}

function explain(q: QuizRound): { sign?: (typeof QCVN41)[keyof typeof QCVN41]; law?: LawKey } {
  if (q.kind === "sign-to-vehicle") return { sign: QCVN41[q.sign] };
  if (q.kind === "vehicle-to-sign") return { sign: QCVN41[q.answer] };
  return { law: q.light === "do" ? "D27_K3_A" : "D27_K3_B" };
}

function LightShow({ light }: { light: "do" | "xanh-do" }) {
  const tx = useTx("nhanBietXe");
  return (
    <div className="grid place-items-center gap-3 rounded-2xl border border-line bg-[#1F2A44] p-8">
      <div className="flex gap-1">
        <span className={`size-16 animate-blink rounded-full motion-reduce:animate-none ${light === "do" ? "bg-[#FF2A2A]" : "bg-[#1E6FF0]"}`} />
        <span className="size-16 animate-blink rounded-full bg-[#FF2A2A] motion-reduce:animate-none" style={{ animationDelay: "0.4s" }} />
      </div>
      <p className="font-bold text-white">{tx(LIGHT_TEXT[light])}</p>
    </div>
  );
}

/** Trò "Ghép biển – ghép xe" – dùng cả trong bài học "Biển báo quanh trường" (bản 2D cho nhẹ máy). */
export function SignVehicleGame({ mode = "3d" }: { mode?: Mode }) {
  const tx = useTx("nhanBietXe");
  const sx = useTx("bienBao");
  const { vehicles: rawVehicles, rules } = useLearn();
  const vehicles = useMemo(() => localize(rawVehicles, tx), [rawVehicles, tx]);
  const byId = (id: string) => vehicles.find((v) => v.id === id);
  const name = (id: string) => byId(id)?.name ?? id;
  const [rounds, setRounds] = useState<QuizRound[]>(() => makeQuiz(8, { vehicles, rules }));
  const [i, setI] = useState(0);
  const [trial, setTrial] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const N = rounds.length;
  const q = rounds[i];
  const done = i >= N;

  const restart = () => {
    setRounds(makeQuiz(8, { vehicles, rules }));
    setI(0);
    setPick(null);
    setTrial(null);
    setRight(0);
    setMarks([]);
  };
  // nội dung database về sau khi đã sinh lượt chơi từ bản trong code: em chưa chọn câu nào thì sinh lại theo bản mới
  const started = i > 0 || pick !== null || trial !== null;
  useEffect(() => {
    if (!started) setRounds(makeQuiz(8, { vehicles, rules }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawVehicles, rules]);
  const [marks, setMarks] = useState<boolean[]>([]);
  const choose = (o: string, el?: Element) => {
    if (pick) return;
    answerFx(o === q.answer, el);
    setMarks((m) => [...m.slice(0, i), o === q.answer]);
    setPick(o);
    if (o === q.answer) setRight((r) => r + 1);
  };

  if (N === 0) return <Notice title={tx("Chưa có câu hỏi")}>{tx("Bảng biển – xe đang được thầy cô soạn lại – em quay lại sau nhé.")}</Notice>;
  if (done)
    return (
      <div className="grid justify-items-center gap-3 rounded-2xl border border-line bg-white p-6 text-center">
        <p className="text-4xl" aria-hidden>
          {right === N ? "🏆" : "👍"}
        </p>
        <p className="text-xl font-bold">{tx("Em ghép đúng {dung}/{tong} câu.", { dung: right, tong: N })}</p>
        <Button onClick={restart}>
          <RotateCcw className="size-5" aria-hidden /> {tx("Chơi lượt mới")}
        </Button>
      </div>
    );

  const vehicleOptions = q.kind !== "vehicle-to-sign";
  // ô lớn bên trái: biển (câu biển → xe), xe (câu xe → biển), đèn (câu đèn → xe); khi đang chọn thử một xe thì hiện xe đó
  const shownVehicle = byId((vehicleOptions ? (pick ?? trial) : q.kind === "vehicle-to-sign" ? q.vehicle : null) ?? "");
  const ex = explain(q);

  return (
    <div className="grid gap-4">
      <p className="text-sm font-bold text-muted">{tx("Đúng {n} câu", { n: right })}</p>
      <RoadProgress current={i + 1} total={N} marks={marks} />
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-3">
          {q.kind === "sign-to-vehicle" && (
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
              <SignIcon code={q.sign} size={110} className="shrink-0" />
              <p className="font-bold">
                {tx("Biển số {so}", { so: q.sign })}
                {pick && <span className="block font-normal text-muted">“{sx(QCVN41[q.sign].name)}”</span>}
              </p>
            </div>
          )}
          {q.kind === "light-to-vehicle" && !shownVehicle && <LightShow light={q.light} />}
          {shownVehicle ? (
            <Viewer key={`${shownVehicle.id}-${mode}`} v={shownVehicle} mode={mode} className="h-[300px] md:h-[360px]" />
          ) : (
            q.kind === "sign-to-vehicle" && (
              <p className="rounded-2xl bg-cream p-4 text-sm text-muted">
                {tx("Bấm một xe bên phải để xem thử {kieu}, rồi bấm “Xác nhận”.", { kieu: mode === "3d" ? "3D" : "2D" })}
              </p>
            )
          )}
        </div>
        <div className="grid content-start gap-3">
          <p className="text-lg font-bold">{question(q, name, tx)}</p>
          <div className="grid grid-cols-3 gap-2">
            {(q.options as string[]).map((o) => {
              const state = !pick
                ? o === trial
                  ? "-translate-y-1 border-ink bg-primary-soft shadow-pop"
                  : "border-line bg-white"
                : o === q.answer
                  ? "border-safe bg-safe-soft"
                  : o === pick
                    ? "border-danger bg-danger-soft"
                    : "border-line bg-white opacity-50";
              return (
                <button
                  key={o}
                  onClick={() => (pick ? undefined : setTrial(o))}
                  disabled={!!pick}
                  aria-pressed={!pick ? o === trial : undefined}
                  className={`grid place-items-center gap-1 rounded-2xl border-[3px] p-2 text-xs font-bold transition ${state}`}
                >
                  {vehicleOptions ? (
                    <>
                      {byId(o) && <VehicleSvg id={byId(o)!.model} label={name(o)} className="w-full" />}
                      {name(o)}
                    </>
                  ) : (
                    <>
                      <SignIcon code={o as keyof typeof QCVN41} size={140} fluid />
                      {pick && o}
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {!pick && trial && (
            <Button onClick={(e) => choose(trial, e.currentTarget)}>
              <CheckCircle2 className="size-5" aria-hidden /> {tx("Xác nhận")}
            </Button>
          )}
          {pick && (
            <div
              className={`grid gap-2 rounded-2xl border p-3 text-sm ${pick === q.answer ? "border-safe/40 bg-safe-soft" : "border-danger/40 bg-danger-soft"}`}
              aria-live="polite"
            >
              <p className="flex items-center gap-2 font-bold">
                {pick === q.answer ? <CheckCircle2 className="size-5 text-safe" aria-hidden /> : <XCircle className="size-5 text-danger" aria-hidden />}
                {pick === q.answer
                  ? tx("Đúng rồi!")
                  : tx("Chưa đúng – đáp án: {da}.", { da: q.kind === "vehicle-to-sign" ? tx("biển số {so}", { so: q.answer }) : name(q.answer) })}
              </p>
              {ex.sign && (
                <div className="flex gap-2">
                  <SignIcon code={ex.sign.code as keyof typeof QCVN41} size={48} className="shrink-0" />
                  <p>
                    <b>
                      {tx("Biển số {so}", { so: ex.sign.code })} “{sx(ex.sign.name)}”
                    </b>
                    {"meaning" in ex.sign && ex.sign.meaning && (
                      <QuoteLines area="bienBao" lines={[ex.sign.meaning.join(" ")]} className="block italic text-muted" />
                    )}
                    <span className="block text-xs text-muted">QCVN 41:2024/BGTVT</span>
                  </p>
                </div>
              )}
              {ex.law && <LawQuote k={ex.law} />}
              <Button
                onClick={() => {
                  setPick(null);
                  setTrial(null);
                  if (i + 1 >= N) playSound("ui.complete");
                  setI(i + 1);
                }}
              >
                {i + 1 < N ? tx("Câu tiếp") : tx("Xem kết quả")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VehicleTypes() {
  const tx = useTx("nhanBietXe");
  const sx = useTx("bienBao");
  const [mode, setMode] = useMode();
  const { vehicles: rawVehicles } = useLearn();
  useContentMeta(learningMeta("/chuyen-de/nhan-biet-xe", tx, rawVehicles.length));
  const vehicles = useMemo(() => localize(rawVehicles, tx), [rawVehicles, tx]);
  const groups = useMemo(() => localize(GROUPS, tx), [tx]);
  const [id, setId] = useState("xe-buyt");
  const v = vehicles.find((x) => x.id === id) ?? vehicles[0];
  const currentGroup = v?.group ?? groups[0].id;
  const currentVehicles = vehicles.filter((x) => x.group === currentGroup);
  const chooseGroup = (group: (typeof GROUPS)[number]["id"]) => {
    const firstVehicle = vehicles.find((x) => x.group === group);
    if (firstVehicle) setId(firstVehicle.id);
  };
  useEffect(() => {
    if (location.hash === "#ghep") document.getElementById("ghep")?.scrollIntoView();
  }, []);

  return (
    <>
      <PageHeader
        eyebrow={tx("Chuyên đề · 3D & 2D")}
        title={tx("Nhận biết các loại xe")}
        intro={tx("{n} loại xe em hay gặp trên đường đi học: xe này thuộc loại gì theo luật, nhận ra bằng dấu hiệu nào, gặp nó em cần làm gì.", {
          n: vehicles.length,
        })}
      >
        <a href="#ghep" className="mt-2 inline-flex min-h-11 items-center gap-1 font-bold text-info">
          {tx("Chơi “Ghép biển – ghép xe”")} <ArrowRight className="size-4" aria-hidden />
        </a>
      </PageHeader>
      <Container className="grid gap-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold">{tx("Cách xem:")}</p>
          <ModeSwitch mode={mode} setMode={setMode} />
        </div>

        <section className="grid gap-3 rounded-2xl border border-line bg-cream p-3 sm:p-4" aria-labelledby="chon-xe">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-muted">{tx("Đang xem")}</p>
              <h2 id="chon-xe" className="text-xl">
                {v?.name ?? tx("Chọn xe")}
              </h2>
            </div>
            <p className="rounded-full bg-white px-3 py-1 text-sm font-bold text-muted">
              {tx("{i}/{n} trong nhóm", { i: currentVehicles.findIndex((x) => x.id === v?.id) + 1, n: currentVehicles.length })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={tx("Nhóm xe")}>
            {groups.map((group) => {
              const active = group.id === currentGroup;
              return (
                <button
                  key={group.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => chooseGroup(group.id)}
                  className={`min-h-10 shrink-0 rounded-full border-2 px-3 text-sm font-bold transition ${
                    active ? "border-ink bg-primary shadow-pop" : "border-line bg-white text-muted hover:border-ink"
                  }`}
                >
                  {group.emoji} {group.name}
                </button>
              );
            })}
          </div>

          <div
            className="flex gap-2 overflow-x-auto pb-1"
            aria-label={tx("Các xe thuộc nhóm {nhom}", { nhom: groups.find((g) => g.id === currentGroup)?.name ?? "" })}
          >
            {currentVehicles.map((vehicle, index) => {
              const active = vehicle.id === v?.id;
              return (
                <button
                  key={`${vehicle.id}-${vehicle.model}-${index}`}
                  onClick={() => setId(vehicle.id)}
                  aria-pressed={active}
                  className={`grid w-32 shrink-0 justify-items-center gap-1 rounded-2xl border-[3px] p-2 text-center text-xs font-bold transition sm:w-36 ${
                    active ? "border-ink bg-primary-soft shadow-pop" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  <VehicleSvg id={vehicle.model} label={vehicle.name} className="h-16 w-full" />
                  <span>{vehicle.name}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted">{tx("Chạm một xe để đổi hình xem và phần hướng dẫn ngay bên dưới.")}</p>
        </section>

        <section className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <Viewer key={`${v.id}-${mode}`} v={v} mode={mode} />
          <div className="grid content-start gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-muted">{groups.find((g) => g.id === v.group)!.name}</p>
              <h2 className="text-2xl">{v.name}</h2>
            </div>
            <div className="rounded-2xl border border-line bg-white p-3">
              <p className="font-bold">{tx("Nhận biết")}</p>
              <ul className="list-disc pl-5 text-sm">
                {v.recognize.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-muted">{tx("Màu sơn, hình dáng là minh hoạ.")}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-3">
              <p className="font-bold">{tx("Thuộc loại xe gì theo luật")}</p>
              {v.law.map((k) => (
                <LawQuote key={k} k={k} />
              ))}
            </div>
            <div className="rounded-2xl border-2 border-primary bg-primary-soft p-3">
              <p className="font-bold">{tx("Gặp xe này em cần")}</p>
              <ul className="grid gap-1 text-sm">
                {v.todo.map((t) => (
                  <li key={t.text}>
                    {t.text}
                    {t.law && <LawQuote k={t.law} />}
                  </li>
                ))}
              </ul>
              {v.blindSpot !== undefined && (
                <Link
                  to={`/chuyen-de/diem-mu${v.blindSpot ? `/${v.blindSpot}` : ""}`}
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-info"
                >
                  {tx("Xem điểm mù của xe này")} <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
            {v.signs && (
              <div className="flex flex-wrap gap-3 rounded-2xl border border-line bg-white p-3">
                {v.signs.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm">
                    <SignIcon code={s} size={44} />
                    <span>
                      <b>{s}</b> {sx(QCVN41[s].name)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-4" aria-labelledby="thu-vien-xe">
          <div>
            <p className="text-sm font-bold text-muted">{tx("THƯ VIỆN ĐẦY ĐỦ")}</p>
            <h2 id="thu-vien-xe" className="text-2xl">
              {tx("Khám phá đủ {n} loại xe", { n: vehicles.length })}
            </h2>
            <p className="mt-1 text-sm text-muted">{tx("Em cũng có thể chọn xe tại đây để xem lại phía trên.")}</p>
          </div>
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="mb-2 text-xl">
                {g.emoji} {g.name}
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {vehicles
                  .filter((x) => x.group === g.id)
                  .map((x, index) => (
                    <button
                      key={`${x.id}-${x.model}-${index}`}
                      onClick={() => {
                        setId(x.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      aria-pressed={v.id === x.id}
                      className={`grid justify-items-center gap-1 rounded-2xl border-[3px] p-2 text-sm font-bold ${v.id === x.id ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
                    >
                      <VehicleSvg id={x.model} label={x.name} className="w-full" />
                      {x.name}
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </section>

        <section id="ghep" className="grid scroll-mt-24 gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl">🧩 {tx("Ghép biển – ghép xe")}</h2>
            <ModeSwitch mode={mode} setMode={setMode} />
          </div>
          <p className="text-sm text-muted">
            {tx("Biển cấm loại xe nào? Xe nào bị biển này cấm? Đèn nhấp nháy màu gì là xe nào? Bấm chọn để xem thử, rồi “Xác nhận”.")}
          </p>
          <SignVehicleGame mode={mode} />
        </section>

        <Notice title={tx("Nguồn và giới hạn")}>
          {tx(
            "Loại xe theo Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 Điều 34; xe ưu tiên và màu đèn theo Điều 27. Biển báo theo QCVN 41:2024/BGTVT (tên, ý nghĩa chép từ ảnh trang, đang chờ thầy cô đối chiếu). Hình 3D, 2D, màu sơn, chữ trên xe là minh hoạ – không theo kiểu xe thật nào.",
          )}
        </Notice>
      </Container>
    </>
  );
}
