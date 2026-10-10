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
  "ghe-tai-xe": lazy(() => import("./ghe-tai-xe/Game")),
  "dung-vi-tri": lazy(() => import("./dung-vi-tri/Game")),
  "den-truong": lazy(() => import("./den-truong/Game")),
};

/** Tên lỗi để hiện trong thống kê (góc thầy cô, trang quản trị). */
export const MISTAKE_TITLES: Record<string, string> = Object.fromEntries(
  LEVELS.flatMap((l) => Object.entries(l.mistakeInfo).map(([code, info]) => [code, info.title])),
);

export function getLevel(id: string | undefined): LevelConfig | undefined {
  return LEVELS.find((l) => l.id === id);
}
