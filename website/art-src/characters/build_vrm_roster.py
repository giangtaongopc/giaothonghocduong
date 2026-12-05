# Blender 4.5 + VRM Add-on 4.10.5.
# blender -b --python build_vrm_roster.py -- <thư mục chứa hai VRM THPT> <thư mục xuất> [primary|middle|adult|senior ...]
# Hai VRM THPT là bản CC0 phái sinh có nguồn trong public/gs2/assets/vrm/SOURCE.md.
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

SOURCE, OUTPUT, *SELECTED = sys.argv[sys.argv.index("--") + 1:]
ADDON = "bl_ext.user_default.vrm"

# Mốc theo tỷ lệ chiều cao gốc (đất, gần gối, hông, vai, chân đầu, đỉnh đầu).
# Các tỷ lệ biên tập VRM này dành cho thư viện lab, không phải kích thước vùng mù.
STATIONS = [0, 0.28, 0.52, 0.78, 0.85, 1]
PROFILES = {
    "primary": ("Tiểu học", [0, .20, .39, .58, .63, .79], [.83, .81, .82, .83, .93, 1.035]),
    "middle": ("THCS", [0, .25, .47, .71, .77, .925], [.94, .92, .92, .93, .97, 1]),
    "adult": ("Người lớn", [0, .29, .54, .815, .888, 1.035], [1.08, 1.08, 1.1, 1.115, 1.03, .985]),
    "senior": ("Người cao tuổi", [0, .275, .50, .745, .811, .96], [1.03, 1.01, 1.07, 1.04, 1.01, 1]),
}


def remap(points, height, target, widths):
    z = points[:, 2] / height
    moved = points.copy()
    moved[:, 0] *= np.interp(z, STATIONS, widths)
    moved[:, 1] *= np.interp(z, STATIONS, widths)
    moved[:, 2] = (np.interp(z, STATIONS, target) + np.maximum(z - 1, 0) + np.minimum(z, 0)) * height
    return moved


def move_points(collection, matrix, height, target, widths, compact_hair=False):
    values = np.empty(len(collection) * 3, dtype=np.float32)
    collection.foreach_get("co", values)
    points = values.reshape(-1, 3)
    world = points @ np.asarray(matrix.to_3x3()).T + np.asarray(matrix.translation)
    if compact_hair:
        # Thu phần tóc ngoài hộp sọ và nâng đuôi tóc, giữ nguyên chân tóc.
        side = np.maximum(np.abs(world[:, 0]) - .075, 0)
        world[:, 0] -= np.sign(world[:, 0]) * side * .57
        world[:, 2] += side * .50
    inverse = matrix.inverted()
    local = remap(world, height, target, widths) @ np.asarray(inverse.to_3x3()).T
    collection.foreach_set("co", np.asarray(local + np.asarray(inverse.translation), dtype=np.float32).ravel())


def gray_hair(meshes):
    images = {
        n.image
        for mesh in meshes
        for slot in mesh.material_slots if slot.material and "HAIR" in slot.material.name and slot.material.node_tree
        for n in slot.material.node_tree.nodes
        if n.type == "TEX_IMAGE" and n.image and not any(k in n.image.name.lower() for k in ("nml", "matcap", "shader", "_spe", "_out"))
    }
    for image in images:
        rgba = np.empty(len(image.pixels), dtype=np.float32)
        image.pixels.foreach_get(rgba)
        view = rgba.reshape(-1, 4)
        shade = np.clip(.50 + view[:, :3].mean(axis=1) * 1.3, 0, .95)
        view[:, :3] = shade[:, None] * np.array([.96, .98, 1])
        image.pixels.foreach_set(rgba)
        image.update()
        image.pack()


