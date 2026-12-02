import * as THREE from "three";

/**
 * Texture vẽ bằng canvas (không tải ảnh ngoài, không có vấn đề bản quyền). UV của hình học tính theo mét,
 * nên mỗi texture khai báo kích thước thật của một ô lặp (m) để đặt `repeat` = 1 / kích thước.
 */
function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, tile: [number, number], srgb = true): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tile[0], 1 / tile[1]);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Nhiễu tất định nhẹ cho bề mặt. */
function speckle(g: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, seed = 7) {
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const x = ((s % 10000) / 10000) * w;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const y = ((s % 10000) / 10000) * h;
    const v = (s >>> 24) & 1 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    g.fillRect(x, y, 2, 2);
  }
}

export const FACADE_COLORS = ["#F3E6CC", "#EFCB7A", "#F7F4EE", "#D9DDE2", "#F1D2C4"];
export const FACADE_TRIM = ["#FFFFFF", "#FFF6E0", "#E7E1D6", "#B9C2CC", "#FFFFFF"];

/** Mặt tiền: 1 ô = 1 gian 3,6 m × 1 tầng 3,4 m; cửa sổ kính, khung, bậu; biến thể có lam che/ban công. */
export function facadeTexture(variant: number): THREE.CanvasTexture {
  const wall = FACADE_COLORS[variant % FACADE_COLORS.length];
  const trim = FACADE_TRIM[variant % FACADE_TRIM.length];
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = wall;
      g.fillRect(0, 0, 256, 256);
      speckle(g, 256, 256, 900, 0.035, variant + 3);
      // gờ tầng
      g.fillStyle = trim;
      g.fillRect(0, 238, 256, 18);
      g.fillStyle = "rgba(0,0,0,0.08)";
      g.fillRect(0, 236, 256, 3);
      // cửa sổ
      const wx = 52,
        wy = 52,
        ww = 152,
        wh = 150;
      g.fillStyle = trim;
      g.fillRect(wx - 10, wy - 10, ww + 20, wh + 22);
      const grad = g.createLinearGradient(0, wy, 0, wy + wh);
      grad.addColorStop(0, "#9FC4DA");
      grad.addColorStop(0.55, "#6E93AE");
      grad.addColorStop(1, "#4D6C86");
      g.fillStyle = grad;
      g.fillRect(wx, wy, ww, wh);
      g.fillStyle = "rgba(255,255,255,0.28)";
      g.beginPath();
      g.moveTo(wx, wy + wh * 0.55);
      g.lineTo(wx + ww * 0.45, wy);
      g.lineTo(wx + ww * 0.62, wy);
      g.lineTo(wx, wy + wh * 0.8);
      g.fill();
      g.fillStyle = trim;
      g.fillRect(wx + ww / 2 - 5, wy, 10, wh);
      g.fillRect(wx, wy + wh * 0.38, ww, 8);
      // bậu cửa
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(wx - 12, wy + wh + 10, ww + 24, 6);
      if (variant % 2 === 1) {
        // lam che nắng kiểu Sài Gòn
        g.fillStyle = "#7C9A6B";
        for (const sx of [wx - 34, wx + ww + 10]) {
          g.fillRect(sx, wy - 4, 24, wh + 8);
          g.fillStyle = "rgba(0,0,0,0.18)";
          for (let y = wy; y < wy + wh; y += 12) g.fillRect(sx + 2, y, 20, 3);
          g.fillStyle = "#7C9A6B";
        }
      }
      if (variant % 3 === 0) {
        // lan can ban công
        g.fillStyle = "rgba(60,60,70,0.85)";
        g.fillRect(wx - 16, wy + wh - 30, ww + 32, 5);
        for (let x = wx - 14; x < wx + ww + 16; x += 14) g.fillRect(x, wy + wh - 30, 3, 40);
      }
    },
    [3.6, 3.4],
  );
}

