// Ảnh dán hai bên xe (GIAO DIỆN XE – logo trường, nhà tài trợ…, ảnh đã duyệt – migration 035). Ảnh co vừa khung w × h
// (giữ tỉ lệ, không méo), dán sát mặt bên trái và phải của thùng / thân xe; bên trái quay ngược để chữ trong ảnh đọc xuôi.
// Ảnh dùng chung bộ nhớ đệm theo đường dẫn (ít ảnh, không giải phóng).
import { useEffect, useState } from "react";
import * as THREE from "three";
import type { SkinId } from "../skins/specs";
import { useDecalUrl } from "../skins/store";

const cache = new Map<string, Promise<THREE.Texture>>();
function loadTexture(url: string): Promise<THREE.Texture> {
  let p = cache.get(url);
  if (!p) {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    p = loader.loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
    p.catch(() => cache.delete(url)); // lỗi mạng → lần sau thử lại
    cache.set(url, p);
  }
  return p;
}

function useTexture(url: string | null): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    setTex(null);
    if (!url) return;
    let alive = true;
    loadTexture(url)
      .then((t) => alive && setTex(t))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [url]);
  return tex;
}

/**
 * Ảnh dán hai bên: tâm khung tại (±x, y, z) trong toạ độ của nhóm xe (−Z là đầu xe), khung tối đa w (dọc thân) × h.
 */
export function SideDecals({ skin, slot = "side", x, y, z, w, h }: { skin: SkinId; slot?: string; x: number; y: number; z: number; w: number; h: number }) {
  const tex = useTexture(useDecalUrl(skin, slot));
  if (!tex) return null;
  const img = tex.image as { width: number; height: number };
  const k = Math.min(w / img.width, h / img.height);
  const pw = img.width * k;
  const ph = img.height * k;
  return (
    <>
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * x, y, z]} rotation={[0, (s * Math.PI) / 2, 0]} renderOrder={1}>
          <planeGeometry args={[pw, ph]} />
          <meshStandardMaterial map={tex} transparent alphaTest={0.05} roughness={0.6} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      ))}
    </>
  );
}
