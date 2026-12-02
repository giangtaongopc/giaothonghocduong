# GameStudio V2 – V8.8 ART-01: dựng CHAR-STUDENT-MALE-001 / CHAR-STUDENT-FEMALE-001 bằng Blender Python (tái lập được).
#
# Chạy (Blender 4.5 LTS):
#   blender -b --factory-startup --python website/art-src/characters/build_students.py -- <thư-mục-GLB> [--preview <thư-mục-ảnh>]
#
# Quy ước: Blender Z lên, nhân vật nhìn −Y (glTF xuất ra +Y lên, nhìn +Z). Gốc ở giữa hai bàn chân trên mặt đất, đơn vị mét.
# Mọi hình khối dựng bằng mã (siêu elip, ống, metaball cho tóc), không dùng mô hình của bên thứ ba. Xương + trọng số tự tính
# theo khoảng cách tới đoạn xương; animation đặt theo trục thế giới rồi đổi sang hệ trục cục bộ của từng xương.

import bpy, bmesh, math, os, sys
from mathutils import Vector, Quaternion, Matrix, Euler
from mathutils.bvhtree import BVHTree

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGV[0] if ARGV else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
PREVIEW_DIR = ARGV[ARGV.index("--preview") + 1] if "--preview" in ARGV else None
FPS = 30
MB_VIS = 0.574  # bề mặt metaball BALL thấy được = 0,574 × radius (đo bằng calib, stiffness 2, threshold 0,6)


# ---------------------------------------------------------------- tiện ích chung
def srgb_to_lin(x):
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def hexlin(h):
    h = h.lstrip("#")
    return [srgb_to_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]


MATS = {}


