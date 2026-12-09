// Câu chứng nhận chủ đề do máy chủ ghép từ mẫu → tách ngược ra đúng mẫu (để tra từ điển), kể cả tên chủ đề có số.
import { describe, expect, it } from "vitest";
import { fill } from "@/i18n";
import { badgeText, certTemplate } from "./badgeText";
import type { TopicBadge } from "@/lib/badgeApi";

describe("certTemplate", () => {
  it("thay tên chủ đề trước rồi tới số", () => {
    expect(certTemplate("Thi thật bài Hình số 8 chậm đạt 95 điểm", "Hình số 8 chậm")).toEqual({ key: "Thi thật bài {topic} đạt {n} điểm", n: "95" });
    expect(certTemplate("Xử lý an toàn mọi tình huống ở Vòng xoay", "Vòng xoay")).toEqual({ key: "Xử lý an toàn mọi tình huống ở {topic}", n: undefined });
    expect(certTemplate("Có 3 bài điểm nguy hiểm quanh trường được đăng", "điểm nguy hiểm quanh trường").key).toBe("Có {n} bài {topic} được đăng");
  });

  it("tiếng Việt (không có từ điển) giữ nguyên câu máy chủ", () => {
    const t = {
      name: "Hình số 8 chậm",
      family: "Sa hình A1",
      certs: ["Hoàn thành bài Hình số 8 chậm", "Hoàn thành bài Hình số 8 chậm 3 lần", "Thi thật bài Hình số 8 chậm đạt 95 điểm"],
    } as TopicBadge;
    expect(badgeText((s, v) => fill(s, v)).topic(t)).toEqual(t);
  });

  it("có từ điển → dịch cả mẫu lẫn tên chủ đề", () => {
    const dict: Record<string, string> = { "Hoàn thành bài {topic} {n} lần": "Complete {topic} {n} times", "Hình số 8 chậm": "Slow figure 8" };
    const t = { name: "Hình số 8 chậm", family: "x", certs: ["a", "Hoàn thành bài Hình số 8 chậm 3 lần", "c"] } as TopicBadge;
    expect(badgeText((s, v) => fill(dict[s] ?? s, v)).topic(t).certs[1]).toBe("Complete Slow figure 8 3 times");
  });
});
