# GameStudio V9.4 – Nam sinh + nữ sinh VRM (anime 3D, đồng phục Việt Nam) từ mẫu CC0 của VRoid Project.
#
# Chạy (Blender 4.5 LTS + VRM Add-on for Blender 4.10.5, MIT – cài: blender --command extension install-file -r user_default -e <zip>):
#   blender -b --python website/art-src/characters/build_vrm_students.py -- <thư-mục-nguồn> <thư-mục-xuất>
# <thư-mục-nguồn> chứa base_male/Base_Male.vrm, base_female/Base_Female.vrm, hairsample_male/HairSample_Male.vrm,
# hairsample_female/HairSample_Female.vrm (OpenGameArt "VRoid Studio CC0 models", tác giả VRoid Project – metadata trong tệp:
# licenseName CC0, cho mọi người, thương mại, sửa, phân phối lại; xem art-src/vendor/vroid-cc0/SOURCE.md).
#
# Cách làm: lấy mẫu "HairSample" (tóc đẹp + lò xo tóc + mặt + biểu cảm) làm gốc, THAY lưới Body bằng Body mặc đồng phục của
# mẫu "Base" (cùng bộ xương VRoid J_Bip_*), rồi chỉnh texture theo đồng phục học sinh Việt Nam: gi-lê dệt kim xanh than → sơ mi
# trắng (giữ nếp vải), cà vạt / nơ → xanh than, quần → xanh than đậm, mống mắt → nâu, tóc → đen nâu. Texture tối đa 1024 px.
import os
import sys

import bpy
import numpy as np

ARGV = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = ARGV[0], ARGV[1]
ADDON = "bl_ext.user_default.vrm"
NAVY = np.array([0.13, 0.19, 0.42])

KINDS = {
    "male": dict(hair="hairsample_male/HairSample_Male.vrm", base="base_male/Base_Male.vrm", out="CHAR-STUDENT-MALE-VRM-001.vrm",
                 title="Nam sinh THPT – Giao thông học đường"),
    "female": dict(hair="hairsample_female/HairSample_Female.vrm", base="base_female/Base_Female.vrm", out="CHAR-STUDENT-FEMALE-VRM-001.vrm",
                   title="Nữ sinh THPT – Giao thông học đường"),
}


def lum(rgb):
    return rgb[:, 0] * 0.3 + rgb[:, 1] * 0.59 + rgb[:, 2] * 0.11


def edit(img, fn):
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
    px[:, :3] = np.clip(fn(px[:, :3].copy()), 0, 1)
    img.pixels[:] = px.ravel()
    img.update()
    img.pack()


def vest_to_shirt(rgb):
    """Gi-lê dệt kim xanh than (tối, ngả xanh) → sơ mi trắng, giữ sáng tối của nếp vải."""
    l = lum(rgb)
    m = (l < 0.30) & (rgb[:, 2] >= rgb[:, 0] - 0.01)
    v = 0.88 + 0.12 * np.clip(l[m] / 0.30, 0, 1)
    rgb[m] = np.stack([v * 0.97, v * 0.98, v], axis=1)
    return rgb


def to_navy(rgb):
    l = lum(rgb)
    k = np.clip(l / max(1e-3, float(np.percentile(l, 92))), 0, 1.2)
    return NAVY[None, :] * (0.45 + 0.75 * k[:, None])


def darker_navy(rgb):
    l = lum(rgb)
    return l[:, None] * np.array([0.85, 0.95, 1.5])[None, :] + np.array([0.012, 0.016, 0.04])[None, :]


def iris_brown(rgb):
    l = lum(rgb)
    hi = l > 0.82  # điểm sáng giữ nguyên
    out = l[:, None] * np.array([1.05, 0.66, 0.42])[None, :] * 1.15
    out[hi] = rgb[hi]
    return out


def hair_dark(rgb):
    l = lum(rgb)
    return l[:, None] * np.array([0.55, 0.44, 0.40])[None, :] * 0.85 + 0.015


def images_of(obj, keyword):
    out = set()
    for s in obj.material_slots:
        m = s.material
        if not m or keyword not in m.name or not m.node_tree:
            continue
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image and "Shader_" not in n.image.name and "Matcap" not in n.image.name and "nml" not in n.image.name:
                out.add(n.image)
    return out


