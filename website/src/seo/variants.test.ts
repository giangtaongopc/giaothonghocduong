import { describe, expect, it } from "vitest";
import { situationById } from "@/situations/catalog";
import { generateSituation } from "@/situations/variants";
import { CHUONG6 } from "../../supabase/functions/_shared/algo/yield/chuong6";
import { evaluateCase } from "../../supabase/functions/_shared/algo/yield/evaluate";
import { canonicalUrl, SITE_URL } from "./meta";
import { seoPages } from "./pages";

const scenePath = "/tinh-huong/vx-nhuong-ben-trai";
const examPath = "/mo-phong-tinh-huong-giao-thong";
const sceneUrl = new URL(scenePath + "?bt=1094392930", SITE_URL);
const examUrl = new URL(examPath + "?de=487", SITE_URL);

describe("SEO của cảnh mở bằng tham số", () => {
  it("canonical và địa chỉ xuất sitemap chỉ dùng đường dẫn trang", () => {
    for (const url of [sceneUrl, examUrl]) {
      for (const lang of ["vi", "en", "zh", "ja", "ko"] as const) {
        const canonical = canonicalUrl(url.pathname + url.search, lang);
        expect(canonical).toBe(SITE_URL + (lang === "vi" ? "" : `/${lang}`) + url.pathname);
        const paths = seoPages(lang).map((page) => page.path);
        expect(paths).toContain(url.pathname);
        expect(paths).not.toContain(url.pathname + url.search);
      }
    }
  });

  it("hạt giống trong URL dựng lại đúng một biến thể", () => {
    const source = situationById(sceneUrl.pathname.split("/").at(-1))!;
    const seed = Number(sceneUrl.searchParams.get("bt"));
    const first = generateSituation(source, seed);
    const reopened = generateSituation(source, seed);
    if (!first.ok) throw new Error(first.last);
    expect(first.variant.seed).toBe(seed);
    expect(reopened).toEqual(first);
  });

  it("câu de=487 thuộc tập câu giao diện thực sự mở được", () => {
    const exam = CHUONG6.find((entry) => entry.so === Number(examUrl.searchParams.get("de")));
    expect(exam).toBeDefined();
    expect(evaluateCase(exam!).match).toBe(true);
  });
});
