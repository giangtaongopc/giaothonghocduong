// Âm thanh & hiệu ứng: dữ liệu máy chủ sai dạng bị bỏ qua (dùng mặc định), đếm ngược đúng thứ tự đèn, bật / tắt tiếng
// đúng quyết định của người dùng (04/12: mới vào tiếng bật sẵn; học sinh tự tắt thì nhớ trên máy, bắt đầu chơi không tự bật lại).
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BUILTIN_SOUNDS, FX_DEFAULTS, mergeMusic, mergeSettings, mergeSound, SOUND_EVENTS, validSource } from "./catalog";
import { speechText, splitSpeech, withChoices } from "./voice";
import { countdownLamp } from "@/components/fx/Countdown";
import { roadPos } from "@/components/fx/RoadProgress";
import { serverLamp } from "@/components/fx/ServerCountdown";
import { HEAR_MAX, nearest, spatial } from "./spatial";
import { fxActivityStart, getFxSettings, getSound, isSoundOn, resetFxForTest, setFxPublished, setSoundOn } from "./store";

describe("danh mục", () => {
  it("mọi tiếng mặc định hợp lệ, tệp đi kèm có thật, nhẹ và ghi đủ nguồn", () => {
    for (const e of SOUND_EVENTS) expect(validSource(e.src), e.id).toBe(true);
    for (const b of BUILTIN_SOUNDS) {
      const f = fileURLToPath(new URL(`../../public${b.file}`, import.meta.url));
      expect(existsSync(f), b.file).toBe(true);
      if ("music" in b) {
        // nhạc nền Game 3D: nén nhỏ, giấy phép cho phép dùng trong web (CC BY 4.0 phải ghi tên tác giả)
        expect(b.file, b.id).toMatch(/^\/audio\/music\//);
        expect(statSync(f).size, b.file).toBeLessThan(2_000_000);
        expect(b.license).toMatch(/^(CC0 1\.0|CC BY 4\.0|Pixabay Content License)$/);
        if (b.license === "CC BY 4.0") expect(b.author).toMatch(/CC-BY 4\.0/);
      } else {
        expect(statSync(f).size, b.file).toBeLessThan(100_000);
        expect(b.license).toMatch(/CC0|Public domain/);
      }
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
    // Game 3D có bài mặc định đi kèm web; quản trị lưu tắt thì tắt; nơi khác mặc định im lặng
    expect(mergeMusic(undefined, "game3d.play")).toEqual({ src: "file:music-summer-vibes", vol: 0.45, loop: true, on: true });
    expect(mergeMusic(undefined, "game3d.lobby").src).toBe("file:music-happy-ukulele");
    expect(mergeMusic(undefined, "game3d.intro")).toMatchObject({ src: "file:music-age-of-wonder", loop: false, on: true });
    expect(mergeMusic({ on: false }, "game3d.play").on).toBe(false);
    expect(mergeMusic(undefined, "home")).toEqual({ src: "none", vol: 0.6, loop: true, on: false });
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

describe("tiếng có hướng (GĐ4)", () => {
  // em ở gốc, nhìn theo trục x (h = 0): bên trái là +y, bên phải là −y
  const ear = { x: 0, y: 0, h: 0 };
  it("xe bên phải nghe tai phải, bên trái nghe tai trái, phía trước ở giữa", () => {
    expect(spatial(ear, 0, -10).pan).toBeGreaterThan(0.8);
    expect(spatial(ear, 0, 10).pan).toBeLessThan(-0.8);
    expect(Math.abs(spatial(ear, 10, 0).pan)).toBeLessThan(1e-9);
  });
  it("đổi hướng nhìn thì trái / phải đổi theo (quay 90° sang trái: xe phía trước cũ thành bên phải)", () => {
    expect(spatial({ x: 0, y: 0, h: Math.PI / 2 }, 10, 0).pan).toBeGreaterThan(0.8);
  });
  it("xa thì nhỏ dần, quá tầm nghe thì im; sau lưng nhỏ hơn trước mặt", () => {
    const g = [2, 10, 30, 50].map((d) => spatial(ear, d, 0).gain);
    expect(g[0]).toBe(1);
    for (let i = 1; i < g.length; i++) expect(g[i]).toBeLessThan(g[i - 1]);
    expect(spatial(ear, HEAR_MAX + 1, 0).gain).toBe(0);
    expect(spatial(ear, -10, 0).gain).toBeLessThan(spatial(ear, 10, 0).gain);
  });
  it("chỉ giữ các xe gần nhất trong tầm nghe", () => {
    const list = [80, 5, 30, 12, 50, 3].map((d, i) => ({ id: i, x: d, y: 0 }));
    expect(nearest(ear, list, 4).map((s) => s.x)).toEqual([3, 5, 12, 30]);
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

  it("mới vào web tiếng bật sẵn (người dùng đổi 04/12); bắt đầu chơi / học vẫn bật", () => {
    expect(isSoundOn()).toBe(true);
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

  it("học sinh đã tắt + quản trị tắt 'tự bật tiếng' → bắt đầu chơi vẫn im lặng", () => {
    setSoundOn(false);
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

describe("lời đọc tiếng Việt (GĐ5)", () => {
  it("cài đặt voice / voiceRate: mặc định, giới hạn 0,6–1,4", () => {
    expect(mergeSettings(null)).toMatchObject({ voice: true, voiceRate: 0.95 });
    expect(mergeSettings({ voice: false, voiceRate: 1.2 })).toMatchObject({ voice: false, voiceRate: 1.2 });
    expect(mergeSettings({ voice: "co", voiceRate: 2 })).toMatchObject({ voice: true, voiceRate: 0.95 });
    expect(mergeSettings({ voiceRate: 0.5 }).voiceRate).toBe(0.95);
  });

  it("đổi đơn vị, số thập phân, viết tắt – không đọc nhầm chữ có dấu", () => {
    expect(speechText("Đi chậm 30 km/h, cách 3,5 m")).toBe("Đi chậm 30 ki-lô-mét một giờ, cách 3 phẩy 5 mét");
    expect(speechText("Đội 2 mũ")).toBe("Đội 2 mũ");
    expect(speechText("Theo Đ.9 Luật 36/2024/QH15 và NĐ 168")).toBe("Theo Điều 9 Luật 36/2024/Quốc hội khoá 15 và Nghị định 168");
    expect(speechText("💡 **Nhớ** đội mũ → an toàn")).toBe("Nhớ đội mũ, an toàn");
    expect(speechText("Cho biết điều KHÔNG được làm, điều BẮT BUỘC phải làm; đèn LED, GPS")).toBe(
      "Cho biết điều không được làm, điều bắt buộc phải làm; đèn LED, GPS",
    );
    expect(speechText("Đi CHẬM lại – nhìn kỹ")).toBe("Đi chậm lại, nhìn kỹ");
    expect(speechText("NĐ-CP · QCVN 41")).toBe("Nghị định Chính phủ, Quy chuẩn Việt Nam 41");
  });

  it("cắt câu dài thành đoạn ≤ 180 ký tự, không mất chữ", () => {
    const long = Array.from({ length: 30 }, (_, i) => `câu số ${i} khá dài một chút`).join(", ") + ".";
    const parts = splitSpeech(`Mở đầu. ${long} Kết thúc!`);
    expect(parts[0]).toBe("Mở đầu.");
    expect(parts.at(-1)).toBe("Kết thúc!");
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(180);
    expect(parts.join(" ").replace(/\s+/g, " ")).toBe(`Mở đầu. ${long} Kết thúc!`);
  });

  it("đọc câu hỏi kèm đáp án A, B, C", () => {
    expect(withChoices("Ai đi trước?", ["Xe tải", "Xe đạp."])).toBe("Ai đi trước? Đáp án A: Xe tải. Đáp án B: Xe đạp.");
    expect(withChoices("Chọn đáp án đúng", ["Có"])).toBe("Chọn đáp án đúng. Đáp án A: Có.");
  });
});
