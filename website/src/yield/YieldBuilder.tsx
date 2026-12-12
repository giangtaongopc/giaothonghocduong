// "TỰ DỰNG NGÃ TƯ" (đặc tả mục 7): chọn loại nút giao + CÁCH ĐIỀU KHIỂN (máy tự đặt biển / đèn theo QCVN 41), thêm xe
// (kể cả xe ưu tiên) + hướng đi → "Giải": thứ tự đi + giải thích từng bước kèm căn cứ, hoặc "Luật không đủ xác định".
//  - Đèn: hệ thống 4 cột đèn chạy theo CHU KỲ (hai trục ngược pha, xanh → vàng → đỏ, đồng hồ đếm lùi) – không chọn đèn
//    từng nhánh lẻ (tránh cảnh vô lý hai trục cùng xanh). Lời giải cập nhật theo màu đèn đang sáng.
//  - Biển tự sinh: đường ưu tiên → I.401 (ngã tư) / W.207 (ngã ba) trên đường chính, W.208 hoặc R.122 trên đường nhánh;
//    vòng xuyến có / không có biển R.303.
// Dùng chung cho trang công khai (trình diễn) và trang quản trị (lưu thành câu chờ duyệt – onSave).
import { useEffect, useMemo, useState } from "react";
import { Box, Map as MapIcon, Pause, Play, Plus, Save, Trash2 } from "lucide-react";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { Arm, EmergencyClass, Officer, Scene, Vehicle, VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { solve, type Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { Button } from "@/components/ui";
import { arrowCycleAt, axisOfAngle, cycleAt, type Axis } from "./lightCycle";
import { RingNote } from "./RingNote";
import { YieldDiagram } from "./YieldDiagram";
import { YieldScene3D } from "./YieldScene3D";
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

interface VehCfg {
  kind: VehicleKind;
  arm: string;
  exit: string;
}

const sel = "min-h-11 w-full min-w-0 rounded-xl border border-line bg-white px-2";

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
    { kind: "xe-dap-dien", arm: "nam", exit: "bac" },
    { kind: "xe-con", arm: "tay", exit: "dong" },
    { kind: "xe-tai", arm: "bac", exit: "dong" },
  ]);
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
  const scene: Scene = useMemo(() => {
    const vs: Vehicle[] = [];
    const count = new Map<string, number>();
    veh.forEach((v, i) => {
      if (!armList.some((a) => a.id === v.arm) || !armList.some((a) => a.id === v.exit) || v.arm === v.exit) return;
      const k = KINDS.find((x) => x.v === v.kind)!;
      const q = count.get(v.arm) ?? 0;
      count.set(v.arm, q + 1);
      vs.push({ id: `x${i + 1}`, kind: v.kind, label: `${k.t} (${LETTERS[i]})`, arm: v.arm, exit: v.exit, queue: q, ...(k.e ? { emergency: k.e } : {}) });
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
  }, [kind, control, main, officer, veh, armList, lightKey, arrowKey]);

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

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_26rem]">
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
          <YieldScene3D scene={scene} countdown={cyc} className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line" />
        ) : (
          <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white">
            <YieldDiagram scene={scene} className="aspect-square w-full" />
          </div>
        )}
        <p className="text-xs text-muted">
          {tx("Kéo để dời cảnh, cuộn hoặc chụm hai ngón để phóng to. Biển và đèn do máy tự đặt theo cách điều khiển đã chọn.")}
        </p>
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <label className="grid gap-1 font-bold">
          {tx("Loại nút giao")}
          <select className={sel} value={kind} onChange={(e) => setKindAndControl(e.target.value as Kind)}>
            <option value="nga-tu">{tx("Ngã tư")}</option>
            <option value="nga-ba">{tx("Ngã ba (đường chính Đông – Tây, đường nhánh phía Nam)")}</option>
            <option value="vong-xuyen">{tx("Vòng xuyến")}</option>
          </select>
        </label>
        <label className="grid gap-1 font-bold">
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
          <label className="grid gap-1 font-bold">
            {tx("Đường ưu tiên")}
            <select className={sel} value={main} onChange={(e) => (setMain(e.target.value as Axis), changed())}>
              <option value="bn">{tx("Trục Bắc – Nam (biển I.401)")}</option>
              <option value="dt">{tx("Trục Đông – Tây (biển I.401)")}</option>
            </select>
          </label>
        )}
        {control === "nguoi" && (
          <div className="grid grid-cols-2 gap-2">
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
                  {tx("Mặt nhìn về {huong}", { huong: tx(a.name) })}
                </option>
              ))}
            </select>
          </div>
        )}
        <fieldset className="grid gap-2 rounded-2xl border border-line p-3">
          <legend className="px-1 font-bold">{tx("Xe (tối đa 6)")}</legend>
          {veh.map((v, i) => (
            <div key={i} className="grid grid-cols-[1.5rem_1fr_1fr_1fr_2.75rem] items-center gap-1 text-sm">
              <b>{LETTERS[i]}</b>
              <select
                aria-label={tx("Loại xe {x}", { x: LETTERS[i] })}
                className={sel}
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
              <select
                aria-label={tx("Xe {x} đến từ", { x: LETTERS[i] })}
                className={sel}
                value={v.arm}
                onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, arm: e.target.value } : x))), changed())}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id}>
                    {tx("Từ {huong}", { huong: tx(a.name) })}
                  </option>
                ))}
              </select>
              <select
                aria-label={tx("Xe {x} đi tới", { x: LETTERS[i] })}
                className={sel}
                value={v.exit}
                onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, exit: e.target.value } : x))), changed())}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id} disabled={a.id === v.arm}>
                    {tx("Ra {huong}", { huong: tx(a.name) })}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={tx("Bỏ xe {x}", { x: LETTERS[i] })}
                className="grid min-h-11 place-items-center rounded-xl border border-line"
                onClick={() => (setVeh(veh.filter((_, j) => j !== i)), changed())}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          {veh.length < 6 && (
            <Button
              variant="secondary"
              onClick={() => (setVeh([...veh, { kind: "xe-con", arm: armList[0].id, exit: armList[2 % armList.length].id }]), changed())}
            >
              <Plus className="size-4" aria-hidden /> {tx("Thêm xe")}
            </Button>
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
  );
}
