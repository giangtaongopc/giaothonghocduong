// Xuất ảnh độ phân giải cao chế độ "Dễ hiểu" cho 6 xe (Việc 6.4): cần dev server cổng 5199 + Chrome headless mở cổng gỡ lỗi 9344.
//   node scripts/vision_easy_shots.mjs docs/vung-mu/de-hieu [xe1,xe2]  → <xe>.png (khung cảnh 3D, 2x)
import fs from "node:fs";
const [, , outDir] = process.argv;
const IDS = process.argv[3] ? process.argv[3].split(",") : ["container", "xe-tai", "xe-tron-be-tong", "xe-bon-xang-dau", "xe-buyt", "xe-giuong-nam"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const xe of IDS) {
  const t = await (await fetch(`http://127.0.0.1:9344/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pend = new Map();
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pend.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      pend.get(m.id)(m);
      pend.delete(m.id);
    }
  });
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1700, height: 1100, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: `http://127.0.0.1:5199/chuyen-de/diem-mu/${xe}` });
  await sleep(8000);
  await send("Runtime.evaluate", { expression: `document.querySelector('#thi-nghiem').closest('section').scrollIntoView({block:'start'})` });
  await sleep(9000);
  const r = await send("Runtime.evaluate", {
    expression: `JSON.stringify((()=>{const c=document.querySelector('#thi-nghiem').closest('section').querySelector('canvas').closest('div.relative').getBoundingClientRect();return {x:c.x+scrollX,y:c.y+scrollY,width:c.width,height:c.height}})())`,
  });
  const box = JSON.parse(r.result.result.value);
  // ảnh xuất: bỏ nút bấm + dòng hướng dẫn kéo xoay, giữ chú giải
  await send("Runtime.evaluate", {
    expression: `(()=>{const b=document.querySelector('#thi-nghiem').closest('section').querySelector('canvas').closest('div.relative');b.querySelectorAll('button, p').forEach(e=>e.style.visibility='hidden')})()`,
  });
  await sleep(300);
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 1 } });
  fs.writeFileSync(`${outDir}/${xe}.png`, Buffer.from(shot.result.data, "base64"));
  console.log(xe, box);
  await fetch(`http://127.0.0.1:9344/json/close/${t.id}`).catch(() => {});
}
process.exit(0);
