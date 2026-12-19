// Chụp tự động mọi cảnh Thoát Điểm Mù để soát vùng mù bằng mắt (MT-045 GĐ4).
// Cần sẵn: bản build đang chạy `npx vite preview --port 5199` và Chrome headless mở cổng gỡ lỗi 9344
//   (chrome --headless=new --remote-debugging-port=9344 --use-angle=swiftshader --enable-unsafe-swiftshader).
// Chạy: node scripts/qa_diem_mu_anh.mjs <thư mục ra> [kiểu: 3d|2d] [phần thời gian 0–1] [BM001,BM002…]
//   Chỉ ghép lại bảng tổng từ ảnh đã chụp: đặt biến môi trường CHI_GHEP=1.
// Mỗi cảnh, mỗi cách làm một ảnh JPEG góc "Trên cao" (3D) hoặc hình 2D; xong ghép bảng tổng `tong.jpg` nếu máy có ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [, , out = "qa-anh", kieu = "3d", frac = "0.5", chon] = process.argv;
const D = path.resolve(import.meta.dirname, "../src/data/diem-mu/scenes");
const ids = (
  chon
    ? chon.split(",")
    : fs
        .readdirSync(D)
        .filter((f) => /^BM\d+\.json$/.test(f))
        .map((f) => f.slice(0, -5))
).sort();
fs.mkdirSync(out, { recursive: true });
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

async function chup(id, cach, ten) {
  const tab = await (await fetch("http://127.0.0.1:9344/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let n = 0;
  const cho = new Map();
  const loi = [];
  const gui = (method, params = {}) => new Promise((r) => (cho.set(++n, r), ws.send(JSON.stringify({ id: n, method, params }))));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && cho.has(m.id)) (cho.get(m.id)(m), cho.delete(m.id));
    if (m.method === "Runtime.exceptionThrown") loi.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  });
  await gui("Runtime.enable");
  await gui("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await gui("Page.navigate", { url: `http://localhost:5199/thoat-diem-mu/${id}` });
  await ngu(7000);
  const js = `(async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    const b = (txt) => [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === txt);
    b(${JSON.stringify(cach)})?.click(); await sl(600);
    b(${JSON.stringify(kieu === "2d" ? "2D" : "Trên cao")})?.click(); await sl(2500);
    const r = document.querySelector('input[type="range"]');
    if (!r) return "khong-co-mo-phong";
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(r, String(+r.min + (r.max - r.min) * ${+frac}));
    r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true }));
    const k = document.querySelector("canvas, svg[role=img]")?.closest("div.relative");
    const q = k?.getBoundingClientRect();
    return q ? JSON.stringify({ x: q.x, y: q.y + scrollY, width: q.width, height: q.height, scale: 1 }) : "";
  })()`;
  const r = await gui("Runtime.evaluate", { expression: js, awaitPromise: true });
  await ngu(kieu === "2d" ? 800 : 6000);
  const v = r.result?.result?.value;
  const clip = v && v.startsWith("{") ? JSON.parse(v) : undefined;
  const anh = await gui("Page.captureScreenshot", { format: "jpeg", quality: 70, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
  fs.writeFileSync(path.join(out, `${ten}.jpg`), Buffer.from(anh.result.data, "base64"));
  await fetch(`http://127.0.0.1:9344/json/close/${tab.id}`).catch(() => {});
  return loi;
}

const tep = [];
if (process.env.CHI_GHEP) for (const id of ids) tep.push(`${id}-a`, `${id}-b`);
else
  for (const id of ids)
    for (const [cach, k] of [
      ["Đừng làm", "a"],
      ["Nên làm", "b"],
    ]) {
      const ten = `${id}-${k}`;
      const loi = await chup(id, cach, ten);
      tep.push(ten);
      console.log(ten, loi.length ? "LỖI " + loi.join(" | ") : "ok");
    }

// bảng tổng: 4 cột, mỗi ô ghi tên ảnh (Windows: ffmpeg không có fontconfig → chỉ rõ tệp font)
const FONT = process.platform === "win32" ? "fontfile='C\\:/Windows/Fonts/arial.ttf':" : "";
try {
  const vao = tep.flatMap((t) => ["-i", path.join(out, `${t}.jpg`)]);
  const loc =
    tep.map((t, i) => `[${i}:v]scale=480:-2,drawtext=${FONT}text='${t}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(";") +
    ";" +
    tep.map((_, i) => `[v${i}]`).join("") +
    `xstack=inputs=${tep.length}:grid=4x${Math.ceil(tep.length / 4)}:fill=black[o]`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...vao, "-filter_complex", loc, "-map", "[o]", "-q:v", "4", path.join(out, "tong.jpg")]);
  console.log("bảng tổng:", path.join(out, "tong.jpg"));
} catch (e) {
  console.log("không ghép được bảng tổng (cần ffmpeg):", String(e).slice(0, 200));
}
process.exit(0);