def mat(name, color, rough=0.6, emit=0.0, vcol=False, coat=0.0, sheen=0.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexlin(color) + [1]
    b.inputs["Roughness"].default_value = rough
    if emit > 0:
        b.inputs["Emission Color"].default_value = hexlin(color) + [1]
        b.inputs["Emission Strength"].default_value = emit
    if coat > 0:
        b.inputs["Coat Weight"].default_value = coat
    if sheen > 0:
        b.inputs["Sheen Weight"].default_value = sheen
    if vcol:
        n = nt.nodes.new("ShaderNodeVertexColor")
        n.layer_name = "Col"
        nt.links.new(n.outputs["Color"], b.inputs["Base Color"])
    m.use_backface_culling = False
    MATS[name] = m
    return m


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def obj_from_bm(name, bm, material, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(material)
    return link(bpy.data.objects.new(name, me))


def blob(name, center, radii, material, n=2.0, cuts=3, rot=None, deform=None, cut=None):
    """Siêu elip (n=2 cầu, n>2 hộp bo tròn) dựng từ khối lập phương chia lưới → không có cực, bề mặt đều."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    rot_m = rot.to_matrix() if isinstance(rot, (Euler, Quaternion)) else rot
    for v in bm.verts:
        u = v.co.normalized()
        s = (abs(u.x) ** n + abs(u.y) ** n + abs(u.z) ** n) ** (1.0 / n)
        p = u / s
        p = Vector((p.x * radii[0], p.y * radii[1], p.z * radii[2]))
        if deform:
            p = deform(p)
        if rot_m is not None:
            p = rot_m @ p
        v.co = p + Vector(center)
    if cut:  # bỏ các mặt có tâm thỏa điều kiện (vd: nửa trên miệng)
        dead = [f for f in bm.faces if cut(f.calc_center_median() - Vector(center))]
        bmesh.ops.delete(bm, geom=dead, context="FACES")
    return obj_from_bm(name, bm, material)


def frame_along(t, ref):
    u = (ref - t * ref.dot(t))
    if u.length < 1e-5:
        ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        u = ref - t * ref.dot(t)
    u.normalize()
    return u, t.cross(u)


def tube(name, pts, material, seg=10, cap_start=True, cap_end=True, closed=False, ref=Vector((1, 0, 0)), wobble=None):
    """Ống mượt theo polyline; mỗi điểm (vị trí, rx, ry). rx theo trục `ref` (mặc định X thế giới)."""
    bm = bmesh.new()
    rings = []
    P = [Vector(p[0]) for p in pts]
    N = len(P)
    prev = Vector(ref)
    for i in range(N):
        if closed:
            t = P[(i + 1) % N] - P[i - 1]
        elif i == 0:
            t = P[1] - P[0]
        elif i == N - 1:
            t = P[-1] - P[-2]
        else:
            t = P[i + 1] - P[i - 1]
        t.normalize()
        u, v = frame_along(t, prev)
        prev = u
        rx, ry = pts[i][1], pts[i][2]
        ring = []
        for k in range(seg):
            a = 2 * math.pi * k / seg
            r = 1.0 + (wobble(i, k) if wobble else 0.0)
            ring.append(bm.verts.new(P[i] + u * math.cos(a) * rx * r + v * math.sin(a) * ry * r))
        rings.append(ring)
    pairs = list(zip(rings, rings[1:])) + ([(rings[-1], rings[0])] if closed else [])
    for a, b in pairs:
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    if not closed:
        for ring, flip, on in ((rings[0], True, cap_start), (rings[-1], False, cap_end)):
            if not on:
                continue
            c = sum((v.co for v in ring), Vector()) / seg
            cv = bm.verts.new(c)
            for k in range(seg):
                f = (ring[k], ring[(k + 1) % seg], cv)
                bm.faces.new(f[::-1] if flip else f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return obj_from_bm(name, bm, material)


def ring_pts(center, rx, ry, z_axis="Z", n=24, tilt=0.0):
    c = Vector(center)
    out = []
    for k in range(n):
        a = 2 * math.pi * k / n
        out.append(c + Vector((math.cos(a) * rx, math.sin(a) * ry, math.sin(a) * tilt)))
    return out


def torus(name, center, rx, ry, thick, material, n=24, seg=8, tilt=0.0):
    pts = [(p, thick, thick) for p in ring_pts(center, rx, ry, n=n, tilt=tilt)]
    return tube(name, pts, material, seg=seg, closed=True, ref=Vector((0, 0, 1)))


def apply_mod(ob, typ, **kw):
    m = ob.modifiers.new("m", typ)
    for k, v in kw.items():
        setattr(m, k, v)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)


def metaball_mesh(name, elements, material, res=0.012, target_tris=1600, keep=None):
    """elements: (tâm, bán kính thấy được, (sx,sy,sz), Euler|None). Metaball → lưới → giảm số tam giác → mượt."""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = res
    mb.render_resolution = res
    for c, vis, size, rot in elements:
        e = mb.elements.new(type="ELLIPSOID")
        e.co = Vector(c)
        e.radius = vis / MB_VIS
        e.size_x, e.size_y, e.size_z = size
        if rot is not None:
            e.rotation = rot.to_quaternion()
    ob = link(bpy.data.objects.new(name + "_mb", mb))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    if keep:  # cắt bỏ phần tóc che mặt trên lưới dày (mép mượt hơn) trước khi giảm tam giác
        bm = bmesh.new()
        bm.from_mesh(me)
        dead = [f for f in bm.faces if not keep(f.calc_center_median())]
        bmesh.ops.delete(bm, geom=dead, context="FACES")
        loose = [v for v in bm.verts if not v.link_faces]
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
        border = [v for v in bm.verts if v.is_boundary]
        for _ in range(10):  # làm mượt đường chân tóc (hết răng cưa)
            new = {}
            for v in border:
                nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
                if len(nb) == 2:
                    new[v] = v.co * 0.34 + (nb[0].co + nb[1].co) * 0.33
            for v, co in new.items():
                v.co = co
        bm.to_mesh(me)
        bm.free()
    out = link(bpy.data.objects.new(name, me))
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    if tris > target_tris:
        apply_mod(out, "DECIMATE", ratio=target_tris / tris)
    for p in out.data.polygons:
        p.use_smooth = True
    out.data.materials.clear()
    out.data.materials.append(material)
    return out


def surface(ob, x, z, front=True, y_from=-1.0):
    """Ray từ phía trước (−Y) vào vật thể tại (x, z): trả về (điểm, pháp tuyến)."""
    dg = bpy.context.evaluated_depsgraph_get()
    tree = BVHTree.FromObject(ob, dg)
    o = Vector((x, y_from if front else -y_from, z))
    d = Vector((0, 1, 0)) if front else Vector((0, -1, 0))
    hit, nrm, _, _ = tree.ray_cast(o, d)
    if hit is None:
        raise RuntimeError(f"không chạm bề mặt {ob.name} tại {x},{z}")
    return hit, nrm.normalized()


def surface_dir(ob, origin, direction):
    dg = bpy.context.evaluated_depsgraph_get()
    tree = BVHTree.FromObject(ob, dg)
    d = Vector(direction).normalized()
    hit, nrm, _, _ = tree.ray_cast(Vector(origin) - d * 1.0, d)
    if hit is None:
        raise RuntimeError(f"không chạm {ob.name}")
    return hit, nrm.normalized()


def align_rot(normal):
    """Ma trận xoay đưa trục −Y (mặt trước của chi tiết) về hướng pháp tuyến."""
    return Vector((0, -1, 0)).rotation_difference(normal).to_matrix()


def decal(name, ob, x, z, radii, material, lift, n=2.0, cuts=3, extra=None, spin=0.0):
    """Chi tiết bám bề mặt (mắt, miệng, nút áo…): elip dẹt áp theo pháp tuyến bề mặt."""
    p, nrm = surface(ob, x, z)
    R = align_rot(nrm) @ Matrix.Rotation(spin, 3, "Y")
    c = p + nrm * lift
    if extra:
        c = c + R @ Vector(extra)
    return blob(name, c, radii, material, n=n, cuts=cuts, rot=R)


# ---------------------------------------------------------------- khung xương
def bone_table():
    # tên: (đầu, đuôi, cha, biến dạng)
    T = {
        "root": ((0, 0, 0), (0, 0.12, 0), None, False),
        "hips": ((0, 0, 0.53), (0, 0, 0.62), "root", True),
        "spine": ((0, 0, 0.62), (0, 0, 0.72), "hips", True),
        "chest": ((0, 0, 0.72), (0, 0, 0.83), "spine", True),
        "neck": ((0, 0, 0.83), (0, 0, 0.90), "chest", True),
        "head": ((0, 0, 0.90), (0, 0, 1.24), "neck", True),
        "socket_head": ((0, 0, 1.20), (0, 0, 1.30), "head", False),
        "socket_back": ((0, 0.17, 0.70), (0, 0.27, 0.70), "chest", False),
    }
    for s, sx in (("L", 1), ("R", -1)):
        T[f"shoulder_{s}"] = ((0.04 * sx, 0, 0.80), (0.13 * sx, 0, 0.79), "chest", True)
        T[f"upperarm_{s}"] = ((0.15 * sx, 0, 0.775), (0.205 * sx, 0, 0.62), f"shoulder_{s}", True)
        T[f"forearm_{s}"] = ((0.205 * sx, 0, 0.62), (0.232 * sx, 0, 0.485), f"upperarm_{s}", True)
        T[f"hand_{s}"] = ((0.232 * sx, 0, 0.485), (0.24 * sx, -0.005, 0.41), f"forearm_{s}", True)
        T[f"socket_hand_{s}"] = ((0.238 * sx, -0.01, 0.44), (0.238 * sx, -0.06, 0.44), f"hand_{s}", False)
        T[f"thigh_{s}"] = ((0.078 * sx, 0, 0.53), (0.08 * sx, 0, 0.30), "hips", True)
        T[f"shin_{s}"] = ((0.08 * sx, 0, 0.30), (0.08 * sx, 0, 0.085), f"thigh_{s}", True)
        T[f"foot_{s}"] = ((0.08 * sx, 0, 0.085), (0.08 * sx, -0.09, 0.03), f"shin_{s}", True)
        T[f"socket_foot_{s}"] = ((0.08 * sx, -0.03, 0.0), (0.08 * sx, -0.12, 0.0), f"foot_{s}", False)
    return T


BONES = bone_table()


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (a + ab * t - p).length


def skin(ob, bones, power=6.0, mult=None, top=3):
    """Trọng số nghịch đảo khoảng cách tới đoạn xương (giữ tối đa `top` xương / đỉnh)."""
    if isinstance(bones, str):
        g = ob.vertex_groups.new(name=bones)
        g.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
        return ob
    groups = {b: ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b) for b in bones}
    seg = {b: (Vector(BONES[b][0]), Vector(BONES[b][1])) for b in bones}
    for v in ob.data.vertices:
        p = v.co
        ws = []
        for b in bones:
            d = seg_dist(p, *seg[b]) + 0.012
            w = 1.0 / d ** power
            if mult and b in mult:
                w *= mult[b]
            ws.append(w)
        idx = sorted(range(len(bones)), key=lambda i: -ws[i])[:top]
        s = sum(ws[i] for i in idx)
        for i in idx:
            w = ws[i] / s
            if w > 0.02:
                groups[bones[i]].add([v.index], w, "REPLACE")
    return ob


def white_vcol(ob, fn=None):
    me = ob.data
    if "Col" not in me.color_attributes:
        me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    a = me.color_attributes["Col"]
    for i, v in enumerate(me.vertices):
        a.data[i].color = (fn(v.co) if fn else (1, 1, 1)) + (1,) if fn else (1, 1, 1, 1)


# ---------------------------------------------------------------- dựng nhân vật
LOOKS = {
    "male": dict(
        id="CHAR-STUDENT-MALE-001", skin="#F3C4A2", blush="#F28B82", hair="#3A2418", iris="#6B3B1F",
        shirt="#F8F8F4", bottom="#24345A", shoe="#2B4C8C", sole="#F4F4F0", bag="#2F63B0", bag2="#F2B53B",
        accent="#D9262C",
    ),
    "female": dict(
        id="CHAR-STUDENT-FEMALE-001", skin="#F5C9A8", blush="#F48A90", hair="#22160F", iris="#5A341C",
        shirt="#FAFAF6", bottom="#283A68", shoe="#1F1F25", sole="#2B2B31", bag="#E0567A", bag2="#FFD45C",
        accent="#283A68",
    ),
}


def build_character(kind):
    L = LOOKS[kind]
    MATS.clear()
    M = {
        "face": mat("skin_face", L["skin"], 0.55, vcol=True),
        "skin": mat("skin", L["skin"], 0.55),
        "skin2": mat("skin_shade", "#E3A487", 0.6),
        "hair": mat("hair", L["hair"], 0.42, coat=0.15),
        "eyew": mat("eye_white", "#FFFFFF", 0.25),
        "iris": mat("iris", L["iris"], 0.2, coat=0.6),
        "pupil": mat("pupil", "#120C0A", 0.2, coat=0.6),
        "hi": mat("eye_highlight", "#FFFFFF", 0.1, emit=1.6),
        "lash": mat("lash", "#24160F", 0.5),
        "mouth": mat("mouth", "#8A2F35", 0.5),
        "teeth": mat("teeth", "#FFFFFF", 0.3),
        "tongue": mat("tongue", "#E8737C", 0.5),
        "shirt": mat("shirt", L["shirt"], 0.8),
        "shirt2": mat("shirt_detail", "#E3E3DD", 0.7),
        "bottom": mat("bottom", L["bottom"], 0.78),
        "belt": mat("belt", "#23232B", 0.5),
        "metal": mat("metal", "#C9CDD4", 0.3),
        "shoe": mat("shoes", L["shoe"], 0.45),
        "sole": mat("sole", L["sole"], 0.6),
        "sock": mat("socks", "#FBFBF8", 0.8),
        "bag": mat("bag", L["bag"], 0.55),
        "bag2": mat("bag_accent", L["bag2"], 0.5),
        "strap": mat("bag_strap", "#2A3346", 0.6),
        "badge": mat("badge", "#2E6FD6", 0.4),
        "accent": mat("accent", L["accent"], 0.55),
    }
    parts = []  # (object, bones|bone-name, kwargs)

    # --- đầu: hơi rộng ở má, cằm thon, mặt trước hơi phẳng
    H = Vector((0, 0, 1.035))

    def head_shape(p):
        rz = 0.198
        q = p.copy()
        low = max(0.0, -q.z / rz)
        q.x *= 1.0 + 0.05 * math.sin(min(1.0, low * 1.6) * math.pi) - 0.16 * low ** 2.2
        q.y *= 1.0 - 0.14 * low ** 2.4
        if q.y < 0:
            q.y *= 0.93
        q.z *= 1.0 - 0.05 * low
        return q

    head = blob("head", H, (0.205, 0.192, 0.198), M["face"], n=2.0, cuts=7, deform=head_shape)
    parts.append((head, "head", {}))

    # má hồng bằng màu đỉnh (chỉ material skin_face đọc màu đỉnh)
    sk = Vector(hexlin(L["skin"]))
    bl = Vector(hexlin(L["blush"]))
    cheeks = [Vector((0.112, -0.15, 0.975)), Vector((-0.112, -0.15, 0.975))]

    def face_col(co):
        w = max(math.exp(-((co - c).length / 0.042) ** 2) for c in cheeks) * 0.55
        c = sk.lerp(bl, w)
        return (c.x, c.y, c.z)

    me = head.data
    me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    ca = me.color_attributes["Col"]
    for i, v in enumerate(me.vertices):
        ca.data[i].color = face_col(v.co) + (1,)

    # cổ
    parts.append((tube("neck", [((0, 0.005, 0.80), 0.046, 0.044), ((0, 0.008, 0.86), 0.044, 0.042), ((0, 0.01, 0.93), 0.05, 0.048)], M["skin"], seg=12), ["chest", "neck", "head"], {}))

    # tai
    for sx in (1, -1):
        e = blob(f"ear_{sx}", (0.2 * sx, 0.012, 1.02), (0.032, 0.05, 0.062), M["skin"], cuts=4, rot=Euler((0, 0, -0.25 * sx)))
        parts.append((e, "head", {}))
        parts.append((blob(f"ear_in_{sx}", (0.222 * sx, 0.006, 1.02), (0.012, 0.03, 0.04), M["skin2"], cuts=2), "head", {}))

    # mắt: lòng trắng, tròng, đồng tử, 2 chấm sáng, mí trên + mi
    for sx in (1, -1):
        ex, ez = 0.076 * sx, 1.022
        parts.append((decal(f"eye_w_{sx}", head, ex, ez, (0.046, 0.016, 0.056), M["eyew"], -0.004, cuts=3), "head", {}))
        parts.append((decal(f"iris_{sx}", head, ex - 0.004 * sx, ez - 0.004, (0.034, 0.012, 0.042), M["iris"], 0.004, cuts=3), "head", {}))
        parts.append((decal(f"pupil_{sx}", head, ex - 0.004 * sx, ez - 0.006, (0.019, 0.008, 0.025), M["pupil"], 0.009, cuts=2), "head", {}))
        parts.append((decal(f"hi1_{sx}", head, ex + 0.008 * sx, ez + 0.012, (0.011, 0.005, 0.012), M["hi"], 0.014, cuts=2), "head", {}))
        parts.append((decal(f"hi2_{sx}", head, ex - 0.014 * sx, ez - 0.02, (0.006, 0.004, 0.006), M["hi"], 0.012, cuts=1), "head", {}))
        # mí trên: cung theo mép trên lòng trắng
        lid = []
        for k in range(9):
            a = math.radians(15 + 150 * k / 8)
            x = ex + math.cos(a) * 0.05 * sx * -1 * -1
            x = ex + math.cos(a) * 0.05
            z = ez + math.sin(a) * 0.058 - 0.004
            p, nrm = surface(head, x, z)
            th = 0.0045 + 0.004 * math.sin(math.pi * k / 8)
            lid.append((p + nrm * 0.006, th, th * 0.7))
        parts.append((tube(f"lid_{sx}", lid, M["lash"], seg=6), "head", {}))
        # mi ngoài (vểnh nhẹ)
        if kind == "female":
            ox = ex + 0.05 * sx
            p, nrm = surface(head, ox, ez + 0.03)
            lash = [(p + nrm * 0.006, 0.004, 0.003), (p + nrm * 0.008 + Vector((0.014 * sx, 0, 0.01)), 0.0025, 0.002)]
            parts.append((tube(f"lash_{sx}", lash, M["lash"], seg=5), "head", {}))
        # lông mày
        brow = []
        for k in range(6):
            t = k / 5
            x = ex + (-0.034 + 0.068 * t) * sx * -1
            z = ez + 0.083 + 0.012 * math.sin(math.pi * t) - 0.004 * t
            p, nrm = surface(head, x, z)
            brow.append((p + nrm * 0.004, 0.0065 * (1 - 0.35 * t), 0.004))
        parts.append((tube(f"brow_{sx}", brow, M["hair"], seg=6), "head", {}))

    # mũi
    parts.append((decal("nose", head, 0.0, 0.982, (0.02, 0.014, 0.015), M["skin"], 0.004, cuts=3), "head", {}))
    # miệng cười mở: hình chữ D lật, có răng + lưỡi
    mouth_z = 0.948
    p, nrm = surface(head, 0.0, mouth_z)
    R = align_rot(nrm)
    mouth = blob("mouth", p - nrm * 0.002, (0.040, 0.008, 0.026), M["mouth"], cuts=5, rot=R,
                 cut=lambda d: (R.inverted() @ d).z > 0.0015)
    parts.append((mouth, "head", {}))
    parts.append((blob("teeth", p + R @ Vector((0, -0.003, -0.004)), (0.028, 0.006, 0.006), M["teeth"], cuts=3, rot=R), "head", {}))
    parts.append((blob("tongue", p + R @ Vector((0, -0.002, -0.019)), (0.019, 0.006, 0.008), M["tongue"], cuts=3, rot=R), "head", {}))

    # tóc (metaball → lưới mượt, mảng lớn)
    E = []
    # chỏm tóc trước-trên: giao với mặt ở chân tóc ~H+0,095 (tính theo hai elip) → không che mặt
    E.append((H + Vector((0, 0.055, 0.06)), 0.215, (1.0, 1.0, 0.84), None))
    if kind == "male":
        E.append((H + Vector((0, 0.04, -0.01)), 0.195, (1.03, 1.0, 1.0), None))  # sau gáy
        fr = [(-0.115, 0.135, 0.5), (-0.055, 0.15, 0.25), (0.01, 0.155, -0.1), (0.07, 0.15, -0.4), (0.12, 0.13, -0.6)]
        for x, z, sw in fr:
            E.append((H + Vector((x, -0.135, z)), 0.052, (0.78, 0.55, 1.2), Euler((-0.45, sw * 0.5, sw))))
        E.append((H + Vector((0.035, -0.03, 0.235)), 0.06, (0.7, 1.4, 0.6), Euler((-0.5, 0, 0.3))))  # mái vểnh
        E.append((H + Vector((-0.04, 0.05, 0.23)), 0.055, (1.2, 1.0, 0.6), Euler((0, 0.3, 0))))
        for sx in (1, -1):
            E.append((H + Vector((0.19 * sx, -0.03, 0.03)), 0.036, (0.6, 0.8, 1.4), Euler((0, 0.15 * sx, 0))))  # tóc mai
        for x, z in ((-0.1, 0.1), (0.0, 0.12), (0.1, 0.09), (-0.06, -0.02), (0.06, -0.03), (0.0, -0.1)):  # mảng tóc sau gáy
            E.append((H + Vector((x, 0.2, z)), 0.05, (0.9, 0.55, 1.2), Euler((0.5, 0, x * 2))))
    else:
        E.append((H + Vector((0, 0.05, -0.05)), 0.185, (1.06, 1.0, 1.08), None))
        for i in range(6):
            x = -0.125 + 0.05 * i
            E.append((H + Vector((x, -0.14, 0.15 - 0.03 * (abs(x) / 0.125) ** 2)), 0.048, (0.82, 0.5, 1.3), Euler((-0.35, 0, 0))))
        for sx in (1, -1):
            E.append((H + Vector((0.185 * sx, -0.035, 0.02)), 0.04, (0.6, 0.8, 1.6), Euler((0, 0.1 * sx, 0))))  # tóc mai dài
            E.append((H + Vector((0.14 * sx, 0.03, 0.215)), 0.072, (1, 1, 1), None))  # búi tóc
            E.append((H + Vector((0.215 * sx, 0.06, 0.1)), 0.046, (0.8, 0.8, 1.8), Euler((0, 0.35 * sx, 0))))  # đuôi tóc
            E.append((H + Vector((0.24 * sx, 0.075, -0.0)), 0.036, (0.8, 0.8, 1.5), Euler((0, 0.2 * sx, 0))))
    def hair_keep(c):
        d = c - H
        ax = abs(d.x)
        line = 0.088 + 0.03 * (ax / 0.18) ** 2  # chân tóc trước trán, hơi lên ở hai bên
        sideburn = ax > 0.165 and d.y > -0.1 and d.z > -0.035
        if d.y < -0.05 and d.z < line and not sideburn:
            return False
        if ax > 0.14 and -0.05 <= d.y < 0.03 and d.z < -0.035:  # trước tai / dưới tóc mai
            return False
        if d.y < -0.02 and d.z < -0.06:  # má, cằm
            return False
        return True

    hair = metaball_mesh("hair", E, M["hair"], res=0.011, keep=hair_keep, target_tris=1500 if kind == "female" else 1300)
    parts.append((hair, "head", {}))
    if kind == "female":
        for sx in (1, -1):
            parts.append((torus(f"scrunchie_{sx}", H + Vector((0.165 * sx, 0.045, 0.165)), 0.05, 0.05, 0.014, M["bag2"], n=16, seg=6), "head", {}))

    # --- thân áo sơ mi
    def torso_shape(p):
        q = p.copy()
        t = min(1.0, max(0.0, (q.z + 0.165) / 0.33))  # 0 dưới, 1 trên
        q.x *= 0.88 + 0.16 * t ** 1.5
        q.y *= 0.95 + 0.05 * t
        if q.z > 0.1:
            q.z -= (abs(q.x) / 0.155) ** 2 * 0.03
        return q

    torso = blob("torso", (0, 0.0, 0.685), (0.152, 0.112, 0.165), M["shirt"], n=2.7, cuts=5, deform=torso_shape)
    parts.append((torso, ["hips", "spine", "chest", "neck", "shoulder_L", "shoulder_R"], {"mult": {"shoulder_L": 0.5, "shoulder_R": 0.5}}))
    # cổ áo: viền + 2 cánh cổ bẻ
    parts.append((torus("collar_band", (0, 0.004, 0.845), 0.058, 0.056, 0.012, M["shirt"], n=20, seg=6), ["chest", "neck"], {}))
    for sx in (1, -1):
        wing = blob(f"collar_{sx}", (0.04 * sx, -0.07, 0.832), (0.042, 0.008, 0.03), M["shirt"], n=2.4, cuts=3,
                    rot=Euler((-0.95, 0.0, -0.55 * sx)), deform=lambda p, sx=sx: Vector((p.x, p.y, p.z - 0.35 * abs(p.x + 0.042 * sx))))
        parts.append((wing, "chest", {}))
    # nút áo + túi + phù hiệu
    for i, z in enumerate((0.775, 0.71, 0.645, 0.585)):
        parts.append((decal(f"button_{i}", torso, 0.0, z, (0.009, 0.004, 0.009), M["shirt2"], 0.002, cuts=1), "chest" if z > 0.7 else "spine", {}))
    parts.append((decal("pocket", torso, 0.072, 0.705, (0.036, 0.003, 0.038), M["shirt2"], 0.0, n=3.0, cuts=2), "chest", {}))
    parts.append((decal("badge", torso, 0.072, 0.722, (0.016, 0.003, 0.016), M["badge"], 0.003, cuts=2), "chest", {}))

    if kind == "male":  # khăn quàng đỏ
        parts.append((torus("scarf", (0, 0.004, 0.826), 0.07, 0.067, 0.016, M["accent"], n=20, seg=6, tilt=0.012), ["chest", "neck"], {}))
        parts.append((blob("scarf_knot", (0, -0.086, 0.8), (0.022, 0.011, 0.017), M["accent"], n=2.4, cuts=3), "chest", {}))
        for sx in (1, -1):
            tail = blob(f"scarf_tail_{sx}", (0.026 * sx, -0.1, 0.725), (0.024, 0.007, 0.07), M["accent"], n=2.2, cuts=3,
                        rot=Euler((0.16, 0.32 * sx, 0)), deform=lambda p: Vector((p.x * (0.45 + 0.55 * (p.z + 0.07) / 0.14), p.y, p.z)))
            parts.append((tail, "chest", {}))
    else:  # nơ cổ áo
        for sx in (1, -1):
            parts.append((blob(f"bow_{sx}", (0.022 * sx, -0.085, 0.815), (0.022, 0.008, 0.015), M["accent"], cuts=3, rot=Euler((0.25, 0.2 * sx, 0.25 * sx))), "chest", {}))
            parts.append((blob(f"bow_tail_{sx}", (0.012 * sx, -0.088, 0.795), (0.008, 0.005, 0.02), M["accent"], cuts=2, rot=Euler((0.2, 0, -0.35 * sx))), "chest", {}))
        parts.append((blob("bow_knot", (0, -0.09, 0.815), (0.009, 0.007, 0.009), M["accent"], cuts=2), "chest", {}))

    # --- tay áo, cánh tay, bàn tay
    for s, sx in (("L", 1), ("R", -1)):
        sh = Vector((0.145 * sx, 0, 0.775))
        el = Vector((0.205 * sx, 0, 0.62))
        wr = Vector((0.232 * sx, 0, 0.485))
        d = (el - sh).normalized()
        sleeve = [(sh - d * 0.01, 0.054, 0.052), (sh + d * 0.04, 0.054, 0.052), (sh + d * 0.08, 0.052, 0.05), (sh + d * 0.09, 0.047, 0.045), (sh + d * 0.092, 0.036, 0.035)]
        parts.append((tube(f"sleeve_{s}", sleeve, M["shirt"], seg=12, cap_start=False), [f"shoulder_{s}", f"upperarm_{s}"], {"mult": {f"shoulder_{s}": 0.6}}))
        arm = [(sh + d * 0.03, 0.04, 0.04), (sh + d * 0.1, 0.038, 0.038), (el - d * 0.02, 0.036, 0.036), (el, 0.035, 0.035),
               (el + (wr - el) * 0.15, 0.034, 0.034), (el + (wr - el) * 0.6, 0.031, 0.031), (wr, 0.027, 0.028)]
        parts.append((tube(f"arm_{s}", arm, M["skin"], seg=10), [f"upperarm_{s}", f"forearm_{s}", f"hand_{s}"], {}))
        hand_c = Vector((0.239 * sx, -0.004, 0.445))
        parts.append((blob(f"hand_{s}", hand_c, (0.024, 0.036, 0.042), M["skin"], n=2.2, cuts=3, rot=Euler((0.1, 0.12 * sx, 0)),
                           deform=lambda p: Vector((p.x * (1 - 0.25 * max(0, -p.z / 0.042)), p.y * (1 + 0.1 * max(0, -p.z / 0.042)), p.z))), f"hand_{s}", {}))
        parts.append((blob(f"thumb_{s}", hand_c + Vector((-0.012 * sx, -0.03, 0.01)), (0.013, 0.012, 0.024), M["skin"], cuts=3, rot=Euler((0.5, 0, 0.3 * sx))), f"hand_{s}", {}))
        for k, fz in enumerate((-0.01, -0.025)):
            pass

    # --- phần dưới: quần (nam) / váy (nữ), chân, tất, giày
    if kind == "male":
        parts.append((blob("pants_top", (0, 0.004, 0.555), (0.131, 0.099, 0.068), M["bottom"], n=2.5, cuts=3), ["hips", "thigh_L", "thigh_R"], {"mult": {"thigh_L": 0.4, "thigh_R": 0.4}}))
        parts.append((torus("belt", (0, 0.004, 0.583), 0.133, 0.102, 0.011, M["belt"], n=22, seg=5), "hips", {}))
        parts.append((decal("buckle", torso, 0.0, 0.585, (0.018, 0.004, 0.012), M["metal"], 0.008, n=3.0, cuts=2), "hips", {}))
        for s, sx in (("L", 1), ("R", -1)):
            leg = [(Vector((0.072 * sx, 0.002, 0.57)), 0.07, 0.074), (Vector((0.076 * sx, 0, 0.46)), 0.066, 0.068), (Vector((0.079 * sx, 0, 0.33)), 0.06, 0.062),
                   (Vector((0.08 * sx, 0, 0.3)), 0.059, 0.061), (Vector((0.08 * sx, 0, 0.27)), 0.058, 0.06), (Vector((0.08 * sx, 0, 0.16)), 0.057, 0.059),
                   (Vector((0.08 * sx, 0, 0.11)), 0.058, 0.06), (Vector((0.08 * sx, 0, 0.102)), 0.046, 0.048)]
            parts.append((tube(f"pant_leg_{s}", leg, M["bottom"], seg=12, cap_start=False), ["hips", f"thigh_{s}", f"shin_{s}"], {"mult": {"hips": 0.35}}))
            parts.append((tube(f"ankle_{s}", [(Vector((0.08 * sx, 0, 0.14)), 0.033, 0.033), (Vector((0.08 * sx, 0, 0.07)), 0.032, 0.032)], M["sock"], seg=10), [f"shin_{s}", f"foot_{s}"], {}))
    else:
        top_z, bot_z = 0.615, 0.40
        pts = []
        npl = 32
        rings_z = [top_z, top_z - 0.04, top_z - 0.09, top_z - 0.15, bot_z + 0.01, bot_z]
        bm = bmesh.new()
        rings = []
        for j, z in enumerate(rings_z):
            t = (top_z - z) / (top_z - bot_z)
            rx, ry = 0.135 + 0.075 * t ** 0.9, 0.105 + 0.065 * t ** 0.9
            ring = []
            for k in range(npl):
                a = 2 * math.pi * k / npl
                pleat = (0.014 * t ** 0.7) * (1 if k % 2 == 0 else -1) if j > 0 else 0.0
                r = 1 + pleat / max(rx, ry)
                if j == len(rings_z) - 1:
                    r *= 0.985
                ring.append(bm.verts.new((math.cos(a) * rx * r, 0.003 + math.sin(a) * ry * r, z)))
            rings.append(ring)
        for a, b in zip(rings, rings[1:]):
            for k in range(npl):
                bm.faces.new((a[k], a[(k + 1) % npl], b[(k + 1) % npl], b[k]))
        cv = bm.verts.new((0, 0.003, top_z + 0.01))
        for k in range(npl):
            bm.faces.new((rings[0][(k + 1) % npl], rings[0][k], cv))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        skirt = obj_from_bm("skirt", bm, M["bottom"])
        for poly in skirt.data.polygons:
            poly.use_smooth = True
        parts.append((skirt, ["hips", "thigh_L", "thigh_R"], {"mult": {"thigh_L": 0.25, "thigh_R": 0.25}}))
        parts.append((torus("waistband", (0, 0.003, 0.6), 0.137, 0.107, 0.012, M["bottom"], n=22, seg=5), "hips", {}))
        for s, sx in (("L", 1), ("R", -1)):
            leg = [(Vector((0.07 * sx, 0, 0.56)), 0.058, 0.06), (Vector((0.075 * sx, 0, 0.42)), 0.05, 0.052), (Vector((0.078 * sx, 0, 0.32)), 0.044, 0.045),
                   (Vector((0.079 * sx, 0, 0.3)), 0.043, 0.044), (Vector((0.08 * sx, 0, 0.27)), 0.042, 0.043), (Vector((0.08 * sx, 0, 0.2)), 0.04, 0.042)]
            parts.append((tube(f"leg_{s}", leg, M["skin"], seg=12), ["hips", f"thigh_{s}", f"shin_{s}"], {"mult": {"hips": 0.3}}))
            sock = [(Vector((0.08 * sx, 0, 0.215)), 0.04, 0.042), (Vector((0.08 * sx, 0, 0.2)), 0.042, 0.044), (Vector((0.08 * sx, 0, 0.13)), 0.038, 0.039), (Vector((0.08 * sx, 0, 0.065)), 0.036, 0.036)]
            parts.append((tube(f"sock_{s}", sock, M["sock"], seg=12), [f"shin_{s}", f"foot_{s}"], {}))

    for s, sx in (("L", 1), ("R", -1)):
        def shoe_shape(p):
            q = p.copy()
            front = max(0.0, -q.y / 0.085)
            q.z *= 1.0 - 0.25 * front ** 2
            if q.z < -0.02:
                q.z = -0.02 + (q.z + 0.02) * 0.25
            q.x *= 1.0 + 0.08 * front
            return q
        shoe_c = Vector((0.08 * sx, -0.022, 0.048))
        parts.append((blob(f"shoe_{s}", shoe_c, (0.05, 0.085, 0.045), M["shoe"], n=2.4, cuts=4, deform=shoe_shape), f"foot_{s}", {}))
        parts.append((blob(f"sole_{s}", (0.08 * sx, -0.022, 0.012), (0.054, 0.09, 0.013), M["sole"], n=3.0, cuts=2), f"foot_{s}", {}))
        if kind == "male":
            parts.append((blob(f"lace_{s}", (0.08 * sx, -0.062, 0.078), (0.026, 0.03, 0.012), M["sole"], n=2.6, cuts=3, rot=Euler((-0.45, 0, 0))), f"foot_{s}", {}))
        else:
            parts.append((torus(f"strap_{s}", (0.08 * sx, -0.03, 0.07), 0.052, 0.012, 0.006, M["shoe"], n=14, seg=5), f"foot_{s}", {}))
            parts.append((blob(f"shoe_btn_{s}", (0.13 * sx, -0.03, 0.07), (0.006, 0.008, 0.008), M["metal"], cuts=2), f"foot_{s}", {}))

    # --- balo
    def bag_shape(p):
        q = p.copy()
        q.y *= 1.0 + 0.25 * max(0.0, q.z / 0.15) * 0  # giữ thẳng lưng
        return q

    bag = blob("bag", (0, 0.172, 0.69), (0.128, 0.062, 0.152), M["bag"], n=3.2, cuts=4, deform=bag_shape)
    parts.append((bag, "chest", {}))
    parts.append((blob("bag_pocket", (0, 0.232, 0.635), (0.098, 0.03, 0.078), M["bag"], n=3.0, cuts=3), "chest", {}))
    parts.append((blob("bag_flap", (0, 0.236, 0.70), (0.1, 0.031, 0.022), M["bag2"], n=3.0, cuts=3), "chest", {}))
    parts.append((blob("bag_tag", (0.0, 0.268, 0.672), (0.012, 0.006, 0.018), M["bag2"], cuts=2), "chest", {}))
    parts.append((torus("bag_handle", (0, 0.17, 0.855), 0.03, 0.012, 0.007, M["strap"], n=12, seg=5, tilt=0.0), "chest", {}))
    for s, sx in (("L", 1), ("R", -1)):
        pts = []
        x = 0.072 * sx
        for phi in (-15, 10, 40, 70, 95, 120, 150, 180, 205, 228):
            a = math.radians(phi)
            dvec = Vector((0, math.cos(a), math.sin(a)))
            p, nrm = surface_dir(torso, Vector((x, 0, 0.7)) + dvec * 0.4, -dvec)
            pts.append(p + dvec * 0.014)
        side, _ = surface_dir(torso, Vector((0.6 * sx, 0.0, 0.6)), Vector((-sx, 0, 0)))
        pts.append(side + Vector((0.016 * sx, 0, 0)))
        pts.append(Vector((0.085 * sx, 0.13, 0.575)))
        pts = [pts[0] + Vector((0, 0.03, 0.02))] + pts
        strap = tube(f"bag_strap_{s}", [(p, 0.021, 0.0075) for p in pts], M["strap"], seg=8, ref=Vector((1, 0, 0)))
        parts.append((strap, "chest", {}))
        # khoá chỉnh dây
        q = pts[7]
        parts.append((blob(f"strap_buckle_{s}", q + Vector((0, -0.006, 0)), (0.024, 0.006, 0.012), M["bag2"], n=3.0, cuts=2), "chest", {}))

    # ---------------------------------------------------------- mũ bảo hiểm (phụ kiện riêng, bật/tắt trong game)
    acc = build_helmet(kind, H, L)

    # ---------------------------------------------------------- trọng số + gộp
    objs = []
    if os.environ.get("GS2_TRIS"):
        cnt = sorted(((sum(len(p.vertices) - 2 for p in ob.data.polygons), ob.name) for ob, _, _ in parts if ob), reverse=True)
        print("TRIS", kind, cnt[:14])
    KEEP = ("head", "hair", "eye_w", "iris", "pupil", "hi1", "hi2", "mouth", "teeth", "tongue", "lid", "brow", "lash", "nose")
    for ob, bones, kw in parts:
        if ob is None:
            continue
        tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
        if tris > 180 and not ob.name.startswith(KEEP):
            apply_mod(ob, "DECIMATE", ratio=0.6)
            for poly in ob.data.polygons:
                poly.use_smooth = True
        skin(ob, bones, **kw)
        if ob.data.color_attributes.get("Col") is None:
            ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
            a = ob.data.color_attributes["Col"]
            for i in range(len(ob.data.vertices)):
                a.data[i].color = (1, 1, 1, 1)
        objs.append(ob)
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    body = objs[0]
    body.name = L["id"]
    body.data.name = L["id"] + "_mesh"
    # gộp đỉnh trùng, sắp lại material
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0002)
    bm.to_mesh(body.data)
    bm.free()

    # ---------------------------------------------------------- armature
    arm = bpy.data.armatures.new(L["id"] + "_rig")
    rig = link(bpy.data.objects.new("Armature", arm))
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (h, t, parent, deform) in BONES.items():
        eb = arm.edit_bones.new(name)
        eb.head, eb.tail = h, t
        eb.roll = 0.0
        eb.use_deform = deform
        if parent:
            eb.parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    for ob in [body] + acc:
        ob.parent = rig
        mod = ob.modifiers.new("Armature", "ARMATURE")
        mod.object = rig
    add_animations(rig)
    add_bike_clips(rig)
    # thư viện clip CC0 KayKit (đi lùi, ngồi ghế, đứng dậy, nhặt đồ, cầm đồ…) retarget sang bộ xương này – xem retarget_kaykit.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from retarget_kaykit import add_kaykit_clips

    add_kaykit_clips(rig)
    tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
    return rig, [body] + acc, tris


def build_helmet(kind, H, L):
    """Mũ nửa đầu kiểu xe đạp: vỏ có khe thông gió + lưỡi trai; quai + khoá là đối tượng riêng (trạng thái đã cài)."""
    shell_col = "#F28A2E" if kind == "male" else "#7ED8C9"
    m_shell = mat("helmet_shell", shell_col, 0.32, coat=0.5)
    m_dark = mat("helmet_vent", "#2A2F3A", 0.5)
    m_strap = mat("helmet_strap", "#20242C", 0.6)
    m_buckle = mat("helmet_buckle", "#3A4150", 0.35)
    k = 1.0 if kind == "male" else 1.07
    c = H + Vector((0, 0.025, 0.07 * k))

    def keep_shell(d):
        dd = d.copy()
        if dd.y < -0.06 and dd.z < 0.012 * k:
            return True
        if dd.z < -0.075 * k:
            return True
        return False

    def shell_shape(p):
        q = p.copy()
        if q.y < 0:  # trán thấp hơn, gáy cao
            q.z -= 0.02 * (-q.y / 0.25)
        return q

    shell = blob("acc_helmet", c, (0.25 * k, 0.262 * k, 0.232 * k), m_shell, n=2.15, cuts=7, deform=shell_shape, cut=keep_shell)
    parts = [shell]
    for i, x in enumerate((-0.085, 0.0, 0.085)):
        v = blob(f"vent_{i}", c + Vector((x * k, 0.02, 0.224 * k - abs(x) * 0.25)), (0.022 * k, 0.12 * k, 0.012), m_dark, n=2.6, cuts=2,
                 rot=Euler((0, x * 1.4, 0)))
        parts.append(v)
    parts.append(blob("visor", c + Vector((0, -0.245 * k, 0.012 * k)), (0.15 * k, 0.05 * k, 0.012), m_shell, n=2.5, cuts=3, rot=Euler((0.32, 0, 0))))
    for ob in parts:
        skin(ob, "head")
        ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        for i in range(len(ob.data.vertices)):
            ob.data.color_attributes["Col"].data[i].color = (1, 1, 1, 1)
    helmet = join_objects(parts, "acc_helmet")
    straps = []
    for sx in (1, -1):
        pts = [((0.205 * sx * k, -0.02, H.z + 0.0), 0.009, 0.004), ((0.19 * sx, -0.06, H.z - 0.09), 0.009, 0.004),
               ((0.1 * sx, -0.115, H.z - 0.175), 0.009, 0.004), ((0.02 * sx, -0.12, H.z - 0.195), 0.009, 0.004)]
        straps.append(tube(f"strap_{sx}", [(Vector(p), a, b) for p, a, b in pts], m_strap, seg=6, ref=Vector((0, 0, 1))))
    straps.append(blob("buckle", (0, -0.122, H.z - 0.196), (0.022, 0.01, 0.014), m_buckle, n=3.0, cuts=2))
    for ob in straps:
        skin(ob, "head")
        ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        for i in range(len(ob.data.vertices)):
            ob.data.color_attributes["Col"].data[i].color = (1, 1, 1, 1)
    strap = join_objects(straps, "acc_helmet_strap")
    return [helmet, strap]


def join_objects(objs, name):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    objs[0].name = name
    objs[0].data.name = name + "_mesh"
    return objs[0]


# ---------------------------------------------------------------- animation
def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def base_pose():
    # tay hạ sát thân hơn tư thế A lúc dựng
    return {"upperarm_L": [(Y, 9)], "upperarm_R": [(Y, -9)], "forearm_L": [(X, -8)], "forearm_R": [(X, -8)]}


def merge(*poses):
    out = {}
    for p in poses:
        for k, v in p.items():
            if k == "_loc":
                out.setdefault("_loc", {}).update(v)
            else:
                out.setdefault(k, []).extend(v)
    return out


def walk_pose(p, run=False):
    s, c = math.sin(2 * math.pi * p), math.cos(2 * math.pi * p)
    A = 40 if run else 24
    K = 78 if run else 40
    P = {}
    for side, sg in (("L", 1), ("R", -1)):
        ss, cc = s * sg, c * sg
        thigh = -A * ss
        knee = (14 if run else 5) + K * max(0.0, cc) ** 1.4 + (10 if run else 4) * max(0.0, -ss)
        foot_world = (-12 * max(0.0, ss) + 20 * max(0.0, -ss) * max(0.0, -cc + 0.3)) if not run else (-8 * max(0.0, ss) + 30 * max(0.0, -ss))
        P[f"thigh_{side}"] = [(X, thigh)]
        P[f"shin_{side}"] = [(X, knee)]
        P[f"foot_{side}"] = [(X, foot_world - thigh - knee)]
        swing = (38 if run else 20) * ss
        P[f"upperarm_{side}"] = [(Y, 9 * sg), (X, swing)]
        P[f"forearm_{side}"] = [(X, -(70 if run else 14) - (12 if run else 16) * max(0.0, -ss))]
    bob = (0.022 if run else 0.011) * math.cos(4 * math.pi * p) - (0.012 if run else 0.004)
    P["hips"] = [(Z, -(8 if run else 6) * s), (Y, 2.5 * c), (X, 10 if run else 2)]
    P["spine"] = [(Z, (5 if run else 3) * s)]
    P["chest"] = [(Z, (5 if run else 4) * s), (X, 4 if run else 1)]
    P["neck"] = [(X, -(8 if run else 2))]
    P["head"] = [(Z, -2 * s), (X, -(4 if run else 1))]
    P["_loc"] = {"hips": (0, 0, bob)}
    return P


def idle_pose(p, deep=False):
    b = math.sin(2 * math.pi * p)
    a = 1.6 if deep else 0.8
    P = base_pose()
    P = merge(P, {
        "chest": [(X, -a * b)], "spine": [(X, -0.4 * b)],
        "shoulder_L": [(Y, -1.5 * a * b)], "shoulder_R": [(Y, 1.5 * a * b)],
        "upperarm_L": [(Y, 1.2 * b)], "upperarm_R": [(Y, -1.2 * b)],
        "head": [(Y, 2.2 * math.sin(2 * math.pi * p + 1.2)), (X, 0.8 * b)],
        "hips": [(Y, 1.5)],
        "_loc": {"hips": (0, 0, 0.003 * a * b)},
    })
    return P


def look_pose(p, deg):
    k = smooth(p / 0.28) * (1 - smooth((p - 0.7) / 0.3))
    P = base_pose()
    return merge(P, {"chest": [(Z, deg * 0.12 * k)], "neck": [(Z, deg * 0.33 * k)], "head": [(Z, deg * 0.55 * k), (Y, -6 * k * (1 if deg > 0 else -1))]})


def look_behind_pose(p):
    k = smooth(p / 0.3) * (1 - smooth((p - 0.72) / 0.28))
    P = base_pose()
    return merge(P, {"hips": [(Z, 12 * k)], "spine": [(Z, 22 * k)], "chest": [(Z, 28 * k)], "neck": [(Z, 28 * k)], "head": [(Z, 38 * k), (Y, -5 * k)],
                     "upperarm_R": [(X, -12 * k)], "upperarm_L": [(X, 10 * k)]})


def turn_pose(p, sign):
    P = base_pose()
    for side, ph in (("L", 0.0), ("R", 0.5)):
        u = (p - ph) / 0.5
        lift = math.sin(math.pi * u) if 0 <= u <= 1 else 0.0
        P[f"thigh_{side}"] = [(X, -22 * lift), (Z, 10 * sign * lift)]
        P[f"shin_{side}"] = [(X, 40 * lift)]
        P[f"foot_{side}"] = [(X, -18 * lift)]
    lean = math.sin(math.pi * p)
    return merge(P, {"chest": [(Z, 10 * sign * lean)], "head": [(Z, 16 * sign * lean)], "_loc": {"hips": (0, 0, -0.008 * lean)}})


def wave_pose(p):
    up = smooth(p / 0.2) * (1 - smooth((p - 0.82) / 0.18))
    w = math.sin(2 * math.pi * p * 3)
    P = merge(base_pose(), {})
    P["upperarm_R"] = [(Y, -9 + 150 * up), (X, -10 * up)]
    P["forearm_R"] = [(X, -8), (Y, (20 + 25 * w) * up)]
    P["hand_R"] = [(Y, 10 * w * up)]
    return merge(P, {"head": [(Y, -6 * up), (Z, -6 * up)], "chest": [(Y, -3 * up)]})


CLIPS = [
    ("Idle", 2.0, lambda p: idle_pose(p)),
    ("IdleBreathing", 3.0, lambda p: idle_pose(p, deep=True)),
    ("Walk", 1.0, lambda p: walk_pose(p)),
    ("Run", 0.64, lambda p: walk_pose(p, run=True)),
    ("LookLeft", 1.8, lambda p: look_pose(p, 60)),
    ("LookRight", 1.8, lambda p: look_pose(p, -60)),
    ("LookBehind", 2.4, look_behind_pose),
    ("TurnLeft", 0.8, lambda p: turn_pose(p, 1)),
    ("TurnRight", 0.8, lambda p: turn_pose(p, -1)),
    ("Wave", 2.2, wave_pose),
]


def add_animations(rig):
    scn = bpy.context.scene
    scn.render.fps = FPS
    rig.animation_data_create()
    pbs = rig.pose.bones
    rest = {pb.name: pb.bone.matrix_local.to_quaternion() for pb in pbs}
    for pb in pbs:
        pb.rotation_mode = "QUATERNION"
    for name, dur, fn in CLIPS:
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        rig.animation_data.action = act
        n = max(2, round(dur * FPS))
        for f in range(n + 1):
            pose = fn((f % n) / n)
            locs = pose.get("_loc", {})
            for pb in pbs:
                if not pb.bone.use_deform and pb.name != "root":
                    continue
                q = Quaternion()
                for axis, deg in pose.get(pb.name, []):
                    q = Quaternion(Vector(axis), math.radians(deg)) @ q
                r = rest[pb.name]
                pb.rotation_quaternion = r.inverted() @ q @ r
                pb.keyframe_insert("rotation_quaternion", frame=f)
                lv = locs.get(pb.name)
                pb.location = (r.inverted() @ Vector(lv)) if lv else Vector()
                if pb.name == "hips":
                    pb.keyframe_insert("location", frame=f)
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        track.strips.new(name, 0, act)
        rig.animation_data.action = None
    for pb in pbs:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()


# ---------------------------------------------------------------- clip đi xe (IK bám xe, bake thành keyframe)
def add_bike_clips(rig):
    """BikeSit / BikePedal / BikeFootDown / BikeWalkPush: chân bám bàn đạp, tay bám tay nắm theo kích thước chung
    website/art-src/vehicles/bike_spec.py. Dùng ràng buộc IK của Blender rồi bake (visual keying) – game không cần IK lúc chạy."""
    from mathutils import Matrix

    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vehicles"))
    import bike_spec as BS

    scn = bpy.context.scene
    pbs = rig.pose.bones
    rest = {pb.name: pb.bone.matrix_local.to_quaternion() for pb in pbs}
    # tâm nắm tay (khớp blob hand_* trong build_character) và độ nâng tâm nắm trên tâm tay nắm (bán kính tay nắm ~1,5 cm)
    HAND_CENTER = {"L": Vector((0.239, -0.004, 0.445)), "R": Vector((-0.239, -0.004, 0.445))}
    GRIP_WRAP = 0.012

    def hand_grip_rot(s_):
        """Bàn tay chúc xuống, ngả 25° về phía trước (−Y) để ngón tay ôm qua tay nắm."""
        return Quaternion(Vector(X), math.radians(-25)) @ rest[f"hand_{s_}"]
    lean = link(bpy.data.objects.new("bike_lean", None))
    lean.rotation_mode = "XYZ"
    T = {}
    for n in ("t_ankle_L", "t_ankle_R", "t_hand_L", "t_hand_R", "p_knee_L", "p_knee_R", "p_elbow_L", "p_elbow_R", "r_foot_L", "r_foot_R", "r_hand_L", "r_hand_R"):
        e = link(bpy.data.objects.new(n, None))
        e.parent = lean
        e.rotation_mode = "QUATERNION"
        T[n] = e
    for s_, sx in (("L", 1), ("R", -1)):
        T[f"p_knee_{s_}"].location = (0.12 * sx, -0.7, 0.7)
        T[f"p_elbow_{s_}"].location = (0.55 * sx, 0.35, 0.45)
        T[f"r_foot_{s_}"].rotation_quaternion = rest[f"foot_{s_}"]
        T[f"r_hand_{s_}"].rotation_quaternion = hand_grip_rot(s_)
    C = {}
    for s_ in ("L", "R"):
        c = pbs[f"shin_{s_}"].constraints.new("IK")
        c.target, c.pole_target, c.chain_count, c.use_tail = T[f"t_ankle_{s_}"], T[f"p_knee_{s_}"], 2, True
        C[f"leg_{s_}"] = c
        c = pbs[f"forearm_{s_}"].constraints.new("IK")
        c.target, c.pole_target, c.chain_count, c.use_tail = T[f"t_hand_{s_}"], T[f"p_elbow_{s_}"], 2, True
        C[f"arm_{s_}"] = c
        c = pbs[f"foot_{s_}"].constraints.new("COPY_ROTATION")
        c.target = T[f"r_foot_{s_}"]
        C[f"footrot_{s_}"] = c
        c = pbs[f"hand_{s_}"].constraints.new("COPY_ROTATION")
        c.target = T[f"r_hand_{s_}"]
        C[f"handrot_{s_}"] = c

    def wrist_for(grip, s_):
        """Cổ tay sao cho TÂM nắm tay nằm ngay trên tâm tay nắm (nắm ôm tay nắm), theo hướng bàn tay cố định hand_grip_rot."""
        b = rig.data.bones[f"hand_{s_}"]
        palm = HAND_CENTER[s_] - b.head_local  # tâm nắm tay so với cổ tay, tư thế nghỉ
        q = hand_grip_rot(s_) @ rest[f"hand_{s_}"].inverted()
        return Vector(grip) + Vector((0, 0, GRIP_WRAP)) - q @ palm

    def ankle_for(pedal):
        return Vector(pedal) + Vector((0, 0.045, 0.072))

    def set_fk(pose, f=None):
        locs = pose.get("_loc", {})
        for pb in pbs:
            if not pb.bone.use_deform and pb.name != "root":
                continue
            q = Quaternion()
            for axis, deg in pose.get(pb.name, []):
                q = Quaternion(Vector(axis), math.radians(deg)) @ q
            r = rest[pb.name]
            pb.rotation_quaternion = r.inverted() @ q @ r
            lv = locs.get(pb.name)
            pb.location = (r.inverted() @ Vector(lv)) if lv else Vector()
            if f is not None:
                pb.keyframe_insert("rotation_quaternion", frame=f)
                pb.keyframe_insert("location", frame=f)

    def seated(p, upright=0.0):
        sway = math.sin(2 * math.pi * p)
        return {
            "_loc": {"hips": (0, BS.SEAT[1], BS.SEAT[2] + 0.035 - 0.53)},
            "hips": [(X, 14 - 6 * upright), (Z, 2 * sway)],
            "spine": [(X, 7 - 3 * upright)],
            "chest": [(X, 4)],
            "neck": [(X, -10 + 3 * upright)],
            "head": [(X, -9 + 3 * upright)],
            "thigh_L": [(X, -70)],
            "thigh_R": [(X, -70)],
            "shin_L": [(X, 85)],
            "shin_R": [(X, 85)],
            "upperarm_L": [(X, -45), (Y, 6)],
            "upperarm_R": [(X, -45), (Y, -6)],
            "forearm_L": [(X, -25)],
            "forearm_R": [(X, -25)],
        }

    def choose_pole(con, bone, score):
        best = None
        for ang in (-90.0, 0.0, 90.0, 180.0):
            con.pole_angle = math.radians(ang)
            bpy.context.view_layer.update()
            v = score(rig.matrix_world @ pbs[bone].head)
            if best is None or v > best[0]:
                best = (v, ang)
        con.pole_angle = math.radians(best[1])
        return best[1]

    def place(pedal_theta, lean_deg=0.0, foot_down=False, walk_push=False):
        lean.rotation_euler = (0, math.radians(lean_deg), 0)
        if walk_push:
            T["t_hand_R"].location = wrist_for(BS.WALK_HAND_R, "R")
            return
        for s_, sx in (("L", 1), ("R", -1)):
            T[f"t_hand_{s_}"].location = wrist_for(BS.GRIP_L if sx > 0 else BS.GRIP_R, s_)
            T[f"t_ankle_{s_}"].location = ankle_for(BS.pedal_pos(pedal_theta, sx))
            T[f"r_foot_{s_}"].rotation_quaternion = rest[f"foot_{s_}"]
        if foot_down:
            inv = Matrix.Rotation(math.radians(lean_deg), 3, "Y").inverted()
            T["t_ankle_L"].location = inv @ Vector(BS.FOOTDOWN_ANKLE_L)
            T["r_foot_L"].rotation_quaternion = inv.to_quaternion() @ Quaternion(Vector(X), math.radians(28)) @ rest["foot_L"]

    def influences(legs, arms, feet, arm_r_only=False):
        for s_ in ("L", "R"):
            C[f"leg_{s_}"].influence = 1.0 if legs else 0.0
            C[f"footrot_{s_}"].influence = 1.0 if feet else 0.0
            C[f"arm_{s_}"].influence = 1.0 if (arms and (not arm_r_only or s_ == "R")) else 0.0
            C[f"handrot_{s_}"].influence = C[f"arm_{s_}"].influence

    rig.animation_data.action = None
    for tr in rig.animation_data.nla_tracks:
        tr.mute = True
    set_fk(seated(0))
    place(math.pi / 2)
    influences(True, True, True)
    poles = {}
    for s_, sx in (("L", 1), ("R", -1)):
        poles["leg_" + s_] = choose_pole(C[f"leg_{s_}"], f"shin_{s_}", lambda p: -p.y)
        poles["arm_" + s_] = choose_pole(C[f"arm_{s_}"], f"forearm_{s_}", lambda p, sx=sx: p.x * sx + 0.5 * p.y)
    print("BIKE poles", poles)

    def bake(name, n, frame_fn, infl):
        act = bpy.data.actions.new("tmp_" + name)
        rig.animation_data.action = act
        for e in list(T.values()) + [lean]:
            e.animation_data_clear()
        for f in range(n + 1):
            frame_fn(f / n, f)
            for e in T.values():
                e.keyframe_insert("location", frame=f)
                e.keyframe_insert("rotation_quaternion", frame=f)
            lean.keyframe_insert("rotation_euler", frame=f)
        influences(*infl)
        for o in scn.objects:
            o.select_set(False)
        rig.select_set(True)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode="POSE")
        bpy.ops.pose.select_all(action="SELECT")
        bpy.ops.nla.bake(frame_start=0, frame_end=n, only_selected=True, visual_keying=True, clear_constraints=False, use_current_action=False, bake_types={"POSE"})
        bpy.ops.object.mode_set(mode="OBJECT")
        baked = rig.animation_data.action
        baked.name = name
        baked.use_fake_user = True
        rig.animation_data.action = None
        bpy.data.actions.remove(act)
        return baked

    def pedal_frame(p, f):
        set_fk(seated(p), f)
        place(2 * math.pi * p)

    def sit_frame(p, f):
        set_fk(seated(p * 0.25), f)
        place(math.pi / 2)

    def footdown_frame(p, f):
        pose = seated(0, upright=1.0)
        pose["root"] = [(Y, BS.FOOTDOWN_LEAN_DEG)]
        pose["thigh_L"] = [(X, -30), (Y, 18)]
        pose["shin_L"] = [(X, 25)]
        set_fk(pose, f)
        place(-3 * math.pi / 4, BS.FOOTDOWN_LEAN_DEG, foot_down=True)

    def walkpush_frame(p, f):
        pose = walk_pose(p)
        pose["upperarm_R"] = [(X, -30), (Y, -20)]
        pose["forearm_R"] = [(X, -30)]
        set_fk(pose, f)
        place(0, walk_push=True)

    baked = [
        bake("BikePedal", 30, pedal_frame, (True, True, True)),
        bake("BikeSit", 60, sit_frame, (True, True, True)),
        bake("BikeFootDown", 60, footdown_frame, (True, True, True)),
        bake("BikeWalkPush", 30, walkpush_frame, (False, True, False, True)),
    ]
    for pb in pbs:
        for c in list(pb.constraints):
            pb.constraints.remove(c)
    for e in list(T.values()) + [lean]:
        bpy.data.objects.remove(e)
    for tr in rig.animation_data.nla_tracks:
        tr.mute = False
    for act in baked:
        tr = rig.animation_data.nla_tracks.new()
        tr.name = act.name
        tr.strips.new(act.name, 0, act)
    for pb in pbs:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()


# ---------------------------------------------------------------- xuất + xem trước
def export(rig, meshes, path):
    for o in bpy.context.scene.objects:
        o.select_set(o == rig or o in meshes)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_apply=False, export_yup=True,
        export_skins=True, export_animations=True, export_animation_mode="NLA_TRACKS", export_def_bones=False,
        export_vertex_color="MATERIAL", export_all_vertex_colors=False, export_frame_range=False, export_force_sampling=True,
        export_optimize_animation_size=True, export_extras=True, export_materials="EXPORT",
    )


def preview(rig, kind, out_dir, meshes=()):
    scn = bpy.context.scene
    accs = [m for m in meshes if m.name.startswith("acc_")]
    for a in accs:
        a.hide_render = True
    scn.render.engine = "BLENDER_EEVEE_NEXT"
    scn.render.resolution_x, scn.render.resolution_y = 640, 800
    scn.render.film_transparent = False
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.74, 0.86, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    scn.world = world
    sun = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
    sun.data.energy = 3.2
    sun.rotation_euler = Euler((math.radians(50), math.radians(10), math.radians(-35)))
    floor = bpy.data.meshes.new("floor")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=3)
    bm.to_mesh(floor)
    link(bpy.data.objects.new("floor", floor)).data.materials.append(mat("floor", "#DCE6EE", 0.9))
    cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
    cam.data.lens = 70
    scn.camera = cam
    target = Vector((0, 0, 0.68))
    for label, ang in (("front", 0), ("three-quarter", 35), ("side", 90), ("back", 180)):
        a = math.radians(ang)
        cam.location = target + Vector((math.sin(a) * 3.6, -math.cos(a) * 3.6, 0.35))
        cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, f"{kind}-{label}.png")
        bpy.ops.render.render(write_still=True)
    # cận mặt
    cam.data.lens = 85
    t2 = Vector((0, 0, 1.03))
    cam.location = t2 + Vector((0.35, -1.25, 0.05))
    cam.rotation_euler = (t2 - cam.location).to_track_quat("-Z", "Y").to_euler()
    scn.render.filepath = os.path.join(out_dir, f"{kind}-face.png")
    bpy.ops.render.render(write_still=True)
    # tư thế đi (frame giữa clip Walk)
    rig.animation_data.action = bpy.data.actions["Walk"]
    scn.frame_set(8)
    cam.data.lens = 70
    a = math.radians(70)
    cam.location = target + Vector((math.sin(a) * 3.6, -math.cos(a) * 3.6, 0.35))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    scn.render.filepath = os.path.join(out_dir, f"{kind}-walk.png")
    bpy.ops.render.render(write_still=True)
    rig.animation_data.action = None
    scn.frame_set(0)
    for a in accs:
        a.hide_render = False
    cam.data.lens = 70
    a = math.radians(30)
    cam.location = target + Vector((math.sin(a) * 2.6, -math.cos(a) * 2.6, 0.55))
    cam.rotation_euler = (Vector((0, 0, 0.85)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scn.render.filepath = os.path.join(out_dir, f"{kind}-helmet.png")
    bpy.ops.render.render(write_still=True)
    preview_ride(rig, kind, out_dir, accs)


def preview_ride(rig, kind, out_dir, accs):
    """Ảnh kiểm tra clip xe: nạp GLB xe đạp (nếu đã dựng) và đặt đúng như trong game."""
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vehicles"))
    import bike_spec as BS

    glb = os.path.join(OUT_DIR, "VEH-BICYCLE-001.glb" if kind == "male" else "VEH-EBIKE-001.glb")
    if not os.path.exists(glb):
        return
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=glb)
    bike = [o for o in bpy.context.scene.objects if o not in before and o.parent is None][0]
    scn = bpy.context.scene
    cam = scn.camera
    for a in accs:
        a.hide_render = False
    shots = [("BikePedal", 8, 0.0, (0, 0, 0), 78), ("BikeFootDown", 0, BS.FOOTDOWN_LEAN_DEG, (0, 0, 0), 20), ("BikeWalkPush", 6, 0.0, BS.WALK_BIKE_OFFSET, 60)]
    for clip, frame, lean_deg, off, ang in shots:
        rig.animation_data.action = bpy.data.actions[clip]
        scn.frame_set(frame)
        bike.location = Vector(off)
        bike.rotation_mode = "XYZ"
        bike.rotation_euler = (0, math.radians(lean_deg), 0)
        a = math.radians(ang)
        t = Vector((0, 0, 0.5))
        cam.data.lens = 60
        cam.location = t + Vector((math.sin(a) * 2.8, -math.cos(a) * 2.8, 0.45))
        cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, f"{kind}-{clip}.png")
        bpy.ops.render.render(write_still=True)
    rig.animation_data.action = None


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    report = []
    for kind in ("male", "female"):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        rig, meshes, tris = build_character(kind)
        path = os.path.join(OUT_DIR, LOOKS[kind]["id"] + ".glb")
        export(rig, meshes, path)
        acc_tris = sum(len(p.vertices) - 2 for m in meshes[1:] for p in m.data.polygons)
        report.append(f"{LOOKS[kind]['id']}: tris={tris} (+mũ {acc_tris}) materials={len(meshes[0].data.materials)} bones={len(rig.data.bones)} clips={len(rig.animation_data.nla_tracks)} -> {path}")
        if PREVIEW_DIR:
            os.makedirs(PREVIEW_DIR, exist_ok=True)
            preview(rig, kind, PREVIEW_DIR, meshes)
    for r in report:
        print("BUILD", r)


if __name__ == "__main__":
    main()
