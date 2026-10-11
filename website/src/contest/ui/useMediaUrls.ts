// Đường dẫn hiển thị cho media của kho: tệp đóng gói trong website → "/contest/…"; tệp trên R2 → đường dẫn ký có hạn
// (Edge Function contest-media cấp 15 phút; lưu tạm trong bộ nhớ trang, xin lại khi gần hết hạn).

import { useCallback, useEffect, useMemo, useState } from "react";
import { signMedia } from "@/lib/contestApi";
import type { MediaRef } from "../types";

const cache = new Map<string, { url: string; until: number }>();
const TTL_MS = 13 * 60 * 1000; // xin lại trước khi đường dẫn 15 phút hết hạn

export function mediaKey(m: MediaRef): string {
  return m.id ?? m.path;
}

export function useMediaUrls(refs: readonly (MediaRef | null | undefined)[]): { url: (m: MediaRef) => string | undefined; error: string | null } {
  const [, bump] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const need = useMemo(
    () => [...new Set(refs.filter((m): m is MediaRef => !!m && m.storage === "r2" && !!m.id).map((m) => m.id!))].sort().join(","),
    [refs],
  );

  useEffect(() => {
    const ids = need ? need.split(",").filter((id) => (cache.get(id)?.until ?? 0) < Date.now()) : [];
    if (ids.length === 0) return;
    let alive = true;
    signMedia(ids)
      .then((urls) => {
        for (const [id, url] of Object.entries(urls)) cache.set(id, { url, until: Date.now() + TTL_MS });
        if (alive) {
          setError(null);
          bump((n) => n + 1);
        }
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [need]);

  const url = useCallback((m: MediaRef) => (m.storage === "bundle" ? `/${m.path}` : m.id ? cache.get(m.id)?.url : undefined), []);
  return { url, error };
}
