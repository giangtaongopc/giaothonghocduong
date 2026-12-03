/**
 * Cửa vào /game-3d (gói NHẸ, không kéo three.js): hiện màn mở đầu ngay, đồng thời tải ngầm gói game 3D, bản đồ sảnh Nguyễn Huệ,
 * nhân vật, mô hình… Chỉ tải sảnh và tài nguyên cần để bắt đầu – vùng thành phố 10 km không tải lúc mở game.
 * Khi phần mở đầu xong VÀ game đã sẵn sàng → cảnh 3D tiếp quản camera (bay xuống sau lưng nhân vật); chưa xong thì giữ màn tải.
 */
import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { CHARACTER_ASSETS, DEFAULT_CHARACTER } from "./assets/registry";
import { IntroCinematic, type IntroMode } from "./intro/IntroCinematic";
import { assetKey, assetLabel, gs2Boot } from "./intro/bootStore";
import { fetchNguyenHueJson } from "./intro/sharedData";
import { loadIntroConfig, type IntroConfig } from "./intro/introConfig";
import { SLICE } from "./world/slice";

const GameStudioV2 = lazy(() => gs2Boot.track("engine", "Bộ máy game 3D", import("./GameStudioV2")));

/** Máy yếu / mạng chậm / người dùng chọn giảm chuyển động → khung tĩnh thay cho phần bay (vẫn có thanh tải thật). */
function lightweightIntro(): { reason: string | null } {
  try {
    if (prefersReducedMotion()) return { reason: "giảm chuyển động" };
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
    if (nav.connection?.saveData) return { reason: "tiết kiệm dữ liệu" };
    if (nav.connection?.effectiveType && /(^|-)2g$/.test(nav.connection.effectiveType)) return { reason: "mạng chậm" };
    if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return { reason: "máy yếu" };
    if (!hasWebGL()) return { reason: "không có WebGL" };
  } catch {
    /* bỏ qua */
  }
  return { reason: null };
}

function wantIntro(): boolean {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search);
  if (q.get("xem")) return false; // các trang xem asset/thành phố
  return q.get("intro") !== "0";
}

export default function GameStudioV2Entry() {
  const [show, setShow] = useState(wantIntro);
  const [light] = useState(lightweightIntro);
  const [config, setConfig] = useState<IntroConfig | null | undefined>(undefined);

  // bắt đầu tải ngầm NGAY (song song với phần mở đầu); khai báo trước các mục thiết yếu để tổng số không nhảy
  useEffect(() => {
    if (!show) return;
    gs2Boot.covering = true;
    gs2Boot.add("engine", "Bộ máy game 3D");
    // chỉ nhân vật mặc định ở sảnh là thiết yếu; nhân vật còn lại tải sau khi vào sảnh
    const c = CHARACTER_ASSETS[DEFAULT_CHARACTER];
    gs2Boot.add(assetKey(c.url), assetLabel(c.url));
    gs2Boot.add("scene", "Dựng cảnh 3D + biên dịch shader");
    void fetchNguyenHueJson().catch(() => undefined);
    if (!hasWebGL()) gs2Boot.done("scene", "Chế độ 2D (máy không hỗ trợ 3D)");
  }, [show]);

  // video do admin tải lên (nếu có) – lỗi / quá 1,5 s → dùng phần mở đầu tự vẽ
  useEffect(() => {
    if (!show) return;
    let alive = true;
    // chỉ bản dev: ?introVideo=/duong-dan.webm để thử chế độ video mà không cần máy chủ (bản build bỏ hẳn nhánh này)
    const devVideo = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("introVideo") : null;
    if (devVideo && devVideo.startsWith("/")) {
      setConfig({ videoUrl: devVideo, posterUrl: null, credit: "Video thử trên máy dev" });
      return;
    }
    loadIntroConfig(1500)
      .then((c) => alive && setConfig(c))
      .catch(() => alive && setConfig(null));
    return () => {
      alive = false;
    };
  }, [show]);

  const done = useCallback(() => {
    gs2Boot.covering = false;
    setShow(false);
  }, []);

  const mode: IntroMode = light.reason ? "static" : config?.videoUrl ? "video" : "cinematic";

  return (
    <div className="gs2-fill relative min-h-[calc(100dvh-4rem)] bg-[#050813]">
      <Suspense fallback={null}>
        <GameStudioV2 musicReady={!show} />
      </Suspense>
      {show && (
        // video admin (nếu có) về trong ≤ 1,5 s thì đổi sang video; chưa có thì phần mở đầu tự vẽ chạy ngay, không chờ
        <IntroCinematic
          key={mode}
          boot={gs2Boot}
          mode={mode}
          video={config?.videoUrl ? { url: config.videoUrl, poster: config.posterUrl, credit: config.credit } : null}
          lobby={{ x: SLICE.start.x, z: SLICE.start.z }}
          reducedMotion={light.reason === "giảm chuyển động"}
          onDone={done}
        />
      )}
    </div>
  );
}
