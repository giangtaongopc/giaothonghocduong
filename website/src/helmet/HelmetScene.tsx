// Mũ bảo hiểm 3D kiểu hoạt hình (tô màu phẳng nhiều bậc + viền nét) – 4 loại mũ theo TCVN 5756:2017 mục 3.1, bóc tách các
// bộ phận theo Hình 2 / mục 2 của tiêu chuẩn. Bấm "Bóc tách" → các lớp tách ra theo trục, có đường chỉ dẫn tới tên bộ phận;
// bấm vào bộ phận (trên mũ hoặc trên nhãn) để xem định nghĩa nguyên văn. Hình dạng là minh hoạ, không theo kích thước thử nghiệm.
import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls, Outlines, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { HELMET_PARTS, PARTS_OF, type HelmetPart, type HelmetType } from "@/content/helmet";

const INK = "#3B3340";
const R = 1.2; // bán kính vỏ mũ (đầu ~ 1)

/** Bậc màu cho vật liệu hoạt hình (3 bậc sáng – tối). */
function useToonGradient() {
  return useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }, []);
}

interface Shape {
  /** góc mép dưới phần chỏm (từ đỉnh, radian) */
  cap: number;
  /** dải dưới chỏm: [độ dài theta, độ rộng phần hở phía trước (radian)] – không có = mũ nửa đầu */
  band?: [number, number];
  /** phần che cằm (mũ che cả đầu, tai và hàm) */
  chin?: boolean;
}

const SHAPES: Record<HelmetType, Shape> = {
  "nua-dau": { cap: 0.47 * Math.PI },
  "ba-phan-tu": { cap: 0.5 * Math.PI, band: [0.13 * Math.PI, 1.25 * Math.PI] },
  "ca-dau-tai": { cap: 0.5 * Math.PI, band: [0.3 * Math.PI, 0.78 * Math.PI] },
  "ca-dau-tai-ham": { cap: 0.5 * Math.PI, band: [0.4 * Math.PI, 0.78 * Math.PI], chin: true },
};

/** Vị trí bóc tách (cộng thêm khi tách hẳn) và chỗ đặt nhãn của từng bộ phận. */
const EXPLODE: Record<HelmetPart, { off: [number, number, number]; anchor: [number, number, number]; label: [number, number, number] }> = {
  vo: { off: [0, 1.25, 0], anchor: [0.75, 1.0, 0.4], label: [2.4, 2.4, 0.4] },
  dem: { off: [0, 0.7, 0], anchor: [-0.8, 0.6, 0.3], label: [-2.7, 1.5, 0.3] },
  lot: { off: [0, 0.2, 0], anchor: [0.7, 0.25, 0.3], label: [2.5, 0.9, 0.3] },
  quai: { off: [0, -0.55, 0.25], anchor: [0.4, -1.1, 0.5], label: [2.2, -1.9, 0.5] },
  "luoi-trai": { off: [0, 1.0, 1.2], anchor: [0, 0.5, 1.4], label: [-2.3, 2.3, 1.2] },
  kinh: { off: [0, 0.3, 1.5], anchor: [0, 0.1, 1.3], label: [-2.4, 0.4, 1.4] },
  cam: { off: [0, -0.35, 1.3], anchor: [0, -0.7, 1.1], label: [-2.2, -1.5, 1.2] },
};

function Toon({ color, opacity, gradient }: { color: string; opacity?: number; gradient: THREE.Texture }) {
  return <meshToonMaterial color={color} gradientMap={gradient} side={THREE.DoubleSide} transparent={opacity !== undefined} opacity={opacity ?? 1} />;
}

/** Mặt cầu theo dải góc (phiStart: 0 = trục -X; phía trước người đội là +Z ứng với phi = π/2). */
function SphereBand({
  r,
  theta0,
  theta1,
  open = 0,
  front = false,
  children,
}: {
  r: number;
  theta0: number;
  theta1: number;
  open?: number;
  front?: boolean;
  children: ReactNode;
}) {
  // front = true: chỉ phần phía trước rộng `open`; ngược lại: cả vòng trừ phần hở phía trước rộng `open`
  const phiStart = front ? Math.PI / 2 - open / 2 : Math.PI / 2 + open / 2;
  const phiLength = front ? open : 2 * Math.PI - open;
  return (
    <mesh>
      <sphereGeometry args={[r, 72, 24, phiStart, phiLength, theta0, theta1 - theta0]} />
      {children}
    </mesh>
  );
}

