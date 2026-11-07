// Chuyên đề "Cấu tạo xe": xe đạp, xe đạp điện, xe máy dựng 3D kiểu hoạt hình – bấm một nút là bóc tách từng bộ phận, bấm vào
// bộ phận để xem nó làm gì và căn cứ (nguyên văn Luật 36, Nghị định 151, QCVN 68). Bộ phận chưa có văn bản quy định thì ghi rõ.
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Boxes, HardHat, Scale } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { LAW36 } from "@/content/law36";
import { VEHICLE_DOCS, VEHICLE_STD, vehicleStdLabel, type PartBasis } from "@/content/vehicleParts";
import { ExplodeModel, ExplodeStage } from "@/explode/kit";
import { VEHICLES, type VehicleId } from "@/explode/vehicles";
import { useLearn } from "@/learn/store";

function BasisQuote({ b }: { b: PartBasis }) {
  const { label, lines } =
    "law36" in b
      ? { label: `Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – ${LAW36[b.law36].article}, ${LAW36[b.law36].clause}`, lines: LAW36[b.law36].lines }
      : { label: vehicleStdLabel(b.std), lines: VEHICLE_STD[b.std].lines };
  return (
    <div className="text-sm">
      <p className="font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {label}
      </p>
      <blockquote className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted">
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    </div>
  );
}

/** Bóc tách 3D xe đạp / xe đạp điện / xe máy – dùng cả trong bài học "Xe đạp điện, xe máy điện" (mở sẵn xe đạp điện). */
export function VehicleExplorer({ initial = "xe-dap" }: { initial?: VehicleId }) {
  const [vid, setVid] = useState<VehicleId>(initial);
  const [exploded, setExploded] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const base = VEHICLES.find((x) => x.id === vid)!;
  // tên + ghi chú bộ phận: quản trị sửa được trên database (migration 042); hình 3D, căn cứ giữ trong code
  const texts = useLearn().parts;
  const v = useMemo(() => ({ ...base, parts: base.parts.map((p) => ({ ...p, ...texts.get(`${base.id}:${p.id}`) })) }), [base, texts]);
  const part = v.parts.find((p) => p.id === picked) ?? null;
  const fallback = (
    <div className="grid h-full place-items-center rounded-2xl bg-cream p-4 text-center text-muted">
      Máy chưa hiển thị được 3D. Các bộ phận của {v.name.toLowerCase()}: {v.parts.map((p) => p.name).join(", ")}.
    </div>
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Chọn xe">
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
            {x.emoji} {x.name}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-2">
          <SafeCanvas
            label={`${v.name} 3D – ${exploded ? "đã bóc tách" : "nguyên chiếc"}`}
            fallback={fallback}
            className="h-[420px] overflow-hidden rounded-2xl border border-line bg-[#FFF8E7] md:h-[540px]"
            allowShadows={false}
          >
            <ExplodeStage key={v.id} camera={v.camera} target={v.target} exploded={exploded} explodedCamera={v.explodedCamera} realistic={v.realistic}>
              <ExplodeModel parts={v.parts} exploded={exploded} picked={picked} onPick={(id) => setPicked((cur) => (id === cur ? null : id))} />
            </ExplodeStage>
          </SafeCanvas>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setExploded((e) => !e)} className="min-h-11 rounded-full border-2 border-ink bg-primary px-5 font-bold">
              <Boxes className="mr-1 inline size-5" aria-hidden />
              {exploded ? "Ghép lại" : "Bóc tách"}
            </button>
            <p className="text-xs text-muted">
              Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn
            </p>
          </div>
        </div>
        <div className="grid content-start gap-3">
          {part ? (
            <div className="grid gap-2 rounded-2xl border-2 border-primary bg-primary-soft p-3">
              <p className="text-lg font-bold">{part.name}</p>
              <p>{part.note}</p>
              {part.basis ? (
                part.basis.map((b) => <BasisQuote key={JSON.stringify(b)} b={b} />)
              ) : (
                <p className="text-xs font-semibold text-muted">Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.</p>
              )}
            </div>
          ) : (
            <p className="rounded-2xl bg-cream p-3 text-sm text-muted">Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.</p>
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
                  {p.basis && <Scale className="size-4 shrink-0 text-info" aria-label="có căn cứ" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {vid === "xe-dap-dien" && (
        <Notice title="Xe đạp điện hay xe máy điện?">
          Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.
          <div className="mt-2">
            <BasisQuote b={{ std: "SD1_1_4" }} />
          </div>
        </Notice>
      )}
    </div>
  );
}

export default function Vehicles() {
  return (
    <>
      <PageHeader
        eyebrow="Chuyên đề · Bóc tách 3D"
        title="Cấu tạo xe đạp, xe đạp điện, xe máy"
        intro="Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì."
      >
        <Link to="/chuyen-de/mu-bao-hiem" className="mt-3 inline-flex items-center gap-1 font-bold text-info">
          <HardHat className="size-4" aria-hidden /> Bóc tách mũ bảo hiểm
        </Link>
      </PageHeader>
      <Container className="grid gap-6 py-6">
        <VehicleExplorer />

        <Notice title="Nguồn và giới hạn">
          Căn cứ trích nguyên văn: Luật 36/2024/QH15; {VEHICLE_DOCS.ND151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {VEHICLE_DOCS.QCVN68};{" "}
          {VEHICLE_DOCS.SD1_QCVN68}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần
          thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.
        </Notice>
      </Container>
    </>
  );
}
