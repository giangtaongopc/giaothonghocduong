// In phiếu phát tài khoản cho học sinh (mỗi phiếu: mã, lớp, mật khẩu ban đầu, hướng dẫn) – cắt rời phát từng em.
// SECURITY: dựng bằng DOM + textContent (không chèn HTML từ dữ liệu), mở ở cửa sổ riêng cùng tên miền.

export interface Slip {
  code: string;
  className: string | null;
}

export function printStudentSlips(opts: { schoolLabel: string; schoolYear: string | null; slips: Slip[]; password?: string }) {
  const w = window.open("", "_blank");
  if (!w) {
    window.alert("Trình duyệt chặn cửa sổ in. Hãy cho phép cửa sổ bật lên (pop-up) rồi bấm lại.");
    return;
  }
  const d = w.document;
  d.title = `Phiếu tài khoản – ${opts.schoolLabel}`;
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
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
    .slip { border: 1px dashed #8a8f9c; padding: 10px 12px; min-height: 52mm; break-inside: avoid; page-break-inside: avoid; }
    .site { font-size: 11px; color: #5B6478; }
    .school { font-size: 12px; font-weight: bold; margin: 2px 0 6px; }
    .label { font-size: 11px; color: #5B6478; margin-top: 6px; }
    .code { font-family: "Courier New", monospace; font-size: 22px; font-weight: bold; letter-spacing: 1px; }
    .pw { font-family: "Courier New", monospace; font-size: 18px; font-weight: bold; }
    .blank { display: inline-block; min-width: 45mm; border-bottom: 1px solid #1F2A44; height: 18px; }
    .note { font-size: 11px; margin-top: 8px; line-height: 1.4; }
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
  bar.appendChild(el("span", undefined, `${opts.slips.length} phiếu – cắt theo đường nét đứt`));
  const btn = el("button", undefined, "In phiếu");
  btn.addEventListener("click", () => w.print());
  bar.appendChild(btn);
  d.body.appendChild(bar);

  const site = window.location.host;
  const grid = el("div", "grid");
  for (const s of opts.slips) {
    const slip = el("div", "slip");
    slip.appendChild(el("div", "site", `Giao Thông Học Đường – ${site}/dang-nhap`));
    slip.appendChild(el("div", "school", [opts.schoolLabel, s.className && `Lớp ${s.className}`, opts.schoolYear && `Năm học ${opts.schoolYear}`].filter(Boolean).join(" · ")));
    slip.appendChild(el("div", "label", "Mã học sinh"));
    slip.appendChild(el("div", "code", s.code));
    slip.appendChild(el("div", "label", "Mật khẩu ban đầu"));
    if (opts.password) slip.appendChild(el("div", "pw", opts.password));
    else slip.appendChild(el("span", "blank"));
    slip.appendChild(
      el("div", "note", "Vào trang Đăng nhập → tab Học sinh. Lần đầu đăng nhập em sẽ đặt mật khẩu mới của riêng mình – không cho bạn khác biết."),
    );
    grid.appendChild(slip);
  }
  d.body.appendChild(grid);
  w.focus();
}
