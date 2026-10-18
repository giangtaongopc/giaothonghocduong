// Kiểm tra bản ghi DNS cho email của tên miền (GĐ-B): gửi thư qua Resend (DKIM + SPF/MX ở tên miền con "send"),
// DMARC, nhận thư (máy chủ mail riêng hoặc Cloudflare Email Routing). Hàm thuần – test bằng Vitest; script check_email_dns.ts gọi DNS thật.

export interface DnsSnapshot {
  dkim: string[]; // TXT resend._domainkey.<domain>
  sendMx: string[]; // MX send.<domain>
  sendTxt: string[]; // TXT send.<domain>
  dmarc: string[]; // TXT _dmarc.<domain>
  rootMx: string[]; // MX <domain>
  rootTxt: string[]; // TXT <domain>
}

export interface Check {
  name: string;
  ok: boolean;
  /** Bắt buộc để thư không vào spam (DKIM, SPF gửi, DMARC); còn lại: nhận thư. */
  required: boolean;
  detail: string;
}

const spf = (txt: string[]) => txt.filter((t) => /^v=spf1\b/i.test(t.trim()));

export function evaluate(d: DnsSnapshot, contact: string): Check[] {
  const dmarc = d.dmarc.filter((t) => /^v=DMARC1\b/i.test(t.trim()));
  const policy = /\bp=(none|quarantine|reject)\b/i.exec(dmarc[0] ?? "")?.[1]?.toLowerCase();
  const rootSpf = spf(d.rootTxt);
  const sendSpf = spf(d.sendTxt);
  return [
    {
      name: "DKIM (resend._domainkey)",
      ok: d.dkim.some((t) => /\bp=[A-Za-z0-9+/=]{100,}/.test(t.replace(/\s/g, ""))),
      required: true,
      detail: d.dkim.length ? "có khoá" : "chưa có bản ghi TXT resend._domainkey",
    },
    {
      name: "MX gửi (send)",
      // Resend kiểu cũ: MX feedback-smtp.<vùng>.amazonses.com; kiểu mới: CNAME send → send.forge.rmta.net (MX feedback.forge.rmta.net)
      ok: d.sendMx.some((m) => /(feedback-smtp\.[a-z0-9-]+\.amazonses\.com|\.rmta\.net)\.?$/i.test(m)),
      required: true,
      detail: d.sendMx.join(", ") || "chưa có bản ghi MX send",
    },
    {
      name: "SPF gửi (send)",
      ok: sendSpf.length === 1 && /include:amazonses\.com|ip4:/i.test(sendSpf[0]),
      required: true,
      detail: sendSpf.length > 1 ? "có 2 bản ghi SPF – chỉ được một" : sendSpf[0] ?? "chưa có TXT v=spf1 ở send",
    },
    {
      name: "DMARC (_dmarc)",
      ok: dmarc.length === 1 && !!policy,
      required: true,
      detail: dmarc.length > 1 ? "có 2 bản ghi DMARC – chỉ được một" : dmarc[0] ? `chính sách p=${policy}${/rua=mailto:/i.test(dmarc[0]) ? "" : " (chưa có rua – không nhận báo cáo)"}` : "chưa có TXT _dmarc",
    },
    {
      name: "DMARC báo cáo về hộp thư nhận",
      ok: dmarc.some((t) => t.toLowerCase().includes(`mailto:${contact.toLowerCase()}`)),
      required: false,
      detail: `rua=mailto:${contact}`,
    },
    {
      // Hộp thư nhận: máy chủ mail riêng (VD gói email của nhà cung cấp) hoặc Cloudflare Email Routing – có MX là được
      name: "MX nhận thư (lienhe@)",
      ok: d.rootMx.length > 0,
      required: false,
      detail: d.rootMx.join(", ") || "chưa có MX – thư gửi tới lienhe@ không về đâu",
    },
    {
      name: "SPF tên miền chính",
      ok: rootSpf.length <= 1,
      required: true,
      detail: rootSpf.length > 1 ? "có nhiều bản ghi v=spf1 ở tên miền chính – gộp thành một" : rootSpf[0] ?? "không có (được – thư gửi đi dùng send.)",
    },
  ];
}
