// Nhãn chủ đề (đặc tả mục 5.1): thường gặp, xe máy & xe đạp điện, trường học, đường sắt, đèo dốc… – quản lý được.
// Nhãn "khu vực" dùng cho nút "Gợi ý bộ đề theo khu vực" (giai đoạn 3).
import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { foldVi } from "@/lib/text";
import { deleteTag, saveTag, type BankTag } from "@/lib/contestApi";
import { useContestAccess } from "./ContestGate";
import { errText, field, Field, useBankTags } from "./shared";

const slugify = (s: string) =>
  foldVi(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export default function Tags() {
  const access = useContestAccess();
  const { tags, reload, error } = useBankTags();
  const [label, setLabel] = useState("");
  const [isArea, setIsArea] = useState(false);
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);

  async function add(e: FormEvent) {
    e.preventDefault();
    const slug = slugify(label);
    if (!slug) return;
    try {
      await saveTag({ slug, label: label.trim(), is_area: isArea, sort_order: (tags.at(-1)?.sort_order ?? 0) + 1 });
      setLabel("");
      setIsArea(false);
      setMsg({ tone: "safe", text: `Đã thêm nhãn “${label.trim()}” (mã ${slug}).` });
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: errText(err) });
    }
  }

  async function update(t: BankTag, patch: Partial<BankTag>) {
    try {
      await saveTag({ ...t, ...patch });
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: errText(err) });
    }
  }

  async function remove(t: BankTag) {
    try {
      await deleteTag(t.slug);
      setMsg({ tone: "safe", text: `Đã xoá nhãn “${t.label}”.` });
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: errText(err) });
    }
  }

  return (
    <section className="grid gap-4" aria-label="Nhãn chủ đề">
      {error && <Notice tone="warn">{error}</Notice>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {access.can_bank && (
        <form onSubmit={add} className="card flex flex-wrap items-end gap-3 p-4">
          <Field label="Nhãn mới" className="min-w-[240px] flex-1" hint={label ? `Mã: ${slugify(label) || "—"}` : "Mã nhãn tự tạo từ tên, không đổi được sau này."}>
            <input className={field} value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} placeholder="Ví dụ: Gần khu công nghiệp" />
          </Field>
          <label className="flex min-h-12 items-center gap-2 font-bold">
            <input type="checkbox" className="size-5" checked={isArea} onChange={(e) => setIsArea(e.target.checked)} /> Đặc điểm khu vực
          </label>
          <Button type="submit" disabled={!slugify(label)}>
            Thêm
          </Button>
        </form>
      )}
      <ul className="grid gap-2">
        {tags.map((t) => (
          <li key={t.slug} className="card flex flex-wrap items-center gap-3 p-3">
            <input
              className={`${field} max-w-xs`}
              defaultValue={t.label}
              disabled={!access.can_bank}
              aria-label={`Tên nhãn ${t.slug}`}
              onBlur={(e) => e.target.value.trim() !== t.label && void update(t, { label: e.target.value.trim() })}
            />
            <code className="text-sm text-muted">{t.slug}</code>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" className="size-4" checked={t.is_area} disabled={!access.can_bank} onChange={(e) => void update(t, { is_area: e.target.checked })} /> Khu vực
            </label>
            <span className="text-sm text-muted">
              {t.questions} câu · {t.signs} biển
            </span>
            {access.can_bank && (
              <button
                type="button"
                className="ml-auto grid size-11 place-items-center rounded-xl border-2 border-line disabled:opacity-30"
                disabled={t.questions + t.signs > 0}
                title={t.questions + t.signs > 0 ? "Nhãn đang được dùng" : "Xoá nhãn"}
                aria-label={`Xoá nhãn ${t.label}`}
                onClick={() => void remove(t)}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
