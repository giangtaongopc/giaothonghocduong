// Âm thanh & hiệu ứng: dữ liệu máy chủ sai dạng bị bỏ qua (dùng mặc định), đếm ngược đúng thứ tự đèn, bật / tắt tiếng
// đúng quyết định của người dùng (mới vào im lặng; bắt đầu chơi / học thì tự bật trừ khi học sinh đã tự tắt).
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BUILTIN_SOUNDS, FX_DEFAULTS, mergeMusic, mergeSettings, mergeSound, SOUND_EVENTS, validSource } from "./catalog";
import { countdownLamp } from "@/components/fx/Countdown";
import { roadPos } from "@/components/fx/RoadProgress";
import { serverLamp } from "@/components/fx/ServerCountdown";
import { fxActivityStart, getFxSettings, getSound, isSoundOn, resetFxForTest, setFxPublished, setSoundOn } from "./store";

describe("danh mục", () => {
  it("mọi tiếng mặc định hợp lệ, tệp đi kèm có thật, nhẹ và ghi đủ nguồn", () => {
    for (const e of SOUND_EVENTS) expect(validSource(e.src), e.id).toBe(true);
    for (const b of BUILTIN_SOUNDS) {
      const f = fileURLToPath(new URL(`../../public${b.file}`, import.meta.url));
      expect(existsSync(f), b.file).toBe(true);
      expect(statSync(f).size, b.file).toBeLessThan(100_000);
      expect(b.license).toMatch(/CC0|Public domain/);
      expect(b.source).toMatch(/^https:\/\//);
    }
  });

  it("nguồn tiếng: chỉ none / synth / file trong danh mục / asset dạng uuid", () => {
    expect(validSource("none")).toBe(true);
    expect(validSource("synth:crash")).toBe(true);
    expect(validSource("file:horn-car")).toBe(true);
    expect(validSource("asset:11111111-2222-4333-8444-555555555555")).toBe(true);
    for (const bad of ["synth:x", "file:x", "asset:1", "https://a.vn/a.mp3", "", 5, null]) expect(validSource(bad), String(bad)).toBe(false);
  });

  it("gộp dữ liệu máy chủ: ô sai dạng / ngoài giới hạn → mặc định", () => {
    expect(mergeSettings(null)).toEqual(FX_DEFAULTS);
    const m = mergeSettings({ countdown: 9, alertMs: 2000, crashText: "  Cẩn thận!  ", nearText: "", master: 3, vibrate: "co", confetti: false, hack: 1 });
    expect(m).toEqual({ ...FX_DEFAULTS, alertMs: 2000, crashText: "Cẩn thận!", confetti: false });
    expect(mergeSound("ui.go", { src: "synth:x", vol: 2, on: false })).toEqual({ src: "synth:go", vol: 0.7, on: false });
    expect(mergeMusic({ src: "file:bell-school", loop: "co" })).toEqual({ src: "file:bell-school", vol: 0.6, loop: true, on: false });
  });

  it("đếm ngược: nhịp cuối xanh, áp chót vàng, còn lại đỏ", () => {
    expect([0, 1, 2].map((i) => countdownLamp(i, 3))).toEqual(["red", "yellow", "green"]);
    expect([0, 1, 2, 3, 4].map((i) => countdownLamp(i, 5))).toEqual(["red", "red", "red", "yellow", "green"]);
    expect(countdownLamp(0, 1)).toBe("green");
  });
});

describe("thanh tiến độ con đường + đèn đếm ngược theo máy chủ", () => {
  it("xe ở đầu đường câu 1, tới cổng trường khi xong", () => {
    expect(roadPos(1, 5)).toBe(0);
    expect(roadPos(3, 5)).toBeCloseTo(0.4);
    expect(roadPos(5, 5, true)).toBe(1);
    expect(roadPos(9, 5)).toBe(1);
    expect(roadPos(1, 0)).toBe(0);
  });

  it("còn ≥ 3 giây đèn đỏ, 2 giây đèn vàng, 1 giây đèn xanh", () => {
    expect([5, 3, 2, 1, 0].map(serverLamp)).toEqual(["red", "red", "yellow", "green", "green"]);
  });
});

describe("bật / tắt tiếng", () => {
  let mem: Record<string, string>;
  beforeEach(() => {
    mem = {};
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => void (mem[k] = v),
    };
    resetFxForTest();
  });
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it("mới vào web luôn im lặng; bắt đầu chơi / học thì tự bật", () => {
    expect(isSoundOn()).toBe(false);
    expect(fxActivityStart()).toBe(true);
    expect(isSoundOn()).toBe(true);
  });

  it("học sinh đã tự tắt → bắt đầu chơi cũng không tự bật (nhớ trên máy)", () => {
    setSoundOn(false);
    expect(mem["tdm-sound"]).toBe("off");
    resetFxForTest();
    expect(fxActivityStart()).toBe(false);
    setSoundOn(true);
    expect(isSoundOn()).toBe(true);
  });

  it("quản trị tắt 'tự bật tiếng' → bắt đầu chơi vẫn im lặng", () => {
    setFxPublished({ sounds: {}, music: {}, settings: { autoSoundOnActivity: false }, assets: {} });
    expect(getFxSettings().autoSoundOnActivity).toBe(false);
    expect(fxActivityStart()).toBe(false);
  });

  it("bản quản trị đổi tiếng sự kiện; mã lạ bị bỏ qua", () => {
    setFxPublished({
      sounds: { "ui.go": { src: "synth:bell", vol: 0.3, on: true }, "la.ma": { src: "none" } } as never,
      music: {},
      settings: null,
      assets: {},
    });
    expect(getSound("ui.go")).toEqual({ src: "synth:bell", vol: 0.3, on: true });
    expect(getSound("ui.tick").src).toBe("synth:tick");
  });
});
