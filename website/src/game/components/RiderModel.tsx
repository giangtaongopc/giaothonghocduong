// HỌC SINH NGỒI TRÊN XE HAI BÁNH – dùng mô hình xe chi tiết có sẵn của trang Cấu tạo xe (vehicles3d/: xe đạp điện, xe đạp,
// xe gắn máy) + mũ bảo hiểm nửa đầu của trang Mũ bảo hiểm (helmet/HelmetScene) + người có tay chân hai đoạn đặt đúng tay
// nắm / yên / sàn để chân (drive/riderPose.ts – cùng số liệu với điểm mẫu tầm nhìn). Cả cụm được "nướng" (Baked) thành vài
// lưới gộp để nhiều xe trên đường vẫn nhẹ.
// Khung mô hình: X về trước, Y lên trên. Lớp ngoài (Scooter.tsx) quay cho xe hướng về −Z như các mô hình cảnh chơi khác.

import { EBikeScooter } from "@/vehicles3d/ebikeScooter";
import { CityBike } from "@/vehicles3d/bicycles";
import { Moped } from "@/vehicles3d/moped";
import { HelmetModel } from "@/helmet/HelmetScene";
import { BODY_DIM, riderPose, twoBone, type Ride, type Vec3 } from "../drive/riderPose";

const SKIN = "#F2C49B";
const SHIRT = "#FFFFFF";
const PANTS = "#24407A";
const SHOE = "#3A3F4B";
const BAG = "#3A86FF";
const HAIR = "#2B2420";
const NOOP = () => {};

function Limb({ a, b, r, color }: { a: Vec3; b: Vec3; r: number; color: string }) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const l = Math.hypot(dx, dy, dz);
  // quay trục Y của khối trụ về hướng a → b
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.acos(Math.max(-1, Math.min(1, dy / (l || 1))));
  return (
    <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[0, yaw, 0]}>
      <mesh rotation={[pitch, 0, 0]}>
        <capsuleGeometry args={[r, Math.max(0.01, l - r), 3, 8]} />
        <meshLambertMaterial color={color} />
      </mesh>
    </group>
  );
}

