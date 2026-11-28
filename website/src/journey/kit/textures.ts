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

/** Biển hiệu cửa hàng: nền màu, chữ đậm. */
export function signTexture(text: string, bg: string, fg = "#FFFFFF"): THREE.CanvasTexture {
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
