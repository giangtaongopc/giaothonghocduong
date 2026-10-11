// Kiểm tra + làm sạch tệp media trước khi lưu vào kho (đặc tả mục 11.9). TypeScript thuần, không dùng API riêng
// của Deno → Edge Function contest-media dùng được và test bằng Vitest được (supabase/tests/mediaSanitize.test.ts).
//
// SECURITY:
// - Loại tệp nhận biết bằng NỘI DUNG (chữ ký đầu tệp), không tin tên tệp / Content-Type do máy người dùng gửi.
// - Ảnh JPEG / PNG / WebP: xoá EXIF (có thể chứa toạ độ GPS, tên máy), XMP, chú thích chữ.
// - SVG: từ chối script, sự kiện on…, liên kết ra ngoài, DOCTYPE/ENTITY, foreignObject, ảnh nhúng; xoá chú thích,
//   <title>/<desc>/<metadata> (trình duyệt hiện <title> thành chữ nổi khi rê chuột → có thể lộ tên biển = đáp án).
// - MP4: khối udta / meta (có thể chứa toạ độ GPS của điện thoại) đổi thành khối "free" cùng kích thước
//   (không làm lệch vị trí dữ liệu phim) và xoá trắng nội dung.
// - WebM (clip xuất từ engine 3D của dự án): chỉ kiểm tra chữ ký tệp.

export const LIMITS = {
  image: 2 * 1024 * 1024,
  svg: 300 * 1024,
  /** Video nén 480p, mục tiêu ≤ ~3 MB/clip; chặn cứng 4 MB (khớp contest_media_problems). */
  video: 4 * 1024 * 1024,
  dimension: 4096,
};
export const MAX_UPLOAD_BYTES = LIMITS.video;

export type MediaKind = "image" | "video";
export type MediaMime = "image/svg+xml" | "image/png" | "image/jpeg" | "image/webp" | "video/mp4" | "video/webm";

export interface Sniffed {
  kind: MediaKind;
  mime: MediaMime;
  ext: string;
}

export type SanitizeResult =
  | { ok: true; kind: MediaKind; mime: MediaMime; ext: string; bytes: Uint8Array; width?: number; height?: number; duration_ms?: number }
  | { ok: false; reason: string };

const ascii = (b: Uint8Array, from: number, len: number) => String.fromCharCode(...b.subarray(from, from + len));
const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const u32le = (b: Uint8Array, i: number) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Nhận biết loại tệp
// ---------------------------------------------------------------------------------------------------------------
export function sniff(b: Uint8Array): Sniffed | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: "image", mime: "image/jpeg", ext: "jpg" };
  if (b.length >= 8 && ascii(b, 0, 8) === "\x89PNG\r\n\x1a\n") return { kind: "image", mime: "image/png", ext: "png" };
  if (b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return { kind: "image", mime: "image/webp", ext: "webp" };
  if (b.length >= 12 && ascii(b, 4, 4) === "ftyp") return { kind: "video", mime: "video/mp4", ext: "mp4" };
  if (b.length >= 4 && u32be(b, 0) === 0x1a45dfa3 && ascii(b, 0, Math.min(b.length, 64)).includes("webm")) {
    return { kind: "video", mime: "video/webm", ext: "webm" };
  }
  const head = new TextDecoder("utf-8", { fatal: false }).decode(b.subarray(0, 1024)).replace(/^\uFEFF/, "").trimStart();
  if (/^(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*|<!doctype[^>]*>\s*)*<svg[\s>]/i.test(head)) return { kind: "image", mime: "image/svg+xml", ext: "svg" };
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// JPEG: giữ bảng lượng tử / Huffman / khung ảnh, APP0 (JFIF), APP2 ICC_PROFILE, APP14 (Adobe – màu CMYK);
// bỏ APP1 (EXIF, XMP), các APP khác, COM (chú thích)
// ---------------------------------------------------------------------------------------------------------------
export function stripJpeg(b: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) throw new Error("jpeg_structure");
    let m = i + 1;
    while (m < b.length && b[m] === 0xff) m++; // byte đệm 0xFF
    const marker = b[m];
    if (marker === 0xd9) return concat([...parts, b.subarray(i, m + 1)]); // EOI
    if (marker === 0xda) return concat([...parts, b.subarray(i)]); // SOS: phần còn lại là dữ liệu ảnh
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      parts.push(b.subarray(i, m + 1));
      i = m + 1;
      continue;
    }
    const len = u16be(b, m + 1);
    const end = m + 1 + len;
    if (len < 2 || end > b.length) throw new Error("jpeg_structure");
    const isApp = marker >= 0xe0 && marker <= 0xef;
    const keep =
      !isApp && marker !== 0xfe
        ? true
        : marker === 0xe0 || marker === 0xee || (marker === 0xe2 && ascii(b, m + 3, 12) === "ICC_PROFILE\0");
    if (keep) parts.push(b.subarray(i, end));
    i = end;
  }
  throw new Error("jpeg_structure");
}

