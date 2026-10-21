// Canvas 3D có "lưới an toàn": không có WebGL hoặc lỗi khi dựng cảnh → hiện nội dung dự phòng,
// tuyệt đối không để màn hình trắng. Máy yếu → tự hạ chất lượng (tắt bóng, giảm dpr).

import { Component, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { hasWebGL } from "@/lib/webgl";

export class CanvasBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("3D scene failed, using fallback", err);
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface Props {
  children: ReactNode;
  fallback: ReactNode;
  className?: string;
  /** Gọi khi FPS thấp kéo dài – để trang gợi ý chuyển chế độ 2D. */
  onLowPerformance?: () => void;
  onError?: () => void;
  fov?: number;
  label: string;
  /**
   * "demand": chỉ vẽ khi cảnh gọi invalidate() (đứng yên thì gần như không tốn sức máy). Khi đó không đo FPS để gợi
   * ý 2D – khung hình thưa lúc đứng yên sẽ bị đo nhầm là máy chậm.
   */
  frameloop?: "always" | "demand";
  /** Mật độ điểm ảnh ban đầu (mặc định 1,5; không vượt devicePixelRatio) */
  maxDpr?: number;
  /** Cho phép bóng đổ (mặc định có) */
  allowShadows?: boolean;
}

export function SafeCanvas({
  children,
  fallback,
  className = "",
  onLowPerformance,
  onError,
  fov = 45,
  label,
  frameloop = "always",
  maxDpr = 1.5,
  allowShadows = true,
}: Props) {
  const [dpr, setDpr] = useState(() => Math.min(maxDpr, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1));
  const [shadows, setShadows] = useState(allowShadows);

  if (!hasWebGL()) return <>{fallback}</>;

  return (
    <CanvasBoundary fallback={fallback} onError={onError}>
      <div className={className} role="img" aria-label={label}>
        <Canvas
          shadows={shadows ? "percentage" : false}
          dpr={dpr}
          camera={{ fov, near: 0.5, far: 400, position: [0, 30, 30] }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          performance={{ min: 0.5 }}
          frameloop={frameloop}
        >
          {frameloop === "always" && (
            <PerformanceMonitor
              onDecline={() => {
                setDpr(1);
                setShadows(false);
              }}
              onFallback={() => onLowPerformance?.()}
              flipflops={3}
            />
          )}
          {frameloop === "always" && <AdaptiveDpr pixelated={false} />}
          {children}
        </Canvas>
      </div>
    </CanvasBoundary>
  );
}

/** Ánh sáng + bầu trời dùng chung. Đèn mặt trời bám theo vùng đang xem để bóng đổ sắc nét. */
export function SceneLights({
  target = [0, 0, 0] as [number, number, number],
}: {
  target?: [number, number, number];
}) {
  const [tgt] = useState(() => new THREE.Object3D());
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <fog attach="fog" args={["#E3F0F8", 70, 170]} />
      <hemisphereLight args={["#FFF8E6", "#A9B79A", 1.1]} />
      <primitive object={tgt} position={target} />
      <directionalLight
        target={tgt}
        position={[target[0] + 25, 45, target[2] + 18]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0005}
      />
    </>
  );
}
