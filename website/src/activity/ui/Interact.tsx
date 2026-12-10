// Tương tác cuối bài viết (GĐ4): biểu cảm · bình chọn "Bài viết hay nhất tháng" · bình luận (câu có sẵn / tự do có duyệt).
// Chưa đăng nhập hoặc chưa đủ điều kiện lưu điểm → chỉ xem + lời nhắc. Không bao giờ hiện số phiếu khi đang bình chọn.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Flag, HardHat, LoaderCircle, MessageCircle, Reply, Trophy, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/roles";
import { Avatar } from "@/lib/avatars";
import {
  addComment,
  deleteComment,
  getComments,
  getPresets,
  getReactions,
  getVoteState,
  react,
  reportComment,
  vote,
  type CommentItem,
  type CommentList,
  type ReactionKind,
  type Reactions,
  type VoteState,
} from "../interactApi";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { currentLang, DATE_LOCALE } from "@/i18n";

const KINDS: { id: ReactionKind; emoji: string; label: string }[] = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "clap", emoji: "👏", label: "Vỗ tay" },
  { id: "helmet", emoji: "⛑️", label: "Mũ bảo hiểm – em sẽ đi an toàn" },
  { id: "wow", emoji: "😮", label: "Ngạc nhiên" },
];

/** Được tương tác: thầy cô / quản trị, hoặc tài khoản được lưu điểm (máy chủ kiểm lại). */
function useCanInteract() {
  const { profile, account, session } = useAuth();
  return { signedIn: !!session, can: isStaffRole(profile?.role) || !!account?.can_save };
}

function JoinHint({ signedIn }: { signedIn: boolean }) {
  const tx = useTx("hoatDong");
  return (
    <p className="text-sm text-muted">
      {signedIn ? (
        <>
          <Rich
            text={tx("Hoàn tất <l>hồ sơ</l> (học sinh từ 16 tuổi trở xuống cần phụ huynh đồng ý) để bình luận, thả biểu cảm.")}
            tags={{
              l: (c) => (
                <Link to="/ho-so" className="font-bold underline">
                  {c}
                </Link>
              ),
            }}
          />
        </>
      ) : (
        <>
          <Link to="/dang-nhap" className="font-bold underline">
            {tx("Đăng nhập")}
          </Link>{" "}
          {tx("để thả biểu cảm, bình luận và bình chọn.")}
        </>
      )}
    </p>
  );
}

