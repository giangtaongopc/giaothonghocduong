import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { apVungMu, type VungMuBo } from "../vungMu";
import type { Scene, Vocab } from "./types";
import {
  bongChe,
  DY,
  giaoKhoang,
  hopKhoang,
  khoangDaGiac,
  matDiDuoc,
  hinhThang,
  tamNhinVe,
  thay,
  tinhTamNhin,
  trangThaiKhuat,
  truKhoang,
  vungQuet,
  type Khoang,
} from "./tamNhin";
import { poseOf } from "./engine";

const D = resolve(__dirname, "../../data/diem-mu/scenes");
const vocab = apVungMu(
  JSON.parse(readFileSync(resolve(D, "vocab.json"), "utf8")) as Vocab,
  JSON.parse(readFileSync(resolve(D, "../vung-mu.json"), "utf8")) as VungMuBo,
);
const canh = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
/** Khoảng đi được tại toạ độ (x, y). */
const diDuoc = (s: Scene, x: number, y: number) => {
  const m = matDiDuoc(s);
  const k = m.dai[Math.floor((y - m.y0) / DY)] ?? [];
  return k.some(([a, b]) => x >= a && x <= b);
};
const trongLop = (y0: number, m: Map<number, Khoang>, x: number, y: number) => (m.get(Math.floor((y - y0) / DY)) ?? []).some(([a, b]) => x >= a && x <= b);

describe("phép tính khoảng một chiều", () => {
  it("hợp, giao, trừ", () => {
    expect(hopKhoang([[0, 2]], [[1, 3]], [[5, 6]])).toEqual([
      [0, 3],
      [5, 6],
    ]);
    expect(
      giaoKhoang(
        [
          [0, 3],
          [5, 8],
        ],
        [[2, 6]],
      ),
    ).toEqual([
      [2, 3],
      [5, 6],
    ]);
    expect(
      truKhoang(
        [[0, 10]],
        [
          [2, 3],
          [5, 6],
        ],
      ),
    ).toEqual([
      [0, 2],
      [3, 5],
      [6, 10],
    ]);
    expect(truKhoang([[0, 1]], [[-1, 2]])).toEqual([]);
  });
  it("cắt đa giác lõm theo đường ngang (chẵn – lẻ)", () => {
    // chữ U: hai cột x 0–1 và 3–4 nối đáy y 0–1
    const u: [number, number][] = [
      [0, 0],
      [4, 0],
      [4, 3],
      [3, 3],
      [3, 1],
      [1, 1],
      [1, 3],
      [0, 3],
    ];
    expect(khoangDaGiac(u, 2)).toEqual([
      [0, 1],
      [3, 4],
    ]);
    expect(khoangDaGiac(u, 0.5)).toEqual([[0, 4]]);
  });
  it("hình thang nối hai đường liền nhau, chỗ đổi số khoảng thì vẽ nửa dải", () => {
    const m = new Map<number, Khoang>([
      [0, [[0, 1]]],
      [1, [[0.5, 2]]],
      [
        2,
        [
          [0, 1],
          [3, 4],
        ],
      ],
    ]);
    const o: number[][] = [];
    hinhThang(10, m, (a0, b0, ya, a1, b1, yb) => o.push([a0, b0, +ya.toFixed(2), a1, b1, +yb.toFixed(2)]));
    expect(o).toEqual([
      [0, 1, 10, 0.5, 2, 10.2],
      [0.5, 2, 10.2, 0.5, 2, 10.3],
      [0, 1, 10.3, 0, 1, 10.4],
      [3, 4, 10.3, 3, 4, 10.4],
      [0, 1, 10.4, 0, 1, 10.5],
      [3, 4, 10.4, 3, 4, 10.5],
    ]);
  });
});

describe("mặt đi được", () => {
  it("BM021: không có trong nhà, có trên lòng đường", () => {
    const s = canh("BM021");
    const nha = s.objects.find((o) => o.kind === "building" && !o.z0)!;
    expect(diDuoc(s, nha.x, nha.y)).toBe(false);
    const p = s.variants.wrong.tracks.p[0];
    expect(diDuoc(s, p[1], p[2])).toBe(true);
  });
  it("cảnh cầu qua sông: dưới gầm cầu (khoảng trên sông) chỉ tính mặt cầu, ngoài dải cầu không có mặt nước", () => {
    const s = [...Array(41).keys()]
      .map((i) => `BM${String(i + 1).padStart(3, "0")}`)
      .flatMap((id) => {
        try {
          return [canh(id)];
        } catch {
          return [];
        }
      });
    const cau = s.find((x) => x.terrain?.gam && x.ground.some((g) => g.kind === "water"));
    expect(cau?.id).toBe("BM037");
    if (!cau) return;
    // mặt cầu trên sông đi được (cả hai làn), mặt nước ngoài dải cầu thì không
    const g = cau.terrain!.gam!;
    for (const y of [-1.75, 1.75]) expect(diDuoc(cau, (g[0] + g[1]) / 2, y)).toBe(true);
    expect(diDuoc(cau, (g[0] + g[1]) / 2, cau.terrain!.y1 + 10)).toBe(false);
    const nuoc = cau.ground.find((g) => g.kind === "water" && !g.doc)!;
    const ngoai = nuoc.poly.find(([, y]) => y < cau.terrain!.y0 - 1 || y > cau.terrain!.y1 + 1);
    if (ngoai) {
      const [cx, cy] = nuoc.poly.reduce(([a, b], [x, y]) => [a + x / nuoc.poly.length, b + y / nuoc.poly.length], [0, 0]);
      if (cy < cau.terrain!.y0 || cy > cau.terrain!.y1) expect(diDuoc(cau, cx, cy)).toBe(false);
    }
  });
});

