// Tổng hợp số liệu buổi thử Sa hình A1 (GĐ1) theo thiết bị + Excel. Chỉ số đếm ẩn danh.
import type { SaTrialRow } from "./saHinhApi";
import type { XlsxSheet } from "./xlsx";
import { KEY_COMBOS } from "@/game/sahinh/keyboard";

export const DEVICE_LABEL: Record<string, string> = { touch: "Điện thoại", keyboard: "Bàn phím", gamepad: "Tay cầm" };

const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null && x !== undefined).map(Number);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
};

export interface DeviceSummary {
  device: string;
  runs: number;
  avgMinutes: number | null;
  warningsPerMin: number | null;
  faultsPerRun: number | null;
  footDownsPerMin: number | null;
  fallsPerRun: number | null;
  familiarSec: number | null;
  familiarReached: number;
  fps: number | null;
}

export function summarizeRuns(rows: SaTrialRow[]): DeviceSummary[] {
  const runs = rows.filter((r) => r.kind === "run");
  return ["touch", "keyboard", "gamepad"]
    .map((device) => {
      const rs = runs.filter((r) => r.device === device);
      const min = rs.reduce((s, r) => s + Number(r.moving_sec ?? 0), 0) / 60;
      const sum = (k: keyof SaTrialRow) => rs.reduce((s, r) => s + Number(r[k] ?? 0), 0);
      return {
        device,
        runs: rs.length,
        avgMinutes: rs.length ? Math.round((rs.reduce((s, r) => s + Number(r.duration_sec ?? 0), 0) / rs.length / 60) * 10) / 10 : null,
        warningsPerMin: min > 0 ? Math.round((sum("one_hand_warnings") / min) * 100) / 100 : null,
        faultsPerRun: rs.length ? Math.round((sum("one_hand_faults") / rs.length) * 10) / 10 : null,
        footDownsPerMin: min > 0 ? Math.round((sum("foot_downs") / min) * 100) / 100 : null,
        fallsPerRun: rs.length ? Math.round((sum("falls") / rs.length) * 10) / 10 : null,
        familiarSec: avg(rs.map((r) => r.familiar_sec)),
        familiarReached: rs.filter((r) => r.familiar_sec !== null).length,
        fps: avg(rs.map((r) => r.fps_avg)),
      };
    })
    .filter((d) => d.runs > 0);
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
      header: ["Thiết bị", "Số lượt", "Phút / lượt", "Cảnh báo một tay / phút chạy", "Lỗi một tay / lượt", "Chạm chân / phút chạy", "Đổ xe / lượt", "Thời gian làm quen TB (giây)", "Số lượt đã quen tay", "FPS TB"],
      rows: sum.map((d) => [DEVICE_LABEL[d.device] ?? d.device, d.runs, d.avgMinutes, d.warningsPerMin, d.faultsPerRun, d.footDownsPerMin, d.fallsPerRun, d.familiarSec, d.familiarReached, d.fps]),
      widths: [14, 10, 12, 26, 18, 22, 14, 26, 18, 10],
    },
    {
      name: "Từng lượt",
      header: ["Lúc", "Thiết bị", "Thời gian (giây)", "Đang chạy (giây)", "Quãng đường (m)", "Nhanh nhất (km/h)", "Cảnh báo một tay", "Lỗi một tay", "Chạm chân", "Đổ xe", "Chạm vạch", "Còi", "Xi nhan", "Ngoái đầu", "Làm quen (giây)", "FPS", "Màn hình", "Đảo chiều nghiêng"],
      rows: rows
        .filter((r) => r.kind === "run")
        .map((r) => [r.created_at.slice(0, 16).replace("T", " "), DEVICE_LABEL[r.device] ?? r.device, r.duration_sec, r.moving_sec, r.distance_m, r.max_speed_kmh,
          r.one_hand_warnings, r.one_hand_faults, r.foot_downs, r.falls, r.line_touches, r.horns, r.signals, r.looks, r.familiar_sec, r.fps_avg, r.screen,
          r.tilt_inverted ? "có" : ""]),
      widths: [17, 11, 14, 14, 14, 14, 14, 10, 10, 8, 10, 6, 8, 10, 14, 7, 11, 16],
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
