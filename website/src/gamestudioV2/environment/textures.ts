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

/** Hình chữ nhật bo góc (nét hoạt hình). */
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

/** Ô kính hoạt hình: khung trắng dày bo góc, kính xanh sáng, vệt bóng chéo, bậu cửa đổ bóng. */
function cartoonWindow(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frame: string) {
  g.fillStyle = "rgba(0,0,0,0.10)";
  rr(g, x - 7, y - 5, w + 14, h + 14, 10);
  g.fillStyle = frame;
  rr(g, x - 9, y - 9, w + 18, h + 18, 10);
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, "#BFE4F5");
  grad.addColorStop(1, "#78B4D6");
  g.fillStyle = grad;
  rr(g, x, y, w, h, 6);
  g.fillStyle = "rgba(255,255,255,0.45)";
  g.beginPath();
  g.moveTo(x + w * 0.12, y + h);
  g.lineTo(x + w * 0.52, y);
  g.lineTo(x + w * 0.7, y);
  g.lineTo(x + w * 0.3, y + h);
  g.fill();
  g.fillStyle = frame;
  g.fillRect(x + w / 2 - 4, y, 8, h);
  // bậu cửa
  g.fillStyle = frame;
  rr(g, x - 14, y + h + 6, w + 28, 10, 4);
  g.fillStyle = "rgba(0,0,0,0.13)";
  g.fillRect(x - 12, y + h + 16, w + 24, 4);
}

/**
 * Mặt tiền nhà cao phong cách hoạt hình (GĐ2.5) – cùng tông pastel với dãy nhà phố Quaternius.
 * 1 ô = 1 gian 3,6 m × 1 tầng 3,4 m; gờ tầng sáng ở chân mỗi tầng. Kiểu 0: hai cửa sổ đứng; kiểu 1: cửa sổ rộng + ban công.
 */
export function cartoonFacadeTexture(wall: string, style: number): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = wall;
      g.fillRect(0, 0, 256, 256);
      speckle(g, 256, 256, 500, 0.025, style + 5);
      // mép gian: vệt tối rất nhẹ để tường cao không phẳng lì
      g.fillStyle = "rgba(0,0,0,0.05)";
      g.fillRect(0, 0, 6, 256);
      // gờ tầng (chân ô = chân tầng)
      g.fillStyle = "#FFFDF7";
      g.fillRect(0, 236, 256, 20);
      g.fillStyle = "rgba(0,0,0,0.10)";
      g.fillRect(0, 232, 256, 4);
      if (style === 0) {
        cartoonWindow(g, 40, 58, 64, 132, "#FFFFFF");
        cartoonWindow(g, 152, 58, 64, 132, "#FFFFFF");
      } else {
        cartoonWindow(g, 46, 54, 164, 118, "#FFFFFF");
        // ban công: sàn + lan can trắng
        g.fillStyle = "rgba(0,0,0,0.12)";
        g.fillRect(26, 214, 204, 8);
        g.fillStyle = "#FFFFFF";
        rr(g, 24, 196, 208, 18, 5);
        for (let x = 30; x <= 222; x += 16) g.fillRect(x, 168, 6, 30);
        rr(g, 24, 160, 208, 10, 4);
      }
    },
    [3.6, 3.4],
  );
}

/** Tầng trệt cửa hàng (minh họa, không tên hiệu): tường kem, kính lớn, mái hiên sọc màu. 1 ô = 3,6 m × 3,6 m. */
export function shopfrontTexture(awning: string): THREE.CanvasTexture {
  return canvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#EFE7DA";
      g.fillRect(0, 0, 256, 256);
      speckle(g, 256, 256, 400, 0.03, 31);
      // chân tường
      g.fillStyle = "#B9AF9F";
      g.fillRect(0, 238, 256, 18);
      // kính cửa hàng
      g.fillStyle = "#FFFFFF";
      rr(g, 22, 82, 212, 160, 8);
      const grad = g.createLinearGradient(0, 92, 0, 238);
      grad.addColorStop(0, "#A9D3E8");
      grad.addColorStop(1, "#6B9FBE");
      g.fillStyle = grad;
      g.fillRect(32, 92, 192, 146);
      g.fillStyle = "#FFFFFF";
      g.fillRect(124, 92, 8, 146);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.beginPath();
      g.moveTo(40, 238);
      g.lineTo(96, 92);
      g.lineTo(120, 92);
      g.lineTo(64, 238);
      g.fill();
      // mái hiên sọc + diềm lượn
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = (x / 32) % 2 ? "#FFFFFF" : awning;
        g.fillRect(x, 30, 32, 40);
        g.beginPath();
        g.arc(x + 16, 70, 16, 0, Math.PI);
        g.fill();
      }
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, 26, 256, 5);
    },
    [3.6, 3.6],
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
