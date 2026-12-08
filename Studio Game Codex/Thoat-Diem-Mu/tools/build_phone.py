"""Build the original phone prop with Blender 4.5 in background mode."""

import math
from pathlib import Path

import bpy


def material(name, color, roughness, metallic=0.0):
    item = bpy.data.materials.new(name)
    item.diffuse_color = (*color, 1.0)
    item.use_nodes = True
    bsdf = item.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return item


def rounded_plate(name, width, height, radius, center, thickness, finish, bevel):
    """Create a rounded rectangle with a separate bevel ring on each face.

    Input uses glTF coordinates: width X, height Y and screen facing +Z.
    Blender's Z-up points become glTF Y-up when exported.
    """
    vertices = []
    segments = 6
    for z, inset in ((-thickness / 2, bevel), (-thickness / 2 + bevel, 0),
                     (thickness / 2 - bevel, 0), (thickness / 2, bevel)):
        for quadrant in range(4):
            corner_x = width / 2 - radius if quadrant in (0, 3) else -width / 2 + radius
            corner_y = height / 2 - radius if quadrant in (0, 1) else -height / 2 + radius
            for index in range(segments + 1):
                angle = (quadrant + index / segments) * math.pi / 2
                x = center[0] + corner_x + math.cos(angle) * (radius - inset)
                y = center[1] + corner_y + math.sin(angle) * (radius - inset)
                vertices.append((x, -(z + center[2]), y))
    row = 4 * (segments + 1)
    faces = [tuple(reversed(range(row)))]
    for ring in range(3):
        for index in range(row):
            start = ring * row + index
            end = ring * row + (index + 1) % row
            faces.append((start, end, end + row, start + row))
    faces.append(tuple(range(row * 3, row * 4)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(finish)
    for polygon in mesh.polygons[1:-1]:
        polygon.use_smooth = True
    return obj


def lens(name, x, y, z, radius, depth, finish):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=radius, depth=depth, location=(x, -z, y),
        rotation=(math.pi / 2, 0, 0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(finish)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    frame = material("Nhôm xanh đậm", (0.025, 0.066, 0.085), 0.28, 0.7)
    back = material("Gốm xanh xám", (0.041, 0.115, 0.123), 0.4)
    glass = material("Viền kính", (0.007, 0.013, 0.018), 0.2)
    display = material("Màn hình", (0.013, 0.027, 0.038), 0.32)
    optics = material("Kính quang học", (0.026, 0.073, 0.125), 0.17, 0.45)
    flash = material("Đèn flash", (0.84, 0.77, 0.52), 0.25)

    rounded_plate("Frame", 0.080, 0.155, 0.010, (0, 0, 0), 0.009, frame, 0.0016)
    rounded_plate("Back glass", 0.077, 0.152, 0.009, (0, 0, -0.0047), 0.0012, back, 0.00038)
    rounded_plate("Front glass", 0.077, 0.152, 0.009, (0, 0, 0.0048), 0.0013, glass, 0.00036)
    rounded_plate("Display", 0.070, 0.143, 0.007, (0, 0, 0.0056), 0.0005, display, 0.00012)
    rounded_plate("Rear camera island", 0.031, 0.035, 0.007, (0.018, 0.052, -0.0063), 0.0028, frame, 0.0006)
    rounded_plate("Power button", 0.003, 0.017, 0.0014, (0.040, 0.023, 0), 0.0034, frame, 0.00035)
    rounded_plate("Volume button", 0.003, 0.026, 0.0014, (-0.040, 0.030, 0), 0.0034, frame, 0.00035)
    rounded_plate("Type-C socket", 0.011, 0.002, 0.0009, (0, -0.077, -0.0004), 0.0026, glass, 0.00018)

    for index, (x, y) in enumerate(((0.012, 0.059), (0.024, 0.047)), start=1):
        lens(f"Camera {index} ring", x, y, -0.0080, 0.0066, 0.0013, glass)
        lens(f"Camera {index} lens", x, y, -0.0088, 0.0049, 0.0005, optics)
    lens("Flash", 0.026, 0.062, -0.0078, 0.0026, 0.0006, flash)
    lens("Front camera", 0.0, 0.0658, 0.00595, 0.0013, 0.00025, optics)

    output = Path(__file__).resolve().parents[1] / "public" / "assets" / "phone.glb"
    bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB")


if __name__ == "__main__":
    build()
