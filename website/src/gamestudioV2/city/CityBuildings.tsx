import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { DRACO_PATH } from "@/journey/shells";
import { CITY_BUILDINGS } from "./buildingLibrary";

/** Một căn nhà cần vẽ: mẫu, vị trí mặt bằng (tâm), hướng mặt tiền (rad quanh trục đứng, 0 = mặt tiền nhìn +Z), phóng, màu tường. */
export interface BuildingInstance {
  model: string;
  x: number;
  z: number;
  rotY: number;
  sx: number;
  sz: number;
  color: string;
}

/**
 * Vật liệu nhà phố dùng chung: màu đỉnh (vai trò vật liệu) + tô màu tường bằng màu từng căn (instanceColor)
 * theo thuộc tính `wallMask` (1 tường chính, 0,6 tường phụ, 0,35 gạch, 0 chi tiết giữ màu).
 */
export function makeBuildingMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float wallMask;").replace(
      "#include <color_vertex>",
      /* glsl */ `
      vColor = vec4( 1.0 );
      #ifdef USE_COLOR
        vColor.rgb = color.rgb;
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = mix( color.rgb, instanceColor.rgb * mix( 0.8, 1.0, wallMask ), wallMask );
        #endif
      #endif
      `,
    );
  };
  m.customProgramCacheKey = () => "gs2-city-building-v2";
  return m;
}

/**
 * Hình học từng mẫu, dùng chung cho mọi InstancedMesh. Mặt nạ tô tường nằm ở uv.x (xem build_buildings.py)
 * → chép sang thuộc tính `wallMask`, bỏ uv (không có texture).
 */
export function useBuildingGeometries(): Map<string, THREE.BufferGeometry> {
  const gltf = useGLTF(CITY_BUILDINGS.url, DRACO_PATH);
  return useMemo(() => {
    const out = new Map<string, THREE.BufferGeometry>();
    for (const m of CITY_BUILDINGS.models) {
      const node = gltf.scene.getObjectByName(m.name) as THREE.Mesh | undefined;
      const mesh = (node?.isMesh ? node : node?.children.find((c) => (c as THREE.Mesh).isMesh)) as THREE.Mesh | undefined;
      if (!mesh) continue;
      const geo = mesh.geometry.clone();
      const uv = geo.getAttribute("uv");
      const mask = new Float32Array(geo.getAttribute("position").count);
      if (uv) for (let i = 0; i < mask.length; i++) mask[i] = uv.getX(i);
      geo.setAttribute("wallMask", new THREE.BufferAttribute(mask, 1));
      geo.deleteAttribute("uv");
      out.set(m.name, geo);
    }
    return out;
  }, [gltf.scene]);
}

/** Vẽ hàng loạt: mỗi mẫu một InstancedMesh (1 lần vẽ / mẫu), màu tường riêng từng căn. */
export function CityBuildings({ items, shadows = true }: { items: readonly BuildingInstance[]; shadows?: boolean }) {
  const geos = useBuildingGeometries();
  const material = useMemo(makeBuildingMaterial, []);
  useEffect(() => () => material.dispose(), [material]);
  const meshes = useMemo(() => {
    const groups = new Map<string, BuildingInstance[]>();
    for (const it of items) {
      const g = groups.get(it.model);
      if (g) g.push(it);
      else groups.set(it.model, [it]);
    }
    const list: THREE.InstancedMesh[] = [];
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const col = new THREE.Color();
    for (const [name, arr] of groups) {
      const geo = geos.get(name);
      if (!geo) continue;
      const im = new THREE.InstancedMesh(geo, material, arr.length);
      arr.forEach((it, i) => {
        q.setFromAxisAngle(up, it.rotY);
        m4.compose(new THREE.Vector3(it.x, 0, it.z), q, new THREE.Vector3(it.sx, 1, it.sz));
        im.setMatrixAt(i, m4);
        im.setColorAt(i, col.set(it.color));
      });
      im.castShadow = shadows;
      im.receiveShadow = shadows;
      im.computeBoundingSphere();
      im.name = name;
      list.push(im);
    }
    return list;
  }, [items, geos, material]);
  useEffect(() => () => meshes.forEach((m) => m.dispose()), [meshes]);
  return (
    <group>
      {meshes.map((m) => (
        <primitive key={m.name} object={m} />
      ))}
    </group>
  );
}

export function preloadCityBuildings() {
  useGLTF.preload(CITY_BUILDINGS.url, DRACO_PATH);
}
