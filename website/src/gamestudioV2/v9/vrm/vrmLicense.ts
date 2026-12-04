/**
 * Kiểm giấy phép riêng của từng mô hình VRM (đọc metadata trong tệp – VRM 1.0 `VRMC_vrm.meta`, VRM 0.x `VRM.meta`).
 * Yêu cầu của dự án Giao thông học đường (web công khai, dự thi, có thể có tài trợ):
 *  - người khác được dùng avatar (everyone),
 *  - được SỬA (tối ưu lưới / texture, đổi màu đồng phục) và PHÂN PHỐI LẠI (tệp đặt trên web),
 *  - mục đích thương mại: tốt nhất cho phép; "phi lợi nhuận cá nhân" → CẦN chủ dự án xác nhận,
 *  - ghi công nếu tác giả yêu cầu (dự án vẫn dùng được – phải ghi ở /nguon).
 * Kết quả chỉ là ĐỀ XUẤT dựa trên metadata; điều khoản riêng (otherLicenseUrl) phải người đọc.
 */
export type LicenseVerdict = "dung-duoc" | "can-xac-nhan" | "khong-dung";

export interface LicenseReport {
  verdict: LicenseVerdict;
  reasons: string[];
  credit: string | null;
  licenseUrl: string | null;
  version: "1.0" | "0.x" | "?";
}

type Meta = Record<string, unknown>;

const CC_REDIST = ["CC0", "CC_BY", "CC_BY_SA", "CC_BY_NC", "CC_BY_NC_SA"];

export function evaluateVrmLicense(meta: Meta | null | undefined): LicenseReport {
  if (!meta) return { verdict: "khong-dung", reasons: ["Tệp không có metadata giấy phép."], credit: null, licenseUrl: null, version: "?" };
  const bad: string[] = [];
  const ask: string[] = [];
  const ok: string[] = [];
  let credit: string | null = null;
  if (meta.metaVersion === "1" || "avatarPermission" in meta) {
    const authors = Array.isArray(meta.authors) ? (meta.authors as string[]).join(", ") : "";
    if (meta.avatarPermission === "everyone") ok.push("Cho mọi người dùng avatar.");
    else bad.push(`Chỉ cho phép: ${String(meta.avatarPermission)} – không phải mọi người.`);
    const cu = meta.commercialUsage;
    if (cu === "corporation" || cu === "personalProfit") ok.push(`Thương mại: ${cu}.`);
    else ask.push("Chỉ cho phép phi lợi nhuận cá nhân – cần chủ dự án xác nhận dự án thuộc diện này.");
    const mod = meta.modification;
    if (mod === "allowModificationRedistribution") ok.push("Cho sửa và phân phối lại bản sửa.");
    else if (mod === "allowModification") ask.push("Cho sửa nhưng không phân phối lại bản sửa – không đặt bản đã tối ưu lên web được.");
    else bad.push("Không cho sửa (không tối ưu / đổi màu đồng phục được).");
    if (meta.allowRedistribution === true) ok.push("Cho phân phối lại.");
    else bad.push("Không cho phân phối lại – không đặt tệp lên web công khai được.");
    if (meta.allowAntisocialOrHateUsage === true) ok.push("(Có cho phép nội dung phản xã hội – dự án không dùng.)");
    if (meta.creditNotation === "required") credit = authors || "Tác giả trong tệp";
    if (meta.otherLicenseUrl) ask.push(`Có điều khoản riêng: ${String(meta.otherLicenseUrl)} – phải đọc.`);
    return finish(bad, ask, ok, credit, String(meta.licenseUrl ?? "https://vrm.dev/licenses/1.0/"), "1.0");
  }
  // VRM 0.x
  const author = String(meta.author ?? "");
  if (meta.allowedUserName === "Everyone") ok.push("Cho mọi người dùng avatar.");
  else bad.push(`Chỉ cho phép: ${String(meta.allowedUserName)}.`);
  if (meta.commercialUssageName === "Allow") ok.push("Cho phép thương mại.");
  else ask.push("Không cho phép thương mại – cần chủ dự án xác nhận dự án phi lợi nhuận.");
  const lic = String(meta.licenseName ?? "");
  if (CC_REDIST.includes(lic)) {
    ok.push(`Giấy phép ${lic}.`);
    if (lic !== "CC0") credit = author || "Tác giả trong tệp";
    if (lic.includes("NC")) ask.push("Giấy phép phi thương mại (NC).");
  } else if (lic === "Redistribution_Prohibited") bad.push("Cấm phân phối lại.");
  else ask.push(`Giấy phép "${lic || "Other"}" – phải đọc điều khoản: ${String(meta.otherLicenseUrl ?? "—")}.`);
  return finish(bad, ask, ok, credit, String(meta.otherLicenseUrl ?? lic), "0.x");
}

function finish(bad: string[], ask: string[], ok: string[], credit: string | null, licenseUrl: string, version: "1.0" | "0.x"): LicenseReport {
  const verdict: LicenseVerdict = bad.length ? "khong-dung" : ask.length ? "can-xac-nhan" : "dung-duoc";
  if (credit) ok.push(`Phải ghi công: ${credit} (trang /nguon).`);
  return { verdict, reasons: [...bad, ...ask, ...ok], credit, licenseUrl, version };
}

export const VERDICT_LABEL: Readonly<Record<LicenseVerdict, string>> = {
  "dung-duoc": "Dùng được cho dự án",
  "can-xac-nhan": "Cần chủ dự án xác nhận",
  "khong-dung": "Không dùng được",
};
