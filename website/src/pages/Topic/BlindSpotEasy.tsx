// Chế độ "Dễ hiểu" của phần Thí nghiệm (vùng mù hình học – Việc 6.1): cảnh 3D phối cảnh dùng chung engine câu chuyện
// (StoryScene) – xe đứng chờ đèn trên đường có vạch làn, vạch người đi bộ; 4 vùng mù tô đỏ trong suốt trên mặt đường,
// mỗi vùng có nhãn vàng và một bạn đi xe đạp điện đứng TRỌN trong vùng. Nút "Xem khi xe rẽ phải" chạy hoạt cảnh rẽ và tô
// vùng thân xe quét qua (sọc cam). Vùng mù lấy từ CÙNG dữ liệu tính sẵn với chế độ "Chi tiết" (data/zones.json ← data/<xe>.json).
// Máy không có WebGL: sơ đồ tĩnh từ trên xuống (VehicleDiagram – cùng đa giác).

import { useMemo, useState } from "react";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { TagSprite } from "@/game/components/Sprites";
import { VehicleDiagram } from "@/game/components/VehicleDiagram";
import type { BigVehicleId } from "@/game/logic/bigVehicles";
import { toWorld } from "@/game/logic/geometry";
import { LAW36 } from "@/content/law36";
import { CSGT_SOURCE, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { prefersReducedMotion } from "@/lib/webgl";
import { StoryScene } from "./StoryScene";
import { STORY_FRONT } from "./storySteps";
import { easySteps, easyZones, tagSpot, ZONE_TAG } from "./easySteps";
import { turnSweep } from "./storyTurn";
import { lawRef, localize, useTx } from "@/i18n/tx";

/** Ô sọc chéo cam để tô vùng quét (lặp theo mét – toạ độ UV của ShapeGeometry là toạ độ hình). */
function useHatch() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = "rgba(249,115,22,0.35)";
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(234,88,12,0.95)";
    g.lineWidth = 10;
    for (const k of [-64, 0, 64]) {
      g.beginPath();
      g.moveTo(k, 64);
      g.lineTo(k + 64, 0);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.7, 0.7);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function SweepArea({ id }: { id: BigVehicleId }) {
  const hatch = useHatch();
  const tx = useTx("diemMu");
  const geo = useMemo(() => {
    const shapes = turnSweep(id).map((l) => new THREE.Shape(l.map((p) => new THREE.Vector2(p.x, p.y))));
    return new THREE.ShapeGeometry(shapes);
  }, [id]);
  return (
    <>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} renderOrder={2}>
        <meshBasicMaterial map={hatch} transparent depthWrite={false} />
      </mesh>
      <TagSprite text={tx("Vùng quét khi rẽ – tránh xa")} tone="warn" position={[STORY_FRONT.x + 9, 3.4, -STORY_FRONT.y - 6]} px={26} />
    </>
  );
}

function ZoneTags({ id }: { id: BigVehicleId }) {
  const tx = useTx("diemMu");
  return (
    <>
      {easyZones(id).map((z) => {
        const p = toWorld(tagSpot(id, z), STORY_FRONT);
        return <TagSprite key={z} text={tx(`Vùng mù ${ZONE_TAG[z].toLowerCase()}`)} tone="warn" position={[p.x, 3.6, -p.y]} px={30} />;
      })}
    </>
  );
}

export default function BlindSpotEasy({ id }: { id: BigVehicleId }) {
  const [turning, setTurning] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const steps = useMemo(() => easySteps(id), [id]);
  const tx = useTx("diemMu");
  const content = useMemo(() => localize(VEHICLE_CONTENT[id], tx), [id, tx]);
  const zones = easyZones(id);
  const law = LAW36.D15_K2;

  return (
    <div>
      <div className="relative h-[460px] overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-[#E3F0F8] md:h-[560px]">
        <SafeCanvas
          className="absolute inset-0"
          label={tx("{xe} 3D đứng chờ đèn, các vùng mù tô đỏ trên mặt đường", { xe: content.name })}
          fallback={
            <div className="grid h-full place-items-center bg-[#E3F0F8] p-4">
              <VehicleDiagram vehicle={id} className="h-full max-h-[520px] w-auto" />
            </div>
          }
        >
          <StoryScene key={id} vehicle={id} step={turning ? 1 : 0} steps={steps} reducedMotion={reduced} interactive>
            {turning ? <SweepArea id={id} /> : <ZoneTags id={id} />}
          </StoryScene>
        </SafeCanvas>
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <ul className="pointer-events-none flex flex-wrap gap-2 text-xs font-bold">
            <li className="rounded-full bg-white/90 px-2.5 py-1">
              <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#DC2626] align-middle" aria-hidden /> {tx("Vùng mù")}
            </li>
            {turning && (
              <li className="rounded-full bg-white/90 px-2.5 py-1">
                <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#F97316] align-middle" aria-hidden /> {tx("Thân xe quét qua khi rẽ")}
              </li>
            )}
          </ul>
          <button
            type="button"
            aria-pressed={turning}
            onClick={() => setTurning((t) => !t)}
            className="min-h-11 rounded-full border-2 border-ink bg-primary px-4 text-sm font-extrabold text-ink shadow"
          >
            {turning ? tx("Xem lại 4 vùng mù") : tx("Xem khi xe rẽ phải")}
          </button>
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold">
          {tx("Kéo để xoay · chụm/cuộn để phóng to")}
        </p>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((z) => (
          <li key={z} className="rounded-[var(--radius-card)] border-2 border-[#E0A800] bg-[#FFF4C2] p-4 text-ink">
            <p className="font-extrabold">{tx(`Vùng mù ${ZONE_TAG[z].toLowerCase()}`)}</p>
            <p className="mt-1 text-sm leading-relaxed">{content.zones[z].text}</p>
            <p className="mt-2 text-sm font-bold">{content.zones[z].tip}</p>
          </li>
        ))}
        <li className="rounded-[var(--radius-card)] border-2 border-[#EA580C] bg-[#FFE8D6] p-4 text-ink">
          <p className="font-extrabold">{tx("Vùng quét khi rẽ")}</p>
          <p className="mt-1 text-sm leading-relaxed">
            {tx(
              "Khi xe rẽ phải, thân xe quét qua cả phần mặt đường sọc cam – phần sau xe đi lệch vào phía trong cua. Đứng chờ ở đây là có thể bị cuốn vào gầm xe.",
            )}
          </p>
          <p className="mt-2 text-sm">
            <strong>{tx("Luật 36/2024/QH15, {ref}:", { ref: lawRef(`${law.article.toLowerCase()} ${law.clause}`, tx) })}</strong> “
            {tx(law.lines[0].split(". ").slice(-1)[0])}”
          </p>
        </li>
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {tx(
          "Vùng mù tính theo mô hình hình học, mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Hình vùng mù: dò tia nhìn từ mắt tài xế qua kính và 2 gương chính (mức bắt buộc theo QCVN 09:2024/BGTVT, hướng chỉnh theo QCVN 33:2024/BGTVT), người đi xe đạp. Lời khuyên đối chiếu: {nguon}.",
          { nguon: tx(CSGT_SOURCE.name) },
        )}
      </p>
    </div>
  );
}
