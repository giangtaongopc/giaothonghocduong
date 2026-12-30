import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  chuSuKien,
  dangLui,
  ghiNhan,
  hienVat,
  khongVachDiBo,
  mauDen,
  phaDen,
  diCungTaiXe,
  gonDinh,
  hienXe,
  laTau,
  chanNgang,
  khungRoMooc,
  mocSuKien,
  observerZones,
  denKhanCap,
  poseOf,
  pointInPoly,
  quyDaoConLai,
  sampleTrack,
  thoiDiemVaCham,
  toWorld,
  trongVungKhuat,
  xiNhan,
  xiNhanGhi,
  quanSat,
  caoDo,
  trangBiConLoi,
  tuTheNguoiLai,
} from "./engine";
import { tamNhinVe } from "./tamNhin";
import { denXe } from "./moiTruong";
import type { Scene, Vocab } from "./types";
import { apVungMu, type VungMuBo } from "../vungMu";

const D = resolve(__dirname, "../../data/diem-mu/scenes");
const scene = JSON.parse(readFileSync(resolve(D, "BM001.json"), "utf8")) as Scene;
// vùng mù thống nhất (MT-045): như loadVocab() khi database trống – vùng tính từ specs.ts thay vùng vẽ tay của ngân hàng
const vocab = apVungMu(
  JSON.parse(readFileSync(resolve(D, "vocab.json"), "utf8")) as Vocab,
  JSON.parse(readFileSync(resolve(D, "../vung-mu.json"), "utf8")) as VungMuBo,
);

describe("động cơ phát lại", () => {
  it("nội suy tuyến tính, giữ mốc ở hai đầu", () => {
    const tr: [number, number, number, number, number][] = [
      [0, 0, 0, 0, 10],
      [0.25, 2, 0, 0, 10],
    ];
    expect(sampleTrack(tr, 0.125).x).toBeCloseTo(1);
    expect(sampleTrack(tr, -5).x).toBe(0);
    expect(sampleTrack(tr, 99).x).toBe(2);
  });
  it("hướng nội suy theo đường ngắn nhất", () => {
    const tr: [number, number, number, number, number][] = [
      [0, 0, 0, Math.PI - 0.1, 0],
      [0.25, 0, 0, -Math.PI + 0.1, 0],
    ];
    expect(Math.abs(Math.cos(sampleTrack(tr, 0.125).h) + 1)).toBeLessThan(1e-9);
  });
  it("đổi toạ độ thân xe → thế giới (x trước, y trái)", () => {
    const [x, y] = toWorld({ x: 10, y: 5, h: Math.PI / 2, v: 0 }, [2, 1]);
    expect(x).toBeCloseTo(9);
    expect(y).toBeCloseTo(7);
  });
  it("BM001: kịch bản sai có va chạm, kịch bản đúng thì không; hai xe đúng chỗ va chạm", () => {
    const w = scene.variants.wrong;
    const tc = thoiDiemVaCham(w)!;
    expect(tc).toBeGreaterThan(0);
    expect(thoiDiemVaCham(scene.variants.right)).toBeNull();
    const p = poseOf(
      scene,
      "wrong",
      scene.actors.find((a) => a.id === "p")!,
      tc,
    );
    const h = poseOf(
      scene,
      "wrong",
      scene.actors.find((a) => a.id === "h")!,
      tc,
    );
    expect(Math.hypot(p.x - h.x, p.y - h.y)).toBeLessThan(5);
    expect(
      chuSuKien(
        scene,
        w.events.find((e) => e.type === "collision")!,
      ),
    ).toContain("Va chạm");
  });
  it("vùng khuất của người quan sát lấy theo loại xe và theo kịch bản", () => {
    const o = observerZones(scene, vocab, "wrong", 1)!;
    expect(o.actor.id).toBe("p");
    expect(o.zones.length).toBe(vocab.vehicles.xe_may.zones.length);
    expect(Array.isArray(trongVungKhuat(scene, vocab, "wrong", 5.5))).toBe(true);
  });
  it("gọn đỉnh thẳng hàng nhưng giữ góc", () => {
    expect(
      gonDinh([
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [3, 1],
      ]),
    ).toEqual([
      [0, 0],
      [3, 0],
      [3, 1],
    ]);
    expect(gonDinh(scene.ground[0].poly).length).toBeLessThan(10);
  });
});

describe("mũi tên quỹ đạo mất cùng xe (nhóm 1)", () => {
  const load = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  it("xe ra khỏi khung cảnh thì ẩn và không còn vệt", () => {
    const s = load("BM001");
    const h = s.actors.find((a) => a.id === "h")!;
    const T = s.variants.right.duration;
    expect(hienXe(s, "right", h, T)).toBe(false);
    expect(quyDaoConLai(s, "right", h, T)).toEqual([]);
  });
  it("đi hết đường (đứng yên trong cảnh) thì hết vệt; lúc đầu có vệt", () => {
    for (const id of ["BM001", "BM002", "BM003", "BM004", "BM005"]) {
      const s = load(id);
      const p = s.actors.find((a) => a.role === "player")!;
      for (const v of ["wrong", "right"] as const) {
        expect(quyDaoConLai(s, v, p, s.variants[v].duration + 1)).toEqual([]);
      }
    }
  });
  it("sau va chạm không còn vệt của bất kỳ xe nào", () => {
    for (const id of ["BM001", "BM002", "BM003", "BM004", "BM005"]) {
      const s = load(id);
      const tc = thoiDiemVaCham(s.variants.wrong)!;
      expect(tc).not.toBeNull();
      for (const a of s.actors) expect(quyDaoConLai(s, "wrong", a, tc + 0.01)).toEqual([]);
    }
  });
  it("vệt không vượt ra ngoài khung cảnh", () => {
    const s = load("BM005");
    const [x0, y0, x1, y1] = s.bounds;
    for (const a of s.actors)
      for (let t = 0; t < s.variants.right.duration; t += 0.5)
        for (const [x, y] of quyDaoConLai(s, "right", a, t)) expect(x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1).toBe(true);
  });
  it("mốc sự kiện gộp sự kiện cùng lúc, có câu tiếng Việt", () => {
    const m = mocSuKien(load("BM002"), "wrong");
    expect(m.some((x) => x.loai === "collision")).toBe(true);
    expect(m.every((x) => x.chu.every((c) => c.length > 3))).toBe(true);
  });
});

describe("xe lùi (nhóm 2)", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;

  it("xe đứng yên / chạy tới không bật đèn lùi; 4 cảnh lùi xe đều có lúc lùi", () => {
    const sc = doc("BM010");
    const p = sc.actors.find((a) => a.id === "h")!; // xe đạp chạy tới
    const doXe = doc("BM009").actors.find((a) => a.role === "obstacle")!;
    for (let t = 0; t < 10; t += 0.5) {
      expect(dangLui(sc, "wrong", p, t)).toBe(false);
      expect(dangLui(doc("BM009"), "wrong", doXe, t)).toBe(false);
    }
    for (const [id, ai] of [
      ["BM007", "p"],
      ["BM008", "h"],
      ["BM009", "p"],
      ["BM010", "p"],
    ] as const) {
      const s = doc(id);
      const a = s.actors.find((x) => x.id === ai)!;
      const v = s.variants.wrong;
      const coLui = Array.from({ length: Math.ceil(v.duration * 4) }, (_, i) => dangLui(s, "wrong", a, i / 4)).some(Boolean);
      expect(coLui, id).toBe(true);
    }
  });
});

describe("BM007 Nên làm: xuống xe kiểm tra, dắt trẻ đi rồi mới lùi", () => {
  const sc = JSON.parse(readFileSync(resolve(D, "BM007.json"), "utf8")) as Scene;
  const xe = sc.actors.find((a) => a.id === "p")!;
  const tre = sc.actors.find((a) => a.id === "c")!;
  const taiXe = sc.actors.find((a) => a.taiXeCua === "p")!;
  const v = sc.variants.right;
  const moc = Array.from({ length: Math.ceil(v.duration * 4) + 1 }, (_, i) => i / 4);
  const tDi = v.events.find((e) => e.type === "go")!.t;

  it("có tài xế xuống xe; chỉ hiện ở Nên làm, lúc xe đứng yên", () => {
    expect(taiXe.type).toBe("nguoi_di_bo");
    expect(moc.some((t) => hienXe(sc, "right", taiXe, t))).toBe(true);
    expect(moc.some((t) => hienXe(sc, "wrong", taiXe, t))).toBe(false);
    for (const t of moc) if (hienXe(sc, "right", taiXe, t)) expect(poseOf(sc, "right", xe, t).v, String(t)).toBeLessThan(0.05);
    // tài xế đã lên xe trước khi xe lùi
    expect(moc.filter((t) => hienXe(sc, "right", taiXe, t)).every((t) => t < tDi)).toBe(true);
  });

  it("tài xế ra tới sau đuôi xe và thấy trẻ trước khi dắt trẻ đi", () => {
    const thay = v.events.find((e) => e.type === "seen" && e.by === taiXe.id && e.target === "c");
    expect(thay).toBeDefined();
    const p = poseOf(sc, "right", taiXe, thay!.t);
    expect(p.y).toBeLessThan(poseOf(sc, "right", xe, thay!.t).y - 2.3); // sau đuôi xe (dài 4,8 m)
    expect(poseOf(sc, "right", tre, thay!.t - 0.25).v).toBe(0); // trẻ còn ngồi yên
  });

  it("xe chỉ lùi sau khi trẻ đã vào nhà, lùi chậm, không va chạm", () => {
    expect(v.outcome.collision).toBe(false);
    expect(thoiDiemVaCham(v)).toBeNull();
    const luc = moc.filter((t) => dangLui(sc, "right", xe, t));
    expect(luc.length).toBeGreaterThan(8);
    expect(Math.min(...luc)).toBeGreaterThanOrEqual(tDi - 0.3);
    expect(hienXe(sc, "right", tre, tDi)).toBe(false); // trẻ đã vào nhà
    for (const t of luc) expect(poseOf(sc, "right", xe, t).v * 3.6, String(t)).toBeLessThan(5);
    // mọi lúc xe lùi, không ai trong hành lang lùi (rộng xe + 0,5 m mỗi bên, từ đuôi tới cổng)
    for (const t of luc) {
      const px = poseOf(sc, "right", xe, t);
      for (const a of [tre, taiXe]) {
        if (!hienXe(sc, "right", a, t)) continue;
        const q = poseOf(sc, "right", a, t);
        expect(Math.abs(q.x - px.x) > 1.45 || q.y > px.y, a.id + "@" + t).toBe(true);
      }
    }
    // Đừng làm giữ nguyên dữ liệu ngân hàng: vẫn va chạm
    expect(sc.variants.wrong.outcome.collision).toBe(true);
  });

  it("lúc tài xế ở ngoài xe không khoanh đỏ ai (ghế lái trống); tài xế có nhãn", () => {
    for (const t of moc) if (hienXe(sc, "right", taiXe, t)) expect(trongVungKhuat(sc, vocab, "right", t), String(t)).toEqual([]);
    expect(ghiNhan(sc, taiXe)).toBe(true);
  });

  it("lúc dắt trẻ chỉ ghi nhãn tài xế; mốc lùi xe ghi đúng là lùi", () => {
    expect(diCungTaiXe(sc, "right", tre, 10)).toBe(true);
    expect(diCungTaiXe(sc, "right", tre, 2)).toBe(false);
    expect(diCungTaiXe(sc, "wrong", tre, 1)).toBe(false);
    expect(mocSuKien(sc, "right").some((m) => m.chu.some((c) => c.includes("lùi xe")))).toBe(true);
  });
});

describe("BM008 xe tải lùi vào hẻm không leo vỉa hè", () => {
  const sc = JSON.parse(readFileSync(resolve(D, "BM008.json"), "utf8")) as Scene;
  const xe = sc.actors.find((a) => a.id === "h")!;
  const nguoi = sc.actors.find((a) => a.id === "p")!;
  const { L, W } = vocab.vehicles[xe.type];
  const vienThan = (t: number, v: "wrong" | "right") => {
    const p = poseOf(sc, v, xe, t);
    const out: [number, number][] = [];
    for (let a = -L / 2; a <= L / 2 + 1e-9; a += L / 14)
      for (let b = -W / 2; b <= W / 2 + 1e-9; b += W / 4) out.push([p.x + a * Math.cos(p.h) - b * Math.sin(p.h), p.y + a * Math.sin(p.h) + b * Math.cos(p.h)]);
    return out;
  };
  const heDuong = sc.ground.filter((g) => g.kind === "sidewalk");
  const nha = sc.objects.filter((o) => o.kind === "building");

  it("mọi lúc, thân xe không đè lên vỉa hè hay nhà (chỉ đi trên lòng đường và lối vào hẻm)", () => {
    for (const v of ["wrong", "right"] as const)
      for (let t = 0; t <= sc.variants[v].duration; t += 0.25)
        for (const q of vienThan(t, v)) {
          expect(
            heDuong.some((g) => pointInPoly(q, g.poly)),
            `${v} ${t} vỉa hè ${q}`,
          ).toBe(false);
          expect(
            nha.some((o) => Math.abs(q[0] - o.x) < o.l / 2 && Math.abs(q[1] - o.y) < o.w / 2),
            `${v} ${t} nhà`,
          ).toBe(false);
        }
  });

  it("xe tải lùi thật, chậm (< 5 km/h); cuối cùng nằm trong hẻm", () => {
    const v = sc.variants.right;
    const moc = Array.from({ length: v.duration * 4 + 1 }, (_, i) => i / 4);
    expect(moc.filter((t) => dangLui(sc, "right", xe, t)).length).toBeGreaterThan(20);
    for (const t of moc) expect(poseOf(sc, "right", xe, t).v * 3.6).toBeLessThan(5);
    const cuoi = poseOf(sc, "right", xe, v.duration);
    expect(Math.abs(cuoi.x)).toBeLessThan(0.5);
    expect(cuoi.y + L / 2).toBeLessThan(-6); // đầu xe đã qua khỏi vỉa hè
  });

  it("Đừng làm va chạm ở miệng hẻm; Nên làm người đi bộ không bao giờ chạm thân xe và có đi tiếp", () => {
    const tc = thoiDiemVaCham(sc.variants.wrong)!;
    expect(tc).not.toBeNull();
    expect(Math.abs(poseOf(sc, "wrong", nguoi, tc).x)).toBeLessThan(3);
    const v = sc.variants.right;
    for (let t = 0; t <= v.duration; t += 0.25) {
      const p = poseOf(sc, "right", nguoi, t);
      const x = poseOf(sc, "right", xe, t);
      const a = (p.x - x.x) * Math.cos(x.h) + (p.y - x.y) * Math.sin(x.h);
      const b = -(p.x - x.x) * Math.sin(x.h) + (p.y - x.y) * Math.cos(x.h);
      expect(Math.abs(a) < L / 2 + 0.5 && Math.abs(b) < W / 2 + 0.5, String(t)).toBe(false);
    }
    expect(poseOf(sc, "right", nguoi, v.duration).x).toBeLessThan(-3); // đã qua hẳn miệng hẻm
  });
});

describe("lưu ý không có vạch kẻ cho người đi bộ", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  it("chỉ hiện khi có người đi bộ bước xuống lòng đường (trẻ / tài xế đi trong sân nhà BM007 → không)", () => {
    expect(khongVachDiBo(doc("BM007"), vocab)).toBe(false);
    expect(khongVachDiBo(doc("BM008"), vocab)).toBe(true);
    expect(khongVachDiBo(doc("BM002"), vocab)).toBe(true);
    expect(khongVachDiBo(doc("BM009"), vocab)).toBe(false);
  });
});

describe("nhãn xe đỗ", () => {
  it("nhiều xe đỗ cùng nhãn chỉ ghi một nhãn; người chơi / xe nguy hiểm luôn có nhãn", () => {
    const sc = JSON.parse(readFileSync(resolve(D, "BM009.json"), "utf8")) as Scene;
    expect(sc.actors.filter((a) => a.role === "obstacle" && ghiNhan(sc, a))).toHaveLength(1);
    expect(sc.actors.filter((a) => a.role !== "obstacle" && a.role !== "traffic").every((a) => ghiNhan(sc, a))).toBe(true);
  });
});

describe("xi nhan ô tô theo hướng đánh lái", () => {
  const mk = (tr: [number, number, number, number, number][]) => ({ variants: { wrong: { tracks: { a: tr } } } }) as unknown as Scene;
  const a = { id: "a" } as Scene["actors"][number];
  it("chạy tới rẽ trái → trái; rẽ phải → phải; đi thẳng hoặc đứng yên → tắt", () => {
    const trai = mk([
      [0, 0, 0, 0, 3],
      [2, 6, 1, 0.8, 3],
    ]);
    const phai = mk([
      [0, 0, 0, 0, 3],
      [2, 6, -1, -0.8, 3],
    ]);
    const thang = mk([
      [0, 0, 0, 0, 3],
      [2, 6, 0, 0, 3],
    ]);
    const dung = mk([
      [0, 0, 0, 0, 0],
      [2, 0.1, 0, 0.8, 0],
    ]);
    expect(xiNhan(trai, "wrong", a, 0)).toBe(1);
    expect(xiNhan(phai, "wrong", a, 0)).toBe(-1);
    expect(xiNhan(thang, "wrong", a, 0)).toBe(0);
    expect(xiNhan(dung, "wrong", a, 0)).toBe(0);
  });
  it("lùi mà đầu xe quay trái (đuôi xe sang phải) → xi nhan phải; BM008 xe tải lùi vào hẻm bên phải → phải", () => {
    const lui = mk([
      [0, 0, 0, 0, 1],
      [2, -2, -0.5, 0.6, 1],
    ]);
    expect(xiNhan(lui, "wrong", a, 0)).toBe(-1);
    const s8 = JSON.parse(readFileSync(resolve(D, "BM008.json"), "utf8")) as Scene;
    const tai = s8.actors.find((x) => x.type === "xe_tai_nho")!;
    const bat = new Set<number>();
    for (let t = 0; t < 20; t += 0.25) bat.add(xiNhan(s8, "right", tai, t));
    expect(bat.has(-1)).toBe(true);
    expect(bat.has(1)).toBe(false);
  });
});

