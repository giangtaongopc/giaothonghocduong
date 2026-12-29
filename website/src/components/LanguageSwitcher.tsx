// Nút chọn ngôn ngữ trên thanh menu (MT-015): Tiếng Việt (mặc định), English, 中文, 日本語, 한국어. Nhớ lựa chọn trên máy này;
// chọn thứ tiếng khác → mở cùng trang ở địa chỉ của thứ tiếng đó (/en/…, GĐ4).
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Flag } from "@/components/Flag";
import { useLocation } from "react-router";
import { langPath, LANGS, setLang, useLang, useT } from "@/i18n";
import { vietnameseOnly } from "@/seo/indexing";

export function LanguageSwitcher() {
  const lang = useLang();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const { pathname, search, hash } = useLocation();
  const trigger = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = LANGS.find((l) => l.code === lang)!;

  // bấm ra ngoài hoặc Esc → đóng
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (box.current?.contains(document.activeElement)) trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={`${t("lang.aria")}: ${current.label}`}
        title={t("lang.aria")}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full bg-white px-2 text-sm font-extrabold text-ink hover:bg-cream focus-visible:outline-3 focus-visible:outline-info sm:gap-1.5 sm:px-3"
      >
        <Flag code={current.country} className="h-4 w-6 shrink-0" />
        <span className="max-[379px]:hidden">{current.country}</span>
        <ChevronDown className={`hidden size-4 shrink-0 transition-transform min-[400px]:block ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <div
          hidden={!open}
          id={listId}
          className="fixed inset-x-4 top-[4.5rem] z-50 rounded-2xl border border-line bg-white p-2 shadow-[var(--shadow-pop)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-60"
        >
          <ul className="grid gap-1">
            {LANGS.map((l) => (
              <li key={l.code}>
                <a
                  href={l.code !== "vi" && l.code !== lang && vietnameseOnly(pathname) ? langPath("/", l.code) : langPath(pathname, l.code) + search + hash}
                  lang={l.html}
                  hrefLang={l.html}
                  aria-current={l.code === lang ? "true" : undefined}
                  onClick={(event) => {
                    if (l.code === lang && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                      event.preventDefault();
                      setOpen(false);
                      trigger.current?.focus();
                    } else if (l.code === "vi") {
                      void setLang("vi");
                    }
                  }}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-bold ${l.code === lang ? "bg-primary text-ink" : "hover:bg-primary-soft"}`}
                >
                  <Flag code={l.country} className="h-4 w-6 shrink-0" />
                  <span className="w-7 text-sm text-muted">{l.country}</span>
                  <span className="flex-1">{l.label}</span>
                  {l.code === lang && <Check className="size-5" aria-hidden />}
                </a>
              </li>
            ))}
          </ul>
          {lang !== "vi" && <p className="mt-2 border-t border-line px-2 pt-2 text-xs text-muted">{t("lang.note")}</p>}
        </div>
    </div>
  );
}
