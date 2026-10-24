// Phần dùng chung của trang Giao diện xe: danh sách xe theo nhóm, ô sửa màu từng phần / biểu ngữ / bảng màu, ô chọn màu.
// Dùng cho cả giao diện thường và bộ giao diện sự kiện.
import { useEffect, useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { SKIN_GROUPS, SKIN_SPECS, skinSpec, type SkinGroup, type SkinId, type SkinValue } from "@/game/skins/specs";
import { field, smallBtn } from "../contest/shared";

/** Danh sách xe theo nhóm; badge: nhãn trạng thái dưới tên (null = không hiện). */
export function SkinList({ sel, onChoose, badge, extra }: { sel: SkinId; onChoose: (id: SkinId) => void; badge: (id: SkinId) => { text: string; cls: string } | null; extra?: (id: SkinId) => ReactNode }) {
  return (
    <nav aria-label="Danh sách giao diện xe" className="grid content-start gap-4">
      {(Object.keys(SKIN_GROUPS) as SkinGroup[]).map((g) => (
        <section key={g} className="grid gap-1">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{SKIN_GROUPS[g]}</h2>
          {SKIN_SPECS.filter((s) => s.group === g).map((s) => {
            const st = badge(s.id);
            return (
              <div key={s.id} className={`flex items-center gap-2 rounded-xl border-2 px-2 ${sel === s.id ? "border-ink bg-white" : "border-transparent hover:bg-white"}`}>
                {extra?.(s.id)}
                <button type="button" onClick={() => onChoose(s.id)} aria-current={sel === s.id} className="grid flex-1 gap-0.5 py-2 text-left">
                  <span className="font-bold">{s.name}</span>
                  {st && <span className={`justify-self-start rounded-md px-1.5 text-xs font-bold ${st.cls}`}>{st.text}</span>}
                </button>
              </div>
            );
          })}
        </section>
      ))}
    </nav>
  );
}

/** Ô sửa màu từng phần, biểu ngữ, bảng màu của một xe. */
export function SkinFields({ id, val, setVal }: { id: SkinId; val: SkinValue; setVal: (f: (v: SkinValue) => SkinValue) => void }) {
  const spec = skinSpec(id);
  const setColor = (k: string, c: string) => setVal((v) => ({ ...v, colors: { ...v.colors, [k]: c } }));
  const setText = (k: string, patch: Partial<SkinValue["texts"][string]>) => setVal((v) => ({ ...v, texts: { ...v.texts, [k]: { ...v.texts[k], ...patch } } }));
  return (
    <>
      {spec.colors.length > 0 && (
        <fieldset className="card grid gap-3 p-4 sm:grid-cols-2">
          <legend className="px-1 font-bold">Màu từng phần</legend>
          {spec.colors.map((c) => (
            <ColorField key={c.key} label={c.label} value={val.colors[c.key]} def={c.default} onChange={(v) => setColor(c.key, v)} />
          ))}
        </fieldset>
      )}

      {spec.texts.map((t) => (
        <fieldset key={t.key} className="card grid gap-3 p-4">
          <legend className="px-1 font-bold">{t.label}</legend>
          <label className="grid gap-1">
            <span className="text-sm font-bold">Nội dung (tối đa {t.max} ký tự – chữ dài tự thu nhỏ cho vừa biển)</span>
            <input className={field} value={val.texts[t.key].text} maxLength={t.max} onChange={(e) => setText(t.key, { text: e.target.value })} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <ColorField label="Màu nền" value={val.texts[t.key].bg} def={t.default.bg} onChange={(v) => setText(t.key, { bg: v })} />
            <ColorField label="Màu chữ" value={val.texts[t.key].fg} def={t.default.fg} onChange={(v) => setText(t.key, { fg: v })} />
          </div>
        </fieldset>
      ))}

      {spec.palette && (
        <fieldset className="card grid gap-3 p-4">
          <legend className="px-1 font-bold">{spec.palette.label}</legend>
          <ul className="flex flex-wrap gap-2">
            {val.palette.map((c, i) => (
              <li key={i} className="flex items-center gap-1 rounded-xl border-2 border-line bg-white p-1">
                <input
                  type="color"
                  value={c}
                  aria-label={`Màu ${i + 1}`}
                  className="size-9 cursor-pointer rounded-lg"
                  onChange={(e) => setVal((v) => ({ ...v, palette: v.palette.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)) }))}
                />
                <button
                  type="button"
                  aria-label={`Bỏ màu ${i + 1}`}
                  disabled={val.palette.length <= 1}
                  className="rounded-md p-1 hover:bg-cream disabled:opacity-30"
                  onClick={() => setVal((v) => ({ ...v, palette: v.palette.filter((_, j) => j !== i) }))}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          {val.palette.length < 16 && (
            <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => setVal((v) => ({ ...v, palette: [...v.palette, "#FFFFFF"] }))}>
              <Plus className="size-4" aria-hidden /> Thêm màu
            </button>
          )}
        </fieldset>
      )}
    </>
  );
}

export function ColorField({ label, value, def, onChange }: { label: string; value: string; def: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="grid gap-1">
      <span className="text-sm font-bold">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} aria-label={label} onChange={(e) => onChange(e.target.value.toUpperCase())} className="size-11 shrink-0 cursor-pointer rounded-xl border-2 border-line" />
        <input
          className={`${field} font-mono uppercase`}
          value={text}
          maxLength={7}
          aria-label={`${label} (mã màu)`}
          onChange={(e) => {
            const t = e.target.value.toUpperCase();
            setText(t);
            if (/^#[0-9A-F]{6}$/.test(t)) onChange(t);
          }}
        />
        {value.toUpperCase() !== def.toUpperCase() && (
          <button type="button" className="shrink-0 text-xs font-bold underline underline-offset-2" onClick={() => onChange(def)}>
            Màu gốc
          </button>
        )}
      </div>
    </div>
  );
}
