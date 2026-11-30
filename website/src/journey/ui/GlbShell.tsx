// Vỏ .glb của xe học sinh (shells.ts): tải bằng useGLTF với bộ giải mã Draco đặt trên web (/draco/gltf/), tự co giãn theo
// khung xe – dài đúng chiều dài xe đồ chơi cùng loại (hoặc "length" trong models.json), đặt sát mặt đường, căn giữa; đầu xe
// theo quy ước glTF (+Z) rồi quay về quy ước −Z của trò chơi (+ "yaw"). Lỗi tải → báo để giữ xe đồ chơi.

import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { DRACO_PATH, type ShellEntry } from "../shells";

/** Đặt mô hình vào khung: trả về nhóm đã co giãn, đáy ở y = 0, tâm dọc / ngang ở gốc, đầu xe hướng −Z. */
export function fitShell(model: THREE.Object3D, length: number, yawDeg: number): THREE.Group {
  const rot = new THREE.Group();
  rot.rotation.y = Math.PI + THREE.MathUtils.degToRad(yawDeg);
  rot.add(model);
  const offset = new THREE.Group();
  offset.add(rot);
  const wrap = new THREE.Group();
  wrap.add(offset);
  wrap.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(rot);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  offset.position.set(-c.x, -box.min.y, -c.z);
  const s = size.z > 1e-6 ? length / size.z : 1;
  wrap.scale.setScalar(s);
  return wrap;
}

function Shell({ entry, length, shadows, onReady }: { entry: ShellEntry; length: number; shadows: boolean; onReady: (ok: boolean) => void }) {
  const gltf = useGLTF(entry.url, DRACO_PATH);
  const obj = useMemo(() => {
    const g = fitShell(gltf.scene.clone(true), entry.length ?? length, entry.yaw);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = shadows;
        m.receiveShadow = false;
      }
    });
    return g;
  }, [gltf, entry.length, entry.yaw, length, shadows]);
  useEffect(() => {
    onReady(true);
    return () => onReady(false);
  }, [obj, onReady]);
  return <primitive object={obj} />;
}

class ShellBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    if (import.meta.env.DEV) console.warn("Không tải được vỏ .glb – dùng xe đồ chơi:", e);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Vỏ .glb có chỗ dự phòng: đang tải / lỗi → onReady(false), xe đồ chơi vẫn hiện. */
export function GlbShell(props: { entry: ShellEntry; length: number; shadows: boolean; onReady: (ok: boolean) => void }) {
  return (
    <ShellBoundary key={props.entry.url} onFail={() => props.onReady(false)}>
      <Suspense fallback={null}>
        <Shell {...props} />
      </Suspense>
    </ShellBoundary>
  );
}