describe("nhóm 3 – phía trước đầu xe (dựng lại theo lời kể ngân hàng)", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v4 = vocab as Vocab;
  /** Hình chữ nhật thân (xe) hoặc vòng tròn (người) – trả về các điểm biên để thử chồng lấn. */
  const goc = (sc: Scene, variant: "wrong" | "right", id: string, t: number) => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v4.vehicles[a.type];
    return { p, L: d.L, W: d.W };
  };
  const trong = (sc: Scene, variant: "wrong" | "right", a: string, b: string, t: number, bien = 0) => {
    const A = goc(sc, variant, a, t);
    const B = goc(sc, variant, b, t);
    const diem: [number, number][] = [];
    for (let i = -4; i <= 4; i++)
      for (let j = -2; j <= 2; j++) {
        const u = (i / 4) * (A.L / 2);
        const w = (j / 2) * (A.W / 2);
        diem.push([A.p.x + u * Math.cos(A.p.h) - w * Math.sin(A.p.h), A.p.y + u * Math.sin(A.p.h) + w * Math.cos(A.p.h)]);
      }
    return diem.some(([x, y]) => {
      const dx = x - B.p.x;
      const dy = y - B.p.y;
      const u = dx * Math.cos(B.p.h) + dy * Math.sin(B.p.h);
      const w = -dx * Math.sin(B.p.h) + dy * Math.cos(B.p.h);
      return Math.abs(u) < B.L / 2 + bien && Math.abs(w) < B.W / 2 + bien;
    });
  };
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.05) + 1 }, (_, i) => i * 0.05);
  const vaCham = (sc: Scene, v: "wrong" | "right") => sc.variants[v].events.find((e) => e.type === "collision");
  const hien = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    hienXe(
      sc,
      v,
      sc.actors.find((x) => x.id === id)!,
      t,
    );

  it("BM011: xe tải làn trái, xe máy làn phải; đèn đỏ → xanh; xe máy len trước đầu xe tải để rẽ trái thì bị va; Nên làm chờ xe tải đi rồi mới rẽ", () => {
    const sc = doc("BM011");
    const den = sc.den![0];
    const G = den.xanh.wrong!;
    expect(mauDen(den, "wrong", G - 0.1)).toBe("do");
    expect(mauDen(den, "wrong", G)).toBe("xanh");
    // bảng đếm giây: đỏ đếm lùi tới lúc xanh, xanh 20 s, vàng 3 s
    expect(phaDen(den, "wrong", 0)).toEqual({ mau: "do", con: Math.ceil(G) });
    expect(phaDen(den, "wrong", G - 0.5)).toEqual({ mau: "do", con: 1 });
    expect(phaDen(den, "wrong", G)).toEqual({ mau: "xanh", con: 20 });
    expect(phaDen(den, "wrong", G + 20.5)).toEqual({ mau: "vang", con: 3 });
    expect(phaDen(den, "wrong", G + 24)).toEqual({ mau: "do", con: 0 });
    // đủ 4 hướng; đèn đường ngang ngược pha: xanh → vàng 3 s → đỏ đúng lúc đường chính xanh (không lúc nào hai hướng cùng xanh)
    expect(sc.den!.length).toBe(4);
    const ngang = sc.den!.filter((d) => d.doLuc);
    expect(ngang.length).toBe(2);
    for (const t of dsT(sc.variants.wrong.duration))
      for (const n of ngang) expect(phaDen(n, "wrong", t).mau === "xanh" && phaDen(den, "wrong", t).mau === "xanh").toBe(false);
    expect(phaDen(ngang[0], "wrong", G - 3.5).mau).toBe("xanh");
    expect(phaDen(ngang[0], "wrong", G - 1)).toEqual({ mau: "vang", con: 1 });
    expect(phaDen(ngang[0], "wrong", G)).toEqual({ mau: "do", con: 23 });
    // xe máy bật xi nhan trái lúc đứng chờ rẽ (cả hai phương án), xe tải đi thẳng không xi nhan
    const xeMay = sc.actors.find((a) => a.id === "p")!;
    for (const v of ["wrong", "right"] as const) {
      expect(xiNhanGhi(sc, v, xeMay, 8)).toBe(1);
      expect(xiNhan(sc, v, xeMay, G - 1)).toBe(1);
      expect(xiNhanGhi(sc, v, xeMay, 1)).toBe(0);
      expect(
        xiNhanGhi(
          sc,
          v,
          sc.actors.find((a) => a.id === "h")!,
          8,
        ),
      ).toBeNull();
      expect(
        xiNhan(
          sc,
          v,
          sc.actors.find((a) => a.id === "h")!,
          G,
        ),
      ).toBe(0);
    }
    expect(sc.objects.some((o) => o.kind === "traffic_light")).toBe(false);
    // đèn: mỗi hướng đi đúng một cột, bên PHẢI hướng đi, trước ngã tư (mặt đèn quay về dòng xe đang tới)
    const huongDi = sc.den!.map((d) => d.huong + Math.PI);
    expect(new Set(huongDi.map((h) => Math.round(Math.cos(h)) + "," + Math.round(Math.sin(h)))).size).toBe(sc.den!.length);
    sc.den!.forEach((d, i) => {
      const h = huongDi[i];
      expect(d.x * Math.sin(h) - d.y * Math.cos(h)).toBeGreaterThan(0); // bên phải
      expect(d.x * Math.cos(h) + d.y * Math.sin(h)).toBeLessThan(0); // trước ngã tư
    });
    const xeTai = sc.actors.find((a) => a.id === "h")!;
    for (const v of ["wrong", "right"] as const) {
      // xe tải: làn trái, đứng yên khi đèn đỏ, đầu xe cách vạch dừng (x = −9,5) ≥ 1,5 m
      for (const t of dsT(sc.variants[v].duration)) expect(poseOf(sc, v, xeTai, t).y).toBe(-1.6);
      expect(goc(sc, v, "h", G - 0.05).p.x).toBe(goc(sc, v, "h", 0).p.x);
      expect(goc(sc, v, "h", 0).p.x + 3.75).toBeLessThanOrEqual(-11);
    }
    // Đừng làm: xe máy đi làn phải tới rồi mới len, không xuyên thân xe tải; đứng trong vùng mù trước đầu xe khi đèn đỏ
    const tVa = vaCham(sc, "wrong")!.t;
    expect(tVa).toBeGreaterThan(G);
    expect(goc(sc, "wrong", "p", 3).p.y).toBeLessThan(-3.2);
    for (const t of dsT(tVa - 0.05)) expect(trong(sc, "wrong", "p", "h", t), `t=${t}`).toBe(false);
    expect(trongVungKhuat(sc, v4, "wrong", G - 0.5).some((x) => x.actor.id === "p")).toBe(true);
    expect((vaCham(sc, "wrong") as { kmh: number }).kmh).toBeLessThan(10);
    // Nên làm: xe máy ở làn phải tới khi đi, ngoài vùng khuất; không chạm xe tải hay ô tô ngược chiều; rẽ trái vào đường ngang
    expect(vaCham(sc, "right")).toBeUndefined();
    const tDi = sc.variants.right.events.find((e) => e.type === "go" && e.by === "p")!.t;
    for (const t of dsT(tDi)) expect(goc(sc, "right", "p", t).p.y, `t=${t}`).toBeLessThan(-3.2);
    for (const t of dsT(sc.variants.right.duration)) {
      expect(trong(sc, "right", "p", "h", t, 0.3), `t=${t}`).toBe(false);
      expect(trong(sc, "right", "p", "n", t, 0.3), `t=${t}`).toBe(false);
    }
    for (const t of [6.5, 8, G, G + 1])
      expect(
        trongVungKhuat(sc, v4, "right", t).filter((x) => x.actor.id === "p"),
        `t=${t}`,
      ).toEqual([]);
    const cuoi = goc(sc, "right", "p", sc.variants.right.duration).p;
    expect(cuoi.x).toBeGreaterThan(0);
    expect(cuoi.y).toBeGreaterThan(9);
  });

  it("BM012: học sinh xuống khi xe buýt đã dừng, không xuyên thân xe buýt; Đừng làm va ô tô làn trái; Nên làm sang hẳn bên kia an toàn", () => {
    const sc = doc("BM012");
    const tDung = sc.variants.wrong.events.find((e) => e.type === "wait" && e.by === "bus")!.t;
    for (const v of ["wrong", "right"] as const) {
      expect(hien(sc, v, "p", tDung - 0.1)).toBe(false);
      const het = vaCham(sc, v)?.t ?? sc.variants[v].duration;
      for (const t of dsT(het - 0.05)) {
        if (!hien(sc, v, "p", t)) continue;
        expect(trong(sc, v, "p", "bus", t), `${v} t=${t}`).toBe(false);
        expect(trong(sc, v, "p", "h", t), `${v} t=${t}`).toBe(false);
      }
    }
    const va = vaCham(sc, "wrong") as { t: number; kmh: number };
    expect(trong(sc, "wrong", "p", "h", va.t + 0.05)).toBe(true);
    expect(goc(sc, "wrong", "p", va.t).p.x).toBeGreaterThan(goc(sc, "wrong", "bus", va.t).p.x + 5.5); // trước đầu xe buýt
    expect(vaCham(sc, "right")).toBeUndefined();
    expect(goc(sc, "right", "p", sc.variants.right.duration).p.y).toBeGreaterThan(3.3); // tới vỉa hè bên kia
  });

  it("BM013 Nên làm: tài xế đi vòng quanh xe, dắt trẻ vào nhà rồi mới lên xe; xe chỉ chạy khi trẻ đã vào nhà, dừng trước vỉa hè", () => {
    const sc = doc("BM013");
    const het = sc.variants.right.duration;
    const tDi = sc.variants.right.events.find((e) => e.type === "go")!.t;
    for (const t of dsT(het)) {
      if (hien(sc, "right", "tx", t)) expect(trong(sc, "right", "tx", "p", t), `tx t=${t}`).toBe(false);
      if (hien(sc, "right", "c", t)) expect(trong(sc, "right", "c", "p", t), `c t=${t}`).toBe(false);
    }
    expect(hien(sc, "right", "c", tDi)).toBe(false);
    expect(hien(sc, "right", "tx", tDi)).toBe(false);
    expect(goc(sc, "right", "p", tDi - 0.25).p.y).toBe(10);
    expect(goc(sc, "right", "p", het).p.y - 2.4).toBeGreaterThan(-1.5);
    // tài xế ở ngoài xe → chỉ ghi nhãn tài xế, ẩn nhãn xe; lên xe rồi thì nhãn xe hiện lại
    const xe = sc.actors.find((a) => a.id === "p")!;
    expect(diCungTaiXe(sc, "right", xe, 10)).toBe(true);
    expect(diCungTaiXe(sc, "right", xe, tDi)).toBe(false);
    expect(diCungTaiXe(sc, "wrong", xe, 1)).toBe(false);
    expect(sc.variants.right.events.some((e) => e.type === "seen" && e.by === "tx" && e.target === "c")).toBe(true);
  });

  it("BM015: người cúi nhặt đồ trong vùng mù trước đầu xe tải đang đứng yên; Nên làm chờ xe đi hẳn rồi mới nhặt", () => {
    const sc = doc("BM015");
    const va = vaCham(sc, "wrong") as { t: number; kmh: number };
    expect(goc(sc, "wrong", "h", 2.9).p.x).toBe(goc(sc, "wrong", "h", 0).p.x); // xe đứng yên tới lúc xuất phát
    for (const t of dsT(va.t - 0.05)) expect(trong(sc, "wrong", "p", "h", t), `t=${t}`).toBe(false);
    expect(trongVungKhuat(sc, v4, "wrong", 2.5).some((x) => x.actor.id === "p")).toBe(true);
    expect(vaCham(sc, "right")).toBeUndefined();
    for (const t of dsT(sc.variants.right.duration)) expect(trong(sc, "right", "p", "h", t, 0.5), `t=${t}`).toBe(false);
  });
});

describe("BM012 bến xe buýt theo QCVN 41:2024", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  it("vạch 9.2 vàng gãy khúc sát mép đường đoạn xe buýt dừng, biển I.434a, nhà chờ ngay cửa trước xe buýt", () => {
    const sc = doc("BM012");
    const v92 = sc.markings.filter((m) => m.color === "yellow" && m.style === "solid");
    expect(v92).toHaveLength(1);
    const m = v92[0];
    expect(m.w).toBe(0.1);
    const xs = m.pts.map((q) => q[0]);
    const ys = m.pts.map((q) => q[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(2, 5); // chiều cao chữ M 2,0 m
    for (let i = 2; i + 1 < m.pts.length - 1; i++) expect(Math.abs(xs[i] - xs[i - 1])).toBeCloseTo(2, 5); // mỗi nét xiên trải 2,0 m
    expect(Math.min(...ys)).toBeGreaterThan(-6.5); // trên mặt đường, sát bó vỉa
    // xe buýt dừng nằm trọn trong đoạn kẻ vạch
    const bus = sc.variants.wrong.tracks.bus;
    const xDung = bus[bus.length - 1][1];
    expect(Math.min(...xs)).toBeLessThan(xDung - 5.5);
    expect(Math.max(...xs)).toBeGreaterThan(xDung + 5.5);
    // vạch mép đường trắng ngắt đúng đoạn vạch 9.2
    for (const w of sc.markings.filter((k) => k.color === "white" && k.pts.every((q) => q[1] === -6.25)))
      for (const q of w.pts) expect(q[0] <= Math.min(...xs) || q[0] >= Math.max(...xs)).toBe(true);
    expect(sc.signs.map((s) => s.code)).toEqual(["I.434a"]);
    const cho = sc.objects.find((o) => o.kind === "bus_shelter");
    expect(cho).toBeDefined();
    expect(Math.abs(cho!.x + cho!.l / 2 - (xDung + 5.5))).toBeLessThan(1.5); // đầu nhà chờ ở cửa trước xe buýt
    expect(cho!.y - cho!.w / 2).toBeGreaterThan(-9.5); // trên vỉa hè
  });
});

describe("nhóm 4 – hai bên hông phương tiện (dựng theo động học xe thật)", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v4 = vocab as Vocab;
  type Q = [number, number];
  /** Thân xe lúc t: đầu xe (+ rơ-moóc nếu có) – các đa giác chữ nhật. */
  const than = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[][] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v4.vehicles[a.type];
    const L = d?.L ?? 0.6;
    const W = d?.W ?? 0.6;
    const ra: Q[][] = [
      [
        [L / 2, W / 2],
        [L / 2, -W / 2],
        [-L / 2, -W / 2],
        [-L / 2, W / 2],
      ].map((q) => toWorld(p, q as Q)),
    ];
    const kr = khungRoMooc(d?.trailer, p);
    if (d?.trailer && kr)
      ra.push(
        [
          [0, d.trailer.W / 2],
          [0, -d.trailer.W / 2],
          [-d.trailer.L, -d.trailer.W / 2],
          [-d.trailer.L, d.trailer.W / 2],
        ].map((q) => toWorld(kr, q as Q)),
      );
    return ra;
  };
  const chong = (A: Q[], B: Q[]) => {
    for (const P of [A, B])
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[(i + 1) % P.length];
        const nx = y1 - y2;
        const ny = x2 - x1;
        const a = A.map(([x, y]) => x * nx + y * ny);
        const b = B.map(([x, y]) => x * nx + y * ny);
        if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
      }
    return true;
  };
  const deHe = (sc: Scene, poly: Q[]) =>
    sc.ground
      .filter((g) => g.kind === "sidewalk" || g.kind === "grass")
      .some((g) => {
        for (let i = 0; i < poly.length; i++) {
          const [x1, y1] = poly[i];
          const [x2, y2] = poly[(i + 1) % poly.length];
          for (let k = 0; k <= 20; k++) if (pointInPoly([x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20], g.poly)) return true;
        }
        return false;
      });
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.1) + 1 }, (_, i) => i * 0.1);
  const LON = ["xe_container", "xe_tai", "xe_buyt", "o_to_con"];
  const IDS = ["BM016", "BM017", "BM018", "BM019", "BM020"];

  it("xe lớn / ô tô không leo vỉa hè ở mọi thời điểm (cả lúc rẽ, tấp lề)", () => {
    for (const id of IDS) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors.filter((x) => LON.includes(x.type)))
          for (const t of dsT(sc.variants[v].duration))
            for (const P of than(sc, v, a.id, t)) expect(deHe(sc, P), `${id} ${v} ${a.id} t=${t.toFixed(1)}`).toBe(false);
    }
  });

  it("Đừng làm có va chạm đúng lúc thân xe chạm nhau; Nên làm không xe nào chồng lên nhau", () => {
    for (const id of IDS) {
      const sc = doc(id);
      const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
      expect(va, id).toBeDefined();
      // dữ liệu lấy mẫu 0,25 s, nội suy tuyến tính → chấp nhận chạm trong 0,3 s sau mốc va chạm
      const cham = [0, 0.1, 0.2, 0.3].some((d) => {
        const A = than(sc, "wrong", va.a!, va.t + d);
        const B = than(sc, "wrong", va.b!, va.t + d);
        return A.some((P) => B.some((Q2) => chong(P, Q2)));
      });
      expect(cham, `${id} chạm lúc ${va.t}`).toBe(true);
      // trước va chạm 0,3 s chưa chạm
      const A0 = than(sc, "wrong", va.a!, va.t - 0.3);
      const B0 = than(sc, "wrong", va.b!, va.t - 0.3);
      expect(
        A0.some((P) => B0.some((Q2) => chong(P, Q2))),
        `${id} chạm sớm`,
      ).toBe(false);
      const ds = sc.actors.map((a) => a.id);
      for (const t of dsT(sc.variants.right.duration))
        for (let i = 0; i < ds.length; i++)
          for (let j = i + 1; j < ds.length; j++) {
            const P = than(sc, "right", ds[i], t);
            const R = than(sc, "right", ds[j], t);
            expect(
              P.some((x) => R.some((y) => chong(x, y))),
              `${id} Nên làm ${ds[i]}–${ds[j]} t=${t.toFixed(1)}`,
            ).toBe(false);
          }
    }
  });

  it("làn đường lúc đầu: xe lớn/ô tô làn trái, xe máy – xe đạp làn phải (đường nhiều làn cùng chiều)", () => {
    const y0 = (sc: Scene, v: "wrong" | "right", id: string) =>
      poseOf(
        sc,
        v,
        sc.actors.find((a) => a.id === id)!,
        0,
      ).y;
    for (const v of ["wrong", "right"] as const) {
      const b16 = doc("BM016");
      expect(y0(b16, v, "h")).toBeGreaterThan(-3.5);
      expect(y0(b16, v, "p")).toBeLessThan(-3.5);
      const b17 = doc("BM017");
      expect(y0(b17, v, "p")).toBeGreaterThan(-3.5);
      expect(y0(b17, v, "b")).toBeGreaterThan(-3.5);
      expect(y0(b17, v, "h")).toBeLessThan(-3.5);
      const b20 = doc("BM020");
      expect(y0(b20, v, "b")).toBeGreaterThan(-3.5); // xe tải B làn 1
      expect(y0(b20, v, "h")).toBeLessThan(-3.5); // xe tải H làn 2 (ô tô)
      expect(y0(b20, v, "h")).toBeGreaterThan(-7);
      expect(y0(b20, v, "p")).toBeLessThan(-7); // xe máy làn 3 (phải)
    }
    // Nên làm BM020 (xe máy muốn rẽ trái ở ngã tư): chỉ rời làn xe máy SAU khi xe tải H đã nhập xong làn 1, kết thúc ở làn 1
    const b20 = doc("BM020");
    const tr = b20.variants.right.tracks;
    const roi = tr.p.find((q) => q[2] > -8.6)!;
    const hLuc = tr.h.find((q) => q[0] >= roi[0])!;
    expect(hLuc[2]).toBeGreaterThan(-1.8);
    expect(tr.p[tr.p.length - 1][2]).toBeGreaterThan(-2);
    expect(b20.variants.right.xiNhan?.p?.[0][0]).toBeLessThanOrEqual(roi[0] - 1);
  });

  it("BM016 container: rơ-moóc gập theo khớp nối khi rẽ, rẽ xong đi về nam ở làn trái đường nhánh", () => {
    const sc = doc("BM016");
    const h = sc.actors.find((a) => a.id === "h")!;
    expect(v4.vehicles[h.type].trailer).toBeTruthy();
    const tr = sc.variants.right.tracks.h;
    expect(tr.every((q) => q.length === 6)).toBe(true);
    const gap = Math.max(...tr.map((q) => Math.abs(q[3] - (q[5] as number))));
    expect(gap).toBeGreaterThan(0.6); // gập rõ khi rẽ
    expect(gap).toBeLessThan(1.6);
    const cuoi = poseOf(sc, "right", h, sc.variants.right.duration);
    expect(cuoi.h).toBeCloseTo(-Math.PI / 2, 1);
    expect(cuoi.x).toBeGreaterThan(-3.5);
    expect(cuoi.x).toBeLessThan(0);
    // vùng mù rơ-moóc có trong vùng khuất của tài xế container
    expect(observerZones(sc, v4, "wrong", 2)!.zones.some((z) => z.name === "hong_phai_romooc")).toBe(true);
  });

  it("BM020 ngã tư có đèn: mỗi hướng 1 cột; hướng bạn xanh khi xe tải qua vạch, đỏ khi ô tô dừng, xanh lại rồi ô tô + xe máy rẽ trái", () => {
    const sc = doc("BM020");
    const den = sc.den!;
    expect(den).toHaveLength(4);
    const dong = den.find((d) => Math.abs(d.huong - Math.PI) < 1e-6)!; // đèn cho xe đi về phía đông (mặt đèn quay về tây)
    const vachDung = sc.markings.find((m) => m.w >= 0.4 && m.pts[0][0] === m.pts[1][0] && m.pts[0][1] < 0)!.pts[0][0];
    expect(dong.x).toBeLessThan(vachDung); // cột đèn trước vạch dừng, bên phải (vỉa hè nam)
    expect(dong.y).toBeLessThan(-10.5);
    const v = sc.variants.right;
    const tr = v.tracks;
    // xe tải qua vạch dừng lúc đèn xanh
    const L_TAI = (vocab as Vocab).vehicles.xe_tai.L;
    const qua = tr.b.find((q) => q[1] + L_TAI / 2 >= vachDung)!;
    expect(mauDen(dong, "right", qua[0])).toBe("xanh");
    // ô tô dừng trước vạch lúc đỏ; chạy lại khi xanh
    const dungH = tr.h.filter((q) => q[4] === 0);
    expect(dungH.length).toBeGreaterThan(0);
    for (const q of dungH) expect(q[1] + 2.25).toBeLessThan(vachDung);
    expect(mauDen(dong, "right", dungH[Math.floor(dungH.length / 2)][0])).toBe("do");
    const chayLai = tr.h.find((q) => q[0] > dungH[0][0] && q[4] > 0.5)!;
    expect(mauDen(dong, "right", chayLai[0])).toBe("xanh");
    expect(phaDen(dong, "right", chayLai[0]).con).toBeGreaterThan(0);
    // cả ô tô và xe máy kết thúc đi về phía bắc trên đường ngang (rẽ trái)
    expect(tr.h[tr.h.length - 1][3]).toBeCloseTo(Math.PI / 2, 1);
    expect(tr.p[tr.p.length - 1][3]).toBeCloseTo(Math.PI / 2, 1);
    expect(sc.actors.find((a) => a.id === "h")!.type).toBe("o_to_con");
  });

  it("BM019 bến xe buýt: vạch 9.2 + biển I.434a + nhà chờ; xe buýt dừng nằm trong đoạn vạch", () => {
    const sc = doc("BM019");
    const v92 = sc.markings.find((m) => m.color === "yellow" && m.style === "solid")!;
    const xs = v92.pts.map((q) => q[0]);
    expect(sc.signs.map((s) => s.code)).toEqual(["I.434a"]);
    expect(sc.objects.some((o) => o.kind === "bus_shelter")).toBe(true);
    const tr = sc.variants.right.tracks.h;
    const dung = tr.find((q) => q[4] === 0)!;
    expect(dung[1] - 5.5).toBeGreaterThan(Math.min(...xs));
    expect(dung[1] + 5.5).toBeLessThan(Math.max(...xs));
  });
});

