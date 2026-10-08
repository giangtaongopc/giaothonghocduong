import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  STUDENT_EMAIL_DOMAIN,
  buildStudentCode,
  classCode,
  currentSchoolYear,
  isStudentEmail,
  parseLoginCode,
  randomInitialPassword,
  shiftSchoolYear,
  suggestSchoolCode,
} from "./studentCode";

describe("mã học sinh", () => {
  it("dựng mã: số thứ tự 1–9 viết 01–09", () => {
    expect(buildStudentCode("HN", "ND", "7A2", 5)).toBe("HN-ND-7A2-05");
    expect(buildStudentCode("NA", "LQD", "10A3", 40)).toBe("NA-LQD-10A3-40");
  });

  it("lớp: bỏ ký tự lạ, phải bắt đầu bằng số", () => {
    expect(classCode("7A2")).toBe("7A2");
    expect(classCode(" 10a3 ")).toBe("10A3");
    expect(classCode("7/2")).toBe("72");
    expect(classCode("12TN11")).toBe("12TN11");
    expect(classCode("10 C.Toán")).toBe("10CTOAN");
    expect(classCode("A7")).toBeNull();
    expect(classCode("123456789")).toBeNull();
    expect(classCode("")).toBeNull();
  });

  it("đăng nhập: gõ hoa/thường, có hay không dấu gạch đều ra cùng email", () => {
    const a = parseLoginCode("HN-ND-7A2-05");
    expect(a).toEqual({ code: "HN-ND-7A2-05", email: `hnnd7a205@${STUDENT_EMAIL_DOMAIN}` });
    expect(parseLoginCode("hnnd7a205")).toEqual(a);
    expect(parseLoginCode(" hn nd 7a2 05 ")).toEqual(a);
    expect(parseLoginCode("NA-LQD-10A3-40")?.code).toBe("NA-LQD-10A3-40");
    expect(parseLoginCode("NALQD10A340")?.code).toBe("NA-LQD-10A3-40");
    expect(parseLoginCode("hn-nd-7a2-5")).toEqual(a); // quên số 0 vẫn đúng
    expect(parseLoginCode("ctlm12tn1105")?.code).toBe("CT-LM-12TN11-05");
  });

  it("đăng nhập: sai dạng thì từ chối", () => {
    for (const bad of ["", "HN-ND", "HN-ND-7A2-00", "HN-ND-7A2-100", "HN-N-7A2-05", "HN-NDABC-7A2-05", "HN-ND-A2-05", "giao@vien.vn"]) {
      expect(parseLoginCode(bad), bad).toBeNull();
    }
  });

  it("mã khác nhau không bao giờ ra cùng email (mã trường chỉ có chữ, lớp bắt đầu bằng số)", () => {
    const codes = ["HN-ND-7A2-05", "HN-NDA-7A2-05", "HN-ND-17A2-05", "HN-ND-7A20-05", "HN-NDU-7A2-05", "HN-ND-12TN11-05", "HN-ND-12TN1-05"];
    const emails = codes.map((c) => parseLoginCode(c)!.email);
    expect(new Set(emails).size).toBe(codes.length);
    for (const c of codes) expect(parseLoginCode(parseLoginCode(c)!.email.split("@")[0])!.code).toBe(c);
  });

  it("nhận ra email nội bộ của học sinh", () => {
    expect(isStudentEmail(`hnnd7a205@${STUDENT_EMAIL_DOMAIN}`)).toBe(true);
    expect(isStudentEmail("thay@truong.edu.vn")).toBe(false);
  });

  it("Edge Function manage-students dùng cùng tên miền + quy tắc lớp", () => {
    const fn = readFileSync(new URL("../../supabase/functions/manage-students/index.ts", import.meta.url), "utf8");
    expect(fn).toContain(`const STUDENT_EMAIL_DOMAIN = "${STUDENT_EMAIL_DOMAIN}";`);
    expect(fn).toContain("const CLASS_CODE_RE = /^[0-9][A-Z0-9]{0,7}$/;");
  });

  it("SQL (009) và mã dựng ở web cùng một dạng", () => {
    const sql = readFileSync(new URL("../../supabase/migrations/009_longer_class_code.sql", import.meta.url), "utf8");
    const re = /login_code ~ '(\^\[A-Z\]\{2\}-\[A-Z\]\{2,4\}-\[0-9\]\[A-Z0-9\]\{0,7\}-\[0-9\]\{2\}\$)'/.exec(sql);
    expect(re).not.toBeNull();
    const pg = new RegExp(re![1]);
    expect(pg.test(buildStudentCode("HN", "ND", classCode("10a3")!, 7))).toBe(true);
    expect(pg.test(buildStudentCode("CT", "LM", classCode("12TN11")!, 5))).toBe(true);
  });
});

describe("mã tỉnh trong migration 008", () => {
  it("34 mã 2 chữ, không trùng", () => {
    const sql = readFileSync(new URL("../../supabase/migrations/008_roles_student_accounts.sql", import.meta.url), "utf8");
    const block = sql.slice(sql.indexOf("update public.provinces p set code"), sql.indexOf(") as v(name, code)"));
    const codes = [...block.matchAll(/\('[^']+', '([A-Z]{2})'\)/g)].map((m) => m[1]);
    expect(codes).toHaveLength(34);
    expect(new Set(codes).size).toBe(34);
  });
});

describe("năm học", () => {
  it("từ 01/8 (giờ Việt Nam) sang năm học mới", () => {
    expect(currentSchoolYear(new Date("2026-07-31T16:59:00Z"))).toBe("2025-2026"); // 23:59 31/7 giờ VN
    expect(currentSchoolYear(new Date("2026-07-31T17:00:00Z"))).toBe("2026-2027"); // 00:00 1/8 giờ VN
    expect(currentSchoolYear(new Date("2027-03-10T00:00:00Z"))).toBe("2026-2027");
    expect(shiftSchoolYear("2026-2027", 1)).toBe("2027-2028");
  });
});

describe("gợi ý mã trường", () => {
  it("bỏ loại trường, lấy chữ đầu", () => {
    expect(suggestSchoolCode("THCS Nguyễn Du")).toBe("ND");
    expect(suggestSchoolCode("Trường THPT Lê Quý Đôn")).toBe("LQD");
    expect(suggestSchoolCode("Trường Tiểu học Chu Văn An")).toBe("CVA");
    expect(suggestSchoolCode("Trường Trung học cơ sở Đặng Thai Mai")).toBe("DTM");
    expect(suggestSchoolCode("TH&THCS Hùng Vương")).toBe("HV");
  });
  it("tránh mã đã có trong tỉnh", () => {
    expect(suggestSchoolCode("THCS Nguyễn Du", ["ND"])).toBe("NDU");
    expect(suggestSchoolCode("THCS Nguyễn Du", ["ND", "NDU"])).toBe("NDA");
  });
  it("tên một chữ vẫn ra mã 2 chữ", () => {
    expect(suggestSchoolCode("THCS Bình")).toMatch(/^[A-Z]{2,4}$/);
  });
});

describe("mật khẩu ban đầu", () => {
  it("8 ký tự dễ đọc, không có 0 O 1 I L", () => {
    for (let i = 0; i < 50; i++) {
      const p = randomInitialPassword();
      expect(p).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    }
  });
});
