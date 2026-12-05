/**
 * Tab "Mô hình xe tải về" của /game-3d-lab: xem mô hình xe / vật thể đường phố từ Sketchfab đã tối ưu (2 bậc máy yếu / máy mạnh),
 * số liệu, ghi tác giả theo CC-BY 4.0. Danh sách + trạng thái: ./vehicleModels.ts. Mô hình "Giao Codex" chưa có tệp trên web.
 */
import { Suspense, useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { CameraNear } from "../v9/CameraNear";
import { StatsProbe, type LabStats } from "./V9Lab";
import { LICENSE_URL, STATUS_LABEL, VEHICLE_MODELS, modelFiles, type VehicleModel } from "./vehicleModels";

type Tier = "low" | "high";

function Model({ url, onInfo }: { url: string; onInfo: (i: { tris: number; size: THREE.Vector3; materials: number }) => void }) {
  const gltf = useGLTF(url);
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  useEffect(() => {
    // canh mô hình: đặt đáy xuống mặt đất, tâm vào giữa; camera lùi theo kích thước (mô hình Sketchfab có đơn vị tuỳ ý)
    scene.position.set(0, 0, 0);
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    scene.position.set(-c.x, -box.min.y, -c.z);
    let tris = 0;
    const mats = new Set<THREE.Material>();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      // Giữ bóng trên mặt đất, tránh vân tự đổ bóng ở các mô hình khác tỷ lệ.
      m.castShadow = true;
      const g = m.geometry;
      tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
    });
    const r = Math.max(size.x, size.y, size.z);
    camera.position.set(r * 1.1, r * 0.6, r * 1.3);
    if (controls) {
      controls.target.set(0, size.y * 0.45, 0);
      controls.update();
    }
    onInfo({ tris: Math.round(tris), size, materials: mats.size });
  }, [scene, camera, controls, onInfo]);
  return <primitive object={scene} />;
}

function Chip({ on, onClick, children, data }: { on?: boolean; onClick: () => void; children: React.ReactNode; data?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-veh={data}
      className={`rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-slate-900 text-white" : "bg-slate-100 hover:bg-slate-200"}`}
    >
      {children}
    </button>
  );
}

export default function VehicleModelsLab() {
  const ready = VEHICLE_MODELS.filter((m) => m.status === "len-web");
  const [sel, setSel] = useState<VehicleModel>(ready[0] ?? VEHICLE_MODELS[0]);
  const [tier, setTier] = useState<Tier>("low");
  const [info, setInfo] = useState<{ tris: number; size: THREE.Vector3; materials: number } | null>(null);
  const [stats, setStats] = useState<LabStats | null>(null);
  const [bytes, setBytes] = useState<Record<Tier, number | null>>({ low: null, high: null });
  const files = modelFiles(sel.id);
  const url = files[tier];
  useEffect(() => {
    if (sel.status !== "len-web") return;
    let alive = true;
    for (const t of ["low", "high"] as const)
      fetch(files[t], { method: "HEAD" })
        .then((r) => alive && setBytes((b) => ({ ...b, [t]: Number(r.headers.get("content-length")) || null })))
        .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [sel, files]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="relative h-[66vh] min-h-[340px] overflow-hidden rounded-2xl bg-[#dbe7f0] ring-1 ring-slate-200">
        {sel.status === "len-web" ? (
          <SafeCanvas className="absolute inset-0" fallback={<p className="p-6">Thiết bị không hỗ trợ WebGL.</p>} label={`Mô hình ${sel.label}`} fov={35}>
            <color attach="background" args={["#DCE8F1"]} />
            <hemisphereLight args={["#F4F7FF", "#B9A58C", 1.1]} />
            <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} />
            <directionalLight position={[-3, 2, -2]} intensity={0.6} />
            <mesh rotation-x={-Math.PI / 2} receiveShadow>
              <circleGeometry args={[30, 64]} />
              <meshStandardMaterial color="#E7E3DA" roughness={0.95} />
            </mesh>
            <CameraNear near={0.02} />
            <OrbitControls makeDefault enableDamping />
            <Suspense fallback={null}>
              <Model key={url} url={url} onInfo={setInfo} />
            </Suspense>
            <StatsProbe onStats={setStats} />
          </SafeCanvas>
        ) : (
          <div className="grid h-full place-items-center p-6 text-center text-slate-600">
            {sel.status === "khong-dung" ? "Mô hình này không dùng cho dự án (xem lý do bên phải)." : "Mô hình đã giao Codex tối ưu – chưa có tệp trên web."}
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <Chip on={tier === "low"} onClick={() => setTier("low")} data="tier-low">
            Máy yếu (1K)
          </Chip>
          <Chip on={tier === "high"} onClick={() => setTier("high")} data="tier-high">
            Máy mạnh (2K)
          </Chip>
        </div>
      </div>
      <div className="space-y-3 text-sm text-slate-700">
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-bold text-slate-900">Mô hình xe tải về ({VEHICLE_MODELS.length})</h2>
          <ul className="space-y-1">
            {VEHICLE_MODELS.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => (setSel(m), setInfo(null))}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-left ${m.id === sel.id ? "bg-slate-100 font-bold" : ""}`}
                  data-veh={`m-${m.id}`}
                >
                  <span>{m.label}</span>
                  <span
                    className={`rounded px-1.5 text-[11px] ${m.status === "len-web" ? "bg-emerald-100 text-emerald-800" : m.status === "khong-dung" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}
                  >
                    {STATUS_LABEL[m.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-veh-info>
          <h2 className="mb-1 font-bold text-slate-900">{sel.label}</h2>
          <p className="text-xs">
            “{sel.title}” – tác giả{" "}
            <a className="underline" href={sel.authorUrl} target="_blank" rel="noreferrer">
              {sel.author}
            </a>{" "}
            –{" "}
            <a className="underline" href={LICENSE_URL[sel.license]} target="_blank" rel="noreferrer">
              {sel.license.replace("-4.0", " 4.0").replaceAll("-", " ")}
            </a>{" "}
            –{" "}
            <a className="underline" href={sel.sourceUrl} target="_blank" rel="noreferrer">
              Sketchfab
            </a>
            . Dự án đã tối ưu (nén ảnh, giảm lưới).
          </p>
          <p className="mt-1 text-xs text-slate-500">{sel.note}</p>
          {sel.status === "len-web" && (
            <p className="mt-2 font-mono text-xs" data-veh-stats>
              Gốc {sel.trisOriginal.toLocaleString("vi-VN")} tam giác · đang xem {info ? info.tris.toLocaleString("vi-VN") : "…"} tam giác,{" "}
              {info?.materials ?? "…"} vật liệu ·{" "}
              {info ? `${info.size.x.toFixed(2)} × ${info.size.y.toFixed(2)} × ${info.size.z.toFixed(2)} (đơn vị mô hình)` : ""}
              <br />
              Tệp: máy yếu {bytes.low ? `${(bytes.low / 1048576).toFixed(2)} MB` : "…"} · máy mạnh{" "}
              {bytes.high ? `${(bytes.high / 1048576).toFixed(2)} MB` : "…"}
              <br />
              {stats ? `${stats.fps} FPS · ${stats.calls} draw call` : "Đang đo…"}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
