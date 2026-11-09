import { describe, expect, it } from "vitest";
import { docMediaIds, docText, hrefOk, slugify, wordCount, youtubeId } from "./doc";

describe("doc", () => {
  it("slug tiếng Việt", () => {
    expect(slugify("Buổi trải nghiệm Điểm mù xe lớn!")).toBe("buoi-trai-nghiem-diem-mu-xe-lon");
    expect(slugify("  --Đường đến trường-- ")).toBe("duong-den-truong");
  });
  it("liên kết: nội bộ và tên miền cho phép; chặn javascript:, //, trang lạ", () => {
    expect(hrefOk("/kien-thuc/mu-bao-hiem")).toBe(true);
    expect(hrefOk("https://vbpl.vn/x")).toBe(true);
    expect(hrefOk("https://thuvienphapluat.vbpl.vn")).toBe(true);
    expect(hrefOk("javascript:alert(1)")).toBe(false);
    expect(hrefOk("//lua-dao.example")).toBe(false);
    expect(hrefOk("https://vbpl.vn.lua-dao.example")).toBe(false);
    expect(hrefOk("http://vbpl.vn")).toBe(false);
  });
  it("mã YouTube", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://vimeo.com/1")).toBeNull();
  });
  it("ảnh trong bài, chữ, số chữ", () => {
    const b = [
      { type: "paragraph", content: [{ type: "text", text: "Xin chào các bạn" }] },
      { type: "activityImage", attrs: { mediaId: "a" } },
      { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "một" }] }] }] },
    ];
    expect(docMediaIds(b)).toEqual(["a"]);
    expect(docText(b)).toBe("Xin chào các bạn một");
    expect(wordCount(b)).toBe(5);
  });
});