describe("bóng che theo chiều cao", () => {
  const mat = { x: 0, y: 0, z: 1.4, dat: 0 };
  const hop = (dinh: number) => ({
    day: [
      [5, -1],
      [6, -1],
      [6, 1],
      [5, 1],
    ] as [number, number][],
    dinh,
  });
  it("vật cao hơn mắt: bóng dài tới bán kính", () => {
    const b = bongChe(mat, hop(3), 1.6, 25)!;
    expect(Math.max(...b.map((p) => p[0]))).toBeGreaterThan(24);
  });
  it("vật thấp hơn đầu người: không che", () => {
    expect(bongChe(mat, hop(1.2), 1.6, 25)).toBeNull();
  });
  it("vật thấp hơn mắt, cao hơn người thấp: bóng ngắn", () => {
    // mắt 1,4; vật 1,2; người 1,0 → D = 5·(1,4 − 1,0)/(1,4 − 1,2) = 10 m
    const b = bongChe(mat, hop(1.2), 1.0, 25)!;
    expect(Math.max(...b.map((p) => p[0]))).toBeGreaterThan(9.5);
    expect(Math.max(...b.map((p) => p[0]))).toBeLessThan(12.5);
  });
  it("mắt nằm trong vật: không tính", () => {
    expect(bongChe({ x: 5.5, y: 0, z: 1.4, dat: 0 }, hop(3), 1.6)).toBeNull();
  });
});

describe("tầm nhìn trên cảnh thật", () => {
  it("vùng mù và bóng che chỉ nằm trên mặt đi được, hai lớp không chồng nhau", () => {
    for (const id of ["BM011", "BM016", "BM021", "BM036"]) {
      const s = canh(id);
      const md = matDiDuoc(s);
      const kq = tinhTamNhin(s, vocab, "wrong", 3);
      for (const l of [...kq.lop, ...(kq.ban ? [kq.ban] : [])])
        for (const [i, k] of [...l.mu, ...l.che, ...l.muThap]) expect(giaoKhoang(k, md.dai[i])).toEqual(k.filter(([a, b]) => b > a));
      // tím chỉ tính từ mắt Bạn, trong 40 m
      for (const l of kq.lop) expect(l.che.size).toBe(0);
      if (kq.ban) for (const [i] of kq.ban.che) expect(Math.abs(kq.y0 + i * DY - kq.ban.mat.y)).toBeLessThan(40);
    }
  });
  it("BM016 xe container: có vùng mù đỏ quanh xe", () => {
    const s = canh("BM016");
    const kq = tinhTamNhin(s, vocab, "wrong", 2);
    expect(kq.lop.length).toBeGreaterThan(0);
    expect(kq.lop[0].mu.size).toBeGreaterThan(20);
  });
  it("tamNhinVe dùng lại kết quả cùng thời điểm", () => {
    const s = canh("BM021");
    const a = tamNhinVe(s, vocab, "wrong", 4.03);
    expect(tamNhinVe(s, vocab, "wrong", 4.03)).toBe(a);
    for (const l of a.kq.lop) expect(trongLop(a.kq.y0, l.mu, l.mat.x + 1000, l.mat.y)).toBe(false);
  });
  it("BM037: trên đỉnh cầu (lúc va chạm) ô tô vẫn có vùng mù góc sau", () => {
    const s = canh("BM037");
    const va = s.variants.wrong.events.find((e) => e.type === "collision")!;
    const h = tinhTamNhin(s, vocab, "wrong", va.t).lop.find((l) => l.id === "h")!;
    expect(h.mu.size).toBeGreaterThan(20);
  });
  it("BM037: xe máy trong vùng mù xe tải → khuất vì vùng mù", () => {
    const s = canh("BM037");
    const tt = trangThaiKhuat(s, vocab, "wrong", 3);
    expect(tt.ds.find((d) => d.actor.id === "p")?.lyDo).toBe("vung_mu");
  });
});

