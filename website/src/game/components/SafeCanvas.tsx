// Canvas 3D có "lưới an toàn": không có WebGL hoặc lỗi khi dựng cảnh → hiện nội dung dự phòng,
// tuyệt đối không để màn hình trắng. Máy yếu → tự hạ chất lượng (tắt bóng, giảm dpr).

import { Component, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { hasWebGL } from "@/lib/webgl";
import { LIGHT } from "../theme";
import { ToonSky } from "./Toon";
import { isQuay, QUAY_H, QUAY_W, useQuayFit, useQuayStage } from "@/lib/quay";

export class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode; onError?: () => void }, { failed: boolean }> {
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
  /** Mật độ điểm ảnh ban đầu (mặc định 1,5; điện thoại tối đa 1,25; không vượt devicePixelRatio) */
  maxDpr?: number;
  /** Cho phép bóng đổ (mặc định có) */
  allowShadows?: boolean;
  /**
   * ?quay=1, trang xem cảnh: hệ số phóng của máy quay trong khung dọc 9:16 (< 1 lùi ra cho vật rộng không bị cắt mép,
   * > 1 phóng vào khi vật quá nhỏ). Mặc định 1.
   */
  quayZoom?: number;
  /** false: giữ nguyên độ nét suốt (không tự hạ dpr khi máy chậm lúc mới tải – hạ rồi không nâng lại làm hình mờ/nát). Mặc định true. */
  adaptive?: boolean;
}

/** Cảnh 3D đang giữ khung quay (trang có nhiều cảnh: chỉ một cảnh được vẽ). */
let quayOwner: object | null = null;

/** Giữ camera.zoom theo hệ số quay (trang tự đặt vị trí / fov máy quay không đụng tới zoom). */
function QuayZoom({ z }: { z: number }) {
  useFrame(({ camera }) => {
    const c = camera as THREE.PerspectiveCamera;
    if (c.zoom !== z) {
      c.zoom = z;
      c.updateProjectionMatrix();
    }
  });
  return null;
}

/**
 * Điện thoại / máy tính bảng (màn cảm ứng): mật độ điểm ảnh tối đa 1,25 (màn nhỏ nhìn vẫn nét, số điểm ảnh phải vẽ ít
 * hơn ~30% so với 1,5). Máy cảm ứng ít nhân / ít RAM: tắt bóng đổ ngay từ đầu thay vì chờ FPS tụt mới hạ.
 */
