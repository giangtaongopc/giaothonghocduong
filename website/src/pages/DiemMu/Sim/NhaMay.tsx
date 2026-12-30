// Khu công nghiệp, nhà máy (nhóm 26): xe nâng đang chở kiện hàng cao, chồng kiện hàng trên pa-lét, cổng nhà máy có thanh chắn đang mở.
// Hình minh hoạ, không theo nhà máy hay hãng máy thật nào. Khung xe: đầu xe về +X, gốc ở tâm sát mặt đất.
import type { SceneObject } from "@/diemMu/scene/types";

type V3 = [number, number, number];
function Hop({ p, s, mau, r = [0, 0, 0] }: { p: V3; s: V3; mau: string; r?: V3 }) {
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}
const GO = "#B07A45";
const THUNG_GIAY = ["#C99A64", "#BC8B56", "#D3A873"];

/** Kiện hàng: pa-lét gỗ + các lớp thùng giấy, hai đai buộc. Đáy ở gốc, dài l theo x, rộng w theo z, cao h kể cả pa-lét. */
function Kien({ l, w, h, k = 0 }: { l: number; w: number; h: number; k?: number }) {
  const lop = Math.max(1, Math.round((h - 0.15) / 0.55));
  const c = (h - 0.15) / lop;
  return (
    <group>
      <Hop p={[0, 0.13, 0]} s={[l, 0.04, w]} mau={GO} />
      {[-1, 0, 1].map((i) => (
        <Hop key={i} p={[0, 0.055, i * (w / 2 - 0.06)]} s={[l, 0.11, 0.1]} mau={GO} />
      ))}
      {Array.from({ length: lop * 2 }, (_, n) => {
        const [i, t] = [n % 2, Math.floor(n / 2)];
        return (
          <Hop
            key={n}
            p={[0, 0.15 + (t + 0.5) * c, (i - 0.5) * (w / 2)]}
            s={[l - 0.04, c - 0.025, w / 2 - 0.025]}
            mau={THUNG_GIAY[(n + k + t) % THUNG_GIAY.length]}
          />
        );
      })}
      {[-0.28, 0.28].map((x) => (
        <Hop key={x} p={[x * l, h / 2 + 0.08, 0]} s={[0.04, h - 0.14, w + 0.01]} mau="#2F6FA8" />
      ))}
    </group>
  );
}

/** Chồng kiện hàng để trên sân: hộp l × w × h, mỗi kiện khoảng 1,3 m; `rot` quay quanh tâm. */
export function KienHang({ o }: { o: SceneObject }) {
  const [n, m] = [Math.max(1, Math.round(o.l / 1.35)), Math.max(1, Math.round(o.w / 1.35))];
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {Array.from({ length: n * m }, (_, i) => (
        <group key={i} position={[-o.l / 2 + ((i % n) + 0.5) * (o.l / n), 0, -o.w / 2 + (Math.floor(i / n) + 0.5) * (o.w / m)]}>
          <Kien l={o.l / n - 0.08} w={o.w / m - 0.08} h={o.h} k={i} />
        </group>
      ))}
    </group>
  );
}

/** Cổng nhà máy: hai trụ, đèn trụ, cánh cổng lùa đã mở, thanh chắn sơn đỏ trắng đang dựng lên. `l` = bề rộng lối đi. */
export function CongNhaMay({ o }: { o: SceneObject }) {
  const r = o.l / 2;
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (r + 0.35), 0, 0]}>
          <Hop p={[0, o.h / 2, 0]} s={[0.7, o.h, 0.7]} mau="#E9ECEF" />
          <Hop p={[0, 0.3, 0]} s={[0.78, 0.6, 0.78]} mau="#1C7ED6" />
          <Hop p={[0, o.h + 0.08, 0]} s={[0.86, 0.16, 0.86]} mau="#495057" />
          <Hop p={[0, o.h + 0.33, 0]} s={[0.34, 0.34, 0.34]} mau="#FFF3BF" />
        </group>
      ))}
      {/* cánh cổng lùa nép sau tường */}
      {Array.from({ length: 9 }, (_, i) => (
        <Hop key={i} p={[r + 1 + i * 0.55, 1.05, 0.55]} s={[0.07, 1.8, 0.07]} mau="#5C7080" />
      ))}
      {[0.2, 1.05, 1.9].map((y) => (
        <Hop key={y} p={[r + 3.2, y, 0.55]} s={[4.7, 0.09, 0.09]} mau="#5C7080" />
      ))}
      {/* thanh chắn dựng đứng */}
      <Hop p={[r - 0.25, 0.5, 1.2]} s={[0.4, 1, 0.4]} mau="#F2C230" />
      <group position={[r - 0.25, 1, 1.2]} rotation={[0, 0, 0.12]}>
        {Array.from({ length: 7 }, (_, i) => (
          <Hop key={i} p={[0, 0.25 + i * 0.5, 0]} s={[0.12, 0.5, 0.07]} mau={i % 2 ? "#FFFFFF" : "#E03131"} />
        ))}
      </group>
    </group>
  );
}

