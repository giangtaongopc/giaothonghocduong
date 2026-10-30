// "TỰ DỰNG NGÃ TƯ" (đặc tả mục 7): chọn loại nút giao, biển / đèn từng nhánh, người điều khiển giao thông, thêm xe (kể
// cả xe ưu tiên) + hướng đi → bấm "Giải": thứ tự đi + giải thích từng bước kèm căn cứ, hoặc "Luật không đủ xác định".
// Dùng chung cho trang công khai (trình diễn) và trang quản trị (lưu thành câu chờ duyệt – onSave).
import { useMemo, useState } from "react";
import { Play, Plus, Save, Trash2 } from "lucide-react";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { EmergencyClass, Light, Officer, Scene, Vehicle, VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { solve, type Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { Button } from "@/components/ui";
import { YieldDiagram } from "./YieldDiagram";

type Kind = "nga-ba" | "nga-tu" | "vong-xuyen";
const ARMS = [
  { id: "bac", name: "Bắc (trên)", short: "Bắc", angle: 90 },
  { id: "dong", name: "Đông (phải)", short: "Đông", angle: 0 },
  { id: "nam", name: "Nam (dưới)", short: "Nam", angle: 270 },
  { id: "tay", name: "Tây (trái)", short: "Tây", angle: 180 },
] as const;
const SIGNS = [
  { v: "", t: "Không có biển" },
  { v: "I.401", t: "I.401 Bắt đầu đường ưu tiên" },
  { v: "W.207b", t: "W.207 Giao nhau với đường không ưu tiên" },
  { v: "W.208", t: "W.208 Giao nhau với đường ưu tiên" },
  { v: "R.122", t: "R.122 Dừng lại" },
];
const LIGHTS: { v: Light | ""; t: string }[] = [
  { v: "", t: "Không có đèn" },
  { v: "xanh", t: "Đèn xanh" },
  { v: "vang", t: "Đèn vàng" },
  { v: "do", t: "Đèn đỏ" },
];
const KINDS: { v: VehicleKind; t: string; e?: EmergencyClass }[] = [
  { v: "xe-con", t: "Xe con" },
  { v: "xe-tai", t: "Xe tải" },
  { v: "xe-khach", t: "Xe khách" },
  { v: "mo-to", t: "Xe mô tô" },
  { v: "xe-gan-may", t: "Xe gắn máy" },
  { v: "xe-dap", t: "Xe đạp" },
  { v: "xe-chua-chay", t: "Xe chữa cháy đi làm nhiệm vụ", e: "a" },
  { v: "xe-cong-an", t: "Xe công an đi làm nhiệm vụ khẩn cấp", e: "b" },
  { v: "xe-quan-su", t: "Xe quân sự đi làm nhiệm vụ khẩn cấp", e: "b" },
  { v: "xe-cuu-thuong", t: "Xe cứu thương đi làm nhiệm vụ cấp cứu", e: "c" },
];
const LETTERS = "ABCDEFGH";

interface ArmCfg {
  sign: string;
  light: Light | "";
}
interface VehCfg {
  kind: VehicleKind;
  arm: string;
  exit: string;
}

const sel = "min-h-11 w-full min-w-0 rounded-xl border border-line bg-white px-2";

export function YieldBuilder({ onSave }: { onSave?: (title: string, scene: Scene, solution: Solution) => Promise<void> }) {
  const [kind, setKind] = useState<Kind>("nga-tu");
  const [ringSigned, setRingSigned] = useState(true);
  const [arms, setArms] = useState<Record<string, ArmCfg>>({
    bac: { sign: "", light: "" },
    dong: { sign: "", light: "" },
    nam: { sign: "", light: "" },
    tay: { sign: "", light: "" },
  });
  const [officer, setOfficer] = useState<{ pose: "" | Officer["pose"]; facing: string }>({ pose: "", facing: "nam" });
  const [veh, setVeh] = useState<VehCfg[]>([
    { kind: "xe-con", arm: "nam", exit: "bac" },
    { kind: "mo-to", arm: "tay", exit: "dong" },
  ]);
  const [result, setResult] = useState<Solution | null>(null);
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");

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
    return {
      kind,
      ...(kind === "vong-xuyen" ? { ringSigned } : {}),
      arms: armList.map((a) => ({
        id: a.id,
        angle: a.angle,
        ...(kind !== "vong-xuyen" && arms[a.id].sign ? { signs: [arms[a.id].sign] } : kind === "vong-xuyen" && ringSigned ? { signs: ["R.303"] } : {}),
        ...(kind === "nga-tu" && arms[a.id].light ? { light: arms[a.id].light as Light } : {}),
      })),
      vehicles: vs,
      ...(officer.pose && kind !== "vong-xuyen" ? { officer: { pose: officer.pose, facing: ARMS.find((a) => a.id === officer.facing)!.angle } } : {}),
    };
  }, [kind, ringSigned, arms, officer, veh, armList]);

  const run = () => {
    setMsg("");
    setResult(solve(scene));
  };
  const save = async () => {
    if (!onSave || !result || result.status !== "ok") return;
    try {
      await onSave(title.trim() || "Nút giao tự dựng", scene, result);
      setMsg("Đã lưu – câu đang chờ duyệt.");
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const nameOf = (id: string) => scene.vehicles.find((v) => v.id === id)?.label ?? id;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="mx-auto w-full max-w-lg self-start overflow-hidden rounded-2xl border border-line bg-white">
        <YieldDiagram scene={scene} className="aspect-square w-full" />
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <label className="grid gap-1 font-bold">
          Loại nút giao
          <select className={sel} value={kind} onChange={(e) => (setKind(e.target.value as Kind), setResult(null))}>
            <option value="nga-tu">Ngã tư</option>
            <option value="nga-ba">Ngã ba (không có nhánh Bắc)</option>
            <option value="vong-xuyen">Vòng xuyến</option>
          </select>
        </label>
        {kind === "vong-xuyen" ? (
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-5" checked={ringSigned} onChange={(e) => (setRingSigned(e.target.checked), setResult(null))} />
            Có biển R.303 "Nơi giao nhau chạy theo vòng xuyến"
          </label>
        ) : (
          <fieldset className="grid gap-2 rounded-2xl border border-line p-3">
            <legend className="px-1 font-bold">Biển, đèn cho xe đi vào từ từng nhánh</legend>
            {armList.map((a) => (
              <div key={a.id} className="grid grid-cols-[5.5rem_1fr_1fr] items-center gap-2 text-sm">
                <span>{a.name}</span>
                <select
                  aria-label={`Biển nhánh ${a.name}`}
                  className={sel}
                  value={arms[a.id].sign}
                  onChange={(e) => (setArms({ ...arms, [a.id]: { ...arms[a.id], sign: e.target.value } }), setResult(null))}
                >
                  {SIGNS.map((s) => (
                    <option key={s.v} value={s.v}>
                      {s.t}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={`Đèn nhánh ${a.name}`}
                  className={sel}
                  disabled={kind !== "nga-tu"}
                  value={arms[a.id].light}
                  onChange={(e) => (setArms({ ...arms, [a.id]: { ...arms[a.id], light: e.target.value as Light | "" } }), setResult(null))}
                >
                  {LIGHTS.map((l) => (
                    <option key={l.v} value={l.v}>
                      {l.t}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div className="grid grid-cols-[5.5rem_1fr_1fr] items-center gap-2 text-sm">
              <span>Người điều khiển</span>
              <select
                aria-label="Hiệu lệnh người điều khiển"
                className={sel}
                value={officer.pose}
                onChange={(e) => (setOfficer({ ...officer, pose: e.target.value as Officer["pose"] | "" }), setResult(null))}
              >
                <option value="">Không có</option>
                <option value="a">Tay phải giơ thẳng đứng</option>
                <option value="b">Hai tay / một tay dang ngang</option>
                <option value="c">Tay phải giơ về phía trước</option>
              </select>
              <select
                aria-label="Người điều khiển quay mặt về"
                className={sel}
                disabled={!officer.pose}
                value={officer.facing}
                onChange={(e) => (setOfficer({ ...officer, facing: e.target.value }), setResult(null))}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id}>
                    Nhìn về {a.short}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
        )}
        <fieldset className="grid gap-2 rounded-2xl border border-line p-3">
          <legend className="px-1 font-bold">Xe (tối đa 6)</legend>
          {veh.map((v, i) => (
            <div key={i} className="grid grid-cols-[1.5rem_1fr_1fr_1fr_2.75rem] items-center gap-1 text-sm">
              <b>{LETTERS[i]}</b>
              <select
                aria-label={`Loại xe ${LETTERS[i]}`}
                className={sel}
                value={v.kind}
                onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, kind: e.target.value as VehicleKind } : x))), setResult(null))}
              >
                {KINDS.map((k) => (
                  <option key={k.v} value={k.v}>
                    {k.t}
                  </option>
                ))}
              </select>
              <select
                aria-label={`Xe ${LETTERS[i]} đến từ`}
                className={sel}
                value={v.arm}
                onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, arm: e.target.value } : x))), setResult(null))}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id}>
                    Từ {a.short}
                  </option>
                ))}
              </select>
              <select
                aria-label={`Xe ${LETTERS[i]} đi tới`}
                className={sel}
                value={v.exit}
                onChange={(e) => (setVeh(veh.map((x, j) => (j === i ? { ...x, exit: e.target.value } : x))), setResult(null))}
              >
                {armList.map((a) => (
                  <option key={a.id} value={a.id} disabled={a.id === v.arm}>
                    Ra {a.short}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Bỏ xe ${LETTERS[i]}`}
                className="grid min-h-11 place-items-center rounded-xl border border-line"
                onClick={() => (setVeh(veh.filter((_, j) => j !== i)), setResult(null))}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          {veh.length < 6 && (
            <Button
              variant="secondary"
              onClick={() => (setVeh([...veh, { kind: "xe-con", arm: armList[0].id, exit: armList[2 % armList.length].id }]), setResult(null))}
            >
              <Plus className="size-4" aria-hidden /> Thêm xe
            </Button>
          )}
        </fieldset>
        <Button onClick={run}>
          <Play className="size-4" aria-hidden /> Giải
        </Button>
        {result && (
          <section className="grid gap-2 rounded-2xl border border-line bg-cream p-3 text-sm" aria-live="polite">
            {result.status === "khong-hop-le" ? (
              <p className="font-bold text-danger-ink">Cảnh chưa hợp lệ: {result.errors.join("; ")}.</p>
            ) : result.status === "khong-du-xac-dinh" ? (
              <p className="font-bold text-danger-ink">LUẬT KHÔNG ĐỦ XÁC ĐỊNH – máy không đoán.</p>
            ) : (
              <p className="text-base font-extrabold">Thứ tự đi: {result.layers.map((l) => l.map(nameOf).join(" + ")).join(" → ")}</p>
            )}
            {result.waiting.length > 0 && <p>Phải chờ: {result.waiting.map((w) => nameOf(w.id)).join(", ")}.</p>}
            <ol className="list-decimal pl-5">
              {result.proof.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ol>
            <p className="text-xs text-muted">
              Căn cứ: {[...new Set([...result.edges, ...result.waiting].flatMap((e) => e.basis.map((b) => b.label)))].join("; ") || "–"} · Bảng quy tắc{" "}
              {RULESET_VERSION}
            </p>
            {onSave && result.status === "ok" && (
              <div className="grid gap-2">
                <input
                  className={sel}
                  placeholder="Tên câu (vd. Ngã tư có xe cứu thương)"
                  value={title}
                  maxLength={160}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Button onClick={save}>
                  <Save className="size-4" aria-hidden /> Lưu thành câu hỏi (chờ duyệt)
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
