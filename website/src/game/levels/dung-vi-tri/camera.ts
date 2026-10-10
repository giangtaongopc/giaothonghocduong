// Góc nhìn camera của màn "Đặt đúng vị trí" (hàm thuần – test được). Toạ độ trả về theo three.js: x, y (lên trên),
// z = −y của bản đồ.
// - Toàn cảnh: nhìn từ phía Nam, hơi lệch Đông, chếch xuống ~62°, vừa khung xe + các ô + vạch dừng.
// - Gần vị trí đã chọn: camera đứng phía "ngoài" xe đạp điện – xe đạp điện nằm giữa camera và xe container – để
//   thấy rõ bạn đứng ở đâu so với xe: ô trước mũi xe nhìn từ phía trước, ô bên hông nhìn ngang hông, ô phía sau
//   nhìn từ phía sau; tránh góc bị tán cây, nhà, cột đèn che. Từ đó người chơi tự kéo xoay 360° và phóng to / thu nhỏ.

import { forward, right, toLocal, toWorld, type Vec2 } from "../../logic/geometry";
import { buildingObstacles, firstHit, obstacles, sightBlocked, treeSpots } from "../../logic/scenery";
import { TRACTOR_RECT, TRAILER_RECT, tractorFrame, trailerFrame, TRUCK, type TruckState } from "../../logic/truck";
import type { CameraPose } from "../../components/CameraRig";
import { frameFor, type PreparedScenario } from "./logic";
import { viewLayout, type ViewLayout } from "../layout";

/** Góc nhìn dọc của camera (độ) – như SafeCanvas. */
export const FOV_DEG = 45;

const OVERVIEW_ELEV = (62 * Math.PI) / 180;
const OVERVIEW_DIR = normalize3([0.18, Math.sin(OVERVIEW_ELEV), Math.cos(OVERVIEW_ELEV)]);

/** Camera toàn cảnh cho màn hình rộng `width` × cao `height` (px), chừa chỗ cho bảng chữ. */
export function overviewPose(p: PreparedScenario, width: number, height: number): CameraPose {
  return boxPose(frameFor(p), width, height);
}

/** Hộp trên bản đồ (m). */
export interface MapBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Camera toàn cảnh nhìn từ phía Nam (hơi lệch Đông), chếch xuống ~62°, vừa khít hộp `fr` trong phần màn hình còn trống
 * `L` của màn hình rộng `width` × cao `height` (px). Dùng chung cho các màn.
 */
export function boxPose(fr: MapBox, width: number, height: number, L: ViewLayout = viewLayout(width, height)): CameraPose {
  const cx = (fr.minX + fr.maxX) / 2;
  const cy = (fr.minY + fr.maxY) / 2;
  const tanV = Math.tan(((FOV_DEG / 2) * Math.PI) / 180);
  const tanH = tanV * (width / height);
  // Bề ngang (Đông–Tây) và bề dọc (Bắc–Nam, bị co theo góc nhìn) phải cùng lọt vùng trống
  const halfW = (fr.maxX - fr.minX) / 2;
  const halfD = ((fr.maxY - fr.minY) / 2) * Math.sin(OVERVIEW_ELEV);
  const dist = Math.max(halfW / (tanH * L.visibleX), halfD / (tanV * L.visibleY)) * 1.05;
  const target: [number, number, number] = [cx, 0, -cy];
  return {
    position: [target[0] + OVERVIEW_DIR[0] * dist, target[1] + OVERVIEW_DIR[1] * dist, target[2] + OVERVIEW_DIR[2] * dist],
    target,
  };
}

const deg = (d: number) => (d * Math.PI) / 180;
/** Camera nhìn vị trí đã chọn: lệch 25° cho thấy chiều sâu. */
const FOCUS_TURN = deg(25);
/** Thử lần lượt: góc ưu tiên, lệch dần sang hai bên; vẫn bị cây / nhà che thì nâng camera cao hơn. */
const FOCUS_TURNS = [0, 15, -15, 30, -30, 45, -45].map(deg);
const FOCUS_ELEVS = [26, 34, 42].map(deg);
/** Tâm xoay: ngang ngực người ngồi trên xe đạp điện (m). */
export const FOCUS_HEIGHT = 1.1;

const TREES = treeSpots();
const OBSTACLES = obstacles();
const BUILDINGS = buildingObstacles();

/** Điểm trên bản đồ (x, y) ở độ cao h. */
export type MapPoint = { x: number; y: number; h: number };