/** Thân mũ theo loại (dùng chung cho vỏ, đệm, lớp lót – khác bán kính). */
function Body({ shape, r, color, gradient, outline }: { shape: Shape; r: number; color: string; gradient: THREE.Texture; outline?: string }) {
  const mat = <Toon color={color} gradient={gradient} />;
  const ol = outline ? <Outlines thickness={0.025} color={outline} /> : null;
  return (
    <>
      <SphereBand r={r} theta0={0} theta1={shape.cap}>
        {mat}
        {ol}
      </SphereBand>
      {shape.band && (
        <SphereBand r={r} theta0={shape.cap} theta1={shape.cap + shape.band[0]} open={shape.band[1]}>
          {mat}
          {ol}
        </SphereBand>
      )}
    </>
  );
}

function Part({ id, explode, children, onPick }: { id: HelmetPart; explode: { current: number }; children: ReactNode; onPick: (p: HelmetPart) => void }) {
  const ref = useRef<THREE.Group>(null);
  const o = EXPLODE[id].off;
  useFrame(() => ref.current?.position.set(o[0] * explode.current, o[1] * explode.current, o[2] * explode.current));
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onPick(id);
      }}
    >
      {children}
    </group>
  );
}

/** Đầu hoạt hình (dạng đầu) để thấy mũ đội ra sao – không bóc tách. */
function Head({ gradient }: { gradient: THREE.Texture }) {
  return (
    <group position={[0, -0.12, 0]}>
      <mesh scale={[0.95, 1.08, 1]}>
        <sphereGeometry args={[0.98, 48, 32]} />
        <Toon color="#F2C29B" gradient={gradient} />
        <Outlines thickness={0.02} color={INK} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, -0.05, 0.9]}>
          <sphereGeometry args={[0.08, 16, 12]} />
          <meshBasicMaterial color="#2B2B2B" />
        </mesh>
      ))}
      {[-0.5, 0.5].map((x) => (
        <mesh key={`m${x}`} position={[x, -0.3, 0.72]}>
          <sphereGeometry args={[0.1, 16, 12]} />
          <meshBasicMaterial color="#FF9AA2" />
        </mesh>
      ))}
      <mesh position={[0, -0.4, 0.86]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.16, 0.03, 8, 24, Math.PI]} />
        <meshBasicMaterial color="#2B2B2B" />
      </mesh>
      <mesh position={[0, -1.25, -0.05]}>
        <cylinderGeometry args={[0.38, 0.45, 0.6, 32]} />
        <Toon color="#F2C29B" gradient={gradient} />
      </mesh>
      <mesh position={[0, -1.75, -0.05]} scale={[1, 0.55, 0.8]}>
        <sphereGeometry args={[1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toon color="#FFFFFF" gradient={gradient} />
        <Outlines thickness={0.02} color={INK} />
      </mesh>
    </group>
  );
}

