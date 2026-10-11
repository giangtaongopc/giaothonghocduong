// Làm sạch media trước khi vào kho (Edge Function contest-media): xoá EXIF/GPS, chú thích; chặn SVG có script /
// liên kết ngoài; vô hiệu hoá khối metadata của MP4. Tệp mẫu dựng bằng tay (đúng cấu trúc, không cần là ảnh xem được).
import { describe, expect, it } from "vitest";
import { LIMITS, imageSize, neutralizeMp4, sanitizeMedia, sanitizeSvg, sniff, stripJpeg, stripPng, stripWebp } from "../functions/_shared/mediaSanitize.ts";

const enc = (s: string) => new TextEncoder().encode(s);
const bytes = (...parts: (number[] | Uint8Array | string)[]) => {
  const arrs = parts.map((p) => (typeof p === "string" ? enc(p) : p instanceof Uint8Array ? p : Uint8Array.from(p)));
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const a of arrs) {
    out.set(a, at);
    at += a.length;
  }
  return out;
};
const has = (b: Uint8Array, s: string) => Buffer.from(b).includes(Buffer.from(s, "utf8"));
const be16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const be32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const le32 = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff];
const le24 = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff];

function jpegSeg(marker: number, payload: Uint8Array | string): Uint8Array {
  const p = typeof payload === "string" ? enc(payload) : payload;
  return bytes([0xff, marker, ...be16(p.length + 2)], p);
}

