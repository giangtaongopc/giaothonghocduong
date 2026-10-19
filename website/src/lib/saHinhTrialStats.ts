// Tổng hợp số liệu buổi thử Sa hình A1 (GĐ1) theo thiết bị + Excel. Chỉ số đếm ẩn danh.
import type { SaTrialRow } from "./saHinhApi";
import type { XlsxSheet } from "./xlsx";
import { KEY_COMBOS } from "@/game/sahinh/keyboard";

export const DEVICE_LABEL: Record<string, string> = { touch: "Điện thoại", keyboard: "Bàn phím", gamepad: "Tay cầm" };

const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null && x !== undefined).map(Number);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
};

export const ASSIST_LABEL: Record<string, string> = { quen: "Làm quen", luyen: "Luyện tập", thi: "Thi thật" };
export const DRILL_LABEL: Record<string, string> = { thang: "Đi thẳng", tron: "Vòng tròn", so8: "Hình số 8", "ca-bai": "Cả bài" };

/** Một nhóm lượt: cùng thiết bị, cùng mức hỗ trợ, cùng phiên bản engine (so sánh trước / sau khi chỉnh thông số). */
export interface DeviceSummary {
  device: string;
  assist: string;
  engine: number;
  runs: number;
  avgMinutes: number | null;
  warningsPerMin: number | null;
  faultsPerRun: number | null;
  footDownsPerMin: number | null;
  fallsPerRun: number | null;
  lineTouchesPerRun: number | null;
  routeDevCm: number | null;
  completedRate: number | null;
  familiarSec: number | null;
  familiarReached: number;
  fps: number | null;
}

