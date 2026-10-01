import { Ban, Bike, CircleCheck, Headphones, HardHat, Lightbulb, MoveHorizontal, Smartphone, Umbrella, Users } from "lucide-react";
import type { LessonIcon, LessonVisual as VisualKind } from "@/content/types";
import { BookOpen, EyeOff, Route, Signpost, TrafficCone } from "lucide-react";
import { TrafficSign, type SignKind } from "./TrafficSign";
import { BlindZoneDiagram } from "@/game/components/BlindZoneDiagram";

export const LESSON_ICONS: Record<LessonIcon, typeof BookOpen> = {
  signpost: Signpost,
  bike: Bike,
  "hard-hat": HardHat,
  route: Route,
  "traffic-cone": TrafficCone,
  "eye-off": EyeOff,
};

export function LessonVisual({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case "sign-groups":
      return <SignGroups />;
    case "helmet-steps":
      return <HelmetSteps />;
    case "lanes":
      return <Lanes />;
    case "traffic-light":
      return <TrafficLightVisual />;
    case "blind-zones":
      return (
        <figure className="card-soft flex flex-col items-center gap-4 p-6 md:flex-row md:items-start">
          <BlindZoneDiagram className="h-80 w-auto" />
          <figcaption className="text-muted">
            <p className="text-lg font-bold text-ink">Sơ đồ nhìn từ trên xuống</p>
            <p className="mt-2">Vùng tô đỏ là nơi tài xế khó hoặc không thể nhìn thấy bạn. Kích thước thật thay đổi theo loại xe, chiều cao cabin và cách chỉnh gương.</p>
            <p className="mt-2">Chấm trắng trong cabin là vị trí ghế tài xế – ở bên trái.</p>
          </figcaption>
        </figure>
      );
    case "e-bike-rules":
      return <EBikeRules />;
  }
}

const GROUPS: { sign: SignKind; group: string; shape: string }[] = [
  { sign: "cam-nguoc-chieu", group: "Biển cấm", shape: "Tròn, viền đỏ – điều KHÔNG được làm" },
  { sign: "tre-em", group: "Nguy hiểm & cảnh báo", shape: "Tam giác, viền đỏ, nền vàng – báo trước nguy hiểm" },
  { sign: "di-thang", group: "Biển hiệu lệnh", shape: "Tròn, nền xanh lam – điều BẮT BUỘC làm" },
  { sign: "cho-qua-duong", group: "Biển chỉ dẫn", shape: "Vuông/chữ nhật, nền xanh – thông tin, chỉ dẫn" },
];

function SignGroups() {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {GROUPS.map((g) => (
        <li key={g.group} className="card-soft flex flex-col items-center p-4 text-center">
          <TrafficSign kind={g.sign} className="size-20" />
          <p className="mt-3 font-extrabold">{g.group}</p>
          <p className="mt-1 text-sm text-muted">{g.shape}</p>
        </li>
      ))}
    </ul>
  );
}

