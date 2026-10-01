// Trạng thái màn chơi trong Zustand (mỗi lượt chơi một store riêng → chơi lại luôn sạch).
// Logic chuyển trạng thái là hàm thuần `reducer` trong logic.ts.
import { createStore } from "zustand/vanilla";
import { initialState, reducer, type GameAction, type GameState } from "./logic";

export interface DungViTriStore {
  state: GameState;
  dispatch: (a: GameAction) => void;
}

export function createDungViTriStore() {
  return createStore<DungViTriStore>((set) => ({
    state: initialState,
    dispatch: (a) => set((s) => ({ state: reducer(s.state, a) })),
  }));
}
