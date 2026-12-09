// MỞ KHOÁ HUY HIỆU (kiểu game): học sinh chơi xong quay về trang bất kỳ → máy so huy hiệu hiện tại với lần đã xem (lưu trong
// trình duyệt theo tài khoản); hạng / bậc chủ đề mới → khung bật lên, huy hiệu từ mờ xám loé sáng lên màu thật. Lần đầu chỉ
// ghi lại (không bật cả loạt). Hỏi máy chủ tối đa mỗi 15 giây, khi đổi trang hoặc quay lại thẻ trình duyệt; trang quản trị bỏ qua.
// Điểm hạng tổng tính lại mỗi 5 phút (rank-refresh) nên lên hạng có thể hiện chậm vài phút; huy hiệu chủ đề tính ngay.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { PartyPopper } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { badgeMe, badgeTopicsMe, stepLabel, type BadgeColors, type BadgeMe, type TopicBadge } from "@/lib/badgeApi";
import { BadgeShield, type BadgeView } from "./BadgeShield";
import { topicView } from "./topicView";
import { burstConfetti } from "@/components/fx/answerFx";
import { playSound } from "@/fx/sound";
import { fill } from "@/i18n";
import { useTx, type Tx } from "@/i18n/tx";
import { badgeText } from "./badgeText";

interface Snap {
  t: string;
  tp: Record<string, number>;
}
interface Item {
  key: string;
  title: string;
  name: string;
  cert: string;
  tier: BadgeView;
  step: number;
}

const MIN_GAP = 15_000;
const keyOf = (uid: string) => `huy-hieu:mo-khoa:${uid}`;
function load(uid: string): Snap | null {
  try {
    const v = localStorage.getItem(keyOf(uid));
    return v ? (JSON.parse(v) as Snap) : null;
  } catch {
    return null;
  }
}
function save(uid: string, s: Snap) {
  try {
    localStorage.setItem(keyOf(uid), JSON.stringify(s));
  } catch {
    // không lưu được (chế độ ẩn danh…) → lần sau coi như lần đầu
  }
}

/** So lần đã xem với hiện tại → các huy hiệu vừa mở (hạng trước, chủ đề sau). */
export function newUnlocks(
  before: Snap | null,
  me: BadgeMe | null,
  topics: TopicBadge[],
  colors: [BadgeColors, BadgeColors, BadgeColors] | null,
  tx: Tx = fill,
): { snap: Snap; items: Item[] } {
  const snap: Snap = { t: me?.tier ? `${me.tier.code}:${me.tier.step}` : "", tp: Object.fromEntries(topics.map((t) => [`${t.source}:${t.ref}`, t.level])) };
  const items: Item[] = [];
  if (!before) return { snap, items };
  if (me?.tier && snap.t !== before.t) {
    const s = stepLabel(me.tier.step, me.tier.steps);
    items.push({
      key: `tier:${snap.t}`,
      title: tx("Lên hạng mới!"),
      name: `${me.tier.name}${s ? ` ${s}` : ""}`,
      cert: me.tier.cert_text,
      tier: me.tier,
      step: me.tier.step,
    });
  }
  if (colors) {
    for (const t of topics) {
      const k = `${t.source}:${t.ref}`;
      if (t.level > (before.tp[k] ?? 0)) {
        const v = topicView(t, colors);
        items.push({
          key: `${k}:${t.level}`,
          title: tx("Mở khoá huy hiệu!"),
          name: tx("{ten} – bậc {n}", { ten: t.name, n: t.level }),
          cert: t.certs[t.level - 1],
          tier: v.tier,
          step: v.step,
        });
      }
    }
  }
  return { snap, items };
}

export function BadgeUnlockWatcher() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [items, setItems] = useState<Item[]>([]);
  const [player, setPlayer] = useState("");
  const [i, setI] = useState(0);
  const last = useRef(0);
  const tx = useTx("huyHieu");
  const bt = useMemo(() => badgeText(tx), [tx]);
  const btRef = useRef({ tx, bt });
  btRef.current = { tx, bt };
  const busy = useRef(false);

  const check = useCallback(async () => {
    if (!user || busy.current || Date.now() - last.current < MIN_GAP) return;
    busy.current = true;
    last.current = Date.now();
    try {
      const [me, tp] = await Promise.all([badgeMe(), badgeTopicsMe()]);
      if (!me && !tp) return;
      const { tx: t, bt: b } = btRef.current;
      const r = newUnlocks(load(user.id), b.me(me), b.topics(tp)?.topics ?? [], tp?.colors ?? null, t);
      save(user.id, r.snap);
      if (r.items.length) {
        setPlayer(me?.name ?? "");
        setItems((old) => [...old, ...r.items.filter((x) => !old.some((o) => o.key === x.key))]);
      }
    } catch {
      // mạng lỗi → thử lại ở lần đổi trang sau
    } finally {
      busy.current = false;
    }
  }, [user]);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    void check();
  }, [pathname, check]);
  useEffect(() => {
    const onFocus = () => document.visibilityState === "visible" && void check();
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [check]);

  const close = useCallback(() => {
    setItems([]);
    setI(0);
  }, []);
  useEffect(() => {
    if (!items.length) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [items.length, close]);

  const it = items[i];
  // tiếng + pháo giấy khi mở khoá: lên hạng (tier:…) kêu kèn, huy hiệu chủ đề kêu lấp lánh – mỗi mục một lần
  useEffect(() => {
    if (!it) return;
    playSound(it.key.startsWith("tier:") ? "ui.rankup" : "ui.badge");
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 28);
  }, [it?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!it) return null;
  const more = i < items.length - 1;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/70 p-4" onClick={(e) => e.target === e.currentTarget && close()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlock-title"
        className="grid w-full max-w-md justify-items-center gap-3 rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <p id="unlock-title" className="flex items-center gap-2 text-2xl font-black">
          <PartyPopper className="size-7" aria-hidden /> {it.title}
        </p>
        <div className="px-6 pt-2 pb-6">
          <BadgeShield key={it.key} tier={it.tier} step={it.step} player={player || tx("Em")} size={230} unlock />
        </div>
        <p className="text-xl font-extrabold">{it.name}</p>
        <p className="text-muted">{it.cert}</p>
        {items.length > 1 && <p className="text-sm font-bold text-muted">{tx("{i} / {n} huy hiệu mới", { i: i + 1, n: items.length })}</p>}
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {more ? (
            <button type="button" autoFocus onClick={() => setI(i + 1)} className="min-h-11 rounded-full bg-primary px-6 font-extrabold">
              {tx("Tiếp")}
            </button>
          ) : (
            <button type="button" autoFocus onClick={close} className="min-h-11 rounded-full bg-primary px-6 font-extrabold">
              {tx("Tuyệt vời!")}
            </button>
          )}
          <Link to="/huy-hieu" onClick={close} className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-bold">
            {tx("Xem bộ sưu tập")}
          </Link>
        </div>
      </div>
    </div>
  );
}