def adult_clothes(meshes, sex, senior):
    body = next(mesh for mesh in meshes if mesh.name.startswith("Body"))
    bm = bmesh.new()
    bm.from_mesh(body.data)
    materials = [slot.material.name if slot.material else "" for slot in body.material_slots]
    ties = [face for face in bm.faces if "Accessory_Tie" in materials[face.material_index]]
    bmesh.ops.delete(bm, geom=ties, context="FACES")
    if sex == "FEMALE" and senior:
        skirt = {v for face in bm.faces if "Bottoms" in materials[face.material_index] for v in face.verts}
        if skirt:
            # Hạ gấu váy, giữ nguyên đai. Nới nếp gấu để không bó sát đùi.
            matrix = body.matrix_world.copy()
            inverse = matrix.inverted()
            waist = max((matrix @ vertex.co).z for vertex in skirt)
            for vertex in skirt:
                point = matrix @ vertex.co
                distance = waist - point.z
                point.z -= distance * .28
                point.x *= 1 + distance * .33
                vertex.co = inverse @ point
    bm.to_mesh(body.data)
    bm.free()
    body.data.update()


def build(profile, sex):
    label, target, widths = PROFILES[profile]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module=ADDON)
    path = os.path.join(SOURCE, f"CHAR-STUDENT-{sex}-VRM-001.vrm")
    bpy.ops.import_scene.vrm(filepath=path)
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    height = max((o.matrix_world @ Vector(corner)).z for o in meshes for corner in o.bound_box)
    assert 1.3 < height < 2, f"Tỷ lệ VRM đầu vào ngoài dự kiến: {height}"
    for mesh in meshes:
        matrix = mesh.matrix_world.copy()
        compact_hair = profile == "senior" and sex == "FEMALE" and mesh.name.startswith("Hair")
        if mesh.data.shape_keys:
            for key in mesh.data.shape_keys.key_blocks:
                move_points(key.data, matrix, height, target, widths, compact_hair)
        move_points(mesh.data.vertices, matrix, height, target, widths, compact_hair)
        mesh.data.update()

    bpy.context.view_layer.objects.active = arm
    with bpy.context.temp_override(active_object=arm, object=arm, selected_objects=[arm], selected_editable_objects=[arm]):
        bpy.ops.object.mode_set(mode="EDIT")
        matrix = arm.matrix_world.copy()
        inverse = matrix.inverted()
        # Chụp lại các đầu mút trước vì Blender đồng bộ đầu mút của xương nối cha.
        segments = [(b, b.use_connect, b.roll, matrix @ b.head, matrix @ b.tail) for b in arm.data.edit_bones]
        for bone, *_ in segments:
            bone.use_connect = False
        points = np.asarray([p for *_, head, tail in segments for p in (head, tail)])
        moved = remap(points, height, target, widths)
        for index, (bone, _, roll, *_) in enumerate(segments):
            bone.head = inverse @ Vector(moved[index * 2])
            bone.tail = inverse @ Vector(moved[index * 2 + 1])
            bone.roll = roll
        for bone, connected, *_ in segments:
            bone.use_connect = connected
        bpy.ops.object.mode_set(mode="OBJECT")

    if profile in ("adult", "senior"):
        adult_clothes(meshes, sex, profile == "senior")
    if profile == "senior":
        gray_hair(meshes)
    for image in bpy.data.images:
        width, height_px = image.size
        if max(width, height_px) > 512:
            factor = 512 / max(width, height_px)
            image.scale(max(1, round(width * factor)), max(1, round(height_px * factor)))
            image.pack()
    meta = arm.data.vrm_addon_extension.vrm0.meta
    assert meta.license_name == "CC0" and "VRoid Project" in meta.author
    meta.title = f"{label} – {'Nam' if sex == 'MALE' else 'Nữ'} – Giao thông học đường"
    out = os.path.join(OUTPUT, f"CHAR-{profile.upper()}-{sex}-VRM-001.vrm")
    bpy.ops.object.select_all(action="SELECT")
    result = bpy.ops.export_scene.vrm(filepath=out)
    assert result == {"FINISHED"} and os.path.isfile(out), (out, result)
    print("VRM_ROSTER", profile, sex, os.path.getsize(out), flush=True)


os.makedirs(OUTPUT, exist_ok=True)
for profile in SELECTED or PROFILES:
    for sex in ("MALE", "FEMALE"):
        build(profile, sex)
