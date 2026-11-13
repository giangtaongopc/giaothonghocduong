// Kho nội dung học tập dùng chung cho các trang: Con đường đến trường, Nhận biết các loại xe + Ghép biển – ghép xe, Soi nhãn
// mũ, Cấu tạo xe (tên + ghi chú bộ phận). Lúc đầu dùng bản trong code; tải được learn_catalog() (migration 042 – quản trị sửa
// trên trang admin) thì thay bằng bản database. Chưa chạy migration / mất mạng: giữ bản trong code.
// Database chỉ lưu MÃ biển / luật / cảnh; mã nào code không biết (đã đổi tên, gõ sai) thì bỏ khi hiển thị – không đoán.
// File này KHÔNG import codeContent.ts (kéo theo mô hình 3D) để trang Con đường đến trường không phải tải three.js.
import { useEffect, useSyncExternalStore } from "react";
import { LAW36, type LawKey } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { LABEL_ITEMS, LABEL_ROUNDS, type LabelRound } from "@/content/helmetLabels";
import { GROUPS, ROAD_VEHICLES, SIGN_RULES, type RoadVehicle, type RoadVehicleId, type SignRule } from "@/content/roadVehicles";
import { supabase } from "@/lib/supabase";
import { BACKDROPS, PROPS, ROADS, type SceneArt } from "@/route/scene";
import { ROUTES, STATIONS, type BasisRef, type SignQuestion, type Station, type Tip } from "@/route/stations";
import { isAnySign, type AnySign } from "@/signs/anySign";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import type { LearnItem } from "./types";

export interface RouteLine {
  id: string;
  name: string;
  emoji: string;
  stations: readonly string[];
}

export interface LearnContent {
  stations: readonly Station[];
  routes: readonly RouteLine[];
  vehicles: readonly RoadVehicle[];
  rules: readonly SignRule[];
  helmets: readonly LabelRound[];
  /** Tên + ghi chú bộ phận bóc tách đã sửa trên database ("xe:bộ phận"); không có → dùng chữ trong code. */
  parts: ReadonlyMap<string, { name: string; note: string }>;
  /** true: đang dùng bản database. */
  fromDb: boolean;
}

export const CODE_CONTENT: LearnContent = {
  stations: STATIONS,
  routes: ROUTES,
  vehicles: ROAD_VEHICLES,
  rules: SIGN_RULES,
  helmets: LABEL_ROUNDS,
  parts: new Map(),
  fromDb: false,
};

/** Cảnh minh hoạ của trạm = cảnh câu đầu tiên (trạm chưa có câu → cảnh phố trống). */
export const stationArt = (s: Station): SceneArt => s.questions[0]?.art ?? { backdrop: "pho", road: "thang" };

// ---- Dựng lại cấu trúc từ các mục database (bỏ mã lạ) ----

type Obj = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const isSign = (v: unknown): v is SignCode => typeof v === "string" && v in QCVN41;
const isLaw = (v: unknown): v is LawKey => typeof v === "string" && v in LAW36;
const signs = (v: unknown): SignCode[] => arr(v).filter(isSign);
/** Biển của câu ghép biển (đường bộ QCVN 41 hoặc đường thủy QCVN 39). */
const anySigns = (v: unknown): AnySign[] => arr(v).filter(isAnySign);

function basis(v: unknown): BasisRef[] {
  return arr(v).flatMap((b): BasisRef[] => {
    const o = (b ?? {}) as Obj;
    if (isLaw(o.law36)) return [{ law36: o.law36 }];
    if (typeof o.other === "string" && o.other in OTHER_LAWS) return [{ other: o.other as keyof typeof OTHER_LAWS }];
    if (isAnySign(o.sign)) return [{ sign: o.sign }];
    return [];
  });
}

function tips(v: unknown): Tip[] {
  return arr(v).map((t) => {
    const o = (t ?? {}) as Obj;
    const b = basis(o.basis);
    return b.length > 0 ? { text: str(o.text), basis: b } : { text: str(o.text) };
  });
}

function question(it: LearnItem): SignQuestion | null {
  const d = it.data;
  const art = (d.art ?? {}) as Obj;
  if (!isAnySign(d.answer) || !(str(art.backdrop) in BACKDROPS) || !(str(art.road) in ROADS)) return null;
  const easy = anySigns(d.easy).filter((s) => s !== d.answer);
  const hard = anySigns(d.hard).filter((s) => s !== d.answer);
  if (easy.length < 1 || hard.length < 1) return null;
  const props = arr(art.props).filter((p): p is keyof typeof PROPS => typeof p === "string" && p in PROPS);
  const sceneArt = { backdrop: art.backdrop, road: art.road, ...(props.length ? { props } : {}), ...(art.rain === true ? { rain: true } : {}) } as SceneArt;
  // mã câu trong database: "<trạm>.<câu>" – trang chỉ cần phần sau (khoá React, tiến độ)
  return { id: it.id.slice(it.id.indexOf(".") + 1), art: sceneArt, prompt: str(d.prompt), answer: d.answer, easy, hard, why: str(d.why) };
}