describe("nhóm 5 – giao lộ và đường hẻm (tầm nhìn bị nhà / tường / thân xe che)", () => {
  type Q = [number, number];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v5 = vocab as Vocab;
  const hop = (x: number, y: number, h: number, a0: number, a1: number, b: number): Q[] =>
    (
      [
        [a1, b],
        [a1, -b],
        [a0, -b],
        [a0, b],
      ] as Q[]
    ).map((q) => toWorld({ x, y, h, v: 0 }, q));
  const than = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v5.vehicles[a.type];
    return hop(p.x, p.y, p.h, -d.L / 2, d.L / 2, d.W / 2);
  };
  const chong = (A: Q[], B: Q[]) => {
    for (const P of [A, B])
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[(i + 1) % P.length];
        const nx = y1 - y2;
        const ny = x2 - x1;
        const a = A.map(([x, y]) => x * nx + y * ny);
        const b = B.map(([x, y]) => x * nx + y * ny);
        if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
      }
    return true;
  };
  const deLen = (poly: Q[], vung: Q[]) => {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      for (let k = 0; k <= 20; k++) if (pointInPoly([x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20], vung)) return true;
    }
    return false;
  };
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.1) + 1 }, (_, i) => i * 0.1);
  const IDS = ["BM021", "BM022", "BM025"];

  it("không xe nào leo vỉa hè hay xuyên nhà / tường rào ở mọi thời điểm", { timeout: 30000 }, () => {
    for (const id of IDS) {
      const sc = doc(id);
      const he = sc.ground.filter((g) => g.kind === "sidewalk").map((g) => g.poly as Q[]);
      const nha = sc.objects
        .filter((o) => o.kind === "building" || o.kind === "wall")
        .map((o) => ({ x: o.x, y: o.y, r: Math.hypot(o.l, o.w) / 2, P: hop(o.x, o.y, o.rot, -o.l / 2, o.l / 2, o.w / 2) }));
      const loi: string[] = [];
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors)
          for (const t of dsT(sc.variants[v].duration)) {
            const P = than(sc, v, a.id, t);
            const [cx, cy] = P[0];
            if (he.some((g) => deLen(P, g))) loi.push(`${id} ${v} ${a.id} vỉa hè t=${t.toFixed(1)}`);
            if (nha.some((n) => Math.hypot(n.x - cx, n.y - cy) < n.r + 6 && chong(P, n.P))) loi.push(`${id} ${v} ${a.id} xuyên nhà t=${t.toFixed(1)}`);
          }
      expect(loi).toEqual([]);
    }
  });

  it("Đừng làm va chạm đúng lúc thân xe chạm nhau, không còn sự kiện nào sau va chạm; Nên làm không xe nào chạm nhau", () => {
    for (const id of IDS) {
      const sc = doc(id);
      const w = sc.variants.wrong;
      const va = w.events.find((e) => e.type === "collision")!;
      expect(va, id).toBeDefined();
      expect(
        w.events.every((e) => e.t <= va.t),
        `${id} sự kiện sau va chạm`,
      ).toBe(true);
      expect(
        [0, 0.1, 0.2, 0.3].some((d) => chong(than(sc, "wrong", va.a!, va.t + d), than(sc, "wrong", va.b!, va.t + d))),
        `${id} chạm`,
      ).toBe(true);
      expect(chong(than(sc, "wrong", va.a!, va.t - 0.3), than(sc, "wrong", va.b!, va.t - 0.3)), `${id} chạm sớm`).toBe(false);
      const ids = sc.actors.map((a) => a.id);
      for (const t of dsT(sc.variants.right.duration))
        for (let i = 0; i < ids.length; i++)
          for (let j = i + 1; j < ids.length; j++)
            expect(chong(than(sc, "right", ids[i], t), than(sc, "right", ids[j], t)), `${id} Nên làm ${ids[i]}–${ids[j]} t=${t.toFixed(1)}`).toBe(false);
    }
  });

  it("hai bên chỉ thấy nhau khi đã rất gần (dưới 1,5 s trước va chạm) – góc khuất là nguyên nhân", () => {
    for (const id of IDS) {
      const w = doc(id).variants.wrong;
      const va = w.events.find((e) => e.type === "collision")!;
      const thay = w.events.filter((e) => e.type === "seen" && (e.by === "p" || e.target === "p"));
      expect(thay.length, id).toBeGreaterThanOrEqual(2);
      for (const e of thay) expect(va.t - e.t, `${id} thấy lúc ${e.t}`).toBeLessThan(1.5);
    }
  });

  it("BM021: hẻm không đặt biển; Nên làm dừng hẳn ở miệng hẻm, chưa vào lòng đường khi còn ô tô tới gần", () => {
    const sc = doc("BM021");
    expect(sc.signs).toEqual([]);
    const tr = sc.variants.right.tracks;
    const dung = tr.p.filter((q) => q[4] === 0);
    expect(dung.length).toBeGreaterThan(8);
    const vaoDuong = tr.p.find((q) => q[2] + 0.95 > -3.75)!; // mũi xe qua mép đường
    for (const id of ["h", "x2"]) {
      const o = tr[id].find((q) => q[0] >= vaoDuong[0])!;
      const quaHem = o[1] - 2.25 > 2; // đuôi ô tô đã qua hẳn miệng hẻm
      const conXa = o[1] + 2.25 < -40;
      expect(quaHem || conXa, `${id} lúc xe máy vào đường t=${vaoDuong[0]}`).toBe(true);
    }
    expect(tr.p[tr.p.length - 1][3]).toBeCloseTo(Math.PI, 1); // rẽ trái, đi về tây
  });

  it("BM022: ô tô đến từ BÊN PHẢI xe máy (Điều 22 khoản 2); biển W.205a đặt bên phải chiều đi; Nên làm xe máy nhường", () => {
    const sc = doc("BM022");
    for (const v of ["wrong", "right"] as const) {
      const p0 = sc.variants[v].tracks.p[0];
      const h0 = sc.variants[v].tracks.h[0];
      // bên phải của hướng đi p: tích có hướng âm
      expect(Math.cos(p0[3]) * (h0[2] - p0[2]) - Math.sin(p0[3]) * (h0[1] - p0[1])).toBeLessThan(0);
    }
    for (const s of sc.signs) {
      expect(s.code).toBe("W.205a");
      // bên phải chiều đi `facing`
      expect(Math.cos(s.facing ?? 0) * s.y - Math.sin(s.facing ?? 0) * s.x).toBeLessThan(-3);
    }
    const tr = sc.variants.right.tracks;
    const dung = tr.p.filter((q) => q[4] === 0);
    expect(dung.length).toBeGreaterThan(4);
    for (const q of dung) expect(q[2] + 0.95).toBeLessThan(-3); // dừng trước mép đường ngang
    const di = tr.p.find((q) => q[0] > dung[0][0] && q[4] > 0.3)!;
    const h = tr.h.find((q) => q[0] >= di[0])!;
    expect(h[1] + 2.25).toBeLessThan(tr.p[0][1]); // ô tô đã qua khỏi làn xe máy
  });

  it("BM025: ô tô phía trước cùng chiều chờ rẽ trái vì dòng xe ngược chiều; Đừng làm bám theo ô tô rẽ luôn, Nên làm lên mép giao lộ nhìn lại, nhường xe đi thẳng", () => {
    const sc = doc("BM025");
    const luc = (tr: number[][], t: number) => tr.find((q) => q[0] >= t)!;
    for (const v of ["wrong", "right"] as const) {
      const V = sc.variants[v];
      const tr = V.tracks;
      expect(tr.p[0][2]).toBeLessThan(-3.5); // bạn bắt đầu ở làn phải
      const truocRe = tr.p.find((q) => q[1] > -14)!;
      expect(truocRe[2]).toBeGreaterThan(-3.5); // đã chuyển sang làn trái trước khi rẽ
      expect(truocRe[2]).toBeLessThan(0);
      expect(V.xiNhan!.p[0][0]).toBeLessThan(tr.p.find((q) => q[2] > -5)![0]);
      // ô tô cùng chiều với bạn (về đông), làn trái, phía trước bạn, đứng chờ ở mép giao lộ
      expect(tr.o[0][2]).toBeCloseTo(-1.75, 1);
      expect(Math.abs(tr.o[0][3])).toBeLessThan(0.05);
      expect(tr.o[0][1] + 2.4).toBeLessThan(-3.5); // mũi xe chưa lấn vào giao lộ
      expect(tr.o[0][1]).toBeGreaterThan(tr.p[0][1]);
      expect(tr.o[tr.o.length - 1][3]).toBeCloseTo(Math.PI / 2, 1); // ô tô rẽ trái về bắc
      for (const id of ["h", "h2", "c2"]) expect(tr[id][0][2]).toBeCloseTo(5.25, 1); // xe máy ngược chiều làn phải
      for (const id of ["c1", "c3"]) expect(tr[id][0][2]).toBeCloseTo(1.75, 1); // ô tô ngược chiều làn trái
      // ô tô chỉ lăn bánh sau khi bạn đã dừng phía sau nó và xe cuối của dòng ngược chiều (c3) đã qua
      const oDi = tr.o.find((q) => q[4] > 0.1)!;
      const go = V.events.filter((e) => e.type === "go" && e.by === "o");
      expect(go.length).toBe(1);
      const pDung = V.events.find((e) => e.type === "wait" && e.by === "p")!;
      expect(oDi[0] - (pDung.t as number)).toBeGreaterThan(1.5);
      expect(luc(tr.c3, oDi[0])[1]).toBeLessThan(-6);
    }
    // Đừng làm: bám theo ô tô (đi chưa tới 1 s sau ô tô) → va xe máy đi thẳng
    const sai = sc.variants.wrong;
    const goP = sai.events.find((e) => e.type === "go" && e.by === "p")!.t as number;
    const goO = sai.events.find((e) => e.type === "go" && e.by === "o")!.t as number;
    expect(goP - goO).toBeLessThan(1);
    expect(sai.outcome.with_).toBe("h");
    // Nên làm: dừng lần hai ở mép giao lộ; chỉ rẽ khi h và h2 đã qua mũi xe bạn
    const dung = sc.variants.right;
    const tDi = dung.events.find((e) => e.type === "go" && e.by === "p")!.t as number;
    expect(dung.events.filter((e) => e.type === "wait" && e.by === "p").length).toBe(2);
    const pDi = luc(dung.tracks.p, tDi);
    for (const id of ["h", "h2"]) expect(luc(dung.tracks[id], tDi)[1]).toBeLessThan(pDi[1]);
  });
});

describe("nhóm 6 – che khuất do xe buýt / xe đưa đón", () => {
  type Q = [number, number];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v6 = vocab as Vocab;
  const hop = (x: number, y: number, h: number, a0: number, a1: number, b: number): Q[] =>
    (
      [
        [a1, b],
        [a1, -b],
        [a0, -b],
        [a0, b],
      ] as Q[]
    ).map((q) => toWorld({ x, y, h, v: 0 }, q));
  const than = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v6.vehicles[a.type];
    return hop(p.x, p.y, p.h, -d.L / 2, d.L / 2, d.W / 2);
  };
  const chong = (A: Q[], B: Q[]) => {
    for (const P of [A, B])
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[(i + 1) % P.length];
        const nx = y1 - y2;
        const ny = x2 - x1;
        const a = A.map(([x, y]) => x * nx + y * ny);
        const b = B.map(([x, y]) => x * nx + y * ny);
        if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
      }
    return true;
  };
  const deLen = (poly: Q[], vung: Q[]) => {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      for (let k = 0; k <= 20; k++) if (pointInPoly([x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20], vung)) return true;
    }
    return false;
  };
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.1) + 1 }, (_, i) => i * 0.1);
  const IDS = ["BM027", "BM028", "BM029", "BM030"];
  const laNguoi = (sc: Scene, id: string) => v6.vehicles[sc.actors.find((a) => a.id === id)!.type].kind === "person";
  const luc = (tr: number[][], t: number) => tr.find((q) => q[0] >= t - 1e-9) ?? tr[tr.length - 1];

  it("không xe nào leo vỉa hè; không xe / người nào xuyên nhà, tường rào", { timeout: 30000 }, () => {
    for (const id of IDS) {
      const sc = doc(id);
      const he = sc.ground.filter((g) => g.kind === "sidewalk").map((g) => g.poly as Q[]);
      const nha = sc.objects
        .filter((o) => o.kind === "building" || o.kind === "wall")
        .map((o) => ({ x: o.x, y: o.y, r: Math.hypot(o.l, o.w) / 2, P: hop(o.x, o.y, o.rot, -o.l / 2, o.l / 2, o.w / 2) }));
      const loi: string[] = [];
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors)
          for (const t of dsT(sc.variants[v].duration)) {
            const P = than(sc, v, a.id, t);
            const [cx, cy] = P[0];
            if (!laNguoi(sc, a.id) && he.some((g) => deLen(P, g))) loi.push(`${id} ${v} ${a.id} vỉa hè t=${t.toFixed(1)}`);
            if (nha.some((n) => Math.hypot(n.x - cx, n.y - cy) < n.r + 6 && chong(P, n.P))) loi.push(`${id} ${v} ${a.id} xuyên nhà t=${t.toFixed(1)}`);
          }
      expect(loi).toEqual([]);
    }
  });

  it("Đừng làm va chạm đúng lúc thân chạm nhau, không còn sự kiện sau va chạm; Nên làm không ai chạm nhau", () => {
    for (const id of IDS) {
      const sc = doc(id);
      const w = sc.variants.wrong;
      const va = w.events.find((e) => e.type === "collision")!;
      expect(va, id).toBeDefined();
      expect((va.kmh as number) >= 10, `${id} va ${va.kmh} km/h`).toBe(true);
      expect(
        w.events.every((e) => e.t <= va.t),
        `${id} sự kiện sau va chạm`,
      ).toBe(true);
      expect(
        [0, 0.1, 0.2, 0.3].some((d) => chong(than(sc, "wrong", va.a!, va.t + d), than(sc, "wrong", va.b!, va.t + d))),
        `${id} chạm`,
      ).toBe(true);
      expect(chong(than(sc, "wrong", va.a!, va.t - 0.3), than(sc, "wrong", va.b!, va.t - 0.3)), `${id} chạm sớm`).toBe(false);
      const ids = sc.actors.map((a) => a.id);
      for (const t of dsT(sc.variants.right.duration))
        for (let i = 0; i < ids.length; i++)
          for (let j = i + 1; j < ids.length; j++) {
            const an = (k: string) => sc.actors.find((a) => a.id === k)!.hien?.right;
            const hienLuc = (k: string) => !an(k) || (t >= an(k)![0] && t <= an(k)![1]);
            if (!hienLuc(ids[i]) || !hienLuc(ids[j])) continue; // khách còn trong xe
            expect(chong(than(sc, "right", ids[i], t), than(sc, "right", ids[j], t)), `${id} Nên làm ${ids[i]}–${ids[j]} t=${t.toFixed(1)}`).toBe(false);
          }
    }
  });

  it("người đi bộ bị thân xe che: hai bên chỉ thấy nhau dưới 1,5 s trước va chạm (BM027, BM028, BM030)", () => {
    for (const id of ["BM027", "BM028", "BM030"]) {
      const w = doc(id).variants.wrong;
      const va = w.events.find((e) => e.type === "collision")!;
      const thay = w.events.filter((e) => e.type === "seen");
      expect(thay.length, id).toBeGreaterThanOrEqual(2);
      for (const e of thay) expect(va.t - e.t, `${id} thấy lúc ${e.t}`).toBeLessThan(1.5);
    }
  });

  it("BM027: xe buýt đưa đón ở trạm (I.434a), trường ở bên kia đường, đường phố đủ làn, biển W.225, vạch người đi bộ + I.423a trước cổng; Đừng làm em ra sau đuôi xe, ô tô ngược chiều tới từ phía đầu xe; Nên làm qua trên vạch sau khi xe đi và ô tô qua", () => {
    const sc = doc("BM027");
    expect(sc.signs.map((s) => s.code)).toEqual(["I.434a", "W.225", "W.225", "I.423a", "I.423a"]);
    expect(sc.actors.find((a) => a.id === "bus")!.type).toBe("xe_buyt"); // mẫu xe buýt có sẵn
    expect(sc.objects.some((o) => o.kind === "bus_shelter")).toBe(true);
    expect(sc.objects.find((o) => o.label === "Trường học")!.y).toBeGreaterThan(6); // trường ở bên kia đường so với xe đưa đón
    expect(sc.actors.map((a) => a.id).sort()).toEqual(["bus", "h", "p"]); // không thêm xe nào khác
    const nhua = sc.ground.find((g) => g.kind !== "sidewalk")!.poly as Q[];
    expect(Math.max(...nhua.map((p) => p[1])) - Math.min(...nhua.map((p) => p[1]))).toBeGreaterThanOrEqual(12);
    const zebra = sc.markings.find((m) => m.style === "zebra")!;
    expect(zebra).toBeDefined();
    const xz = zebra.pts[0][0];
    const w = sc.variants.wrong.tracks;
    const bus0 = w.bus[w.bus.length - 1]; // xe buýt đã dừng ở trạm (Đừng làm: đứng đó tới hết)
    expect(w.bus[0][1]).toBeLessThan(bus0[1] - 30); // mở đầu: xe buýt chạy tới trạm
    expect(sc.camera?.theo?.id).toBe("bus");
    expect(bus0[1] + 5.5).toBeLessThan(xz - 2); // xe buýt không đỗ trên vạch
    const tXuong = sc.actors.find((a) => a.id === "p")!.hien!.wrong![0];
    expect(luc(w.bus, tXuong - 1)[4]).toBe(0); // xe đã dừng hẳn trước khi em xuống
    expect(Math.abs(luc(w.p, tXuong)[1] - (bus0[1] - 0.5))).toBeLessThan(0.1); // bước xuống ở cửa giữa xe buýt
    const xuong = w.p.find((q) => q[0] > tXuong + 0.5 && q[2] > -6)!;
    expect(xuong[1]).toBeLessThan(bus0[1] - 5.5); // xuống đường sau đuôi xe
    expect(w.h[0][3]).toBeCloseTo(Math.PI, 1); // ô tô về tây – tới từ phía đầu xe đưa đón
    expect(w.h[0][1]).toBeGreaterThan(bus0[1] + 5.5);
    const r = sc.variants.right.tracks;
    const di = sc.variants.right.events.find((e) => e.type === "go" && e.by === "p")!.t;
    expect(luc(r.bus, di)[1] - 5.5).toBeGreaterThan(xz + 2); // xe buýt đã đi khỏi vạch
    expect(luc(r.h, di)[1] + 2.25).toBeLessThan(xz - 2); // ô tô đã qua vạch
    for (const q of r.p) if (q[0] > tXuong + 0.5 && q[0] < di) expect(q[2]).toBeLessThan(-6); // chờ trên vỉa hè
    for (const q of r.p) if (q[0] > tXuong + 0.5 && q[2] > -6 && q[2] < 6) expect(Math.abs(q[1] - xz)).toBeLessThan(2); // qua đường trên vạch
    expect(r.p[r.p.length - 1][2]).toBeGreaterThan(9.3); // vào qua cổng trường
  });

  it("BM028, BM030: xe buýt chạy tới, xi nhan phải vào bến, dừng hẳn ≥ 1,5 s khách mới xuống; xe buýt không chạm xe nào", () => {
    for (const id of ["BM028", "BM030"]) {
      const sc = doc(id);
      const khach = sc.actors.find((x) => x.id === "h")!.hien!;
      for (const v of ["wrong", "right"] as const) {
        const V = sc.variants[v];
        expect(V.tracks.bus[0][4], id).toBeGreaterThan(5);
        expect(V.tracks.bus[0][2], id).toBeCloseTo(-1.75, 1);
        const [a, b, huong] = V.xiNhan!.bus[0];
        expect(huong).toBe(-1);
        expect(a).toBeLessThan(1);
        expect(luc(V.tracks.bus, b)[4]).toBe(0);
        expect(V.tracks.bus.filter((q) => q[0] >= a && q[0] < b - 1).every((q) => q[4] > 0)).toBe(true);
        expect(khach[v]![0] - b, id).toBeGreaterThanOrEqual(1.5);
        const va = V.events.find((e) => e.type === "collision")?.t ?? V.duration;
        for (const k of Object.keys(V.tracks))
          if (k !== "bus" && k !== "h")
            for (const t of dsT(va)) expect(chong(than(sc, v, "bus", t), than(sc, v, k, t)), `${id} ${v} bus–${k} t=${t.toFixed(1)}`).toBe(false);
      }
    }
  });

  it("BM028: xe buýt vào bến (I.434a); vượt bên trái; Nên làm tới đuôi xe buýt chỉ còn ≤ 4,6 m/s, cách hông xe ≥ 0,9 m", () => {
    const sc = doc("BM028");
    expect(sc.signs.map((s) => s.code)).toEqual(["I.434a"]);
    expect(sc.camera?.theo?.id).toBe("bus"); // mở đầu Toàn cảnh đi theo xe buýt vào bến
    for (const v of ["wrong", "right"] as const) {
      const tr = sc.variants[v].tracks;
      const bus = tr.bus[tr.bus.length - 1];
      const ngang = tr.p.filter((q) => q[1] > bus[1] - 5.5 && q[1] < bus[1] + 5.5);
      for (const q of ngang) expect(q[2] - 0.35).toBeGreaterThan(bus[2] + 1.25); // bên trái xe buýt
    }
    const r = sc.variants.right.tracks;
    const bus = r.bus[r.bus.length - 1];
    const duoi = r.p.find((q) => q[1] + 0.95 >= bus[1] - 5.5)!;
    expect(duoi[4]).toBeLessThanOrEqual(4.6);
    expect(duoi[2] - 0.35 - (bus[2] + 1.25)).toBeGreaterThanOrEqual(0.89);
  });

  it("BM029: bạn ở ghế tài xế xe buýt; Đừng làm lăn bánh chỉ 1 s sau xi nhan; Nên làm chờ xe máy qua đầu xe mới rời bến", () => {
    const sc = doc("BM029");
    expect(sc.actors.find((a) => a.id === "p")!.type).toBe("xe_buyt");
    const w = sc.variants.wrong;
    const r = sc.variants.right;
    for (const V of [w, r]) {
      // mở đầu: xe buýt chạy tới ở làn ô tô, xi nhan phải từ lúc tấp vào tới khi dừng hẳn ở trạm
      expect(V.tracks.p[0][4]).toBeGreaterThan(5);
      expect(V.tracks.p[0][2]).toBeCloseTo(-1.75, 1);
      const [a, b, huong] = V.xiNhan!.p[0];
      expect(huong).toBe(-1);
      expect(a).toBeLessThan(1);
      expect(luc(V.tracks.p, b)[4]).toBe(0);
      expect(V.tracks.p.filter((q) => q[0] >= a && q[0] < b - 1).every((q) => q[4] > 0)).toBe(true);
    }
    const xnTraiW = w.xiNhan!.p[1];
    const goW = w.events.find((e) => e.type === "go" && e.by === "p")!.t;
    expect(goW - xnTraiW[0]).toBeLessThanOrEqual(1);
    const xnTrai = r.xiNhan!.p[1];
    expect(xnTrai[2]).toBe(1);
    const goR = r.events.find((e) => e.type === "go" && e.by === "p")!.t;
    expect(goR - xnTrai[0]).toBeGreaterThanOrEqual(3);
    const dau = luc(r.tracks.p, goR)[1] + 5.5;
    const h = luc(r.tracks.h, goR);
    expect(h[1] - 0.95).toBeGreaterThan(dau); // đuôi xe máy đã qua đầu xe buýt
    // xi nhan trái giữ tới khi xe buýt đã nhập hẳn làn ô tô, cảnh còn chạy tiếp sau khi tắt đèn
    expect(luc(r.tracks.p, xnTrai[1])[2]).toBeGreaterThan(-1.75 - 0.06);
    expect(r.duration - xnTrai[1]).toBeGreaterThanOrEqual(1.5);
  });

  it("BM030: Đừng làm chen vào khe giữa xe buýt và bó vỉa; Nên làm chờ sau đuôi xe buýt rồi xi nhan trái vượt bên trái", () => {
    const sc = doc("BM030");
    for (const V of [sc.variants.wrong, sc.variants.right]) {
      // mở đầu: xe buýt chạy tới ở làn ô tô, xi nhan phải tấp vào bến, dừng hẳn ≥ 1,5 s trước khi khách xuống
      expect(V.tracks.bus[0][4]).toBeGreaterThan(5);
      expect(V.tracks.bus[0][2]).toBeCloseTo(-1.75, 1);
      const [a, b, huong] = V.xiNhan!.bus[0];
      expect(huong).toBe(-1);
      expect(a).toBeLessThan(1);
      expect(luc(V.tracks.bus, b)[4]).toBe(0);
      expect(sc.actors.find((x) => x.id === "h")!.hien!.wrong![0] - b).toBeGreaterThanOrEqual(1.5);
    }
    const b = sc.variants.wrong.tracks.bus[sc.variants.wrong.tracks.bus.length - 1];
    const w = sc.variants.wrong.tracks.p.filter((q) => q[1] > b[1] - 5.5 && q[1] < b[1] + 5.5);
    expect(w.length).toBeGreaterThan(0);
    for (const q of w) expect(q[2]).toBeLessThan(b[2] - 1.25); // bên phải xe buýt
    const r = sc.variants.right;
    const ngang = r.tracks.p.filter((q) => q[1] > b[1] - 5.5 && q[1] < b[1] + 5.5);
    for (const q of ngang) expect(q[2] - 0.35).toBeGreaterThan(b[2] + 1.25); // bên trái xe buýt
    const di = r.events.find((e) => e.type === "go" && e.by === "p")!.t;
    expect(luc(r.tracks.h, di)[2]).toBeLessThan(-6); // khách đã lên vỉa hè
    expect(r.xiNhan!.p[0][2]).toBe(1);
    expect(r.xiNhan!.p[0][0]).toBeLessThan(di);
  });
});

