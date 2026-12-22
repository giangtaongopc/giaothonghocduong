// Gói dịch (MT-015): đủ khoá, giữ đúng thẻ định dạng và chỗ điền; chính sách / điều khoản đúng số mục và id neo.
import { describe, expect, it } from "vitest";
import { VI, type Pack, type UiKey } from "./vi";
import en from "./locales/en";
import zh from "./locales/zh";
import ja from "./locales/ja";
import ko from "./locales/ko";
import { authMessage, authMessageKey, GENERIC_LOGIN } from "@/lib/authMessages";
import { tNow } from "./index";

const PACKS: Pack[] = [en, zh, ja, ko];
const tags = (s: string) => (s.match(/<\/?\w>/g) ?? []).sort().join("");
const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join("");

describe("gói dịch", () => {
  for (const p of PACKS) {
    describe(p.lang, () => {
      it("đủ khoá, không thừa, không rỗng", () => {
        expect(Object.keys(p.ui).sort()).toEqual(Object.keys(VI.ui).sort());
        for (const [k, v] of Object.entries(p.ui)) expect(v.trim(), k).not.toBe("");
      });
      it("giữ đúng thẻ <b>/<l>/<a>/<i> và {chỗ điền}", () => {
        for (const k of Object.keys(VI.ui) as UiKey[]) {
          expect(tags(p.ui[k]), k).toBe(tags(VI.ui[k]));
          expect(vars(p.ui[k]), k).toBe(vars(VI.ui[k]));
        }
      });
      it("chính sách dữ liệu: cùng số mục, cùng id neo (#xoa-du-lieu)", () => {
        expect(p.privacy.map((s) => [s.id, s.items.length])).toEqual(VI.privacy.map((s) => [s.id, s.items.length]));
      });
      it("điều khoản: cùng số mục", () => {
        expect(p.terms.map((s) => s.items.length)).toEqual(VI.terms.map((s) => s.items.length));
      });
    });
  }
});

describe("tiếng Việt mặc định", () => {
  it("tNow trả câu tiếng Việt và điền giá trị", () => {
    expect(tNow("home.esc.count", { n: 2 })).toBe("2 tình huống có mô phỏng 3D");
  });
  it("thông báo đăng nhập giữ nguyên câu cũ", () => {
    expect(authMessage({ code: "invalid_credentials" }, "email")).toBe(GENERIC_LOGIN.email);
    expect(authMessageKey({ code: "user_banned" }, "student")).toBe("auth.bannedStudent");
    expect(authMessage({ code: "xyz" }, "email")).toBe("Chưa thực hiện được, thử lại sau ít phút.");
  });
});
