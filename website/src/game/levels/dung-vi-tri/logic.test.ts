import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_HEAVY, HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "../../logic/heavy";
import { pointInPolygon, rectCorners, toWorld } from "../../logic/geometry";
import { TRACTOR_RECT, TRAILER_RECT, tractorFrame, trailerFrame } from "../../logic/truck";
import { zonesAt } from "../../logic/blindZone";
import { BIKE_LENGTH, NB_WAIT, QUADRANTS, quadrantPolygon, STOP_LINE, STOP_LINE_WIDTH } from "../../logic/world";
import { ensureScenarios, LEVEL, POINTS_PER_ROUND, SCENARIOS } from "./config";
import { BIKE_HALF_LENGTH, frameFor, initialState, mistakesOf, playbackAt, preparedScenarios, reducer, scoreOf, tracesFor, type GameState } from "./logic";

ensureScenarios();

/** Màn chơi mặc định XE TẢI (heavy.ts): rẽ phải, chỗ bị thân xe quét là phía trước bên phải sát đầu xe. */
const SWEPT = "truoc-phai-sat";

describe("màn Đặt đúng vị trí – nội dung khớp hình học", () => {
  const prepared = preparedScenarios();

  for (const p of prepared) {
    const s = p.scenario;
    it(`${s.id}: các vị trí an toàn đúng như thiết kế`, () => {
      const safe = s.slots.filter((slot) => p.evaluations[slot.id].safe).map((slot) => slot.id);
      expect(safe.sort()).toEqual([...s.expectSafe].sort());
    });
    it(`${s.id}: có ít nhất 1 vị trí an toàn và 2 vị trí nguy hiểm`, () => {
      const unsafe = s.slots.filter((slot) => !p.evaluations[slot.id].safe);
      expect(s.expectSafe.length).toBeGreaterThanOrEqual(1);
      expect(unsafe.length).toBeGreaterThanOrEqual(2);
    });
    it(`${s.id}: mã lỗi đều có giải thích`, () => {
      for (const ev of Object.values(p.evaluations)) if (ev.code) expect(LEVEL.mistakeInfo[ev.code]).toBeDefined();
    });
  }

  it("rẽ phải: xe tải ôm cua quét trúng bạn chen lên phía trước bên phải (và chỗ sát thân xe nếu có)", () => {
    const p = prepared.find((x) => x.scenario.id === "re-phai")!;
    expect(p.evaluations[SWEPT].code).toBe("IN_TRUCK_PATH");
    if (p.evaluations["cho-noi"]) expect(p.evaluations["cho-noi"].code).toBe("IN_TRUCK_PATH");
  });

  it("chờ đèn: xe đạp điện dừng trước vạch dừng (không đè, không vượt), xe container dừng phía sau – không sát vạch", () => {
    // Mép vạch dừng phía xe hướng Bắc đi tới
    const stopEdge = -STOP_LINE - STOP_LINE_WIDTH / 2;
    for (const p of prepared.filter((x) => x.scenario.trafficLight)) {
      expect(p.scenario.front.y, p.scenario.id).toBeLessThanOrEqual(stopEdge - BIKE_LENGTH - 0.3);
      // Xe đạp điện quay cùng hướng xe container (hướng Bắc): bánh trước chưa chạm vạch
      for (const slot of p.scenario.slots) expect(p.slotWorld[slot.id].y + BIKE_LENGTH / 2, `${p.scenario.id} ${slot.id}`).toBeLessThan(stopEdge);
    }
  });

  it("chờ đèn: xe container dừng cách đủ xa – xe đạp điện dừng ở vạch ngay trước mũi xe nằm ngoài vùng mù, tài xế thấy", () => {
    for (const p of prepared.filter((x) => x.scenario.trafficLight)) {
      expect(p.scenario.front.y, p.scenario.id).toBeCloseTo(NB_WAIT.bigFrontY);
      const x = p.scenario.front.x;
      const atLine = [0, BIKE_HALF_LENGTH, -BIKE_HALF_LENGTH].map((d) => ({ x, y: NB_WAIT.bikeY + d }));
      expect(
        atLine.flatMap((q) => zonesAt(q, p.start)),
        p.scenario.id,
      ).toEqual([]);
      // Khung camera / sơ đồ 2D lấy cả vạch dừng: thấy được khoảng cách xe container chừa lại
      expect(frameFor(p).maxY, p.scenario.id).toBeGreaterThan(-STOP_LINE);
    }
  });

  it("“Chen vào sát trước mũi xe”: nằm trong vùng mù phía trước và trên đường xe chạy", () => {
    for (const id of ["re-phai", "di-thang"]) {
      const ev = prepared.find((x) => x.scenario.id === id)!.evaluations["truoc-mui"];
      expect(ev.zones, id).toContain("FRONT");
      expect(ev.code, id).toBe("IN_TRUCK_PATH");
    }
  });

  it("lùi xe: xe phía sau bị chạm, xe bên trái nằm trong vùng mù trái", () => {
    const p = prepared.find((x) => x.scenario.id === "lui-xe")!;
    expect(p.evaluations["sat-duoi"].code).toBe("IN_TRUCK_PATH");
    expect(p.evaluations["ben-trai"].code).toBe("IN_LEFT_BLIND_ZONE");
  });

  it("điểm tối đa khớp cấu hình màn", () => {
    expect(POINTS_PER_ROUND * SCENARIOS.length).toBe(LEVEL.maxScore);
  });
});

