// Phần HUY HIỆU CHỦ ĐỀ trong /admin/huy-hieu (migration 049; quyền "Điểm số" + 2 lớp): 5 nhóm tự ghép từ database – sửa tên
// nhóm, biểu tượng, ngưỡng 3 bậc, 3 mẫu câu chứng nhận ({n} = số, {topic} = tên chủ đề), bật / tắt; màu 3 bậc dùng chung;
// đổi tên / ẩn từng chủ đề. Xem trước ngay 3 bậc của chủ đề đầu tiên trong nhóm. Máy chủ kiểm lại mọi trường.
import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  adminBadgeFamilySave,
  adminBadgeLevelColors,
  adminBadgeTopics,
  adminBadgeTopicSave,
  BADGE_ICONS,
  TOPIC_UNIT,
  type BadgeColors,
  type BadgeFamily,
  type BadgeIcon,
  type TopicAdmin,
  type TopicSource,
} from "@/lib/badgeApi";
import { BadgeIconGlyph, BadgeShield } from "@/badges/BadgeShield";

const input = "min-h-11 rounded-xl border border-line bg-white px-3 font-normal";
const COLOR_LABEL: Record<keyof BadgeColors, string> = {
  base: "Thân",
  light: "Sáng",
  dark: "Tối, ruy băng",
  rim: "Viền, biểu tượng",
  text: "Chữ",
  glow: "Hào quang",
};
const LEVEL_NAME = ["Bậc 1", "Bậc 2", "Bậc 3"];
const fill = (tpl: string, n: number, topic: string) => tpl.replaceAll("{topic}", topic).replaceAll("{n}", String(n));

function FamilyEditor({
  fam,
  def,
  sample,
  colors,
  player,
  onSaved,
}: {
  fam: BadgeFamily;
  def?: BadgeFamily;
  sample?: { name: string; total: number | null };
  colors: TopicAdmin["colors"];
  player: string;
  onSaved: (msg: string) => void;
}) {
  const [f, setF] = useState<BadgeFamily>(fam);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setF(fam), [fam]);
  const topic = sample?.name ?? "Chủ đề mẫu";
  // chặng tình huống: ngưỡng là % → số tình huống của chủ đề mẫu
  const need = (i: number) => (f.source === "stage" && sample?.total ? Math.max(1, Math.ceil((sample.total * f.thresholds[i]) / 100)) : f.thresholds[i]);
  async function save() {
    setBusy(true);
    setError(null);
    try {
      await adminBadgeFamilySave({ source: f.source, name: f.name, icon: f.icon, thresholds: f.thresholds, certs: f.certs, enabled: f.enabled });
      onSaved(`Đã lưu nhóm “${f.name}”. Huy hiệu của học sinh tính lại ngay.`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không lưu được.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className={`card grid gap-4 p-4 md:p-5 ${f.enabled ? "" : "opacity-70"}`}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1 text-sm font-bold">
          Tên nhóm
          <input className={`${input} min-w-64`} value={f.name} maxLength={60} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </label>
        <p className="text-sm text-muted">{fam.topics ?? 0} chủ đề tự ghép từ database</p>
      </div>
      <label className="grid gap-1 text-sm font-bold">
        Biểu tượng của nhóm (dùng cho chủ đề chưa có biểu tượng riêng – biểu tượng từng chủ đề sửa ở bảng bên dưới)
        <span className="flex items-center gap-2">
          <BadgeIconGlyph icon={f.icon} size={28} />
          <select className={input} value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value as BadgeIcon })}>
            {BADGE_ICONS.map((ic) => (
              <option key={ic.id} value={ic.id}>
                {ic.name}
              </option>
            ))}
          </select>
        </span>
      </label>
      <div className="grid gap-3 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <fieldset key={i} className="grid content-start gap-2 rounded-2xl border border-line p-3">
            <legend className="px-1 text-sm font-bold" style={{ color: colors[i].dark }}>
              {LEVEL_NAME[i]}
            </legend>
            <label className="grid gap-1 text-sm font-bold">
              Ngưỡng ({TOPIC_UNIT[f.source][i]})
              <input
                className={input}
                type="number"
                min={1}
                value={f.thresholds[i]}
                onChange={(e) => {
                  const th = [...f.thresholds] as BadgeFamily["thresholds"];
                  th[i] = Math.max(1, Math.round(Number(e.target.value)));
                  setF({ ...f, thresholds: th });
                }}
              />
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Câu chứng nhận
              <input
                className={input}
                maxLength={120}
                value={f.certs[i]}
                onChange={(e) => {
                  const c = [...f.certs] as BadgeFamily["certs"];
                  c[i] = e.target.value;
                  setF({ ...f, certs: c });
                }}
              />
            </label>
            <p className="text-xs text-muted">Học sinh thấy: “{fill(f.certs[i], need(i), topic)}”</p>
          </fieldset>
        ))}
      </div>
      <p className="text-xs text-muted">
        Trong câu chứng nhận: <code>{"{n}"}</code> = số ở ngưỡng, <code>{"{topic}"}</code> = tên chủ đề.
        {f.source === "stage" && " Ngưỡng nhóm này là % số tình huống của chặng (1% = 1 tình huống)."}
        {f.source === "drill" && " Bậc 1, 2: số lần đạt (luyện tập hoặc thi thật); bậc 3: điểm ở chế độ thi thật."}
      </p>
      <div className="flex flex-wrap items-end justify-center gap-4 rounded-2xl bg-cream p-4" aria-label="Xem trước 3 bậc">
        {[0, 1, 2].map((i) => (
          <BadgeShield
            key={`${i}-${f.icon}`}
            tier={{ name: topic, icon: f.icon, colors: colors[i], cert_text: fill(f.certs[i], need(i), topic), steps: 3, label: `${topic} ${i + 1}` }}
            step={i + 1}
            player={player}
            size={150}
            quiet
          />
        ))}
      </div>
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 items-center gap-2 font-bold">
          <input type="checkbox" className="size-5" checked={f.enabled} onChange={(e) => setF({ ...f, enabled: e.target.checked })} /> Đang dùng
        </label>
        <Button type="submit" disabled={busy}>
          <Save className="size-4" aria-hidden /> Lưu nhóm
        </Button>
        {def && (
          <Button type="button" variant="secondary" onClick={() => setF({ ...def, enabled: f.enabled, topics: f.topics })}>
            <RotateCcw className="size-4" aria-hidden /> Khôi phục mặc định
          </Button>
        )}
      </div>
    </form>
  );
}