function sampleJpeg(): Uint8Array {
  return bytes(
    [0xff, 0xd8],
    jpegSeg(0xe0, bytes("JFIF\0", [1, 1, 0, 0, 1, 0, 1, 0, 0])),
    jpegSeg(0xe1, "Exif\0\0GPS-SECRET-10.7769,106.7009"),
    jpegSeg(0xe1, "http://ns.adobe.com/xap/1.0/\0<x:xmpmeta>XMP-SECRET</x:xmpmeta>"),
    jpegSeg(0xfe, "COMMENT-SECRET"),
    jpegSeg(0xe2, bytes("ICC_PROFILE\0", [1, 1])),
    jpegSeg(0xed, "Photoshop 3.0\0IPTC-SECRET"),
    jpegSeg(0xdb, bytes([0, 1, 2])),
    jpegSeg(0xc0, bytes([8, ...be16(100), ...be16(200), 1, 1, 0x11, 0])),
    [0xff, 0xda, 0, 8, 1, 1, 0, 0, 0x3f, 0],
    [0x12, 0x34, 0xff, 0x00, 0x56],
    [0xff, 0xd9],
  );
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return (d: Uint8Array) => {
    let c = 0xffffffff;
    for (const x of d) c = t[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
})();
function pngChunk(type: string, data: Uint8Array | string): Uint8Array {
  const d = typeof data === "string" ? enc(data) : data;
  const td = bytes(type, d);
  return bytes(be32(d.length), td, be32(CRC(td)));
}
function samplePng(): Uint8Array {
  return bytes(
    "\x89PNG\r\n\x1a\n".split("").map((c) => c.charCodeAt(0)),
    pngChunk("IHDR", bytes(be32(3), be32(2), [8, 6, 0, 0, 0])),
    pngChunk("tEXt", "Comment\0PNG-TEXT-SECRET"),
    pngChunk("eXIf", "GPS-SECRET"),
    pngChunk("iTXt", "XML:com.adobe.xmp\0\0\0\0\0XMP-SECRET"),
    pngChunk("tIME", bytes([7, 234, 10, 12, 1, 2, 3])),
    pngChunk("IDAT", bytes([0x78, 0x9c, 1, 2, 3])),
    pngChunk("IEND", new Uint8Array()),
  );
}

function webpChunk(type: string, data: Uint8Array | string): Uint8Array {
  const d = typeof data === "string" ? enc(data) : data;
  return bytes(type, le32(d.length), d, d.length % 2 ? [0] : []);
}
function sampleWebp(): Uint8Array {
  const body = bytes(
    "WEBP",
    webpChunk("VP8X", bytes([0x10 | 0x08 | 0x04, 0, 0, 0, ...le24(99), ...le24(49)])),
    webpChunk("VP8L", bytes([0x2f, ...le32((99 & 0x3fff) | ((49 & 0x3fff) << 14))])),
    webpChunk("EXIF", "GPS-SECRET!"), // độ dài lẻ → có byte đệm
    webpChunk("XMP ", "<x:xmpmeta>XMP-SECRET</x:xmpmeta>"),
  );
  return bytes("RIFF", le32(body.length), body);
}

/** Hộp MP4: tên 4 byte Latin-1 (vd. "©xyz" = 0xA9 x y z – hộp toạ độ GPS của điện thoại). */
function box(type: string, ...content: (Uint8Array | number[])[]): Uint8Array {
  const c = bytes(...content);
  return bytes(be32(c.length + 8), [...type].map((ch) => ch.charCodeAt(0)), c);
}
function sampleMp4(): Uint8Array {
  const mvhd = box("mvhd", [0, 0, 0, 0], be32(0), be32(0), be32(1000), be32(6500), new Uint8Array(80));
  const udta = box("udta", box("©xyz", enc("+10.7769+106.7009/")));
  const trak = box("trak", box("tkhd", new Uint8Array(84)), box("meta", enc("TRACK-META-SECRET")));
  const moov = box("moov", mvhd, udta, trak);
  return bytes(box("ftyp", enc("isom"), be32(512), enc("isomiso2")), moov, box("uuid", enc("XMP-UUID-SECRET")), box("mdat", [1, 2, 3, 4]));
}

describe("nhận biết loại tệp bằng nội dung (không tin tên tệp)", () => {
  it("đúng loại", () => {
    expect(sniff(sampleJpeg())?.mime).toBe("image/jpeg");
    expect(sniff(samplePng())?.mime).toBe("image/png");
    expect(sniff(sampleWebp())?.mime).toBe("image/webp");
    expect(sniff(sampleMp4())?.mime).toBe("video/mp4");
    expect(sniff(bytes([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01], "\x42\x82\x84webm"))?.mime).toBe("video/webm");
    expect(sniff(enc('\uFEFF<?xml version="1.0"?>\n<!-- Inkscape -->\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'))?.mime).toBe("image/svg+xml");
    expect(sniff(enc('<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "x.dtd"><svg></svg>'))?.mime).toBe("image/svg+xml");
  });
  it("tệp lạ / HTML giả SVG / tệp chạy được → không nhận", () => {
    expect(sanitizeMedia(enc("<html><svg></svg></html>"))).toEqual({ ok: false, reason: "unsupported_type" });
    expect(sanitizeMedia(bytes([0x4d, 0x5a, 0x90, 0]))).toEqual({ ok: false, reason: "unsupported_type" });
    expect(sanitizeMedia(enc("%PDF-1.7"))).toEqual({ ok: false, reason: "unsupported_type" });
    expect(sanitizeMedia(new Uint8Array())).toEqual({ ok: false, reason: "unsupported_type" });
  });
});

describe("ảnh: xoá EXIF / GPS / XMP / chú thích", () => {
  it("JPEG", () => {
    const src = sampleJpeg();
    expect(has(src, "GPS-SECRET")).toBe(true);
    const out = stripJpeg(src);
    for (const s of ["Exif", "GPS-SECRET", "XMP-SECRET", "COMMENT-SECRET", "IPTC-SECRET"]) expect(has(out, s), s).toBe(false);
    expect(has(out, "JFIF")).toBe(true);
    expect(has(out, "ICC_PROFILE")).toBe(true);
    expect(imageSize("image/jpeg", out)).toEqual({ width: 200, height: 100 });
    expect(out.subarray(-2)).toEqual(Uint8Array.from([0xff, 0xd9]));
    const r = sanitizeMedia(src);
    expect(r).toMatchObject({ ok: true, kind: "image", mime: "image/jpeg", ext: "jpg", width: 200, height: 100 });
  });

  it("JPEG hỏng cấu trúc → từ chối", () => {
    const bad = sampleJpeg().slice(0, 40);
    bad[30] = 0x00;
    expect(sanitizeMedia(bad)).toMatchObject({ ok: false });
  });

  it("PNG", () => {
    const out = stripPng(samplePng());
    for (const s of ["PNG-TEXT-SECRET", "GPS-SECRET", "XMP-SECRET", "tIME", "tEXt", "eXIf"]) expect(has(out, s), s).toBe(false);
    for (const s of ["IHDR", "IDAT", "IEND"]) expect(has(out, s), s).toBe(true);
    expect(sanitizeMedia(samplePng())).toMatchObject({ ok: true, mime: "image/png", width: 3, height: 2 });
  });

  it("WebP: bỏ khối EXIF / XMP, tắt cờ trong VP8X, kích thước RIFF đúng", () => {
    const out = stripWebp(sampleWebp());
    expect(has(out, "GPS-SECRET")).toBe(false);
    expect(has(out, "XMP-SECRET")).toBe(false);
    const view = new DataView(out.buffer, out.byteOffset);
    expect(view.getUint32(4, true)).toBe(out.length - 8);
    expect(out[20]).toBe(0x10); // chỉ còn cờ alpha
    expect(imageSize("image/webp", out)).toEqual({ width: 100, height: 50 });
    expect(sanitizeMedia(sampleWebp())).toMatchObject({ ok: true, mime: "image/webp", width: 100, height: 50 });
  });

  it("giới hạn dung lượng và kích thước", () => {
    const big = new Uint8Array(LIMITS.image + 1);
    big.set(samplePng());
    expect(sanitizeMedia(big)).toEqual({ ok: false, reason: "too_large" });
    const huge = samplePng();
    huge.set(be32(5000), 16);
    expect(sanitizeMedia(huge)).toEqual({ ok: false, reason: "image_too_big" });
  });
});

describe("SVG", () => {
  const ok = `<?xml version="1.0"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<!-- Biển P.102 Cấm đi ngược chiều -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="x" inkscape:label="Cấm đi ngược chiều" sodipodi:docname="p102.svg" viewBox="0 0 100 100" aria-label="Cấm đi ngược chiều" data-name="P.102">
  <title>Cấm đi ngược chiều</title>
  <desc>Biển cấm</desc>
  <metadata><rdf:RDF>tác giả</rdf:RDF></metadata>
  <sodipodi:namedview pagecolor="#fff"/>
  <defs><linearGradient id="g"><stop offset="0" stop-color="#e00"/></linearGradient></defs>
  <circle cx="50" cy="50" r="48" fill="url(#g)"/>
  <use xlink:href="#g"/>
  <text x="50" y="55" font-family="Arial">50</text>
</svg>`;

  it("SVG hợp lệ: bỏ chú thích, tiêu đề, mô tả, metadata, thuộc tính tên – không còn chữ nào lộ tên biển", () => {
    const r = sanitizeSvg(ok);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (const s of ["Cấm đi ngược chiều", "Biển cấm", "tác giả", "P.102", "inkscape:label", "sodipodi", "aria-label", "data-name", "<!--", "DOCTYPE"]) {
      expect(r.svg.includes(s), s).toBe(false);
    }
    for (const s of ['fill="url(#g)"', 'xlink:href="#g"', ">50</text>"]) expect(r.svg.includes(s), s).toBe(true);
    expect(sanitizeMedia(enc(ok))).toMatchObject({ ok: true, mime: "image/svg+xml", ext: "svg" });
  });

  const bad: [string, string][] = [
    ['<svg><script>alert(1)</script></svg>', "svg_element"],
    ['<svg><scr<!-- x -->ipt>alert(1)</script></svg>', "svg_element"],
    ['<svg onload="alert(1)"></svg>', "svg_event"],
    ['<svg><a href="javascript:alert(1)"><text>x</text></a></svg>', "svg_scheme"],
    ['<svg><a xlink:href="https://evil.example/"><text>x</text></a></svg>', "svg_external_link"],
    ['<svg><use href="https://evil.example/x.svg#a"/></svg>', "svg_external_link"],
    ['<svg><rect style="fill:url(https://evil.example/t)"/></svg>', "svg_external_url"],
    ['<svg><style>@import "https://evil.example/x.css";</style></svg>', "svg_css"],
    ['<svg><foreignObject><div>x</div></foreignObject></svg>', "svg_element"],
    ['<svg><image href="#a"/></svg>', "svg_element"],
    ['<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg>&x;</svg>', "svg_doctype"],
    ['<?xml-stylesheet href="https://evil.example/x.css"?><svg></svg>', "svg_stylesheet"],
    ['<svg><a><animate attributeName="href" values="#a"/></a></svg>', "svg_animate_href"],
    ['<svg><rect fill="url(data:image/png;base64,AAAA)"/></svg>', "svg_scheme"],
  ];
  for (const [svg, reason] of bad) {
    it(`từ chối: ${svg.slice(0, 50)}`, () => {
      expect(sanitizeSvg(svg)).toEqual({ ok: false, reason });
    });
  }

  it("chữ thường như 'metadata:' trong nội dung không bị bắt nhầm", () => {
    expect(sanitizeSvg("<svg><text>Ghi chú metadata: không</text></svg>").ok).toBe(true);
  });

  it("SVG quá 300 KB / sai mã hoá chữ → từ chối", () => {
    expect(sanitizeMedia(enc(`<svg>${" ".repeat(LIMITS.svg)}</svg>`))).toEqual({ ok: false, reason: "too_large" });
    expect(sanitizeMedia(bytes("<svg>", [0xff, 0xfe, 0xfd], "</svg>"))).toEqual({ ok: false, reason: "svg_encoding" });
  });
});

describe("MP4: vô hiệu hoá khối metadata (toạ độ GPS của điện thoại), giữ nguyên vị trí dữ liệu phim", () => {
  it("udta / meta / uuid đổi thành free, xoá trắng; cùng độ dài; đọc được thời lượng", () => {
    const src = sampleMp4();
    expect(has(src, "+10.7769")).toBe(true);
    const { bytes: out, durationMs } = neutralizeMp4(src);
    expect(out.length).toBe(src.length);
    for (const s of ["+10.7769", "TRACK-META-SECRET", "XMP-UUID-SECRET", "udta"]) expect(has(out, s), s).toBe(false);
    expect(has(out, "free")).toBe(true);
    expect(has(out, "mdat")).toBe(true);
    expect(durationMs).toBe(6500);
    expect(has(src, "+10.7769")).toBe(true); // không sửa tệp gốc
    expect(sanitizeMedia(src)).toMatchObject({ ok: true, kind: "video", mime: "video/mp4", duration_ms: 6500 });
  });

  it("MP4 không có moov / khối khai sai kích thước → từ chối", () => {
    expect(sanitizeMedia(bytes(box("ftyp", enc("isom"), be32(0)), box("mdat", [1, 2])))).toEqual({ ok: false, reason: "mp4_no_moov" });
    const broken = sampleMp4();
    broken.set(be32(99999), 24); // kích thước hộp moov (ngay sau ftyp 24 byte) lớn hơn cả tệp
    expect(sanitizeMedia(broken)).toEqual({ ok: false, reason: "mp4_structure" });
  });

  it("video quá 4 MB → từ chối", () => {
    const big = new Uint8Array(LIMITS.video + 1);
    big.set(sampleMp4());
    expect(sanitizeMedia(big)).toEqual({ ok: false, reason: "too_large" });
  });
});