function Ball({ at, r, color, scale }: { at: Vec3; r: number; color: string; scale?: Vec3 }) {
  return (
    <mesh position={at} scale={scale}>
      <sphereGeometry args={[r, 12, 10]} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

/** Học sinh: áo trắng, quần xanh đồng phục, cặp sau lưng, mũ bảo hiểm nửa đầu cài quai. */
/** `simpleHelmet`: mũ nửa đầu dựng gọn (chỏm + lưỡi trai + quai) cho dòng xe nền – mô hình mũ đầy đủ quá nặng khi có hàng chục xe. */
export function RiderBody({
  ride,
  helmetColor,
  bag: withBag = true,
  simpleHelmet = false,
  shirt = SHIRT,
  boDau = false,
  boChanTrai = false,
}: {
  ride: Ride;
  helmetColor: string;
  bag?: boolean;
  simpleHelmet?: boolean;
  /** Màu áo (mặc định áo trắng học sinh; người lớn lái mô tô: áo khác, không cặp). */
  shirt?: string;
  /** Không vẽ đầu + mũ (vẽ riêng bằng `DauNguoiLai` để quay đầu nhìn sang bên). */
  boDau?: boolean;
  /** Không vẽ chân trái (vẽ riêng bằng `ChanTraiNguoiLai` để chống chân khi dừng). */
  boChanTrai?: boolean;
}) {
  const p = riderPose(ride);
  const back: Vec3 = [-Math.cos(p.lean), Math.sin(p.lean), 0];
  const mid: Vec3 = [(p.hipC[0] + p.shoulderC[0]) / 2, (p.hipC[1] + p.shoulderC[1]) / 2, 0];
  const bag: Vec3 = [mid[0] + back[0] * 0.2, mid[1] + back[1] * 0.2 + 0.04, 0];
  const h = p.head;
  return (
    <group>
      {/* hông + thân trên */}
      <mesh position={[p.hipC[0], p.hipC[1] - 0.01, 0]}>
        <boxGeometry args={[0.26, 0.14, 0.3]} />
        <meshLambertMaterial color={PANTS} />
      </mesh>
      <Limb a={p.hipC} b={p.shoulderC} r={0.15} color={shirt} />
      {/* cặp sách sau lưng */}
      {withBag && (
        <mesh position={bag} rotation={[0, 0, -p.lean]}>
          <boxGeometry args={[0.14, 0.36, 0.3]} />
          <meshLambertMaterial color={BAG} />
        </mesh>
      )}
      {/* cổ */}
      <Limb a={p.shoulderC} b={[h[0], h[1] - 0.06, 0]} r={0.045} color={SKIN} />
      {p.sides.map((s, i) => (
        <group key={i}>
          <Ball at={s.shoulder} r={0.065} color={shirt} />
          <Limb a={s.shoulder} b={s.elbow} r={0.052} color={shirt} />
          <Limb a={s.elbow} b={s.hand} r={0.04} color={SKIN} />
          <Ball at={s.hand} r={0.045} color={SKIN} />
          {!(boChanTrai && i === 1) && <Chan hip={s.hip} knee={s.knee} ankle={s.ankle} foot={s.foot} />}
          {/* quai cặp vắt qua vai */}
          {withBag && (
            <Limb
              a={[s.shoulder[0] + back[0] * 0.02, s.shoulder[1] + 0.02, s.shoulder[2] * 0.6]}
              b={[bag[0] + 0.07, bag[1] - 0.12, s.shoulder[2] * 0.6]}
              r={0.018}
              color={BAG}
            />
          )}
        </group>
      ))}
      {!boDau && <DauVaMu ride={ride} helmetColor={helmetColor} simpleHelmet={simpleHelmet} />}
    </group>
  );
}

function Chan({ hip, knee, ankle, foot }: { hip: Vec3; knee: Vec3; ankle: Vec3; foot: Vec3 }) {
  return (
    <>
      <Limb a={hip} b={knee} r={0.068} color={PANTS} />
      <Limb a={knee} b={ankle} r={0.055} color={PANTS} />
      <mesh position={[foot[0] + 0.03, foot[1] + 0.035, foot[2]]}>
        <boxGeometry args={[0.24, 0.07, 0.1]} />
        <meshLambertMaterial color={SHOE} />
      </mesh>
    </>
  );
}

/** Đầu, tóc gáy, tai, mắt + mũ bảo hiểm (toạ độ khung mô hình). */
function DauVaMu({ ride, helmetColor, simpleHelmet }: { ride: Ride; helmetColor: string; simpleHelmet: boolean }) {
  const D = BODY_DIM;
  const h = riderPose(ride).head;
  return (
    <group>
      {/* đầu, tóc gáy, tai, mắt */}
      <Ball at={h} r={D.headR} color={SKIN} />
      <Ball at={[h[0] - 0.035, h[1] - 0.01, 0]} r={D.headR * 0.97} color={HAIR} scale={[1, 0.95, 1]} />
      {[1, -1].map((s) => (
        <Ball key={s} at={[h[0] - 0.005, h[1] - 0.012, s * D.headR * 0.98]} r={0.036} color={SKIN} scale={[0.8, 1, 0.5]} />
      ))}
      {[1, -1].map((s) => (
        <Ball key={`e${s}`} at={[h[0] + D.headR * 0.93, h[1] + 0.005, s * 0.035]} r={0.013} color="#1B1D22" />
      ))}
      {/* mũ bảo hiểm nửa đầu có lưỡi trai (mô hình trang Mũ bảo hiểm), mặt trước mũ quay về phía trước xe */}
      {simpleHelmet ? (
        <group position={[h[0] - 0.005, h[1] + 0.012, 0]}>
          <mesh scale={[1.08, 0.92, 1.02]}>
            <sphereGeometry args={[D.headR + 0.02, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshLambertMaterial color={helmetColor} />
          </mesh>
          <mesh position={[D.headR + 0.02, 0.012, 0]} rotation={[0, 0, -0.25]} scale={[0.07, 0.012, 0.13]}>
            <sphereGeometry args={[1, 10, 4]} />
            <meshLambertMaterial color={helmetColor} />
          </mesh>
          {[1, -1].map((s) => (
            <Limb key={s} a={[0.01, -0.005, s * (D.headR + 0.012)]} b={[0.04, -0.12, s * 0.07]} r={0.006} color="#1B1D22" />
          ))}
        </group>
      ) : (
        <group position={[h[0] - 0.005, h[1] + 0.012, 0]} rotation={[0, Math.PI / 2, 0]} scale={D.helmetScale}>
          <HelmetModel type="nua-dau" exploded={false} cut={false} unbuckled={false} color={helmetColor} picked={null} onPick={NOOP} />
        </group>
      )}
    </group>
  );
}

/** Gốc quay đầu (chân cổ) trong khung mô hình. */
export function coNguoiLai(ride: Ride): Vec3 {
  const h = riderPose(ride).head;
  return [h[0], h[1] - 0.08, 0];
}

/** Đầu + mũ dời về gốc ở chân cổ: đặt trong nhóm tại `coNguoiLai(ride)` rồi quay quanh trục đứng (dương = nhìn sang trái). */
export function DauNguoiLai({ ride, helmetColor }: { ride: Ride; helmetColor: string }) {
  const c = coNguoiLai(ride);
  return (
    <group position={[-c[0], -c[1], -c[2]]}>
      <DauVaMu ride={ride} helmetColor={helmetColor} simpleHelmet={false} />
    </group>
  );
}

/** Chân trái: đặt trên sàn / bàn đạp (`chong` = false) hoặc chống xuống mặt đường cạnh xe (`chong` = true). */
export function ChanTraiNguoiLai({ ride, chong }: { ride: Ride; chong: boolean }) {
  const s = riderPose(ride).sides[1];
  if (!chong) return <Chan hip={s.hip} knee={s.knee} ankle={s.ankle} foot={s.foot} />;
  const D = BODY_DIM;
  const leg = twoBone(s.hip, [s.hip[0] + 0.12, D.ankle, -0.34], D.thigh, D.shin, [0.8, 0.5, -0.25]);
  return <Chan hip={s.hip} knee={leg.mid} ankle={leg.end} foot={[leg.end[0] + 0.03, leg.end[1] - D.ankle, leg.end[2]]} />;
}

/** Xe chi tiết + người lái, chưa nướng (khung X về trước). */
export function RiderAssembly({
  ride,
  color,
  helmetColor,
  tach = false,
  chiXe = false,
}: {
  ride: Ride;
  color: string;
  helmetColor: string;
  tach?: boolean;
  /** chỉ xe, không người */
  chiXe?: boolean;
}) {
  return (
    <group>
      {ride === "xe-dap-dien" && <EBikeScooter color={color} />}
      {ride === "xe-dap" && <CityBike accent={color} />}
      {ride === "xe-may" && <Moped color={color} />}
      {!chiXe && <RiderBody ride={ride} helmetColor={helmetColor} bag={ride !== "xe-may"} boDau={tach} boChanTrai={tach} />}
    </group>
  );
}
