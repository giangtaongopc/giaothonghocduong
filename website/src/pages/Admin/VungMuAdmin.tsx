// /admin/vung-mu-xe – VÙNG MÙ THEO LOẠI XE (MT-045 GĐ1, migration 083; quyền "diem_mu" + đăng nhập 2 lớp).
//   * Danh sách mọi loại xe của mô phỏng Thoát Điểm Mù: nguồn (tính từ thông số / giả định / catalogue), đang dùng dữ liệu
//     database hay dữ liệu đóng gói.
//   * Sửa một loại xe: tên, nguồn, ghi chú, từng vùng (mã, tên hiển thị, chiều cao người bị khuất hmax, các đỉnh đa giác) +
//     xem trước hình; Lưu vào database / Xoá dòng database (quay về dữ liệu đóng gói tính từ src/game/vision/specs.ts).
// Máy chủ tự kiểm quyền và cấu trúc dữ liệu (dm_vung_mu_valid); giao diện chỉ kiểm trước cho tiện.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import vocabJson from "@/data/diem-mu/scenes/vocab.json";
import boJson from "@/data/diem-mu/vung-mu.json";
import type { Pt, Vocab, Zone } from "@/diemMu/scene/types";
import { loiVungMuXe, NGUON_VUNG_MU, type NguonVungMu, type VungMuBo, type VungMuXe } from "@/diemMu/vungMu";
import { adminVungMuAll, adminVungMuDelete, adminVungMuSave, tuDong, type DmVungMuRow } from "@/lib/vungMuApi";
import { errText, field, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";

const vocab = vocabJson as unknown as Vocab;
const bo = boJson as unknown as VungMuBo;
const label = "block text-sm font-bold text-muted";

export default function VungMuAdmin() {
  const { loai } = useParams();
  const [rows, setRows] = useState<DmVungMuRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setRows(await adminVungMuAll());
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được dữ liệu vùng mù."));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  if (error)
    return (
      <Notice tone="danger" title="Lỗi">
        {error}
      </Notice>
    );
  if (!rows) return <Spinner label="Đang tải…" />;
  return loai ? <Editor key={loai} loai={loai} rows={rows} reload={reload} /> : <List rows={rows} />;
}

const NGUON_NGAN: Record<NguonVungMu, string> = { "thong-so": "Tính từ thông số", "gia-dinh": "Giả định", catalogue: "Catalogue" };
const toneNguon = (n: NguonVungMu) => (n === "catalogue" ? "safe" : n === "thong-so" ? "info" : "warn");

function List({ rows }: { rows: DmVungMuRow[] }) {
  const db = new Map(rows.map((r) => [r.loai, r]));
  const loais = Object.keys(vocab.vehicles).filter((k) => vocab.vehicles[k].kind === "vehicle" || db.has(k) || bo.xe[k]);
  return (
    <div>
      <AdminHeader
        title="Vùng mù theo loại xe"
        intro="Vùng mù dùng trong mô phỏng Thoát Điểm Mù. Xe lớn tính bằng cùng thuật toán dò tia của trang chủ (gương theo QCVN 09:2024 / QCVN 33:2024); xe chưa có thông số là giả định, chờ catalogue. Dòng trong database thay dữ liệu đóng gói của loại xe đó."
        actions={
          <Link to="/admin/thoat-diem-mu" className={smallBtn}>
            <ArrowLeft className="size-4" aria-hidden /> Thoát Điểm Mù
          </Link>
        }
      />
      <ul className="divide-y-2 divide-line overflow-hidden rounded-2xl border-2 border-line bg-white">
        {loais.map((k) => {
          const r = db.get(k);
          const x = r ? tuDong(r) : bo.xe[k];
          return (
            <li key={k}>
              <Link to={`/admin/vung-mu-xe/${k}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-cream">
                <span className="min-w-0 flex-1 font-bold">{x?.ten ?? vocab.vehicles[k].name}</span>
                <span className="text-sm text-muted">{k}</span>
                <span className="flex flex-wrap gap-1.5">
                  {x ? <Badge tone={toneNguon(x.nguon)}>{NGUON_NGAN[x.nguon]}</Badge> : <Badge tone="danger">Chưa có vùng</Badge>}
                  <Badge tone={r ? "safe" : "info"}>{r ? "Database" : "Đóng gói"}</Badge>
                  {x && <Badge tone="info">{x.zones.length + (x.trailerZones?.length ?? 0)} vùng</Badge>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sửa một loại xe
// ---------------------------------------------------------------------------
const polyText = (p: Pt[]) => p.map(([x, y]) => `${x} ${y}`).join("; ");
function parsePoly(s: string): Pt[] | null {
  const pts = s
    .split(";")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.split(/[\s,]+/).map(Number));
  return pts.every((p) => p.length === 2 && p.every(Number.isFinite)) ? (pts as Pt[]) : null;
}

interface ZoneDraft {
  name: string;
  label: string;
  hmax: string;
  poly: string;
}
const draftOf = (z: Zone): ZoneDraft => ({ name: z.name, label: z.label, hmax: String(z.hmax), poly: polyText(z.poly) });
function zoneOf(d: ZoneDraft): Zone | string {
  const poly = parsePoly(d.poly);
  if (!poly) return `Vùng "${d.name || "?"}": đỉnh đa giác viết dạng "x y; x y; …" (mét).`;
  return { name: d.name.trim(), label: d.label.trim(), hmax: Number(d.hmax.replace(",", ".")), poly };
}

function Editor({ loai, rows, reload }: { loai: string; rows: DmVungMuRow[]; reload: () => Promise<void> }) {
  const v = vocab.vehicles[loai];
  const r = rows.find((x) => x.loai === loai);
  const goc = r ? tuDong(r) : bo.xe[loai];
  const coRoMooc = !!v?.trailer;
  const [ten, setTen] = useState(goc?.ten ?? v?.name ?? loai);
  const [nguon, setNguon] = useState<NguonVungMu>(goc?.nguon ?? "gia-dinh");
  const [ghiChu, setGhiChu] = useState(goc?.ghiChu ?? "");
  const [zones, setZones] = useState<ZoneDraft[]>((goc?.zones ?? []).map(draftOf));
  const [tz, setTz] = useState<ZoneDraft[]>((goc?.trailerZones ?? []).map(draftOf));
  const [dai, setDai] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "danger" | "safe"; text: string } | null>(null);

  const ket = useMemo(() => {
    const a = zones.map(zoneOf);
    const b = tz.map(zoneOf);
    const loi = [...a, ...b].find((x) => typeof x === "string") as string | undefined;
    if (loi) return { loi };
    const x: VungMuXe = { loai, ten, nguon, ghiChu, zones: a as Zone[], ...(coRoMooc ? { trailerZones: b as Zone[] } : {}) };
    return { x, loi: loiVungMuXe(x) };
  }, [zones, tz, loai, ten, nguon, ghiChu, coRoMooc]);

  if (!v) return <Notice tone="danger">Không có loại xe {loai} trong mô phỏng.</Notice>;
  const napDongGoi = () => {
    const b = bo.xe[loai];
    if (!b) return;
    setTen(b.ten);
    setNguon(b.nguon);
    setGhiChu(b.ghiChu);
    setZones(b.zones.map(draftOf));
    setTz((b.trailerZones ?? []).map(draftOf));
    setMsg({ tone: "safe", text: "Đã nạp dữ liệu đóng gói vào ô sửa (chưa lưu)." });
  };
  const luu = async () => {
    if (!ket.x || ket.loi) return;
    setBusy(true);
    setMsg(null);
    try {
      await adminVungMuSave(ket.x);
      await reload();
      setMsg({ tone: "safe", text: "Đã lưu vào database. Mô phỏng dùng dữ liệu mới từ lần tải trang sau." });
    } catch (e) {
      setMsg({ tone: "danger", text: errText(e) });
    } finally {
      setBusy(false);
    }
  };
  const xoa = async () => {
    if (!window.confirm(`Xoá dòng database của "${ten}"? Mô phỏng sẽ quay về dữ liệu đóng gói.`)) return;
    setBusy(true);
    setMsg(null);
    try {
      await adminVungMuDelete(loai);
      await reload();
      setMsg({ tone: "safe", text: "Đã xoá dòng database – đang dùng dữ liệu đóng gói." });
    } catch (e) {
      setMsg({ tone: "danger", text: errText(e) });
    } finally {
      setBusy(false);
    }
  };
  const mucDai = [...new Set([...zones, ...tz].map((z) => z.hmax))].sort((a, b) => Number(a) - Number(b));

  return (
    <div>
      <AdminHeader
        title={`Vùng mù: ${ten}`}
        intro={`Mã ${loai} · thân xe dài ${v.L} m, rộng ${v.W} m${coRoMooc ? ` · rơ-moóc dài ${v.trailer!.L} m` : ""}. Toạ độ (m) theo thân xe: x tiến về trước, y sang trái, gốc tại tâm xe${coRoMooc ? "; vùng rơ-moóc gốc tại chốt kéo" : ""}. Đang dùng: ${r ? "dữ liệu database" : "dữ liệu đóng gói"}.`}
        actions={
          <Link to="/admin/vung-mu-xe" className={smallBtn}>
            <ArrowLeft className="size-4" aria-hidden /> Danh sách
          </Link>
        }
      />
      {msg && (
        <Notice tone={msg.tone} title={msg.tone === "danger" ? "Chưa được" : "Xong"}>
          {msg.text}
        </Notice>
      )}
      <div className="mt-4 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className={label}>
              Tên loại xe
              <input className={field} value={ten} onChange={(e) => setTen(e.target.value)} />
            </label>
            <label className={label}>
              Nguồn
              <select className={field} value={nguon} onChange={(e) => setNguon(e.target.value as NguonVungMu)}>
                {(Object.keys(NGUON_VUNG_MU) as NguonVungMu[]).map((n) => (
                  <option key={n} value={n}>
                    {NGUON_NGAN[n]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-sm text-muted">{NGUON_VUNG_MU[nguon]}</p>
          <label className={label}>
            Ghi chú (nguồn số liệu, catalogue…)
            <textarea className={`${field} min-h-24 py-2`} value={ghiChu} maxLength={1000} onChange={(e) => setGhiChu(e.target.value)} />
          </label>
          <ZoneList title="Vùng theo thân xe" items={zones} set={setZones} />
          {coRoMooc && <ZoneList title="Vùng theo rơ-moóc" items={tz} set={setTz} />}
          {ket.loi && <Notice tone="danger">{ket.loi}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={luu} loading={busy} disabled={!!ket.loi}>
              <Save className="size-5" aria-hidden /> Lưu vào database
            </Button>
            {bo.xe[loai] && (
              <Button variant="secondary" onClick={napDongGoi} disabled={busy}>
                <RotateCcw className="size-5" aria-hidden /> Nạp dữ liệu đóng gói
              </Button>
            )}
            {r && (
              <Button variant="ghost" onClick={xoa} disabled={busy}>
                <Trash2 className="size-5" aria-hidden /> Xoá dòng database
              </Button>
            )}
          </div>
        </div>
        <div className="lg:sticky lg:top-4 lg:self-start">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-muted">Xem trước – chiều cao người bị khuất:</span>
            <select
              className="min-h-11 rounded-xl border-2 border-line bg-white px-2"
              value={dai}
              onChange={(e) => setDai(e.target.value)}
              aria-label="Chọn dải chiều cao"
            >
              <option value="">Tất cả</option>
              {mucDai.map((h) => (
                <option key={h} value={h}>
                  {h} m
                </option>
              ))}
            </select>
          </div>
          <Preview v={v} zones={zones.map(zoneOf)} tz={tz.map(zoneOf)} dai={dai} />
          <p className="mt-2 text-xs text-muted">
            Xám đậm: thân xe (mũi tên vàng: hướng đi). Đỏ: vùng mù. Mô phỏng tự chọn bộ vùng có chiều cao nhỏ nhất mà vẫn ≥ chiều cao người bị khuất của cảnh.
          </p>
        </div>
      </div>
    </div>
  );
}

function ZoneList({ title, items, set }: { title: string; items: ZoneDraft[]; set: (f: (x: ZoneDraft[]) => ZoneDraft[]) => void }) {
  const sua = (i: number, k: keyof ZoneDraft, val: string) => set((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-xl">
          {title} ({items.length})
        </h2>
        <button
          type="button"
          className={smallBtn}
          onClick={() => set((xs) => [...xs, { name: "vung_moi", label: "Vùng mù mới", hmax: "1.6", poly: "-1 1; -3 1; -3 3" }])}
        >
          <Plus className="size-4" aria-hidden /> Thêm vùng
        </button>
      </div>
      <ul className="space-y-2">
        {items.map((z, i) => (
          <li key={i} className="rounded-2xl border-2 border-line bg-white p-3">
            <div className="grid gap-2 md:grid-cols-[1fr_2fr_6rem_auto]">
              <input className={field} value={z.name} onChange={(e) => sua(i, "name", e.target.value)} aria-label="Mã vùng" />
              <input className={field} value={z.label} onChange={(e) => sua(i, "label", e.target.value)} aria-label="Tên hiển thị" />
              <input
                className={field}
                value={z.hmax}
                inputMode="decimal"
                onChange={(e) => sua(i, "hmax", e.target.value)}
                aria-label="Chiều cao người bị khuất (m)"
              />
              <button type="button" className={smallBtn} onClick={() => set((xs) => xs.filter((_, j) => j !== i))} aria-label={`Xoá vùng ${z.name}`}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            <textarea
              className="mt-2 min-h-16 w-full rounded-xl border-2 border-line bg-white px-3 py-2 font-mono text-sm"
              value={z.poly}
              onChange={(e) => sua(i, "poly", e.target.value)}
              aria-label="Các đỉnh đa giác: x y; x y; …"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Preview({ v, zones, tz, dai }: { v: Vocab["vehicles"][string]; zones: (Zone | string)[]; tz: (Zone | string)[]; dai: string }) {
  const tl = v.trailer;
  const loc = (zs: (Zone | string)[]) => zs.filter((z): z is Zone => typeof z !== "string" && (!dai || String(z.hmax) === dai));
  const a = loc(zones);
  const b = loc(tz);
  const all = [...a.flatMap((z) => z.poly), ...(tl ? b.flatMap((z) => z.poly.map(([x, y]) => [x + tl.hitch, y] as Pt)) : [])];
  const xs = [...all.map((p) => p[0]), v.L / 2 + 1, -(v.L / 2) - (tl ? tl.L - tl.hitch - v.L / 2 : 0) - 1];
  const ys = [...all.map((p) => p[1]), v.W, -v.W];
  const [x0, x1, y0, y1] = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...ys) - 1, Math.max(...ys) + 1];
  // SVG: x của xe → sang phải, y (trái) → lên
  const pts = (p: Pt[], dx = 0) => p.map(([x, y]) => `${x + dx},${-y}`).join(" ");
  return (
    <svg
      viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`}
      className="w-full rounded-2xl border-2 border-line bg-white"
      role="img"
      aria-label="Hình xem trước vùng mù"
    >
      <line x1={x0} x2={x1} y1={0} y2={0} stroke="#d1d5db" strokeWidth={0.05} />
      {a.map((z, i) => (
        <polygon key={`a${i}`} points={pts(z.poly)} fill="rgba(220,38,38,0.28)" stroke="#dc2626" strokeWidth={0.06} />
      ))}
      {tl && b.map((z, i) => <polygon key={`b${i}`} points={pts(z.poly, tl.hitch)} fill="rgba(153,27,27,0.25)" stroke="#991b1b" strokeWidth={0.06} />)}
      {tl && <rect x={tl.hitch - tl.L} y={-tl.W / 2} width={tl.L} height={tl.W} fill="#9ca3af" />}
      <rect x={-v.L / 2} y={-v.W / 2} width={v.L} height={v.W} fill="#374151" />
      <polygon points={`${v.L / 2 + 0.6},0 ${v.L / 2 - 0.3},${-0.45} ${v.L / 2 - 0.3},0.45`} fill="#facc15" />
    </svg>
  );
}
