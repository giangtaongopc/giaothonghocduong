export type PhonePosition = "pocket" | "hand" | "mount";
export type RideStatus = "offer" | "accepted" | "declined" | "complete";

export interface RideSession {
  phone: PhonePosition;
  status: RideStatus;
}

export type RideAction = "take" | "mount" | "stow" | "accept" | "decline" | "complete";

export const initialRide: RideSession = { phone: "pocket", status: "offer" };

export function updateRide(
  state: RideSession,
  action: RideAction,
  safelyParked: boolean,
): RideSession {
  if (!safelyParked) return state;
  switch (action) {
    case "take":
      return state.phone === "hand" ? state : { ...state, phone: "hand" };
    case "mount":
      return state.phone === "hand" ? { ...state, phone: "mount" } : state;
    case "stow":
      return state.phone === "hand" ? { ...state, phone: "pocket" } : state;
    case "accept":
    case "decline":
      if (state.phone !== "hand" || state.status !== "offer") return state;
      return { ...state, status: action === "accept" ? "accepted" : "declined" };
    case "complete":
      return state.status === "accepted" ? { ...state, status: "complete" } : state;
  }
}
