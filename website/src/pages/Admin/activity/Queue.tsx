// HÀNG CHỜ DUYỆT (bài / album giáo viên gửi, bình luận tự do, bài gửi của học sinh, báo cáo vi phạm, yêu cầu gỡ ảnh) với
// thao tác nhanh + NHẬT KÝ KIỂM DUYỆT. Giáo viên chỉ thấy nội dung trường mình; yêu cầu gỡ (có email người yêu cầu) chỉ quản trị.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Button, Notice, Spinner } from "@/components/ui";
import { publicUrl } from "@/activity/mediaApi";
import { getQueue, handleReport, handleTakedown, listLog, moderateComment, moderateSubmission, type Queue } from "@/activity/adminApi";
import { errText } from "./widgets";

const REASON: Record<string, string> = {
  rude: "Lời lẽ không phù hợp",
  personal_info: "Lộ thông tin cá nhân",
  face_or_plate: "Có mặt người / biển số",
  spam: "Spam",
  other: "Khác",
};
const KIND: Record<string, string> = { post: "Bài viết", album: "Album", media: "Ảnh", submission: "Bài gửi", comment: "Bình luận", banner: "Banner" };
const when = (s: string) => new Date(s).toLocaleString("vi-VN");

function Block({ title, n, children }: { title: string; n: number; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="text-xl">
        {title} <span className="text-base text-muted">({n})</span>
      </h2>
      {n === 0 ? <p className="rounded-2xl bg-white p-4 text-sm text-muted">Không có mục nào.</p> : <ul className="grid gap-2">{children}</ul>}
    </section>
  );
}
const card = "flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-line bg-white p-3";

