// Khoá số khung hình/giây cho Canvas frameloop="demand" (dùng chung: chế độ Lái xe, Sa hình A1 ở bậc chất lượng thấp).
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/** Khoá số khung hình/giây (bậc thấp: 30) – Canvas dùng frameloop="demand", thành phần này gọi vẽ đều đặn. */
export function FrameLimiter({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const interval = 1000 / fps;
    // Dung sai ~nửa nhịp màn hình 60 Hz: nhịp requestAnimationFrame lệch vài ms vẫn giữ đúng 30 khung/giây
    // (không thì lỡ một nhịp, tụt xuống ~20–25)
    const tolerance = 6;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last >= interval - tolerance) {
        last = t;
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fps, invalidate]);
  return null;
}
