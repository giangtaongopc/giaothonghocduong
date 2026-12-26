import { afterEach, describe, expect, it, vi } from "vitest";
import { taiLaiNeuBanCu, tepChinh } from "./staleChunk";

const trang = (ten: string) => `<script type="module" crossorigin src="/assets/${ten}"></script>`;

function dung(dangChay: string, mayChu: () => Promise<Response>) {
  const reload = vi.fn();
  const kho = new Map<string, string>();
  vi.stubGlobal("document", { scripts: [{ src: dangChay }] });
  vi.stubGlobal("window", { location: { reload } });
  vi.stubGlobal("sessionStorage", { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => kho.set(k, v) });
  vi.stubGlobal("fetch", vi.fn(mayChu));
  return reload;
}

describe("tab còn bản web cũ", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("đọc đúng tên tệp chính", () => {
    expect(tepChinh(trang("index-Diw6Sf03.js"))).toBe("/assets/index-Diw6Sf03.js");
    expect(tepChinh("/src/main.tsx")).toBeNull();
  });
  it("máy chủ có bản mới → tải lại đúng một lần", async () => {
    const reload = dung("https://x.vn/assets/index-cu.js", async () => new Response(trang("index-moi.js")));
    expect(await taiLaiNeuBanCu()).toBe(true);
    expect(await taiLaiNeuBanCu()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });
  it("cùng bản hoặc mất mạng → giữ nguyên trang", async () => {
    const a = dung("https://x.vn/assets/index-cu.js", async () => new Response(trang("index-cu.js")));
    expect(await taiLaiNeuBanCu()).toBe(false);
    expect(a).not.toHaveBeenCalled();
    const b = dung("https://x.vn/assets/index-cu.js", async () => Promise.reject(new Error("mất mạng")));
    expect(await taiLaiNeuBanCu()).toBe(false);
    expect(b).not.toHaveBeenCalled();
  });
});
