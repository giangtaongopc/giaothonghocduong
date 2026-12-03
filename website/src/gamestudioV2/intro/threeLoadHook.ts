/**
 * Nối THREE.DefaultLoadingManager vào bộ đếm tải thật (gs2Boot): mọi tệp GLB / ảnh / bộ giải nén DRACO mà các loader của three
 * (useGLTF, TextureLoader…) tải đều thành một mục trong thanh tải. Import module này TRƯỚC mọi lệnh preload.
 */
import * as THREE from "three";
import { assetKey, assetLabel, gs2Boot } from "./bootStore";
import { CHARACTER_ASSETS, DEFAULT_CHARACTER } from "../assets/registry";

/** Tải sau, không chặn vào game: xe (VEH-*) và nhân vật không phải mặc định. */
const LATE = new Set(
  Object.entries(CHARACTER_ASSETS)
    .filter(([k]) => k !== DEFAULT_CHARACTER)
    .map(([, a]) => a.url),
);
const essential = (url: string) => !/VEH-/.test(url) && ![...LATE].some((u) => url.endsWith(u));

const m = THREE.DefaultLoadingManager as THREE.LoadingManager & { __gs2?: boolean };
if (!m.__gs2) {
  m.__gs2 = true;
  const start = m.itemStart.bind(m);
  const end = m.itemEnd.bind(m);
  const error = m.itemError.bind(m);
  // ảnh nhúng trong GLB (blob:/data:) là một phần của tệp GLB – không đếm riêng
  const tracked = (url: string) => !/^(blob|data):/.test(url);
  m.itemStart = (url: string) => {
    if (tracked(url)) gs2Boot.add(assetKey(url), assetLabel(url), essential(url));
    start(url);
  };
  m.itemEnd = (url: string) => {
    if (tracked(url)) gs2Boot.done(assetKey(url));
    end(url);
  };
  m.itemError = (url: string) => {
    if (tracked(url)) gs2Boot.fail(assetKey(url));
    error(url);
  };
}
