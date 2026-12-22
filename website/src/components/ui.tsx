import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import { CircleCheck, Info, LoaderCircle, Star, TriangleAlert, CircleX } from "lucide-react";
import { ChuCoLuat } from "./ChuCoLuat";
import { TrafficLight } from "./fx/TrafficLight";
import { useT } from "@/i18n";

type Variant = "primary" | "secondary" | "ghost" | "safe" | "dark";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors select-none disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-info";
const variants: Record<Variant, string> = {
  // SECURITY/UX: chữ xanh than trên nền vàng – không dùng chữ trắng trên vàng
  primary: "bg-primary text-ink hover:bg-primary-dark shadow-[0_3px_0_#B88A00] active:translate-y-px active:shadow-none",
  secondary: "bg-white text-ink border-2 border-ink hover:bg-cream",
  ghost: "text-ink hover:bg-ink/5",
  safe: "bg-safe-ink text-white hover:bg-[#156029]",
  dark: "bg-ink text-white hover:bg-[#121a2e]",
};
const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-7 text-lg",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({ variant = "primary", size = "md", loading, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

interface LinkButtonProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}

export function LinkButton({ variant = "primary", size = "md", className = "", ...rest }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 ${className}`}>{children}</div>;
}

export function HazardBar({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`hazard-stripe h-2 w-full ${className}`} />;
}

export function SectionHeading({ eyebrow, title, intro, center }: { eyebrow?: string; title: string; intro?: ReactNode; center?: boolean }) {
  return (
    <div className={`mb-8 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="mb-2 inline-block rounded-full bg-primary-soft px-3 py-1 text-sm font-bold uppercase tracking-wide text-ink">{eyebrow}</p>}
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      {intro && <div className="mt-3 text-lg text-muted">{intro}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="bg-cream">
      <HazardBar />
      <Container className="py-6 md:py-12">
        {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">{eyebrow}</p>}
        <h1 className="text-3xl md:text-5xl">{title}</h1>
        {intro && <div className="mt-3 max-w-2xl text-base text-muted sm:text-lg">{typeof intro === "string" ? <ChuCoLuat text={intro} /> : intro}</div>}
        {children}
      </Container>
    </header>
  );
}

type Tone = "info" | "warn" | "danger" | "safe";
const toneClass: Record<Tone, string> = {
  info: "bg-info-soft border-info/30",
  warn: "bg-primary-soft border-primary-dark/40",
  danger: "bg-danger-soft border-danger/40",
  safe: "bg-safe-soft border-safe/40",
};
const toneIcon: Record<Tone, ReactNode> = {
  info: <Info className="size-5 shrink-0 text-info" aria-hidden />,
  warn: <TriangleAlert className="size-5 shrink-0 text-ink" aria-hidden />,
  danger: <CircleX className="size-5 shrink-0 text-danger-ink" aria-hidden />,
  safe: <CircleCheck className="size-5 shrink-0 text-safe-ink" aria-hidden />,
};

export function Notice({ tone = "info", title, children, className = "" }: { tone?: Tone; title?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-2xl border p-4 text-ink ${toneClass[tone]} ${className}`} role={tone === "danger" ? "alert" : undefined}>
      {toneIcon[tone]}
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className="text-[15px] leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}

export function Stars({ count, max = 3, size = "md" }: { count: number; max?: number; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "size-10" : "size-5";
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`${count} trên ${max} sao`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} className={`${cls} ${i < count ? "fill-primary text-primary-dark" : "fill-line text-line"}`} aria-hidden />
      ))}
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  const { t } = useT();
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-muted" role="status">
      <TrafficLight lit="cycle" horizontal className="h-6 w-auto" />
      <span>{label ?? t("common.loading")}</span>
    </div>
  );
}

export function Badge({ children, tone = "warn" }: { children: ReactNode; tone?: Tone }) {
  const c = {
    info: "bg-info-soft text-info",
    warn: "bg-primary-soft text-ink",
    danger: "bg-danger-soft text-danger-ink",
    safe: "bg-safe-soft text-safe-ink",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold ${c}`}>{children}</span>;
}