describe("nhóm 7 – chuyển hướng, quay đầu (động học xe thật)", () => {
  type Q = [number, number];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v7 = vocab as Vocab;
  const hop = (p: { x: number; y: number; h: number }, a0: number, a1: number, b: number): Q[] =>
    (
      [
        [a1, b],
        [a1, -b],
        [a0, -b],
        [a0, b],
      ] as Q[]
    ).map((q) => toWorld({ ...p, v: 0 }, q));
  /** Thân xe lúc t: đầu xe (+ rơ-moóc nếu có). */
  const than = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[][] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v7.vehicles[a.type];
    const ra = [hop(p, -d.L / 2, d.L / 2, d.W / 2)];
    const kr = khungRoMooc(d.trailer, p);
    if (d.trailer && kr) ra.push(hop(kr, -d.trailer.L, 0, d.trailer.W / 2));
    return ra;
  };
  const chong = (A: Q[], B: Q[]) => {
    for (const P of [A, B])
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[(i + 1) % P.length];
        const nx = y1 - y2;
        const ny = x2 - x1;
        const a = A.map(([x, y]) => x * nx + y * ny);
        const b = B.map(([x, y]) => x * nx + y * ny);
        if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
      }
    return true;
  };
  const deLen = (poly: Q[], vung: Q[]) => {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      for (let k = 0; k <= 20; k++) if (pointInPoly([x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20], vung)) return true;
    }
    return false;
  };
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.1) + 1 }, (_, i) => i * 0.1);
  const IDS = ["BM031", "BM032", "BM033", "BM034"];

  it("không xe nào leo vỉa hè, cỏ, dải phân cách; không xuyên nhà, tường rào (kể cả rơ-moóc lúc rẽ)", { timeout: 60000 }, () => {
    const loi: string[] = [];
    for (const id of IDS) {
      const sc = doc(id);
      const cam = sc.ground.filter((g) => g.kind === "sidewalk" || g.kind === "grass" || g.kind === "island").map((g) => g.poly as Q[]);
      const nha = sc.objects
        .filter((o) => o.kind === "building" || o.kind === "wall")
        .map((o) => ({ x: o.x, y: o.y, r: Math.hypot(o.l, o.w) / 2, P: hop({ x: o.x, y: o.y, h: o.rot }, -o.l / 2, o.l / 2, o.w / 2) }));
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors)
          for (const t of dsT(sc.variants[v].duration))
            for (const P of than(sc, v, a.id, t)) {
              if (cam.some((g) => deLen(P, g))) loi.push(`${id} ${v} ${a.id} lên lề/dải phân cách t=${t.toFixed(1)}`);
              const [cx, cy] = P[0];
              if (nha.some((n) => Math.hypot(n.x - cx, n.y - cy) < n.r + 20 && chong(P, n.P))) loi.push(`${id} ${v} ${a.id} xuyên nhà t=${t.toFixed(1)}`);
            }
    }
    expect(loi).toEqual([]);
  });

  it("mọi xe luôn ở trên đoạn đường đã dựng (không xuất phát ngoài mép bản đồ – Toàn cảnh thấy toàn cỏ)", () => {
    for (const id of IDS) {
      const sc = doc(id);
      const nen = sc.ground.filter((g) => g.kind === "asphalt" || g.kind === "concrete").map((g) => g.poly as Q[]);
      for (const v of ["wrong", "right"] as const)
        for (const [ai, tr] of Object.entries(sc.variants[v].tracks))
          for (const q of tr)
            expect(
              nen.some((g) => pointInPoly([q[1], q[2]], g)),
              `${id} ${v} ${ai} t=${q[0]} (${q[1]}, ${q[2]})`,
            ).toBe(true);
    }
  });

  it("Đừng làm va chạm đúng lúc thân chạm nhau, không có sự kiện sau va chạm; Nên làm không ai chạm nhau", () => {
    for (const id of IDS) {
      const sc = doc(id);
      const ev = sc.variants.wrong.events;
      const va = ev.find((e) => e.type === "collision")!;
      expect(va, id).toBeDefined();
      expect(
        ev.every((e) => e.t <= va.t + 1e-9),
        `${id} sự kiện sau va chạm`,
      ).toBe(true);
      const cham = (t: number) => {
        const A = than(sc, "wrong", va.a!, t);
        const B = than(sc, "wrong", va.b!, t);
        return A.some((P) => B.some((R) => chong(P, R)));
      };
      expect(
        [0, 0.1, 0.2, 0.3].some((d) => cham(va.t + d)),
        `${id} chạm lúc ${va.t}`,
      ).toBe(true);
      expect(cham(va.t - 0.3), `${id} chạm sớm`).toBe(false);
      for (const t of dsT(sc.variants.right.duration)) {
        const A = than(sc, "right", "p", t);
        const B = than(sc, "right", "h", t);
        expect(
          A.some((P) => B.some((R) => chong(P, R))),
          `${id} Nên làm t=${t.toFixed(1)}`,
        ).toBe(false);
      }
      // Nên làm: xe máy dừng chờ rồi mới đi; xe lớn bật xi nhan trước khi chuyển hướng
      const rv = sc.variants.right.events;
      expect(rv.some((e) => e.type === "wait" && e.by === "p")).toBe(true);
      expect(rv.some((e) => e.type === "go" && e.by === "p")).toBe(true);
      expect(sc.variants.right.xiNhan?.h?.[0][0], `${id} xi nhan muộn`).toBeLessThan(va.t - 5);
    }
  });

  it("BM031, BM034 container: rơ-moóc gập theo khớp nối, đuôi rơ-moóc cắt vào trong cua; xi nhan phải", () => {
    for (const id of ["BM031", "BM034"]) {
      const sc = doc(id);
      const tr = sc.variants.right.tracks.h;
      expect(tr.every((q) => q.length === 6)).toBe(true);
      const gap = Math.max(...tr.map((q) => Math.abs(q[3] - (q[5] as number))));
      expect(gap, id).toBeGreaterThan(0.5);
      expect(gap, id).toBeLessThan(1.6);
      expect(sc.variants.right.xiNhan?.h?.[0][2]).toBe(-1);
      // va chạm với rơ-moóc, không phải đầu kéo
      const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
      const h = sc.actors.find((a) => a.id === "h")!;
      const p = poseOf(sc, "wrong", h, va.t + 0.3);
      const d = v7.vehicles[h.type];
      const dau = hop(p, -d.L / 2, d.L / 2, d.W / 2);
      const xm = than(sc, "wrong", "p", va.t + 0.3)[0];
      expect(chong(dau, xm), `${id} đâm vào đầu kéo`).toBe(false);
    }
    // BM031: đầu kéo mở cua sang trái trước khi rẽ phải (lấn sang trái so với làn ban đầu)
    const b31 = doc("BM031").variants.right.tracks.h;
    expect(Math.max(...b31.map((q) => q[2])) - b31[0][2]).toBeGreaterThan(1.2);
  });

  it("BM032 dải phân cách có chỗ mở; xe tải quay đầu từ làn trong cùng qua chỗ mở, sang chiều ngược lại", () => {
    const sc = doc("BM032");
    expect(sc.ground.some((g) => g.kind === "island")).toBe(true);
    const tr = sc.variants.right.tracks.h;
    expect(tr[0][2]).toBeLessThan(0);
    expect(tr[0][2]).toBeGreaterThan(-3.6);
    const cuoi = tr[tr.length - 1];
    expect(cuoi[2]).toBeGreaterThan(0);
    expect(Math.cos(cuoi[3])).toBeLessThan(-0.95);
    expect(sc.variants.right.xiNhan?.h?.[0][2]).toBe(1);
  });

  it("BM033 ô tô quay đầu nhiều nhịp trên phố hẹp: có lùi, xong đi chiều ngược lại", () => {
    const sc = doc("BM033");
    const h = sc.actors.find((a) => a.id === "h")!;
    const tr = sc.variants.right.tracks.h;
    expect(tr.some((q) => dangLui(sc, "right", h, q[0]))).toBe(true);
    const cuoi = tr[tr.length - 1];
    expect(Math.cos(cuoi[3])).toBeLessThan(-0.95);
    expect(cuoi[2]).toBeGreaterThan(0);
  });
});

describe("nhóm 8 – địa hình và công trình (đèo, đỉnh dốc cầu, gầm cầu vượt)", () => {
  type Q = [number, number];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const v8 = vocab as Vocab;
  const hop = (p: { x: number; y: number; h: number }, a0: number, a1: number, b: number): Q[] =>
    (
      [
        [a1, b],
        [a1, -b],
        [a0, -b],
        [a0, b],
      ] as Q[]
    ).map((q) => toWorld({ ...p, v: 0 }, q));
  const than = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const d = v8.vehicles[a.type];
    // kiện hàng rộng 1,4 m là phần rộng nhất của xe máy chở hàng (BM050)
    return hop(p, -d.L / 2, d.L / 2, a.trangBi?.loai === "hang_cong_kenh" && trangBiConLoi(a, variant, t) ? 0.7 : d.W / 2);
  };
  const chong = (A: Q[], B: Q[]) => {
    for (const P of [A, B])
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[(i + 1) % P.length];
        const nx = y1 - y2;
        const ny = x2 - x1;
        const a = A.map(([x, y]) => x * nx + y * ny);
        const b = B.map(([x, y]) => x * nx + y * ny);
        if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
      }
    return true;
  };
  const deLen = (poly: Q[], vung: Q[]) => {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      for (let k = 0; k <= 20; k++) if (pointInPoly([x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20], vung)) return true;
    }
    return false;
  };
  const dsT = (het: number) => Array.from({ length: Math.floor(het / 0.1) + 1 }, (_, i) => i * 0.1);
  const IDS = ["BM036", "BM037", "BM040"];
  // nhóm 10 (cấu tạo phương tiện và trang bị) dùng chung các kiểm tra hình học
  const IDS10 = ["BM046", "BM048", "BM049", "BM050"];
  const IDS11 = ["BM052", "BM053", "BM055"];
  const IDS12 = ["BM056", "BM057", "BM058", "BM059", "BM060"];
  const IDS13 = ["BM061", "BM062", "BM063", "BM064", "BM065"];
  const IDS14 = ["BM067", "BM068", "BM069"]; // BM070 đi trên sông, có kiểm tra riêng
  const IDS15 = ["BM071", "BM072", "BM074"];
  const IDS16 = ["BM076", "BM077", "BM078", "BM080"];
  const IDS18 = ["BM086", "BM088", "BM089", "BM090"];
  const IDS17 = ["BM081", "BM082", "BM084", "BM085"];
  const IDS19 = ["BM091", "BM093", "BM094", "BM095"];
  const IDS20 = ["BM096", "BM097", "BM098", "BM100"];
  const IDS21 = ["BM101", "BM103", "BM105"];
  const IDS22 = ["BM106", "BM107", "BM108", "BM109"];
  const IDS23 = ["BM111", "BM113", "BM114"];
  const IDS24 = ["BM117", "BM120"];
  const IDS25 = ["BM121", "BM122", "BM123", "BM125"];
  const IDS26 = ["BM126", "BM127", "BM128"];
  const TAT_CA = [
    ...IDS,
    ...IDS10,
    ...IDS11,
    ...IDS12,
    ...IDS13,
    ...IDS14,
    ...IDS15,
    ...IDS16,
    ...IDS17,
    ...IDS18,
    ...IDS19,
    ...IDS20,
    ...IDS21,
    ...IDS22,
    ...IDS23,
    ...IDS24,
    ...IDS25,
    ...IDS26,
  ];
  /** Vỉa hè hạ thấp (z < 0) trước cổng trường: xe máy được lên xuống chỗ đỗ. */
  const heHaThap = (g: Scene["ground"][number]) => g.kind === "sidewalk" && g.z < 0;
  const laNguoi = (type: string) => type.startsWith("nguoi") || type.startsWith("hoc_sinh") || type === "tre_em" || type === "cong_nhan" || type === "trau_bo";
  /** Máy gặt, máy kéo được đi trên lối đất ra ruộng (BM091). */
  const mayRuong = (type: string) => type === "may_gat" || type === "may_keo";
  /** Vật cứng: vách núi, đồi, trụ cầu, bồn cây, hộ lan, nhà – hộp hoặc đa giác (trụ nằm dưới mặt cầu thì xe đi bên trên, bỏ qua). */
  const vatCung = (sc: Scene): Q[][] =>
    sc.objects
      .filter((o) => ["cliff", "mound", "pillar", "hedge", "guardrail", "building", "wall", "tunnel_wall"].includes(o.kind))
      .filter((o) => !((o.z0 ?? 0) < 0)) // kè bờ sông thấp hơn mặt đường
      .filter((o) => !sc.ground.some((g) => g.doc && pointInPoly([o.x, o.y], g.poly as Q[])))
      .map((o) => (o.shape === "poly" && o.poly ? (o.poly as Q[]) : hop({ x: o.x, y: o.y, h: o.rot }, -o.l / 2, o.l / 2, o.w / 2)));

  it("không xe nào lên lề, dải phân cách, xuống sông; không đâm vách núi, trụ cầu, bồn cây, hộ lan, nhà", { timeout: 60000 }, () => {
    const loi: string[] = [];
    for (const id of TAT_CA) {
      const sc = doc(id);
      const vungCam = sc.ground.filter((g) => ["sidewalk", "grass", "island", "water", "dirt"].includes(g.kind) && !g.doc && !heHaThap(g));
      const ran = vatCung(sc);
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors.filter((x) => !laNguoi(x.type) && !["ho_sut", "da_roi", "dat_lo"].includes(x.type)))
          for (const t of dsT(sc.variants[v].duration)) {
            const P = than(sc, v, a.id, t);
            // trên cầu (nền doc) thì sông bên dưới không tính
            const tren = (q: Q, dk: (g: Scene["ground"][number]) => boolean) => sc.ground.some((g) => dk(g) && pointInPoly(q, g.poly as Q[]));
            const nenDoc = (g: Scene["ground"][number]) => !!g.doc && ["asphalt", "concrete", "deck"].includes(g.kind);
            // xe dài có thể nằm vắt từ bờ qua cầu dẫn sang phà (BM067, BM069)
            const trenCau = P.some((q) => tren(q, nenDoc)) && P.every((q) => tren(q, (g) => nenDoc(g) || ["asphalt", "concrete", "parking"].includes(g.kind)));
            const cam = vungCam.filter((g) => !(g.kind === "dirt" && mayRuong(a.type)));
            if (!trenCau && cam.some((g) => deLen(P, g.poly as Q[]))) loi.push(`${id} ${v} ${a.id} ra khỏi mặt đường t=${t.toFixed(1)}`);
            if (ran.some((R) => chong(P, R) && (R.length === 4 || deLen(P, R)))) loi.push(`${id} ${v} ${a.id} đâm vật t=${t.toFixed(1)}`);
          }
    }
    expect(loi).toEqual([]);
  });

  it("mọi xe luôn ở trên mặt đường đã dựng", () => {
    for (const id of TAT_CA) {
      const sc = doc(id);
      const nenXe = (type: string) =>
        sc.ground
          .filter(
            (g) =>
              (laTau(type) ? g.kind === "rail_bed" : ["asphalt", "concrete", "parking", "deck"].includes(g.kind)) ||
              heHaThap(g) ||
              (g.kind === "dirt" && mayRuong(type)),
          )
          .map((g) => g.poly as Q[]);
      for (const v of ["wrong", "right"] as const)
        for (const [ai, tr, nen] of Object.entries(sc.variants[v].tracks)
          .map(([k, tr]) => [k, tr, sc.actors.find((a) => a.id === k)!.type] as const)
          .filter(([, , type]) => !laNguoi(type))
          .map(([k, tr, type]) => [k, tr, nenXe(type)] as const))
          for (const q of tr)
            expect(
              // tàu còn ở ngoài đoạn đường ray đã dựng thì chưa hiện
              (laTau(sc.actors.find((x) => x.id === ai)!.type) && Math.abs(q[1]) > 111) || nen.some((g) => pointInPoly([q[1], q[2]], g)),
              `${id} ${v} ${ai} t=${q[0]} (${q[1]}, ${q[2]})`,
            ).toBe(true);
    }
  });

  /** Thân xe kèm rơ-moóc nếu có (BM123: rơ-moóc lùi trúng Bạn). */
  const thanCa = (sc: Scene, variant: "wrong" | "right", id: string, t: number): Q[][] => {
    const a = sc.actors.find((x) => x.id === id)!;
    const p = poseOf(sc, variant, a, t);
    const tl = v8.vehicles[a.type].trailer;
    const kr = khungRoMooc(tl, p);
    return [than(sc, variant, id, t), ...(tl && kr ? [hop(kr, -tl.L, 0, tl.W / 2)] : [])];
  };
  const chongCa = (A: Q[][], B: Q[][]) => A.some((x) => B.some((y) => chong(x, y)));

  it("Đừng làm va chạm đúng lúc thân chạm nhau, không có sự kiện sau va chạm; Nên làm không ai chạm nhau", () => {
    for (const id of TAT_CA) {
      const sc = doc(id);
      const ev = sc.variants.wrong.events;
      const va = ev.find((e) => e.type === "collision")!;
      if (sc.variants.wrong.outcome.suyt) {
        // suýt xảy ra (BM096): không có va chạm nào trong cả cảnh
        expect(va, id).toBeUndefined();
        for (const t of dsT(sc.variants.wrong.duration))
          for (const b of sc.actors)
            if (b.id !== "p") expect(chong(than(sc, "wrong", "p", t), than(sc, "wrong", b.id, t)), `${id} Đừng làm ${b.id} t=${t}`).toBe(false);
      } else {
        expect(va, id).toBeDefined();
        expect(ev.every((e) => e.t <= va.t + 1e-9)).toBe(true);
        const cham = (t: number) => chongCa(thanCa(sc, "wrong", va.a!, t), thanCa(sc, "wrong", va.b!, t));
        expect(
          [0, 0.1, 0.2, 0.3].some((d) => cham(va.t + d)),
          `${id} chạm lúc ${va.t}`,
        ).toBe(true);
        expect(cham(va.t - 0.3), `${id} chạm sớm`).toBe(false);
      }
      for (const t of dsT(sc.variants.right.duration))
        for (const a of sc.actors)
          if (a.id !== "p" && !a.taiXeCua && hienXe(sc, "right", a, t))
            expect(chongCa(thanCa(sc, "right", "p", t), thanCa(sc, "right", a.id, t)), `${id} Nên làm ${a.id} t=${t.toFixed(1)}`).toBe(false);
    }
  });

  it("BM036 cua tay áo: Đừng làm lấn sang làn trong (ngược chiều), Nên làm giữ làn ngoài, giảm tốc + bấm còi", () => {
    const sc = doc("BM036");
    const R = (q: number[]) => Math.hypot(q[1], q[2]);
    const trongCua = (q: number[]) => q[2] > 0;
    const sai = sc.variants.wrong.tracks.p.filter(trongCua);
    const dung = sc.variants.right.tracks.p.filter(trongCua);
    expect(Math.min(...sai.map(R))).toBeLessThan(27);
    expect(Math.min(...dung.map(R))).toBeGreaterThan(27.5);
    expect(Math.max(...dung.map((q) => q[4]))).toBeLessThanOrEqual(11.2);
    expect(Math.max(...dung.map((q) => q[4]))).toBeLessThan(7.5);
    expect(sc.variants.right.events.some((e) => e.type === "coi" && e.by === "p")).toBe(true);
    expect(chuSuKien(sc, { t: 1, type: "coi", by: "p" })).toContain("bấm còi");
  });

  it("BM037 đỉnh dốc cầu: có cao độ; Đừng làm vượt trong đoạn vạch liền gần đỉnh; Nên làm vượt ở đoạn vạch đứt, có xi nhan", () => {
    const sc = doc("BM037");
    expect(sc.terrain).toBeTruthy();
    expect(caoDo(sc, 0, 0)).toBeGreaterThan(3.5);
    expect(caoDo(sc, 0, 20)).toBe(0);
    expect(caoDo(sc, 80, 0)).toBe(0);
    const lien = sc.markings.filter((m) => m.style === "solid" && m.color === "yellow");
    const xLien = Math.max(...lien.flatMap((m) => m.pts.map((p) => p[0])));
    const lan = (tr: number[][]) => tr.filter((q) => q[2] > 0).map((q) => q[1]);
    const xSai = lan(sc.variants.wrong.tracks.p);
    const xDung = lan(sc.variants.right.tracks.p);
    expect(xSai.length).toBeGreaterThan(0);
    expect(Math.max(...xSai.map(Math.abs))).toBeLessThan(xLien);
    expect(Math.min(...xDung)).toBeGreaterThan(xLien);
    const xn = sc.variants.right.xiNhan!.p!;
    expect(xn.map((k) => k[2])).toEqual([1, -1]);
    // va chạm gần đỉnh cầu
    const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
    expect(Math.abs(va.x!)).toBeLessThan(20);
  });

  it("vùng đỏ là vùng mù của xe lớn / ô tô, không phải xe máy của bạn; BM037 có cả xe tải và ô tô, xe máy bám đuôi nằm trong vùng mù xe tải", () => {
    for (const id of IDS) {
      const sc = doc(id);
      for (const q of quanSat(sc)) expect(sc.actors.find((a) => a.id === q)!.type, `${id} ${q}`).not.toBe("xe_may");
    }
    const sc = doc("BM037");
    expect(quanSat(sc)).toEqual(["s", "h"]);
    expect(observerZones(sc, v8, "right", 2, "h")!.zones.length).toBeGreaterThan(0);
    const tVa = sc.variants.wrong.events.find((e) => e.type === "collision")!.t;
    expect(dsT(tVa).some((t) => trongVungKhuat(sc, v8, "wrong", t).some((x) => x.actor.id === "p"))).toBe(true);
  });

  it("BM040 dưới cầu vượt: rẽ trái qua khe (không quay đầu), Nên làm dừng hẳn ở mép khe chờ ô tô qua", () => {
    const sc = doc("BM040");
    expect(sc.objects.some((o) => o.kind === "cau_vuot" && (o.z0 ?? 0) > 5)).toBe(true);
    for (const v of ["wrong", "right"] as const) {
      const tr = sc.variants[v].tracks.p;
      // xuất phát đi về nam, kết thúc đi về đông (rẽ trái) – không quay đầu về bắc
      expect(Math.sin(tr[0][3])).toBeLessThan(-0.95);
      if (v === "right") expect(Math.cos(tr[tr.length - 1][3])).toBeGreaterThan(0.95);
      expect(Math.max(...tr.map((q) => Math.sin(q[3])))).toBeLessThan(0.1);
    }
    const ev = sc.variants.right.events;
    const cho = ev.filter((e) => e.type === "wait" && e.by === "p");
    expect(cho.length).toBe(2);
    const tCho = cho[1].t;
    const p = sc.actors.find((a) => a.id === "p")!;
    const h = sc.actors.find((a) => a.id === "h")!;
    const xp = poseOf(sc, "right", p, tCho + 0.3);
    expect(xp.v).toBeLessThan(0.05);
    expect(Math.abs(xp.y)).toBeLessThan(2.5);
    // lúc bạn đã dừng ở khe, ô tô vẫn chưa qua
    expect(poseOf(sc, "right", h, tCho).x).toBeLessThan(xp.x);
  });
});

