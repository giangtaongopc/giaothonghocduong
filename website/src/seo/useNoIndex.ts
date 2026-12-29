import { useLayoutEffect } from "react";

let users = 0;
let robots: HTMLMetaElement | undefined;

/** Gỡ thẻ khi trang yêu cầu noindex cuối cùng đã rời khỏi cây React. */
export function useNoIndex(enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) return;
    if (users++ === 0) {
      robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex";
      document.head.appendChild(robots);
    }
    return () => {
      if (--users === 0) {
        robots?.remove();
        robots = undefined;
      }
    };
  }, [enabled]);
}