describe("máy trạng thái", () => {
  function playAll(pick: (round: number) => string): GameState {
    let s = initialState;
    for (let i = 0; i < SCENARIOS.length; i++) {
      s = reducer(s, { type: "select", slotId: pick(i) });
      s = reducer(s, { type: "confirm", t: 5 * (i + 1) });
      expect(s.phase).toBe("animating");
      s = reducer(s, { type: "animationDone" });
      s = reducer(s, { type: "next" });
    }
    return s;
  }

  it("chọn toàn đáp án an toàn → 100 điểm, không lỗi", () => {
    const s = playAll((i) => SCENARIOS[i].expectSafe[0]);
    expect(s.phase).toBe("done");
    expect(scoreOf(s.results)).toBe(100);
    expect(mistakesOf(s.results)).toEqual([]);
  });

  it("chọn toàn đáp án nguy hiểm → 0 điểm, mỗi vòng một lỗi kèm thời điểm", () => {
    const s = playAll((i) => SCENARIOS[i].slots.find((x) => !SCENARIOS[i].expectSafe.includes(x.id))!.id);
    expect(scoreOf(s.results)).toBe(0);
    const m = mistakesOf(s.results);
    expect(m).toHaveLength(SCENARIOS.length);
    expect(m[0].t).toBe(5);
    for (const x of m) expect(x.code).toMatch(/^[A-Z_]{2,40}$/);
  });

  it("bỏ qua hành động sai pha hoặc vị trí không tồn tại", () => {
    expect(reducer(initialState, { type: "confirm", t: 1 })).toBe(initialState);
    expect(reducer(initialState, { type: "next" })).toBe(initialState);
    expect(reducer(initialState, { type: "select", slotId: "khong-ton-tai" }).selected).toBeNull();
  });
});

describe("phát lại chuyển động", () => {
  const prepared = preparedScenarios();
  const rePhai = prepared.find((x) => x.scenario.id === "re-phai")!;

  it("vị trí an toàn: xe chạy hết quãng đường", () => {
    const f = playbackAt(rePhai, "phia-sau", 1e6);
    expect(f.done).toBe(true);
    expect(f.hit).toBe(false);
    expect(f.distance).toBeCloseTo(rePhai.sim.total);
  });

  it("vị trí bị quét: xe dừng tại điểm chạm", () => {
    const f = playbackAt(rePhai, SWEPT, 1e6);
    expect(f.hit).toBe(true);
    expect(f.distance).toBeCloseTo(rePhai.evaluations[SWEPT].contactIndex * rePhai.sim.ds);
  });

  it("chưa hết giờ thì chưa xong", () => {
    expect(playbackAt(rePhai, "phia-sau", 0.5).done).toBe(false);
  });

  it("vệt quét chỉ có khi xe rẽ", () => {
    expect(tracesFor(rePhai, "phia-sau")?.rear.length).toBeGreaterThan(10);
    const thang = prepared.find((x) => x.scenario.id === "di-thang")!;
    expect(tracesFor(thang, "phia-sau-phai")).toBeNull();
  });
});

describe("xe không leo vỉa hè khi rẽ", () => {
  it("mọi góc thân xe nằm ngoài vỉa hè trong suốt quá trình rẽ", () => {
    for (const p of preparedScenarios().filter((x) => x.scenario.signal === "left" || x.scenario.signal === "right")) {
      const curbs = QUADRANTS.map(([sx, sy]) => quadrantPolygon(sx, sy, 0).map((q) => ({ u: q.x, v: q.y })));
      for (const st of p.sim.states) {
        for (const [frame, rect] of [
          [tractorFrame(st), TRACTOR_RECT],
          [trailerFrame(st), TRAILER_RECT],
        ] as const) {
          for (const c of rectCorners(rect)) {
            const w = toWorld(c, frame);
            for (const poly of curbs) expect(pointInPolygon({ u: w.x, v: w.y }, poly), `${p.scenario.id} leo lề`).toBe(false);
          }
        }
      }
    }
  });
});

// GĐ5 vùng mù hình học: cùng một màn cho cả 6 loại xe – vị trí các ô dời theo hình học từng xe, ý định thiết kế giữ nguyên.
describe("màn Đặt đúng vị trí – cả 6 loại xe", () => {
  afterAll(() => setHeavy(DEFAULT_HEAVY));
  for (const id of LEVEL_HEAVY_IDS)
    it(`${id}: mọi ô đúng ý định (an toàn / vùng mù / đường xe quét), có ô an toàn và ô nguy hiểm, các ô không chồng nhau`, () => {
      setHeavy(id);
      for (const p of preparedScenarios()) {
        const s = p.scenario;
        for (const slot of s.slots) {
          const ev = p.evaluations[slot.id];
          const where = `${s.id}/${slot.id} (${slot.at.u}, ${slot.at.v})`;
          if (slot.want === "safe") expect(ev.safe, where).toBe(true);
          else if (slot.want === "path") expect([ev.code, ev.contactIndex > 0], where).toEqual(["IN_TRUCK_PATH", true]);
          else expect([ev.contactIndex, ev.zones], where).toEqual([-1, [slot.want]]);
        }
        expect(s.expectSafe.length, s.id).toBeGreaterThanOrEqual(1);
        expect(s.slots.filter((x) => !p.evaluations[x.id].safe).length, s.id).toBeGreaterThanOrEqual(2);
        for (const a of s.slots)
          for (const b of s.slots) if (a !== b) expect(Math.hypot(a.at.u - b.at.u, a.at.v - b.at.v), `${s.id} ${a.id}/${b.id}`).toBeGreaterThanOrEqual(1.6);
        for (const ev of Object.values(p.evaluations)) if (ev.code) expect(LEVEL.mistakeInfo[ev.code]).toBeDefined();
        // tên tình huống gọi đúng loại xe đang chọn
        expect(s.title.toLowerCase(), s.id).toContain(HEAVY[id].name);
      }
    });
});