describe("tư thế người lái xe hai bánh (nhóm 08)", () => {
  const sc = JSON.parse(readFileSync(resolve(__dirname, "../../data/diem-mu/scenes/BM040.json"), "utf8")) as Scene;
  const p = sc.actors.find((a) => a.id === "p")!;
  it("BM040 Nên làm: dừng ở vạch nhìn trái, dừng ở khe chống chân nhìn phải; đang chạy thì không", () => {
    const vach = tuTheNguoiLai(sc, "right", p, 7.6);
    expect(vach.chongChan).toBe(true);
    expect(vach.quayDau).toBeGreaterThan(1);
    const khe = tuTheNguoiLai(sc, "right", p, 13.6);
    expect(khe.chongChan).toBe(true);
    expect(khe.quayDau).toBeLessThan(-1);
    const chay = tuTheNguoiLai(sc, "right", p, 10.5);
    expect(chay.chongChan).toBe(false);
    expect(chay.quayDau).toBe(0);
    expect(mocSuKien(sc, "right").some((m) => m.chu.some((c) => c.includes("nhìn sang bên phải")))).toBe(true);
  });
  it("BM040 Đừng làm: không dừng ở khe, không nhìn phải", () => {
    for (let t = 8.5; t < 13; t += 0.25) expect(tuTheNguoiLai(sc, "wrong", p, t).quayDau).toBeGreaterThanOrEqual(0);
  });
});

describe("xe gặp sự cố báo hiệu đúng Điều 18 khoản 7 (BM043)", () => {
  const sc = JSON.parse(readFileSync(resolve(D, "BM043.json"), "utf8")) as Scene;
  const o = sc.actors.find((a) => a.id === "o")!;
  it("đèn khẩn cấp nháy, có biển tam giác phía sau xe, xe tải không cán biển", () => {
    expect(denKhanCap(o, 0.1)).toBe(true);
    expect(denKhanCap(o, 0.4)).toBe(false);
    expect(
      denKhanCap(
        sc.actors.find((a) => a.id === "t")!,
        0.1,
      ),
    ).toBe(false);
    const b = sc.objects.find((x) => x.kind === "triangle")!;
    expect(b.x).toBeLessThan(poseOf(sc, "wrong", o, 0).x - 10);
    expect(b.y + b.l / 2).toBeLessThan(-1.75 - 1.2); // mép phải xe tải khi chạy giữa làn
  });
});

describe("xe Bạn không biến mất giữa chừng", () => {
  it("đã vào khung cảnh thì còn hiện tới hết cảnh (hoặc lúc va chạm), trừ 1 s cuối", async () => {
    const { readdirSync } = await import("node:fs");
    for (const f of readdirSync(D).filter((x) => /^BM\d+\.json$/.test(x))) {
      const sc = JSON.parse(readFileSync(resolve(D, f), "utf8")) as Scene;
      const p = sc.actors.find((a) => a.role === "player");
      if (!p) continue;
      for (const v of ["wrong", "right"] as const) {
        const V = sc.variants[v];
        const het = (V.events.find((e) => e.type === "collision")?.t ?? V.duration) - 1;
        let vao = false;
        for (let t = 0; t < het - 1e-6; t += 0.25) {
          const h = hienXe(sc, v, p, t);
          if (h) vao = true;
          else if (vao) expect(h, `${sc.id} ${v} Bạn biến mất lúc ${t}`).toBe(true);
        }
      }
    }
  });
});

describe("nhóm 10 – cấu tạo phương tiện và trang bị", () => {
  const v10 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const ban = (sc: Scene) => sc.actors.find((a) => a.id === "p")!;
  const tVa = (sc: Scene) => sc.variants.wrong.events.find((e) => e.type === "collision")!.t;

  it("BM048: vali che kính sau, người đi bộ nằm trong vùng khuất trước lúc chạm; Nên làm xếp thấp sẵn từ đầu, dừng nhường rồi mới lùi tiếp", () => {
    const sc = doc("BM048");
    const va = tVa(sc);
    const z = (v: "wrong" | "right", t: number) => observerZones(sc, v10, v, t, "p")!.zones.map((x) => x.name);
    const khuat = (v: "wrong" | "right", t: number) => trongVungKhuat(sc, v10, v, t).some((x) => x.actor.id === "h");
    for (const t of [va - 1.2, va - 0.6, va - 0.1]) {
      expect(z("wrong", t), `t=${t}`).toEqual(["kinh_sau_bi_che"]);
      expect(khuat("wrong", t), `t=${t}`).toBe(true);
    }
    const dl = sc.variants.right;
    for (let t = 0; t <= dl.duration; t += 0.25) {
      expect(trangBiConLoi(ban(sc), "right", t)).toBe(false);
      expect(z("right", t)).toEqual([]);
      expect(khuat("right", t)).toBe(false);
    }
    const luc = (type: string) => dl.events.filter((e) => e.type === type && e.by === "p").map((e) => e.t);
    const [cho] = luc("wait");
    expect(luc("seen")[0]).toBeLessThan(cho);
    expect(luc("go")[1]).toBeGreaterThan(cho);
    // xe thật sự lùi vào ô: cuối cảnh nằm trong ô, đầu quay ra lối đi
    const cuoi = dl.tracks.p.at(-1)!;
    expect(Math.abs(cuoi[1])).toBeLessThan(0.3);
    expect(cuoi[2]).toBeLessThan(-5.8);
    expect(cuoi[3]).toBeCloseTo(Math.PI / 2, 1);
  });

  it("BM049, BM050 Nên làm: sửa trang bị TRƯỚC khi cho xe chạy; Đừng làm thì còn nguyên lỗi lúc va chạm", () => {
    for (const id of ["BM049", "BM050"]) {
      const sc = doc(id);
      const xong = ban(sc).trangBi!.xong!.right!;
      expect(trangBiConLoi(ban(sc), "wrong", tVa(sc)), id).toBe(true);
      expect(trangBiConLoi(ban(sc), "right", xong - 0.1), id).toBe(true);
      expect(trangBiConLoi(ban(sc), "right", xong + 0.1), id).toBe(false);
      const di = sc.variants.right.events.find((e) => e.type === "go" && e.by === "p")!.t;
      expect(xong, id).toBeLessThan(di);
      expect(Math.max(...sc.variants.right.tracks.p.filter((q) => q[0] <= xong).map((q) => Math.abs(q[4]))), id).toBeLessThan(0.05);
    }
  });

  it("vùng khuất do kiện hàng mất sau khi xếp gọn", () => {
    for (const [id, ten] of [["BM050", "hang_che_guong"]]) {
      const sc = doc(id);
      const xong = ban(sc).trangBi!.xong!.right!;
      const co = (v: "wrong" | "right", t: number) => observerZones(sc, v10, v, t, "p")!.zones.some((z) => z.name === ten);
      expect(co("wrong", tVa(sc) - 0.1), id).toBe(true);
      expect(co("right", xong - 0.1), id).toBe(true);
      expect(co("right", xong + 0.1), id).toBe(false);
    }
  });

  it("BM046: người đi bộ nằm sau cột A trước lúc va chạm; Nên làm dừng trước vạch, người qua rồi mới đi", () => {
    const sc = doc("BM046");
    const va = tVa(sc);
    for (const t of [va - 1, va - 0.6])
      expect(
        trongVungKhuat(sc, v10, "wrong", t).some((x) => x.actor.id === "h"),
        `t=${t}`,
      ).toBe(true);
    // chỉ vẽ vùng cột A (không kèm vùng gương), vùng bắt đầu sát mắt người lái chứ không từ mũi xe
    const z = (v: "wrong" | "right", t: number) => observerZones(sc, v10, v, t, "p")!.zones;
    expect(z("wrong", va - 1).map((x) => x.name)).toEqual(["cot_a_trai"]);
    const ev = sc.variants.right.events;
    // nghiêng người: cột vẫn che nhưng vùng khuất dịch chỗ, người đi bộ lọt ra ngoài suốt tới lúc xe đi tiếp
    const thay = ev.find((e) => e.type === "seen")!.t;
    const di = ev.filter((e) => e.type === "go" && e.by === "p").at(-1)!.t;
    for (let t = thay + 0.05; t < di; t += 0.1) {
      expect(z("right", t).length, `t=${t}`).toBe(1);
      expect(
        trongVungKhuat(sc, v10, "right", t).some((x) => x.actor.id === "h"),
        `t=${t}`,
      ).toBe(false);
    }
    const re = sc.actors[0].extraZones![0].tu!.right!;
    expect(z("right", re - 0.1)).toEqual([]);
    for (let t = re; t < sc.variants.right.duration; t += 0.05) expect(z("right", t).length, `t=${t}`).toBe(1);
    const cho = ev.find((e) => e.type === "wait" && e.by === "p")!.t;
    expect(ev.some((e) => e.type === "go" && e.by === "p" && e.t > cho)).toBe(true);
    expect(ev.some((e) => e.type === "nhin" && e.by === "p" && e.t < cho)).toBe(true);
  });

  it("BM050: không ai vượt bên phải – xe máy phía sau đi thẳng, luôn ở bên TRÁI xe bạn; Nên làm chờ xe đó qua rồi mới rời lề", () => {
    const sc = doc("BM050");
    for (const v of ["wrong", "right"] as const) {
      const { p, h } = sc.variants[v].tracks;
      h.forEach((q, i) => {
        expect(q[2]).toBe(h[0][2]);
        expect(q[2], `${v} t=${q[0]}`).toBeGreaterThan(p[i][2]);
      });
    }
    const R = sc.variants.right;
    const di = R.events.find((e) => e.type === "go" && e.by === "p")!.t;
    const i = R.tracks.p.findIndex((q) => q[0] >= di);
    expect(R.tracks.h[i][1]).toBeGreaterThan(R.tracks.p[i][1] + 5);
  });

  it("BM049, BM050 có xi nhan trước khi đổi hướng ở cả hai cách", () => {
    for (const id of ["BM049", "BM050"])
      for (const v of ["wrong", "right"] as const) expect(doc(id).variants[v].xiNhan?.p?.length, `${id} ${v}`).toBeGreaterThan(0);
  });
});

describe("nhóm 11 – khu vực trường học và chợ", () => {
  const v11 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const biChe = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v11, v, t).tt.ds.some((x) => x.actor.id === "h" && x.lyDo === "bi_che");

  it("Đừng làm: người / xe nguy hiểm bị che khỏi mắt Bạn ngay trước khi ló ra; Nên làm: thấy rồi mới dừng, chờ qua mới đi", () => {
    for (const [id, truoc] of [
      ["BM052", 2],
      ["BM053", 1.2],
      ["BM055", 2],
    ] as const) {
      const sc = doc(id);
      const va = sc.variants.wrong.events.find((e) => e.type === "collision")!.t;
      expect(biChe(sc, "wrong", va - truoc), id).toBe(true);
      const R = sc.variants.right;
      const thay = R.events.find((e) => e.type === "seen" && e.by === "p")!.t;
      const di = R.events.filter((e) => e.type === "go" && e.by === "p").at(-1)!.t;
      expect(thay, id).toBeLessThan(di);
      expect(biChe(sc, "right", thay + 0.3), id).toBe(false);
      expect(R.outcome.collision).toBe(false);
    }
  });

  it("BM052: không có xe nào đỗ dưới lòng đường – xe đỗ và đám đông đều nằm trọn trên vỉa hè", () => {
    const sc = doc("BM052");
    const dat = [
      ...sc.objects.filter((o) => o.kind === "moto_row" || o.kind === "crowd").map((o) => o.y + o.w / 2),
      ...sc.actors.filter((a) => a.static).map((a) => a.static![1] + v11.vehicles[a.type].W! / 2),
      ...(["wrong", "right"] as const).map((v) => sc.variants[v].tracks.p[0][2] + v11.vehicles.xe_may.W! / 2),
    ];
    expect(dat.length).toBeGreaterThan(5);
    for (const mep of dat) expect(mep).toBeLessThanOrEqual(-6);
  });

  it("xe máy phía sau qua bên TRÁI xe Bạn và có xi nhan khi lách qua xe đỗ", () => {
    for (const id of ["BM052", "BM055"]) {
      const R = doc(id).variants.right;
      if (id === "BM055") expect(R.xiNhan!.h.map((x) => x[2])).toEqual([1, -1]); // BM052: đường thoáng, xe kia chạy thẳng
      R.tracks.h.forEach((q, i) => {
        if (Math.abs(q[1] - R.tracks.p[i][1]) < 2) expect(q[2], id).toBeGreaterThan(R.tracks.p[i][2]);
      });
    }
  });
});

describe("nhóm 12 – điều kiện môi trường (mưa, nắng thấp, đèn pha, sương, đường tối)", () => {
  const v12 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number, id: string) => tamNhinVe(sc, v12, v, t).tt.ds.some((x) => x.actor.id === id);
  const CAP = { BM056: "o", BM057: "h", BM058: "h", BM059: "h", BM060: "h" } as const;

  it("lời kể khớp hình: trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy – cả hai cách làm", () => {
    for (const [id, vat] of Object.entries(CAP)) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const ds = sc.variants[v].events.filter((e) => e.type === "seen" && e.target === vat);
        expect(ds.length, `${id} ${v}`).toBe(1);
        expect(khuat(sc, v, ds[0].t - 0.2, vat), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, ds[0].t + 0.2, vat), `${id} ${v} sau`).toBe(false);
      }
    }
  });

  it("Đừng làm nhìn thấy quá muộn: chưa tới 1,8 giây là va chạm; Nên làm không va chạm", () => {
    for (const [id, vat] of Object.entries(CAP)) {
      const { wrong, right } = doc(id).variants;
      const va = wrong.events.find((e) => e.type === "collision")!.t;
      const thay = wrong.events.find((e) => e.type === "seen" && e.target === vat)!.t;
      expect(va - thay, id).toBeLessThan(1.8);
      expect(va - thay, id).toBeGreaterThan(0.3);
      expect(right.outcome.collision, id).toBe(false);
    }
  });

  it("đèn đúng luật: trời mưa, sương ở Nên làm có bật đèn; gặp xe ngược chiều / người đi bộ qua đường thì chuyển chiếu gần", () => {
    for (const id of ["BM056", "BM059"]) {
      expect(denXe(doc(id), "wrong", "p", 5), id).toBe("tat");
      expect(denXe(doc(id), "right", "p", 5), id).toBe("gan");
    }
    expect(denXe(doc("BM058"), "wrong", "p", 5)).toBe("xa");
    for (const x of ["p", "c"]) expect(denXe(doc("BM058"), "right", x, 5), x).toBe("gan");
    const t60 = doc("BM060");
    const gan = t60.variants.right.events.find((e) => e.type === "den_gan")!.t;
    expect(denXe(t60, "right", "p", gan - 0.2)).toBe("xa");
    expect(denXe(t60, "right", "p", gan + 0.2)).toBe("gan");
  });

  it("BM059: Nên làm không sang làn ngược chiều, luôn giữ khoảng cách sau xe tải", () => {
    const R = doc("BM059").variants.right;
    R.tracks.p.forEach((q, i) => {
      expect(q[2]).toBeLessThan(-0.8);
      expect(R.tracks.o[i][1] - q[1]).toBeGreaterThan(10);
    });
  });

  it("người đi bộ qua đường xong Bạn mới đi tiếp (BM057, BM060)", () => {
    for (const id of ["BM057", "BM060"]) {
      const R = doc(id).variants.right;
      const di = R.events.find((e) => e.type === "go" && e.by === "p")!.t;
      const n = R.tracks.h.find((q) => q[0] >= di)!;
      expect(Math.abs(n[2]), id).toBeGreaterThan(3.5);
    }
  });
});

describe("nhóm 13 – cầu hẹp và cầu nông thôn", () => {
  const v13 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v13, v, t).tt.ds.some((x) => x.actor.id === "h");
  const CHE = ["BM061", "BM063", "BM064", "BM065"]; // BM062: vùng mù của ô tô, Bạn luôn thấy ô tô
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;

  it("lời kể khớp hình: trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy – cả hai cách làm", () => {
    for (const id of CHE) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        expect(khuat(sc, v, t - 0.2), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, t + 0.2), `${id} ${v} sau`).toBe(false);
      }
    }
  });

  it("Đừng làm nhìn thấy quá muộn rồi va chạm; Nên làm không va chạm", () => {
    for (const id of [...CHE, "BM062"]) {
      const sc = doc(id);
      expect(sc.variants.wrong.outcome.collision, id).toBe(true);
      expect(sc.variants.wrong.outcome.impactKmh, id).toBeGreaterThan(8);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
      if (id === "BM062") continue;
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.3);
      expect(cach, id).toBeLessThan(2.2);
    }
  });

  it("cầu chỉ đủ một xe: Nên làm chỉ lên cầu khi xe kia đã ra khỏi cầu (BM061, BM062)", () => {
    for (const id of ["BM061", "BM062"]) {
      const sc = doc(id);
      const cau = sc.ground.find((g) => g.doc)!.poly.map((q) => q[0]);
      const [a, b] = [Math.min(...cau), Math.max(...cau)];
      const tren = (x: number) => x > a && x < b;
      const R = sc.variants.right.tracks;
      R.p.forEach((q, i) => expect(tren(q[1]) && tren(R.h[i][1]), `${id} t=${q[0]}`).toBe(false));
    }
  });

  it("BM064: Nên làm không vượt trên cầu, luôn ở sau xe tải; BM065: vòng qua xe hỏng mà không sang làn ngược chiều", () => {
    const R = doc("BM064").variants.right.tracks;
    R.p.forEach((q, i) => {
      expect(q[2]).toBeLessThan(-1);
      expect(R.t[i][1] - q[1]).toBeGreaterThan(5);
    });
    for (const q of doc("BM065").variants.right.tracks.p) expect(q[2]).toBeLessThan(-0.45);
  });

  it("BM063: Nên làm chờ xe đạp ra hẳn đường chính rồi mới rẽ", () => {
    const R = doc("BM063").variants.right;
    const di = moc(doc("BM063"), "right", "go");
    const xd = R.tracks.h.find((q) => q[0] >= di)!;
    expect(xd[1]).toBeGreaterThan(36);
    expect(xd[2]).toBeGreaterThan(-3.5);
  });
});