function TopicRow({ t, onSaved }: { t: TopicAdmin["topics"][number]; onSaved: (msg: string) => void }) {
  const [name, setName] = useState(t.name === t.base_name ? "" : t.name);
  const [hidden, setHidden] = useState(t.hidden);
  const [icon, setIcon] = useState<BadgeIcon>(t.icon);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = (name.trim() || null) !== (t.name === t.base_name ? null : t.name) || hidden !== t.hidden || icon !== t.icon;
  async function save() {
    setBusy(true);
    setError(null);
    try {
      await adminBadgeTopicSave({ source: t.source, ref: t.ref, name: name.trim() || null, hidden, icon: icon === t.default_icon ? null : icon });
      onSaved(`Đã lưu chủ đề “${name.trim() || t.base_name}”.`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không lưu được.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <tr className="border-t border-line align-middle">
      <td className="py-2 pr-3">
        <b>{t.base_name}</b>
        <span className="block font-mono text-xs text-muted">{t.ref}</span>
      </td>
      <td className="py-2 pr-3">
        <input className={`${input} w-full`} placeholder="(giữ tên gốc)" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        {error && <span className="text-xs text-danger-ink">{error}</span>}
      </td>
      <td className="py-2 pr-3">
        <span className="flex items-center gap-2">
          <BadgeIconGlyph icon={icon} size={28} />
          <select className={input} value={icon} onChange={(e) => setIcon(e.target.value as BadgeIcon)} aria-label={`Biểu tượng của ${t.base_name}`}>
            {BADGE_ICONS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
                {i.id === t.default_icon ? " (mặc định)" : ""}
              </option>
            ))}
          </select>
        </span>
      </td>
      <td className="py-2 pr-3">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" className="size-5" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> Ẩn
        </label>
      </td>
      <td className="py-2">
        <Button variant="secondary" disabled={!dirty || busy} onClick={() => void save()}>
          Lưu
        </Button>
      </td>
    </tr>
  );
}

