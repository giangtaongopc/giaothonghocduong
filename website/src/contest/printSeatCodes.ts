// In phiếu MÃ CHỖ NGỒI phòng thi (mỗi phiếu: đội, chỗ / phần, mã phòng, mã chỗ, QR) – cắt rời phát cho từng chỗ / máy đội.
// QR chứa đường dẫn trang vào phòng + mã phòng + mã chỗ ở phần # (không gửi lên máy chủ web); mở QR vẫn phải đăng nhập
// bằng tài khoản mã học sinh cùng trường và chờ thầy cô cho vào.
// SECURITY: dựng bằng DOM + textContent (không chèn HTML từ dữ liệu), mở ở cửa sổ riêng cùng tên miền.

import QRCode from "qrcode";
import { PART_LABELS, type ContestPart } from "./types";
import { prettyCode, type SeatCode } from "@/lib/contestRoomsApi";

export function joinLink(roomCode: string, seatCode: string): string {
  return `${window.location.origin}/thi#p=${encodeURIComponent(roomCode)}&c=${encodeURIComponent(seatCode)}`;
}

export function printSeatCodes(opts: { title: string; roomCode: string; mode: "per_student" | "per_team"; teams: { idx: number; name: string }[]; codes: SeatCode[] }) {
  // Mở cửa sổ ngay trong lúc bấm (tránh bị chặn pop-up), rồi mới dựng QR
  const w = window.open("", "_blank");
  if (!w) {
    window.alert("Trình duyệt chặn cửa sổ in. Hãy cho phép cửa sổ bật lên (pop-up) rồi bấm lại.");
    return;
  }
  const d = w.document;
  d.title = `Mã chỗ ngồi – ${opts.title}`;
  const meta = d.createElement("meta");
  meta.setAttribute("charset", "utf-8");
  d.head.appendChild(meta);
  const style = d.createElement("style");
  style.textContent = `
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #1F2A44; }
    .bar { display: flex; justify-content: space-between; align-items: center; padding: 8px 0 12px; }
    .bar button { font-size: 16px; padding: 8px 16px; border-radius: 999px; border: 2px solid #1F2A44; background: #FFC20E; font-weight: bold; cursor: pointer; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; }
    .slip { border: 1px dashed #8a8f9c; padding: 10px 12px; min-height: 62mm; display: flex; gap: 10px; break-inside: avoid; page-break-inside: avoid; }
    .info { flex: 1; min-width: 0; }
    .team { font-size: 16px; font-weight: bold; }
    .seat { font-size: 13px; margin: 2px 0 6px; }
    .label { font-size: 11px; color: #5B6478; margin-top: 6px; }
    .code { font-family: "Courier New", monospace; font-size: 24px; font-weight: bold; letter-spacing: 2px; }
    .note { font-size: 10.5px; margin-top: 8px; line-height: 1.4; }
    img { width: 34mm; height: 34mm; }
    @media print { .bar { display: none; } }
  `;
  d.head.appendChild(style);
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
    const e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  const bar = el("div", "bar");
  bar.appendChild(el("span", undefined, `${opts.codes.length} phiếu · ${opts.title} – cắt theo đường nét đứt. Mỗi mã chỉ dùng được MỘT lần.`));
  const btn = el("button", undefined, "In phiếu");
  btn.addEventListener("click", () => w.print());
  bar.appendChild(btn);
  d.body.appendChild(bar);

  const grid = el("div", "grid");
  d.body.appendChild(grid);
  const teamName = (idx: number) => opts.teams.find((t) => t.idx === idx)?.name ?? `Đội ${idx}`;
  for (const c of opts.codes) {
    const slip = el("div", "slip");
    const info = el("div", "info");
    info.appendChild(el("div", "team", teamName(c.team_idx)));
    info.appendChild(
      el("div", "seat", opts.mode === "per_team" ? "Máy của đội" : `Chỗ ${c.slot}${c.part ? ` · ${PART_LABELS[c.part as ContestPart]}` : ""}`),
    );
    info.appendChild(el("div", "label", "Mã phòng"));
    info.appendChild(el("div", "code", opts.roomCode));
    info.appendChild(el("div", "label", "Mã chỗ ngồi"));
    info.appendChild(el("div", "code", prettyCode(c.code)));
    info.appendChild(
      el(
        "div",
        "note",
        `Quét mã QR hoặc vào ${window.location.host}/thi, đăng nhập bằng TÀI KHOẢN MÃ HỌC SINH${opts.mode === "per_team" ? " của một bạn trong đội" : ""}, nhập 2 mã trên. Chờ thầy cô cho vào.`,
      ),
    );
    slip.appendChild(info);
    const img = el("img");
    img.alt = "Mã QR vào phòng";
    slip.appendChild(img);
    grid.appendChild(slip);
    void QRCode.toDataURL(joinLink(opts.roomCode, c.code), { margin: 1, width: 300, color: { dark: "#1F2A44", light: "#FFFFFF" } }).then((url) => {
      img.src = url;
    });
  }
  w.focus();
}
