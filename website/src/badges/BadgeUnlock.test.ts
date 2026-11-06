// Mở khoá huy hiệu: lần đầu chỉ ghi lại; lên hạng / lên bậc chủ đề → bật khung; bậc không đổi → không bật.
import { describe, expect, it } from "vitest";
import type { BadgeColors, BadgeMe, TopicBadge } from "@/lib/badgeApi";
import { newUnlocks } from "./BadgeUnlock";

const col: BadgeColors = { base: "#111111", light: "#222222", dark: "#333333", rim: "#444444", text: "#555555", glow: "#666666" };
const colors: [BadgeColors, BadgeColors, BadgeColors] = [col, col, col];
const topic = (ref: string, level: number): TopicBadge =>
  ({
    source: "tag",
    ref,
    name: ref,
    family: "Kiến thức",
    icon: "book",
    level,
    need: [10, 30, 60],
    have: [0, 0, 0],
    total: null,
    certs: ["c1", "c2", "c3"],
  }) as TopicBadge;
const me = (code: string | null, step = 1) =>
  ({
    name: "Em",
    total: 0,
    have: {},
    tier: code ? { code, name: code, step, steps: 3, cert_text: "cn", colors: col, icon: "star" } : null,
    next: null,
  }) as unknown as BadgeMe;

describe("newUnlocks", () => {
  it("lần đầu (chưa có gì đã xem) chỉ ghi lại, không bật cả loạt", () => {
    const r = newUnlocks(null, me("dong"), [topic("a", 2)], colors);
    expect(r.items).toEqual([]);
    expect(r.snap).toEqual({ t: "dong:1", tp: { "tag:a": 2 } });
  });

  it("lên hạng và lên bậc chủ đề → bật khung, hạng trước; bậc không đổi thì thôi", () => {
    const before = { t: "dong:1", tp: { "tag:a": 1, "tag:b": 2 } };
    const r = newUnlocks(before, me("dong", 2), [topic("a", 2), topic("b", 2), topic("c", 1)], colors);
    expect(r.items.map((x) => x.key)).toEqual(["tier:dong:2", "tag:a:2", "tag:c:1"]);
    expect(r.items[1]).toMatchObject({ name: "a – bậc 2", cert: "c2", step: 2 });
    expect(newUnlocks(r.snap, me("dong", 2), [topic("a", 2), topic("b", 2), topic("c", 1)], colors).items).toEqual([]);
  });
});
