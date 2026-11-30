// Ảnh vật liệu vẽ bằng canvas (không tải tệp ngoài – hợp CSP, nhẹ): nhựa đường, gạch lát vỉa hè, tường có cửa sổ,
// biển hiệu cửa hàng, băng rôn. Có hạt giống để giống nhau mọi lần mở.

import * as THREE from "three";
import { Rng } from "@/game/logic/random";

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as CanvasRenderingContext2D];
}

function tex(c: HTMLCanvasElement, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Nhựa đường: hạt sạn + vết vá loang (lặp mỗi 8 m). */
export function asphaltTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  const r = new Rng(3);
  g.fillStyle = "#565C67";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(${r.next() < 0.5 ? "40,44,52" : "90,95,104"},${r.range(0.08, 0.18)})`;
    g.beginPath();
    g.ellipse(r.range(0, 256), r.range(0, 256), r.range(20, 70), r.range(10, 40), r.range(0, 3), 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 4200; i++) {
    const v = r.next();
    g.fillStyle = v < 0.5 ? "rgba(30,32,38,0.45)" : "rgba(150,154,160,0.35)";
    g.fillRect(r.range(0, 256), r.range(0, 256), 1, 1);
  }
  // vết nứt mảnh
  g.strokeStyle = "rgba(35,37,42,0.35)";
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    let x = r.range(0, 256);
    let y = r.range(0, 256);
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += r.range(-18, 18);
      y += r.range(-18, 18);
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return tex(c);
}

/** Gạch lát vỉa hè 40 cm (mỗi ô ảnh = 2 m): hai tông xám (người dùng chốt 28/11/2026: gạch xám, không cam), mạch vữa. */
export function pavingTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  const r = new Rng(5);
  const n = 5;
  const s = 256 / n;
  g.fillStyle = "#9E9E9A";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const warm = (i + j) % 2 === 0;
      const k = r.range(-10, 10);
      g.fillStyle = warm ? `rgb(${168 + k},${168 + k},${164 + k})` : `rgb(${188 + k},${188 + k},${184 + k})`;
      g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      // hoa văn chìm trên viên gạch
      g.strokeStyle = "rgba(0,0,0,0.08)";
      g.strokeRect(i * s + 8, j * s + 8, s - 16, s - 16);
    }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = "rgba(0,0,0,0.06)";
    g.fillRect(r.range(0, 256), r.range(0, 256), 1, 1);
  }
  return tex(c);
}

/** Tường nhà lớn có cửa sổ (mỗi ô ảnh = 4 m ngang × 3,4 m cao, 2 cửa sổ). Màu tường nhân với màu đỉnh. */
export function windowWallTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 128, 128);
  for (const x of [14, 74]) {
    g.fillStyle = "#6F8396";
    g.fillRect(x, 34, 40, 58);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(x + 3, 37, 14, 52);
    g.strokeStyle = "#E9E4DA";
    g.lineWidth = 3;
    g.strokeRect(x, 34, 40, 58);
    g.beginPath();
    g.moveTo(x + 20, 34);
    g.lineTo(x + 20, 92);
    g.stroke();
  }
  // gờ tầng
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fillRect(0, 122, 128, 6);
  return tex(c);
}

/**
 * Ảnh chữ (biển hiệu, băng rôn) vẽ một lần cho cả phiên rồi dùng lại – đo / vẽ chữ trên canvas tốn thời gian mỗi lần dựng cảnh.
 * Bên gọi vẫn dispose() khi rời cảnh: chỉ giải phóng bộ nhớ GPU, ảnh canvas giữ nguyên, lần sau three.js tự tải lại.
 */
const textCache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, make: () => THREE.CanvasTexture): THREE.CanvasTexture {
  let t = textCache.get(key);
  if (!t) textCache.set(key, (t = make()));
  return t;
}

/** Biển hiệu cửa hàng: nền màu, chữ đậm. */
export function signTexture(text: string, bg: string, fg = "#FFFFFF"): THREE.CanvasTexture {
  return cached(`s|${text}|${bg}|${fg}`, () => drawSign(text, bg, fg));
}

function drawSign(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const [c, g] = canvas(512, 96);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 96);
  g.strokeStyle = "rgba(255,255,255,0.6)";
  g.lineWidth = 6;
  g.strokeRect(6, 6, 500, 84);
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 58;
  g.font = `800 ${size}px system-ui, sans-serif`;
  while (g.measureText(text).width > 470 && size > 24) {
    size -= 4;
    g.font = `800 ${size}px system-ui, sans-serif`;
  }
  g.fillText(text, 256, 52);
  return tex(c, false);
}

/** Băng rôn đỏ chữ vàng. */
export function bannerTexture(text: string): THREE.CanvasTexture {
  return cached(`b|${text}`, () => drawBanner(text));
}

function drawBanner(text: string): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 96);
  g.fillStyle = "#C8102E";
  g.fillRect(0, 0, 1024, 96);
  g.fillStyle = "#FFD23F";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 54;
  g.font = `800 ${size}px system-ui, sans-serif`;
  while (g.measureText(text).width > 980 && size > 20) {
    size -= 3;
    g.font = `800 ${size}px system-ui, sans-serif`;
  }
  g.fillText(text, 512, 50);
  return tex(c, false);
}

/** Nền bê tông / sân lát (mỗi ô ảnh = 4 m): xám sáng, đường ron, loang nhẹ. */
export function concreteTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  const r = new Rng(9);
  g.fillStyle = "#CFCBC2";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `rgba(${r.next() < 0.5 ? "150,146,138" : "225,222,214"},${r.range(0.08, 0.16)})`;
    g.beginPath();
    g.ellipse(r.range(0, 256), r.range(0, 256), r.range(30, 80), r.range(20, 50), r.range(0, 3), 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = r.next() < 0.5 ? "rgba(90,88,84,0.25)" : "rgba(250,250,245,0.3)";
    g.fillRect(r.range(0, 256), r.range(0, 256), 1, 1);
  }
  g.fillStyle = "rgba(110,106,100,0.45)";
  g.fillRect(0, 0, 256, 2);
  g.fillRect(0, 0, 2, 256);
  return tex(c);
}

/** Bảng tên trên cổng trường: nền xanh dương, chữ vàng. */
export function gateSignTexture(text: string): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 160);
  g.fillStyle = "#1F4E8C";
  g.fillRect(0, 0, 1024, 160);
  g.strokeStyle = "#FFD23F";
  g.lineWidth = 8;
  g.strokeRect(10, 10, 1004, 140);
  g.fillStyle = "#FFD23F";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 64;
  g.font = `800 ${size}px system-ui, sans-serif`;
  while (g.measureText(text).width > 960 && size > 24) {
    size -= 3;
    g.font = `800 ${size}px system-ui, sans-serif`;
  }
  g.fillText(text, 512, 84);
  return tex(c, false);
}

/** Vách kính (mỗi ô ảnh = 3 m ngang × 3,4 m cao): khung nhôm, ô kính sáng dần lên trên. Màu kính nhân với màu tòa nhà. */
export function glassTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, "#C9D6DE");
  grad.addColorStop(1, "#F4F8FA");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  // phản chiếu xiên nhẹ
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.beginPath();
  g.moveTo(10, 128);
  g.lineTo(50, 0);
  g.lineTo(70, 0);
  g.lineTo(30, 128);
  g.fill();
  // khung nhôm: sàn tầng (ngang) và đố kính (dọc)
  g.fillStyle = "#6E7A84";
  g.fillRect(0, 120, 128, 8);
  g.fillRect(0, 0, 4, 128);
  g.fillRect(62, 0, 3, 128);
  return tex(c);
}

/** Tấm đá ốp (granite, mỗi ô ảnh = 3 m × 3,4 m): tấm lớn, ron mảnh, hạt lốm đốm – không vẽ cửa (dữ liệu không có). Màu đá nhân với màu tòa nhà. */
export function stoneTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  const r = new Rng(13);
  g.fillStyle = "#F2EEEA";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r.next() < 0.5 ? "rgba(90,80,72,0.18)" : "rgba(255,255,255,0.4)";
    g.fillRect(r.range(0, 128), r.range(0, 128), 1, 1);
  }
  g.fillStyle = "rgba(70,60,52,0.35)";
  for (const y of [0, 42, 85]) g.fillRect(0, y, 128, 2);
  for (const x of [0, 64]) g.fillRect(x, 0, 2, 128);
  return tex(c);
}

/** Nhãn tên công trình: nền trắng bo góc, chữ xanh than (độ rộng theo chữ). */
export function labelTexture(text: string): THREE.CanvasTexture {
  const font = "700 44px system-ui, sans-serif";
  const [, mg] = canvas(4, 4);
  mg.font = font;
  const w = Math.min(1024, Math.ceil(mg.measureText(text).width) + 48);
  const [c, g] = canvas(w, 72);
  g.fillStyle = "rgba(255,255,255,0.92)";
  g.beginPath();
  g.roundRect(2, 2, w - 4, 68, 30);
  g.fill();
  g.strokeStyle = "#1F2A44";
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = "#1F2A44";
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, w / 2, 38);
  return tex(c, false);
}

/** Sọc xiên hai màu (vạch vàng đen cảnh báo, thanh chắn đỏ trắng). Lặp theo chiều ngang. */
export function stripeTexture(a: string, b: string): THREE.CanvasTexture {
  const [c, g] = canvas(64, 16);
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 16);
  g.fillStyle = b;
  for (let x = -16; x < 64; x += 16) {
    g.beginPath();
    g.moveTo(x, 16);
    g.lineTo(x + 8, 16);
    g.lineTo(x + 16, 0);
    g.lineTo(x + 8, 0);
    g.fill();
  }
  return tex(c);
}

/** Biển trạm xe buýt (MINH HỌA – chưa theo mẫu QCVN 41:2024): nền xanh, hình xe buýt, chữ "TRẠM XE BUÝT" + tên trạm theo OSM. */
export function busStopSignTexture(name: string): THREE.CanvasTexture {
  return cached(`bus|${name}`, () => drawBusStopSign(name));
}

function drawBusStopSign(name: string): THREE.CanvasTexture {
  const [c, g] = canvas(512, 256);
  g.fillStyle = "#1F5FAD";
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 240);
  // hình xe buýt đơn giản
  g.fillStyle = "#FFFFFF";
  g.fillRect(34, 40, 120, 72);
  g.fillStyle = "#1F5FAD";
  for (let i = 0; i < 3; i++) g.fillRect(42 + i * 37, 48, 30, 26);
  g.beginPath();
  g.arc(60, 114, 12, 0, Math.PI * 2);
  g.arc(128, 114, 12, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#FFFFFF";
  g.textBaseline = "middle";
  g.font = "800 50px system-ui, sans-serif";
  g.fillText("TRẠM", 178, 60);
  g.fillText("XE BUÝT", 178, 112);
  g.textAlign = "center";
  let size = 34;
  g.font = `700 ${size}px system-ui, sans-serif`;
  while (g.measureText(name).width > 470 && size > 16) {
    size -= 2;
    g.font = `700 ${size}px system-ui, sans-serif`;
  }
  g.fillText(name, 256, 192);
  return tex(c, false);
}