/** Kiện hàng xe nâng đang chở, tính theo khung xe dài 3,2 m (dùng chung cho hình 2D). */
export const KIEN_NANG = { x0: 0.42, x1: 1.6, nua: 0.65, day: 0.15, cao: 2.2 };

function Banh({ x, z, r }: { x: number; z: number; r: number }) {
  return (
    <group position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, 0.22, 18]} />
        <meshLambertMaterial color="#1B1E24" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[r * 0.5, r * 0.5, 0.24, 12]} />
        <meshLambertMaterial color="#CED4DA" />
      </mesh>
    </group>
  );
}

/** Xe nâng 3,2 × 1,3 × 2,2 m chở kiện hàng cao hơn mắt người lái; `lui`: người lái quay đầu nhìn về phía sau. */
export function XeNang({ L, W, H, mau, lui }: { L: number; W: number; H: number; mau: string; lui: boolean }) {
  const K = KIEN_NANG;
  const den = "#23272B";
  return (
    <group scale={[L / 3.2, H / 2.2, W / 1.3]}>
      <Hop p={[-0.72, 0.62, 0]} s={[1.6, 0.62, 1.1]} mau={mau} />
      <Hop p={[-1.38, 0.74, 0]} s={[0.42, 0.9, 1.16]} mau={den} />
      {[-0.52, 0.52].map((z) => (
        <Banh key={z} x={-0.05} z={z} r={0.33} />
      ))}
      {[-0.46, 0.46].map((z) => (
        <Banh key={z} x={-1.15} z={z} r={0.26} />
      ))}
      {/* khung che đầu */}
      {[-1.25, -0.05].flatMap((x) => [-0.48, 0.48].map((z) => <Hop key={`${x}${z}`} p={[x, 1.5, z]} s={[0.07, 1.36, 0.07]} mau={den} />))}
      {[-0.42, -0.21, 0, 0.21, 0.42].map((z) => (
        <Hop key={z} p={[-0.65, 2.17, z]} s={[1.3, 0.06, 0.08]} mau={den} />
      ))}
      {/* người lái */}
      <Hop p={[-0.85, 0.99, 0]} s={[0.5, 0.12, 0.5]} mau={den} />
      <Hop p={[-0.8, 1.32, 0]} s={[0.28, 0.56, 0.42]} mau="#F76707" />
      <Hop p={[-0.8, 1.3, 0]} s={[0.3, 0.07, 0.44]} mau="#FFF3BF" />
      <Hop p={[-0.5, 1.08, 0]} s={[0.5, 0.16, 0.36]} mau="#2B3A55" />
      <group position={[-0.8, 1.76, 0]} rotation={[0, lui ? Math.PI * 0.8 : 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.15, 14, 12]} />
          <meshLambertMaterial color="#E8B58C" />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshLambertMaterial color="#F2C230" />
        </mesh>
        <Hop p={[0.16, 0.06, 0]} s={[0.12, 0.03, 0.22]} mau="#F2C230" />
      </group>
      <Hop p={[-0.32, 1.25, 0]} s={[0.05, 0.05, 0.36]} mau={den} />
      {/* trụ nâng + càng */}
      {[-0.36, 0.36].map((z) => (
        <Hop key={z} p={[0.28, 1.12, z]} s={[0.12, 2.1, 0.1]} mau="#495057" />
      ))}
      {[0.5, 1.9].map((y) => (
        <Hop key={y} p={[0.28, y, 0]} s={[0.1, 0.1, 0.7]} mau="#495057" />
      ))}
      {[-0.26, 0.26].map((z) => (
        <Hop key={z} p={[0.95, 0.12, z]} s={[1.2, 0.05, 0.12]} mau={den} />
      ))}
      <group position={[(K.x0 + K.x1) / 2, K.day, 0]}>
        <Kien l={K.x1 - K.x0} w={K.nua * 2} h={K.cao - K.day} />
      </group>
    </group>
  );
}