function HelmetSteps() {
  const steps = [
    { t: "Chọn mũ đạt chuẩn", d: "Có dấu hợp quy CR, vừa với đầu." },
    { t: "Đội ngay ngắn", d: "Vành trước cách lông mày khoảng 2 ngón tay." },
    { t: "Chỉnh quai chữ V", d: "Hai dây quai gặp nhau ngay dưới dái tai." },
    { t: "Cài quai vừa chặt", d: "Luồn vừa 1–2 ngón tay giữa quai và cằm." },
  ];
  return (
    <ol className="grid gap-4 md:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.t} className="card-soft p-5">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary font-extrabold">{i + 1}</span>
          <p className="mt-3 font-extrabold">{s.t}</p>
          <p className="mt-1 text-muted">{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

function Lanes() {
  return (
    <figure className="card-soft p-4">
      <svg viewBox="0 0 320 150" className="h-auto w-full" role="img" aria-label="Mặt cắt đường hai làn cùng chiều: làn trái cho ô tô, làn phải trong cùng cho xe máy, xe đạp điện">
        <rect x="0" y="0" width="320" height="150" fill="#D9D4C7" rx="12" />
        <rect x="20" y="0" width="280" height="150" fill="#4A5160" />
        <line x1="160" y1="0" x2="160" y2="150" stroke="#fff" strokeWidth="3" strokeDasharray="14 10" />
        <line x1="22" y1="0" x2="22" y2="150" stroke="#fff" strokeWidth="3" />
        <line x1="298" y1="0" x2="298" y2="150" stroke="#fff" strokeWidth="3" />
        {/* Ô tô */}
        <rect x="70" y="40" width="40" height="70" rx="10" fill="#2D6CDF" stroke="#1F2A44" strokeWidth="3" />
        <rect x="76" y="50" width="28" height="14" rx="3" fill="#BFD4F7" />
        {/* Xe đạp điện */}
        <g transform="translate(230 75)">
          <rect x="-7" y="-26" width="14" height="52" rx="7" fill="#FFC20E" stroke="#1F2A44" strokeWidth="3" />
          <circle cx="0" cy="-8" r="9" fill="#FFC20E" stroke="#1F2A44" strokeWidth="3" />
        </g>
        <path d="M230 30 v-18 m-7 7 7-7 7 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M90 30 v-18 m-7 7 7-7 7 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="90" y="138" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Làn ô tô</text>
        <text x="230" y="138" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">Làn xe máy, xe đạp</text>
      </svg>
      <figcaption className="mt-3 text-center text-muted">Đi bên phải, đúng làn của mình – tránh xa làn ô tô và xe lớn.</figcaption>
    </figure>
  );
}

function TrafficLightVisual() {
  const lights = [
    { color: "#E5383B", name: "Đỏ", meaning: "Dừng lại trước vạch dừng." },
    { color: "#FFC20E", name: "Vàng", meaning: "Dừng trước vạch dừng; đã quá vạch thì đi tiếp. Nhấp nháy: đi chậm, quan sát, nhường đường." },
    { color: "#2BA84A", name: "Xanh", meaning: "Được đi – nhưng vẫn quan sát hai bên." },
  ];
  return (
    <div className="card-soft flex flex-col items-center gap-6 p-6 md:flex-row">
      <svg viewBox="0 0 80 200" className="h-48 w-auto shrink-0" aria-hidden>
        <rect x="8" y="4" width="64" height="192" rx="18" fill="#1F2A44" />
        {lights.map((l, i) => (
          <circle key={l.name} cx="40" cy={40 + i * 60} r="22" fill={l.color} />
        ))}
      </svg>
      <ul className="grid gap-3">
        {lights.map((l) => (
          <li key={l.name} className="flex gap-3">
            <span className="mt-1 size-5 shrink-0 rounded-full border-2 border-ink" style={{ background: l.color }} aria-hidden />
            <p>
              <strong>Đèn {l.name.toLowerCase()}:</strong> {l.meaning}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EBikeRules() {
  const dos = [
    { icon: HardHat, t: "Đội mũ, cài quai" },
    { icon: Lightbulb, t: "Bật đèn khi tối" },
    { icon: CircleCheck, t: "Đi bên phải, đúng làn" },
  ];
  const donts = [
    { icon: Smartphone, t: "Dùng điện thoại" },
    { icon: Headphones, t: "Đeo tai nghe" },
    { icon: Users, t: "Dàn hàng ngang" },
    { icon: Umbrella, t: "Vừa đi vừa che ô" },
    { icon: MoveHorizontal, t: "Lạng lách, đánh võng" },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-[var(--radius-card)] border-2 border-safe/40 bg-safe-soft p-5">
        <p className="mb-3 text-lg font-extrabold text-safe-ink">Nên làm</p>
        <ul className="grid gap-2">
          {dos.map((d) => (
            <li key={d.t} className="flex items-center gap-3 font-medium">
              <d.icon className="size-6 text-safe-ink" aria-hidden /> {d.t}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[var(--radius-card)] border-2 border-danger/30 bg-danger-soft p-5">
        <p className="mb-3 text-lg font-extrabold text-danger-ink">Không được</p>
        <ul className="grid gap-2">
          {donts.map((d) => (
            <li key={d.t} className="flex items-center gap-3 font-medium">
              <span className="relative">
                <d.icon className="size-6 text-ink" aria-hidden />
                <Ban className="absolute -right-1.5 -top-1.5 size-4 text-danger-ink" aria-hidden />
              </span>
              {d.t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
