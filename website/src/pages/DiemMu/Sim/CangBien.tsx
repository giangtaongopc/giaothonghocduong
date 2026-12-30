// Cảng biển, bãi container (nhóm 25): container xếp chồng, xe nâng container (reach stacker) đang nâng một thùng, cẩu bờ.
// Hình minh hoạ, không theo cảng hay hãng máy thật nào. Khung xe: đầu xe về +X, gốc ở tâm sát mặt đất.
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
const MAU_CONT = ["#B5442E", "#2F6FA8", "#3E8E5A", "#D08A2C", "#7A4B94", "#5F6F7E", "#A83B4B"];
/** Màu gân: tối hơn màu thùng. */
const toi = (c: string) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(c.slice(i, i + 2), 16) * 0.8)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

/** Một thùng container dài `l` theo trục x, đáy ở gốc: thân, gân hai hông, khung góc, cửa ở đầu +x. */
export function Thung({ l, w, h, mau, gan = true }: { l: number; w: number; h: number; mau: string; gan?: boolean }) {
  const g = toi(mau);
  const n = Math.round(l / 1.2);
  return (
    <group>
      <Hop p={[0, h / 2, 0]} s={[l - 0.06, h - 0.06, w - 0.06]} mau={mau} />
      {gan && (
        <>
          {Array.from({ length: n - 1 }, (_, k) => (
            <Hop key={k} p={[-l / 2 + ((k + 1) * l) / n, h / 2, 0]} s={[0.14, h - 0.5, w - 0.01]} mau={g} />
          ))}
          {[0.08, h - 0.08].map((y) => (
            <Hop key={y} p={[0, y, 0]} s={[l, 0.15, w]} mau={g} />
          ))}
          {[-0.75, -0.25, 0.25, 0.75].map((z) => (
            <Hop key={z} p={[l / 2 - 0.01, h / 2, z * (w / 2.44)]} s={[0.05, h - 0.4, 0.06]} mau="#D5DADF" />
          ))}
        </>
      )}
    </group>
  );
}

/** Khối container xếp chồng: hộp l × w × h (thùng dài theo l; rộng ≈ 2,5 m, cao ≈ 2,6 m); `rot` quay quanh tâm. */
export function ContainerChong({ o }: { o: SceneObject }) {
  const cot = Math.max(1, Math.round(o.l / (o.l < 9 ? 6.1 : 12.2)));
  const hang = Math.max(1, Math.round(o.w / 2.5));
  const tang = Math.max(1, Math.round(o.h / 2.6));
  const [l, w, h] = [o.l / cot, o.w / hang, o.h / tang];
  const goc = Math.abs(Math.round(o.x * 7 + o.y * 13));
  return (
    <group position={[o.x, o.z0 ?? 0, -o.y]} rotation={[0, o.rot, 0]}>
      {Array.from({ length: cot * hang * tang }, (_, k) => {
        const [i, j, t] = [k % cot, Math.floor(k / cot) % hang, Math.floor(k / cot / hang)];
        return (
          <group key={k} position={[-o.l / 2 + (i + 0.5) * l, t * h, -o.w / 2 + (j + 0.5) * w]}>
            <Thung l={l} w={w} h={h} mau={MAU_CONT[(goc + i * 3 + j * 5 + t * 2 + ((goc + j) % 3) * t) % MAU_CONT.length]} gan={j === 0 || j === hang - 1} />
          </group>
        );
      })}
    </group>
  );
}

/** Cẩu bờ xếp dỡ container ở mép cầu cảng: khung cổng cao, dầm vươn ra phía nước (+y của cảnh). */
export function CauBo({ o }: { o: SceneObject }) {
  const M = o.mau ?? "#D9480F";
  const [L, W, H] = [o.l, o.w, o.h];
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      {[-L / 2, L / 2].flatMap((x) => [-W / 2, W / 2].map((z) => <Hop key={`${x}${z}`} p={[x, H / 2, z]} s={[0.9, H, 0.9]} mau={M} />))}
      {[-W / 2, W / 2].map((z) => (
        <Hop key={z} p={[0, H * 0.55, z]} s={[L, 0.8, 0.7]} mau={M} />
      ))}
      {[-L / 2, L / 2].map((x) => (
        <Hop key={x} p={[x, H * 0.55, 0]} s={[0.7, 0.8, W]} mau={M} />
      ))}
      {[-1.4, 1.4].map((x) => (
        <Hop key={x} p={[x, H, -W * 0.7]} s={[0.7, 1.1, W * 3.4]} mau={M} />
      ))}
      <Hop p={[0, H + 5, -W / 2]} s={[0.8, 10, 0.8]} mau={M} />
      <Hop p={[0, H + 5.2, -W * 1.35]} s={[0.25, 0.25, W * 2]} r={[-0.62, 0, 0]} mau="#495057" />
      <Hop p={[0, H - 1.4, -W * 1.2]} s={[2.4, 1.8, 2.2]} mau="#E9ECEF" />
    </group>
  );
}