export function QueueTab() {
  const [q, setQ] = useState<Queue | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(
    () =>
      getQueue()
        .then(setQ)
        .catch((e) => setErr(errText(e))),
    [],
  );
  useEffect(() => void load(), [load]);
  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setErr(errText(e));
    }
  };
  const ask = (label: string) => window.prompt(label)?.trim() ?? "";
  if (!q) return err ? <Notice tone="warn">{err}</Notice> : <Spinner />;
  return (
    <div className="grid gap-6">
      {err && <Notice tone="warn">{err}</Notice>}
      <Block title="Bài viết chờ duyệt" n={q.posts.length}>
        {q.posts.map((p) => (
          <li key={p.id} className={card}>
            <span>
              <b>{p.title}</b>
              <span className="block text-sm text-muted">
                {p.author} {p.school && `· ${p.school}`} · {when(p.at)}
              </span>
            </span>
            <Link to={`/admin/hoat-dong/bai-viet/${p.id}`} className="font-bold text-info underline">
              Mở để duyệt
            </Link>
          </li>
        ))}
      </Block>
      <Block title="Album chờ duyệt" n={q.albums.length}>
        {q.albums.map((a) => (
          <li key={a.id} className={card}>
            <span>
              <b>{a.title}</b>
              <span className="block text-sm text-muted">
                {a.author} {a.school && `· ${a.school}`} · {when(a.at)}
              </span>
            </span>
            <Link to={`/admin/hoat-dong/album/${a.id}`} className="font-bold text-info underline">
              Mở để duyệt
            </Link>
          </li>
        ))}
      </Block>
      <Block title="Bình luận tự do chờ duyệt" n={q.comments.length}>
        {q.comments.map((c) => (
          <li key={c.id} className={card}>
            <span>
              “{c.body}”
              <span className="block text-sm text-muted">
                {c.nick} · {KIND[c.content_type]} · {when(c.at)}
              </span>
            </span>
            <span className="flex gap-2">
              <Button type="button" onClick={() => void run(() => moderateComment(c.id, "show"))}>
                Cho hiện
              </Button>
              <Button type="button" variant="secondary" onClick={() => void run(() => moderateComment(c.id, "hide"))}>
                Ẩn
              </Button>
            </span>
          </li>
        ))}
      </Block>
      <Block title="Bài gửi của học sinh" n={q.submissions.length}>
        {q.submissions.map((s) => (
          <li key={s.id} className={card}>
            <span className="grid gap-1">
              <b>{s.title}</b>
              <span className="text-sm">{s.description}</span>
              <span className="text-sm text-muted">
                {s.nick} · {s.province} · {when(s.at)}
              </span>
              <span className="flex flex-wrap gap-1">
                {s.media.map((k, i) => k.sm && <img key={i} src={publicUrl(k.sm)} alt="" className="size-20 rounded-lg object-cover" />)}
              </span>
              <span className="text-xs font-bold text-danger-ink">Kiểm tra: không có mặt người rõ, không đọc được biển số, không lộ thông tin cá nhân.</span>
            </span>
            <span className="flex gap-2">
              <Button type="button" onClick={() => void run(() => moderateSubmission(s.id, "publish"))}>
                Đăng
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const r = ask("Lý do từ chối (học sinh sẽ thấy):");
                  if (r) void run(() => moderateSubmission(s.id, "reject", r));
                }}
              >
                Từ chối
              </Button>
            </span>
          </li>
        ))}
      </Block>
      <Block title="Báo cáo vi phạm" n={q.reports.length}>
        {q.reports.map((r) => (
          <li key={r.id} className={card}>
            <span>
              <b>{KIND[r.content_type] ?? r.content_type}</b> · {REASON[r.reason] ?? r.reason}
              {r.note && <span className="block text-sm">“{r.note}”</span>}
              <span className="block text-sm text-muted">
                {r.reporter} · {when(r.at)}
              </span>
            </span>
            <span className="flex gap-2">
              <Button type="button" onClick={() => void run(() => handleReport(r.id, "action"))}>
                Ẩn nội dung
              </Button>
              <Button type="button" variant="secondary" onClick={() => void run(() => handleReport(r.id, "dismiss"))}>
                Bỏ qua
              </Button>
            </span>
          </li>
        ))}
      </Block>
      {
        <Block title="Yêu cầu gỡ ảnh (mục tiêu xử lý trong 48 giờ)" n={q.takedowns.length}>
          {q.takedowns.map((t) => (
            <li key={t.id} className={card}>
              <span className="grid gap-0.5">
                <b>
                  {KIND[t.content_type] ?? t.content_type} {t.content_url && `· ${t.content_url}`}
                </b>
                <span className="text-sm">“{t.reason}”</span>
                <span className="text-sm text-muted">
                  {t.requester_name} ({t.relation ?? "—"}) · {t.requester_email} · {when(t.created_at)}
                </span>
              </span>
              <span className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    const n = ask("Ghi chú xử lý (đã gỡ…):");
                    if (n) void run(() => handleTakedown(t.id, "remove", n));
                  }}
                >
                  Gỡ ngay
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    const n = ask("Lý do không gỡ (sẽ trả lời người yêu cầu):");
                    if (n) void run(() => handleTakedown(t.id, "reject", n));
                  }}
                >
                  Không gỡ
                </Button>
              </span>
            </li>
          ))}
        </Block>
      }
    </div>
  );
}

export function LogTab() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listLog>> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    listLog()
      .then(setRows)
      .catch((e) => setErr(errText(e)));
  }, []);
  if (err) return <Notice tone="warn">{err}</Notice>;
  if (!rows) return <Spinner />;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full text-sm">
        <thead className="bg-cream text-left">
          <tr>
            <th className="p-2">Lúc</th>
            <th className="p-2">Người làm</th>
            <th className="p-2">Thao tác</th>
            <th className="p-2">Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line align-top">
              <td className="p-2 whitespace-nowrap">{when(r.created_at)}</td>
              <td className="p-2">{r.actor}</td>
              <td className="p-2 font-mono text-xs">{r.action.replace(/^activity\./, "")}</td>
              <td className="p-2 text-xs text-muted">
                {Object.entries(r.detail)
                  .filter(([, v]) => v !== null && v !== "")
                  .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
                  .join(" · ")}
                {r.reason && <span className="block text-ink">Lý do: {r.reason}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
