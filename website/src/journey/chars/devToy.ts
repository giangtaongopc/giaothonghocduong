// Trang xem thử nhân vật kiểu đồ chơi (chỉ khi phát triển: /_toysheet.html). Tham số: a=walk|idle, t (pha bước), ry, z=1|2.

import * as THREE from "three";
import { makeToy, type ToyLook } from "./toy";
import { toyScooter } from "./toyVehicles";
import { bakedToy } from "./bake";
import { PED_LOOKS } from "./looks";

const SKIN = "#F1C29A";
const HAIR = "#2A1E1A";
const WHITE = "#F7F7F2";
const NAVY = "#24336B";

export const TOY_ROLES: { label: string; look: ToyLook }[] = [
  {
    label: "Nam sinh",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "spiky",
      shirt: WHITE,
      bottom: "pants",
      pants: NAVY,
      shoes: "#2B2B30",
      height: 1.5,
      collar: true,
      badge: true,
      scarf: true,
      backpack: "#2F6FD0",
    },
  },
  {
    label: "Nữ sinh",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "ponytail",
      shirt: WHITE,
      bottom: "skirt",
      pants: NAVY,
      shoes: "#2B2B30",
      height: 1.46,
      collar: true,
      badge: true,
      bow: "#24336B",
      backpack: "#E8607A",
    },
  },
  {
    label: "Đội mũ bảo hiểm",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "short",
      shirt: "#F4F4F0",
      longSleeve: true,
      bottom: "shorts",
      pants: NAVY,
      shoes: "#F2F2F2",
      height: 1.48,
      helmet: "#F5C431",
      backpack: "#3BAA6E",
    },
  },
  {
    label: "Em tiểu học",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "bob",
      shirt: WHITE,
      bottom: "shorts",
      pants: NAVY,
      shoes: "#E04A4A",
      height: 1.22,
      collar: true,
      scarf: true,
      backpack: "#F29A2E",
    },
  },
  {
    label: "Mẹ",
    look: { skin: SKIN, hair: HAIR, hairStyle: "bun", shirt: "#E9839B", longSleeve: true, bottom: "pants", pants: "#E8DCC6", shoes: "#8A5A44", height: 1.58 },
  },
  {
    label: "Bố đi làm",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "short",
      shirt: "#BFD8F2",
      longSleeve: true,
      bottom: "pants",
      pants: "#2E3440",
      shoes: "#3A2A22",
      height: 1.66,
      collar: true,
      tie: "#9B2C3A",
    },
  },
  {
    label: "Công nhân",
    look: {
      skin: "#D9A57D",
      hair: HAIR,
      hairStyle: "short",
      shirt: "#5A6B7E",
      longSleeve: true,
      bottom: "pants",
      pants: "#3D4A5A",
      shoes: "#3A2A22",
      height: 1.64,
      helmet: "#F2B21B",
      vest: "#F27A1F",
    },
  },
  {
    label: "Cô bán hàng",
    look: {
      skin: "#E3B08A",
      hair: HAIR,
      hairStyle: "bun",
      shirt: "#8A5A3C",
      longSleeve: true,
      bottom: "pants",
      pants: "#1E1E22",
      shoes: "#5A3A2A",
      height: 1.55,
      nonla: true,
    },
  },
  {
    label: "Anh giao hàng",
    look: {
      skin: SKIN,
      hair: HAIR,
      hairStyle: "short",
      shirt: "#2F5D8C",
      longSleeve: true,
      bottom: "pants",
      pants: "#2B2B30",
      shoes: "#3D3D45",
      height: 1.66,
      helmet: "#E8E8E8",
      box: "#D94A3A",
    },
  },
];

