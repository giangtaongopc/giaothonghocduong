// Trò "Kiểm tra xe trước khi đi" (/chuyen-de/kiem-tra-xe): chọn xe đạp / xe đạp điện / xe máy điện / xe gắn máy, kiểm từng
// bộ phận trên mô hình 3D (dùng lại mô hình bóc tách của trang Cấu tạo xe), đánh giá Đạt / Cần sửa theo điều em thấy, rồi kết
// luận xe đi được hay phải sửa trước. Dữ liệu, chấm điểm: src/checkup/checkup.ts (có căn cứ Nghị định 151, 168, QCVN 68).
import { learningMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { BatteryCharging, Bike, Boxes, CircleCheck, CircleX, RotateCcw, Wrench } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { PartBasisQuote } from "@/components/PartBasisQuote";
import { playSound } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { ExplodeModel, ExplodeStage } from "@/explode/kit";
import { VEHICLES } from "@/explode/vehicles";
import { useTx, type Tx } from "@/i18n/tx";
import { CHECK_VEHICLES, gradeRound, makeRound, type CheckResult, type CheckVehicle, type Verdict } from "@/checkup/checkup";

const newSeed = () => Date.now() % 1_000_000_007;

export default function VehicleCheck() {
  const tx = useTx("kiemTraXe");
  useContentMeta((seo) => learningMeta("/chuyen-de/kiem-tra-xe", seo));
  const px = useTx("cauTaoXe");
  const [vid, setVid] = useState<CheckVehicle>("xe-dap-dien");
  const [seed, setSeed] = useState(newSeed);
  const round = useMemo(() => makeRound(vid, seed), [vid, seed]);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<{ verdict: Verdict; r: CheckResult } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [exploded, setExploded] = useState(false);
  const base = VEHICLES.find((v) => v.id === vid)!;
  // tên bộ phận trên hình 3D: dùng chung từ điển trang Cấu tạo xe
  const model = useMemo(() => ({ ...base, parts: base.parts.map((p) => ({ ...p, name: px(p.name) })) }), [base, px]);
  const raw = CHECK_VEHICLES.find((v) => v.id === vid)!;
  const meta = { ...raw, name: tx(raw.name) };
  const done = round.seen.filter((s) => s.item.id in answers).length;
  const all = done === round.seen.length;

  const restart = (v: CheckVehicle = vid) => {
    setVid(v);
    setSeed(newSeed());
    setAnswers({});
    setResult(null);
    setPicked(null);
  };
  const finish = (verdict: Verdict) => {
    const r = gradeRound(round, answers, verdict);
    fxActivityStart();
    setResult({ verdict, r });
    playSound(r.score === 100 ? "ui.complete" : "ui.wrong");
    setPicked(null);
  };

  return (
    <>
      <PageHeader
        eyebrow={tx("Chuyên đề · Trò chơi 3D")}
        title={tx("Kiểm tra xe trước khi đi")}
        intro={tx(
          "Trước khi dắt xe ra đường, kiểm nhanh phanh, còi, đèn, gương, lốp… Mỗi lượt xe có thể có vài chỗ hỏng (cũng có lượt xe tốt hoàn toàn) – đọc điều em thấy khi kiểm, chọn Đạt hay Cần sửa, rồi kết luận xe có đi được không.",
        )}
      >
        <div className="mt-2 flex flex-wrap gap-x-4">
          <Link to="/chuyen-de/cau-tao-xe" className="min-h-11 inline-flex items-center gap-1 font-bold text-info">
            <Boxes className="size-4" aria-hidden /> {tx("Xem cấu tạo xe (bóc tách 3D)")}
          </Link>
          <Link to="/chuyen-de/sac-pin-an-toan" className="min-h-11 inline-flex items-center gap-1 font-bold text-info">
            <BatteryCharging className="size-4" aria-hidden /> {tx("Sạc pin xe điện an toàn")}
          </Link>
        </div>
      </PageHeader>
      <Container className="grid gap-6 py-6">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tx("Chọn xe cần kiểm tra")}>
          {CHECK_VEHICLES.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={vid === x.id}
              onClick={() => restart(x.id)}
              className={`min-h-11 rounded-full border-2 px-4 font-bold ${vid === x.id ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
            >
              {tx(x.name)}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="grid content-start gap-2 lg:sticky lg:top-20">
            <SafeCanvas
              label={tx("{xe} 3D – bộ phận đang kiểm được làm nổi bật", { xe: meta.name })}
              fallback={
                <div className="grid h-full place-items-center rounded-2xl bg-cream p-4 text-center text-muted">
                  {tx("Máy chưa hiển thị được 3D – vẫn kiểm tra được theo danh sách bên cạnh.")}
                </div>
              }
              className="h-[300px] overflow-hidden rounded-2xl border border-line bg-[#FFF8E7] md:h-[460px]"
              allowShadows={false}
              quayZoom={0.72}
            >
              <ExplodeStage
                key={model.id}
                camera={model.camera}
                target={model.target}
                exploded={exploded}
                explodedCamera={model.explodedCamera}
                realistic={model.realistic}
              >
                <ExplodeModel parts={model.parts} exploded={exploded} picked={picked} onPick={(id) => setPicked((cur) => (id === cur ? null : id))} />
              </ExplodeStage>
            </SafeCanvas>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setExploded((e) => !e)} className="min-h-11 rounded-full border-2 border-ink bg-white px-4 font-bold">
                <Boxes className="mr-1 inline size-5" aria-hidden />
                {exploded ? tx("Ghép lại") : tx("Bóc tách")}
              </button>
              <p className="text-xs text-muted">{tx("Bấm vào một mục kiểm tra để làm nổi bật bộ phận đó trên xe · kéo để xoay xe")}</p>
            </div>
          </div>

          <div className="grid content-start gap-3">
            {result ? (
              <ResultPanel
                round={round}
                answers={answers}
                result={result}
                rider={meta.rider}
                name={meta.name}
                onAgain={() => restart()}
                onPick={setPicked}
                tx={tx}
              />
            ) : (
              <>
                <p className="rounded-2xl bg-cream p-3 text-sm font-bold">{tx("Đã kiểm {n}/{tong} mục", { n: done, tong: round.seen.length })}</p>
                <ol className="grid gap-3">
                  {round.seen.map((s, i) => {
                    const a = answers[s.item.id];
                    const set = (bad: boolean) => {
                      setAnswers((x) => ({ ...x, [s.item.id]: bad }));
                      setPicked(s.item.part);
                    };
                    return (
                      <li
                        key={s.item.id}
                        className={`grid gap-2 rounded-2xl border-2 p-3 ${picked === s.item.part ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
                      >
                        <button type="button" onClick={() => setPicked(s.item.part)} className="text-left">
                          <span className="block font-extrabold">
                            {i + 1}. {tx(s.item.name)}
                          </span>
                          <span className="block text-sm text-muted">{tx("Cách kiểm: {cach}", { cach: tx(s.item.how) })}</span>
                        </button>
                        <p className="rounded-xl bg-cream px-3 py-2">
                          <span className="font-bold">{tx("Em thấy:")}</span> {tx(s.text)}
                        </p>
                        <div className="grid grid-cols-2 gap-2" role="group" aria-label={tx("Đánh giá: {muc}", { muc: tx(s.item.name) })}>
                          <button
                            type="button"
                            aria-pressed={a === false}
                            onClick={() => set(false)}
                            className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-full border-2 font-bold ${a === false ? "border-safe-ink bg-safe-ink text-white" : "border-line bg-white"}`}
                          >
                            <CircleCheck className="size-5" aria-hidden /> {tx("Đạt")}
                          </button>
                          <button
                            type="button"
                            aria-pressed={a === true}
                            onClick={() => set(true)}
                            className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-full border-2 font-bold ${a === true ? "border-danger-ink bg-danger-ink text-white" : "border-line bg-white"}`}
                          >
                            <Wrench className="size-5" aria-hidden /> {tx("Cần sửa")}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <div className="grid gap-2 rounded-2xl border-2 border-ink bg-white p-4">
                  <p className="font-extrabold">{tx("Kết luận: chiếc {xe} này…", { xe: meta.name.toLowerCase() })}</p>
                  {!all && <p className="text-sm text-muted">{tx("Kiểm hết các mục trước đã.")}</p>}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button disabled={!all} onClick={() => finish("di")}>
                      <Bike className="size-5" aria-hidden /> {tx("Đi được")}
                    </Button>
                    <Button variant="secondary" disabled={!all} onClick={() => finish("sua")}>
                      <Wrench className="size-5" aria-hidden /> {tx("Phải sửa trước khi đi")}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <Notice title={tx("Nguồn và giới hạn")}>
          {tx(
            "Căn cứ trích nguyên văn: Nghị định 151/2024/NĐ-CP Điều 26 (điều kiện hoạt động của xe thô sơ – chép từ ảnh trang, chờ đối chiếu); Nghị định 168/2024/NĐ-CP Điều 14 (các hành vi vi phạm về điều kiện của xe mô tô, xe gắn máy – trang chỉ trích hành vi, không nêu mức phạt); QCVN 68:2013/BGTVT (xe đạp điện); Luật 36/2024/QH15 Điều 35. Lốp, xích, tay lái, mức pin / xăng và gương xe đạp điện là kỹ năng kiểm tra – các văn bản đang có chưa quy định riêng. Hình 3D là minh hoạ; dấu hiệu hỏng được mô tả bằng chữ.",
          )}
        </Notice>
      </Container>
    </>
  );
}

function ResultPanel({
  round,
  answers,
  result,
  rider,
  name,
  onAgain,
  onPick,
  tx,
}: {
  round: ReturnType<typeof makeRound>;
  answers: Record<string, boolean>;
  result: { verdict: Verdict; r: CheckResult };
  rider: string;
  name: string;
  onAgain: () => void;
  onPick: (part: string) => void;
  tx: Tx;
}) {
  const { r, verdict } = result;
  const faults = round.seen.filter((s) => s.faulty);
  return (
    <div className="grid gap-3" aria-live="polite">
      <div className="grid gap-1 rounded-2xl border-2 border-ink bg-primary-soft p-4 text-center">
        <p className="text-5xl font-black">
          {r.score}
          <span className="text-xl text-muted">/100</span>
        </p>
        <p className="font-bold">
          {r.verdictRight
            ? tx("Đánh giá đúng {dung}/{tong} mục · kết luận đúng", { dung: r.right, tong: r.total })
            : tx("Đánh giá đúng {dung}/{tong} mục · kết luận chưa đúng", { dung: r.right, tong: r.total })}
        </p>
        <p>
          {faults.length === 0
            ? tx("Lượt này xe tốt hoàn toàn – đi được.")
            : tx("Xe có {n} chỗ hỏng – phải sửa xong mới đi.", { n: faults.length }) +
              (verdict === "di" ? " " + tx("Em đã cho xe đi khi còn hỏng: rất nguy hiểm!") : "")}
        </p>
      </div>
      <ol className="grid gap-2">
        {round.seen.map((s) => {
          const said = answers[s.item.id] === true;
          const ok = said === s.faulty;
          return (
            <li key={s.item.id} className={`grid gap-1 rounded-2xl border-l-8 bg-white p-3 ${ok ? "border-l-safe-ink" : "border-l-danger-ink"}`}>
              <button type="button" onClick={() => onPick(s.item.part)} className="flex items-start gap-2 text-left font-bold">
                {ok ? (
                  <CircleCheck className="size-5 shrink-0 text-safe-ink" aria-label={tx("Đúng")} />
                ) : (
                  <CircleX className="size-5 shrink-0 text-danger-ink" aria-label={tx("Sai")} />
                )}
                {tx(s.item.name)}: {s.faulty ? tx("CẦN SỬA") : tx("đạt")}
                {!ok && <span className="font-normal text-danger-ink">{said ? tx("(em chọn Cần sửa)") : tx("(em chọn Đạt)")}</span>}
              </button>
              <p className="text-sm text-muted">{tx(s.text)}</p>
              {s.faulty && (
                <p className="text-sm">
                  <span className="font-bold">{tx("Cách xử lý:")}</span> {tx(s.item.fix)}
                </p>
              )}
              {s.item.basis ? (
                <details className="text-sm">
                  <summary className="cursor-pointer py-2.5 font-semibold text-info">{tx("Căn cứ")}</summary>
                  <div className="mt-1 grid gap-2">
                    {s.item.basis.map((b) => (
                      <PartBasisQuote key={JSON.stringify(b)} b={b} />
                    ))}
                  </div>
                </details>
              ) : (
                <p className="text-xs text-muted">{tx("Kỹ năng kiểm tra – văn bản đang có chưa quy định riêng.")}</p>
              )}
            </li>
          );
        })}
      </ol>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button onClick={onAgain}>
          <RotateCcw className="size-5" aria-hidden /> {tx("Lượt mới")}
        </Button>
        <LinkButton to={`/choi/lai-xe/xe-may?xe=${rider}`} variant="secondary">
          <Bike className="size-5" aria-hidden /> {tx("Lái {xe}", { xe: name.toLowerCase() })}
        </LinkButton>
      </div>
    </div>
  );
}
