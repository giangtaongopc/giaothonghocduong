import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { ARKIT_52, EXPRESSIONS, MOODS, MOOD_BASELINE, VISEMES, VISEME_MIX } from "./arkit";
import { bindFace } from "./applyFace";
import { FaceEngine } from "./faceEngine";
import { stripTones, syllableVisemes, textToVisemes } from "./lipsyncVi";

describe("Từ vựng khuôn mặt", () => {
  it("52 blendshape ARKit không trùng, 15 viseme, mọi bảng chỉ dùng tên có thật", () => {
    expect(new Set(ARKIT_52).size).toBe(52);
    expect(VISEMES).toHaveLength(15);
    const ok = new Set<string>(ARKIT_52);
    for (const m of Object.values(VISEME_MIX)) for (const k of Object.keys(m)) expect(ok.has(k), k).toBe(true);
    for (const m of MOODS) for (const k of Object.keys(MOOD_BASELINE[m])) expect(ok.has(k), k).toBe(true);
    for (const e of Object.values(EXPRESSIONS)) for (const k of Object.keys(e.values)) expect(ok.has(k), k).toBe(true);
  });
});

describe("Khẩu hình tiếng Việt", () => {
  it("bỏ dấu thanh nhưng giữ chữ ă â ê ô ơ ư đ", () => {
    expect(stripTones("Đường phố ở Việt Nam")).toBe("Đương phô ơ Viêt Nam");
  });
  it("tách âm tiết đúng phụ âm đầu ghép / vần / phụ âm cuối", () => {
    expect(syllableVisemes("xin")).toEqual(["SS", "I", "nn"]);
    expect(syllableVisemes("chào")).toEqual(["CH", "aa", "O"]);
    expect(syllableVisemes("nghiêng")).toEqual(["kk", "I", "E", "kk"]);
    expect(syllableVisemes("phải")).toEqual(["FF", "aa", "I"]);
    expect(syllableVisemes("mũ")).toEqual(["PP", "U"]);
    expect(syllableVisemes("gì")).toEqual(["SS", "I"]);
    expect(syllableVisemes("giờ")).toEqual(["SS", "E"]);
  });
  it("dòng thời gian tăng dần, có ngắt ở dấu phẩy, đếm từ để đồng bộ giọng đọc", () => {
    const a = textToVisemes("Chào bạn, nhớ đội mũ bảo hiểm nhé.");
    expect(a.words).toHaveLength(8);
    for (let i = 1; i < a.times.length; i++) expect(a.times[i]).toBeGreaterThan(a.times[i - 1]);
    const noComma = textToVisemes("Chào bạn nhớ đội mũ bảo hiểm nhé");
    expect(a.total).toBeGreaterThan(noComma.total);
    expect(textToVisemes("12").visemes.length).toBeGreaterThan(2); // số đọc thành chữ
  });
});

describe("Facial Animation Engine", () => {
  it("tái lập được theo seed", () => {
    const run = () => {
      const f = new FaceEngine({ seed: 7 });
      let s = 0;
      for (let i = 0; i < 600; i++) s += f.update(1 / 60).values.eyeBlinkLeft;
      return s;
    };
    expect(run()).toBe(run());
  });
  it("tự chớp mắt trong 10 giây (chớp mắt về 0 giữa các lần)", () => {
    const f = new FaceEngine({ seed: 3 });
    let closed = 0;
    let open = 0;
    for (let i = 0; i < 600; i++) {
      const b = f.update(1 / 60).values.eyeBlinkLeft;
      if (b > 0.95) closed++;
      if (b < 0.05) open++;
    }
    expect(closed).toBeGreaterThan(0);
    expect(open).toBeGreaterThan(450);
  });
  it("khi nói: miệng mở theo viseme rồi khép lại sau câu", () => {
    const f = new FaceEngine({ seed: 1, autoBlink: false });
    const tr = f.speak("Xin chào các bạn");
    let maxJaw = 0;
    for (let t = 0; t < tr.total; t += 1 / 60) maxJaw = Math.max(maxJaw, f.update(1 / 60).values.jawOpen);
    expect(maxJaw).toBeGreaterThan(0.4);
    for (let i = 0; i < 60; i++) f.update(1 / 60);
    expect(f.update(1 / 60).values.jawOpen).toBeLessThan(0.05);
    expect(f.speaking).toBe(false);
  });
  it("giao tiếp mắt: nhìn sang trái → mắt trái nhìn ra, mắt phải nhìn vào, đầu quay theo một phần", () => {
    const f = new FaceEngine({ seed: 1, idleEyes: false, autoBlink: false });
    let fr = f.update(1 / 60, { yaw: 0.5, pitch: 0 });
    for (let i = 0; i < 120; i++) fr = f.update(1 / 60, { yaw: 0.5, pitch: 0 });
    expect(fr.values.eyeLookOutLeft).toBeGreaterThan(0.5);
    expect(fr.values.eyeLookInRight).toBeGreaterThan(0.5);
    expect(fr.head.y).toBeGreaterThan(0.1);
  });
  it("tâm trạng trộn mượt, không nhảy tức thời", () => {
    const f = new FaceEngine({ seed: 1, autoBlink: false });
    f.setMood("angry");
    const first = f.update(1 / 60).values.browDownLeft;
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(0.2);
    for (let i = 0; i < 120; i++) f.update(1 / 60);
    expect(f.update(1 / 60).values.browDownLeft).toBeGreaterThan(0.55);
  });
});

describe("Mô hình V9 có đủ morph khuôn mặt", () => {
  it("CHAR-STUDENT-MALE-V9-001 có đủ 52 blendshape ARKit trên lưới đầu, thân không có morph", async () => {
    const buf = readFileSync(resolve(__dirname, "../../../../public/gs2/assets/v9/CHAR-STUDENT-MALE-V9-001.glb"));
    const g = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), "");
    const b = bindFace(g.scene, null);
    expect(b.count).toBe(52);
    let bodyMorph = 0;
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && /_body/.test(m.name + (m.parent?.name ?? "")) && m.morphTargetDictionary) bodyMorph++;
    });
    expect(bodyMorph).toBe(0);
  });
});
