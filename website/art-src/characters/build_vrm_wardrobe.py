"""Blender 4.5: blender -b --python-exit-code 1 --python build_vrm_wardrobe.py -- <out>.

Giải mã dữ liệu fitting CC0 từ snapshot ffunch. Công thức fitting / bố trí
buffer tham khảo avatar-core.js (MIT), xem SOURCE.md cạnh các tệp xuất.
"""
import gzip
import json
import math
import sys
import tempfile
import urllib.request
from pathlib import Path

import bpy
import numpy as np

OUT = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
PIN = "1435345c66da752e0e7a3b6cbae2c09bb1766c98"
ROOT = f"https://raw.githubusercontent.com/ffunch/vrm-avatar-maker/{PIN}/web/assets/"
PARTS = {"short02": "side-part", "toigo_blunt_bob": "bob", "ponytail01": "ponytail",
         "culturalibre_motorcycle_helmet": "helmet", "toigo_wool_pants": "trousers"}


def get(path):
    with urllib.request.urlopen(ROOT + path, timeout=30) as response:
        return response.read()


def section(data, spec):
    offset, count, kind = spec[:3]
    return np.frombuffer(data, dtype={"I": "<u4", "f": "<f4"}[kind], count=count, offset=offset)


def make_mesh(name, vertices, triangles, uv=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], triangles)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    for polygon in data.polygons:
        polygon.use_smooth = True
    if uv is not None:
        layer = data.uv_layers.new()
        for loop in data.loops:
            x, y = uv[loop.vertex_index]
            # Dữ liệu OBJ có gốc dưới; Blender tự đổi trục V khi xuất glTF.
            layer.data[loop.index].uv = (x, y)
    return obj


def make_material(name, color, image=None, cutout=False):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = .72
    material.use_backface_culling = False
    if image:
        tex = material.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = image
        material.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
        if cutout:
            material.surface_render_method = "DITHERED"
            material.node_tree.links.new(tex.outputs["Alpha"], shader.inputs["Alpha"])
    return material


def export(name):
    path = OUT / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_lights=False, export_cameras=False)
    print(f"WARDROBE {name} {path.stat().st_size}", flush=True)


def make_part(source, name, base, tmp):
    meta = json.loads(get(f"items/{source}.json"))
    data = gzip.decompress(get(f"items/{source}.bin.gz"))
    layout = meta["layout"]
    refs = section(data, layout["refs"]).reshape(-1, 3)
    weights = section(data, layout["weights"]).reshape(-1, 3)
    offsets = section(data, layout["offsets"]).reshape(-1, 3)
    scale = []
    for axis, coord in zip("xyz", range(3)):
        a, b, rest = meta["scale"][axis]
        scale.append(abs(base[a, coord] - base[b, coord]) / rest)
    fitted = np.sum(base[refs] * weights[:, :, None], axis=1) + offsets * scale
    source_vertices = section(data, layout["source"])
    xyz = fitted[source_vertices] * .1
    if name != "trousers":
        # Mốc chuẩn tại đỉnh sọ, hướng nhìn +Z trong GLB.
        xyz[:, 1] -= .85
        xyz[:, 2] -= .055
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj = make_mesh(name, xyz[:, [0, 2, 1]] * [1, -1, 1],
                    section(data, layout["indices"]).reshape(-1, 3),
                    section(data, layout["uv"]).reshape(-1, 2))
    image_file = tmp / meta["texture"]
    image_file.write_bytes(get("textures/" + meta["texture"]))
    image = bpy.data.images.load(str(image_file))
    ratio = min(1, 512 / max(image.size))
    if ratio < 1:
        image.scale(*(max(1, round(n * ratio)) for n in image.size))
    # PNG/JPEG chuẩn glTF để loader đang dùng tải trực tiếp.
    image.file_format = "PNG"
    image_path = tmp / f"{name}.png"
    image.save(filepath=str(image_path))
    image = bpy.data.images.load(str(image_path))
    image.pack()
    material_name = {"helmet": "Helmet", "trousers": "Bottoms_Wool"}.get(name, "Hair_00_HAIR")
    obj.data.materials.append(make_material(material_name, (1, 1, 1), image, meta["cutout"]))
    export(name)


def scarf():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    red = make_material("Khăn quàng đỏ", (.54, .022, .033))

    def cloth(name, path):
        # Hai bề mặt gấp mép từ một dải vải cong, vân nếp chạy dọc dải.
        vertices = []
        columns = 9
        for center, width, angle in path:
            x, y, z = center
            y -= max(-y - .018, 0) * .48
            for i in range(columns):
                u = i / (columns - 1) * 2 - 1
                fold = math.cos(u * math.pi * 2) * .0017 * (1 - abs(u))
                vertices.append((x + u * width * math.cos(angle), y + fold, z + u * width * math.sin(angle)))
        faces = [(i * columns + j, i * columns + j + 1, (i + 1) * columns + j + 1, (i + 1) * columns + j)
                 for i in range(len(path) - 1) for j in range(columns - 1)]
        obj = make_mesh(name, vertices, faces)
        obj.data.materials.append(red)
        thick = obj.modifiers.new("Độ dày vải", "SOLIDIFY")
        thick.thickness = .0011
        smooth = obj.modifiers.new("Nếp vải", "SUBSURF")
        smooth.levels = 1
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=thick.name)
        bpy.ops.object.modifier_apply(modifier=smooth.name)

    # Vòng theo đỉnh vai, từ nút trước qua sau gáy. Hai đầu khăn có độ dài lệch nhẹ.
    for side in (-1, 1):
        cloth("Vòng khăn", [
            ((0, -.078, -.099), .007, .3), ((side * .034, -.058, -.078), .015, 1.1),
            ((side * .062, -.023, -.031), .021, 1.4), ((side * .060, .028, -.018), .019, 1.5),
            ((side * .038, .053, -.005), .016, 1.5), ((0, .057, -.004), .015, 1.5),
        ])
        cloth("Đầu khăn", [
            ((0, -.080, -.095), .008, .1), ((side * .013, -.085, -.116), .012, .2),
            ((side * .020, -.088, -.152), .016, .14),
            ((side * .029, -.094, -.195 - (.012 if side == 1 else 0)), .012, .60),
        ])
    cloth("Nút khăn", [
        ((-.014, -.080, -.093), .007, 1.5), ((-.006, -.094, -.103), .011, 1.5),
        ((.005, -.096, -.103), .010, 1.5), ((.013, -.081, -.093), .007, 1.5),
    ])
    export("scarf")


OUT.mkdir(parents=True, exist_ok=True)
selected = set(sys.argv[sys.argv.index("--") + 2:])
base_meta = json.loads(get("base.json"))
base = section(gzip.decompress(get("base.bin.gz")), base_meta["layout"]["positions"]).reshape(-1, 3)
with tempfile.TemporaryDirectory(prefix="gs2-vrm-wardrobe-") as directory:
    for item, filename in PARTS.items():
        if not selected or filename in selected:
            make_part(item, filename, base, Path(directory))
if not selected or "scarf" in selected:
    scarf()
