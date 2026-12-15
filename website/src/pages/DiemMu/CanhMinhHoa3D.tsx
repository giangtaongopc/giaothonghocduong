// Cảnh 3D BM001: dùng lại mô hình ô tô (Sedan) và xe máy (Scooter) của vehicles3d/, SafeCanvas có cảnh 2D dự phòng ở nơi gọi.
// Xe chạy theo +X, làn phải là +Z. Số đo (m) là giả định để dựng hình. Không dùng ngẫu nhiên.
import { useLayoutEffect } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { SafeCanvas, SceneLights } from "@/game/components/SafeCanvas";
import { Scooter, Sedan } from "@/vehicles3d/models";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number, a: number, b: number) => Math.min(b, Math.max(a, t));

const Z_PHAI = 1.7;
const Z_TRAI = -1.7;

/** Vị trí các xe theo t (0..1). Xe đỗ cố định tại x = 0. */
export function canh3D(t: number) {
  const k = ease(clamp((t - 0.35) / 0.3, 0, 1));
  const mx = lerp(-14, 10, t);
  const mz = lerp(Z_PHAI, Z_TRAI, k);
  const yaw = 0.35 * Math.sin(Math.PI * k);
  return { moto: { x: mx, z: mz, yaw }, oto: { x: lerp(-30, 4, t), z: Z_TRAI } };
}

function Camera() {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(-16, 9, 14);
    camera.lookAt(-2, 0.6, 0);
  }, [camera]);
  return null;
}

export function CanhMinhHoa3D({ t }: { t: number }) {
  const p = canh3D(t);
  const nguyHiem = t > 0.4 && t < 0.7 && p.moto.x - p.oto.x > 0 && p.moto.x - p.oto.x < 12;
  return (
    <SafeCanvas
      className="h-[360px] w-full overflow-hidden rounded-2xl border-2 border-line bg-[#CFE8F5] sm:h-[440px]"
      label="Cảnh 3D: xe máy tránh ô tô đỗ"
      allowShadows={false}
      fallback={<p className="p-4 text-muted">Máy này không vẽ được hình 3D, hãy xem hình 2D.</p>}
    >
      <color attach="background" args={["#CFE8F5"]} />
      <SceneLights target={[0, 0, 0]} />
      <hemisphereLight args={["#FFFFFF", "#7A8C6A", 0.6]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[120, 40]} />
        <meshStandardMaterial color="#B9B7A8" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[120, 7.2]} />
        <meshStandardMaterial color="#5B5F66" />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-45 + i * 6, 0, 0]}>
          <planeGeometry args={[2.5, 0.15]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}
      {/* ô tô đỗ sát lề phải */}
      <group position={[0, 0, 2.5]}>
        <Sedan color="#C0392B" />
      </group>
      {/* ô tô phía sau, làn trái */}
      <group position={[p.oto.x, 0, p.oto.z]}>
        <Sedan color="#2563EB" />
      </group>
      {/* xe máy */}
      <group position={[p.moto.x, 0, p.moto.z]} rotation={[0, p.moto.yaw, 0]}>
        <Scooter color="#F59E0B" />
        {/* vùng khuất phía sau người lái */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.2, 0.03, 0]}>
          <circleGeometry args={[4.5, 32, Math.PI * 0.8, Math.PI * 0.4]} />
          <meshBasicMaterial color="#E11D48" transparent opacity={nguyHiem ? 0.45 : 0.25} depthWrite={false} />
        </mesh>
      </group>
      <Camera />
      <OrbitControls target={[-2, 0.6, 0]} enablePan={false} minDistance={6} maxDistance={40} maxPolarAngle={Math.PI / 2 - 0.05} />
    </SafeCanvas>
  );
}
