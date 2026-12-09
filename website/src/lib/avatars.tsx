// Bộ ảnh đại diện CÓ SẴN (đặc tả 4.3: không cho tải ảnh lên). Mã khớp bảng public.avatars (migration 022) – test
// src/lib/avatars.test.ts so khớp. Hình vẽ bằng SVG trong code: không tải tệp ngoài, không có dữ liệu cá nhân.
import type { ReactNode } from "react";
import { supabase } from "./supabase";
import { useTx } from "@/i18n/tx";

export interface AvatarDef {
  id: string;
  label: string;
  bg: string;
  art: ReactNode;
}

const INK = "#1f2a44";
const W = "#ffffff";

export const AVATARS: AvatarDef[] = [
  {
    id: "xe-dap",
    label: "Xe đạp",
    bg: "#2E7D32",
    art: (
      <g fill="none" stroke={W} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="40" r="8" />
        <circle cx="44" cy="40" r="8" />
        <path d="M20 40l8-14h10l6 14M28 26l-3-5h-5M38 26l-6 14h-12" />
      </g>
    ),
  },
  {
    id: "xe-may",
    label: "Xe máy",
    bg: "#1565C0",
    art: (
      <g stroke={W} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx="18" cy="42" r="7" />
        <circle cx="46" cy="42" r="7" />
        <path d="M18 42h12l6-10h10M40 22h6l4 10M26 32h10" />
        <path d="M24 32l4-6h8" />
      </g>
    ),
  },
  {
    id: "o-to",
    label: "Ô tô con",
    bg: "#C62828",
    art: (
      <g>
        <path d="M12 38l5-11a5 5 0 0 1 5-3h20a5 5 0 0 1 5 3l5 11v6H12z" fill={W} />
        <path d="M21 27h22l3 8H18z" fill="#90CAF9" />
        <circle cx="21" cy="44" r="5" fill={INK} />
        <circle cx="43" cy="44" r="5" fill={INK} />
      </g>
    ),
  },
  {
    id: "xe-buyt",
    label: "Xe buýt",
    bg: "#F9A825",
    art: (
      <g>
        <rect x="12" y="16" width="40" height="28" rx="5" fill={W} />
        <rect x="16" y="21" width="9" height="9" rx="1.5" fill="#90CAF9" />
        <rect x="27.5" y="21" width="9" height="9" rx="1.5" fill="#90CAF9" />
        <rect x="39" y="21" width="9" height="9" rx="1.5" fill="#90CAF9" />
        <circle cx="21" cy="45" r="5" fill={INK} />
        <circle cx="43" cy="45" r="5" fill={INK} />
      </g>
    ),
  },
  {
    id: "xe-tai",
    label: "Xe tải",
    bg: "#6A1B9A",
    art: (
      <g>
        <rect x="10" y="20" width="28" height="20" rx="2" fill={W} />
        <path d="M38 26h8l6 8v6H38z" fill={W} />
        <path d="M40 28h5l4 5h-9z" fill="#90CAF9" />
        <circle cx="19" cy="42" r="5" fill={INK} />
        <circle cx="45" cy="42" r="5" fill={INK} />
      </g>
    ),
  },
  {
    id: "cuu-hoa",
    label: "Xe cứu hoả",
    bg: "#E65100",
    art: (
      <g>
        <rect x="10" y="24" width="44" height="16" rx="3" fill={W} />
        <path d="M14 18l30 6" stroke={W} strokeWidth="3" strokeLinecap="round" />
        <rect x="40" y="27" width="10" height="6" rx="1" fill="#90CAF9" />
        <rect x="27" y="17" width="6" height="4" rx="1" fill="#FFEB3B" />
        <circle cx="20" cy="42" r="5" fill={INK} />
        <circle cx="44" cy="42" r="5" fill={INK} />
      </g>
    ),
  },
  {
    id: "cuu-thuong",
    label: "Xe cứu thương",
    bg: "#00695C",
    art: (
      <g>
        <rect x="10" y="20" width="44" height="22" rx="4" fill={W} />
        <path d="M29 24h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#C62828" />
        <circle cx="20" cy="44" r="5" fill={INK} />
        <circle cx="44" cy="44" r="5" fill={INK} />
      </g>
    ),
  },
  {
    id: "den-giao-thong",
    label: "Đèn giao thông",
    bg: INK,
    art: (
      <g>
        <rect x="22" y="8" width="20" height="44" rx="6" fill="#37474F" />
        <circle cx="32" cy="18" r="5" fill="#EF5350" />
        <circle cx="32" cy="30" r="5" fill="#FFCA28" />
        <circle cx="32" cy="42" r="5" fill="#66BB6A" />
      </g>
    ),
  },
  {
    id: "mu-bao-hiem",
    label: "Mũ bảo hiểm",
    bg: "#AD1457",
    art: (
      <g>
        <path d="M12 38a20 18 0 0 1 40 0z" fill={W} />
        <path d="M30 22a14 14 0 0 1 18 14H30z" fill="#90CAF9" />
        <rect x="10" y="38" width="44" height="5" rx="2.5" fill={W} />
      </g>
    ),
  },
  {
    id: "coc-giao-thong",
    label: "Cọc giao thông",
    bg: "#1565C0",
    art: (
      <g>
        <path d="M27 12h10l9 34H18z" fill="#FF7043" />
        <path d="M24.5 24h15l2 8h-19zM21.5 36h21l1.5 6h-24z" fill={W} />
        <rect x="14" y="46" width="36" height="5" rx="2" fill={W} />
      </g>
    ),
  },
  {
    id: "cu-meo",
    label: "Cú mèo",
    bg: "#5D4037",
    art: (
      <g>
        <path d="M16 20l6 4h20l6-4v20a16 14 0 0 1-32 0z" fill="#FFCC80" />
        <circle cx="25" cy="32" r="6" fill={W} />
        <circle cx="39" cy="32" r="6" fill={W} />
        <circle cx="25" cy="32" r="2.5" fill={INK} />
        <circle cx="39" cy="32" r="2.5" fill={INK} />
        <path d="M30 38l2 3 2-3z" fill="#F57C00" />
      </g>
    ),
  },
  {
    id: "ngoi-sao",
    label: "Ngôi sao",
    bg: "#F9A825",
    art: <path d="M32 10l6.5 13.5 15 2-11 10.5 2.6 14.8L32 43.8 18.9 50.8l2.6-14.8-11-10.5 15-2z" fill={W} />,
  },
];