export function ReactionBar({ postId }: { postId: string }) {
  const tx = useTx("hoatDong");
  const { can } = useCanInteract();
  const [r, setR] = useState<Reactions | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    getReactions(postId)
      .then(setR)
      .catch(() => undefined);
  }, [postId]);
  const pick = async (k: ReactionKind) => {
    if (!can || busy) return;
    setBusy(true);
    setErr(null);
    try {
      setR(await react(postId, r?.mine === k ? null : k));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-2">
      <p className="font-bold">{tx("Bạn thấy bài này thế nào?")}</p>
      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => {
          const on = r?.mine === k.id;
          const n = r?.counts[k.id] ?? 0;
          return (
            <button
              key={k.id}
              type="button"
              title={tx(k.label)}
              aria-label={`${tx(k.label)}: ${n}`}
              aria-pressed={on}
              disabled={!can || busy}
              onClick={() => void pick(k.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3.5 font-bold transition-transform motion-safe:active:scale-95 disabled:cursor-default ${
                on ? "border-ink bg-primary-soft" : "border-line bg-white enabled:hover:border-ink"
              }`}
            >
              {k.id === "helmet" ? (
                // ⛑️ là mũ cứu hộ (chữ thập đỏ) → dùng biểu tượng mũ bảo hiểm vàng của web
                <HardHat className="size-5 fill-primary text-ink" aria-hidden />
              ) : (
                <span className="text-xl leading-none" aria-hidden>
                  {k.emoji}
                </span>
              )}
              <span className="tabular-nums">{n}</span>
            </button>
          );
        })}
      </div>
      {err && <p className="text-sm font-bold text-danger-ink">{tx(err)}</p>}
    </div>
  );
}

export function VoteBox({ postId }: { postId: string }) {
  const tx = useTx("hoatDong");
  const [v, setV] = useState<VoteState | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { signedIn } = useCanInteract();
  useEffect(() => {
    getVoteState(postId)
      .then(setV)
      .catch(() => undefined);
  }, [postId]);
  if (!v?.eligible) return null;
  const voted = v.mine === postId;
  return (
    <section className="grid gap-2 rounded-3xl border-2 border-primary bg-primary-soft p-4" aria-label={tx("Bình chọn bài viết hay nhất tháng")}>
      <p className="flex items-center gap-2 font-extrabold">
        <Trophy className="size-5" aria-hidden />{" "}
        {tx("Bình chọn “Bài viết hay nhất tháng {m}/{y}”", { m: Number(v.month.slice(5, 7)), y: v.month.slice(0, 4) })}
      </p>
      <p className="text-[15px]">
        {tx("Mỗi bạn 1 phiếu mỗi tháng, đổi được trong tháng. Kết quả công bố đầu tháng sau.")}
        {v.mine && !voted ? ` ${tx("Bạn đang chọn một bài khác.")}` : ""}
      </p>
      {v.can_vote ? (
        <button
          type="button"
          disabled={voted || busy}
          onClick={async () => {
            setBusy(true);
            setErr(null);
            try {
              setV(await vote(postId));
            } catch (e) {
              setErr((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-ink px-5 font-extrabold text-white disabled:bg-safe-ink"
        >
          {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
          {voted ? tx("✓ Bạn đã chọn bài này") : v.mine ? tx("Đổi phiếu sang bài này") : tx("Chọn bài này")}
        </button>
      ) : (
        <JoinHint signedIn={signedIn} />
      )}
      {err && <p className="text-sm font-bold text-danger-ink">{tx(err)}</p>}
    </section>
  );
}

const REPORT_REASONS: [string, string][] = [
  ["rude", "Lời lẽ không phù hợp"],
  ["personal_info", "Lộ thông tin cá nhân"],
  ["spam", "Spam, quảng cáo"],
  ["other", "Lý do khác"],
];

function CommentRow({ c, canReply, onReply, onChanged }: { c: CommentItem; canReply: boolean; onReply?: () => void; onChanged: () => void }) {
  const tx = useTx("hoatDong");
  const [reporting, setReporting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const { can } = useCanInteract();
  return (
    <div className="flex gap-3">
      <Avatar id={c.avatar} size={40} />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <b>{c.nick}</b>
          <time dateTime={c.at} className="text-muted">
            {new Date(c.at).toLocaleDateString(DATE_LOCALE[currentLang()])}
          </time>
          {c.pending && <span className="rounded-full bg-primary-soft px-2 text-xs font-bold">{tx("Đang chờ duyệt – chỉ bạn thấy")}</span>}
        </p>
        <p className={`w-fit rounded-2xl px-3 py-2 ${c.preset ? "bg-info-soft font-semibold" : "bg-cream"}`}>{c.body}</p>
        <p className="flex flex-wrap gap-3 text-sm">
          {canReply && onReply && (
            <button type="button" onClick={onReply} className="inline-flex min-h-9 items-center gap-1 font-bold text-muted hover:text-ink">
              <Reply className="size-4" aria-hidden /> {tx("Trả lời")}
            </button>
          )}
          {c.mine ? (
            <button
              type="button"
              onClick={() => window.confirm(tx("Xoá bình luận này?")) && void deleteComment(c.id).then(onChanged, (e: Error) => setMsg(e.message))}
              className="inline-flex min-h-9 items-center gap-1 font-bold text-muted hover:text-danger-ink"
            >
              <Trash2 className="size-4" aria-hidden /> {tx("Xoá")}
            </button>
          ) : (
            can &&
            !c.pending && (
              <button
                type="button"
                onClick={() => setReporting(!reporting)}
                className="inline-flex min-h-9 items-center gap-1 font-bold text-muted hover:text-ink"
              >
                <Flag className="size-4" aria-hidden /> {tx("Báo cáo")}
              </button>
            )
          )}
        </p>
        {reporting && (
          <div className="flex flex-wrap gap-2 rounded-xl bg-cream p-2 text-sm">
            {REPORT_REASONS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  void reportComment(c.id, id).then(
                    () => (setReporting(false), setMsg(tx("Đã gửi báo cáo – cảm ơn bạn, ban quản trị sẽ xem."))),
                    (e: Error) => setMsg(e.message),
                  )
                }
                className="min-h-9 rounded-full border border-line bg-white px-3 font-bold hover:border-ink"
              >
                {tx(label)}
              </button>
            ))}
          </div>
        )}
        {msg && <p className="text-sm font-bold text-safe-ink">{tx(msg)}</p>}
      </div>
    </div>
  );
}

function Composer({ postId, list, parent, onDone }: { postId: string; list: CommentList; parent?: string; onDone: () => void }) {
  const tx = useTx("hoatDong");
  const [presets, setPresets] = useState<{ id: string; body: string }[]>([]);
  const [free, setFree] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    getPresets()
      .then(setPresets)
      .catch(() => undefined);
  }, []);
  const send = async (c: { preset?: string; body?: string }) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await addComment(postId, { ...c, parent });
      if (c.body) setFree("");
      setMsg({ ok: true, text: r.status === "pending" ? tx("Đã gửi – bình luận sẽ hiện sau khi thầy cô duyệt.") : tx("Đã gửi bình luận.") });
      onDone();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const freeOk = list.mode === "moderated" && list.can_free;
  return (
    <div className="grid gap-2">
      <p className="text-sm font-bold text-muted">{parent ? tx("Trả lời bằng một câu:") : tx("Chọn một câu để bình luận:")}</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={busy}
            onClick={() => void send({ preset: p.id })}
            className="min-h-10 rounded-full border-2 border-info/40 bg-info-soft px-3.5 text-[15px] font-semibold hover:border-info disabled:opacity-60"
          >
            {p.body}
          </button>
        ))}
      </div>
      {freeOk && (
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (free.trim().length >= 2) void send({ body: free.trim() });
          }}
        >
          <label className="grid gap-1 text-sm">
            <span className="font-bold text-muted">{tx("Hoặc tự viết (thầy cô duyệt rồi mới hiện):")}</span>
            <textarea
              rows={2}
              maxLength={500}
              value={free}
              onChange={(e) => setFree(e.target.value)}
              className="rounded-2xl border-2 border-line bg-white px-3 py-2 text-base focus:border-ink focus:outline-none"
              placeholder={tx("Viết lịch sự, không ghi số điện thoại, email hay đường link.")}
            />
          </label>
          <button
            type="submit"
            disabled={busy || free.trim().length < 2}
            className="min-h-11 w-fit rounded-full bg-ink px-5 font-bold text-white disabled:opacity-50"
          >
            {tx("Gửi bình luận")}
          </button>
        </form>
      )}
      {msg && <p className={`text-sm font-bold ${msg.ok ? "text-safe-ink" : "text-danger-ink"}`}>{tx(msg.text)}</p>}
    </div>
  );
}

export function Comments({ postId }: { postId: string }) {
  const tx = useTx("hoatDong");
  const { signedIn } = useCanInteract();
  const [list, setList] = useState<CommentList | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const load = useCallback(
    () =>
      getComments(postId)
        .then(setList)
        .catch(() => undefined),
    [postId],
  );
  useEffect(() => void load(), [load]);
  if (!list || list.mode === "off") return null;
  const total = list.items.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0);
  return (
    <section className="grid gap-4" aria-label={tx("Bình luận")}>
      <h2 className="flex items-center gap-2 text-2xl">
        <MessageCircle className="size-6" aria-hidden /> {tx("Bình luận")} {total > 0 && <span className="text-muted">({total})</span>}
      </h2>
      {list.can_interact ? <Composer postId={postId} list={list} onDone={() => void load()} /> : <JoinHint signedIn={signedIn} />}
      {list.items.length === 0 ? (
        <p className="text-muted">{tx("Chưa có bình luận – bạn hãy là người đầu tiên!")}</p>
      ) : (
        <ul className="grid gap-5">
          {list.items.map((c) => (
            <li key={c.id} className="grid gap-3">
              <CommentRow
                c={c}
                canReply={list.can_interact && !c.pending}
                onReply={() => setReplyTo(replyTo === c.id ? null : c.id)}
                onChanged={() => void load()}
              />
              {(c.replies?.length || replyTo === c.id) && (
                <div className="ml-6 grid gap-3 border-l-2 border-line pl-4 md:ml-12">
                  {c.replies?.map((r) => (
                    <CommentRow key={r.id} c={r} canReply={false} onChanged={() => void load()} />
                  ))}
                  {replyTo === c.id && (
                    <Composer
                      postId={postId}
                      list={list}
                      parent={c.id}
                      onDone={() => {
                        setReplyTo(null);
                        void load();
                      }}
                    />
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
