// Ảnh có lớp mờ (blurhash) hiện trong lúc tải – giải mã ra ô 32×32 rồi phóng to bằng CSS (rất nhẹ), ảnh thật mờ dần vào.
import { useEffect, useMemo, useState } from "react";
import { decode } from "blurhash";
import { publicUrl, srcSet } from "../mediaUrl";
import type { PubMedia } from "../publicApi";

const cache = new Map<string, string>();
function blurUrl(hash: string | null | undefined): string | undefined {
  if (!hash || typeof document === "undefined") return undefined;
  const hit = cache.get(hash);
  if (hit) return hit;
  try {
    const px = decode(hash, 32, 32);
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const ctx = c.getContext("2d");
    if (!ctx) return undefined;
    const img = ctx.createImageData(32, 32);
    img.data.set(px);
    ctx.putImageData(img, 0, 0);
    const url = c.toDataURL();
    cache.set(hash, url);
    return url;
  } catch {
    return undefined;
  }
}

export function BlurImg({
  m,
  sizes,
  className = "",
  imgClassName = "object-cover",
  eager,
  alt,
}: {
  m: PubMedia;
  sizes: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  alt?: string;
}) {
  const bg = useMemo(() => blurUrl(m.blurhash), [m.blurhash]);
  const [loaded, setLoaded] = useState(false);
  const src = m.keys.md ?? m.keys.lg ?? m.keys.sm;
  useEffect(() => setLoaded(false), [src]);
  if (!src) return <span className={`block bg-cream ${className}`} />;
  return (
    <span
      className={`relative block overflow-hidden bg-cream ${className}`}
      style={bg ? { backgroundImage: `url(${bg})`, backgroundSize: "cover" } : undefined}
    >
      <img
        src={publicUrl(src)}
        srcSet={srcSet(m.keys)}
        sizes={sizes}
        width={m.width ?? undefined}
        height={m.height ?? undefined}
        alt={alt ?? m.alt ?? ""}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth) setLoaded(true);
        }}
        className={`absolute inset-0 size-full transition-opacity duration-300 motion-reduce:transition-none ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
      />
    </span>
  );
}