/** Camera (toạ độ three.js) nhìn thấy hết các điểm, không bị tán cây, nhà hay cột đèn che. */
export function poseSeesAll(pose: CameraPose, points: readonly MapPoint[]): boolean {
  const [px, py, pz] = pose.position;
  const cam = { x: px, y: -pz, h: py };
  return points.every((pt) => !sightBlocked(cam, pt, TREES, OBSTACLES));
}

/** Những chỗ phải nhìn thấy khi xem gần một ô: tâm xoay, đầu bạn ngồi trên xe đạp điện, thân xe container gần bạn nhất. */
export function focusPoints(p: PreparedScenario, slotId: string): MapPoint[] {
  const slot = p.scenario.slots.find((s) => s.id === slotId);
  if (!slot) throw new Error(`Không có ô ${slotId}`);
  const bike = toWorld(slot.at, p.scenario.front);
  const body = toWorld(slotRelation(slot.at).closest, p.scenario.front);
  return [
    { x: bike.x + (body.x - bike.x) * 0.35, y: bike.y + (body.y - bike.y) * 0.35, h: FOCUS_HEIGHT },
    { x: bike.x, y: bike.y, h: 1.7 },
    { x: body.x, y: body.y, h: 2.6 },
  ];
}

/** Ô nằm ở phía nào của xe container (lúc xe đứng chờ, thẳng hàng). */
export type SlotSide = "front" | "rear" | "right" | "left";

/** Điểm gần nhất trên thân xe (khung cản trước, xe thẳng hàng) và phía của ô so với xe. */
export function slotRelation(at: { u: number; v: number }): { closest: { u: number; v: number }; side: SlotSide } {
  const hw = TRUCK.halfWidth;
  const closest = { u: Math.min(hw, Math.max(-hw, at.u)), v: Math.min(0, Math.max(-TRUCK.length, at.v)) };
  const du = at.u - closest.u;
  const dv = at.v - closest.v;
  // Cạnh bên thân xe: ô nằm ngang thân xe; còn lại theo hướng trội
  const side: SlotSide =
    at.v < 0 && at.v > -TRUCK.length ? (du >= 0 ? "right" : "left") : Math.abs(dv) >= Math.abs(du) ? (dv > 0 ? "front" : "rear") : du >= 0 ? "right" : "left";
  return { closest, side };
}

/**
 * Độ "rộng" nhìn được quanh tâm xoay, theo phần màn hình còn trống (tan nửa góc nhìn × tỉ lệ còn thấy). Điện thoại dọc
 * chỉ còn nửa trên màn hình → nhỏ hơn máy tính khoảng một nửa → camera phải lùi xa gấp đôi.
 */
function viewFit(width: number, height: number): number {
  const L = viewLayout(width, height);
  const tanV = Math.tan(((FOV_DEG / 2) * Math.PI) / 180);
  const tanH = tanV * (width / height);
  return Math.min(tanH * L.visibleX, tanV * L.visibleY);
}

/** Camera "gần vị trí" cho một ô, với màn hình rộng `width` × cao `height` (px). */
export function focusPose(p: PreparedScenario, slotId: string, width: number, height: number): CameraPose {
  const slot = p.scenario.slots.find((s) => s.id === slotId);
  if (!slot) throw new Error(`Không có ô ${slotId}`);
  const front = p.scenario.front;
  const { closest, side } = slotRelation(slot.at);
  let du = slot.at.u - closest.u;
  let dv = slot.at.v - closest.v;
  const gap = Math.hypot(du, dv);
  if (gap < 1e-6) {
    du = 0;
    dv = 1;
  }
  // Hướng camera (khung xe): từ thân xe ra phía xe đạp điện, rồi xoay thêm cho thấy chiều sâu –
  // ô bên hông xoay về phía đầu xe (thấy cabin, chỗ tài xế ngồi); ô ngay trước / sau xoay ra phía ô đứng.
  let a = Math.atan2(dv, du);
  if (side === "right") a += FOCUS_TURN;
  else if (side === "left") a -= FOCUS_TURN;
  else if (Math.abs(du) < 0.5 * Math.abs(dv)) {
    const toRight = slot.at.u >= 0;
    if (side === "front") a += toRight ? -FOCUS_TURN : FOCUS_TURN;
    else a += toRight ? FOCUS_TURN : -FOCUS_TURN;
  }
  // Tâm xoay: lệch từ xe đạp điện về phía thân xe một chút để thấy cả hai
  const points = focusPoints(p, slotId);
  const t = points[0];
  // Thấy được chừng 3,4 m quanh tâm xoay (xa thân xe thì rộng hơn chút)
  const dist = Math.min(24, Math.max(7, (3.4 + 0.15 * gap) / viewFit(width, height)));
  // Đổi hướng sang toạ độ bản đồ: u sang phải, v theo hướng xe
  const f = forward(front.theta);
  const r = right(front.theta);
  const poseAt = (angle: number, elev: number): CameraPose => {
    const dir: Vec2 = { x: Math.cos(angle) * r.x + Math.sin(angle) * f.x, y: Math.cos(angle) * r.y + Math.sin(angle) * f.y };
    return {
      position: [t.x + dir.x * dist, FOCUS_HEIGHT + dist * Math.tan(elev), -(t.y + dir.y * dist)],
      target: [t.x, FOCUS_HEIGHT, -t.y],
    };
  };
  for (const elev of FOCUS_ELEVS) {
    for (const turn of FOCUS_TURNS) {
      const pose = poseAt(a + turn, elev);
      if (poseSeesAll(pose, points)) return pose;
    }
  }
  return poseAt(a, FOCUS_ELEVS[0]);
}

