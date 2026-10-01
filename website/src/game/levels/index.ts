import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { LevelConfig } from "./types";
import type { GameProps } from "../LevelShell";
import { LEVEL as GHE_TAI_XE } from "./ghe-tai-xe/config";
import { LEVEL as DUNG_VI_TRI } from "./dung-vi-tri/config";
import { LEVEL as DEN_TRUONG } from "./den-truong/config";

/** Thứ tự trên bản đồ "từ nhà đến trường". */
export const LEVELS: LevelConfig[] = [GHE_TAI_XE, DUNG_VI_TRI, DEN_TRUONG];

/** Mỗi màn tải riêng (lazy) – chỉ tải 3D khi vào màn. */
export const LEVEL_GAMES: Record<string, LazyExoticComponent<ComponentType<GameProps>>> = {
  "dung-vi-tri": lazy(() => import("./dung-vi-tri/Game")),
};

export function getLevel(id: string | undefined): LevelConfig | undefined {
  return LEVELS.find((l) => l.id === id);
}
