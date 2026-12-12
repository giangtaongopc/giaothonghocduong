// "TỰ DỰNG NGÃ TƯ" (đặc tả mục 7): chọn loại nút giao + CÁCH ĐIỀU KHIỂN (máy tự đặt biển / đèn theo QCVN 41), thêm xe
// (kể cả xe ưu tiên) + hướng đi → "Giải": thứ tự đi + giải thích từng bước kèm căn cứ, hoặc "Luật không đủ xác định".
//  - Đèn: hệ thống 4 cột đèn chạy theo CHU KỲ (hai trục ngược pha, xanh → vàng → đỏ, đồng hồ đếm lùi) – không chọn đèn
//    từng nhánh lẻ (tránh cảnh vô lý hai trục cùng xanh). Lời giải cập nhật theo màu đèn đang sáng.
//  - Biển tự sinh: đường ưu tiên → I.401 (ngã tư) / W.207 (ngã ba) trên đường chính, W.208 hoặc R.122 trên đường nhánh;
//    vòng xuyến có / không có biển R.303.
// Dùng chung cho trang công khai (trình diễn) và trang quản trị (lưu thành câu chờ duyệt – onSave).
import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Map as MapIcon, Maximize2, Minimize2, Pause, Play, Plus, Save, Trash2 } from "lucide-react";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import {
  moveOfTurn,
  norm180,
  turnAngle,
  type Arm,
  type EmergencyClass,
  type Move,
  type Officer,
  type Scene,
  type Vehicle,
  type VehicleKind,
} from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { solve, type Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { Button } from "@/components/ui";
import { arrowCycleAt, axisOfAngle, cycleAt, type Axis } from "./lightCycle";
import { RingNote } from "./RingNote";
import { YieldDiagram } from "./YieldDiagram";
import { YieldScene3D, type CamView } from "./YieldScene3D";
import { useYieldText } from "./yieldText";

type Kind = "nga-ba" | "nga-tu" | "vong-xuyen";
type Control = "khong" | "uu-tien" | "dung-lai" | "den" | "den-mui-ten" | "nguoi" | "co-bien" | "khong-bien";

const ARMS = [
  { id: "bac", name: "Bắc", angle: 90 },
  { id: "dong", name: "Đông", angle: 0 },
  { id: "nam", name: "Nam", angle: 270 },
  { id: "tay", name: "Tây", angle: 180 },
] as const;
const CONTROLS: Record<Kind, { v: Control; t: string }[]> = {
  "nga-tu": [
    { v: "den", t: "Đèn tín hiệu (chu kỳ, đếm lùi)" },
    { v: "den-mui-ten", t: "Đèn mũi tên – pha rẽ trái riêng" },
    { v: "uu-tien", t: "Đường ưu tiên – biển W.208 ở đường nhánh" },
    { v: "dung-lai", t: "Đường ưu tiên – biển R.122 STOP ở đường nhánh" },
    { v: "nguoi", t: "Người điều khiển giao thông" },
    { v: "khong", t: "Không có báo hiệu" },
  ],
  "nga-ba": [
    { v: "uu-tien", t: "Đường ưu tiên – biển W.208 ở đường nhánh" },
    { v: "dung-lai", t: "Đường ưu tiên – biển R.122 STOP ở đường nhánh" },
    { v: "nguoi", t: "Người điều khiển giao thông" },
    { v: "khong", t: "Không có báo hiệu" },
  ],
  "vong-xuyen": [
    { v: "co-bien", t: "Có biển R.303 (vòng xuyến có báo hiệu)" },
    { v: "khong-bien", t: "Không có biển vòng xuyến" },
  ],
};
/** Nhóm theo Luật 36 Điều 34 (xe thô sơ khoản 2, xe cơ giới khoản 1) + xe ưu tiên Điều 27 khoản 2. */
type KindGroup = "tho-so" | "hai-banh" | "o-to" | "uu-tien";
const GROUP_NAME: Record<KindGroup, string> = {
  "tho-so": "Xe thô sơ",
  "hai-banh": "Xe hai bánh có động cơ",
  "o-to": "Xe ô tô",
  "uu-tien": "Xe ưu tiên",
};
const KINDS: { v: VehicleKind; t: string; g: KindGroup; e?: EmergencyClass }[] = [
  { v: "xe-dap", t: "Xe đạp", g: "tho-so" },
  { v: "xe-dap-dien", t: "Xe đạp điện", g: "tho-so" },
  { v: "xich-lo", t: "Xích lô", g: "tho-so" },
  { v: "xe-may-dien", t: "Xe máy điện", g: "hai-banh" },
  { v: "xe-gan-may", t: "Xe gắn máy", g: "hai-banh" },
  { v: "mo-to", t: "Xe mô tô", g: "hai-banh" },
  { v: "xe-con", t: "Xe con", g: "o-to" },
  { v: "xe-buyt", t: "Xe buýt", g: "o-to" },
  { v: "xe-khach", t: "Xe khách", g: "o-to" },
  { v: "xe-tai", t: "Xe tải", g: "o-to" },
  { v: "xe-bon", t: "Xe bồn", g: "o-to" },
  { v: "xe-container", t: "Xe container", g: "o-to" },
  { v: "xe-chua-chay", t: "Xe chữa cháy đi làm nhiệm vụ", g: "uu-tien", e: "a" },
  { v: "xe-cong-an", t: "Xe công an đi làm nhiệm vụ khẩn cấp", g: "uu-tien", e: "b" },
  { v: "xe-quan-su", t: "Xe quân sự đi làm nhiệm vụ khẩn cấp", g: "uu-tien", e: "b" },
  { v: "xe-cuu-thuong", t: "Xe cứu thương đi làm nhiệm vụ cấp cứu", g: "uu-tien", e: "c" },
];
const LETTERS = "ABCDEFGH";
const COLOR_NAME: Record<string, string> = { xanh: "xanh", vang: "vàng", do: "đỏ" };

/**
 * Vị trí một xe SO VỚI BẠN (xe A – học sinh): học sinh nghĩ theo trái / phải của mình chứ không theo la bàn. "sau": cùng
 * hướng, xếp sau bạn; "truoc": ở nhánh trước mặt, đi ngược chiều tới.
 */
type Rel = "ban" | "trai" | "phai" | "truoc" | "sau";
const REL_NAME: Record<Exclude<Rel, "ban">, string> = {
  trai: "Bên trái bạn",
  phai: "Bên phải bạn",
  truoc: "Trước mặt (đi ngược chiều tới)",
  sau: "Phía sau bạn",
};
/** Góc nhánh so với hướng đi của bạn (độ, ngược chiều kim đồng hồ). */
const REL_DEG: Record<"trai" | "phai" | "truoc", number> = { trai: 90, phai: -90, truoc: 0 };
const MOVES: { v: Move; t: string }[] = [
  { v: "thang", t: "Đi thẳng" },
  { v: "trai", t: "Rẽ trái" },
  { v: "phai", t: "Rẽ phải" },
  { v: "quay-dau", t: "Quay đầu" },
];

interface VehCfg {
  kind: VehicleKind;
  rel: Rel;
  move: Move;
}

type ArmDef = (typeof ARMS)[number];
/** Nhánh của một xe theo vị trí so với bạn (bạn đi vào từ nhánh `me`). */
function armOfRel(list: readonly ArmDef[], me: ArmDef, rel: Rel): ArmDef | undefined {
  if (rel === "ban" || rel === "sau") return me;
  const want = me.angle + 180 + REL_DEG[rel];
  return list.find((a) => Math.abs(norm180(a.angle - want)) < 1);
}
/** Nhánh ra theo hướng đi (không có → hướng đó không đi được ở nút giao này). */
function exitOfMove(list: readonly ArmDef[], from: ArmDef, move: Move): ArmDef | undefined {
  return list.find((b) => moveOfTurn(turnAngle(from.angle, b.angle)) === move);
}
/** Nhánh theo vị trí so với bạn (người điều khiển giao thông quay mặt về…). */
function relOfArm(me: ArmDef, a: ArmDef): string {
  if (a.id === me.id) return "Mặt nhìn về phía bạn";
  const d = norm180(a.angle - (me.angle + 180));
  return Math.abs(d) < 1 ? "Mặt nhìn về phía trước bạn" : d > 0 ? "Mặt nhìn về bên trái bạn" : "Mặt nhìn về bên phải bạn";
}

const sel =
  "min-h-11 w-full min-w-0 cursor-pointer rounded-xl border border-line bg-white px-3 text-sm font-semibold transition-colors hover:border-ink/40 hover:bg-cream focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-base";
/** Nhãn nhỏ phía trên ô chọn. */
const cap = "grid gap-1.5 text-sm font-bold";

/** Biển tự đặt cho xe đi vào từ nhánh `arm` theo cách điều khiển. */
function autoSigns(kind: Kind, control: Control, main: Axis, arm: (typeof ARMS)[number]): string[] {
  if (kind === "vong-xuyen") return control === "co-bien" ? ["R.303"] : [];
  if (control !== "uu-tien" && control !== "dung-lai") return [];
  const isMain = kind === "nga-ba" ? arm.id !== "nam" : axisOfAngle(arm.angle) === main;
  if (!isMain) return [control === "dung-lai" ? "R.122" : "W.208"];
  if (kind === "nga-tu") return ["I.401"];
  // ngã ba: đường nhánh (Nam) ở bên phải xe đi từ Tây sang, bên trái xe đi từ Đông sang
  return [arm.id === "tay" ? "W.207b" : "W.207c"];
}

export function YieldBuilder({ onSave }: { onSave?: (title: string, scene: Scene, solution: Solution) => Promise<void> }) {
  const [kind, setKind] = useState<Kind>("nga-tu");
  const [control, setControl] = useState<Control>("den");
  const [main, setMain] = useState<Axis>("bn");
  const [officer, setOfficer] = useState<{ pose: Officer["pose"]; facing: string }>({ pose: "b", facing: "nam" });
  const [veh, setVeh] = useState<VehCfg[]>([
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "trai", move: "thang" },
    { kind: "xe-tai", rel: "truoc", move: "trai" },
  ]);
  /** Ngã ba: bạn đi trên đường nhánh (gặp đường chính trước mặt) hay trên đường chính. */
  const [meRoad, setMeRoad] = useState<"nhanh" | "chinh">("nhanh");
  /** Góc nhìn cảnh 3D: trên cao, thứ ba (sau lưng bạn), thứ nhất (mắt bạn) + ngoái nhìn trái / phải. */
  const [camView, setCamView] = useState<CamView>("ba");
  const [look, setLook] = useState(0);
  // toàn màn hình: cả khung cảnh (3D + bản đồ nhỏ + nút ngoái nhìn) phủ màn hình
  const stage = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  useEffect(() => {
    const on = () => setFs(!!stage.current && document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  // trình duyệt không cho toàn màn hình thật (iPhone Safari…): khung cảnh tự phủ kín cửa sổ; Esc để thoát
  const [fakeFs, setFakeFs] = useState(false);
  useEffect(() => {
    if (!fakeFs) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFakeFs(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fakeFs]);
  const toggleFs = async () => {
    if (fakeFs) return setFakeFs(false);
    if (document.fullscreenElement) return void (await document.exitFullscreen().catch(() => undefined));
    // điện thoại / máy tính bảng: phủ kín cửa sổ thay vì toàn màn hình thật – tránh dòng thông báo của Android "kéo từ trên xuống để thoát" phải tự vuốt tắt
    if (window.matchMedia?.("(pointer: coarse)").matches) return setFakeFs(true);
    try {
      if (!stage.current?.requestFullscreen) throw new Error("no fullscreen");
      await stage.current.requestFullscreen();
      if (document.fullscreenElement !== stage.current) setFakeFs(true);
    } catch {
      setFakeFs(true);
    }
  };
  const full = fs || fakeFs;
  const [shown, setShown] = useState(false);
  const yt = useYieldText();
  const { tx } = yt;
  const [view, setView] = useState<"3d" | "2d">("3d");
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  // đồng hồ chu kỳ đèn (giây)
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if ((control !== "den" && control !== "den-mui-ten") || !running) return;
    const id = window.setInterval(() => setT((x) => x + 0.5), 500);
    return () => window.clearInterval(id);
  }, [control, running]);
  const cyc = control === "den" && kind === "nga-tu" ? cycleAt(t, "bn") : null;
  // cảnh chỉ dựng lại khi màu đèn đổi (không phải mỗi nửa giây)
  const arr = control === "den-mui-ten" && kind === "nga-tu" ? arrowCycleAt(t) : null;
  const lightKey = cyc ? `${cyc.light.bn}|${cyc.light.dt}` : "";
  const arrowKey = arr ? JSON.stringify(arr.arrows) : "";

  const armList = useMemo(() => ARMS.filter((a) => kind !== "nga-ba" || a.id !== "bac"), [kind]);
  const meArm = ARMS.find((a) => a.id === (kind === "nga-ba" && meRoad === "chinh" ? "tay" : "nam"))!;
  // đổi nút giao / đường của bạn: vị trí hoặc hướng không còn → tự chọn cái gần nhất còn đi được (xe bạn không biến mất)
  useEffect(() => {
    setVeh((list) => {
      let changedAny = false;
      const next = list.map((v) => {
        const rel = armOfRel(armList, meArm, v.rel) ? v.rel : (["phai", "trai", "truoc", "sau"] as const).find((r) => armOfRel(armList, meArm, r))!;
        const from = armOfRel(armList, meArm, rel)!;
        const move = exitOfMove(armList, from, v.move) ? v.move : MOVES.find((m) => exitOfMove(armList, from, m.v))!.v;
        if (rel === v.rel && move === v.move) return v;
        changedAny = true;
        return { ...v, rel, move };
      });
      return changedAny ? next : list;
    });
  }, [armList, meArm]);
  const scene: Scene = useMemo(() => {
    const vs: Vehicle[] = [];
    const count = new Map<string, number>();
    veh.forEach((v, i) => {
      const from = armOfRel(armList, meArm, v.rel);
      const to = from && exitOfMove(armList, from, v.move);
      if (!from || !to) return;
      const k = KINDS.find((x) => x.v === v.kind)!;
      const q = count.get(from.id) ?? 0;
      count.set(from.id, q + 1);
      vs.push({ id: `x${i + 1}`, kind: v.kind, label: `${k.t} (${LETTERS[i]})`, arm: from.id, exit: to.id, queue: q, ...(k.e ? { emergency: k.e } : {}) });
    });
    const [bnLight, dtLight] = lightKey ? lightKey.split("|") : ["", ""];
    const arms: Arm[] = armList.map((a) => {
      const signs = autoSigns(kind, control, main, a);
      const light = lightKey ? ((axisOfAngle(a.angle) === "bn" ? bnLight : dtLight) as Arm["light"]) : undefined;
      const arrows = arrowKey ? (JSON.parse(arrowKey) as NonNullable<typeof arr>["arrows"])[axisOfAngle(a.angle)] : undefined;
      return { id: a.id, angle: a.angle, ...(signs.length ? { signs } : {}), ...(light ? { light } : {}), ...(arrows ? { arrows } : {}) };
    });
    return {
      kind,
      ...(kind === "vong-xuyen" ? { ringSigned: control === "co-bien" } : {}),
      arms,
      vehicles: vs,
      ...(control === "nguoi" ? { officer: { pose: officer.pose, facing: ARMS.find((a) => a.id === officer.facing)!.angle } } : {}),
    };
  }, [kind, control, main, officer, veh, armList, meArm, lightKey, arrowKey]);

  // lời giải cập nhật theo cảnh (đèn đổi màu → giải lại)
  const result = useMemo(() => (shown ? solve(scene) : null), [shown, scene]);
  const changed = () => setShown(false);

  const setKindAndControl = (k: Kind) => {
    setKind(k);
    setControl(CONTROLS[k][0].v);
    changed();
  };
  const save = async () => {
    if (!onSave || !result || result.status !== "ok") return;
    try {
      await onSave(title.trim() || "Nút giao tự dựng", scene, result);
      setMsg(tx("Đã lưu – câu đang chờ duyệt."));
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const nameOf = (id: string) => scene.vehicles.find((v) => v.id === id)?.label ?? id;
  /** Nút góc nhìn – điện thoại / toàn màn hình dùng chữ ngắn để không xuống dòng che cảnh. */
  const viewButtons = (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={tx("Góc nhìn")}>
      {(
        [
          ["ba", "Góc nhìn thứ ba (sau lưng bạn)", "Sau lưng bạn"],
          ["mot", "Góc nhìn thứ nhất (mắt bạn)", "Mắt bạn"],
          ["tren", "Trên cao", "Trên cao"],
        ] as const
      ).map(([k, label, short]) => (
        <button
          key={k}
          type="button"
          aria-pressed={camView === k}
          aria-label={tx(label)}
          onClick={() => (setCamView(k), setLook(0))}
          className={`min-h-10 whitespace-nowrap rounded-full border-2 px-2.5 text-xs font-bold shadow-sm sm:min-h-11 sm:px-3 sm:text-sm ${camView === k ? "border-ink bg-primary" : "border-line bg-white"}`}
        >
          <span className={full ? "" : "sm:hidden"}>{tx(short)}</span>
          {!full && <span className="hidden sm:inline">{tx(label)}</span>}
        </button>
      ))}
    </div>
  );

  return (
    <div className="grid gap-4">
      <div className="grid min-w-0 content-start gap-2">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={tx("Cách xem")}>
          {(
            [
              ["3d", "3D", Box],
              ["2d", tx("Sơ đồ"), MapIcon],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={view === k}
              onClick={() => setView(k)}
              className={`inline-flex min-h-11 items-center gap-1 rounded-full border-2 px-4 font-bold ${view === k ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
          {(cyc || arr) && (
            <Button variant="secondary" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />} {running ? tx("Dừng đèn") : tx("Chạy đèn")}
            </Button>
          )}
        </div>
        {arr && (
          <p className="text-sm font-bold">
            {tx("Pha đèn mũi tên: trục {truc} · còn {n} s", { truc: tx(arr.active === "bn" ? "Bắc – Nam" : "Đông – Tây"), n: arr.left })}
          </p>
        )}
        {view === "3d" ? (
          <>
            {!full && viewButtons}
            <div
              ref={stage}
              style={{ containerType: "size" }}
              className={
                fakeFs
                  ? "fixed inset-0 z-[70] bg-ink"
                  : fs
                    ? "relative h-full w-full bg-ink"
                    : // cao tối đa = màn hình trừ thanh trên + một khoảng để còn vuốt trang xuống (điện thoại xoay ngang)
                      "relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))]"
              }
            >
              <YieldScene3D
                scene={scene}
                countdown={cyc}
                me={scene.vehicles[0]?.id === "x1" ? "x1" : null}
                camView={camView}
                look={look}
                className="h-full w-full"
              />
              {/* bản đồ nhỏ: bạn đứng đâu, đang nhìn về đâu, xe nào ở phía nào */}
              {camView !== "tren" && scene.vehicles[0]?.id === "x1" && (
                <div
                  // co theo cả bề ngang lẫn bề cao khung (xoay ngang khung thấp → bản đồ nhỏ lại, không lòi ra ngoài)
                  style={{ width: "min(14rem, 26cqw, 48cqh)" }}
                  className="pointer-events-none absolute right-2 top-2 overflow-hidden rounded-xl border-2 border-white bg-[#8CC36A] shadow-lg"
                >
                  <YieldDiagram scene={scene} meView={{ id: "x1", look }} className="aspect-square w-full scale-[1.7]" />
                </div>
              )}
              {full && <div className="absolute left-2 top-16 max-w-[calc(100%-min(14rem,26cqw,48cqh)-1.5rem)] sm:top-20">{viewButtons}</div>}
              <button
                type="button"
                onClick={() => void toggleFs()}
                aria-label={tx(full ? "Thoát toàn màn hình" : "Toàn màn hình")}
                className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full border-2 border-line bg-white/90 shadow sm:size-11"
              >
                {full ? <Minimize2 className="size-5" aria-hidden /> : <Maximize2 className="size-5" aria-hidden />}
              </button>
              {camView !== "tren" && scene.vehicles[0]?.id === "x1" && (
                <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5" role="group" aria-label={tx("Ngoái nhìn")}>
                  {(
                    [
                      [75, "◀ Nhìn trái", "◀ Trái"],
                      [0, "Nhìn thẳng", "Thẳng"],
                      [-75, "Nhìn phải ▶", "Phải ▶"],
                    ] as const
                  ).map(([deg, label, short]) => (
                    <button
                      key={deg}
                      type="button"
                      aria-pressed={look === deg}
                      aria-label={tx(label)}
                      onClick={() => setLook(deg)}
                      className={`min-h-10 whitespace-nowrap rounded-full border-2 px-3 text-xs font-extrabold shadow sm:min-h-11 sm:text-sm ${look === deg ? "border-ink bg-primary" : "border-line bg-white/90"}`}
                    >
                      <span className="sm:hidden">{tx(short)}</span>
                      <span className="hidden sm:inline">{tx(label)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white">
            <YieldDiagram scene={scene} className="aspect-square w-full" />
          </div>
        )}
        <p className="text-xs text-muted">
          {tx(
            "Xe A là bạn. Kéo một ngón (chuột trái) để dời, hai ngón (chuột phải) để xoay, chụm hoặc cuộn để phóng to. Biển và đèn do máy tự đặt theo cách điều khiển đã chọn.",
          )}
        </p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 content-start gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5 lg:sticky lg:top-24">
          <h3 className="text-base font-extrabold">{tx("Nút giao")}</h3>
          <label className={cap}>
            {tx("Loại nút giao")}
            <select className={sel} value={kind} onChange={(e) => setKindAndControl(e.target.value as Kind)}>
              <option value="nga-tu">{tx("Ngã tư")}</option>
              <option value="nga-ba">{tx("Ngã ba (đường chính Đông – Tây, đường nhánh phía Nam)")}</option>
              <option value="vong-xuyen">{tx("Vòng xuyến")}</option>
            </select>
          </label>
          <label className={cap}>
            {tx("Cách điều khiển")}
            <select className={sel} value={control} onChange={(e) => (setControl(e.target.value as Control), changed())}>
              {CONTROLS[kind].map((c) => (
                <option key={c.v} value={c.v}>
                  {tx(c.t)}
                </option>
              ))}
            </select>
          </label>
          {kind === "nga-tu" && (control === "uu-tien" || control === "dung-lai") && (
            <label className={cap}>
              {tx("Đường ưu tiên")}
              <select className={sel} value={main} onChange={(e) => (setMain(e.target.value as Axis), changed())}>
                <option value="bn">{tx("Đường bạn đang đi (biển I.401)")}</option>
                <option value="dt">{tx("Đường cắt ngang trước mặt bạn (biển I.401)")}</option>
              </select>
            </label>
          )}
          {kind === "nga-ba" && (
            <label className={cap}>
              {tx("Bạn đang đi trên")}
              <select className={sel} value={meRoad} onChange={(e) => (setMeRoad(e.target.value as "nhanh" | "chinh"), changed())}>
                <option value="nhanh">{tx("Đường nhánh – gặp đường chính trước mặt")}</option>
                <option value="chinh">{tx("Đường chính – đường nhánh ở bên phải bạn")}</option>
              </select>
            </label>
          )}
          {control === "nguoi" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                aria-label={tx("Hiệu lệnh người điều khiển")}
                className={sel}
                value={officer.pose}
                onChange={(e) => (setOfficer({ ...officer, pose: e.target.value as Officer["pose"] }), changed())}
              >
                <option value="a">{tx("Tay phải giơ thẳng đứng")}</option>
                <option value="b">{tx("Hai tay / một tay dang ngang")}</option>
                <option value="c">{tx("Tay phải giơ về phía trước")}</option>
              </select>
              <select
                aria-label={tx("Người điều khiển quay mặt về")}
                className={sel}
                value={officer.facing}
                onChange={(e) => (setOfficer({ ...officer, facing: e.target.value }), changed())}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id}>
                    {tx(relOfArm(meArm, a))}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <fieldset className="grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
            <legend className="px-2 text-base font-extrabold">{tx("Xe (tối đa 6)")}</legend>
            {veh.map((v, i) => (
              <div
                key={i}
                className={`grid gap-3 rounded-xl border p-3 transition-shadow hover:shadow-md ${v.rel === "ban" ? "border-primary bg-primary/10" : "border-line bg-cream/40"}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full font-extrabold ${v.rel === "ban" ? "bg-primary text-ink" : "bg-ink text-white"}`}
                  >
                    {LETTERS[i]}
                  </span>
                  <select
                    aria-label={tx("Loại xe {x}", { x: LETTERS[i] })}
                    className={`${sel} flex-1`}
                    value={v.kind}
                    onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, kind: e.target.value as VehicleKind } : x))), changed())}
                  >
                    {(Object.keys(GROUP_NAME) as KindGroup[]).map((gr) => (
                      <optgroup key={gr} label={tx(GROUP_NAME[gr])}>
                        {KINDS.filter((k) => k.g === gr).map((k) => (
                          <option key={k.v} value={k.v}>
                            {tx(k.t)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {v.rel === "ban" ? (
                    <span className="size-11 shrink-0" aria-hidden />
                  ) : (
                    <button
                      type="button"
                      aria-label={tx("Bỏ xe {x}", { x: LETTERS[i] })}
                      className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white transition-colors hover:border-danger-ink hover:bg-danger-ink hover:text-white"
                      onClick={() => (setVeh(veh.filter((_, j) => j !== i)), changed())}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-[3fr_2fr]">
                  {v.rel === "ban" ? (
                    <p className={cap}>
                      {tx("Vị trí so với bạn")}
                      <span className="grid min-h-11 place-items-center rounded-xl bg-primary px-3 font-extrabold">{tx("Bạn")}</span>
                    </p>
                  ) : (
                    <label className={cap}>
                      {tx("Vị trí so với bạn")}
                      <select
                        aria-label={tx("Xe {x} ở đâu so với bạn", { x: LETTERS[i] })}
                        className={sel}
                        value={v.rel}
                        onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, rel: e.target.value as Rel } : x))), changed())}
                      >
                        {(Object.keys(REL_NAME) as (keyof typeof REL_NAME)[]).map((r) => (
                          <option key={r} value={r} disabled={!armOfRel(armList, meArm, r)}>
                            {tx(REL_NAME[r])}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className={cap}>
                    {tx("Hướng đi")}
                    <select
                      aria-label={tx("Xe {x} đi hướng nào", { x: LETTERS[i] })}
                      className={sel}
                      value={v.move}
                      onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, move: e.target.value as Move } : x))), changed())}
                    >
                      {MOVES.map((m) => {
                        const from = armOfRel(armList, meArm, v.rel);
                        return (
                          <option key={m.v} value={m.v} disabled={!from || !exitOfMove(armList, from, m.v)}>
                            {tx(m.t)}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>
              </div>
            ))}
            {veh.length < 6 && (
              <Button
                variant="secondary"
                onClick={() => {
                  const rel = (["phai", "trai", "truoc", "sau"] as const).find((r) => armOfRel(armList, meArm, r))!;
                  const from = armOfRel(armList, meArm, rel)!;
                  const move = MOVES.find((m) => exitOfMove(armList, from, m.v))!.v;
                  setVeh([...veh, { kind: "xe-con", rel, move }]);
                  changed();
                }}
              >
                <Plus className="size-4" aria-hidden /> {tx("Thêm xe")}
              </Button>
            )}
            {scene.vehicles.length < veh.length && (
              <p className="text-sm font-bold text-danger-ink">
                {tx("Có xe chọn vị trí hoặc hướng đi không có ở nút giao này – xe đó chưa hiện. Chọn lại vị trí hoặc hướng đi.")}
              </p>
            )}
          </fieldset>
          <Button onClick={() => (setMsg(""), setShown(true))}>
            <Play className="size-4" aria-hidden /> {tx("Giải")}
          </Button>
          {result && (
            <section className="grid gap-2 rounded-2xl border border-line bg-cream p-3 text-sm" aria-live="polite">
              {cyc && (
                <p className="text-xs text-muted">
                  {tx("Lời giải theo màu đèn đang sáng (Bắc – Nam {bn}, Đông – Tây {dt}) – tự cập nhật khi đèn đổi.", {
                    bn: tx(COLOR_NAME[cyc.light.bn]),
                    dt: tx(COLOR_NAME[cyc.light.dt]),
                  })}
                </p>
              )}
              {result.status === "khong-hop-le" ? (
                <p className="font-bold text-danger-ink">{tx("Cảnh chưa hợp lệ: {ds}.", { ds: result.errors.join("; ") })}</p>
              ) : result.status === "khong-du-xac-dinh" ? (
                <p className="font-bold text-danger-ink">{tx("LUẬT KHÔNG ĐỦ XÁC ĐỊNH – máy không đoán.")}</p>
              ) : result.layers.length ? (
                <p className="text-base font-extrabold">
                  {tx("Thứ tự đi: {ds}", { ds: result.layers.map((l) => l.map((id) => yt.vehicle(nameOf(id))).join(" + ")).join(" → ") })}
                </p>
              ) : (
                <p className="text-base font-extrabold">{tx("Chưa xe nào được đi.")}</p>
              )}
              {result.waiting.length > 0 && <p>{tx("Phải chờ: {ds}", { ds: yt.list(result.waiting.map((w) => nameOf(w.id))) + yt.stop })}</p>}
              <ol className="list-decimal pl-5">
                {result.proof.map((p, i) => (
                  <li key={i}>{yt.line(p, scene)}</li>
                ))}
              </ol>
              <RingNote scene={scene} basis={result.edges.flatMap((e) => e.basis)} />
              <p className="text-xs text-muted">
                {tx("Căn cứ: {ds}", {
                  ds: [...new Set([...result.edges, ...result.waiting].flatMap((e) => e.basis.map((b) => b.label)))].map(yt.basis).join("; ") || "–",
                })}{" "}
                · {tx("Bảng quy tắc {v}", { v: RULESET_VERSION })}
              </p>
              {onSave && result.status === "ok" && (
                <div className="grid gap-2">
                  <input
                    className={sel}
                    placeholder={tx("Tên câu (vd. Ngã tư có xe cứu thương)")}
                    value={title}
                    maxLength={160}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <Button onClick={save}>
                    <Save className="size-4" aria-hidden /> {tx("Lưu thành câu hỏi (chờ duyệt)")}
                  </Button>
                </div>
              )}
              {msg && <p className="font-bold">{msg}</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
