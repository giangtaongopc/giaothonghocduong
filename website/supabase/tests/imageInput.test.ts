import { describe, expect, it } from "vitest";
import { checkImage, decodeBase64, IMAGE_MAX_BYTES, sniffImage } from "../functions/_shared/imageInput.ts";

const b64 = (bytes: number[]) => Buffer.from(bytes).toString("base64");
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0];
const WEBP = [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP"), 0];

describe("kiểm ảnh gửi kèm tình huống", () => {
  it("nhận đúng 3 loại theo chữ ký đầu tệp", () => {
    expect(sniffImage(new Uint8Array(JPEG))).toBe("image/jpeg");
    expect(sniffImage(new Uint8Array(PNG))).toBe("image/png");
    expect(sniffImage(new Uint8Array(WEBP))).toBe("image/webp");
    expect(sniffImage(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBeNull(); // GIF
    expect(checkImage({ mime: "image/jpeg", data: b64(JPEG) })).toEqual({ mime: "image/jpeg", data: b64(JPEG) });
  });
  it("mime khai báo phải khớp nội dung; base64 sai bị từ chối", () => {
    expect(checkImage({ mime: "image/png", data: b64(JPEG) })).toEqual({ error: "image_invalid" });
    expect(checkImage({ mime: "image/jpeg", data: b64([...Buffer.from("<svg onload=alert(1)>")]) })).toEqual({ error: "image_invalid" });
    expect(checkImage({ mime: "image/jpeg", data: "@@@@" })).toEqual({ error: "image_invalid" });
    expect(decodeBase64("abc")).toBeNull();
  });
  it("quá dung lượng bị từ chối", () => {
    const big = Buffer.alloc(IMAGE_MAX_BYTES + 10);
    big.set(JPEG);
    expect(checkImage({ mime: "image/jpeg", data: big.toString("base64") })).toEqual({ error: "image_too_big" });
  });
});
