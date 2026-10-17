// /admin/kho-de/bien-4-manh – tạo câu "biển 4 mảnh" (đặc tả mục 5.2) từ câu biển báo MỘT biển của bộ 600 câu:
// chọn thư mục hình gốc (Doc/Bộ đề/img) → máy cắt hình thành 4 mảnh (lưới 2×2) → (tuỳ chọn) bấm chọn mảnh chứa ký hiệu
// đặc trưng → tải 4 mảnh lên kho (nguồn bo600, máy chủ làm sạch như mọi hình) → tạo câu 4 mảnh (cùng đề / đáp án / căn cứ).

import { useEffect, useMemo, useState } from "react";
import { FolderOpen, Puzzle, Scissors } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { makePuzzle, puzzleCandidates, uploadMedia, type PuzzleCandidate } from "@/lib/contestApi";
import { baseName, cutTiles } from "@/contest/tiles";
import { useContestAccess } from "./ContestGate";
import { errText, field, MediaThumb, smallBtn, StatusBadge } from "./shared";

interface Draft {
  tiles: string[]; // object URL xem trước
  blobs: Blob[];
  keyTile: number | null;
}

export default function Puzzles() {
  const access = useContestAccess();
  const [rows, setRows] = useState<PuzzleCandidate[] | null>(null);
  const [files, setFiles] = useState<Map<string, File>>(new Map());
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [pieceSec, setPieceSec] = useState(10);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () =>
    puzzleCandidates()
      .then(setRows)
      .catch((e) => setError(errText(e)));
  useEffect(() => {
    void load();
  }, []);
  // Giải phóng ảnh xem trước khi rời trang
  useEffect(() => () => Object.values(drafts).forEach((d) => d.tiles.forEach((u) => URL.revokeObjectURL(u))), [drafts]);

  const fileOf = (c: PuzzleCandidate) => (c.media_title ? files.get(c.media_title) : undefined);
  const missing = useMemo(() => (rows ?? []).filter((c) => !c.puzzle && fileOf(c)), [rows, files]);

  if (!access.can_bank) return <Notice tone="warn">Cần quyền “Kho đề thi đấu”.</Notice>;
  if (error && !rows) return <Notice tone="warn">{error}</Notice>;
  if (!rows) return <Spinner />;

  async function cut(c: PuzzleCandidate) {
    const f = fileOf(c);
    if (!f) return;
    const blobs = await cutTiles(f);
    setDrafts((d) => ({ ...d, [c.id]: { blobs, tiles: blobs.map((b) => URL.createObjectURL(b)), keyTile: d[c.id]?.keyTile ?? null } }));
  }

  async function create(c: PuzzleCandidate) {
    setBusy(c.id);
    setError(null);
    try {
      let d = drafts[c.id];
      if (!d) {
        const f = fileOf(c);
        if (!f) throw new Error("Chưa chọn tệp hình gốc của câu này.");
        const blobs = await cutTiles(f);
        d = { blobs, tiles: [], keyTile: null };
      }
      const ids: string[] = [];
      for (const [i, b] of d.blobs.entries()) {
        const title = `${c.media_title ?? c.ref ?? "bien"} mảnh ${i + 1}`.slice(0, 120);
        const r = await uploadMedia(b, `${baseName(c.media_title ?? "bien")}-m${i + 1}.png`, { source: "bo600", title });
        ids.push(r.media.id);
      }
      const r = await makePuzzle(c.id, ids, d.keyTile, pieceSec);
      setMsg(`${r.ref}: ${r.status === "approved" ? "đã tạo và duyệt" : "đã tạo, chờ duyệt"}.`);
      await load();
    } catch (e) {
      setError(`${c.ref}: ${errText(e, e instanceof Error ? e.message : "Chưa tạo được.")}`);
    } finally {
      setBusy(null);
    }
  }

  async function createAll() {
    for (const c of missing) await create(c);
    setMsg(`Đã xử lý ${missing.length} câu.`);
  }

  const done = rows.filter((c) => c.puzzle).length;
  return (
    <section className="grid gap-4" aria-label="Biển 4 mảnh">
      <div className="card grid gap-3 p-4">
        <p>
          Câu biển báo <b>một biển</b> của bộ 600 câu ({rows.length} câu, đã có câu 4 mảnh: {done}). Máy cắt hình thành 4 mảnh ngay trên máy
          này rồi tải lên kho; câu 4 mảnh dùng lại đề, đáp án, giải thích và căn cứ của câu gốc.
        </p>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="grid gap-1 font-bold">
            <span className="flex items-center gap-2">
              <FolderOpen className="size-5" aria-hidden /> Chọn các hình gốc (thư mục Doc/Bộ đề/img – Ctrl+A)
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className={field + " py-2"}
              onChange={(e) => setFiles(new Map([...(e.target.files ?? [])].map((f) => [baseName(f.name), f])))}
            />
          </label>
          <label className="grid gap-1 font-bold">
            Mở thêm 1 mảnh mỗi
            <span className="flex items-center gap-2">
              <input type="number" min={3} max={60} className="min-h-12 w-20 rounded-2xl border-2 border-line bg-white px-3" value={pieceSec} onChange={(e) => setPieceSec(Math.min(60, Math.max(3, Number(e.target.value) || 10)))} />
              giây
            </span>
          </label>
        </div>
        {files.size > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">
              {files.size} tệp · khớp {rows.filter((c) => fileOf(c)).length}/{rows.length} câu · còn {missing.length} câu chưa có 4 mảnh
            </span>
            <Button disabled={!!busy || missing.length === 0} onClick={() => void createAll()}>
              <Puzzle className="size-5" aria-hidden /> Tạo tất cả câu còn thiếu ({missing.length})
            </Button>
          </div>
        )}
        {msg && <Notice tone="safe">{msg}</Notice>}
        {error && <Notice tone="warn">{error}</Notice>}
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {rows.map((c) => {
          const d = drafts[c.id];
          const f = fileOf(c);
          return (
            <li key={c.id} className="card grid gap-3 p-4">
              <div className="flex gap-3">
                <MediaThumb media={c.media} className="size-20" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    {c.ref} {c.puzzle && <StatusBadge status={c.puzzle.status} />}
                  </p>
                  <p className="line-clamp-2 text-sm">{c.prompt}</p>
                  <p className="text-xs text-muted">Tệp gốc: {c.media_title ?? "?"} {f ? "✓" : files.size ? "– chưa chọn" : ""}</p>
                </div>
              </div>
              {d && d.tiles.length === 4 && (
                <div className="grid gap-1">
                  <p className="text-sm font-bold">Bấm mảnh chứa ký hiệu đặc trưng (mở sau cùng khi giáo viên chọn) – bấm lại để bỏ:</p>
                  <div className="grid w-48 grid-cols-2 gap-1 rounded-xl bg-ink p-1">
                    {d.tiles.map((u, i) => (
                      <button
                        key={u}
                        type="button"
                        aria-pressed={d.keyTile === i + 1}
                        aria-label={`Mảnh ${i + 1}`}
                        onClick={() => setDrafts((x) => ({ ...x, [c.id]: { ...d, keyTile: d.keyTile === i + 1 ? null : i + 1 } }))}
                        className={`overflow-hidden rounded-lg bg-white ${d.keyTile === i + 1 ? "ring-4 ring-primary" : ""}`}
                      >
                        <img src={u} alt="" className="aspect-square w-full object-contain" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={smallBtn} disabled={!f || !!busy} onClick={() => void cut(c)}>
                  <Scissors className="size-4" aria-hidden /> Xem 4 mảnh
                </button>
                <button type="button" className={smallBtn} disabled={!f || !!busy} onClick={() => void create(c)}>
                  <Puzzle className="size-4" aria-hidden /> {busy === c.id ? "Đang tạo…" : c.puzzle ? "Làm lại 4 mảnh" : "Tạo câu 4 mảnh"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
