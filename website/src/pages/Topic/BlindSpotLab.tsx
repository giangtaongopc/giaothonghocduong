// "Thí nghiệm vùng mù" trên trang chuyên đề (GĐ5 vùng mù hình học): xe 3D dựng từ bảng thông số + bản đồ vùng mù tính
// sẵn bằng phép dò tia (src/game/vision). Học sinh đổi loại người (đi bộ / xe đạp / xe máy) và bộ gương (chỉ gương chính →
// thêm gương cầu lồi → gương sát thân + gương trước → camera) để thấy vùng mù thu hẹp tới đâu. Không dò tia lúc chạy:
// chỉ tra bảng data/<xe>.json. Máy không có WebGL: vẽ bản đồ 2D bằng canvas.

import { useEffect, useMemo, useRef, useState } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { SafeCanvas, SceneLights } from "@/game/components/SafeCanvas";
import { buildScene } from "@/game/vision/scene";
import { visionModel } from "@/game/vision/model3d";
import { VisionVehicle3D } from "@/game/vision/VisionVehicle3D";
import { MIRROR_SETUPS, PERSON_IDS, PERSONS, VISION_VEHICLES, type MirrorSetup, type PersonId, type VisionVehicleId } from "@/game/vision/specs";
import { STATE, traceVision, type GridSpec } from "@/game/vision/trace";
import { debugSvg } from "@/game/vision/debugSvg";
import { figureSvg } from "@/game/vision/figure";
import { loadVisionTable, STANDARD_SETUP, type VisionTable } from "@/game/vision/visionData";
import type { ZoneId } from "@/game/logic/blindZone";
import { Spinner } from "@/components/ui";
import { useTx } from "@/i18n/tx";
import { num } from "@/i18n";
import { Rich } from "@/i18n/Rich";

const SETUP_IDS: MirrorSetup[] = ["a", "b", "c", "d"];
const ZONE_NAME: Record<ZoneId, string> = { FRONT: "Trước mũi xe", RIGHT: "Bên phải", LEFT: "Bên trái", REAR: "Sau đuôi xe" };
type View = "ban-ve" | "tren" | "nghieng" | "ghe-lai";
const VIEWS: { id: View; label: string }[] = [
  { id: "ban-ve", label: "Bản vẽ chính xác" },
  { id: "tren", label: "Từ trên cao" },
  { id: "nghieng", label: "Góc nghiêng" },
  { id: "ghe-lai", label: "Ghế tài xế" },
];
const fmt = (x: number) => num(x, 1);

/** Đặt camera theo góc xem (khung three: x phải, y lên, z ra sau; cản trước ở gốc). */
function CameraPreset({ view, length, eye, grid }: { view: View; length: number; eye: [number, number, number]; grid: GridSpec }) {
  const { camera, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update(): void } | null;
  useEffect(() => {
    const mid = length / 2;
    let pos: [number, number, number];
    let tgt: [number, number, number];
    if (view === "tren") {
      // vừa khít cả lưới tính (dọc theo xe) trong góc nhìn 45°
      const gLen = grid.nv * grid.cell;
      const gMid = -(grid.v0 + gLen / 2);
      pos = [0, (gLen / 2 / Math.tan((22.5 * Math.PI) / 180)) * 1.08, gMid + 0.01];
      tgt = [0, 0, gMid];
    } else if (view === "nghieng") {
      pos = [8 + length * 0.5, 6 + length * 0.45, -7];
      tgt = [0, 0.8, mid * 0.9];
    } else {
      pos = eye;
      tgt = [eye[0] + 0.9, eye[1] - 0.7, eye[2] - 3];
    }
    // góc nhìn: rộng như mắt người khi ngồi ghế lái, hẹp hơn khi xem từ ngoài
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = view === "ghe-lai" ? 75 : 45;
    cam.near = view === "ghe-lai" ? 0.05 : 0.5;
    cam.updateProjectionMatrix();
    camera.position.set(...pos);
    camera.lookAt(...tgt);
    if (controls) {
      controls.target.set(...tgt);
      controls.update();
    }
    invalidate();
  }, [view, length, eye, grid, camera, controls, invalidate]);
  return null;
}

