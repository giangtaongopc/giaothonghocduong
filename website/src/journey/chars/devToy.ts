// Trang xem thử nhân vật kiểu đồ chơi (chỉ khi phát triển: /_toysheet.html). Tham số: a=walk|idle, t (pha bước), ry, z=1|2.

import * as THREE from "three";
import { makeToy, type ToyLook } from "./toy";
import { toyScooter, toyBicycle } from "./toyVehicles";
import { seatToy } from "./toyTraffic";
import { buildToyTraffic } from "./toyLibrary";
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
} else if (scene === "gait") {
  // dải khung hình chu kỳ bước: hàng trên đi bộ, hàng dưới chạy; nhìn ngang (ry = −π/2)
  const N = 8;
  const only = q.get("run");
  for (const [row, run] of (only !== null
    ? [[0, Number(only)]]
    : [
        [0, 0],
        [1, 1],
      ]) as [number, number][])
    for (let i = 0; i < N; i++) {
      const t = makeToy(TOY_ROLES[0].look);
      t.pose((i / N) * Math.PI * 2, 1, 0, run);
      t.root.position.set((i - (N - 1) / 2) * 0.9, 0, row * -2.5);
      t.root.rotation.y = Number(q.get("ry") ?? -Math.PI / 2);
      s.add(t.root);
    }
  cam.position.set(0, 0.9, only !== null ? 9 : 11);
  cam.lookAt(0, 0.6, only !== null ? 0 : -1.2);
} else if (scene === "traffic") {
  // dòng xe đã nướng (như trong game): màu sơn nhân vào, kính trong suốt
  const models = buildToyTraffic();
  const body = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.1 });
  const COLORS = ["#E85D4A", "#3F7FBF", "#F2C14E", "#3BAA6E", "#8A5AC8", "#F28FB0", "#E9ECEF", "#2F5D8C", "#2FA37A", "#D94A3A", "#5A6B7E"];
  const only = q.get("only");
  const keys = Object.keys(models).filter((k) => !only || only.split(",").some((o) => k.startsWith(o)));
  let x = 0;
  keys.forEach((k, i) => {
    const m = models[k];
    const g = new THREE.Group();
    const paint = body.clone();
    paint.color.set(COLORS[i % COLORS.length]);
    g.add(new THREE.Mesh(m.paint, paint), new THREE.Mesh(m.fixed, body));
    if (m.glass) g.add(new THREE.Mesh(m.glass, glass));
    g.children.forEach((c) => (c.castShadow = true));
    const w = k.startsWith("motorbike") ? 1.1 : k.startsWith("car") ? 5 : 11.5;
    g.position.x = x + w / 2;
    x += w;
    g.rotation.y = Number(q.get("ry") || 0.5);
    s.add(g);
  });
  s.children.filter((c) => c instanceof THREE.Group).forEach((c) => (c.position.x -= x / 2));
  ground.scale.set(4, 4, 1);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 15, bottom: -10 });
  sun.shadow.camera.updateProjectionMatrix();
  const d = Number(q.get("dist") || x * 0.9 + 3);
  cam.position.set(0, d * 0.35, d);
  cam.lookAt(0, 1, 0);
} else if (scene === "bike") {
  const bike = toyBicycle("#2E86AB");
  seatToy(bike, { ...TOY_ROLES[0].look, helmet: "#F5C431" }, 0, "high", 0.15);
  const bike2 = toyScooter("#4F6D7A", true);
  seatToy(bike2, { ...TOY_ROLES[1].look, helmet: "#F28FB0" }, 0, "high", 0.08);
  bike.root.position.x = -0.8;
  bike2.root.position.x = 0.8;
  for (const b of [bike, bike2]) {
    b.root.rotation.y = Number(q.get("ry") || 0.9);
    s.add(b.root);
  }
  cam.position.set(0, 1.5, 5);
  cam.lookAt(0, 0.8, 0);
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
