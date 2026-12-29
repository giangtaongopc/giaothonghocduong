// Chuyên đề "Cấu tạo xe": xe đạp, xe đạp điện, xe máy dựng 3D kiểu hoạt hình – bấm một nút là bóc tách từng bộ phận, bấm vào
// bộ phận để xem nó làm gì và căn cứ (nguyên văn Luật 36, Nghị định 151, QCVN 68). Bộ phận chưa có văn bản quy định thì ghi rõ.
import { learningMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, Boxes, HardHat, Lightbulb, Moon, Scale, Wrench } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { PartBasisQuote } from "@/components/PartBasisQuote";
import { VEHICLE_DOCS } from "@/content/vehicleParts";
import { ExplodeModel, ExplodeStage } from "@/explode/kit";
import { VEHICLES, type VehicleId } from "@/explode/vehicles";
import { MopedLightsContext, type MopedTurn } from "@/vehicles3d/moped";
import { useLearn } from "@/learn/store";
import { useTx } from "@/i18n/tx";

/** Bóc tách 3D xe đạp / xe đạp điện / xe máy – dùng cả trong bài học "Xe đạp điện, xe máy điện" (mở sẵn xe đạp điện). */
export function VehicleExplorer({ initial = "xe-dap" }: { initial?: VehicleId }) {
  const tx = useTx("cauTaoXe");
  const [vid, setVid] = useState<VehicleId>(initial);
  const [exploded, setExploded] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  // xe gắn máy: bật đèn pha, xi nhan (đèn báo nháy trên đồng hồ), xem trong trời tối
  const [night, setNight] = useState(false);
  const [head, setHead] = useState(false);
  const [turn, setTurn] = useState<MopedTurn>(null);
  const lights = useMemo(() => ({ head, turn }), [head, turn]);
  const hasLights = vid === "xe-may";
  const base = VEHICLES.find((x) => x.id === vid)!;
  // tên + ghi chú bộ phận: quản trị sửa được trên database (migration 042); hình 3D, căn cứ giữ trong code
  const texts = useLearn().parts;
  const v = useMemo(() => {
    const parts = base.parts.map((p) => {
      const q = { ...p, ...texts.get(`${base.id}:${p.id}`) };
      return { ...q, name: tx(q.name), note: tx(q.note) };
    });
    return { ...base, name: tx(base.name), parts };
  }, [base, texts, tx]);
  const part = v.parts.find((p) => p.id === picked) ?? null;
  const fallback = (
    <div className="grid h-full place-items-center rounded-2xl bg-cream p-4 text-center text-muted">
      {tx("Máy chưa hiển thị được 3D. Các bộ phận của {xe}: {ds}.", { xe: v.name.toLowerCase(), ds: v.parts.map((p) => p.name).join(", ") })}
    </div>
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tx("Chọn xe")}>
        {VEHICLES.map((x) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={vid === x.id}
            onClick={() => {
              setVid(x.id);
              setPicked(null);
            }}
            className={`min-h-11 rounded-full border-2 px-4 font-bold ${vid === x.id ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
          >
            {x.emoji} {tx(x.name)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-2">
          <SafeCanvas
            label={exploded ? tx("{xe} 3D – đã bóc tách", { xe: v.name }) : tx("{xe} 3D – nguyên chiếc", { xe: v.name })}
            fallback={fallback}
            className={`h-[420px] overflow-hidden rounded-2xl border border-line md:h-[540px] ${hasLights && night ? "bg-[#0A0F1E]" : "bg-[#FFF8E7]"}`}
            allowShadows={false}
          >
            <ExplodeStage
              key={v.id}
              camera={v.camera}
              target={v.target}
              exploded={exploded}
              explodedCamera={v.explodedCamera}
              realistic={v.realistic}
              night={hasLights && night}
            >
              <MopedLightsContext.Provider value={lights}>
                <ExplodeModel parts={v.parts} exploded={exploded} picked={picked} onPick={(id) => setPicked((cur) => (id === cur ? null : id))} />
              </MopedLightsContext.Provider>
            </ExplodeStage>
          </SafeCanvas>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setExploded((e) => !e)} className="min-h-11 rounded-full border-2 border-ink bg-primary px-5 font-bold">
              <Boxes className="mr-1 inline size-5" aria-hidden />
              {exploded ? tx("Ghép lại") : tx("Bóc tách")}
            </button>
            {hasLights && (
              <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Đèn xe")}>
                {(
                  [
                    [night, () => setNight((x) => !x), Moon, tx("Trời tối")],
                    [head, () => setHead((x) => !x), Lightbulb, tx("Đèn pha")],
                    [turn === "trai", () => setTurn((x) => (x === "trai" ? null : "trai")), ArrowLeft, tx("Xi nhan trái")],
                    [turn === "phai", () => setTurn((x) => (x === "phai" ? null : "phai")), ArrowRight, tx("Xi nhan phải")],
                  ] as const
                ).map(([on, act, Icon, label]) => (
                  <button
                    key={label}
                    aria-pressed={on}
                    onClick={act}
                    className={`min-h-11 rounded-full border-2 px-4 font-bold ${on ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
                  >
                    <Icon className="mr-1 inline size-4" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            )}
            <p className="text-xs text-muted">
              {tx("Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn")}
            </p>
          </div>
        </div>
        <div className="grid content-start gap-3">
          {part ? (
            <div className="grid gap-2 rounded-2xl border-2 border-primary bg-primary-soft p-3">
              <p className="text-lg font-bold">{part.name}</p>
              <p>{part.note}</p>
              {part.basis ? (
                part.basis.map((b) => <PartBasisQuote key={JSON.stringify(b)} b={b} />)
              ) : (
                <p className="text-xs font-semibold text-muted">{tx("Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.")}</p>
              )}
            </div>
          ) : (
            <p className="rounded-2xl bg-cream p-3 text-sm text-muted">{tx("Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.")}</p>
          )}
          <ul className="grid grid-cols-2 gap-1 lg:grid-cols-1">
            {v.parts.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    setPicked(p.id);
                    setExploded(true);
                  }}
                  className={`flex w-full min-h-10 items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm font-bold ${picked === p.id ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
                >
                  {p.name}
                  {p.basis && <Scale className="size-4 shrink-0 text-info" aria-label={tx("có căn cứ")} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {vid === "xe-dap-dien" && (
        <Notice title={tx("Xe đạp điện hay xe máy điện?")}>
          {tx("Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.")}
          <div className="mt-2">
            <PartBasisQuote b={{ std: "SD1_1_4" }} />
          </div>
        </Notice>
      )}
    </div>
  );
}

export default function Vehicles() {
  const tx = useTx("cauTaoXe");
  useContentMeta((seo) => learningMeta("/chuyen-de/cau-tao-xe", seo));
  return (
    <>
      <PageHeader
        eyebrow={tx("Chuyên đề · Bóc tách 3D")}
        title={tx("Cấu tạo xe đạp, xe đạp điện, xe máy")}
        intro={tx("Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.")}
      >
        <div className="mt-2 flex flex-wrap gap-x-4">
          <Link to="/chuyen-de/mu-bao-hiem" className="min-h-11 inline-flex items-center gap-1 font-bold text-info">
            <HardHat className="size-4" aria-hidden /> {tx("Bóc tách mũ bảo hiểm")}
          </Link>
          <Link to="/chuyen-de/kiem-tra-xe" className="min-h-11 inline-flex items-center gap-1 font-bold text-info">
            <Wrench className="size-4" aria-hidden /> {tx("Trò chơi: Kiểm tra xe trước khi đi")}
          </Link>
        </div>
      </PageHeader>
      <Container className="grid gap-6 py-6">
        <VehicleExplorer />

        <Notice title={tx("Nguồn và giới hạn")}>
          {tx(
            "Căn cứ trích nguyên văn: Luật 36/2024/QH15; {nd151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {qc68}; {sd1}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.",
            { nd151: tx(VEHICLE_DOCS.ND151), qc68: tx(VEHICLE_DOCS.QCVN68), sd1: tx(VEHICLE_DOCS.SD1_QCVN68) },
          )}
        </Notice>
      </Container>
    </>
  );
}
