"""GĐ1 thư viện nhà phố (GameStudio V2 – thành phố hoạt hình từ mạng đường thật).

Nguồn: Quaternius "Ultimate Textured Building Pack" (Dec 2019), bản "Models with Materials" – CC0 1.0
(xem art-src/vendor/quaternius/SOURCE-buildings.md). Gói gốc ở máy chủ dự án, không đưa vào git:
  D:\\giaothonghocduong\\kill-game-3d\\Ultimate Textured Building Pack - Dec 2019-…\\Models with Materials\\Blends

Mỗi mẫu → 1 node "BLD_<tên>" trong một GLB duy nhất, đã:
  * bỏ 2 mẫu có biển hiệu chữ tiếng Anh (1Story_Sign, 2Story_Sign) – chủ dự án cho đơn giản hoá, không cần tên cửa hiệu;
  * gộp thành 1 lưới, màu theo vai trò vật liệu ghi vào màu đỉnh (COLOR_0), 1 vật liệu chung "city_building";
  * TEXCOORD_0.x = mặt nạ tô (0…1): 1 = tường chính, 0,6 = mảng tường phụ, 0,35 = gạch trang trí,
    0 = chi tiết giữ màu → khi vẽ hàng loạt (InstancedMesh) mỗi căn tô một màu tường riêng (không có texture);
  * nén Draco (giải mã bằng /draco/gltf/ đặt sẵn trên web);
  * phóng ×SCALE để 1 tầng ≈ 3,3 m, gốc = tâm mặt bằng tại mặt đất, mặt tiền (cửa, ban công) hướng −Y Blender (= +Z three);
  * giảm lưới (gộp mặt đồng phẳng) để nhẹ cho điện thoại.
Chạy:  blender -b --factory-startup --python build_buildings.py -- <thư mục ra> [--src <thư mục Blends>] [--preview <thư mục ảnh>]
"""
import glob
import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Euler, Vector

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGV[0] if ARGV else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
SRC = ARGV[ARGV.index("--src") + 1] if "--src" in ARGV else (
    "D:/giaothonghocduong/kill-game-3d/Ultimate Textured Building Pack - Dec 2019-20261202T185121Z-1-001/"
    "Ultimate Textured Building Pack - Dec 2019/Models with Materials/Blends"
)
PREVIEW_DIR = ARGV[ARGV.index("--preview") + 1] if "--preview" in ARGV else None

ID = "CITY-BLD-QUAT-001"
FLOOR_M = 3.3  # chiều cao 1 tầng thật (m) – nhịp đô thị, dùng để quy đổi tỉ lệ mẫu
MODEL_FLOOR = 1.32  # chiều cao 1 tầng trong mẫu gốc (đo: 2Story cao 2,75 gồm mái)
SCALE = FLOOR_M / MODEL_FLOOR
SKIP = {"1Story_Sign_Mat", "2Story_Sign_Mat"}

# màu theo vai trò (sRGB) – bảng màu chung của cả thành phố; tường chính được tô lại lúc chạy theo _MASK
ROLE = {
    "Main": ("#E9D8B4", 1.0),
    "Light": ("#F3EBDD", 0.6),
    "Bricks": ("#D7C6A8", 0.35),
    "White": ("#F7F5EF", 0.0),
    "Dark": ("#5E6670", 0.0),  # mái / chân tường
    "Black": ("#2E3238", 0.0),
    "Wood": ("#9A6A45", 0.0),
    "DarkWood": ("#6B4A33", 0.0),
    "DarkBrown": ("#5A3F2E", 0.0),
    "Glass": ("#7FA6C2", 0.0),
    "Windows": ("#DADDE2", 0.0),
    "RoofBricks": ("#B8644A", 0.0),
}


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def shared_material():
    m = bpy.data.materials.get("city_building") or bpy.data.materials.new("city_building")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.85
    attr = nt.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Col"
    nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    return m


def floors_of(name):
    return int(name[0]) if name[0].isdigit() else 1