export const AVATAR_IDS = AVATARS.map((a) => a.id);
const BY_ID = new Map(AVATARS.map((a) => [a.id, a]));

/** Đường dẫn ảnh tự tải trong Storage; không nhận URL bên ngoài để tránh theo dõi người dùng. */
export function avatarImageUrl(path: string | null | undefined): string | null {
  if (!path || !supabase) return null;
  return supabase.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;
}

export function Avatar({ id, path, size = 48, title }: { id: string | null | undefined; path?: string | null; size?: number; title?: string }) {
  const tx = useTx("hoSo");
  const a = id ? BY_ID.get(id) : undefined;
  const label = title ?? (a ? tx(a.label) : tx("Chưa chọn ảnh đại diện"));
  const imageUrl = avatarImageUrl(path);
  if (imageUrl) {
    return <img src={imageUrl} width={size} height={size} alt={label} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={label} className="shrink-0 rounded-full">
      <circle cx="32" cy="32" r="32" fill={a?.bg ?? "#E7E3D4"} />
      {a ? a.art : <circle cx="32" cy="26" r="9" fill="#B9B3A0" />}
      {!a && <path d="M14 52a18 14 0 0 1 36 0z" fill="#B9B3A0" />}
    </svg>
  );
}

/** Lưới chọn ảnh: nút lớn ≥ 44px, có nhãn đọc màn hình, viền đậm khi chọn (không chỉ dựa vào màu). */
export function AvatarPicker({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  const tx = useTx("hoSo");
  return (
    <div role="radiogroup" aria-label={tx("Chọn ảnh đại diện")} className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {AVATARS.map((a) => {
        const on = a.id === value;
        return (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={tx(a.label)}
            onClick={() => onChange(a.id)}
            className={`grid min-h-16 place-items-center rounded-2xl p-1.5 ${on ? "bg-primary-soft ring-4 ring-ink" : "bg-cream hover:bg-primary-soft"}`}
          >
            <Avatar id={a.id} size={52} />
          </button>
        );
      })}
    </div>
  );
}
