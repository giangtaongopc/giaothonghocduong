import { describe, expect, it } from "vitest";
import rules from "../../../supabase/functions/_shared/law36Rules.json";
import { layoutOf, noteAt, poseAt, ROAD_CASES, simulateRoad, type RoadResult } from "./roadSim";

const units = (rules as { units: Record<string, unknown> }).units;
const codesOf = (r: RoadResult, id: string) => [...new Set(r.notes.filter((n) => n.id === id).map((n) => n.code))];
const minGap = (r: RoadResult) => {
  // khoảng cách nhỏ nhất giữa hai xe (theo hình chữ nhật thân xe, xấp xỉ bằng các điểm dọc thân) – không được chạm nhau
  const cars = r.actors.filter((a) => a.kind !== "hoc-sinh");
  let best = Infinity;
  const n = r.frames[cars[0].id].length;
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < cars.length; a++)
      for (let b = a + 1; b < cars.length; b++) {
        const A = r.frames[cars[a].id][i];
        const B = r.frames[cars[b].id][i];
        for (let u = 0; u <= 1; u += 0.25)
          for (let w = 0; w <= 1; w += 0.25) {
            const ax = A.x - Math.cos(A.h) * cars[a].len * u;
            const ay = A.y - Math.sin(A.h) * cars[a].len * u;
            const bx = B.x - Math.cos(B.h) * cars[b].len * w;
            const by = B.y - Math.sin(B.h) * cars[b].len * w;
            const dx = Math.abs(ax - bx);
            const dy = Math.abs(ay - by) - (cars[a].width + cars[b].width) / 2;
            if (dx < 1.2) best = Math.min(best, dy);
          }
      }
  }
  return best;
};

describe("đoạn đường có tình huống", () => {
  it("chạy lại cho cùng kết quả, mọi mã luật có trong danh mục", () => {
    for (const c of ROAD_CASES)
      for (const contrast of [false, true]) {
        const a = simulateRoad(c, contrast);
        expect(JSON.stringify(simulateRoad(c, contrast))).toBe(JSON.stringify(a));
        expect(a.duration).toBeLessThan(60);
        for (const n of a.notes) for (const l of n.laws) expect(units[l], l).toBeTruthy();
      }
  });

  it("các xe không chạm nhau", () => {
    for (const c of ROAD_CASES) for (const contrast of [false, true]) expect(minGap(simulateRoad(c, contrast)), `${c} ${contrast}`).toBeGreaterThan(0.1);
  });

  it("trường học: dừng trước vạch khi học sinh qua đường, xe sau không vượt; không có học sinh thì chỉ đi chậm", () => {
    const r = simulateRoad("truong-hoc");
    const [x0] = layoutOf("truong-hoc").crosswalk!;
    expect(codesOf(r, "A")).toContain("dung-nhuong-di-bo");
    expect(codesOf(r, "B")).toContain("khong-vuot");
    expect(codesOf(r, "C")).toContain("dung-nhuong-di-bo");
    expect(codesOf(r, "H1")).toEqual(["qua-duong"]);
    // không xe nào ở trên vạch khi còn học sinh trên lòng đường
    for (let i = 0; i < r.frames.A.length; i++) {
      const onRoad = ["H1", "H2", "H3"].some((h) => Math.abs(r.frames[h][i].y) < 3.5);
      if (!onRoad) continue;
      for (const id of ["A", "B"]) expect(r.frames[id][i].x, `${id} lúc ${i}`).toBeLessThan(x0);
    }
    const n = simulateRoad("truong-hoc", true);
    expect(codesOf(n, "A")).toEqual(["cham-khu-truong"]);
    const a = n.frames.A.filter((p) => p.x > -30 && p.x < 30);
    expect(Math.max(...a.map((p) => p.v))).toBeLessThanOrEqual(5.5 + 1e-9);
    expect(Math.min(...a.map((p) => p.v))).toBeGreaterThan(4);
  });

  it("công trường: xe bị chắn chờ xe ngược chiều qua hết rồi mới tránh; không có xe ngược chiều thì không dừng", () => {
    const r = simulateRoad("cong-truong");
    expect(codesOf(r, "A")).toEqual(expect.arrayContaining(["cho-xe-nguoc-chieu", "tranh-cong-trinh"]));
    const waitEnd = r.notes.find((x) => x.id === "A" && x.code === "cho-xe-nguoc-chieu")!.to;
    const i = Math.round(waitEnd / r.dt);
    // lúc A rời chỗ chờ, đuôi xe tải C (đi Tây) đã qua khỏi đoạn hẹp
    expect(r.frames.C[i].x + 8).toBeLessThan(-12);
    const n = simulateRoad("cong-truong", true);
    expect(codesOf(n, "A")).not.toContain("cho-xe-nguoc-chieu");
    expect(Math.min(...n.frames.A.map((p) => p.v))).toBeGreaterThan(3);
    // rào chắn làn đi Đông: xe đi qua đoạn thi công ở phần đường bên trái
    const w = layoutOf("cong-truong").works!;
    for (const res of [r, n]) for (const p of res.frames.A) if (p.x > w.from && p.x < w.to) expect(p.y).toBeGreaterThan(0.5);
  });

  it("đám cháy: có tín hiệu ưu tiên thì các xe nhường, đi sát lề; không tín hiệu thì xe chữa cháy đi như xe thường", () => {
    const r = simulateRoad("dam-chay");
    for (const id of ["A", "B", "C", "D"]) expect(codesOf(r, id), id).toContain("nhuong-uu-tien");
    expect(codesOf(r, "F")).toEqual(["xe-uu-tien", "do-xe-chua-chay"]);
    const t = r.notes.find((x) => x.id === "A" && x.code === "nhuong-uu-tien")!;
    const p = poseAt(r.frames.A, r.dt, (t.from + t.to) / 2);
    expect(p.y).toBeLessThan(-2.2);
    expect(noteAt(r, "F", r.duration)?.code).toBe("do-xe-chua-chay");
    const n = simulateRoad("dam-chay", true);
    expect(codesOf(n, "A")).not.toContain("nhuong-uu-tien");
    expect(codesOf(n, "F")[0]).toBe("khong-tin-hieu");
    // xe chữa cháy không vượt được xe A
    for (let i = 0; i < n.frames.F.length; i++) if (n.frames.F[i].x < 25) expect(n.frames.F[i].x).toBeLessThan(n.frames.A[i].x - 4.6);
  });
});