const MODELS = new Set<string>(ROAD_VEHICLES.map((v) => v.model));
const GROUP_IDS = new Set<string>(GROUPS.map((g) => g.id));

function vehicle(it: LearnItem): RoadVehicle | null {
  const d = it.data;
  if (!MODELS.has(str(d.model)) || !GROUP_IDS.has(str(d.group))) return null;
  const law = arr(d.law).filter(isLaw);
  return {
    id: it.id,
    model: d.model as RoadVehicleId,
    name: str(d.name),
    group: d.group as RoadVehicle["group"],
    recognize: arr(d.recognize).map(str),
    law,
    todo: arr(d.todo).map((t) => {
      const o = (t ?? {}) as Obj;
      return isLaw(o.law) ? { text: str(o.text), law: o.law } : { text: str(o.text) };
    }),
    ...(d.light === "do" || d.light === "xanh-do" ? { light: d.light } : {}),
    ...(Array.isArray(d.signs) ? { signs: signs(d.signs) } : {}),
    ...(typeof d.blindSpot === "string" ? { blindSpot: d.blindSpot } : {}),
  };
}

const LABEL_SET = new Set<string>(LABEL_ITEMS);

export function buildContent(items: readonly LearnItem[]): LearnContent {
  const of = (k: LearnItem["kind"]) => items.filter((i) => i.kind === k).sort((a, b) => a.ord - b.ord || a.id.localeCompare(b.id));
  const qs = of("route-question");
  const stations: Station[] = of("route-station").map((s) => {
    const d = s.data;
    return {
      id: s.id,
      no: typeof d.no === "number" ? d.no : s.ord,
      name: str(d.name),
      emoji: str(d.emoji),
      short: str(d.short),
      recognize: tips(d.recognize),
      safe: tips(d.safe),
      questions: qs
        .filter((q) => q.parent === s.id)
        .map(question)
        .filter((q): q is SignQuestion => q !== null),
      ...(typeof d.pending === "string" && d.pending ? { pending: d.pending } : {}),
    };
  });
  stations.sort((a, b) => a.no - b.no);
  const ids = new Set(stations.map((s) => s.id));
  const routes = of("route-line")
    .map((r) => ({
      id: r.id,
      name: str(r.data.name),
      emoji: str(r.data.emoji),
      stations: arr(r.data.stations)
        .map(str)
        .filter((s) => ids.has(s)),
    }))
    .filter((r) => r.stations.length > 0);
  const vehicles = of("vehicle")
    .map(vehicle)
    .filter((v): v is RoadVehicle => v !== null);
  const vids = new Set(vehicles.map((v) => v.id));
  const rules: SignRule[] = of("sign-rule")
    .filter((r) => isSign(r.id))
    .map((r) => ({
      sign: r.id as SignCode,
      ban: r.data.ban !== false,
      yes: arr(r.data.yes)
        .map(str)
        .filter((v) => vids.has(v)),
      no: arr(r.data.no)
        .map(str)
        .filter((v) => vids.has(v)),
    }));
  const helmets: LabelRound[] = of("helmet-label").map((h) => ({
    id: h.id,
    title: str(h.data.title),
    color: str(h.data.color),
    items: arr(h.data.items).filter((x): x is LabelRound["items"][number] => typeof x === "string" && LABEL_SET.has(x)),
    ...(typeof h.data.overrideA === "string" && h.data.overrideA ? { overrideA: h.data.overrideA } : {}),
    cr: h.data.cr === true,
  }));
  const parts = new Map(of("explode-part").map((p) => [p.id, { name: str(p.data.name), note: str(p.data.note) }]));
  return { stations, routes, vehicles, rules, helmets, parts, fromDb: true };
}

// ---- Kho dùng chung (tải một lần) ----

let snap: LearnContent = CODE_CONTENT;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

/** Tải (hoặc tải lại sau khi quản trị sửa) nội dung đang hiện. */
export function loadLearn(force = false): Promise<void> {
  if (pending && !force) return pending;
  pending = (async () => {
    if (!supabase) return;
    const { data, error } = await supabase.rpc("learn_catalog");
    if (error || !Array.isArray(data) || data.length === 0) return;
    snap = buildContent(data as LearnItem[]);
    listeners.forEach((f) => f());
  })();
  return pending;
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Nội dung học tập hiện hành; lần đầu là bản trong code trong lúc chờ máy chủ. */
export function useLearn(): LearnContent {
  useEffect(() => {
    void loadLearn();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => snap,
    () => snap,
  );
}