export function HelmetModel({
  type,
  exploded,
  showHead,
  picked,
  onPick,
}: {
  type: HelmetType;
  exploded: boolean;
  showHead: boolean;
  picked: HelmetPart | null;
  onPick: (p: HelmetPart) => void;
}) {
  const gradient = useToonGradient();
  const shape = SHAPES[type];
  const parts = PARTS_OF[type];
  const explode = useRef(0);
  useFrame((_, dt) => {
    explode.current = THREE.MathUtils.damp(explode.current, exploded ? 1 : 0, 5, dt);
  });
  const has = (p: HelmetPart) => parts.includes(p);
  const outline = (p: HelmetPart) => (picked === p ? "#FFC20E" : INK);
  const rimY = R * Math.cos(shape.cap + (shape.band?.[0] ?? 0));

  // quai đeo: từ hai bên mép mũ vòng xuống dưới cằm
  const strap = useMemo(() => {
    const y0 = Math.min(rimY, -0.1);
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.95, y0 + 0.05, 0.1),
        new THREE.Vector3(-0.75, -0.75, 0.35),
        new THREE.Vector3(-0.25, -1.12, 0.55),
        new THREE.Vector3(0.25, -1.12, 0.55),
        new THREE.Vector3(0.75, -0.75, 0.35),
        new THREE.Vector3(0.95, y0 + 0.05, 0.1),
      ]),
      64,
      0.045,
      10,
      false,
    );
  }, [rimY]);

  return (
    <group>
      {showHead && <Head gradient={gradient} />}
      <Part id="vo" explode={explode} onPick={onPick}>
        <Body shape={shape} r={R} color="#E5383B" gradient={gradient} outline={outline("vo")} />
        {/* bọc mép */}
        <mesh position={[0, R * Math.cos(shape.cap), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R * Math.sin(shape.cap), 0.05, 10, 72]} />
          <Toon color="#2B2B2B" gradient={gradient} />
        </mesh>
        {/* vạch trang trí trên vỏ */}
        <mesh rotation={[0, 0, 0]} scale={[0.18, 1, 1]}>
          <sphereGeometry args={[R * 1.006, 24, 16, 0, Math.PI * 2, 0, shape.cap * 0.92]} />
          <Toon color="#FFFFFF" gradient={gradient} />
        </mesh>
      </Part>
      <Part id="dem" explode={explode} onPick={onPick}>
        <Body shape={shape} r={R * 0.93} color="#F1EFEA" gradient={gradient} outline={outline("dem")} />
      </Part>
      <Part id="lot" explode={explode} onPick={onPick}>
        <Body shape={shape} r={R * 0.86} color="#2E4A86" gradient={gradient} outline={outline("lot")} />
      </Part>
      <Part id="quai" explode={explode} onPick={onPick}>
        <mesh geometry={strap}>
          <Toon color="#2B2B2B" gradient={gradient} />
          <Outlines thickness={0.015} color={outline("quai")} />
        </mesh>
        <mesh position={[0.33, -1.07, 0.56]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.24, 0.14, 0.08]} />
          <Toon color="#FFC20E" gradient={gradient} />
          <Outlines thickness={0.015} color={outline("quai")} />
        </mesh>
      </Part>
      {has("luoi-trai") && (
        <Part id="luoi-trai" explode={explode} onPick={onPick}>
          <mesh position={[0, R * Math.cos(shape.cap) + 0.02, 0]} rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
            <ringGeometry args={[R * Math.sin(shape.cap) * 0.98, R * 1.38, 48, 1, Math.PI * 0.22, Math.PI * 0.56]} />
            <Toon color="#B42318" gradient={gradient} />
            <Outlines thickness={0.02} color={outline("luoi-trai")} />
          </mesh>
        </Part>
      )}
      {has("kinh") && (
        <Part id="kinh" explode={explode} onPick={onPick}>
          <SphereBand r={R * 1.035} theta0={shape.cap - 0.12 * Math.PI} theta1={shape.cap + 0.22 * Math.PI} open={0.82 * Math.PI} front>
            <meshToonMaterial color="#8FD0FA" gradientMap={gradient} transparent opacity={0.45} side={THREE.DoubleSide} />
            <Outlines thickness={0.02} color={outline("kinh")} />
          </SphereBand>
        </Part>
      )}
      {has("cam") && (
        <Part id="cam" explode={explode} onPick={onPick}>
          <SphereBand r={R} theta0={shape.cap + 0.22 * Math.PI} theta1={shape.cap + 0.4 * Math.PI} open={0.8 * Math.PI} front>
            <Toon color="#E5383B" gradient={gradient} />
            <Outlines thickness={0.025} color={outline("cam")} />
          </SphereBand>
        </Part>
      )}
      {/* nhãn bộ phận + đường chỉ dẫn (hiện khi đã bóc tách) */}
      {exploded && (
        <group>
          {parts.map((p) => {
            const e = EXPLODE[p];
            const a: [number, number, number] = [e.anchor[0] + e.off[0], e.anchor[1] + e.off[1], e.anchor[2] + e.off[2]];
            return (
              <group key={p}>
                <Line points={[a, e.label]} color={INK} lineWidth={1.5} dashed dashSize={0.08} gapSize={0.05} />
                <mesh position={a}>
                  <sphereGeometry args={[0.05, 12, 8]} />
                  <meshBasicMaterial color={INK} />
                </mesh>
                <Html position={e.label} center zIndexRange={[20, 0]}>
                  <button
                    type="button"
                    onClick={() => onPick(p)}
                    className={`whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-xs font-bold shadow-card ${picked === p ? "border-ink bg-primary" : "border-ink/70 bg-white"}`}
                  >
                    {HELMET_PARTS[p].name}
                  </button>
                </Html>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}

export function HelmetStage(props: Parameters<typeof HelmetModel>[0]) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[4.4, 2.0, 7.2]} fov={42} near={0.1} far={100} />
      <OrbitControls enablePan={false} minDistance={4} maxDistance={12} target={[0, 0.2, 0]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-5, 2, -3]} intensity={0.4} />
      <HelmetModel {...props} />
    </>
  );
}