export function BadgeTopicsAdmin({ player }: { player: string }) {
  const [data, setData] = useState<TopicAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [colors, setColors] = useState<TopicAdmin["colors"] | null>(null);
  const [tab, setTab] = useState<TopicSource>("tag");
  const load = useCallback(async () => {
    try {
      const d = await adminBadgeTopics();
      setData(d);
      setColors(d.colors);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được.");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const saved = (m: string) => {
    setMsg(m);
    void load();
  };

  if (error) return <Notice tone="danger">{error}</Notice>;
  if (!data || !colors) return <Spinner />;
  return (
    <section className="mt-10 grid gap-6" aria-labelledby="topic-h">
      <div>
        <h2 id="topic-h" className="text-2xl">
          Huy hiệu chủ đề
        </h2>
        <p className="text-muted">
          Tự ghép từ database: mỗi thẻ chủ đề kho đề, màn chơi 3D, chặng tình huống, loại câu tự sinh, bài Sa hình là một huy hiệu 3 bậc. Thêm thẻ / màn / chặng
          mới → huy hiệu mới tự xuất hiện. Không ràng buộc với hạng tổng.
        </p>
      </div>
      {msg && <Notice tone="safe">{msg}</Notice>}

      {data.families.map((f) => {
        const first = data.topics.find((t) => t.source === f.source && !t.hidden);
        return (
          <FamilyEditor
            key={f.source}
            fam={f}
            def={data.defaults.find((d) => d.source === f.source)}
            sample={first ? { name: first.name, total: first.total } : undefined}
            colors={colors}
            player={player}
            onSaved={saved}
          />
        );
      })}

      <form
        className="card grid gap-4 p-4 md:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          adminBadgeLevelColors(colors)
            .then(() => saved("Đã lưu màu 3 bậc."))
            .catch((er) => setError(er instanceof ApiError ? er.message : "Không lưu được."));
        }}
      >
        <h3 className="text-lg">Màu 3 bậc (dùng chung cho mọi huy hiệu chủ đề)</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <fieldset key={i} className="grid gap-2 rounded-2xl border border-line p-3">
              <legend className="px-1 text-sm font-bold">{LEVEL_NAME[i]}</legend>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(COLOR_LABEL) as (keyof BadgeColors)[]).map((k) => (
                  <label key={k} className="flex items-center gap-2 text-sm">
                    <input
                      type="color"
                      value={colors[i][k]}
                      onChange={(e) => {
                        const next = colors.map((c) => ({ ...c })) as TopicAdmin["colors"];
                        next[i][k] = e.target.value.toUpperCase();
                        setColors(next);
                      }}
                      className="size-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    {COLOR_LABEL[k]}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <Button type="submit" className="justify-self-start">
          <Save className="size-4" aria-hidden /> Lưu màu 3 bậc
        </Button>
      </form>

      <div className="card grid gap-3 p-4 md:p-5">
        <h3 className="text-lg">Đổi tên / ẩn từng chủ đề</h3>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Nhóm">
          {data.families.map((f) => (
            <button
              key={f.source}
              type="button"
              role="tab"
              aria-selected={tab === f.source}
              onClick={() => setTab(f.source)}
              className={`min-h-10 rounded-full border-2 px-3 text-sm font-bold ${tab === f.source ? "border-ink bg-primary" : "border-line bg-white"}`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-1 pr-3">Chủ đề (tên gốc)</th>
                <th className="py-1 pr-3">Tên trên huy hiệu</th>
                <th className="py-1 pr-3">Biểu tượng</th>
                <th className="py-1 pr-3">Ẩn</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.topics
                .filter((t) => t.source === tab)
                .map((t) => (
                  <TopicRow key={`${t.source}:${t.ref}:${t.name}:${t.hidden}:${t.icon}`} t={t} onSaved={saved} />
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
