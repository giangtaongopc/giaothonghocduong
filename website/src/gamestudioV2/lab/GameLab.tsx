/**
 * /game-3d-lab – Phòng thử GameStudio V2 (không lập chỉ mục tìm kiếm).
 *  - Thư viện mô hình 3D đã làm (nhân vật + xương, 3 xe + node + điểm neo, nhà phố, toà biểu tượng) để Codex học theo;
 *  - 5 ô bản mẫu do Codex điền (FPS, Hand IK, ngón tay, điện thoại 3D, nhận cuốc) – đăng ký ở lab/codex/index.ts;
 *  - Bảng nghiệm thu: chủ dự án chấm trên trang (lưu trong trình duyệt), Claude chấm trong lab/claudeReview.ts.
 * Game chính /game-3d không bị ảnh hưởng.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { CHARACTER_ASSETS, CHARACTER_CLIPS, VEHICLE_ASSETS, type CharacterClip, type CharacterModel, type VehicleModel } from "../assets/registry";
import { CityShowroom } from "../city/CityShowroom";
import { LandmarkShowroom } from "../city/LandmarkShowroom";
import {
  CHECK_GROUPS,
  LAB_SLOTS,
  VERDICT_LABEL,
  exportReviews,
  parseStoredReviews,
  summarize,
  type LabSlotId,
  type ReviewMap,
  type Verdict,
} from "./acceptance";
import { CLAUDE_REVIEW } from "./claudeReview";
import { CODEX_PROTOTYPES } from "./codex";
import { CharacterScene, VEHICLE_ANCHORS, VehicleScene, type VehicleControls } from "./LabScenes";

const V9Lab = lazy(() => import("./V9Lab"));
const V9VrmLab = lazy(() => import("./V9VrmLab"));
const VehicleModelsLab = lazy(() => import("./VehicleModelsLab"));

const TABS = [
  { id: "tong-quan", label: "Tổng quan" },
  { id: "nhan-vat-vrm", label: "Nhân vật VRM (nam + nữ sinh) ★" },
  { id: "v9", label: "V9.0 mới ★" },
  { id: "nhan-vat", label: "Nhân vật" },
  { id: "xe", label: "Xe" },
  { id: "xe-tai-ve", label: "Mô hình xe tải về" },
  { id: "nha", label: "Nhà phố" },
  { id: "dia-danh", label: "Toà biểu tượng" },
  { id: "codex", label: "Bản mẫu Codex" },
  { id: "nghiem-thu", label: "Nghiệm thu" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const STATUS_LABEL = { DANG_LAM: "Đang làm", NOP_THU: "Nộp thử – chờ chấm", CAN_SUA: "Cần sửa", DAT: "Đạt" } as const;
const OWNER_KEY = "gs2-lab-nghiem-thu-v1";

function Fallback() {
  return <div className="grid h-full place-items-center p-6 text-center text-slate-700">Thiết bị không hỗ trợ WebGL nên không xem được mô hình 3D.</div>;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-2 text-base font-bold text-slate-900">{title}</h2>
      <div className="space-y-2 text-sm text-slate-700">{children}</div>
    </section>
  );
}

function Viewer({ label, children, side }: { label: string; children: ReactNode; side: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="relative h-[62vh] min-h-[320px] overflow-hidden rounded-2xl bg-[#cfe6f3] ring-1 ring-slate-200">
        <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label={label} fov={40}>
          {children}
        </SafeCanvas>
        <p className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-white/80 px-2 py-1 text-xs text-slate-700">
          Kéo để xoay · cuộn / chụm ngón để phóng
        </p>
      </div>
      <div className="space-y-4">{side}</div>
    </div>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
      <span>{children}</span>
    </label>
  );
}

/* ------------------------------------------------------------------ Tổng quan */
function Overview({ go }: { go: (t: TabId) => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Mục đích phòng thử">
        <p>
          Nơi Codex làm thử <b>hệ thống tay góc nhìn thứ nhất</b> (bàn tay 5 ngón, Hand IK, điện thoại 3D, nhận cuốc xe) mà không đụng vào game chính{" "}
          <a className="font-semibold text-sky-700 underline" href="/game-3d">
            /game-3d
          </a>
          . Chủ dự án và Claude chấm ở mục <b>Nghiệm thu</b>; bản mẫu đạt thì Claude mới tích hợp vào game chính.
        </p>
        <p>Các tab Nhân vật, Xe, Nhà phố, Toà biểu tượng là mô hình đã làm – Codex dùng lại, học cách nạp GLB, xương, node và điểm neo.</p>
      </Panel>
      <Panel title="Phân công">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-500">
              <th className="py-1">Công việc</th>
              <th>Phụ trách</th>
            </tr>
          </thead>
          <tbody>
            {LAB_SLOTS.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="py-1">{s.title}</td>
                <td>Codex</td>
              </tr>
            ))}
            {["Game chính", "Thành phố 3D", "Gameplay học đường", "Tích hợp bản mẫu sau nghiệm thu"].map((t) => (
              <tr key={t} className="border-t border-slate-100">
                <td className="py-1">{t}</td>
                <td>Claude</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <div className="lg:col-span-2">
        <Panel title="5 ô bản mẫu của Codex">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LAB_SLOTS.map((s) => {
              const p = CODEX_PROTOTYPES.find((x) => x.slot === s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go("codex")}
                  className="rounded-xl border border-slate-200 p-3 text-left hover:border-sky-400"
                  data-lab-slot={s.id}
                >
                  <div className="font-bold text-slate-900">{s.title}</div>
                  <div className={`mt-1 text-xs font-bold ${p ? "text-emerald-700" : "text-amber-700"}`}>
                    {p ? `${STATUS_LABEL[p.status]} · v${p.version}` : "Chưa có – chờ Codex"}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">{s.goal}</div>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>
      <div className="lg:col-span-2">
        <Panel title="Điều đã biết về mô hình hiện tại (để Codex không phải dò lại)">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Nhân vật học sinh có <b>26 xương</b>; bàn tay chỉ là một xương <code>hand_L</code> / <code>hand_R</code> – <b>chưa có xương ngón tay</b>. Cần bàn
              tay mới (viewmodel) hoặc dựng thêm xương ngón.
            </li>
            <li>
              Điểm gắn sẵn: <code>socket_hand_L/R</code>, <code>socket_head</code>, <code>socket_back</code>, <code>socket_foot_L/R</code>.
            </li>
            <li>
              Xe gắn máy có node <code>steer</code> (cụm lái xoay quanh trục cổ lái), 4 xi nhan, đèn pha, đèn phanh, chân chống –{" "}
              <b>chưa có node cần phanh, tay ga, công tắc còi / xi nhan riêng</b>, chưa có giá đỡ điện thoại.
            </li>
            <li>IK tay hai đoạn có sẵn: character/armIk.ts (vai → khuỷu → cổ tay, có hướng khuỷu).</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Nhân vật */
function CharacterTab() {
  const [model, setModel] = useState<CharacterModel>("male");
  const [clip, setClip] = useState<CharacterClip>("Idle");
  const [helmet, setHelmet] = useState(false);
  const [showBones, setShowBones] = useState(true);
  const [bones, setBones] = useState<string[]>([]);
  const asset = CHARACTER_ASSETS[model];
  return (
    <Viewer
      label="Xem nhân vật học sinh và bộ xương"
      side={
        <>
          <Panel title="Nhân vật">
            <div className="flex gap-2">
              {(Object.keys(CHARACTER_ASSETS) as CharacterModel[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setBones([]);
                    setModel(m);
                  }}
                  className={`rounded-full px-3 py-1 font-bold ${m === model ? "bg-slate-900 text-white" : "bg-slate-100"}`}
                >
                  {m === "male" ? "Nam sinh" : "Nữ sinh"}
                </button>
              ))}
            </div>
            <p className="text-xs">
              {asset.id} · v{asset.version} · {asset.tris.toLocaleString("vi-VN")} tam giác · {asset.status}
            </p>
            <label className="block">
              Clip hoạt ảnh ({CHARACTER_CLIPS.length})
              <select value={clip} onChange={(e) => setClip(e.target.value as CharacterClip)} className="mt-1 w-full rounded-lg border px-2 py-1">
                {CHARACTER_CLIPS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <Toggle checked={showBones} onChange={setShowBones}>
              Hiện xương
            </Toggle>
            <Toggle checked={helmet} onChange={setHelmet}>
              Đội mũ bảo hiểm
            </Toggle>
          </Panel>
          <Panel title={`Xương (${bones.length})`}>
            <p className="break-words font-mono text-xs" data-lab-bones>
              {bones.join(" · ") || "Đang tải…"}
            </p>
            <p className="text-xs">Điểm gắn: {asset.sockets.join(", ")}</p>
          </Panel>
        </>
      }
    >
      <CharacterScene model={model} clip={clip} helmet={helmet} showBones={showBones} onBones={setBones} />
    </Viewer>
  );
}

/* ------------------------------------------------------------------ Xe */
function VehicleTab() {
  const [model, setModel] = useState<VehicleModel>("moto");
  const [c, setC] = useState<VehicleControls>({ steerDeg: 0, braking: false, kickstand: true, headlight: true, turn: null, spin: false });
  const [rider, setRider] = useState(false);
  const [anchors, setAnchors] = useState(true);
  const ctl = useRef(c);
  ctl.current = c;
  const set = (p: Partial<VehicleControls>) => setC((v) => ({ ...v, ...p }));
  const asset = VEHICLE_ASSETS[model];
  return (
    <Viewer
      label="Xem xe đạp, xe đạp điện, xe gắn máy và điểm neo tay nắm"
      side={
        <>
          <Panel title="Xe">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(VEHICLE_ASSETS) as VehicleModel[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModel(m)}
                  className={`rounded-full px-3 py-1 font-bold ${m === model ? "bg-slate-900 text-white" : "bg-slate-100"}`}
                >
                  {m === "bike" ? "Xe đạp" : m === "ebike" ? "Xe đạp điện" : "Xe gắn máy 50 cm³"}
                </button>
              ))}
            </div>
            <p className="text-xs">
              {asset.id} · {asset.tris.toLocaleString("vi-VN")} tam giác · node: <span className="font-mono">{asset.nodes.join(", ")}</span>
            </p>
            <label className="block">
              Góc lái: {c.steerDeg}°
              <input type="range" min={-35} max={35} value={c.steerDeg} onChange={(e) => set({ steerDeg: Number(e.target.value) })} className="w-full" />
            </label>
            <Toggle checked={c.braking} onChange={(v) => set({ braking: v })}>
              Bóp phanh (đèn phanh)
            </Toggle>
            <Toggle checked={c.kickstand} onChange={(v) => set({ kickstand: v })}>
              Chân chống
            </Toggle>
            <Toggle checked={c.headlight} onChange={(v) => set({ headlight: v })}>
              Đèn pha
            </Toggle>
            <Toggle checked={c.spin} onChange={(v) => set({ spin: v })}>
              Bánh xe quay
            </Toggle>
            {model === "moto" && (
              <div className="flex gap-2">
                {(["left", null, "right"] as const).map((t) => (
                  <button
                    key={String(t)}
                    type="button"
                    onClick={() => set({ turn: t })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${c.turn === t ? "bg-amber-500 text-white" : "bg-slate-100"}`}
                  >
                    {t === "left" ? "Xi nhan trái" : t === "right" ? "Xi nhan phải" : "Tắt xi nhan"}
                  </button>
                ))}
              </div>
            )}
            <Toggle checked={rider} onChange={setRider}>
              Có người ngồi
            </Toggle>
            <Toggle checked={anchors} onChange={setAnchors}>
              Hiện điểm neo
            </Toggle>
          </Panel>
          <Panel title="Điểm neo tay (toạ độ mô hình xe)">
            <ul className="space-y-1 text-xs">
              {VEHICLE_ANCHORS.map((a) => (
                <li key={a.id}>
                  <span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: a.color }} />
                  <b>{a.label}</b> <span className="font-mono">[{a.pos.join(", ")}]</span> – {a.note}
                </li>
              ))}
            </ul>
            <p className="text-xs">
              Chấm màu là điểm neo đứng yên, chưa xoay theo tay lái. Kích thước lấy từ xe đạp nên trên xe gắn máy lệch khỏi tay nắm thật – Codex đo lại neo cho
              từng xe (lấy từ node trong GLB) và bổ sung neo cần phanh, tay ga, công tắc còi / xi nhan, giá điện thoại.
            </p>
          </Panel>
        </>
      }
    >
      <VehicleScene model={model} ctl={ctl} rider={rider} anchors={anchors} />
    </Viewer>
  );
}

/* ------------------------------------------------------------------ Bản mẫu Codex */
function CodexTab() {
  const [slot, setSlot] = useState<LabSlotId>("fps");
  const info = LAB_SLOTS.find((s) => s.id === slot)!;
  const proto = CODEX_PROTOTYPES.find((p) => p.slot === slot);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LAB_SLOTS.map((s) => {
          const has = CODEX_PROTOTYPES.some((p) => p.slot === s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlot(s.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold ${s.id === slot ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-200"}`}
            >
              {s.title} {has ? "●" : "○"}
            </button>
          );
        })}
      </div>
      {proto ? (
        <div className="space-y-3">
          <div className="relative h-[70vh] min-h-[340px] overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-200" data-lab-prototype={slot}>
            <Suspense fallback={<div className="grid h-full place-items-center text-white">Đang tải bản mẫu…</div>}>
              <proto.Component />
            </Suspense>
          </div>
          <Panel title={`${proto.title} · v${proto.version} · ${STATUS_LABEL[proto.status]}`}>
            {proto.controls && <p>Điều khiển: {proto.controls}</p>}
            {proto.credits?.length ? <p className="text-xs">Nguồn / giấy phép: {proto.credits.join(" · ")}</p> : null}
            {proto.evidence?.length ? <p className="text-xs">Bằng chứng: {proto.evidence.join(" · ")}</p> : null}
          </Panel>
        </div>
      ) : (
        <div className="grid h-[50vh] min-h-[280px] place-items-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center">
          <div className="max-w-xl space-y-2">
            <div className="text-lg font-bold text-slate-900">{info.title} – chưa có bản mẫu</div>
            <p className="text-slate-700">{info.goal}</p>
            <p className="text-xs text-slate-500">Codex đăng ký bản mẫu ở website/src/gamestudioV2/lab/codex/index.ts (hướng dẫn: README.md cùng thư mục).</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Nghiệm thu */
function VerdictBadge({ v }: { v: Verdict }) {
  const cls = v === "dat" ? "bg-emerald-100 text-emerald-800" : v === "chua-dat" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-600";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${cls}`}>{VERDICT_LABEL[v]}</span>;
}

function AcceptanceTab() {
  const [owner, setOwner] = useState<ReviewMap>(() => (typeof window === "undefined" ? {} : parseStoredReviews(window.localStorage.getItem(OWNER_KEY))));
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try {
      window.localStorage.setItem(OWNER_KEY, JSON.stringify(owner));
    } catch {
      /* trình duyệt chặn lưu – vẫn chấm được trong phiên */
    }
  }, [owner]);
  const sOwner = useMemo(() => summarize(owner), [owner]);
  const sClaude = useMemo(() => summarize(CLAUDE_REVIEW.items), []);
  const setItem = useCallback((id: string, patch: Partial<{ verdict: Verdict; note: string }>) => {
    setOwner((o) => ({ ...o, [id]: { verdict: o[id]?.verdict ?? "chua", note: o[id]?.note, ...patch } }));
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportReviews(owner, CLAUDE_REVIEW.items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="text-sm">
          <b>Chủ dự án:</b> {sOwner.dat}/{sOwner.total} đạt · {sOwner.chuaDat} chưa đạt
        </div>
        <div className="text-sm">
          <b>Claude (đề xuất):</b> {sClaude.dat}/{sClaude.total} đạt · {sClaude.chuaDat} chưa đạt
          {CLAUDE_REVIEW.reviewedAt ? ` · chấm ${CLAUDE_REVIEW.reviewedAt}` : " · chưa chấm"}
        </div>
        <button type="button" onClick={copy} className="ml-auto rounded-full bg-slate-900 px-4 py-1.5 text-sm font-bold text-white">
          {copied ? "Đã sao chép" : "Sao chép kết quả"}
        </button>
      </div>
      <p className="text-xs text-slate-600">
        Phần chấm của chủ dự án lưu trong trình duyệt này. Không nghiệm thu bằng ảnh tĩnh: xem video chuyển động trọn chuỗi lái → dừng → lấy điện thoại → nhận
        cuốc → đi tiếp.
      </p>
      {CHECK_GROUPS.map((g) => (
        <Panel key={g.id} title={g.title}>
          <ul className="divide-y divide-slate-100">
            {g.items.map((it) => {
              const o = owner[it.id];
              const cl = CLAUDE_REVIEW.items[it.id];
              return (
                <li key={it.id} className="grid gap-2 py-2 md:grid-cols-[1fr_auto]" data-lab-check={it.id}>
                  <div>
                    <span className="mr-1 font-mono text-xs text-slate-400">{it.id}</span>
                    {it.text}
                    <div className="mt-1 text-xs text-slate-500">
                      Claude: <VerdictBadge v={cl?.verdict ?? "chua"} /> {cl?.note}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 md:w-64">
                    <div className="flex gap-1">
                      {(["dat", "chua-dat", "chua"] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setItem(it.id, { verdict: v })}
                          className={`flex-1 rounded-lg px-2 py-1 text-xs font-bold ${
                            (o?.verdict ?? "chua") === v
                              ? v === "dat"
                                ? "bg-emerald-600 text-white"
                                : v === "chua-dat"
                                  ? "bg-rose-600 text-white"
                                  : "bg-slate-700 text-white"
                              : "bg-slate-100"
                          }`}
                        >
                          {VERDICT_LABEL[v]}
                        </button>
                      ))}
                    </div>
                    <input
                      value={o?.note ?? ""}
                      onChange={(e) => setItem(it.id, { note: e.target.value.slice(0, 500) })}
                      placeholder="Ghi chú cho Codex…"
                      className="rounded-lg border px-2 py-1 text-xs"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Trang */
export default function GameLab() {
  const [q, setQ] = useSearchParams();
  const raw = q.get("muc");
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : "tong-quan";
  const go = useCallback((t: TabId) => setQ(t === "tong-quan" ? {} : { muc: t }, { replace: true }), [setQ]);
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    const prev = document.title;
    document.title = "Phòng thử Game 3D – GameStudio V2";
    return () => {
      m.remove();
      document.title = prev;
    };
  }, []);
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-slate-50 px-3 py-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-900">Phòng thử Game 3D</h1>
          <p className="text-sm text-slate-600">Thư viện mô hình GameStudio V2 · bản mẫu tay góc nhìn thứ nhất do Codex làm · bảng nghiệm thu</p>
        </header>
        <nav className="flex flex-wrap gap-2" aria-label="Mục phòng thử">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => go(t.id)}
              aria-current={t.id === tab ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-bold ${t.id === tab ? "bg-slate-900 text-white" : "bg-white text-slate-800 ring-1 ring-slate-200"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        {tab === "tong-quan" && <Overview go={go} />}
        {tab === "v9" && (
          <Suspense fallback={<p>Đang tải V9.0…</p>}>
            <V9Lab />
          </Suspense>
        )}
        {tab === "nhan-vat-vrm" && (
          <Suspense fallback={<p>Đang tải nhân vật VRM…</p>}>
            <V9VrmLab />
          </Suspense>
        )}
        {tab === "nhan-vat" && <CharacterTab />}
        {tab === "xe" && <VehicleTab />}
        {tab === "xe-tai-ve" && (
          <Suspense fallback={<p>Đang tải…</p>}>
            <VehicleModelsLab />
          </Suspense>
        )}
        {tab === "nha" && (
          <Viewer label="Xem thư viện nhà phố" side={<Panel title="Nhà phố">CITY-BLD-QUAT-001 (Quaternius, CC0) · 24 mẫu × 3 màu tường, vẽ hàng loạt.</Panel>}>
            <CityShowroom />
          </Viewer>
        )}
        {tab === "dia-danh" && (
          <Viewer
            label="Xem toà nhà biểu tượng"
            side={<Panel title="Toà biểu tượng">Mô hình hoạt hình minh họa, giữ nét nhận diện, đúng tỉ lệ chiều cao.</Panel>}
          >
            <LandmarkShowroom focus={null} />
          </Viewer>
        )}
        {tab === "codex" && <CodexTab />}
        {tab === "nghiem-thu" && <AcceptanceTab />}
      </div>
    </main>
  );
}
