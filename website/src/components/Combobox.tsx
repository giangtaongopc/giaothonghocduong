// Ô chọn có tìm kiếm, danh sách chia nhóm có tiêu đề (tỉnh theo vùng, xã/phường của một tỉnh, trường theo tỉnh).
// Gõ không dấu vẫn tìm được ("dak lak" → "Đắk Lắk"). Bàn phím: ↑ ↓ chọn, Enter xác nhận, Esc đóng.
// Theo mẫu ARIA combobox + listbox có group.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, X } from "lucide-react";
import { matchesQuery } from "@/lib/text";
import type { OptionGroup } from "@/lib/adminUnits";

interface Props<T extends string | number> {
  label: string;
  groups: OptionGroup<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  /** Chữ hiện khi không có kết quả. */
  emptyText?: string;
  /** Có nút × để bỏ chọn (dùng cho bộ lọc). */
  clearable?: boolean;
  hideLabel?: boolean;
  /** Gõ đúng tên nhóm (vd. tên vùng) thì hiện cả nhóm. */
  matchGroupTitle?: boolean;
  /** Giới hạn số dòng vẽ ra một lúc (danh sách rất dài). */
  maxResults?: number;
}

const inputClass =
  "min-h-12 w-full rounded-2xl border-2 border-line bg-white pl-4 pr-20 placeholder:text-muted disabled:cursor-not-allowed disabled:bg-cream";

export function Combobox<T extends string | number>({
  label,
  groups,
  value,
  onChange,
  placeholder = "Gõ để tìm…",
  disabled,
  loading,
  emptyText = "Không tìm thấy kết quả phù hợp.",
  clearable,
  hideLabel,
  matchGroupTitle,
  maxResults = 300,
}: Props<T>) {
  const id = useId();
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const selected = useMemo(() => {
    for (const g of groups) for (const o of g.options) if (o.id === value) return o;
    return null;
  }, [groups, value]);

  const { shown, flat, truncated } = useMemo(() => {
    const shown: (OptionGroup<T> & { start: number })[] = [];
    const flat: OptionGroup<T>["options"] = [];
    let truncated = false;
    for (const g of groups) {
      const all = matchGroupTitle && query.trim() && matchesQuery(g.title, query);
      let options = all ? g.options : g.options.filter((o) => matchesQuery(`${o.label} ${o.hint ?? ""}`, query));
      if (options.length === 0) continue;
      const room = maxResults - flat.length;
      if (room <= 0) {
        truncated = true;
        break;
      }
      if (options.length > room) {
        options = options.slice(0, room);
        truncated = true;
      }
      shown.push({ title: g.title, options, start: flat.length });
      flat.push(...options);
    }
    return { shown, flat, truncated };
  }, [groups, query, matchGroupTitle, maxResults]);

  // Giữ dòng đang chọn trong tầm nhìn khi dùng phím mũi tên
  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  function openList() {
    if (disabled || open) return;
    setQuery("");
    const i = groups.flatMap((g) => g.options).findIndex((o) => o.id === value);
    setActive(Math.max(0, Math.min(i, maxResults - 1)));
    setOpen(true);
  }

  function choose(o: OptionGroup<T>["options"][number]) {
    onChange(o.id);
    setQuery("");
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) openList();
      else setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      if (open && flat[active]) {
        e.preventDefault(); // không gửi form
        choose(flat[active]);
      }
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1 block font-bold"}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          ref={inputRef}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && flat[active] ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          className={inputClass}
          disabled={disabled}
          value={open ? query : (selected?.label ?? "")}
          placeholder={open && selected ? selected.label : placeholder}
          onFocus={openList}
          onClick={openList}
          onBlur={() => {
            setOpen(false);
            setQuery("");
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {clearable && value !== null && !disabled && (
          <button
            type="button"
            aria-label={`Bỏ chọn ${label.toLowerCase()}`}
            className="absolute top-1/2 right-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange(null);
              setQuery("");
            }}
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted" aria-hidden />
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute z-30 mt-1 max-h-[min(60vh,24rem)] w-full overflow-auto rounded-2xl border border-line bg-white p-1 shadow-[var(--shadow-pop)]"
        >
          {loading ? (
            <li role="presentation" className="px-3 py-3 text-muted">
              Đang tải…
            </li>
          ) : flat.length === 0 ? (
            <li role="presentation" className="px-3 py-3 text-muted">
              {emptyText}
            </li>
          ) : (
            shown.map((g, gi) => (
              <li key={g.title} role="presentation">
                <div
                  id={`${id}-g-${gi}`}
                  className="sticky top-0 z-10 rounded-lg bg-cream px-3 py-1.5 text-xs font-bold tracking-wide text-muted uppercase"
                >
                  {g.title}
                </div>
                <ul role="group" aria-labelledby={`${id}-g-${gi}`} className="py-1">
                  {g.options.map((o, oi) => {
                    const idx = g.start + oi;
                    const isSelected = o.id === value;
                    return (
                      <li
                        key={o.id}
                        id={`${id}-opt-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 ${
                          idx === active ? "bg-primary-soft" : ""
                        } ${isSelected ? "font-bold" : ""}`}
                        onMouseDown={(e) => e.preventDefault()} // giữ focus ở ô nhập
                        onMouseMove={() => setActive(idx)}
                        onClick={() => choose(o)}
                      >
                        <span>{o.label}</span>
                        {o.hint && <span className="shrink-0 text-sm text-muted">{o.hint}</span>}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))
          )}
          {truncated && (
            <li role="presentation" className="px-3 py-2 text-sm text-muted">
              Còn nữa – gõ thêm để lọc.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
