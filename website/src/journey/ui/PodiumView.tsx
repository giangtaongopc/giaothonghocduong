// Mặt tiền trung tâm thương mại (theo dữ liệu OSM: tòa thương mại ốp đá / kính), lối vào chính đúng vị trí cửa OSM,
// dốc xuống hầm xe (bổ sung từ người dùng – kit/overrides.ts). Mỗi loại chi tiết một InstancedMesh; dốc hầm vẽ riêng.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { StreetKit } from "../kit/frontage";
import { signTexture, stripeTexture } from "../kit/textures";

const m4 = new THREE.Matrix4();
const loc = new THREE.Matrix4();
const col = new THREE.Color();

/** Khung tại chân mặt tiền: +Z nhìn ra ngoài, +X dọc mặt tiền. */
function frame(x: number, y: number, n: number, out: THREE.Matrix4): THREE.Matrix4 {
  out.makeRotationY(n + Math.PI / 2);
  out.setPosition(x, 0, -y);
  return out;
}

function at(base: THREE.Matrix4, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number): THREE.Matrix4 {
  loc.makeScale(sx, sy, sz);
  loc.setPosition(lx, ly, lz);
  return m4.multiplyMatrices(base, loc);
}

class Batch {
  readonly mats: THREE.Matrix4[] = [];
  readonly cols: THREE.Color[] = [];
  add(m: THREE.Matrix4, c?: THREE.Color): void {
    this.mats.push(m.clone());
    if (c) this.cols.push(c.clone());
  }
  build(geo: THREE.BufferGeometry, mat: THREE.Material, cast: boolean): THREE.InstancedMesh | null {
    if (!this.mats.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, this.mats.length);
    this.mats.forEach((m, i) => im.setMatrixAt(i, m));
    this.cols.forEach((c, i) => im.setColorAt(i, c));
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = cast;
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
  }
}