export function summarizeRuns(rows: SaTrialRow[]): DeviceSummary[] {
  const runs = rows.filter((r) => r.kind === "run");
  const groups = new Map<string, SaTrialRow[]>();
  for (const r of runs) {
    const k = `${r.device}|${r.assist_level ?? "thi"}|${r.engine ?? 1}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const order = (d: string) => ["touch", "keyboard", "gamepad"].indexOf(d);
  return [...groups.entries()]
    .map(([k, rs]) => {
      const [device, assist, engine] = k.split("|");
      const min = rs.reduce((s, r) => s + Number(r.moving_sec ?? 0), 0) / 60;
      const sum = (key: keyof SaTrialRow) => rs.reduce((s, r) => s + Number(r[key] ?? 0), 0);
      const withCompleted = rs.filter((r) => r.completed !== null && r.completed !== undefined);
      return {
        device,
        assist,
        engine: Number(engine),
        runs: rs.length,
        avgMinutes: Math.round((rs.reduce((s, r) => s + Number(r.duration_sec ?? 0), 0) / rs.length / 60) * 10) / 10,
        warningsPerMin: min > 0 ? Math.round((sum("one_hand_warnings") / min) * 100) / 100 : null,
        faultsPerRun: Math.round((sum("one_hand_faults") / rs.length) * 10) / 10,
        footDownsPerMin: min > 0 ? Math.round((sum("foot_downs") / min) * 100) / 100 : null,
        fallsPerRun: Math.round((sum("falls") / rs.length) * 10) / 10,
        lineTouchesPerRun: Math.round((sum("line_touches") / rs.length) * 10) / 10,
        routeDevCm: avg(rs.map((r) => r.route_dev_cm ?? null)),
        completedRate: withCompleted.length ? Math.round((withCompleted.filter((r) => r.completed).length / withCompleted.length) * 100) : null,
        familiarSec: avg(rs.map((r) => r.familiar_sec)),
        familiarReached: rs.filter((r) => r.familiar_sec !== null).length,
        fps: avg(rs.map((r) => r.fps_avg)),
      };
    })
    .sort((x, y) => order(x.device) - order(y.device) || x.engine - y.engine || x.assist.localeCompare(y.assist));
}

export interface KeyboardSummary {
  checks: number;
  withStuck: number;
  imeDetected: number;
  stuckByCombo: { id: string; label: string; times: number }[];
}

export function summarizeKeyboard(rows: SaTrialRow[]): KeyboardSummary {
  const ks = rows.filter((r) => r.kind === "keyboard");
  const times = new Map<string, number>();
  for (const r of ks) for (const id of r.kb_failed ?? []) times.set(id, (times.get(id) ?? 0) + 1);
  return {
    checks: ks.length,
    withStuck: ks.filter((r) => (r.kb_failed ?? []).length > 0).length,
    imeDetected: ks.filter((r) => r.ime_detected).length,
    stuckByCombo: [...times]
      .map(([id, n]) => ({ id, label: KEY_COMBOS.find((c) => c.id === id)?.label ?? id, times: n }))
      .sort((a, b) => b.times - a.times),
  };
}

export function saTrialSheets(rows: SaTrialRow[]): XlsxSheet[] {
  const sum = summarizeRuns(rows);
  const kb = summarizeKeyboard(rows);
  return [
    {
      name: "Theo thiết bị",
      header: ["Thiết bị", "Mức hỗ trợ", "Phiên bản engine", "Số lượt", "Phút / lượt", "Chạm vạch / lượt", "Lệch đường lý tưởng TB (cm)", "Về đích (%)", "Chạm chân / phút chạy", "Đổ xe / lượt", "Cảnh báo một tay / phút chạy", "Thời gian làm quen TB (giây)", "FPS TB"],
      rows: sum.map((d) => [DEVICE_LABEL[d.device] ?? d.device, ASSIST_LABEL[d.assist] ?? d.assist, d.engine, d.runs, d.avgMinutes, d.lineTouchesPerRun, d.routeDevCm, d.completedRate, d.footDownsPerMin, d.fallsPerRun, d.warningsPerMin, d.familiarSec, d.fps]),
      widths: [12, 12, 16, 9, 11, 16, 24, 12, 20, 12, 26, 26, 9],
    },
    {
      name: "Từng lượt",
      header: ["Lúc", "Thiết bị", "Mức hỗ trợ", "Bài tập", "Engine", "Về đích", "Lệch đường lý tưởng (cm)", "Thời gian (giây)", "Đang chạy (giây)", "Quãng đường (m)", "Nhanh nhất (km/h)", "Cảnh báo một tay", "Lỗi một tay", "Chạm chân", "Đổ xe", "Chạm vạch", "Còi", "Xi nhan", "Ngoái đầu", "Làm quen (giây)", "FPS", "Màn hình", "Đảo chiều nghiêng"],
      rows: rows
        .filter((r) => r.kind === "run")
        .map((r) => [r.created_at.slice(0, 16).replace("T", " "), DEVICE_LABEL[r.device] ?? r.device, ASSIST_LABEL[r.assist_level ?? ""] ?? "", DRILL_LABEL[r.drill ?? ""] ?? "", r.engine ?? 1, r.completed === null || r.completed === undefined ? "" : r.completed ? "có" : "không", r.route_dev_cm ?? null, r.duration_sec, r.moving_sec, r.distance_m, r.max_speed_kmh,
          r.one_hand_warnings, r.one_hand_faults, r.foot_downs, r.falls, r.line_touches, r.horns, r.signals, r.looks, r.familiar_sec, r.fps_avg, r.screen,
          r.tilt_inverted ? "có" : ""]),
      widths: [17, 11, 11, 11, 8, 9, 22, 14, 14, 14, 14, 14, 10, 10, 8, 10, 6, 8, 10, 14, 7, 11, 16],
    },
    {
      name: "Kiểm tra bàn phím",
      header: ["Lúc", "Tổ hợp đạt", "Tổ hợp kẹt phím", "Bộ gõ tiếng Việt chặn phím", "Màn hình"],
      rows: [
        ...rows
          .filter((r) => r.kind === "keyboard")
          .map((r) => [r.created_at.slice(0, 16).replace("T", " "), (r.kb_passed ?? []).length, (r.kb_failed ?? []).join(", "), r.ime_detected ? "có" : "", r.screen]),
        [],
        ["Tổng", `${kb.checks} lần kiểm tra`, `${kb.withStuck} lần có kẹt phím`, `${kb.imeDetected} lần`, ""],
        ...kb.stuckByCombo.map((c) => ["Kẹt nhiều", c.label, c.times, "", ""]),
      ],
      widths: [17, 12, 40, 24, 11],
    },
  ];
}