def remove_top_islands(obj, zmin):
    """Xoá các mảnh lưới liền có đỉnh cao hơn zmin (tai mèo phụ kiện của mẫu tóc nữ – đỉnh 1,668 m; tóc thật ≤ 1,65 m)."""
    import bmesh

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    seen, dead = set(), []
    for v in bm.verts:
        if v in seen:
            continue
        comp, stack = [], [v]
        seen.add(v)
        while stack:
            x = stack.pop()
            comp.append(x)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y not in seen:
                    seen.add(y)
                    stack.append(y)
        if max((obj.matrix_world @ c.co).z for c in comp) > zmin:
            dead += comp
    bmesh.ops.delete(bm, geom=dead, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    print("REMOVED_VERTS", obj.name, len(dead))


# cỡ texture theo vai trò (điện thoại): mặt + áo 1024, tóc / mắt / quần váy 512, da thân + normal + giày 256
def tex_limit(name):
    n = name.lower()
    if "_nml" in n or "shoes" in n or "body_00" in n or "matcap" in n or "_out" in n or "_spe" in n:
        return 256
    if "face_00" in n or "tops" in n:
        return 1024
    return 512


def build(kind):
    cfg = KINDS[kind]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module=ADDON)
    bpy.ops.import_scene.vrm(filepath=os.path.join(SRC, cfg["hair"]))
    tgt_arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    if kind == "female":
        for o in [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("Hair")]:
            remove_top_islands(o, 1.655)
    tgt_objs = set(bpy.data.objects)
    bpy.ops.import_scene.vrm(filepath=os.path.join(SRC, cfg["base"]))
    new_objs = [o for o in bpy.data.objects if o not in tgt_objs]
    base_arm = next(o for o in new_objs if o.type == "ARMATURE")
    base_body = next(o for o in new_objs if o.type == "MESH" and o.name.startswith("Body"))
    # cùng bộ xương VRoid? đo lệch vị trí xương
    # bỏ xương gốc (Root ở điểm 0) – chỉ so các xương cơ thể
    common = [b for b in base_arm.data.bones if b.name in tgt_arm.data.bones and "Root" not in b.name]
    for b in common:
        o = tgt_arm.data.bones[b.name].head_local - b.head_local
        if abs(o.z - 0.0338) > 0.005 and kind == "female":
            print("ODD", b.name, tuple(round(x, 4) for x in o))
    offs = [tgt_arm.data.bones[b.name].head_local - b.head_local for b in common]
    mean = sum(offs, offs[0] * 0) / len(offs)
    spread = max((o - mean).length for o in offs)
    print(f"BONE_OFFSET {kind} {tuple(round(x, 4) for x in mean)} spread {spread:.4f}")
    assert spread < 0.005, "bộ xương hai mẫu khác tỉ lệ – không ghép thân được"
    # lệch đều (vd. mẫu tóc đi giày có gót): hạ xương + mặt + tóc của mẫu gốc về đúng thân đồng phục; thêm xương chỉ thân mới có (váy)
    bpy.context.view_layer.objects.active = tgt_arm
    with bpy.context.temp_override(active_object=tgt_arm, object=tgt_arm, selected_objects=[tgt_arm], selected_editable_objects=[tgt_arm]):
        bpy.ops.object.mode_set(mode="EDIT")
        eb = tgt_arm.data.edit_bones
        if mean.length > 1e-4:
            for e in eb:
                e.head -= mean
                e.tail -= mean
        bb = base_arm.data.bones
        for b in bb:
            if b.name in eb:
                continue
            ne = eb.new(b.name)
            ne.head, ne.tail = b.head_local.copy(), b.tail_local.copy()
            if b.parent and b.parent.name in eb:
                ne.parent = eb[b.parent.name]
            print("ADD_BONE", b.name)
        bpy.ops.object.mode_set(mode="OBJECT")
    if mean.length > 1e-4:
        for o in tgt_objs:
            if o.type == "MESH" and not o.name.startswith("Body"):
                for v in o.data.vertices:
                    v.co -= mean
                if o.data.shape_keys:
                    for kb in o.data.shape_keys.key_blocks:
                        for d in kb.data:
                            d.co -= mean
    old_body = next(o for o in tgt_objs if o.type == "MESH" and o.name.startswith("Body"))
    bpy.data.objects.remove(old_body, do_unlink=True)
    mw = base_body.matrix_world.copy()
    base_body.parent = tgt_arm
    base_body.matrix_world = mw
    for md in base_body.modifiers:
        if md.type == "ARMATURE":
            md.object = tgt_arm
    base_body.name = "Body"
    for o in new_objs:
        if o is not base_body:
            bpy.data.objects.remove(o, do_unlink=True)
    # đồng phục Việt Nam
    for img in images_of(base_body, "Tops"):
        edit(img, vest_to_shirt)
    for img in images_of(base_body, "Accessory_Tie"):
        edit(img, to_navy)
    if kind == "male":
        for img in images_of(base_body, "Bottoms"):
            edit(img, darker_navy)
    face = next(o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("Face"))
    for img in images_of(face, "EyeIris"):
        edit(img, iris_brown)
    for o in bpy.data.objects:
        if o.type == "MESH" and o.name.startswith("Hair"):
            for img in images_of(o, "HAIR"):
                edit(img, hair_dark)
    # texture theo vai trò (điện thoại)
    for img in bpy.data.images:
        lim = tex_limit(img.name)
        if img.size[0] > lim or img.size[1] > lim:
            k = lim / max(img.size)
            img.scale(max(1, int(img.size[0] * k)), max(1, int(img.size[1] * k)))
            img.pack()
    meta = tgt_arm.data.vrm_addon_extension.vrm0.meta
    meta.title = cfg["title"]
    meta.author = "Dự án Giao thông học đường (dựa trên mẫu CC0 của VRoid Project)"
    meta.version = "0.1.0"
    meta.allowed_user_name = "Everyone"
    meta.commercial_ussage_name = "Allow"
    meta.violent_ussage_name = "Disallow"
    meta.sexual_ussage_name = "Disallow"
    meta.license_name = "CC0"
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, cfg["out"])
    bpy.ops.object.select_all(action="SELECT")
    r = bpy.ops.export_scene.vrm(filepath=path)
    print(f"BUILD {kind} {r} -> {path} {os.path.getsize(path) / 1e6:.1f} MB")


for k in KINDS:
    build(k)