export function PodiumView({ kit, shadows }: { kit: StreetKit; shadows: boolean }) {
  const built = useMemo(() => {
    const dispose: { dispose(): void }[] = [];
    const meshes: THREE.Object3D[] = [];
    const std = (o: THREE.MeshStandardMaterialParameters) => {
      const m = new THREE.MeshStandardMaterial({ roughness: 0.6, ...o });
      dispose.push(m);
      return m;
    };
    const box = new THREE.BoxGeometry(1, 1, 1);
    const plane = new THREE.PlaneGeometry(1, 1);
    const cyl = new THREE.CylinderGeometry(0.42, 0.34, 1, 16);
    const ball = new THREE.IcosahedronGeometry(0.55, 1);
    dispose.push(box, plane, cyl, ball);
    const base = new THREE.Matrix4();
    const B = {
      pillar: new Batch(),
      shopGlass: new Batch(),
      boxGlass: new Batch(),
      boxFrame: new Batch(),
      canopy: new Batch(),
      slat: new Batch(),
      step: new Batch(),
      door: new Batch(),
      doorFrame: new Batch(),
      pot: new Batch(),
      shrub: new Batch(),
      wall: new Batch(),
    };

    // ---- Trụ đá + ô kính ----
    for (const p of kit.pillars) {
      frame(p.x, p.y, p.n, base);
      B.pillar.add(at(base, 0, p.h / 2, 0.25, 1.3, p.h, 0.5), col.set(p.color).offsetHSL(0, 0, -0.06));
    }
    for (const b of kit.bays) {
      frame(b.x, b.y, b.n, base);
      const w = b.width - 1.4;
      // tầng trệt: kính trưng bày cao 4,6 m
      B.shopGlass.add(at(base, 0, 2.5, 0.04, w, 4.6, 0.06));
      B.boxFrame.add(at(base, 0, 4.95, 0.3, b.width, 0.3, 0.6), col.set(b.color));
      // tầng trên: hộp kính trưng bày khung trắng nhô ra (như ảnh lối vào)
      if (b.h >= 9) {
        const top = Math.min(b.h - 1, 10.6);
        const bottom = 5.8;
        B.boxGlass.add(at(base, 0, (top + bottom) / 2, 0.45, w - 0.6, top - bottom, 0.6));
        B.boxFrame.add(at(base, 0, bottom - 0.12, 0.5, w - 0.3, 0.25, 0.85), col.set("#F2F2EF"));
        B.boxFrame.add(at(base, 0, top + 0.12, 0.5, w - 0.3, 0.25, 0.85), col.set("#F2F2EF"));
      }
    }

    // ---- Lối vào chính: mái che, nan dưới mái, bậc tam cấp, 3 cửa kính có bảng chữ, chậu cây ----
    for (const e of kit.entrances) {
      frame(e.x, e.y, e.n, base);
      const W = e.width;
      B.canopy.add(at(base, 0, 5.4, 1.6, W + 2, 0.4, 3.4), col.set("#2B2723"));
      for (let k = -W / 2; k <= W / 2; k += 0.9) B.slat.add(at(base, k, 5.12, 1.6, 0.12, 0.12, 3.2));
      for (let s = 0; s < 3; s++)
        B.step.add(at(base, 0, 0.08 + s * 0.15, 2.6 - s * 0.45, W + 1, 0.16 + s * 0.15, 0.9), col.set(e.color).offsetHSL(0, 0, -0.12));
      // nền bậc trên cùng
      B.step.add(at(base, 0, 0.42, 0.9, W + 1, 0.12, 1.8), col.set(e.color).offsetHSL(0, 0, -0.12));
      const nDoor = Math.max(1, e.signs.length || 2);
      for (let k = 0; k < nDoor; k++) {
        const lx = (k - (nDoor - 1) / 2) * (W / nDoor);
        B.door.add(at(base, lx, 2.0, 0.05, W / nDoor - 1.2, 3.1, 0.06));
        B.doorFrame.add(at(base, lx, 3.62, 0.08, W / nDoor - 0.9, 0.08, 0.08));
        B.doorFrame.add(at(base, lx - (W / nDoor - 1.2) / 2, 2.0, 0.08, 0.06, 3.2, 0.08));
        B.doorFrame.add(at(base, lx + (W / nDoor - 1.2) / 2, 2.0, 0.08, 0.06, 3.2, 0.08));
        // tường đá giữa các cửa (có sọc nan dọc như ảnh)
        if (k < nDoor - 1) B.wall.add(at(base, lx + W / nDoor / 2, 2.4, 0.1, 0.5, 4.8, 0.16), col.set(e.color).offsetHSL(0, 0, -0.18));
      }
      for (const side of [-1, 1]) {
        B.pot.add(at(base, side * (W / 2 - 0.6), 1.0, 1.4, 1, 1.1, 1));
        B.shrub.add(at(base, side * (W / 2 - 0.6), 2.05, 1.4, 1.1, 1.1, 1.1));
      }
      // bảng chữ trên từng cửa (chữ vàng trên nền tối)
      e.signs.forEach((text, k) => {
        const t = signTexture(text, "#1C1A18", "#E2B85A");
        const m = std({ map: t, roughness: 0.5 });
        dispose.push(t);
        const mesh = new THREE.Mesh(plane, m);
        const lx = (k - (nDoor - 1) / 2) * (W / nDoor);
        mesh.applyMatrix4(at(base, lx, 4.15, 0.22, W / nDoor - 1.0, 0.62, 1));
        meshes.push(mesh);
      });
    }
    const granite = (c: string) => std({ color: c, roughness: 0.45, metalness: 0.05 });
    const parts: [Batch, THREE.BufferGeometry, THREE.Material, boolean][] = [
      [B.pillar, box, granite("#FFFFFF"), shadows],
      [B.shopGlass, box, std({ color: "#7FB7C2", roughness: 0.15, metalness: 0.2, emissive: "#3B6E78", emissiveIntensity: 0.25 }), false],
      [B.boxGlass, box, std({ color: "#A8D3DA", roughness: 0.12, metalness: 0.25 }), false],
      [B.boxFrame, box, std({ color: "#FFFFFF" }), shadows],
      [B.canopy, box, std({ color: "#FFFFFF", roughness: 0.7 }), shadows],
      [B.slat, box, std({ color: "#5A544D" }), false],
      [B.step, box, granite("#FFFFFF"), false],
      [B.door, box, std({ color: "#263038", roughness: 0.1, metalness: 0.4 }), false],
      [B.doorFrame, box, std({ color: "#C9A24B", metalness: 0.6, roughness: 0.35 }), false],
      [B.pot, cyl, std({ color: "#F4F4F2", roughness: 0.3 }), shadows],
      [B.shrub, ball, std({ color: "#4E8F3A", flatShading: true }), shadows],
      [B.wall, box, granite("#FFFFFF"), false],
    ];
    for (const [b, g, m, cast] of parts) {
      const im = b.build(g, m, cast);
      if (im) meshes.push(im);
    }

    // ---- Dốc xuống hầm: mặt dốc, tường hai bên (lộ dưới mặt đất + lan can đá), miệng hầm tối ----
    for (const r of kit.ramps) {
      const L = Math.hypot(r.b.x - r.a.x, r.b.y - r.a.y);
      const fx = (r.b.x - r.a.x) / L;
      const fy = (r.b.y - r.a.y) / L;
      const rx = fy * (r.width / 2);
      const ry = -fx * (r.width / 2);
      const P = (x: number, y: number, z: number) => [x, z, -y];
      const quad = (pts: number[][]) => [...pts[0], ...pts[1], ...pts[2], ...pts[0], ...pts[2], ...pts[3]];
      const surf = new THREE.BufferGeometry();
      surf.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          quad([P(r.a.x - rx, r.a.y - ry, 0.01), P(r.b.x - rx, r.b.y - ry, -r.depth), P(r.b.x + rx, r.b.y + ry, -r.depth), P(r.a.x + rx, r.a.y + ry, 0.01)]),
          3,
        ),
      );
      surf.computeVertexNormals();
      // thành hầm bê tông dưới mặt đất (hai bên; s = +1 là phía tòa nhà – bên phải khi đi xuống)
      const walls = new THREE.BufferGeometry();
      const wv: number[] = [];
      for (const s of [-1, 1]) {
        const x0 = r.a.x + s * rx;
        const y0 = r.a.y + s * ry;
        const x1 = r.b.x + s * rx;
        const y1 = r.b.y + s * ry;
        wv.push(...quad([P(x0, y0, 0.01), P(x1, y1, -r.depth), P(x1, y1, 0.02), P(x0, y0, 0.02)]));
      }
      walls.setAttribute("position", new THREE.Float32BufferAttribute(wv, 3));
      walls.computeVertexNormals();
      const mouth = new THREE.BufferGeometry();
      mouth.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          quad([P(r.b.x - rx, r.b.y - ry, -r.depth), P(r.b.x + rx, r.b.y + ry, -r.depth), P(r.b.x + rx, r.b.y + ry, 0.02), P(r.b.x - rx, r.b.y - ry, 0.02)]),
          3,
        ),
      );
      mouth.computeVertexNormals();
      dispose.push(surf, walls, mouth);
      const asphalt = std({ color: "#4B4F57", roughness: 0.95, side: THREE.DoubleSide });
      const wallMat = std({ color: "#9A9C9E", roughness: 0.9, side: THREE.DoubleSide });
      const dark = new THREE.MeshBasicMaterial({ color: "#0B0B0D", side: THREE.DoubleSide });
      dispose.push(dark);
      const sm = new THREE.Mesh(surf, asphalt);
      sm.receiveShadow = true;
      meshes.push(sm, new THREE.Mesh(walls, wallMat), new THREE.Mesh(mouth, dark));

      // Chi tiết theo ảnh: lan can thép phía ngoài, vạch vàng đen ở mép dốc, dầm + biển "HẦM XE" trên miệng hầm,
      // thanh chắn đỏ trắng ở đầu dốc (phía tòa nhà)
      const ang = Math.atan2(fy, fx);
      const hazard = stripeTexture("#F2C230", "#1C1C1C");
      hazard.repeat.set(Math.round(L / 0.6), 1);
      const barTex = stripeTexture("#D62828", "#FFFFFF");
      barTex.repeat.set(Math.round(r.width / 0.6), 1);
      const signTex = signTexture("HẦM XE", "#1F4E8C", "#FFFFFF");
      dispose.push(hazard, barTex, signTex);
      const steel = std({ color: "#B9BEC3", metalness: 0.6, roughness: 0.35 });
      const place = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, rotY = ang) => {
        const mesh = new THREE.Mesh(box, mat);
        mesh.position.set(x, z, -y);
        mesh.rotation.y = rotY;
        mesh.scale.set(sx, sy, sz);
        meshes.push(mesh);
        return mesh;
      };
      for (const s of [-1, 1]) {
        // vạch vàng đen dọc mép dốc (trên mặt đất)
        const cx = (r.a.x + r.b.x) / 2 + s * rx * 1.04;
        const cy = (r.a.y + r.b.y) / 2 + s * ry * 1.04;
        place(std({ map: hazard, roughness: 0.6 }), cx, cy, 0.07, L, 0.14, 0.3);
      }
      // lan can thép phía ngoài (bên trái khi đi xuống): trụ mỗi 1,5 m + 2 thanh ngang
      const ox = -rx * 1.1;
      const oy = -ry * 1.1;
      for (let t = 0; t <= L + 0.01; t += 1.5) place(steel, r.a.x + fx * t + ox, r.a.y + fy * t + oy, 0.55, 0.06, 1.1, 0.06);
      for (const h of [0.55, 1.1]) place(steel, (r.a.x + r.b.x) / 2 + ox, (r.a.y + r.b.y) / 2 + oy, h, L, 0.05, 0.05);
      // dầm ngang trên miệng hầm + biển
      place(std({ color: "#6F7275", roughness: 0.8 }), r.b.x, r.b.y, -0.35, 0.8, 0.7, r.width + 0.6);
      const sign = new THREE.Mesh(plane, std({ map: signTex, roughness: 0.5 }));
      sign.position.set(r.b.x - fx * 0.42, -0.35, -(r.b.y - fy * 0.42));
      sign.rotation.y = ang - Math.PI / 2;
      sign.scale.set(2.4, 0.5, 1);
      meshes.push(sign);
      // thanh chắn ở đầu dốc: hộp đỏ phía tòa nhà + cần chắn sọc đỏ trắng ngang dốc
      const px = r.a.x + rx * 0.85 + fx * 0.6;
      const py = r.a.y + ry * 0.85 + fy * 0.6;
      place(std({ color: "#C62828", roughness: 0.5 }), px, py, 0.55, 0.35, 1.1, 0.35);
      const armLen = r.width * 0.9;
      place(
        std({ map: barTex, roughness: 0.5 }),
        r.a.x + fx * 0.6 + rx * (0.85 - armLen / r.width),
        r.a.y + fy * 0.6 + ry * (0.85 - armLen / r.width),
        1.0,
        armLen,
        0.08,
        0.08,
        ang + Math.PI / 2,
      );
    }
    return { meshes, dispose };
  }, [kit, shadows]);
  useEffect(() => () => built.dispose.forEach((d) => d.dispose()), [built]);
  return (
    <>
      {built.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
}