describe("nhóm 14 – bến phà, đò và đường thủy", () => {
  const v14 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const ds = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v14, v, t).tt.ds;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;

  it("Đừng làm có va chạm, Nên làm không", () => {
    for (const id of ["BM067", "BM068", "BM069", "BM070"]) {
      const { wrong, right } = doc(id).variants;
      expect(wrong.outcome.collision, id).toBe(true);
      expect(wrong.outcome.impactKmh, id).toBeGreaterThan(3);
      expect(right.outcome.collision, id).toBe(false);
    }
  });

  it("BM067, BM069: Bạn nằm trong vùng mù xe tải suốt 2,5 giây trước va chạm; Nên làm thì ở ngoài khi xe chạy", () => {
    for (const id of ["BM067", "BM069"]) {
      const sc = doc(id);
      const va = moc(sc, "wrong", "collision");
      for (let t = va - 2.5; t < va; t += 0.5)
        expect(
          ds(sc, "wrong", t).some((x) => x.actor.id === "p" && x.lyDo === "vung_mu"),
          `${id} t=${t}`,
        ).toBe(true);
      const R = sc.variants.right;
      R.tracks.h.forEach((q) => {
        if (q[4] > 0.3)
          expect(
            ds(sc, "right", q[0]).some((x) => x.actor.id === "p"),
            `${id} t=${q[0]}`,
          ).toBe(false);
      });
    }
  });

  it("đúng thứ tự Điều 23 khoản 3 điểm b: xuống phà xe trước người sau (BM067), lên bến người trước xe sau (BM069)", () => {
    const x67 = doc("BM067");
    const di = moc(x67, "right", "go");
    for (const q of x67.variants.right.tracks.h) if (q[0] >= di) expect(q[4]).toBeLessThan(0.05);
    const x69 = doc("BM069");
    const xe = moc(x69, "right", "go", "h");
    const p = x69.variants.right.tracks.p.find((q) => q[0] >= xe)!;
    expect(p[1]).toBeLessThan(-1);
  });

  it("BM068, BM070: trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy; thấy rồi thì không kịp tránh", () => {
    for (const [id, tre] of [
      ["BM068", 1.9],
      ["BM070", 3],
    ] as const) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        // BM068 Nên làm: Bạn đã nhích hết góc quầy hàng, ô tô hiện ra khi vào quãng xét 40 m chứ không phải từ sau vật che
        if (id !== "BM068" || v === "wrong")
          expect(
            ds(sc, v, t - 0.3).some((x) => x.actor.id === "h"),
            `${id} ${v} trước`,
          ).toBe(true);
        expect(
          ds(sc, v, t + 0.3).some((x) => x.actor.id === "h"),
          `${id} ${v} sau`,
        ).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.4);
      expect(cach, id).toBeLessThanOrEqual(tre + 0.1);
    }
  });

  it("BM070: ghe và tàu luôn ở trên mặt nước; Nên làm chỉ qua sông khi tàu và ghe máy đã đi khỏi", () => {
    const sc = doc("BM070");
    const nuoc = sc.ground.filter((g) => g.kind === "water");
    for (const v of ["wrong", "right"] as const)
      for (const a of sc.actors) {
        const { L, W } = v14.vehicles[a.type]!;
        for (const [, x, y, h] of sc.variants[v].tracks[a.id])
          for (const q of [
            [x + (L / 2) * Math.cos(h), y + (L / 2) * Math.sin(h)],
            [x - (L / 2) * Math.cos(h), y - (L / 2) * Math.sin(h)],
            [x - (W / 2) * Math.sin(h), y + (W / 2) * Math.cos(h)],
          ] as [number, number][])
            if (Math.abs(q[0]) < 159)
              expect(
                nuoc.some((g) => pointInPoly(q, g.poly)),
                `${v} ${a.id} ${q}`,
              ).toBe(true);
      }
    const di = moc(sc, "right", "go");
    for (const id of ["s", "h"]) expect(sc.variants.right.tracks[id].find((q) => q[0] >= di)![1]).toBeGreaterThan(5);
  });
});

describe("nhóm 15 – đường ven sông, kênh rạch", () => {
  const v15 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v15, v, t).tt.ds.some((x) => x.actor.id === "h");
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;
  const IDS15 = ["BM071", "BM072", "BM074"];

  it("trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy; Đừng làm thấy rồi không kịp dừng, Nên làm không va chạm", () => {
    for (const id of IDS15) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        // BM074 Nên làm: xe van đã đi xa, chỗ sụt hiện ra khi vào quãng xét 40 m chứ không phải từ sau xe van
        if (id !== "BM074" || v === "wrong") expect(khuat(sc, v, t - 0.2), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, t + 0.2), `${id} ${v} sau`).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.5);
      expect(cach, id).toBeLessThan(2.5); // BM074: chạm rào trước, sụp hố sau
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("BM071: Đừng làm lấn sang phần đường ngược chiều trong cua, Nên làm giảm tốc và giữ bên phải tim đường", () => {
    const sc = doc("BM071");
    const lech = (q: number[]) => (q[1] < 0 ? -q[2] : q[2] > 0 ? q[1] : Math.hypot(q[1], q[2]));
    expect(Math.min(...sc.variants.wrong.tracks.p.map(lech))).toBeLessThan(12.7);
    expect(Math.min(...sc.variants.right.tracks.p.map(lech))).toBeGreaterThan(13.6);
    expect(Math.max(...sc.variants.right.tracks.p.filter((q) => q[1] > -5).map((q) => q[4]))).toBeLessThan(5);
    // cả hai xe xi nhan từ trước cua: Bạn rẽ trái, xe kia rẽ phải
    for (const v of ["wrong", "right"] as const) {
      const { xiNhan: xn, tracks } = sc.variants[v];
      const vaoCua = tracks.p.find((q) => q[1] >= 0)![0];
      expect(xn!.p[0][2]).toBe(1);
      expect(xn!.h[0][2]).toBe(-1);
      expect(xn!.p[0][0], v).toBeLessThan(vaoCua - 2);
      expect(xn!.p[0][1], v).toBeGreaterThan(vaoCua);
    }
  });

  it("BM072: xe hỏng có đèn khẩn cấp + biển tam giác phía sau; Nên làm nhường ô tô qua hẳn rồi mới vòng qua", () => {
    const sc = doc("BM072");
    const o = sc.actors.find((a) => a.id === "o")!;
    expect(o.suCo).toBe(true);
    expect(sc.objects.find((x) => x.kind === "triangle")!.x).toBeLessThan(o.static![0] - 8);
    const di = moc(sc, "right", "go");
    const R = sc.variants.right.tracks;
    const i = R.p.findIndex((q) => q[0] >= di);
    expect(R.h[i][1]).toBeLessThan(R.p[i][1]);
    expect(Math.max(...R.p.map((q) => q[2]))).toBeLessThan(1); // không ra sát mép kênh
  });

  it("BM074: không xe nào đi vào chỗ sụt trừ Bạn ở Đừng làm; Nên làm dừng trước chỗ sụt, nhường xe ngược chiều", () => {
    const sc = doc("BM074");
    const ho = sc.objects.find((o) => o.kieu === "sut_lun")!.poly!;
    for (const v of ["wrong", "right"] as const)
      for (const [id, tr] of Object.entries(sc.variants[v].tracks)) {
        const { L, W } = v15.vehicles[sc.actors.find((a) => a.id === id)!.type]!;
        const vao = tr.some(([, x, y, h]) =>
          [1, -1].some((a) =>
            [1, -1].some((b) =>
              pointInPoly([x + (a * L * Math.cos(h)) / 2 - (b * W * Math.sin(h)) / 2, y + (a * L * Math.sin(h)) / 2 + (b * W * Math.cos(h)) / 2], ho),
            ),
          ),
        );
        expect(vao, `${v} ${id}`).toBe(v === "wrong" && id === "p");
      }
    const di = moc(sc, "right", "go");
    const R = sc.variants.right.tracks;
    const i = R.p.findIndex((q) => q[0] >= di);
    expect(R.p[i][1]).toBeLessThan(-8);
    expect(R.c[i][1]).toBeLessThan(R.p[i][1]);
    // rào tạm bao kín chỗ sụt, biển W.228d báo trước ở cả hai chiều; chỉ Bạn ở Đừng làm tông đứt dây, ngay trước lúc sụp hố
    const rao = sc.objects.find((o) => o.kieu === "rao_day")!;
    expect(ho.filter((q) => q[1] > -4.1).every((q) => pointInPoly(q, rao.poly!))).toBe(true);
    expect(sc.signs.filter((s) => s.code === "W.228d").map((s) => Math.sign(s.x))).toEqual([-1, 1]);
    expect(rao.nga!.cach).toBe("wrong");
    const va = moc(sc, "wrong", "collision");
    expect(rao.nga!.t).toBeLessThan(va);
    expect(rao.nga!.t).toBeGreaterThan(va - 1);
    for (const [id, tr] of Object.entries(R)) {
      const { L, W } = v15.vehicles[sc.actors.find((a) => a.id === id)!.type]!;
      const quet = tr.some(([, x, y, h]) =>
        [1, -1].some((a) =>
          [1, -1].some((b) =>
            pointInPoly([x + (a * L * Math.cos(h)) / 2 - (b * W * Math.sin(h)) / 2, y + (a * L * Math.sin(h)) / 2 + (b * W * Math.cos(h)) / 2], rao.poly!),
          ),
        ),
      );
      expect(quet, id).toBe(false);
    }
  });
});

describe("nhóm 16 – đường đèo và khúc cua miền núi", () => {
  const v16 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v16, v, t).tt.ds.some((x) => x.actor.id === "h");
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;
  const IDS16 = ["BM076", "BM077", "BM078", "BM080"];

  it("trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy; Đừng làm thấy rồi không kịp dừng, Nên làm không va chạm", () => {
    for (const id of IDS16) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        // BM077 (giữ khoảng cách), BM080 (dừng ở chỗ nhìn được) Nên làm: ô tô thấy được ngay khi vào quãng xét 40 m
        if (!["BM077", "BM080"].includes(id) || v === "wrong") expect(khuat(sc, v, t - 0.2), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, t + 0.25), `${id} ${v} sau`).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.7);
      expect(cach, id).toBeLessThan(2.3);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("BM081: xe ngược chiều ôm cua cũng xi nhan suốt cua; Bạn bật lại xi nhan phải khi qua đá", () => {
    const { xiNhan: xn, tracks } = doc("BM081").variants.right;
    const [bat, tat, huong] = xn!.c[0];
    expect(huong).toBe(1);
    for (const [t, x, y] of tracks.c) if (x > 1 && y > -25 && t > bat) expect(t, "xe ngược chiều tắt xi nhan giữa cua").toBeLessThan(tat + 0.3);
    expect(xn!.p.map((q) => q[2])).toEqual([-1, 1, -1]);
    expect(xn!.p[2][0]).toBeGreaterThan(xn!.p[1][1]);
  });

  it("cua tay áo: cả hai xe xi nhan; Bạn ở Nên làm vào cua chậm và luôn ở phần đường của mình", () => {
    for (const [id, R, huong] of [
      ["BM076", 14, 1],
      ["BM078", 12, -1],
    ] as const) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        expect(sc.variants[v].xiNhan!.p[0][2], `${id} ${v}`).toBe(huong);
        expect(sc.variants[v].xiNhan!.h[0][2], `${id} ${v}`).toBe(-huong);
        // Bạn bật xi nhan từ xa (trước cua hơn 20 m) và giữ tới khi vào cua, kể cả lúc dừng chờ
        const { p } = sc.variants[v].tracks;
        const [bat, tat] = sc.variants[v].xiNhan!.p[0];
        expect(p.find((q) => q[0] >= bat)![1], `${id} ${v} xi nhan muộn`).toBeLessThan(-20);
        expect(tat, `${id} ${v} tắt sớm`).toBeGreaterThan(p.find((q) => q[1] >= 0)![0]);
      }
      for (const [, x, y, , vt] of sc.variants.right.tracks.p) {
        const r = x > 0 ? Math.hypot(x, y) : Math.abs(y);
        if (huong > 0) expect(r, id).toBeGreaterThan(R + 0.35);
        else expect(r, id).toBeLessThan(R - 0.35);
        if (x > -4) expect(vt, id).toBeLessThan(5.1);
      }
    }
  });

  it("BM077: Đừng làm lấn sang phần đường ngược chiều; Nên làm không vượt, giữ khoảng cách sau xe tải", () => {
    const sc = doc("BM077");
    expect(Math.max(...sc.variants.wrong.tracks.p.filter((q) => q[1] < 0).map((q) => q[2]))).toBeGreaterThan(1.2);
    const { p, t } = sc.variants.right.tracks;
    p.forEach((q, i) => {
      if (q[1] < 0) expect(q[2]).toBeLessThan(-0.35);
      expect(Math.hypot(t[i][1] - q[1], t[i][2] - q[2])).toBeGreaterThan(15);
    });
  });

  it("BM078: xe khách chiếm phần đường phía vách núi khi ôm cua; Nên làm dừng chờ xe khách qua hẳn", () => {
    const sc = doc("BM078");
    const { p, h } = sc.variants.right.tracks;
    const di = moc(sc, "right", "go");
    const i = p.findIndex((q) => q[0] >= di);
    expect(p[i][1]).toBeLessThan(-4);
    expect(h[i][1]).toBeLessThan(p[i][1] - 4);
    // trục sau xe khách chạy lết vào trong tim đường (12 m)
    expect(Math.min(...h.filter((q) => q[1] > 3).map((q) => Math.hypot(q[1], q[2])))).toBeLessThan(12.3);
  });

  it("BM080: Nên làm dừng hẳn trước mép đường chính, ô tô qua rồi mới ra", () => {
    const sc = doc("BM080");
    const di = moc(sc, "right", "go");
    const { p, h } = sc.variants.right.tracks;
    const i = p.findIndex((q) => q[0] >= di) - 1;
    expect(p[i][4]).toBeLessThan(0.1);
    expect(p[i][2] - 0.95).toBeGreaterThan(3.7);
    expect(h[i][1]).toBeLessThan(-6);
  });
});

describe("nhóm 17 – sạt lở và vật cản trên đường", () => {
  const v17 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => {
    const h = sc.actors.find((a) => a.id === "h")!;
    const [p, q] = [poseOf(sc, v, sc.actors[0], t), poseOf(sc, v, h, t)];
    return Math.hypot(p.x - q.x, p.y - q.y) > 40 || tamNhinVe(sc, v17, v, t).tt.ds.some((x) => x.actor.id === "h");
  };
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;
  const IDS17 = ["BM081", "BM082", "BM084", "BM085"];

  it("trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy; Đừng làm thấy rồi không kịp dừng, Nên làm không va chạm", () => {
    for (const id of IDS17) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        expect(khuat(sc, v, t - 0.2), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, t + 0.25), `${id} ${v} sau`).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.8);
      expect(cach, id).toBeLessThan(3);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("Nên làm: thấy rồi dừng hẳn, nhường xe máy ngược chiều qua rồi mới đi; không lấn vạch liền", () => {
    for (const id of IDS17) {
      const sc = doc(id);
      const { p, c } = sc.variants.right.tracks;
      const di = moc(sc, "right", "go");
      const i = p.findIndex((q) => q[0] >= di) - 1;
      expect(p[i][4], id).toBeLessThan(0.1);
      const h = p[i][3];
      const dc = (c[i][1] - p[i][1]) * Math.cos(h) + (c[i][2] - p[i][2]) * Math.sin(h);
      expect(dc, `${id} xe ngược chiều đã qua`).toBeLessThan(0);
      if (id !== "BM085") expect(moc(sc, "right", "wait"), id).toBeGreaterThan(moc(sc, "right", "seen") + 0.75);
    }
  });

  it("biển báo trước: đá lở có vách bên phải (W.228b), nền đường yếu, công trường – đều nằm trước chỗ nguy hiểm", () => {
    for (const [id, ma] of [
      ["BM081", "W.228b"],
      ["BM082", "W.228b"],
      ["BM084", "W.228d"],
      ["BM085", "W.227"],
    ]) {
      const s = doc(id).signs.find((x) => x.code === ma && x.facing === 0)!;
      expect(s.x, id).toBeLessThan(-40);
      expect(s.y, id).toBeLessThan(-3.7);
    }
  });

  it("BM084: chỗ sụt nằm trên đoạn dốc đều sau đỉnh, rào bao kín; chỉ Bạn ở Đừng làm tông đứt dây", () => {
    const sc = doc("BM084");
    const ho = sc.objects.find((o) => o.kieu === "sut_lun")!;
    const rao = sc.objects.find((o) => o.kieu === "rao_day")!;
    for (const [x, y] of [...ho.poly!, ...rao.poly!]) expect(caoDo(sc, x, y)).toBeCloseTo(ho.z0! + Math.tan(ho.doc!) * (x - ho.x), 1);
    expect(caoDo(sc, 0, 0)).toBeGreaterThan(4);
    expect(ho.poly!.filter((q) => q[1] > -4.7).every((q) => pointInPoly(q, rao.poly!))).toBe(true);
    expect(rao.nga!.t).toBeLessThan(moc(sc, "wrong", "collision"));
  });

  it("BM085: người gác dang tay tới khi xe ngược chiều qua hết đoạn hẹp; Đừng làm Bạn đi qua mà không dừng", () => {
    const sc = doc("BM085");
    const g = sc.actors.find((a) => a.id === "g")!;
    const { c } = sc.variants.right.tracks;
    const ra = g.raHieu!.right!;
    expect(c.find((q) => q[0] >= ra)![1]).toBeLessThan(g.static![0]);
    expect(moc(sc, "right", "go")).toBeGreaterThan(ra);
    const w = sc.variants.wrong.tracks.p.filter((q) => q[1] < g.static![0] + 4);
    expect(Math.min(...w.map((q) => q[4]))).toBeGreaterThan(6);
  });
});