/** Nút góc nhìn nhanh: trước mũi xe, hông phải, sau đuôi xe, từ trên cao xuống. */
export type QuickView = "front" | "right" | "rear" | "top";

/** Góc nghiêng (polar, rad – 0 là nhìn thẳng từ trên xuống) của góc nhìn nhanh: ngang hông chếch xuống ~26°. */
export const QUICK_POLAR: Record<QuickView, number> = { front: 1.12, right: 1.12, rear: 1.12, top: 0.12 };

/**
 * Góc phương vị (azimuth của camera-controls: 0 = camera ở phía +z của tâm xoay, tức phía Nam) để camera đứng phía
 * trước / bên phải / phía sau xe có hướng `theta` (bản đồ). Trên cao: nhìn từ phía sau để đầu xe hướng lên màn hình.
 */
export function quickAzimuth(theta: number, where: QuickView): number {
  const f = forward(theta);
  const r = right(theta);
  const d = where === "front" ? f : where === "right" ? r : { x: -f.x, y: -f.y };
  // Hướng từ tâm xoay ra camera trên bản đồ (x, y) → three.js (x, z = −y)
  return Math.atan2(d.x, -d.y);
}

/** Nóc xe container (cabin có tấm chắn gió, thùng container) cao chừng 4 m. */
export const TRUCK_TOP = 4.0;
/** Camera cách thân xe, nhà, tán cây ít nhất chừng này (m). */
const KEEP_OUT = 0.5;

/**
 * Người chơi xoay / phóng to tự do nhưng camera không được chui vào vật thể: nằm sau nhà hay trong tán cây → kéo lại
 * gần tâm xoay, ra trước vật che (không còn cảnh "bức tường kín, số vẫn hiện"); chui vào thân xe container → nâng lên
 * trên nóc xe. Trả về chỗ đặt camera mới, `null` nếu không phải sửa.
 */
export function keepCameraOut(cam: MapPoint, target: MapPoint, truck: TruckState): MapPoint | null {
  let out = cam;
  let moved = false;
  const t = firstHit(target, cam, TREES, BUILDINGS, KEEP_OUT);
  if (t !== null) {
    const k = Math.max(0, t - 0.02);
    out = { x: target.x + (cam.x - target.x) * k, y: target.y + (cam.y - target.y) * k, h: target.h + (cam.h - target.h) * k };
    moved = true;
  }
  const top = TRUCK_TOP + KEEP_OUT;
  if (out.h < top) {
    const bodies = [
      [tractorFrame(truck), TRACTOR_RECT],
      [trailerFrame(truck), TRAILER_RECT],
    ] as const;
    for (const [frame, rect] of bodies) {
      const l = toLocal(out, frame);
      const inside =
        l.u > rect.uMin - KEEP_OUT && l.u < rect.uMax + KEEP_OUT && l.v > rect.vMin - KEEP_OUT && l.v < rect.vMax + KEEP_OUT;
      if (inside) {
        out = { ...out, h: top };
        moved = true;
        break;
      }
    }
  }
  return moved ? out : null;
}

function normalize3(v: [number, number, number]): [number, number, number] {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}