/** Mặt tiền trụ sở UBND (minh họa, phong cách kiến trúc Pháp): tường vàng, cửa vòm trắng, cột ốp. */
export function cityHallFacade(): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#F0CF73";
      g.fillRect(0, 0, 256, 256);
      speckle(g, 256, 256, 600, 0.03, 11);
      g.fillStyle = "#FFF8E6";
      g.fillRect(0, 226, 256, 30);
      g.fillRect(0, 0, 22, 256);
      g.fillRect(234, 0, 22, 256);
      // cửa vòm
      g.fillStyle = "#FFFDF4";
      g.beginPath();
      g.moveTo(70, 210);
      g.lineTo(70, 100);
      g.arc(128, 100, 58, Math.PI, 0);
      g.lineTo(186, 210);
      g.fill();
      g.fillStyle = "#5C7C93";
      g.beginPath();
      g.moveTo(84, 204);
      g.lineTo(84, 104);
      g.arc(128, 104, 44, Math.PI, 0);
      g.lineTo(172, 204);
      g.fill();
      g.fillStyle = "#FFFDF4";
      g.fillRect(125, 60, 6, 146);
      g.fillRect(84, 140, 88, 5);
    },
    [5, 4.6],
  );
}

/** Đá lát phố đi bộ: ô 0,6 m, xen màu nhẹ, viền sẫm mỗi 6 m. */
export function plazaTexture(): THREE.CanvasTexture {
  return canvas(
    512,
    512,
    (g) => {
      const tones = ["#E4DDD1", "#DCD4C6", "#E9E3D8", "#D6CEBF"];
      let s = 5;
      const cell = 512 / 10;
      for (let y = 0; y < 10; y++) {
        for (let x = 0; x < 10; x++) {
          s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
          g.fillStyle = tones[s % tones.length];
          g.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      g.strokeStyle = "rgba(120,108,92,0.35)";
      g.lineWidth = 2;
      for (let i = 0; i <= 10; i++) {
        g.beginPath();
        g.moveTo(i * cell, 0);
        g.lineTo(i * cell, 512);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i * cell);
        g.lineTo(512, i * cell);
        g.stroke();
      }
      g.fillStyle = "#B9AE9C";
      g.fillRect(0, 0, 512, 10);
      g.fillRect(0, 0, 10, 512);
      speckle(g, 512, 512, 3000, 0.04, 9);
    },
    [6, 6],
  );
}

export function asphaltTexture(paving = false): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = paving ? "#8E8A84" : "#5F636A";
      g.fillRect(0, 0, 256, 256);
      speckle(g, 256, 256, 5000, 0.07, paving ? 13 : 17);
      if (paving) {
        g.strokeStyle = "rgba(40,40,40,0.25)";
        g.lineWidth = 2;
        for (let i = 0; i <= 8; i++) {
          g.beginPath();
          g.moveTo(i * 32, 0);
          g.lineTo(i * 32, 256);
          g.stroke();
          g.beginPath();
          g.moveTo(0, i * 32 + (i % 2) * 0);
          g.lineTo(256, i * 32);
          g.stroke();
        }
      }
    },
    [4, 4],
  );
}

export function sidewalkTexture(): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#CFC7B8";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(90,80,70,0.25)";
      g.lineWidth = 2;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64, 256);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i * 64);
        g.lineTo(256, i * 64);
        g.stroke();
      }
      speckle(g, 256, 256, 2500, 0.05, 21);
    },
    [1.6, 1.6],
  );
}

export function grassTexture(): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#79B45E";
      g.fillRect(0, 0, 256, 256);
      let s = 3;
      for (let i = 0; i < 4000; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        g.fillStyle = (s >>> 20) & 1 ? "rgba(40,90,30,0.18)" : "rgba(190,230,140,0.16)";
        g.fillRect(s % 256, (s >>> 8) % 256, 2, 3);
      }
    },
    [3, 3],
  );
}
