// "TỰ DỰNG NGÃ TƯ" (đặc tả mục 7): chọn loại nút giao + CÁCH ĐIỀU KHIỂN (máy tự đặt biển / đèn theo QCVN 41), thêm xe
// (kể cả xe ưu tiên) + hướng đi → "Giải": thứ tự đi + giải thích từng bước kèm căn cứ, hoặc "Luật không đủ xác định".
//  - Đèn: hệ thống 4 cột đèn chạy theo CHU KỲ (hai trục ngược pha, xanh → vàng → đỏ, đồng hồ đếm lùi) – không chọn đèn
//    từng nhánh lẻ (tránh cảnh vô lý hai trục cùng xanh). Lời giải cập nhật theo màu đèn đang sáng.
//  - Biển tự sinh: đường ưu tiên → I.401 (ngã tư) / W.207 (ngã ba) trên đường chính, W.208 hoặc R.122 trên đường nhánh;
//    vòng xuyến có / không có biển R.303.
// Dùng chung cho trang công khai (trình diễn) và trang quản trị (lưu thành câu chờ duyệt – onSave).
import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Check, Copy, Dices, Map as MapIcon, Maximize2, Minimize2, Pause, Play, Plus, Route, Save, Square, Trash2 } from "lucide-react";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { Move, Officer, Scene, VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { solve, type Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { Button } from "@/components/ui";
import {
  CODE_CHARS,
  COLOR_NAME,
  CONTROLS,
  GROUP_NAME,
  KINDS,
  LETTERS,
  LEVELS,
  MOVES,
  REL_NAME,
  REL_PHRASE,
  armListOf,
  armOfRel,
  buildScene,
  exitOfMove,
  generateSituation,
  isCode,
  meArmOf,
  relOfArm,
  type Control,
  type Kind,
  type KindGroup,
  type Level,
  type Rel,
  type VehCfg,
} from "./builderModel";
import { arrowCycleAt, cycleAt, type Axis } from "./lightCycle";
import { RingNote } from "./RingNote";
import { SimBar, SimStatus, useSim } from "./SimPlayer";
import { YieldDiagram } from "./YieldDiagram";
import { useNoPageWheel, YieldScene3D, type CamView } from "./YieldScene3D";
import { useYieldText } from "./yieldText";
import { parseDung } from "./lawExamples";

const sel =
  "min-h-11 w-full min-w-0 cursor-pointer rounded-xl border border-line bg-white px-3 text-sm font-semibold transition-colors hover:border-ink/40 hover:bg-cream focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-base lg:text-sm xl:text-base";
/** Nhãn nhỏ phía trên ô chọn. */
const cap = "grid gap-1.5 text-sm font-bold";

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
  // lăn chuột trên khung trình diễn (cả bản đồ nhỏ, nút ngoái nhìn) → không cuộn trang
  useNoPageWheel(stage, view);
  // từ 1024 trở lên (chia cột): cả vùng trình diễn bên trái đứng im khi lăn chuột trên nó; lăn ngoài vùng (cột xe, hai bên)
  // mới cuộn trang xuống chân trang
  const leftCol = useRef<HTMLDivElement>(null);
  useNoPageWheel(leftCol, undefined, "(min-width: 1024px)");
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  // đồng hồ chu kỳ đèn (giây)
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(true);
  // "Luật chạy được" GĐ2: cho xe chạy theo đúng thứ tự luật (đèn đứng yên trong lúc chạy – cảnh không đổi giữa chừng)
  const [simOn, setSimOn] = useState(false);
  useEffect(() => {
    if ((control !== "den" && control !== "den-mui-ten") || !running || simOn) return;
    const id = window.setInterval(() => setT((x) => x + 0.5), 500);
    return () => window.clearInterval(id);
  }, [control, running, simOn]);
  const cyc = control === "den" && kind === "nga-tu" ? cycleAt(t, "bn") : null;
  // cảnh chỉ dựng lại khi màu đèn đổi (không phải mỗi nửa giây)
  const arr = control === "den-mui-ten" && kind === "nga-tu" ? arrowCycleAt(t) : null;
  const lightKey = cyc ? `${cyc.light.bn}|${cyc.light.dt}` : "";
  const arrowKey = arr ? JSON.stringify(arr.arrows) : "";

  const armList = useMemo(() => armListOf(kind), [kind]);
  const meArm = meArmOf(kind, meRoad);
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
  const scene: Scene = useMemo(
    () => buildScene({ kind, control, main, meRoad, officer, veh }, lightKey, arrowKey),
    [kind, control, main, meRoad, officer, veh, lightKey, arrowKey],
  );

  // lời giải cập nhật theo cảnh (đèn đổi màu → giải lại)
  const result = useMemo(() => (shown ? solve(scene) : null), [shown, scene]);
  const sim = useSim(scene, simOn);
  /** "Đổi một điều": thứ tự đi trước khi đổi để so sánh. */
  const [prev, setPrev] = useState<{ what: string; order: string } | null>(null);
  const changed = () => (setShown(false), setPrev(null), edited());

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
  /**
   * Gọi xe theo góc nhìn của học sinh: xe A là "bạn", xe khác "xe con bên trái bạn (B)" – thay tên trong lời giải của máy
   * (thuật toán giữ nguyên câu chữ, chỉ đổi lúc hiển thị).
   */
  const rename = (label: string): string | undefined => {
    const v = scene.vehicles.find((x) => x.label === label);
    const cfg = v && veh[Number(v.id.slice(1)) - 1];
    if (!v || !cfg) return undefined;
    const chu = LETTERS[Number(v.id.slice(1)) - 1];
    if (cfg.rel === "ban") return tx("bạn ({chu})", { chu });
    const xe = tx(KINDS.find((k) => k.v === cfg.kind)!.t);
    return tx("{xe} {vitri} ({chu})", { xe: xe.charAt(0).toLocaleLowerCase("vi") + xe.slice(1), vitri: tx(REL_PHRASE[cfg.rel]), chu });
  };
  const upFirst = (x: string) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1);
  const nameRel = (id: string) => rename(nameOf(id)) ?? yt.vehicle(nameOf(id));
  /** Thứ tự đi một dòng (để so trước / sau khi "đổi một điều"). */
  const orderText = (sol: Solution) => {
    if (sol.status !== "ok") return tx("Luật không đủ xác định");
    const go = sol.layers.map((l) => l.map(nameRel).join(" + ")).join(" → ");
    const wait = sol.waiting.map((w) => nameRel(w.id)).join(yt.comma);
    return upFirst(go || tx("Chưa xe nào được đi.")) + (wait ? " · " + tx("Phải chờ: {ds}", { ds: wait }) : "");
  };
  /** Đổi đúng MỘT điều của cảnh rồi cho chạy lại – so thứ tự đi trước / sau. */
  const changeOne = (what: string, apply: () => void) => {
    setPrev({ what, order: orderText(solve(scene)) });
    apply();
    edited();
    setRunning(false);
    setSimOn(true);
  };
  const tweaks: { label: string; apply: () => void }[] = [];
  if (kind !== "vong-xuyen") {
    if (control !== "khong") tweaks.push({ label: "Bỏ hết đèn, biển", apply: () => setControl("khong") });
    else tweaks.push({ label: "Thêm biển đường ưu tiên", apply: () => setControl("uu-tien") });
  } else if (control === "co-bien") tweaks.push({ label: "Bỏ biển vòng xuyến R.303", apply: () => setControl("khong-bien") });
  else tweaks.push({ label: "Thêm biển vòng xuyến R.303", apply: () => setControl("co-bien") });
  if (kind === "nga-tu" && (control === "uu-tien" || control === "dung-lai"))
    tweaks.push({ label: "Đổi đường ưu tiên", apply: () => setMain(main === "bn" ? "dt" : "bn") });
  if (cyc || arr)
    tweaks.push({
      label: "Đổi pha đèn",
      apply: () => {
        const key = (x: number) => JSON.stringify(control === "den" ? cycleAt(x, "bn").light : arrowCycleAt(x).arrows);
        let x = t;
        for (let i = 0; i < 400 && key(x) === key(t); i++) x += 0.5;
        setT(x);
      },
    });
  const me = veh.findIndex((v) => v.rel === "ban");
  if (me >= 0) {
    const from = armOfRel(armList, meArm, "ban");
    const ok = MOVES.filter((m) => from && exitOfMove(armList, from, m.v));
    if (ok.length > 1)
      tweaks.push({
        label: "Đổi hướng đi của bạn",
        apply: () => {
          const i = ok.findIndex((m) => m.v === veh[me].move);
          setVeh(veh.map((v, j) => (j === me ? { ...v, move: ok[(i + 1) % ok.length].v } : v)));
        },
      });
  }
  if (veh.length < 6 && !veh.some((v) => KINDS.find((k) => k.v === v.kind)?.g === "uu-tien")) {
    // nhánh còn trống trước (xe cứu thương không đứng sau xe đang dừng đèn đỏ), không có thì nhánh bất kỳ
    const rels = (["trai", "phai", "truoc", "sau"] as const).filter((r) => armOfRel(armList, meArm, r));
    const rel = rels.find((r) => !veh.some((v) => v.rel === r)) ?? rels[0];
    const from = rel && armOfRel(armList, meArm, rel);
    const move = from && (["thang", "phai", "trai"] as Move[]).find((m) => exitOfMove(armList, from, m));
    if (rel && move) tweaks.push({ label: "Thêm xe cứu thương", apply: () => setVeh([...veh, { kind: "xe-cuu-thuong", rel, move }]) });
  }

  // ---- TỰ SINH TÌNH HUỐNG (mã chia sẻ được: ?ma=…&muc=…) ----
  const [level, setLevel] = useState<Level>("vua");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const applyCode = (c: string, lv: Level) => {
    const g = generateSituation(c, lv);
    setKind(g.cfg.kind);
    setControl(g.cfg.control);
    setMain(g.cfg.main);
    setMeRoad(g.cfg.meRoad);
    setOfficer(g.cfg.officer);
    setVeh(g.cfg.veh);
    setT(g.t);
    setRunning(false); // đèn đứng đúng lúc tình huống xảy ra – lời giải khớp màu đèn
    setLook(0);
    setShown(false);
    setPrev(null);
    setMsg("");
    setCode(c);
    setLevel(lv);
    setCopied(false);
    const u = new URL(window.location.href);
    u.searchParams.set("ma", c);
    u.searchParams.set("muc", lv);
    window.history.replaceState(window.history.state, "", u);
  };
  const newCode = () => {
    const b = new Uint32Array(6);
    crypto.getRandomValues(b);
    return [...b].map((x) => CODE_CHARS[x % CODE_CHARS.length]).join("");
  };
  // mở đường dẫn có mã → dựng lại đúng tình huống đó
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("ma");
    const lv = LEVELS.find((l) => l.v === p.get("muc"))?.v ?? "vua";
    if (isCode(c)) applyCode(c, lv);
    else {
      // mở từ thẻ "Ví dụ của luật" (?dung=…): dựng đúng cảnh ví dụ để học sinh đổi thêm
      const d = parseDung(p.get("dung"));
      if (d) {
        setKind(d.cfg.kind);
        setControl(d.cfg.control);
        setMain(d.cfg.main);
        setMeRoad(d.cfg.meRoad);
        setOfficer(d.cfg.officer);
        setVeh(d.cfg.veh);
        setT(d.t);
        setRunning(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  // người dùng tự sửa bảng chọn → không còn đúng mã
  const edited = () => {
    if (!code) return;
    setCode("");
    const u = new URL(window.location.href);
    u.searchParams.delete("ma");
    u.searchParams.delete("muc");
    window.history.replaceState(window.history.state, "", u);
  };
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
          <span className={full ? "" : "sm:hidden lg:inline 2xl:hidden"}>{tx(short)}</span>
          {!full && <span className="hidden sm:inline lg:hidden 2xl:inline">{tx(label)}</span>}
        </button>
      ))}
    </div>
  );

  return (
    // chia cột theo cỡ màn: < 1024 (điện thoại, máy tính bảng dọc) xếp dọc; 1024–1535 (máy tính bảng ngang, laptop 15,6")
    // 6:4; ≥ 1536 cảnh ~8 phần, cột chọn xe ~2 phần. Hai cột đứng yên khi cuộn, cột trái cao đúng một màn hình.
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start 2xl:grid-cols-[minmax(0,1fr)_minmax(380px,22%)]">
      {/* từ 1024: cột trái cao đúng một màn hình – khung tự sinh + nút ở trên, cảnh 3D lấp phần còn lại (không phải kéo) */}
      <div ref={leftCol} className="grid min-w-0 grid-cols-1 content-start gap-4 lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-6rem)] lg:flex-col lg:gap-3">
        <section
          className="grid shrink-0 gap-3 rounded-2xl border-2 border-primary bg-primary/10 p-4 max-sm:order-2 sm:p-5 lg:gap-2 lg:px-4 lg:py-3"
          aria-label={tx("Tự sinh tình huống")}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border-2 border-ink bg-white p-1" role="radiogroup" aria-label={tx("Độ khó")}>
              {LEVELS.map((l) => (
                <button
                  key={l.v}
                  type="button"
                  role="radio"
                  aria-checked={level === l.v}
                  onClick={() => setLevel(l.v)}
                  className={`min-h-10 rounded-full px-4 text-sm font-extrabold transition-colors ${level === l.v ? "bg-ink text-white" : "hover:bg-cream"}`}
                >
                  {tx(l.t)}
                </button>
              ))}
            </div>
            <Button onClick={() => applyCode(newCode(), level)}>
              <Dices className="size-5" aria-hidden /> {tx("Tự sinh tình huống")}
            </Button>
            {code && (
              <span className="inline-flex flex-wrap items-center gap-2 text-sm">
                {tx("Mã tình huống:")} <b className="rounded-lg bg-white px-2 py-1 font-mono tracking-wider">{code}</b>
                <button
                  type="button"
                  onClick={() => void copyLink()}
                  className="inline-flex min-h-10 items-center gap-1 rounded-full border border-line bg-white px-3 font-bold transition-colors hover:border-ink"
                >
                  {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}{" "}
                  {tx(copied ? "Đã chép đường dẫn" : "Chép đường dẫn")}
                </button>
              </span>
            )}
          </div>
          <p className="text-sm text-muted lg:text-xs">
            {tx(
              "Máy tự chọn nút giao, cách điều khiển, các xe và hướng đi; Thuật toán E giải thử trước, tình huống luật không đủ xác định bị bỏ. Bạn đoán thứ tự đi rồi bấm Giải để xem lời giải. Cùng một mã luôn ra đúng tình huống đó.",
            )}
          </p>
        </section>
        <div className="grid min-w-0 grid-cols-1 content-start gap-2 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
            <div className="hang-truot max-sm:w-[calc(100%+2rem)]" role="tablist" aria-label={tx("Cách xem")}>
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
              {simOn ? (
                <Button variant="secondary" onClick={() => (setSimOn(false), setPrev(null))}>
                  <Square className="size-4" aria-hidden /> {tx("Thôi chạy xe")}
                </Button>
              ) : (
                <Button onClick={() => (setRunning(false), setView("3d"), setSimOn(true))}>
                  <Route className="size-4" aria-hidden /> {tx("Chạy theo luật")}
                </Button>
              )}
              {(cyc || arr) && !simOn && (
                <Button variant="secondary" onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />} {running ? tx("Dừng đèn") : tx("Chạy đèn")}
                </Button>
              )}
            </div>
            {view === "3d" && !full && viewButtons}
          </div>
          {arr && (
            <p className="text-sm font-bold">
              {tx("Pha đèn mũi tên: trục {truc} · còn {n} s", { truc: tx(arr.active === "bn" ? "Bắc – Nam" : "Đông – Tây"), n: arr.left })}
            </p>
          )}
          {view === "3d" ? (
            <>
              <div
                ref={stage}
                style={{ containerType: "size" }}
                className={
                  fakeFs
                    ? "fixed inset-0 z-[70] bg-ink"
                    : fs
                      ? "relative h-full w-full bg-ink"
                      : // cao tối đa = màn hình trừ thanh trên + một khoảng để còn vuốt trang xuống (điện thoại xoay ngang)
                        "relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))] lg:h-auto lg:min-h-0 lg:flex-1"
                }
              >
                <YieldScene3D
                  scene={scene}
                  countdown={cyc}
                  me={scene.vehicles[0]?.id === "x1" ? "x1" : null}
                  camView={camView}
                  look={look}
                  run={simOn ? sim.run : null}
                  className="h-full w-full"
                />
                {/* bản đồ nhỏ: bạn đứng đâu, đang nhìn về đâu, xe nào ở phía nào */}
                {camView !== "tren" && scene.vehicles[0]?.id === "x1" && (
                  <div
                    // co theo cả bề ngang lẫn bề cao khung (xoay ngang khung thấp → bản đồ nhỏ lại, không lòi ra ngoài)
                    style={{ width: "min(14rem, 26cqw, 48cqh)" }}
                    className="pointer-events-none absolute right-2 top-2 overflow-hidden rounded-xl border-2 border-white bg-[#8CC36A] shadow-lg"
                  >
                    <YieldDiagram scene={scene} meView={{ id: "x1", look }} run={simOn ? sim.run : null} className="aspect-square w-full scale-[1.7]" />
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
              {simOn && (
                <div className="grid shrink-0 gap-2">
                  <SimBar sim={sim} tx={tx} />
                  {sim.runs && <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameRel} rename={rename} compact />}
                </div>
              )}
            </>
          ) : (
            <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white">
              <YieldDiagram scene={scene} className="aspect-square w-full" />
            </div>
          )}
          <p className="shrink-0 text-xs text-muted">
            {tx(
              "Xe A là bạn. Kéo một ngón (chuột trái) để dời, hai ngón (chuột phải) để xoay, chụm hoặc cuộn để phóng to. Biển và đèn do máy tự đặt theo cách điều khiển đã chọn.",
            )}
          </p>
        </div>
      </div>
      <div className="grid min-w-0 items-start gap-4 md:grid-cols-2 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1">
        {simOn && (
          <section
            className="grid min-w-0 content-start gap-3 rounded-2xl border-2 border-ink bg-white p-4 shadow-sm sm:p-5 md:col-span-2 lg:col-span-1"
            aria-label={tx("Xe chạy theo luật")}
          >
            <h3 className="text-base font-extrabold">{tx("Xe chạy theo luật – vì sao xe dừng, vì sao xe đi")}</h3>
            <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameRel} rename={rename} />
            <div className="grid gap-2 border-t border-line pt-3">
              <p className="text-sm font-bold">{tx("Đổi một điều – xem luật thay đổi thứ tự thế nào:")}</p>
              <div className="flex flex-wrap gap-2">
                {tweaks.map((w) => (
                  <button
                    key={w.label}
                    type="button"
                    onClick={() => changeOne(w.label, w.apply)}
                    className="min-h-10 rounded-full border-2 border-line bg-cream px-3 text-sm font-bold transition-colors hover:border-ink"
                  >
                    {tx(w.label)}
                  </button>
                ))}
              </div>
              {prev && (
                <div className="grid gap-1 rounded-xl bg-cream p-3 text-sm">
                  <p>
                    <b>{tx("Trước khi đổi:")}</b> {prev.order}
                  </p>
                  <p>
                    <b>{tx("Sau khi đổi ({viec}):", { viec: tx(prev.what) })}</b> {sim.result ? orderText(sim.result.solution) : "–"}
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-muted">
              {tx("Tốc độ xe trong mô phỏng chỉ để dễ xem, không phải số đo thật. Câu nào không có căn cứ là máy giữ an toàn, không phải luật.")}
            </p>
          </section>
        )}
        <div className="grid min-w-0 content-start gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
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
                <div className="grid gap-3 sm:grid-cols-2">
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
                <>
                  {veh[0]?.rel === "ban" && scene.vehicles[0]?.id === "x1" && (
                    <p className="rounded-xl bg-primary px-3 py-2 text-base font-extrabold">
                      {result.waiting.some((w) => w.id === "x1")
                        ? tx("Bạn phải dừng lại chờ.")
                        : (result.layers[0] ?? []).includes("x1")
                          ? tx("Bạn được đi lượt đầu tiên.")
                          : tx("Bạn đi lượt thứ {n} – chờ {ds} đi trước.", {
                              n: result.layers.findIndex((l) => l.includes("x1")) + 1,
                              ds: yt.list(
                                result.layers
                                  .slice(
                                    0,
                                    Math.max(
                                      0,
                                      result.layers.findIndex((l) => l.includes("x1")),
                                    ),
                                  )
                                  .flat()
                                  .map(nameOf),
                                rename,
                              ),
                            })}
                    </p>
                  )}
                  <p className="text-base font-extrabold">
                    {tx("Thứ tự đi: {ds}", { ds: upFirst(result.layers.map((l) => l.map(nameRel).join(" + ")).join(" → ")) })}
                  </p>
                </>
              ) : (
                <p className="text-base font-extrabold">{tx("Chưa xe nào được đi.")}</p>
              )}
              {result.waiting.length > 0 && (
                <p>
                  {tx("Phải chờ: {ds}", {
                    ds:
                      yt.list(
                        result.waiting.map((w) => nameOf(w.id)),
                        rename,
                      ) + yt.stop,
                  })}
                </p>
              )}
              <ol className="list-decimal pl-5">
                {result.proof.map((p, i) => (
                  <li key={i}>{upFirst(yt.line(p, scene, rename))}</li>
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
