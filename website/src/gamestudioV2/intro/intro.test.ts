import { describe, expect, it } from "vitest";
import frameJson from "../../../public/gs2/maps/nguyen-hue.json";
import { createBoot, assetKey } from "./bootStore";
import { NGUYEN_HUE_URL } from "./sharedData";
import { MAP_URL } from "../world/mapData";
import {
  INTRO_2D_SECONDS,
  bearingOfMinusZ,
  captionAt,
  enToGeo,
  geoToEn,
  globeBasis,
  clipRingToCap,
  handoffHeight,
  introKeys,
  localToEn,
  projectEn,
  projectGlobe,
  stageAt,
  unitVec,
  viewAt,
} from "./introPath";

const frame = (frameJson as unknown as { frame: { originFromSchool: [number, number]; axisEastNorth: [number, number] } }).frame;
const school = { lat: 10.77926, lon: 106.70127 };

describe("màn mở đầu – bộ đếm tải thật", () => {
  it("chỉ sẵn sàng khi mọi mục thiết yếu xong; mục không thiết yếu không chặn", () => {
    const b = createBoot();
    expect(b.snapshot().ready).toBe(false);
    b.add("engine", "Bộ máy game");
    b.add("map", "Bản đồ");
    b.add("far", "Vùng xa", false);
    b.done("engine");
    expect(b.snapshot()).toMatchObject({ done: 1, total: 3, ready: false });
    b.done("map");
    expect(b.snapshot().ready).toBe(true);
    b.fail("far");
    expect(b.snapshot()).toMatchObject({ ready: true, failed: 1 });
  });

  it("khai báo trước rồi loader báo cùng tệp (khác origin/query) → một mục, không đếm đôi", () => {
    const b = createBoot();
    b.add(assetKey("/gs2/assets/CHAR-STUDENT-MALE-001.glb"), "Nam sinh");
    b.done(assetKey("http://localhost:4190/gs2/assets/CHAR-STUDENT-MALE-001.glb?v=2"));
    expect(b.snapshot()).toMatchObject({ total: 1, done: 1, ready: true });
  });

  it("màn mở đầu và cảnh game tải cùng một tệp bản đồ (không tải hai lần)", () => {
    expect(NGUYEN_HUE_URL).toBe(MAP_URL);
  });

  it("mục lỗi thiết yếu → chưa sẵn sàng (màn tải báo lỗi rõ, không vào game hỏng)", async () => {
    const b = createBoot();
    await b.track("x", "X", Promise.reject(new Error("mạng")), true).catch(() => undefined);
    await Promise.resolve();
    expect(b.snapshot()).toMatchObject({ ready: false, failed: 1 });
  });
});