function deviceHint(): { touch: boolean; weak: boolean } {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    return { touch, weak: touch && ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3) };
  } catch {
    return { touch: false, weak: false };
  }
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
  quayZoom = 1,
  adaptive = true,
}: Props) {
  const [hint] = useState(deviceHint);
  const [quay] = useState(() => isQuay());
  const stage = useQuayStage();
  // trang có nhiều cảnh 3D: khi quay chỉ cảnh đầu tiên phủ khung và được vẽ (đỡ vẽ 2 lần 1080×1920 trên điện thoại)
  const token = useRef({});
  const [owner, setOwner] = useState(false);
  useLayoutEffect(() => {
    if (!quay || stage?.inGame) return;
    if (!quayOwner) quayOwner = token.current;
    setOwner(quayOwner === token.current);
    return () => {
      if (quayOwner === token.current) quayOwner = null;
    };
  }, [quay, stage]);
  const [dpr, setDpr] = useState(() => Math.min(maxDpr, hint.touch ? 1.25 : Infinity, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1));
  const [shadows, setShadows] = useState(allowShadows && !hint.weak);

  if (!hasWebGL()) return <>{fallback}</>;

  // ?quay=1: khung dọc 540×960 điểm CSS × dpr 2 = đúng 1080×1920 điểm ảnh, phủ kín màn hình (ẩn menu, nút, thanh điều
  // hướng), thu nhỏ bằng CSS cho vừa màn hình nhưng bộ đệm vẽ giữ nguyên cỡ.
  // Màn chơi trong khung quay: canvas giữ chỗ cũ (nút bấm của màn vẫn bấm được), chỉ vẽ nét dpr 2.
  if (quay && stage?.inGame) {
    return (
      <CanvasBoundary fallback={fallback} onError={onError}>
        <div className={className} role="img" aria-label={label}>
          <Canvas
            shadows={shadows ? "percentage" : false}
            dpr={2}
            resize={{ offsetSize: true }}
            camera={{ fov, near: 0.5, far: 400, position: [0, 30, 30] }}
            gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
            frameloop={frameloop}
          >
            {children}
          </Canvas>
        </div>
      </CanvasBoundary>
    );
  }
  if (quay && !stage?.inGame && !owner) return <div className={className} aria-hidden />;
  if (quay) {
    return (
      <CanvasBoundary fallback={fallback} onError={onError}>
        <QuayFrame label={label}>
          <Canvas
            shadows={false}
            dpr={2}
            resize={{ offsetSize: true }}
            camera={{ fov: 50, near: 0.5, far: 400, position: [0, 30, 30] }}
            gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
            frameloop="always"
            style={{ width: QUAY_W, height: QUAY_H }}
          >
            {quayZoom !== 1 && <QuayZoom z={quayZoom} />}
            {children}
          </Canvas>
        </QuayFrame>
      </CanvasBoundary>
    );
  }

  return (
    <CanvasBoundary fallback={fallback} onError={onError}>
      <div className={className} role="img" aria-label={label}>
        <Canvas
          shadows={shadows ? "percentage" : false}
          dpr={dpr}
          camera={{ fov, near: 0.5, far: 400, position: [0, 30, 30] }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          performance={adaptive ? { min: 0.5 } : undefined}
          frameloop={frameloop}
        >
          {frameloop === "always" && adaptive && (
            <PerformanceMonitor
              onDecline={() => {
                setDpr(1);
                setShadows(false);
              }}
              onFallback={() => onLowPerformance?.()}
              flipflops={3}
            />
          )}
          {frameloop === "always" && adaptive && <AdaptiveDpr pixelated={false} />}
          {children}
        </Canvas>
      </div>
    </CanvasBoundary>
  );
}

/**
 * Khung quay video cho trang xem cảnh: canvas phủ kín khung 9:16. Trong khung sân khấu của Layout (QuayStage) thì
 * fixed inset-0 đã gói trong khung 540×960; ngoài Layout thì tự thu nhỏ cho vừa màn hình.
 */
function QuayFrame({ children, label }: { children: ReactNode; label: string }) {
  const stage = useQuayStage();
  if (stage) {
    return (
      <div className="fixed inset-0 z-[1000] overflow-hidden bg-[#0E1424]" role="img" aria-label={label}>
        {children}
      </div>
    );
  }
  return <QuayFrameScaled label={label}>{children}</QuayFrameScaled>;
}

function QuayFrameScaled({ children, label }: { children: ReactNode; label: string }) {
  const k = useQuayFit();
  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center overflow-hidden bg-[#0E1424]" role="img" aria-label={label}>
      <div style={{ width: QUAY_W, height: QUAY_H, transform: `scale(${k})`, transformOrigin: "center", flex: "none" }}>{children}</div>
    </div>
  );
}

/** Ánh sáng + bầu trời dùng chung. Đèn mặt trời bám theo vùng đang xem để bóng đổ sắc nét. */
export function SceneLights({ target = [0, 0, 0] as [number, number, number] }: { target?: [number, number, number] }) {
  const [tgt] = useState(() => new THREE.Object3D());
  return (
    <>
      <ToonSky fog={[70, 170]} />
      <hemisphereLight args={[LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity]} />
      <primitive object={tgt} position={target} />
      <directionalLight
        target={tgt}
        position={[target[0] + 25, 45, target[2] + 18]}
        color={LIGHT.sun}
        intensity={LIGHT.sunIntensity}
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
