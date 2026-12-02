export type PedestrianLight = "wait" | "walk";

export interface SignalState {
  pedestrian: PedestrianLight;
  phaseSeconds: number;
  remainingSeconds: number;
}

/** Chu kỳ cố định để mô phỏng tái lập được, không phụ thuộc thời điểm máy. */
export const SIGNAL_CYCLE_SECONDS = 18;
export const WALK_SECONDS = 7;

export function pedestrianSignalAt(elapsedSeconds: number): SignalState {
  const phaseSeconds = ((Math.max(0, elapsedSeconds) % SIGNAL_CYCLE_SECONDS) + SIGNAL_CYCLE_SECONDS) % SIGNAL_CYCLE_SECONDS;
  const pedestrian: PedestrianLight = phaseSeconds < WALK_SECONDS ? "walk" : "wait";
  const phaseEnd = pedestrian === "walk" ? WALK_SECONDS : SIGNAL_CYCLE_SECONDS;
  return { pedestrian, phaseSeconds, remainingSeconds: Math.ceil(phaseEnd - phaseSeconds) };
}
