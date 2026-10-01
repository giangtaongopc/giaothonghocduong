let cached: boolean | null = null;

/** Trình duyệt có WebGL không. Nếu không → dùng chế độ dự phòng (ảnh/2D + chữ). */
export function hasWebGL(): boolean {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cached = gl !== null;
  } catch {
    cached = false;
  }
  return cached;
}

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