// Đối chiếu với mốc "seen" do bộ sinh cảnh nhóm 5–7 tính bằng hình học riêng (nhom5.ts nhinThay – mặt phẳng, nhà che):
// 0,4 s trước mốc người nhìn còn bị che, 0,4 s sau mốc đã thấy. (BM002 – trẻ đứng giữa hai ô tô cao hơn tầm mắt em: theo chiều cao
// thì em vẫn bị che – không đưa vào.)
describe("nhìn nhau khớp mốc thấy nhau của cảnh", () => {
  for (const id of ["BM004", "BM005", "BM010", "BM021", "BM022", "BM028", "BM036", "BM037", "BM040"])
    it(id, () => {
      const s = canh(id);
      for (const v of ["wrong", "right"] as const)
        for (const e of s.variants[v].events.filter((e) => e.type === "seen" && e.t > 1)) {
          const a = s.actors.find((x) => x.id === e.by)!;
          const b = s.actors.find((x) => x.id === e.target)!;
          expect(thay(s, vocab, v, e.t + 0.4, a, b).thay, `${id} ${v} ${e.by}→${e.target} sau ${e.t}`).toBe(true);
          expect(thay(s, vocab, v, e.t - 0.4, a, b).lyDo, `${id} ${v} ${e.by}→${e.target} trước ${e.t}`).toBe("bi_che");
        }
    });
});

describe("GĐ3 – khi rẽ", () => {
  const dienTich = (m: Map<number, Khoang>) => [...m.values()].flat().reduce((s, [a, b]) => s + (b - a) * DY, 0);
  it("xe đi thẳng (BM011 xe tải) không có vùng quét", () => {
    const s = canh("BM011");
    for (const v of ["wrong", "right"] as const)
      for (let t = 0; t < s.variants[v].duration; t += 0.5) expect(vungQuet(s, vocab, v, t).filter((q) => q.id === "h")).toEqual([]);
  });
  it("BM016 container rẽ phải: vùng quét nằm phía trong cua (bên phải xe)", () => {
    const s = canh("BM016");
    const t = 8;
    const q = vungQuet(s, vocab, "right", t).find((x) => x.id === "h")!;
    expect(dienTich(q.dai)).toBeGreaterThan(15);
    // so với trục xe giữa lúc t và lúc kết thúc nhìn trước: phần lớn diện tích ở bên phải (ngang < 0)
    const p = poseOf(
      s,
      "right",
      s.actors.find((a) => a.id === "h")!,
      t,
    );
    let phai = 0;
    let trai = 0;
    for (const [i, k] of q.dai)
      for (const [a, b] of k) {
        const y = matDiDuoc(s).y0 + i * DY;
        const x = (a + b) / 2;
        const ngang = -(x - p.x) * Math.sin(p.h) + (y - p.y) * Math.cos(p.h);
        if (ngang < 0) phai += (b - a) * DY;
        else trai += (b - a) * DY;
      }
    expect(phai).toBeGreaterThan(trai * 2);
  });
  it("vùng quét chỉ nằm trên mặt đi được", () => {
    const s = canh("BM034");
    const md = matDiDuoc(s);
    for (const q of vungQuet(s, vocab, "right", 12)) for (const [i, k] of q.dai) expect(giaoKhoang(k, md.dai[i])).toEqual(k);
  });
  it("xi nhan bật → vùng bên rẽ (nằm trong vùng mù) được tô thêm; không xi nhan thì rỗng", () => {
    const s = canh("BM016");
    const l = tinhTamNhin(s, vocab, "wrong", 5, { che: false }).lop.find((x) => x.id === "h")!;
    expect(l.xiNhan).toBe(-1);
    expect(l.muNoi.size).toBeGreaterThan(10);
    for (const [i, k] of l.muNoi) expect(giaoKhoang(k, l.mu.get(i) ?? [])).toEqual(k);
    const s2 = canh("BM011");
    for (const x of tinhTamNhin(s2, vocab, "wrong", 2, { che: false }).lop) if (x.xiNhan === 0) expect(x.muNoi.size).toBe(0);
  });
});

describe("vùng tím = chỗ Bạn không thấy (nhóm 08)", () => {
  it("BM040: tím tính từ mắt Bạn, ô tô sau hàng trụ có vòng tím trước lúc Bạn thấy", () => {
    const s = canh("BM040");
    const kq = tinhTamNhin(s, vocab, "wrong", 10);
    expect(kq.ban?.id).toBe("p");
    expect(kq.ban!.che.size).toBeGreaterThan(10);
    const seen = s.variants.wrong.events.find((e) => e.type === "seen" && e.by === "p")!;
    const tt = trangThaiKhuat(s, vocab, "wrong", seen.t - 0.5, tinhTamNhin(s, vocab, "wrong", seen.t - 0.5));
    expect(tt.ds.find((d) => d.actor.id === "h")?.lyDo).toBe("bi_che");
  });
});
