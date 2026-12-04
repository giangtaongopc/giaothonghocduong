export interface Driving {
  x: number;
  z: number;
  heading: number;
  speed: number;
  steer: number;
}

export const startDriving = (): Driving => ({ x: 0, z: 0, heading: 0, speed: 0, steer: 0 });

export const jobs = [
  { title: "Đưa học sinh đến trường", pickup: "Điểm đón tại nhà", dropoff: "Trường Trần Đại Nghĩa", from: [0, -8], to: [0, -22], fare: 18 },
  { title: "Giao đồ ăn", pickup: "Quầy đồ ăn", dropoff: "Điểm giao khu dân cư", from: [0, -29], to: [0, -43], fare: 14 },
  { title: "Giao sách vở", pickup: "Nhà sách", dropoff: "Cổng giao nhận của trường", from: [0, -50], to: [0, -65], fare: 16 },
] as const;

export function driveStep(state: Driving, throttle: boolean, braking: boolean, steer: number, dt: number): number {
  const step = Math.min(0.05, Math.max(0, dt));
  state.steer += (steer * 0.45 - state.steer) * (1 - Math.exp(-12 * step));
  state.speed = Math.max(0, Math.min(7, state.speed + (braking ? -9 : throttle ? 3 : -1.7) * step));
  state.heading += state.steer * state.speed * 0.38 * step;
  const distance = state.speed * step;
  state.x -= Math.sin(state.heading) * distance;
  state.z -= Math.cos(state.heading) * distance;
  return distance;
}

export function nearStop(state: Driving, point: readonly [number, number], radius = 2): boolean {
  return state.speed === 0 && Math.hypot(state.x - point[0], state.z - point[1]) <= radius;
}