const q = new URLSearchParams(location.search);
const W = Number(q.get("w") || innerWidth);
const H = Number(q.get("h") || innerHeight);
const r = new THREE.WebGLRenderer({ antialias: true });
r.setSize(W, H);
r.setPixelRatio(1);
r.shadowMap.enabled = true;
r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(r.domElement);
const s = new THREE.Scene();
s.background = new THREE.Color("#DCEBF5");
s.add(new THREE.HemisphereLight("#FFFDF5", "#A69C8A", 1.7));
const sun = new THREE.DirectionalLight("#FFF1D6", 2.2);
sun.position.set(4, 9, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 6, bottom: -3 });
s.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshStandardMaterial({ color: "#C9CDD1", roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
s.add(ground);

const scene = q.get("scene") || "sheet";
const cam = new THREE.PerspectiveCamera(28, W / H, 0.05, 100);
const toys: ReturnType<typeof makeToy>[] = [];
const labels = document.getElementById("labels")!;
if (scene === "baked") {
  const N = PED_LOOKS.length;
  PED_LOOKS.forEach((lk, i) => {
    const t = bakedToy(lk, (q.get("d") as "low" | "high") || "low");
    t.root.position.x = (i - (N - 1) / 2) * 0.7;
    t.root.rotation.y = Math.PI + Number(q.get("ry") || 0);
    t.pose(Number(q.get("t") || 1.2) + i * 0.7, q.get("a") === "walk" ? 1 : 0);
    s.add(t.root);
  });
  cam.position.set(0, 1.4, N * 0.7 * 1.1 + 1);
  cam.lookAt(0, 0.75, 0);
} else if (scene === "ride") {
  const bike = toyScooter("#E85D4A");
  const grp = new THREE.Group();
  grp.add(bike.root);
  const driver = makeToy({ ...TOY_ROLES[4].look, helmet: "#4DA3E0" });
  driver.pose(0, 0, 1);
  driver.root.position.copy(bike.seats[0]).setY(bike.seats[0].y - driver.hipSit);
  const kid = makeToy({ ...TOY_ROLES[0].look, helmet: "#F5C431", height: 1.38 });
  kid.pose(0, 0, 1);
  kid.root.position.copy(bike.seats[1]).setY(bike.seats[1].y - kid.hipSit);
  grp.add(driver.root, kid.root);
  grp.rotation.y = Number(q.get("ry") || 0.6);
  s.add(grp);
  cam.position.set(0, 1.5, 4.4);
  cam.lookAt(0, 0.9, 0);
} else {
  const roles = q.get("only")
    ? q
        .get("only")!
        .split(",")
        .map((i) => TOY_ROLES[Number(i)])
    : TOY_ROLES;
  const GAP = 0.85;
  const N = roles.length;
  roles.forEach((role, i) => {
    const t = makeToy(role.look);
    t.root.position.x = (i - (N - 1) / 2) * GAP;
    t.root.rotation.y = Number(q.get("ry") || 0);
    const walk = q.get("a") === "walk";
    t.pose(Number(q.get("t") || 1.2) + i * 0.7, walk ? 1 : 0);
    s.add(t.root);
    toys.push(t);
  });
  const z = q.get("z");
  if (z === "2") {
    cam.position.set(0, 1.25, N * 0.55 + 0.6);
    cam.lookAt(0, 1.18, 0);
  } else {
    cam.position.set(0, 1.35, N * GAP * 1.15 + 1.2);
    cam.lookAt(0, 0.72, 0);
    roles.forEach((role, i) => {
      const p = new THREE.Vector3((i - (N - 1) / 2) * GAP, 0, 0.4).project(cam);
      const div = document.createElement("div");
      div.className = "lb";
      div.textContent = role.label;
      div.style.left = ((p.x + 1) / 2) * W + "px";
      div.style.top = ((1 - p.y) / 2) * H + "px";
      labels.appendChild(div);
    });
  }
}
r.render(s, cam);
(window as unknown as { ready: boolean }).ready = true;
if (q.get("live")) {
  const clock = new THREE.Clock();
  r.setAnimationLoop(() => {
    const ph = clock.getElapsedTime() * 7;
    toys.forEach((t, i) => t.pose(ph + i * 0.7, 1));
    r.render(s, cam);
  });
}
