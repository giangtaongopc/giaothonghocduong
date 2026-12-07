import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useT } from "@/i18n";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> {
  label: string;
  hint?: string;
}

/** Ô mật khẩu có nút hiện/ẩn. */
export function PasswordInput({ label, hint, id, ...rest }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [show, setShow] = useState(false);
  const { t } = useT();
  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={show ? "text" : "password"}
          className="min-h-12 w-full rounded-2xl border-2 border-line bg-white pr-14 pl-4"
          spellCheck={false}
          autoCapitalize="none"
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? t("pw.hide") : t("pw.show")}
          aria-pressed={show}
          className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
        >
          {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
        </button>
      </div>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