/** Bản đồ 2D (máy không có WebGL): mỗi ô một điểm ảnh, thân xe màu xám. */
function Map2D({ table, states }: { table: VisionTable; states: Uint8Array }) {
  const tx = useTx("diemMu");
  const ref = useRef<HTMLCanvasElement>(null);
  const g = table.grid;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(g.nu, g.nv);
    const col: Record<number, [number, number, number]> = {
      [STATE.BLIND]: [220, 38, 38],
      [STATE.MIRROR]: [96, 140, 235],
      [STATE.CAMERA]: [150, 110, 230],
      [STATE.DIRECT]: [226, 232, 240],
      [STATE.BODY]: [71, 85, 105],
    };
    for (let j = 0; j < g.nv; j++) for (let i = 0; i < g.nu; i++) img.data.set([...col[states[j * g.nu + i]], 255], ((g.nv - 1 - j) * g.nu + i) * 4);
    ctx.putImageData(img, 0, 0);
  }, [g, states]);
  return (
    <canvas
      ref={ref}
      width={g.nu}
      height={g.nv}
      className="mx-auto h-[420px] w-auto max-w-full rounded-lg [image-rendering:pixelated]"
      aria-label={tx("Bản đồ vùng mù nhìn từ trên xuống")}
    />
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-bold text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={`min-h-11 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors ${
              o.id === value ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-primary"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Lớp chẩn đoán (chỉ hiện khi đường dẫn có ?debug=1): tính lại bản đồ đầy đủ kênh ngay trên máy (mẫu thưa hơn bản tính
 * sẵn – để soát lỗi, không dùng chấm điểm) rồi vẽ từng lớp + mắt, táp-lô, bậu cửa, gương, khung lưới.
 */
function DebugLayer({ id, person }: { id: VisionVehicleId; person: PersonId }) {
  const [src, setSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setSrc(null), [id, person]);
  const run = () => {
    setBusy(true);
    // nhường một khung hình để hiện chữ "đang tính" trước khi tính nặng
    setTimeout(() => {
      const map = traceVision(VISION_VEHICLES[id], person, { cell: 0.25, mirrorSamples: 96 });
      const { svg } = debugSvg(VISION_VEHICLES[id], person, map, "Lớp chẩn đoán (?debug=1)");
      setSrc(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      setBusy(false);
    }, 30);
  };
  return (
    <div className="mt-6 rounded-[var(--radius-card)] border-2 border-dashed border-line p-4 lg:col-span-2">
      <p className="text-sm font-bold">Chẩn đoán (chỉ hiện với ?debug=1)</p>
      <button type="button" onClick={run} disabled={busy} className="mt-2 min-h-11 rounded-full border-2 border-ink px-4 text-sm font-bold">
        {busy ? "Đang tính…" : "Tính lớp chẩn đoán"}
      </button>
      {src && <img src={src} alt="Lớp chẩn đoán vùng mù nhìn từ trên xuống" className="mt-3 h-auto max-w-full" />}
    </div>
  );
}

export default function BlindSpotLab({ id }: { id: VisionVehicleId }) {
  const tx = useTx("diemMu");
  const spec = VISION_VEHICLES[id];
  const [person, setPerson] = useState<PersonId>("xe-dap");
  const [setup, setSetup] = useState<MirrorSetup>(STANDARD_SETUP);
  const [view, setView] = useState<View>("ban-ve");
  const [mirrorLayer, setMirrorLayer] = useState(true);
  const [zoom, setZoom] = useState(false);
  const [debug] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get("debug") === "1";
    } catch {
      return false;
    }
  });
  const [table, setTable] = useState<VisionTable | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setTable(null);
    loadVisionTable(id)
      .then((t) => live && setTable(t))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [id]);

  const model = useMemo(() => visionModel(buildScene(spec)), [spec]);
  const states = useMemo(() => table?.states(person, setup) ?? null, [table, person, setup]);
  const areas = useMemo(() => table?.zoneAreas(person, setup) ?? null, [table, person, setup]);
  const total = areas ? Object.values(areas).reduce((a, b) => a + b, 0) : 0;
  const base = table ? table.area(person, "a") : 0;
  // Bản vẽ từ trên xuống: đường viền chính xác theo từng ô của CÙNG bảng tính (data/<xe>.json), thước 1 m / 5 m
  const drawing = useMemo(
    () =>
      table && view === "ban-ve"
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(id, table, { person, setup, exact: true, mirrorLayer, px: 26, tx, fmt }))}`
        : null,
    [table, view, id, person, setup, mirrorLayer, tx],
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="relative h-[440px] overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-[#E3F0F8] md:h-[560px]">
        {failed ? (
          <p className="p-6">{tx("Chưa tải được dữ liệu vùng mù. Bạn tải lại trang thử nhé.")}</p>
        ) : !table || !states ? (
          <div className="absolute inset-0 grid place-items-center">
            <Spinner label={tx("Đang tải bản đồ vùng mù…")} />
          </div>
        ) : drawing ? (
          <div className="absolute inset-0 overflow-auto bg-white">
            <img
              src={drawing}
              alt={tx("Bản vẽ vùng mù {xe} nhìn từ trên xuống, {nguoi}, đường viền chính xác theo ô lưới", {
                xe: tx(spec.name).toLowerCase(),
                nguoi: tx(PERSONS[person].name).toLowerCase(),
              })}
              className={zoom ? "block w-[960px] max-w-none p-2" : "h-full w-full object-contain p-2"}
            />
            <button
              type="button"
              aria-pressed={zoom}
              onClick={() => setZoom((z) => !z)}
              className="sticky bottom-3 left-3 ml-3 min-h-11 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold shadow"
            >
              {zoom ? tx("Thu nhỏ") : tx("Phóng to bản vẽ")}
            </button>
          </div>
        ) : (
          <SafeCanvas
            label={tx("{xe} 3D với bản đồ vùng mù của {nguoi}", { xe: tx(spec.name), nguoi: tx(PERSONS[person].name).toLowerCase() })}
            className="absolute inset-0"
            frameloop="demand"
            fallback={<Map2D table={table} states={states} />}
          >
            <SceneLights target={[0, 0, spec.dims.length.v / 2]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, spec.dims.length.v / 2]} receiveShadow>
              <planeGeometry args={[120, spec.dims.length.v + 120]} />
              <meshStandardMaterial color="#8A939E" />
            </mesh>
            <VisionVehicle3D model={model} showEye overlay={{ grid: table.grid, states }} />
            <OrbitControls makeDefault enablePan={false} maxPolarAngle={Math.PI / 2 - 0.05} minDistance={1} maxDistance={80} />
            <CameraPreset view={view} length={spec.dims.length.v} eye={model.eye} grid={table.grid} />
          </SafeCanvas>
        )}
        <ul className={`pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2 text-xs font-bold ${drawing ? "hidden" : ""}`}>
          <li className="rounded-full bg-white/90 px-2.5 py-1">
            <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#DC2626] align-middle" aria-hidden /> {tx("Tài xế không thấy")}
          </li>
          <li className="rounded-full bg-white/90 px-2.5 py-1">
            <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#2563EB]/70 align-middle" aria-hidden /> {tx("Chỉ thấy qua gương")}
          </li>
          {setup === "d" && (
            <li className="rounded-full bg-white/90 px-2.5 py-1">
              <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#7C3AED]/70 align-middle" aria-hidden /> {tx("Chỉ thấy qua camera")}
            </li>
          )}
        </ul>
      </div>

      <div className="flex flex-col gap-4">
        <Choice label={tx("Người ở quanh xe")} value={person} options={PERSON_IDS.map((p) => ({ id: p, label: tx(PERSONS[p].name) }))} onChange={setPerson} />
        <Choice
          label={tx("Xe có những gương nào")}
          value={setup}
          options={SETUP_IDS.map((s) => ({ id: s, label: s === "a" ? tx("{g} (bắt buộc)", { g: tx(MIRROR_SETUPS[s].label) }) : tx(MIRROR_SETUPS[s].label) }))}
          onChange={setSetup}
        />
        <Choice label={tx("Góc xem")} value={view} options={VIEWS.map((v) => ({ ...v, label: tx(v.label) }))} onChange={setView} />
        {view === "ban-ve" && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-ink,#1F2A44)]"
              checked={mirrorLayer}
              onChange={(e) => setMirrorLayer(e.target.checked)}
            />
            {tx("Hiện vùng chỉ thấy qua gương")}
          </label>
        )}

        {areas && (
          <table className="w-full text-sm">
            <caption className="mb-1 text-left font-bold">{tx("Diện tích tài xế không thấy")}</caption>
            <tbody>
              {(Object.keys(ZONE_NAME) as ZoneId[]).map((z) => (
                <tr key={z} className="border-b border-line">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {tx(ZONE_NAME[z])}
                  </th>
                  <td className="py-1.5 text-right font-bold tabular-nums">{fmt(areas[z])} m²</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-1.5 text-left">
                  {tx("Tổng")}
                </th>
                <td className="py-1.5 text-right font-extrabold tabular-nums">{fmt(total)} m²</td>
              </tr>
            </tbody>
          </table>
        )}
        {areas && setup !== "a" && base > 0 && (
          <p className="text-sm">
            {tx("So với chỉ có gương chính: vùng mù còn")} <strong>{Math.round((total / base) * 100)}%</strong>.{" "}
            {tx("Thêm gương giúp tài xế thấy nhiều hơn – nhưng hình trong gương cầu lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót.")}
          </p>
        )}
        <p className="rounded-lg bg-cream p-3 text-xs leading-relaxed text-muted">
          <Rich
            text={tx(
              "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Bản đồ tính bằng cách dò từng tia nhìn từ mắt tài xế qua kính, qua từng gương, có tính phần thân xe che khuất. Theo QCVN 09:2024/BGTVT (Phụ lục C), xe ô tô bắt buộc có ít nhất 2 gương chính, mỗi bên một gương – gương góc rộng, gương sát thân, gương trước đầu xe là tuỳ chọn. Hướng chỉnh và độ cong gương lấy theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Kích thước xe, vị trí ghế lái và chỗ lắp gương vẫn là <b>số giả định</b> (chưa đối chiếu catalogue xe) – hình dạng vùng mù đúng về nguyên lý, con số cụ thể có thể khác trên xe thật.",
            )}
          />
        </p>
      </div>
      {debug && <DebugLayer id={id} person={person} />}
    </div>
  );
}