def process(path, mat):
    name = os.path.basename(path)[:-6]
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.objects = list(src.objects)
    obs = [o for o in dst.objects if o is not None and o.type == "MESH"]
    for o in obs:
        bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = ob.data
    tris_before = sum(len(p.vertices) - 2 for p in me.polygons)
    roles = [m.name.split(".")[0] if m else "Main" for m in me.materials]

    bm = bmesh.new()
    bm.from_mesh(me)
    # gộp mặt đồng phẳng cùng vật liệu (giữ đường viền màu) rồi tam giác hoá
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.0), verts=bm.verts, edges=bm.edges, delimit={"MATERIAL"})
    bmesh.ops.triangulate(bm, faces=bm.faces)
    col = bm.loops.layers.float_color.new("Col")
    for extra in list(bm.loops.layers.uv)[1:]:
        bm.loops.layers.uv.remove(extra)
    uv = bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        role = roles[f.material_index] if f.material_index < len(roles) else "Main"
        hexc, mk = ROLE.get(role, ("#C9C2B6", 0.0))
        c = srgb(hexc) + [1.0]
        for lp in f.loops:
            lp[col] = c
            # mặt nạ tô tường ghi vào UV.x: exporter glTF bỏ alpha của màu đỉnh, Draco không giữ thuộc tính tự đặt
            lp[uv].uv = (mk, 0.0)
    # chuẩn hoá: tâm mặt bằng tại (0,0), đáy z = 0, phóng SCALE
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    cx, cy, z0 = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)
    for v in bm.verts:
        v.co = Vector(((v.co.x - cx) * SCALE, (v.co.y - cy) * SCALE, (v.co.z - z0) * SCALE))
    bm.to_mesh(me)
    bm.free()
    me.color_attributes.active_color = me.color_attributes["Col"]
    me.materials.clear()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = False
    ob.name = me.name = "BLD_" + name.replace("_Mat", "")
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    vs = [v.co for v in me.vertices]
    d = Vector((max(v.x for v in vs) - min(v.x for v in vs), max(v.y for v in vs) - min(v.y for v in vs), max(v.z for v in vs)))
    front = -min(v.y for v in vs)  # mặt tiền nhô ra (ban công, bậc) phía −Y
    return {
        "name": ob.name,
        "source": os.path.basename(path),
        "width": round(d.x, 2),
        "depth": round(d.y, 2),
        "height": round(d.z, 2),
        "floors": floors_of(name),
        "tris": tris,
        "trisSource": tris_before,
        "frontDepth": round(front, 2),
    }, ob


def preview(objs, out_dir):
    scn = bpy.context.scene
    scn.render.engine = "BLENDER_EEVEE_NEXT"
    scn.render.resolution_x, scn.render.resolution_y = 1600, 900
    w = bpy.data.worlds.new("w")
    w.color = (0.75, 0.84, 0.92)
    scn.world = w
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    scn.collection.objects.link(sun)
    sun.rotation_euler = Euler((math.radians(50), 0, math.radians(-30)))
    sun.data.energy = 3.5
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scn.collection.objects.link(cam)
    scn.camera = cam
    cam.data.lens = 35
    half = (len(objs) + 1) // 2
    for k, part in enumerate((objs[:half], objs[half:])):
        x = 0.0
        for o in objs:
            o.hide_render = o not in part
        for o in part:
            w_ = max(v.co.x for v in o.data.vertices) - min(v.co.x for v in o.data.vertices)
            o.location = (x + w_ / 2, 0, 0)
            x += w_ + 2.0
        mid = Vector((x / 2, 0, 5))
        cam.location = mid + Vector((x * 0.18, -x * 0.62, x * 0.22))
        cam.rotation_euler = (mid - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, f"city-buildings-{k + 1}.png")
        bpy.ops.render.render(write_still=True)
    for o in objs:
        o.hide_render = False


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    mat = shared_material()
    meta, objs = [], []
    for path in sorted(glob.glob(os.path.join(SRC, "*.blend"))):
        if os.path.basename(path)[:-6] in SKIP:
            continue
        info, ob = process(path, mat)
        meta.append(info)
        objs.append(ob)
        print("BLD", info)
    # xếp hàng để GLB mở ra xem được; game đọc từng node theo tên và đặt lại vị trí
    for i, o in enumerate(objs):
        o.location = ((i % 6) * 24.0, (i // 6) * 24.0, 0)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    glb = os.path.join(OUT_DIR, ID + ".glb")
    bpy.ops.export_scene.gltf(
        filepath=glb, export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
        export_vertex_color="ACTIVE", export_materials="EXPORT", export_normals=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
        export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_color_quantization=8,
    )
    with open(os.path.join(OUT_DIR, ID + ".json"), "w", encoding="utf-8") as fh:
        json.dump({
            "id": ID,
            "source": "Quaternius – Ultimate Textured Building Pack (Dec 2019), Models with Materials",
            "license": "CC0 1.0",
            "scale": round(SCALE, 4),
            "floorM": FLOOR_M,
            "note": "Kích thước sau khi phóng (m). Mặt tiền hướng +Z (three). UV.x = mặt nạ tô (không có texture): 1 tường chính, 0,6 tường phụ, 0,35 gạch, 0 chi tiết. Nén Draco.",
            "buildings": meta,
        }, fh, ensure_ascii=False, indent=1)
    total = sum(m["tris"] for m in meta)
    print(f"BUILD {ID}: {len(meta)} mẫu, tris {total} (gốc {sum(m['trisSource'] for m in meta)}) -> {glb}")
    if PREVIEW_DIR:
        os.makedirs(PREVIEW_DIR, exist_ok=True)
        preview(objs, PREVIEW_DIR)


if __name__ == "__main__":
    main()