describe("màn mở đầu – đường bay Trái Đất → Nguyễn Huệ", () => {
  const lobby = enToGeo(school, ...localToEn(frame, 3.5, 172));
  const keys = introKeys(school, { ...lobby, bearing: bearingOfMinusZ(frame) });

  it("đổi toạ độ cảnh ↔ đông/bắc ↔ kinh/vĩ độ khớp nhau; trường ở toạ độ schoolLocal", () => {
    const [e, n] = localToEn(frame, -242.19, 575.92);
    expect(Math.hypot(e, n)).toBeLessThan(1);
    const g = enToGeo(school, 300, -500);
    const [e2, n2] = geoToEn(school, g);
    expect(e2).toBeCloseTo(300, 6);
    expect(n2).toBeCloseTo(-500, 6);
  });

  it("thu nhỏ dần đơn điệu: từ thấy cả địa cầu xuống còn vài chục mét; kết thúc đúng tại sảnh", () => {
    let prev = Infinity;
    for (let t = 0; t <= INTRO_2D_SECONDS; t += 0.25) {
      const v = viewAt(keys, t);
      expect(v.half).toBeLessThanOrEqual(prev + 1e-6);
      prev = v.half;
    }
    expect(viewAt(keys, 0).half).toBeGreaterThan(6_371_000);
    const end = viewAt(keys, INTRO_2D_SECONDS + 1);
    expect(end.half).toBe(70);
    const [e, n] = geoToEn(school, end);
    const [le, ln] = localToEn(frame, 3.5, 172);
    expect(Math.hypot(e - le, n - ln)).toBeLessThan(0.5);
  });

  it("khi lao xuống TP.HCM, trường luôn nằm trong khung (không quét ngang rồi mới thấy)", () => {
    for (let t = 6; t <= 9; t += 0.1) {
      const v = viewAt(keys, t);
      const [e, n] = geoToEn(school, v);
      expect(Math.hypot(e, n)).toBeLessThan(v.half * 1.05);
    }
  });

  it("khung cuối khớp camera 3D nhìn xuống: phải màn hình = +X cảnh, trên màn hình = −Z cảnh", () => {
    const v = viewAt(keys, INTRO_2D_SECONDS);
    const c = localToEn(frame, 3.5, 172);
    const [x0, y0] = projectEn(v, 0, 0, 0, 0, 1);
    const px = localToEn(frame, 4.5, 172);
    const [x1, y1] = projectEn(v, px[0] - c[0], px[1] - c[1], 0, 0, 1);
    expect(x1 - x0).toBeCloseTo(1, 3);
    expect(y1 - y0).toBeCloseTo(0, 3);
    const pz = localToEn(frame, 3.5, 171);
    const [x2, y2] = projectEn(v, pz[0] - c[0], pz[1] - c[1], 0, 0, 1);
    expect(x2 - x0).toBeCloseTo(0, 3);
    expect(y2 - y0).toBeCloseTo(-1, 3); // −Z lên trên (y màn hình giảm)
  });

  it("chiếu địa cầu: tâm khung ở giữa, mặt sau kẹp ra mép; bắc ở trên khi bearing 0", () => {
    const v = { lon: 106, lat: 12, half: 1e6, bearing: 0 };
    const b = globeBasis(v);
    const [x, y, d] = projectGlobe(b, unitVec(106, 12));
    expect(Math.hypot(x, y)).toBeLessThan(1);
    expect(d).toBeCloseTo(1, 6);
    const north = projectGlobe(b, unitVec(106, 13));
    expect(north[1]).toBeGreaterThan(0);
    const back = projectGlobe(b, unitVec(-74, -12));
    expect(back[2]).toBeLessThan(0);
    expect(Math.hypot(back[0], back[1])).toBeCloseTo(6_371_000, 0);
  });

  it("độ cao camera giao cảnh: tan(fov/2)·H = nửa chiều cao khung hình", () => {
    const H = handoffHeight(0.2, 800, 48);
    expect(H * Math.tan((24 * Math.PI) / 180)).toBeCloseTo(80, 6);
  });

  it("chặng và lời dẫn theo storyboard 0–3–6–9–12 s", () => {
    expect(stageAt(1)).toBe("Trái Đất");
    expect(stageAt(4)).toBe("Việt Nam");
    expect(stageAt(7)).toBe("TP. Hồ Chí Minh");
    expect(stageAt(10)).toBe("Phố đi bộ Nguyễn Huệ");
    expect(captionAt(7)).toBe("Giao thông học đường – Thoát Điểm Mù.");
    expect(captionAt(13)).toBe("Hành trình của bạn bắt đầu từ đây.");
  });

  it("cắt đất liền theo chỏm cầu khi phóng to: mọi điểm còn lại nằm trong chỏm, vòng ngoài chỏm bị bỏ hẳn", () => {
    const ring: number[] = [];
    for (const [lon, lat] of [
      [100, 0],
      [120, 0],
      [120, 30],
      [100, 30],
    ] as const)
      ring.push(...unitVec(lon, lat));
    const u = unitVec(106, 12);
    const cosMax = Math.cos((6 * Math.PI) / 180);
    const out = clipRingToCap(ring, u, cosMax);
    expect(out.length).toBeGreaterThanOrEqual(9);
    for (let i = 0; i < out.length; i += 3) expect(out[i] * u[0] + out[i + 1] * u[1] + out[i + 2] * u[2]).toBeGreaterThanOrEqual(cosMax - 1e-9);
    const far: number[] = [];
    for (const [lon, lat] of [
      [-80, 0],
      [-70, 0],
      [-70, 10],
    ] as const)
      far.push(...unitVec(lon, lat));
    expect(clipRingToCap(far, u, cosMax)).toEqual([]);
  });
});

describe("ranh giới trên bản đồ mở đầu", () => {
  it("có biên giới các nước + biên giới Việt Nam + ranh giới tỉnh/thành, nằm đúng vùng", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const json = JSON.parse(readFileSync(fileURLToPath(new URL("../../../public/gs2/intro/intro-map.json", import.meta.url)), "utf-8"));
    const { prepareIntroMap } = await import("./introDraw");
    const b = json.borders as { scale: number; intl: number[][]; vn: number[][]; prov: number[][] };
    expect(b.intl.length).toBeGreaterThan(100);
    expect(b.vn.length).toBeGreaterThan(0);
    expect(b.prov.length).toBeGreaterThan(30);
    const d = prepareIntroMap(json).borders!;
    // mọi điểm ranh tỉnh nằm trong khung đất liền Việt Nam (kinh 102–110, vĩ 8–23,5) – không vẽ trên biển xa / Hoàng Sa, Trường Sa
    const geo = (l: Float32Array, i: number) => [(Math.atan2(l[i + 1], l[i]) * 180) / Math.PI, (Math.asin(l[i + 2]) * 180) / Math.PI];
    let nearSchool = false;
    for (const l of d.prov)
      for (let i = 0; i < l.length; i += 3) {
        const [lon, lat] = geo(l, i);
        expect(lon > 102 && lon < 110 && lat > 8 && lat < 23.5, `${lon},${lat}`).toBe(true);
        if (Math.hypot(lon - 106.70127, lat - 10.77926) < 0.7) nearSchool = true;
      }
    // ranh giới TP.HCM (sau 01/7/2025) nằm trong ~75 km quanh trường
    expect(nearSchool).toBe(true);
    // nhãn "Việt Nam" neo ngoài bờ biển miền Trung, chữ chạy ra Biển Đông (không nằm đè lên nước láng giềng)
    const vn = json.labels.find((l: { text: string }) => l.text === "Việt Nam");
    expect(vn.align).toBe("left");
    for (const [lon, lat] of [[vn.lon, vn.lat], ...vn.alts]) {
      expect(lon).toBeGreaterThan(109);
      expect(lat).toBeGreaterThan(11.5);
      expect(lat).toBeLessThan(16);
    }
  });
});
