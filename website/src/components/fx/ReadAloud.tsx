// Nút "🗣 Đọc to" (GĐ5): em bấm thì bạn Bảo đọc đoạn chữ bên cạnh bằng giọng có sẵn trên máy – giọng của thứ tiếng đang
// hiển thị (MT-015; mặc định tiếng Việt); bấm lần nữa để dừng.
//   Không tự đọc. Quản trị tắt lời đọc / trình duyệt không hỗ trợ → nút ẩn. Đổi câu / rời trang → tự dừng.
import { Speech, Square } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFxSettings } from "@/fx/store";
import { canSpeak, hasVoice, speak, stopSpeech, useSpeaking } from "@/fx/voice";
import { useT, type Lang } from "@/i18n";

interface Props {
  /** Chữ cần đọc (hàm: lấy lúc bấm). */
  text: string | (() => string);
  /** Chữ trên nút (mặc định "Đọc to" theo thứ tiếng). */
  label?: string;
  /** Thứ tiếng của đoạn chữ cần đọc (chọn giọng). Mặc định tiếng Việt – chỉ truyền thứ tiếng khác khi chữ đã được dịch. */
  lang?: Lang;
  /** "light": nền sáng · "dark": đè lên cảnh 3D tối. */
  tone?: "light" | "dark";
  /** Chỉ hiện biểu tượng (chỗ chật). */
  compact?: boolean;
  className?: string;
}

export function ReadAloud({ text, label, lang = "vi", tone = "light", compact = false, className = "" }: Props) {
  const { t } = useT();
  const settings = useFxSettings();
  const key = useId();
  const speaking = useSpeaking(key);
  const [note, setNote] = useState(false);
  const textRef = useRef(text);
  textRef.current = text;
  const sig = typeof text === "string" ? text : "";

  // đổi câu / rời trang → dừng (chỉ dừng lời của chính nút này)
  useEffect(() => () => stopSpeech(key), [key, sig]);
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(false), 4000);
    return () => window.clearTimeout(id);
  }, [note]);

  if (!settings.voice || !canSpeak()) return null;

  const onClick = () => {
    if (speaking) {
      stopSpeech(key);
      return;
    }
    const s = typeof textRef.current === "function" ? textRef.current() : textRef.current;
    if (!hasVoice(lang) || !speak(s, key, lang)) setNote(true);
  };

  const cls =
    tone === "dark"
      ? "bg-ink/70 text-white hover:bg-ink/85 backdrop-blur-sm"
      : speaking
        ? "bg-info text-white hover:bg-info/90"
        : "bg-white text-ink ring-1 ring-ink/15 hover:bg-cream";
  const name = speaking ? t("voice.stop") : (label ?? t("voice.read"));

  return (
    <span className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={speaking}
        aria-label={compact ? name : undefined}
        title={name}
        className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-semibold focus-visible:outline-3 focus-visible:outline-info ${
          compact ? "size-11" : "px-3.5"
        } ${cls}`}
      >
        {speaking ? <Square className="size-4 fill-current" aria-hidden /> : <Speech className="size-4" aria-hidden />}
        {!compact && <span>{name}</span>}
        {speaking && <span className="sr-only">{t("voice.reading")}</span>}
      </button>
      {note && (
        <span role="status" className="absolute top-full left-0 z-20 mt-1 w-56 rounded-xl bg-ink px-3 py-2 text-xs leading-snug text-white shadow-lg">
          {t("voice.none")}
        </span>
      )}
    </span>
  );
}
