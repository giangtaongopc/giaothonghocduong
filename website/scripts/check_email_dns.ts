// Kiểm tra DNS email + chuyển hướng tên miền (GĐ-B). Chạy: npm run check:email-dns [tên-miền]
// Chỉ đọc bản ghi DNS công khai (máy chủ DNS 1.1.1.1 / 8.8.8.8) và gửi yêu cầu HEAD tới website – không đổi gì.
import { Resolver } from "node:dns/promises";
import { evaluate, type DnsSnapshot } from "./emailDns.ts";

const domain = process.argv[2] ?? "giaothonghocduong.com";
const contact = `lienhe@${domain}`;
const r = new Resolver();
r.setServers(["1.1.1.1", "8.8.8.8"]);

const txt = (n: string) => r.resolveTxt(n).then((rows) => rows.map((x) => x.join("")), () => [] as string[]);
const mx = (n: string) => r.resolveMx(n).then((rows) => rows.map((x) => x.exchange), () => [] as string[]);

const snap: DnsSnapshot = {
  dkim: await txt(`resend._domainkey.${domain}`),
  sendMx: await mx(`send.${domain}`),
  sendTxt: await txt(`send.${domain}`),
  dmarc: await txt(`_dmarc.${domain}`),
  rootMx: await mx(domain),
  rootTxt: await txt(domain),
};

let bad = 0;
console.log(`Kiểm tra email cho ${domain}`);
for (const c of evaluate(snap, contact)) {
  if (!c.ok && c.required) bad++;
  console.log(`${c.ok ? "ĐẠT  " : c.required ? "THIẾU" : "chưa "} ${c.name}: ${c.detail}`);
}

console.log("\nChuyển hướng tên miền");
for (const host of [`giaothonghocduong.vercel.app`, `www.${domain}`]) {
  try {
    const res = await fetch(`https://${host}/dang-nhap?x=1`, { method: "HEAD", redirect: "manual" });
    const loc = res.headers.get("location") ?? "";
    const ok = [301, 307, 308].includes(res.status) && loc.startsWith(`https://${domain}/dang-nhap`);
    console.log(`${ok ? "ĐẠT  " : "chưa "} ${host} → ${res.status} ${loc}`);
  } catch (e) {
    console.log(`chưa  ${host}: ${(e as Error).message}`);
  }
}
process.exit(bad ? 1 : 0);