describe("nhóm 18 – tai nạn và sự cố phương tiện", () => {
  const v18 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => {
    const h = sc.actors.find((a) => a.id === "h")!;
    const [p, q] = [poseOf(sc, v, sc.actors[0], t), poseOf(sc, v, h, t)];
    return Math.hypot(p.x - q.x, p.y - q.y) > 40 || tamNhinVe(sc, v18, v, t).tt.ds.some((x) => x.actor.id === "h");
  };
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;
  const IDS18 = ["BM086", "BM088", "BM089", "BM090"];
  /** Vị trí ở mẫu gần nhất trước lúc t. */
  const luc = (tr: Scene["variants"]["right"]["tracks"][string], t: number) => tr[Math.max(0, tr.findIndex((q) => q[0] >= t) - 1)];

  it("trước mốc 'nhìn thấy' thì còn khuất, sau mốc thì thấy; Đừng làm thấy rồi không kịp dừng, Nên làm không va chạm", () => {
    for (const id of IDS18) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        expect(khuat(sc, v, t - 0.3), `${id} ${v} trước`).toBe(true);
        expect(khuat(sc, v, t + 0.3), `${id} ${v} sau`).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.8);
      expect(cach, id).toBeLessThan(3);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("xe hỏng, xe cứu hộ đều nháy đèn khẩn cấp, có biển tam giác và cọc tiêu + dây rào phía sau", () => {
    for (const id of ["BM086", "BM088", "BM089"]) {
      const sc = doc(id);
      expect(
        sc.actors.some((a) => a.suCo),
        id,
      ).toBe(true);
      expect(
        sc.objects.some((o) => o.kind === "triangle"),
        id,
      ).toBe(true);
      expect(
        sc.objects.some((o) => o.kieu === "rao_day"),
        id,
      ).toBe(true);
    }
  });

  it("BM086: giảm tốc trước cua, tránh xe hỏng ít nhất 0,9 m mà không đè vạch liền", () => {
    const sc = doc("BM086");
    const { p } = sc.variants.right.tracks;
    const oto = sc.actors.find((a) => a.id === "h")!.static!;
    expect(p.find((q) => q[1] >= 0)![4]).toBeLessThan(5.1);
    const lech = p
      .filter((q) => Math.hypot(q[1] - oto[0], q[2] - oto[1]) < 6)
      .map((q) => -(q[1] - oto[0]) * Math.sin(oto[2]) + (q[2] - oto[1]) * Math.cos(oto[2]));
    expect(Math.min(...lech) - 0.9 - 0.35).toBeGreaterThan(0.7);
    expect(Math.max(...lech) - 3.15 + 0.35).toBeLessThan(-0.07); // tim đường cách tâm ô tô hỏng 3,15 m
    expect(sc.variants.right.xiNhan!.p.map((x) => x[2])).toEqual([-1, 1, -1]);
  });

  it("BM088, BM089: dừng hẳn, xe ngược chiều qua rồi mới đi; đi cách xa người thay lốp, thợ cứu hộ", () => {
    for (const [id, xeKia, nguoi] of [
      ["BM088", "c", "h"],
      ["BM089", "h", "w"],
    ]) {
      const sc = doc(id);
      const tr = sc.variants.right.tracks;
      const di = moc(sc, "right", "go");
      expect(luc(tr.p, di)[4], id).toBeLessThan(0.1);
      expect(luc(tr[xeKia], di)[1], id).toBeLessThan(luc(tr.p, di)[1]);
      const a = sc.actors.find((x) => x.id === nguoi)!;
      for (const q of tr.p) {
        const n = poseOf(sc, "right", a, q[0]);
        expect(Math.hypot(q[1] - n.x, q[2] - n.y), `${id} t=${q[0]}`).toBeGreaterThan(1.5);
      }
    }
  });

  it("BM090: đi chậm trước đám đông, dừng nhường người đi bộ qua hết phần đường của mình", () => {
    const sc = doc("BM090");
    const { p, h } = sc.variants.right.tracks;
    const di = moc(sc, "right", "go");
    expect(luc(p, moc(sc, "right", "seen"))[4]).toBeLessThan(3.2);
    expect(luc(p, di)[4]).toBeLessThan(0.1);
    expect(luc(h, di)[2]).toBeGreaterThan(1.5);
    expect(sc.actors.some((a) => a.csgt)).toBe(true);
  });
});

describe("nhóm 19 – đường nông thôn và hoạt động sản xuất", () => {
  const v19 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => {
    const [p, q] = ["p", "h"].map((id) =>
      poseOf(
        sc,
        v,
        sc.actors.find((a) => a.id === id)!,
        t,
      ),
    );
    return Math.hypot(p.x - q.x, p.y - q.y) > 40 || tamNhinVe(sc, v19, v, t).tt.ds.some((x) => x.actor.id === "h");
  };
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.find((e) => e.type === loai && (loai === "collision" || e.by === by))!.t;
  const luc = (tr: Scene["variants"]["right"]["tracks"][string], t: number) => tr[Math.max(0, tr.findIndex((q) => q[0] >= t) - 1)];

  it("BM091, BM093, BM095: còn khuất tới đúng mốc 'nhìn thấy'; Đừng làm thấy rồi không kịp, Nên làm không va chạm", () => {
    for (const id of ["BM091", "BM093", "BM095"]) {
      const sc = doc(id);
      for (const v of ["wrong", "right"] as const) {
        const t = moc(sc, v, "seen");
        for (const k of [0.3, 0.8, 1.5]) expect(khuat(sc, v, t - k), `${id} ${v} trước ${k}`).toBe(true);
        expect(khuat(sc, v, t + 0.3), `${id} ${v} sau`).toBe(false);
      }
      const cach = moc(sc, "wrong", "collision") - moc(sc, "wrong", "seen");
      expect(cach, id).toBeGreaterThan(0.8);
      expect(cach, id).toBeLessThan(3);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("BM091: máy gặt dừng ngoài mặt đường, Bạn qua hẳn mới lên; có người cảnh giới và xi nhan trái", () => {
    const sc = doc("BM091");
    const { p, h } = sc.variants.right.tracks;
    const di = moc(sc, "right", "go", "h");
    expect(luc(h, di)[2] + 3).toBeLessThan(-3.5);
    expect(luc(p, di)[1]).toBeGreaterThan(5);
    expect(p.find((q) => q[1] >= -5)![4]).toBeLessThan(5.2);
    expect(sc.actors.some((a) => a.raHieu?.right)).toBe(true);
    expect(sc.variants.right.xiNhan!.h[0][2]).toBe(1);
  });

  it("BM093: có biển W.230; Nên làm dừng chờ cả đàn và người chăn qua hết, không bấm còi; Đừng làm bấm còi", () => {
    const sc = doc("BM093");
    expect(sc.signs.some((s) => s.code === "W.230")).toBe(true);
    const tr = sc.variants.right.tracks;
    const di = moc(sc, "right", "go");
    expect(luc(tr.p, di)[4]).toBeLessThan(0.1);
    for (const a of ["h", "h2", "h3", "w"]) expect(luc(tr[a], di)[2], a).toBeGreaterThan(3.55);
    expect(sc.variants.right.events.some((e) => e.type === "coi")).toBe(false);
    expect(sc.variants.wrong.events.some((e) => e.type === "coi")).toBe(true);
  });

  it("BM094: Đừng làm Bạn nằm trong vùng người lái máy kéo không thấy; Nên làm dừng cách rơ-moóc, chờ máy kéo quay xong và đi qua", () => {
    const sc = doc("BM094");
    const va = moc(sc, "wrong", "collision");
    expect([0.3, 0.6, 1, 1.5, 2].some((k) => tamNhinVe(sc, v19, "wrong", va - k).tt.ds.some((x) => x.actor.id === "p" && x.lyDo === "vung_mu"))).toBe(true);
    const { p, h } = sc.variants.right.tracks;
    const di = moc(sc, "right", "go");
    expect(luc(p, di)[4]).toBeLessThan(0.1);
    expect(luc(h, di)[1]).toBeLessThan(luc(p, di)[1] - 4);
    const dung = moc(sc, "right", "wait");
    expect(Math.min(...h.filter((q) => q[0] >= dung).map((q) => Math.hypot(q[1] - luc(p, di)[1], q[2] - luc(p, di)[2])))).toBeGreaterThan(3);
    expect(sc.variants.right.xiNhan!.h[0][2]).toBe(1);
  });

  it("BM095: trẻ nhỏ qua đường có người lớn đi sát bên và giơ tay; dừng ngoài lòng đường, xe máy qua rồi mới đi", () => {
    const sc = doc("BM095");
    const { p, n, h } = sc.variants.right.tracks;
    p.forEach((q, i) => expect(Math.hypot(q[1] - n[i][1], q[2] - n[i][2])).toBeLessThan(0.7));
    const di = moc(sc, "right", "go");
    expect(luc(p, di)[2]).toBeLessThan(-3.5);
    expect(luc(h, di)[1]).toBeGreaterThan(5);
    const [a, b] = sc.actors.find((x) => x.id === "n")!.gioTay!.right!;
    expect(a).toBeLessThan(di);
    expect(b).toBeGreaterThan(p.find((q) => q[2] > 3.3)![0]);
    expect(Math.max(...p.map((q) => q[4]))).toBeLessThan(1.2);
  });
});

describe("nhóm 20 – đường sắt và đường ngang", () => {
  const v20 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => {
    const [p, q] = ["p", "h"].map((id) =>
      poseOf(
        sc,
        v,
        sc.actors.find((a) => a.id === id)!,
        t,
      ),
    );
    const mui = v20.vehicles[sc.actors.find((a) => a.id === "h")!.type].L / 2;
    return Math.hypot(p.x - q.x - mui * Math.cos(q.h), p.y - q.y) > 39 || tamNhinVe(sc, v20, v, t).tt.ds.some((x) => x.actor.id === "h");
  };
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.filter((e) => e.type === loai && (!e.by || e.by === by)).map((e) => e.t);
  const luc = (tr: Scene["variants"]["right"]["tracks"][string], t: number) => tr[Math.max(0, tr.findIndex((q) => q[0] >= t) - 1)];

  it("Đừng làm: khuất tới đúng mốc 'nhìn thấy' rồi không kịp dừng; Nên làm không va chạm", () => {
    for (const id of ["BM097", "BM098", "BM100"]) {
      const sc = doc(id);
      const [t] = moc(sc, "wrong", "seen");
      for (const k of [0.3, 0.8]) expect(khuat(sc, "wrong", t - k), `${id} trước ${k}`).toBe(true);
      expect(khuat(sc, "wrong", t + 0.3), `${id} sau`).toBe(false);
      const cach = moc(sc, "wrong", "collision")[0] - t;
      expect(cach, id).toBeGreaterThan(0.8);
      expect(cach, id).toBeLessThan(3);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
  });

  it("Nên làm: Bạn dừng hẳn trước vạch, nhìn hai phía rồi mới qua đường ray", () => {
    for (const id of ["BM096", "BM097", "BM098", "BM100"]) {
      const sc = doc(id);
      const di = moc(sc, "right", "go").at(-1)!;
      const p = luc(sc.variants.right.tracks.p, di);
      const vach = Math.min(...sc.markings.filter((m) => m.style === "stop").map((m) => m.pts[0][1]));
      expect(p[4], id).toBeLessThan(0.2); // mẫu 0,25 s ngay trước lúc đi
      expect(p[2] + v20.vehicles[sc.actors[0].type].L / 2, id).toBeLessThan(vach);
      const nhin = moc(sc, "right", "nhin_hai_ben").at(-1)!;
      expect(nhin, id).toBeLessThan(di);
      expect(nhin, id).toBeGreaterThan(di - 4);
    }
  });

  it("chỉ đi khi cả đoàn tàu đã qua; đường ngang có đèn thì đèn đã tắt, cần chắn đã mở", () => {
    for (const id of ["BM096", "BM097", "BM098", "BM100"]) {
      const sc = doc(id);
      const di = moc(sc, "right", "go").at(-1)!;
      for (const a of sc.actors.filter((x) => laTau(x.type))) {
        const q = poseOf(sc, "right", a, di);
        const px = luc(sc.variants.right.tracks.p, di)[1];
        expect((q.x - px) * Math.cos(q.h) - v20.vehicles[a.type].L / 2, `${id} ${a.id}`).toBeGreaterThan(3);
      }
      const bao = sc.objects.filter((o) => o.kieu === "den_ngang" || o.kieu === "can_chan");
      expect(bao.length, id).toBe(4); // đường ngang nào cũng có đèn + cần chắn (góp ý của chủ dự án 28/12/2026)
      expect(
        sc.signs.map((x) => x.code),
        id,
      ).toEqual(["W.210"]);
      for (const o of bao) {
        expect(chanNgang(o, "right", di)).toEqual({ den: 0, nang: 1 });
        if (id === "BM096") continue; // chắn đang hạ, kiểm riêng bên dưới
        if (id === "BM098") {
          for (const v of ["wrong", "right"] as const) expect(chanNgang(o, v, 0)).toEqual({ den: 0, nang: 1 }); // không có tàu: chắn mở suốt cảnh
          continue;
        }
        expect(chanNgang(o, "wrong", moc(sc, "wrong", "collision")[0]).den).toBeGreaterThan(0);
        expect(chanNgang(o, "wrong", 99).nang).toBe(0);
      }
    }
  });

  it("BM096: đèn nháy trước, cần đang hạ mới lách qua; người gác chặn kịp, tàu qua ngay trước mặt mà không va chạm", () => {
    const sc = doc("BM096");
    const V = sc.variants.wrong;
    const chan = sc.objects.find((o) => o.kieu === "can_chan")!;
    const [bao] = moc(sc, "wrong", "bao_tau", "");
    const [ha] = moc(sc, "wrong", "ha_chan", "");
    const [lach] = moc(sc, "wrong", "lach_chan");
    const [gac] = moc(sc, "wrong", "gac_chan", "g");
    const [phanh] = moc(sc, "wrong", "brake");
    const [suyt] = moc(sc, "wrong", "suyt", "h");
    expect(chanNgang(chan, "wrong", bao - 0.1)).toEqual({ den: 0, nang: 1 });
    expect(chanNgang(chan, "wrong", bao + 0.1).den).toBeGreaterThan(0);
    expect(bao).toBeLessThan(ha);
    expect(ha).toBeLessThan(lach);
    const { nang } = chanNgang(chan, "wrong", lach);
    expect(nang).toBeGreaterThan(0.3);
    expect(nang).toBeLessThan(0.75);
    // cần còn cao hơn đầu người lái lúc Bạn chui qua (tới khi người lái qua khỏi cần)
    const cao = (t: number) => 0.98 + (chan.x - 1.25) * Math.tan(chanNgang(chan, "wrong", t).nang * 1.4);
    const p = V.tracks.p;
    expect(cao(p.find((q) => q[2] + 0.3 > chan.y)![0])).toBeGreaterThan(1.75);
    expect(gac).toBeLessThan(phanh);
    expect(phanh).toBeLessThan(lach);
    // dừng giữa cần chắn và đường ray, người gác đứng chắn phía trước, tàu tới sau khi Bạn đã dừng 1–2 s
    const cuoi = luc(p, suyt);
    expect(cuoi[4]).toBe(0);
    expect(cuoi[2] + v20.vehicles.xe_may.L / 2).toBeLessThan(-3.5);
    expect(luc(V.tracks.g, suyt)[2]).toBeGreaterThan(cuoi[2]);
    expect(V.outcome.collision).toBe(false);
    expect(V.outcome.suyt).toContain("Suýt");
    // Nên làm: giảm tốc vì đèn báo, trước khi nhìn thấy tàu; dừng hẳn trước khi tàu tới
    expect(moc(sc, "right", "giam_toc")[0]).toBeLessThan(moc(sc, "right", "seen")[0]);
    expect(moc(sc, "right", "wait")[0]).toBeLessThan(moc(sc, "right", "tau_qua", "h")[0]);
  });

  it("BM100: tàu thứ hai bị chính đoàn tàu thứ nhất che; toa nối liền đuôi đầu máy", () => {
    const sc = doc("BM100");
    const [t] = moc(sc, "wrong", "seen");
    const { h, t: a, t1, t2 } = sc.variants.wrong.tracks;
    expect(luc(h, t)[3]).not.toBe(luc(a, t)[3]);
    expect(luc(a, t)[1] - luc(t1, t)[1]).toBeCloseTo(18, 1);
    expect(luc(t1, t)[1] - luc(t2, t)[1]).toBeCloseTo(19.5, 1);
  });

  it("BM098: xe buýt chỉ đi khi người đi bộ đã sang hết, Bạn không vượt xe buýt", () => {
    const sc = doc("BM098");
    const { p, h, k } = sc.variants.right.tracks;
    const busDi = k.find((q) => q[4] > 0.05)![0];
    expect(luc(h, busDi)[1]).toBeLessThan(-3.6);
    p.forEach((q, i) => expect(q[2]).toBeLessThan(Math.max(k[i][2], -30)));
  });
});

describe("nhóm 21 – đường cao tốc", () => {
  const v21 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.filter((e) => e.type === loai && (!e.by || e.by === by)).map((e) => e.t);
  const luc = (tr: Scene["variants"]["right"]["tracks"][string], t: number) => tr[Math.max(0, tr.findIndex((q) => q[0] >= t) - 1)];
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );

  it("chỉ có ô tô, xe tải, xe khách trên cao tốc; biển đúng mã QCVN 41; xe hai bánh không có", () => {
    for (const id of ["BM101", "BM103", "BM105"]) {
      const sc = doc(id);
      for (const a of sc.actors) expect(["o_to_con", "o_to_suv", "xe_tai", "xe_khach", "nguoi_di_bo"], `${id} ${a.id}`).toContain(a.type);
      expect(sc.caoToc).toBe(true);
      expect(khongVachDiBo(sc, v21)).toBe(false);
      expect(sc.variants.wrong.outcome.collision, id).toBe(true);
      expect(sc.variants.right.outcome.collision, id).toBe(false);
    }
    expect(doc("BM101").signs.map((s) => s.code)).toEqual(["IE.467a"]);
    expect(doc("BM105").signs.map((s) => s.code)).toEqual(["IE.474"]);
  });

  it("BM101: xe tải che ô tô tới đúng mốc 'nhìn thấy'; Đừng làm không xi nhan, Nên làm xi nhan + ngoảnh nhìn rồi nhập sau xe tải", () => {
    const sc = doc("BM101");
    const [t] = moc(sc, "wrong", "seen");
    const khuat = (k: number) => tamNhinVe(sc, v21, "wrong", k).tt.ds.some((x) => x.actor.id === "h");
    for (const k of [0.4, 0.8]) expect(khuat(t - k), `trước ${k}`).toBe(true);
    expect(khuat(t + 0.4)).toBe(false);
    expect(sc.variants.wrong.xiNhan!.p).toEqual([]);
    const cach = moc(sc, "wrong", "collision")[0] - t;
    expect(cach).toBeGreaterThan(0.8);
    expect(cach).toBeLessThan(2.3);
    const xn = moc(sc, "right", "xi_nhan")[0];
    const vao = moc(sc, "right", "nhap_lan")[0];
    expect(vao - xn).toBeGreaterThan(3);
    expect(moc(sc, "right", "nhin").filter((k) => k > xn && k < vao).length).toBe(2);
    // nhập xong: ở sau đuôi xe tải ít nhất 35 m (TT 38/2024 Bảng 3, 60 km/h), còn trong làn tăng tốc lúc chuyển làn
    const het = sc.variants.right.duration;
    expect(tuThe(sc, "right", "t", het).x - tuThe(sc, "right", "p", het).x - 3.75 - 2.25).toBeGreaterThan(35);
    expect(tuThe(sc, "right", "p", vao).x).toBeGreaterThan(39);
  });

  it("BM103: Nên làm xe nép hẳn trong làn khẩn cấp, có đèn, cọc + dây rào, biển; Bạn không bước vào làn xe chạy và ra ngoài hộ lan", () => {
    const sc = doc("BM103");
    const MEP = -8.1;
    const xe = (id: string, v: "wrong" | "right") => tuThe(sc, v, id, 1).y + 0.9;
    expect(xe("o", "wrong")).toBeGreaterThan(MEP); // lấn vạch
    expect(xe("o2", "right")).toBeLessThan(MEP);
    expect(sc.actors.find((a) => a.id === "o")!.suCo).toBeUndefined();
    expect(sc.actors.find((a) => a.id === "o2")!.suCo).toBe(true);
    const dat = sc.objects.filter((o) => o.hien);
    expect(dat.map((o) => o.kind).sort()).toEqual(["rao_day", "triangle"]);
    for (const o of dat) {
      expect(hienVat(o, "wrong", 5)).toBe(false);
      expect(hienVat(o, "right", 1)).toBe(false);
      expect(hienVat(o, "right", 21)).toBe(true);
    }
    for (const q of sc.variants.right.tracks.p) expect(q[2]).toBeLessThan(MEP - 3 + 0.05);
    const cuoi = sc.variants.right.tracks.p.at(-1)!;
    const rao = sc.objects.filter((o) => o.kind === "guardrail" && o.y < 0 && o.y < MEP);
    expect(cuoi[2]).toBeLessThan(Math.min(...rao.map((o) => o.y)) - 1);
    // xe tải, ô tô đã ở làn trái khi đi ngang
    for (const id of ["t", "h"]) expect(luc(sc.variants.right.tracks[id], sc.variants.right.tracks[id].find((q) => q[1] > -20)![0])[2]).toBeCloseTo(-2.48, 1);
  });

  it("BM105: xe kia nằm trong điểm mù gương phải lúc Bạn cắt làn; Nên làm chuyển từng làn, vào làn giảm tốc trước chỗ tách", () => {
    const sc = doc("BM105");
    const [cat] = moc(sc, "wrong", "cat_lan");
    expect(tamNhinVe(sc, v21, "wrong", cat).tt.ds.some((x) => x.actor.id === "h")).toBe(true);
    const [l1] = moc(sc, "right", "chuyen_lan");
    const [l2] = moc(sc, "right", "vao_giam_toc");
    const p = sc.variants.right.tracks.p;
    const giua = p.filter((q) => q[0] > l1 && q[0] < l2 && Math.abs(q[2] + 9.98) < 0.05);
    expect(giua.length).toBeGreaterThanOrEqual(5); // đi thẳng ở làn phải trước khi chuyển tiếp
    expect(moc(sc, "right", "xi_nhan")[0]).toBeLessThan(l1 - 3);
    const [ra] = moc(sc, "right", "ra_cao_toc");
    expect(luc(p, ra)[2]).toBeCloseTo(-13.72, 1);
    expect(p.at(-1)![2]).toBeLessThan(-17);
  });
});

describe("nhóm 22 – hầm đường bộ", () => {
  const v22 = vocab as Vocab;
  const IDS = ["BM106", "BM107", "BM108", "BM109"];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    sc.variants[v].events.filter((e) => e.type === loai && (!e.by || e.by === by)).map((e) => e.t);
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v22, v, t).tt.ds.some((x) => x.actor.id === "h");

  it("xe nguy hiểm khuất tới đúng mốc 'nhìn thấy' ở cả hai cách làm; Đừng làm thấy quá muộn", () => {
    for (const id of IDS) {
      const sc = doc(id);
      expect(sc.moiTruong?.loai).toBe("ham");
      const [t] = moc(sc, "wrong", "seen");
      // web chỉ xét khuất trong 40 m quanh Bạn; BM109 vách hầm che tới khi còn ≈ 37 m nên lùi có 0,15 s
      expect(khuat(sc, "wrong", t - 0.15), `${id} trước`).toBe(true);
      expect(khuat(sc, "wrong", t + 0.35), `${id} sau`).toBe(false);
      const cach = moc(sc, "wrong", "collision")[0] - t;
      expect(cach, id).toBeGreaterThan(0.9);
      expect(cach, id).toBeLessThan(2.6);
      const [td] = moc(sc, "right", "seen");
      expect(khuat(sc, "right", td + 0.35), `${id} Nên làm`).toBe(false);
      // Nên làm thấy từ xa hơn và lúc đó chạy chậm hơn
      const xa = (v: "wrong" | "right", k: number) => {
        const [a, b] = [tuThe(sc, v, "p", k), tuThe(sc, v, "h", k)];
        return [Math.hypot(a.x - b.x, a.y - b.y), a.v];
      };
      expect(xa("right", td)[0], id).toBeGreaterThan(xa("wrong", t)[0] - 0.5);
      expect(xa("right", td)[1], id).toBeLessThan(xa("wrong", t)[1] * 0.8);
    }
  });

  it("BM106: Đừng làm không bật đèn; Nên làm bật đèn chiếu gần trước cửa hầm, theo sau xe tải ít nhất 20 m; có biển W.240", () => {
    const sc = doc("BM106");
    expect(denXe(sc, "wrong", "p", 5)).toBe("tat");
    const [bat] = moc(sc, "right", "bat_den");
    expect(tuThe(sc, "right", "p", bat).x).toBeLessThan(-40);
    expect(denXe(sc, "right", "p", bat + 0.1)).toBe("gan");
    for (let t = 0; t <= sc.variants.right.duration; t += 0.5) expect(tuThe(sc, "right", "h", t).x - tuThe(sc, "right", "p", t).x - 6).toBeGreaterThan(20);
    expect(sc.signs.map((s) => s.code)).toEqual(["W.240"]);
  });

  it("BM107: giảm tốc, hạ tấm chắn nắng từ trong hầm, giữ đúng làn, chỉ đi khi đèn xanh", () => {
    const sc = doc("BM107");
    for (const k of ["giam_toc", "che_nang"]) expect(tuThe(sc, "right", "p", moc(sc, "right", k)[0]).x).toBeLessThan(-20);
    for (const q of sc.variants.right.tracks.p) expect(q[2]).toBeCloseTo(-6.05, 2);
    expect(moc(sc, "right", "go")[0]).toBeGreaterThan(sc.variants.right.events.find((e) => e.type === "den_xanh")!.t);
  });

  it("BM108: xe hỏng có đèn khẩn cấp, cọc + dây rào, biển phía sau; Bạn dừng hẳn, chờ xe làn trái qua, xi nhan rồi mới vòng", () => {
    const sc = doc("BM108");
    expect(sc.actors.find((a) => a.id === "h")!.suCo).toBe(true);
    const h = tuThe(sc, "right", "h", 0).x;
    const rao = sc.objects.find((o) => o.kieu === "rao_day")!;
    const bien = sc.objects.find((o) => o.kind === "triangle")!;
    expect(rao.poly![0][0]).toBeLessThan(h - 2.25);
    expect(bien.x).toBeLessThan(rao.poly![0][0] - 5);
    const [dung] = moc(sc, "right", "wait");
    const [xn] = moc(sc, "right", "xi_nhan");
    const [di] = moc(sc, "right", "go");
    expect(tuThe(sc, "right", "p", dung + 1).v).toBeLessThan(0.1);
    expect(tuThe(sc, "right", "p", dung + 1).x + 2.25).toBeLessThan(bien.x - 8);
    expect(di).toBeGreaterThan(xn + 1.5);
    for (const id of ["l", "k"]) expect(tuThe(sc, "right", id, xn).x).toBeGreaterThan(tuThe(sc, "right", "p", xn).x + 10);
  });

  it("BM109: Đừng làm vượt tốc độ trên biển, Nên làm dưới 50 km/h trước khúc cong; không đổi làn trong hầm", () => {
    const sc = doc("BM109");
    expect(sc.signs.map((s) => s.code)).toEqual(["P.127", "W.201b"]);
    const vaoCua = (v: "wrong" | "right") => sc.variants[v].tracks.p.find((q) => q[1] >= 0)![4] * 3.6;
    expect(vaoCua("wrong")).toBeGreaterThan(60);
    expect(vaoCua("right")).toBeLessThan(40);
    for (const v of ["wrong", "right"] as const) expect(moc(sc, v, "xi_nhan")).toEqual([]);
  });
});

describe("nhóm 23 – vòng xuyến", () => {
  const v23 = vocab as Vocab;
  const IDS = ["BM111", "BM113", "BM114"];
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    (sc.variants[v].events as { t: number; type: string; by?: string }[]).filter((e) => e.type === loai && (e.by ?? by) === by).map((e) => e.t);
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v23, v, t).tt.ds.some((x) => x.actor.id === "h");

  it("mọi xe trong vòng chạy ngược chiều kim đồng hồ quanh đảo; bốn lối vào đều có biển R.303", () => {
    for (const id of IDS) {
      const sc = doc(id);
      expect(sc.signs.map((s) => s.code)).toEqual(["R.303", "R.303", "R.303", "R.303"]);
      for (const v of ["wrong", "right"] as const)
        for (const a of sc.actors)
          for (let t = 0; t < sc.variants[v].duration; t += 0.25) {
            const p = tuThe(sc, v, a.id, t);
            const r = Math.hypot(p.x, p.y);
            if (r > 21 || p.v < 0.5) continue;
            // hướng chạy hợp với hướng tiếp tuyến ngược chiều kim đồng hồ
            expect(Math.cos(p.h - Math.atan2(p.y, p.x) - Math.PI / 2), `${id} ${v} ${a.id} ${t}`).toBeGreaterThan(0.3);
          }
    }
  });

  it("BM111: ô tô sau xe tải bị thân xe che tới lúc Bạn đã vào; Nên làm dừng ở mép, chờ cả ô tô qua, nhìn trái rồi mới vào", () => {
    const sc = doc("BM111");
    const [vao] = moc(sc, "wrong", "vao_vong");
    const [thay] = moc(sc, "wrong", "seen");
    expect(thay).toBeGreaterThan(vao);
    expect(khuat(sc, "wrong", vao - 0.4)).toBe(true);
    expect(khuat(sc, "wrong", thay + 0.2)).toBe(false);
    expect(moc(sc, "wrong", "collision")[0] - thay).toBeGreaterThan(0.7);
    const [dung] = moc(sc, "right", "wait");
    const [di] = moc(sc, "right", "vao_vong");
    const [nhin] = moc(sc, "right", "nhin");
    const p = tuThe(sc, "right", "p", dung + 0.5);
    expect(p.v).toBeLessThan(0.1);
    expect(Math.hypot(p.x, p.y)).toBeGreaterThan(23.5);
    expect(nhin).toBeLessThan(di);
    for (const id of ["h", "t"]) expect(tuThe(sc, "right", id, nhin).x).toBeGreaterThan(p.x);
  });

  it("BM113: lúc nhìn thoáng qua ô tô đang khuất sau cây; Nên làm thấy sớm hơn và dừng nhường trước khi ô tô tới", () => {
    const sc = doc("BM113");
    const thongThoang = (v: "wrong" | "right", t: number) => {
      const [a, b] = [tuThe(sc, v, "p", t), tuThe(sc, v, "h", t)];
      const cay = sc.objects.find((o) => o.kind === "planter")!;
      // đoạn nối hai xe có cắt vòng tròn tiểu cảnh giữa đảo không
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const k = Math.min(1, Math.max(0, -(a.x * dx + a.y * dy) / (dx * dx + dy * dy)));
      return Math.hypot(a.x + k * dx, a.y + k * dy) > cay.l! / 2;
    };
    const [lieu] = moc(sc, "wrong", "tuong_trong");
    expect(thongThoang("wrong", lieu)).toBe(false);
    const [thayMuon] = moc(sc, "wrong", "seen");
    const [thaySom] = moc(sc, "right", "seen");
    expect(thaySom).toBeLessThan(thayMuon - 1.5);
    expect(thongThoang("right", thaySom + 0.2)).toBe(true);
    const [dung] = moc(sc, "right", "wait");
    const [di] = moc(sc, "right", "vao_vong");
    expect(tuThe(sc, "right", "p", dung + 0.5).v).toBeLessThan(0.1);
    expect(tuThe(sc, "right", "h", di).x).toBeGreaterThan(tuThe(sc, "right", "p", di).x + 5);
  });

  it("BM114: Đừng làm cắt từ làn trong không xi nhan; Nên làm xi nhan, nhìn, cho xe máy qua, sang làn ngoài rồi mới ra", () => {
    const sc = doc("BM114");
    expect(sc.variants.wrong.xiNhan!.p).toEqual([]);
    const [cat] = moc(sc, "wrong", "cat_ra");
    const p = tuThe(sc, "wrong", "p", cat);
    expect(Math.hypot(p.x, p.y)).toBeLessThan(17.5);
    const [xn] = moc(sc, "right", "xi_nhan");
    const [nhin] = moc(sc, "right", "nhin");
    const [doi] = moc(sc, "right", "chuyen_lan");
    const [ra] = moc(sc, "right", "ra_vong");
    expect(xn).toBeLessThan(nhin);
    expect(nhin).toBeLessThan(doi);
    expect(doi).toBeLessThan(ra);
    const [a, b] = [tuThe(sc, "right", "p", doi), tuThe(sc, "right", "h", doi)];
    // lúc đổi làn xe máy đã ở hẳn phía trước đầu ô tô
    expect((b.x - a.x) * Math.cos(a.h) + (b.y - a.y) * Math.sin(a.h)).toBeGreaterThan(3.5);
    const q = tuThe(sc, "right", "p", ra);
    expect(Math.hypot(q.x, q.y)).toBeGreaterThan(19.5);
  });
});

describe("nhóm 24 – bãi giữ xe và tầng hầm", () => {
  const v24 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string) =>
    (sc.variants[v].events as { t: number; type: string; by?: string }[]).filter((e) => e.type === loai && e.by === "p").map((e) => e.t);
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v24, v, t).tt.ds.some((x) => x.actor.id === "h");

  it("Đừng làm: ô tô khuất trước lúc nhìn thấy, sau đó thì hết khuất", () => {
    for (const id of ["BM117", "BM120"]) {
      const sc = doc(id);
      const [thay] = moc(sc, "wrong", "seen");
      expect(khuat(sc, "wrong", thay - 0.5), id).toBe(true);
      expect(khuat(sc, "wrong", thay + 0.3), id).toBe(false);
    }
  });

  it("BM117: Đừng làm lấn qua vạch tim liền; Nên làm thấy ô tô trong gương cầu trước khi thấy trực tiếp, dừng trong làn của mình, chờ ô tô qua", () => {
    const sc = doc("BM117");
    // lệch khỏi vạch tim: dương = sang làn ngược chiều
    const lech = (p: { x: number; y: number }) => (p.x < 6 ? Math.hypot(p.x - 6, Math.max(0, p.y)) : p.y) - 6;
    const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
    expect(lech({ x: va.x!, y: va.y! })).toBeGreaterThan(0.3);
    const [guong] = moc(sc, "right", "thay_guong");
    const [thay] = moc(sc, "right", "seen");
    const [dung] = moc(sc, "right", "wait");
    const [di] = moc(sc, "right", "go");
    expect(guong).toBeLessThan(thay - 1);
    expect(khuat(sc, "right", guong)).toBe(true);
    expect(tuThe(sc, "right", "p", dung + 0.5).v).toBeLessThan(0.1);
    expect(tuThe(sc, "right", "h", di).y).toBeLessThan(tuThe(sc, "right", "p", di).y);
    for (let t = 0; t < sc.variants.right.duration; t += 0.25) expect(lech(tuThe(sc, "right", "p", t))).toBeLessThan(-0.7);
    // gương treo ở vách ngoài khúc cong, từ gương nhìn thẳng được cả hai phía
    expect(sc.objects.filter((o) => o.kieu === "guong_cau")).toHaveLength(1);
  });

  it("BM117: dốc cao 2,85 m, ô tô đi từ mặt đất xuống, Bạn từ hầm đi lên", () => {
    const sc = doc("BM117");
    const z = (id: string, t: number) => {
      const p = tuThe(sc, "right", id, t);
      return caoDo(sc, p.x, p.y);
    };
    const het = sc.variants.right.duration;
    expect(z("h", 0)).toBeGreaterThan(2);
    expect(z("h", het)).toBe(0);
    expect(z("p", 0)).toBe(0);
    expect(z("p", het)).toBeGreaterThan(1.5);
  });

  it("BM120: Đừng làm lao ra không xi nhan; Nên làm xi nhan, dừng khi đầu xe còn trong ô đỗ, ô tô qua rồi mới nhập", () => {
    const sc = doc("BM120");
    expect(sc.variants.wrong.xiNhan!.p).toEqual([]);
    const [xn] = moc(sc, "right", "xi_nhan");
    const [dung] = moc(sc, "right", "wait");
    const [nhin] = moc(sc, "right", "nhin_hai_ben");
    const [di] = moc(sc, "right", "go");
    expect(xn).toBeLessThan(dung);
    expect(dung).toBeLessThan(nhin);
    expect(nhin).toBeLessThan(di);
    const p = tuThe(sc, "right", "p", dung + 0.5);
    expect(p.v).toBeLessThan(0.1);
    expect(p.y + 0.95).toBeLessThan(-3.45);
    expect(tuThe(sc, "right", "h", nhin).x).toBeGreaterThan(p.x + 4);
  });
});