// ---------------------------------------------------------------------------------------------------------------
// PNG: chỉ giữ các khối cần để vẽ ảnh (kể cả ảnh động APNG); bỏ tEXt, zTXt, iTXt, eXIf, tIME…
// ---------------------------------------------------------------------------------------------------------------
const PNG_KEEP = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "iCCP", "sBIT", "pHYs", "bKGD", "acTL", "fcTL", "fdAT"]);

export function stripPng(b: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= b.length) {
    const len = u32be(b, i);
    const type = ascii(b, i + 4, 4);
    const end = i + 12 + len;
    if (end > b.length) throw new Error("png_structure");
    if (PNG_KEEP.has(type)) parts.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") return concat(parts);
  }
  throw new Error("png_structure");
}

// ---------------------------------------------------------------------------------------------------------------
// WebP: bỏ khối EXIF và "XMP ", tắt cờ tương ứng trong VP8X, tính lại kích thước RIFF
// ---------------------------------------------------------------------------------------------------------------
export function stripWebp(b: Uint8Array): Uint8Array {
  const chunks: Uint8Array[] = [];
  let i = 12;
  while (i + 8 <= b.length) {
    const type = ascii(b, i, 4);
    const len = u32le(b, i + 4);
    const end = i + 8 + len + (len & 1);
    if (i + 8 + len > b.length) throw new Error("webp_structure");
    if (type !== "EXIF" && type !== "XMP ") {
      const chunk = b.slice(i, Math.min(end, b.length));
      if (type === "VP8X") chunk[8] &= ~(0x08 | 0x04); // cờ EXIF, XMP
      chunks.push(chunk);
    }
    i = end;
  }
  const body = concat(chunks);
  const out = new Uint8Array(12 + body.length);
  out.set(b.subarray(0, 12));
  out.set(body, 12);
  const size = out.length - 8;
  out[4] = size & 0xff;
  out[5] = (size >>> 8) & 0xff;
  out[6] = (size >>> 16) & 0xff;
  out[7] = (size >>> 24) & 0xff;
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// SVG
// ---------------------------------------------------------------------------------------------------------------
const SVG_FORBIDDEN: [RegExp, string][] = [
  [/<!doctype|<!entity/i, "svg_doctype"],
  [/<\?xml-stylesheet/i, "svg_stylesheet"],
  [/<\s*(script|foreignobject|iframe|embed|object|audio|video|image|feimage|handler|listener)\b/i, "svg_element"],
  [/\son[a-z]+\s*=/i, "svg_event"],
  [/\b(?:javascript|vbscript|data)\s*:/i, "svg_scheme"],
  [/\b(?:xlink:)?href\s*=\s*(["'])\s*(?!#)/i, "svg_external_link"],
  [/url\(\s*(["']?)\s*(?!#)/i, "svg_external_url"],
  [/@import|expression\s*\(/i, "svg_css"],
  [/attributename\s*=\s*(["'])\s*(?:xlink:)?href/i, "svg_animate_href"],
];

export function sanitizeSvg(text: string): { ok: true; svg: string } | { ok: false; reason: string } {
  let s = text.replace(/^\uFEFF/, "");
  // Bỏ chú thích trước khi kiểm tra (chặn kiểu "<scr<!-- -->ipt>"); bỏ DOCTYPE thường gặp của Illustrator
  // (chỉ tham chiếu DTD, không có phần khai báo [...] – có khai báo ENTITY thì vẫn bị chặn ở dưới)
  s = s.replace(/<!--[\s\S]*?-->/g, "").replace(/<!doctype\s+svg\b[^[>]*>/gi, "");
  if (!/<svg[\s>]/i.test(s)) return { ok: false, reason: "svg_not_svg" };
  for (const [re, reason] of SVG_FORBIDDEN) if (re.test(s)) return { ok: false, reason };
  s = s
    .replace(/<(title|desc|metadata|sodipodi:namedview)\b[^>]*\/>/gi, "")
    .replace(/<(title|desc|metadata|sodipodi:namedview)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\s(?:inkscape|sodipodi):[\w-]+\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/\s(?:aria-label|data-[\w-]+)\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/\n\s*\n/g, "\n");
  // Kiểm tra lại sau khi cắt (không để phần cắt ghép thành thẻ cấm)
  for (const [re, reason] of SVG_FORBIDDEN) if (re.test(s)) return { ok: false, reason };
  return { ok: true, svg: s };
}

// ---------------------------------------------------------------------------------------------------------------
// MP4
// ---------------------------------------------------------------------------------------------------------------
const MP4_CONTAINERS = new Set(["moov", "trak", "mdia", "minf", "stbl", "edts", "dinf", "mvex"]);
const MP4_NEUTRALIZE = new Set(["udta", "meta", "uuid", "XMP_"]);

interface Mp4Info {
  durationMs?: number;
  hasMoov: boolean;
}

function walkMp4(b: Uint8Array, from: number, to: number, depth: number, info: Mp4Info): void {
  let i = from;
  while (i + 8 <= to) {
    let size = u32be(b, i);
    const type = ascii(b, i + 4, 4);
    let header = 8;
    if (size === 1) {
      if (i + 16 > to) throw new Error("mp4_structure");
      const hi = u32be(b, i + 8);
      if (hi !== 0) throw new Error("mp4_too_large");
      size = u32be(b, i + 12);
      header = 16;
    } else if (size === 0) {
      size = to - i;
    }
    if (size < header || i + size > to) throw new Error("mp4_structure");
    if (type === "moov") info.hasMoov = true;
    if (MP4_NEUTRALIZE.has(type)) {
      b.set([0x66, 0x72, 0x65, 0x65], i + 4); // "free"
      b.fill(0, i + header, i + size);
    } else if (type === "mvhd" && depth >= 1) {
      const v = b[i + header];
      const ts = v === 1 ? u32be(b, i + header + 20) : u32be(b, i + header + 12);
      const dur = v === 1 ? u32be(b, i + header + 24) * 2 ** 32 + u32be(b, i + header + 28) : u32be(b, i + header + 16);
      if (ts > 0) info.durationMs = Math.round((dur * 1000) / ts);
    } else if (MP4_CONTAINERS.has(type) && depth < 8) {
      walkMp4(b, i + header, i + size, depth + 1, info);
    }
    i += size;
  }
}

export function neutralizeMp4(input: Uint8Array): { bytes: Uint8Array; durationMs?: number } {
  const b = input.slice();
  const info: Mp4Info = { hasMoov: false };
  walkMp4(b, 0, b.length, 0, info);
  if (!info.hasMoov) throw new Error("mp4_no_moov");
  return { bytes: b, durationMs: info.durationMs };
}

// ---------------------------------------------------------------------------------------------------------------
// Kích thước ảnh
// ---------------------------------------------------------------------------------------------------------------
export function imageSize(mime: MediaMime, b: Uint8Array): { width: number; height: number } | null {
  if (mime === "image/png" && b.length >= 24) return { width: u32be(b, 16), height: u32be(b, 20) };
  if (mime === "image/jpeg") {
    let i = 2;
    while (i + 9 < b.length && b[i] === 0xff) {
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: u16be(b, i + 5), width: u16be(b, i + 7) };
      if (m === 0xda) return null;
      i += 2 + u16be(b, i + 2);
    }
    return null;
  }
  if (mime === "image/webp" && b.length >= 30) {
    const type = ascii(b, 12, 4);
    const d = 20;
    if (type === "VP8X") return { width: 1 + (b[d + 4] | (b[d + 5] << 8) | (b[d + 6] << 16)), height: 1 + (b[d + 7] | (b[d + 8] << 8) | (b[d + 9] << 16)) };
    if (type === "VP8 ") return { width: (b[d + 6] | (b[d + 7] << 8)) & 0x3fff, height: (b[d + 8] | (b[d + 9] << 8)) & 0x3fff };
    if (type === "VP8L") {
      const bits = u32le(b, d + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Một hàm cho Edge Function: nhận biết → giới hạn dung lượng → làm sạch → kích thước / thời lượng
// ---------------------------------------------------------------------------------------------------------------
export function sanitizeMedia(input: Uint8Array): SanitizeResult {
  const t = sniff(input);
  if (!t) return { ok: false, reason: "unsupported_type" };
  const limit = t.mime === "image/svg+xml" ? LIMITS.svg : t.kind === "video" ? LIMITS.video : LIMITS.image;
  if (input.length === 0 || input.length > limit) return { ok: false, reason: "too_large" };
  try {
    if (t.mime === "image/svg+xml") {
      let text: string;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(input);
      } catch {
        return { ok: false, reason: "svg_encoding" };
      }
      const r = sanitizeSvg(text);
      if (!r.ok) return r;
      return { ok: true, ...t, bytes: new TextEncoder().encode(r.svg) };
    }
    if (t.mime === "video/mp4") {
      const r = neutralizeMp4(input);
      return { ok: true, ...t, bytes: r.bytes, duration_ms: r.durationMs };
    }
    if (t.mime === "video/webm") return { ok: true, ...t, bytes: input.slice() };
    const bytes = t.mime === "image/jpeg" ? stripJpeg(input) : t.mime === "image/png" ? stripPng(input) : stripWebp(input);
    const size = imageSize(t.mime, bytes);
    if (!size || size.width < 1 || size.height < 1) return { ok: false, reason: "image_size_unknown" };
    if (size.width > LIMITS.dimension || size.height > LIMITS.dimension) return { ok: false, reason: "image_too_big" };
    return { ok: true, ...t, bytes, ...size };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "invalid_file" };
  }
}