function Banh({ x, z, r, d }: { x: number; z: number; r: number; d: number }) {
  return (
    <group position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, d, 20]} />
        <meshLambertMaterial color="#1B1E24" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[r * 0.5, r * 0.5, d + 0.04, 14]} />
        <meshLambertMaterial color="#CED4DA" />
      </mesh>
    </group>
  );
}

/** Thùng 20 feet xe nâng đang giữ, tính theo khung xe (dùng chung cho hình 2D): nằm ngang trước mũi, đáy cách đất 0,9 m. */
export const THUNG_NANG = { x0: 3.05, x1: 5.49, nua: 3.03, day: 0.9, cao: 2.6 };

/** Xe nâng container 11 × 4,2 × 4,6 m: thân thấp, ca-bin dưới cần nâng, cần ống vươn từ đuôi ra trước, khung kẹp giữ một thùng 20 feet. */
export function XeNangCont({ L, W, H, mau }: { L: number; W: number; H: number; mau: string }) {
  const T = THUNG_NANG;
  return (
    <group scale={[L / 11, H / 4.6, W / 4.2]}>
      <Hop p={[-1.3, 1.35, 0]} s={[8.2, 0.7, 2.2]} mau={mau} />
      <Hop p={[-4.5, 1.7, 0]} s={[1.9, 1.5, 2.9]} mau={mau} />
      <Hop p={[-5.47, 1.55, 0]} s={[0.06, 0.9, 2.6]} mau="#23272B" />
      {[-1.55, 1.55].map((z) => (
        <Banh key={z} x={1.7} z={z} r={0.86} d={1.05} />
      ))}
      {[-1.2, 1.2].map((z) => (
        <Banh key={z} x={-3.7} z={z} r={0.76} d={0.6} />
      ))}
      <Hop p={[1.7, 1.95, 0]} s={[2, 0.12, 4.1]} mau="#23272B" />
      {/* ca-bin */}
      <Hop p={[-1.3, 2.05, 0]} s={[1.9, 0.75, 1.5]} mau={mau} />
      <Hop p={[-1.3, 2.9, 0]} s={[1.8, 1, 1.42]} mau="#8FB3CC" />
      {[-2.2, -0.4].flatMap((x) => [-0.72, 0.72].map((z) => <Hop key={`${x}${z}`} p={[x, 2.9, z]} s={[0.1, 1.05, 0.1]} mau="#23272B" />))}
      <Hop p={[-1.3, 3.45, 0]} s={[2, 0.12, 1.6]} mau="#23272B" />
      {/* cần nâng: gối ở đuôi, vươn qua nóc ca-bin ra trước */}
      {[-0.95, 0.95].map((z) => (
        <Hop key={z} p={[-4.3, 2.9, z]} s={[0.6, 1.6, 0.2]} mau={mau} />
      ))}
      <Hop p={[-1.6, 3.93, 0]} s={[6.2, 0.62, 0.8]} r={[0, 0, 0.05]} mau={mau} />
      <Hop p={[2.6, 4.14, 0]} s={[3.6, 0.46, 0.6]} r={[0, 0, 0.05]} mau="#E9ECEF" />
      {[-0.75, 0.75].map((z) => (
        <Hop key={z} p={[0.35, 2.95, z]} s={[2.6, 0.2, 0.2]} r={[0, 0, 0.85]} mau="#ADB5BD" />
      ))}
      {/* khung kẹp + thùng */}
      <Hop p={[(T.x0 + T.x1) / 2, 3.85, 0]} s={[0.7, 0.5, 1]} mau="#23272B" />
      <Hop p={[(T.x0 + T.x1) / 2, T.day + T.cao + 0.12, 0]} s={[0.9, 0.2, T.nua * 2]} mau="#F2C230" />
      <group position={[(T.x0 + T.x1) / 2, T.day, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Thung l={T.nua * 2} w={T.x1 - T.x0} h={T.cao} mau="#2F6FA8" />
      </group>
    </group>
  );
}