describe("nhóm 25 – cảng biển và logistics", () => {
  const v25 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    (sc.variants[v].events as { t: number; type: string; by?: string }[]).filter((e) => e.type === loai && e.by === by).map((e) => e.t);
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v25, v, t).tt.ds.some((x) => x.actor.id === "h");

  it("BM121, BM125 Đừng làm: xe kia khuất trước lúc nhìn thấy, sau đó thì hết khuất", () => {
    for (const id of ["BM121", "BM125"]) {
      const sc = doc(id);
      const [thay] = moc(sc, "wrong", "seen");
      expect(khuat(sc, "wrong", thay - 0.4), id).toBe(true);
      expect(khuat(sc, "wrong", thay + 0.4), id).toBe(false);
    }
  });

  it("BM121: xe phục vụ đến từ bên phải Bạn; Nên làm giảm tốc, bấm còi, dừng trước ngã ba, xe kia qua rồi mới đi", () => {
    const sc = doc("BM121");
    expect(tuThe(sc, "right", "h", 0).y).toBeLessThan(-20);
    const vSai = sc.variants.wrong.tracks.p.filter((q) => q[0] < moc(sc, "wrong", "brake")[0]).map((q) => q[4]);
    expect(Math.min(...vSai)).toBeGreaterThan(6.9);
    const [giam] = moc(sc, "right", "giam_toc");
    const [coi] = moc(sc, "right", "coi");
    const [dung] = moc(sc, "right", "wait");
    const [di] = moc(sc, "right", "go");
    expect(giam).toBeLessThan(coi);
    expect(coi).toBeLessThan(dung);
    const p = tuThe(sc, "right", "p", dung + 0.4);
    expect(p.v).toBeLessThan(0.1);
    expect(p.x + 3.1).toBeLessThan(-5.9);
    expect(tuThe(sc, "right", "h", di).x).toBeLessThan(p.x);
  });

  it("BM122: thùng đang nâng che Bạn khỏi mắt người lái lúc va chạm; Nên làm chờ ở vạch, xe nâng qua hẳn mới sang trong vạch", () => {
    const sc = doc("BM122");
    const tVa = sc.variants.wrong.events.find((e) => e.type === "collision")!.t;
    expect(trongVungKhuat(sc, v25, "wrong", tVa - 0.2).some((x) => x.actor.id === "p")).toBe(true);
    const [bao] = moc(sc, "right", "bao_nguoi_lai");
    const [di] = moc(sc, "right", "go");
    expect(bao).toBeLessThan(di);
    expect(tuThe(sc, "right", "h", di).x - 5.5).toBeGreaterThan(3);
    for (let t = 0; t < sc.variants.right.duration; t += 0.25) {
      const p = tuThe(sc, "right", "p", t);
      if (p.y > -7.4) expect(Math.abs(p.x), `t=${t}`).toBeLessThan(1.5);
      if (t < di) expect(p.y).toBeLessThan(-7.5);
    }
  });

  it("BM123: rơ-moóc lùi trúng Bạn ngay sau đuôi; Nên làm đứng trên lối đi bộ tới khi xe dừng hẳn, người cảnh giới chỉ có ở Nên làm", () => {
    const sc = doc("BM123");
    const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
    expect(Math.abs(va.x!)).toBeLessThan(1.25);
    expect(trongVungKhuat(sc, v25, "wrong", va.t - 0.2).some((x) => x.actor.id === "p")).toBe(true);
    const g = sc.actors.find((a) => a.id === "g")!;
    expect(hienXe(sc, "wrong", g, 1)).toBe(false);
    expect(hienXe(sc, "right", g, 1)).toBe(true);
    const [nghe] = moc(sc, "right", "nghe_canh_gioi");
    const [xong] = moc(sc, "right", "xe_vao_cho", "h");
    const [di] = moc(sc, "right", "go");
    expect(nghe).toBeLessThan(di);
    expect(xong).toBeLessThan(di);
    expect(tuThe(sc, "right", "h", xong + 0.3).v).toBeLessThan(0.05);
    for (let t = 0; t < sc.variants.right.duration; t += 0.25) expect(tuThe(sc, "right", "p", t).y).toBeCloseTo(-4.6, 1);
  });

  it("BM125: Đừng làm len qua khe hàng container; Nên làm qua đường trong vạch, sau khi xe máy đã qua", () => {
    const sc = doc("BM125");
    const va = sc.variants.wrong.events.find((e) => e.type === "collision")!;
    expect(Math.abs(va.x!)).toBeLessThan(1.2);
    const [cho] = moc(sc, "right", "wait");
    const [di] = moc(sc, "right", "go");
    expect(cho).toBeLessThan(di);
    expect(tuThe(sc, "right", "h", di).x).toBeGreaterThan(-24);
    for (let t = di; t < sc.variants.right.duration; t += 0.25) expect(tuThe(sc, "right", "p", t).x).toBeCloseTo(-26, 1);
    // chờ ở vạch thì nhìn rõ xe máy đang tới, không bị hàng xe che
    expect(khuat(sc, "right", cho + 0.2)).toBe(false);
  });
});

describe("nhóm 26 – khu công nghiệp và nhà máy", () => {
  const v26 = vocab as Vocab;
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  const moc = (sc: Scene, v: "wrong" | "right", loai: string, by = "p") =>
    (sc.variants[v].events as { t: number; type: string; by?: string }[]).filter((e) => e.type === loai && e.by === by).map((e) => e.t);
  const tuThe = (sc: Scene, v: "wrong" | "right", id: string, t: number) =>
    poseOf(
      sc,
      v,
      sc.actors.find((a) => a.id === id)!,
      t,
    );
  const khuat = (sc: Scene, v: "wrong" | "right", t: number) => tamNhinVe(sc, v26, v, t).tt.ds.some((x) => x.actor.id === "h");

  it("BM126, BM128 Đừng làm: xe máy khuất trước lúc nhìn thấy, sau đó thì hết khuất; Bạn không giảm tốc trước đó", () => {
    for (const id of ["BM126", "BM128"]) {
      const sc = doc(id);
      const [thay] = moc(sc, "wrong", "seen");
      expect(khuat(sc, "wrong", thay - 0.4), id).toBe(true);
      expect(khuat(sc, "wrong", thay + 0.4), id).toBe(false);
      const v = sc.variants.wrong.tracks.p.filter((q) => q[0] <= thay).map((q) => q[4]);
      expect(Math.max(...v) - Math.min(...v), id).toBeLessThan(0.1);
    }
  });

  it("BM126: Nên làm dừng trước vỉa hè, nhích đầu xe nhưng chưa lấn lòng đường, xe máy qua hết mới ra", () => {
    const sc = doc("BM126");
    const [dung] = moc(sc, "right", "wait");
    const [nhich] = moc(sc, "right", "nhich");
    const [nhin] = moc(sc, "right", "nhin_hai_ben");
    const [di] = moc(sc, "right", "go");
    const mui = (t: number) => tuThe(sc, "right", "p", t).y + 3.75;
    expect(tuThe(sc, "right", "p", dung + 0.3).v).toBeLessThan(0.1);
    expect(mui(dung + 0.3)).toBeLessThan(-9.9);
    expect(tuThe(sc, "right", "h", nhich).x).toBeGreaterThan(5);
    expect(tuThe(sc, "right", "p", nhin + 0.3).v).toBeLessThan(0.1);
    expect(mui(nhin + 0.3)).toBeLessThan(-7);
    expect(tuThe(sc, "right", "e", di).x).toBeGreaterThan(5);
  });

  it("BM127: kiện hàng che Bạn khỏi mắt người lái lúc va chạm; Nên làm xe nâng chạy lùi, Bạn đứng ngoài lối xe tới khi xe qua", () => {
    const sc = doc("BM127");
    const tVa = sc.variants.wrong.events.find((e) => e.type === "collision")!.t;
    expect(trongVungKhuat(sc, v26, "wrong", tVa - 0.3).some((x) => x.actor.id === "p")).toBe(true);
    const h = sc.actors.find((a) => a.id === "h")!;
    expect(dangLui(sc, "wrong", h, 2)).toBe(false);
    expect(dangLui(sc, "right", h, 2)).toBe(true);
    const [di] = moc(sc, "right", "go");
    for (let t = 0; t < di; t += 0.25) expect(tuThe(sc, "right", "p", t).y).toBeLessThan(-4.4);
    expect(tuThe(sc, "right", "h", di).x).toBeGreaterThan(3.5);
  });

  it("BM128: xe buýt đỗ cách mép cổng ít nhất 5 m; Nên làm dừng theo hiệu, nhìn hai phía rồi nhập sát lề phải", () => {
    const sc = doc("BM128");
    const bus = sc.actors.find((a) => a.id === "bus")!;
    const cong = sc.objects.find((o) => o.kieu === "cong_nha_may")!;
    expect(cong.x - cong.l / 2 - (bus.static![0] + 5.5)).toBeGreaterThanOrEqual(5);
    const [hieu] = moc(sc, "right", "theo_bao_ve");
    const [nhin] = moc(sc, "right", "nhin_hai_ben");
    const [di] = moc(sc, "right", "go");
    expect(hieu).toBeLessThan(nhin);
    expect(nhin).toBeLessThan(di);
    expect(tuThe(sc, "right", "p", nhin + 0.2).v).toBeLessThan(0.1);
    const cuoi = sc.variants.right.tracks.p.at(-1)!;
    expect(cuoi[2]).toBeLessThan(-6);
    expect(tuThe(sc, "right", "h", di).x).toBeGreaterThan(6);
  });
});
