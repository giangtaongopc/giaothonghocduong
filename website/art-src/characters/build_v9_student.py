# GameStudio V9.0 – POLISHED STYLIZED REALISM – ART-MIGRATION-02/03: nam sinh THPT CHAR-STUDENT-MALE-V9-001.
#
# Chạy (Blender 4.5 LTS):
#   blender -b --factory-startup --python website/art-src/characters/build_v9_student.py -- <thư-mục-GLB> [--preview <thư-mục-ảnh>]
#
# Khung xương: Human Skeleton V2 = bộ xương 65 xương của Quaternius Universal Animation Library (CC0) – có 15 xương ngón mỗi
# bàn tay (+ xương lá đầu ngón), đọc từ art-src/vendor/quaternius/UAL1_Standard_v9.glb. Lưới: 100% tự dựng bằng mã (vòng tiết
# diện nối nhau – "loft" – có vòng cạnh ở mọi khớp để gập không méo; Subdivision 1 lần), KHÔNG dùng lưới Mannequin của gói.
# Trọng số da gán theo vị trí vòng dọc xương (khớp chia 50/50), không đoán bằng nhiệt → tái lập được, ngón không dính nhau.
# Đầu, mặt, tóc là lưới cứng gắn xương Head (FPS ẩn được bằng một cờ). Clip: 13 clip UAL + 10 clip tự làm của nhân vật V8.8
# (BikePedal, BikeSit, BikeFootDown, BikeWalkPush, Look*, Turn*, Wave) retarget theo hướng xương từ CHAR-STUDENT-MALE-001.glb.
#
# Quy ước Blender: Z lên, nhân vật nhìn −Y, trái nhân vật = +X. Bộ xương gốc cao 1,83 m; xuất với tỉ lệ 0,92 → 1,68 m.

import math
import os
import re
import sys

import bmesh
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGV[0] if ARGV and not ARGV[0].startswith("--") else os.path.join(HERE, "out")
PREVIEW_DIR = ARGV[ARGV.index("--preview") + 1] if "--preview" in ARGV else None
UAL = os.path.join(HERE, "..", "vendor", "quaternius", "UAL1_Standard_v9.glb")
OLD = os.path.join(HERE, "..", "..", "public", "gs2", "assets", "CHAR-STUDENT-MALE-001.glb")
ASSET_ID = "CHAR-STUDENT-MALE-V9-001"
EXPORT_SCALE = 0.92  # 1,83 m × 0,92 ≈ 1,68 m (nam sinh THPT)

# clip UAL → tên trong game (giữ tên trùng CHARACTER_CLIPS khi có)
UAL_CLIPS = {
    "Idle_Loop": "Idle",
    "Idle_Talking_Loop": "TalkIdle",
    "Walk_Loop": "Walk",
    "Jog_Fwd_Loop": "Jog",
    "Sprint_Loop": "Run",
    "Driving_Loop": "DriveCar",
    "Sitting_Enter": "SitDown",
    "Sitting_Idle_Loop": "SitIdle",
    "Sitting_Exit": "StandUp",
    "Interact": "Interact",
    "PickUp_Table": "PickUp",
    "Crouch_Idle_Loop": "CrouchIdle",
    "Push_Loop": "Push",
}
# clip tự làm của nhân vật V8.8 (build_students.py) → retarget sang bộ xương mới
OLD_CLIPS = ["BikePedal", "BikeSit", "BikeFootDown", "BikeWalkPush", "LookLeft", "LookRight", "LookBehind", "TurnLeft", "TurnRight", "Wave"]
OLD_LOOP = {"BikePedal", "BikeSit", "BikeFootDown", "BikeWalkPush"}
OLD_MAP = {  # xương cũ (26) → xương mới (65)
    "hips": "pelvis", "spine": "spine_01", "chest": "spine_03", "neck": "neck_01", "head": "Head",
    "shoulder_L": "clavicle_l", "upperarm_L": "upperarm_l", "forearm_L": "lowerarm_l",
    "shoulder_R": "clavicle_r", "upperarm_R": "upperarm_r", "forearm_R": "lowerarm_r",
    "thigh_L": "thigh_l", "shin_L": "calf_l", "foot_L": "foot_l",
    "thigh_R": "thigh_r", "shin_R": "calf_r", "foot_R": "foot_r",
}

PALETTE = {
    "skin": ("#EFC09C", 0.52),
    "lip": ("#D08A7E", 0.45),
    "nail": ("#F5D3C3", 0.3),
    "teeth": ("#F6F3EA", 0.35),
    "tongue": ("#C8646A", 0.55),
    "shirt": ("#F5F6F4", 0.78),
    "navy": ("#2F3B66", 0.6),
    "pants": ("#3A4566", 0.85),
    "belt": ("#24252B", 0.5),
    "metal": ("#C9CCD2", 0.3),
    "badge": ("#C9A13B", 0.35),
    "socks": ("#F2F2EE", 0.8),
    "shoe": ("#2A303D", 0.45),
    "sole": ("#EEEDE8", 0.7),
    "hair": ("#2A1E18", 0.58),
    "brow": ("#33241C", 0.6),
    "eye_white": ("#F7F6F2", 0.25),
    "iris": ("#5B3A24", 0.2),
    "pupil": ("#120D0B", 0.15),
    "lash": ("#1E1612", 0.6),
    "mouth": ("#4E1F22", 0.6),
}


# ------------------------------------------------------------------ tiện ích
def srgb_to_lin(x):
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


MATS = {}


def mat(key):
    if key in MATS:
        return MATS[key]
    color, rough = PALETTE[key]
    h = color.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin + [1]
    b.inputs["Roughness"].default_value = rough
    if key == "eye_white":
        b.inputs["Coat Weight"].default_value = 0.6
    if key == "shirt":
        b.inputs["Sheen Weight"].default_value = 0.1
    MATS[key] = m
    return m


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def lerp(a, b, t):
    return a + (b - a) * t


def smooth01(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def mix_w(a, b, t):
    out = {}
    for k, v in a.items():
        out[k] = out.get(k, 0) + v * (1 - t)
    for k, v in b.items():
        out[k] = out.get(k, 0) + v * t
    return {k: v for k, v in out.items() if v > 1e-4}


def interp_w(x, anchors):
    """anchors: [(x, {bone: w}), …] tăng dần → trọng số nội suy tuyến tính."""
    if x <= anchors[0][0]:
        return dict(anchors[0][1])
    for (x0, w0), (x1, w1) in zip(anchors, anchors[1:]):
        if x <= x1:
            return mix_w(w0, w1, (x - x0) / (x1 - x0))
    return dict(anchors[-1][1])


def se(t, n):
    c, s = math.cos(t), math.sin(t)
    return math.copysign(abs(c) ** (2 / n), c), math.copysign(abs(s) ** (2 / n), s)


class Part:
    """Một phần lưới đang dựng: bmesh + trọng số từng đỉnh + vật liệu."""

    def __init__(self, name, material):
        self.name = name
        self.bm = bmesh.new()
        self.w = []  # trọng số theo chỉ số đỉnh
        self.material = material

    def vert(self, co, w):
        v = self.bm.verts.new(co)
        self.w.append(dict(w))
        return v


def loft(part, st, ref, seg=16, cap0=True, cap1=True, cap_len=1.0, cap_steps=3):
    """Nối các vòng tiết diện siêu elip. Mỗi trạm: dict(c, a, b, [an, bn], w, [n]).
    a: bán kính theo u (= ref chiếu vuông góc trục), b: theo v = trục × u; an/bn: bán kính phía âm."""
    cs = [s["c"] for s in st]
    axes = []
    for i in range(len(st)):
        d = cs[min(i + 1, len(cs) - 1)] - cs[max(i - 1, 0)]
        axes.append(d.normalized())

    def frame(ax):
        u = (ref - ax * ref.dot(ax)).normalized()
        return u, ax.cross(u).normalized()

    rings = []

    def ring(c, ax, s, scale=1.0):
        u, v = frame(ax)
        n = s.get("n", 2.0)
        vs = []
        for k in range(seg):
            x, y = se(2 * math.pi * k / seg, n)
            ra = s["a"] if x >= 0 else s.get("an", s["a"])
            rb = s["b"] if y >= 0 else s.get("bn", s["b"])
            vs.append(part.vert(c + u * (x * ra * scale) + v * (y * rb * scale), s["w"]))
        return vs

    def cap(s, c, ax, sign):
        r = min(s["a"], s["b"]) * cap_len
        out = []
        for k in range(1, cap_steps + 1):
            phi = k / (cap_steps + 1) * math.pi / 2
            out.append(ring(c + ax * (sign * r * math.sin(phi)), ax, s, math.cos(phi)))
        pole = part.vert(c + ax * (sign * r), s["w"])
        return out, pole

    for s, c, ax in zip(st, cs, axes):
        rings.append(ring(c, ax, s))
    pre, post = [], []
    pole0 = pole1 = None
    if cap0:
        pre, pole0 = cap(st[0], cs[0], axes[0], -1)
        pre = pre[::-1]
    if cap1:
        post, pole1 = cap(st[-1], cs[-1], axes[-1], 1)
    allr = pre + rings + post
    bm = part.bm
    for r0, r1 in zip(allr, allr[1:]):
        for k in range(seg):
            bm.faces.new((r0[k], r0[(k + 1) % seg], r1[(k + 1) % seg], r1[k]))
    if pole0 is not None:
        r = allr[0]
        for k in range(seg):
            bm.faces.new((pole0, r[(k + 1) % seg], r[k]))
    if pole1 is not None:
        r = allr[-1]
        for k in range(seg):
            bm.faces.new((pole1, r[k], r[(k + 1) % seg]))
    return allr


def blob(part, center, radii, w, rot=None, seg=16, rings=10, bend=None):
    """Elip cầu (UV sphere) – chi tiết nhỏ (mũi, tai, mắt, lông mày)."""
    rm = rot.to_matrix() if rot is not None else Matrix.Identity(3)
    first = len(part.w)
    vs = []
    for i in range(rings + 1):
        th = math.pi * i / rings
        row = []
        for k in range(seg if 0 < i < rings else 1):
            ph = 2 * math.pi * k / seg
            p = Vector((math.sin(th) * math.cos(ph) * radii[0], math.sin(th) * math.sin(ph) * radii[1], math.cos(th) * radii[2]))
            if bend:
                p = bend(p)
            row.append(part.vert(center + rm @ p, w))
        vs.append(row)
    bm = part.bm
    for i in range(rings):
        a, b = vs[i], vs[i + 1]
        for k in range(seg):
            if len(a) == 1:
                bm.faces.new((a[0], b[k], b[(k + 1) % seg]))
            elif len(b) == 1:
                bm.faces.new((a[k], b[0], a[(k + 1) % seg]))
            else:
                bm.faces.new((a[k], b[k], b[(k + 1) % seg], a[(k + 1) % seg]))
    return first


def finish(part, rig, subsurf=1, smooth=True):
    """Lưới + trọng số; thêm nhóm "part:<tên>" (mọi đỉnh) để face_rig_v9.py biết đỉnh thuộc bộ phận nào sau khi gộp."""
    bm = part.bm
    bm.verts.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(part.name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat(part.material))
    ob = link(bpy.data.objects.new(part.name, me))
    groups = {}
    for i, w in enumerate(part.w):
        tot = sum(w.values()) or 1.0
        for bone, val in w.items():
            if bone not in groups:
                groups[bone] = ob.vertex_groups.new(name=bone)
            groups[bone].add([i], val / tot, "REPLACE")
    ob.vertex_groups.new(name="part:" + part.name).add(list(range(len(part.w))), 1.0, "REPLACE")
    if subsurf:
        md = ob.modifiers.new("sub", "SUBSURF")
        md.levels = subsurf
        md.render_levels = subsurf
        with bpy.context.temp_override(object=ob, active_object=ob):
            bpy.ops.object.modifier_apply(modifier=md.name)
    return ob


# ------------------------------------------------------------------ dựng nhân vật
def build(rig):
    bones = rig.data.bones
    mw = rig.matrix_world
    H = lambda n: mw @ bones[n].head_local  # noqa: E731
    T = lambda n: mw @ bones[n].tail_local  # noqa: E731
    X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
    parts = []

    # ---- thân áo (dọc Z; u = X, v = Z×X = +Y = lưng; bn = phía ngực)
    torso = [  # z, rx, r_lưng, r_ngực, y tâm
        (0.995, 0.136, 0.094, 0.088, 0.012),
        (1.08, 0.136, 0.094, 0.090, 0.010),
        (1.17, 0.142, 0.094, 0.094, 0.006),
        (1.26, 0.152, 0.098, 0.100, 0.004),
        (1.34, 0.162, 0.102, 0.104, 0.004),
        (1.41, 0.168, 0.098, 0.100, 0.008),
        (1.455, 0.150, 0.085, 0.084, 0.012),
        (1.490, 0.105, 0.068, 0.066, 0.014),
        (1.515, 0.068, 0.058, 0.056, 0.014),
    ]
    torso_w = [
        (1.0, {"pelvis": 1}),
        (1.06, {"pelvis": 0.5, "spine_01": 0.5}),
        (1.13, {"spine_01": 1}),
        (1.24, {"spine_02": 1}),
        (1.33, {"spine_02": 0.4, "spine_03": 0.6}),
        (1.42, {"spine_03": 1}),
        (1.50, {"spine_03": 0.6, "neck_01": 0.4}),
    ]

    def torso_at(z):
        for a, b in zip(torso, torso[1:]):
            if z <= b[0]:
                t = (z - a[0]) / (b[0] - a[0])
                return tuple(lerp(a[i], b[i], t) for i in range(5))
        return torso[-1]

    def chest_front(z, x=0.0):
        _, rx, _, rf, yc = torso_at(z)
        q = max(0.0, 1 - (abs(x) / rx) ** 2.4)
        return yc - rf * q ** (1 / 2.4) - 0.003

    p = Part("body_shirt", "shirt")
    st = [dict(c=Vector((0, yc, z)), a=rx, b=rb, bn=rf, n=2.35, w=interp_w(z, torso_w)) for z, rx, rb, rf, yc in torso]
    loft(p, st, X, seg=24, cap0=False, cap1=False)
    # vai: đỉnh ngoài của thân áo theo xương đòn để nhấc tay không kéo rách
    for i, v in enumerate(p.bm.verts):
        x, z = v.co.x, v.co.z
        if z > 1.36 and abs(x) > 0.09:
            side = "l" if x > 0 else "r"
            f = smooth01((abs(x) - 0.09) / 0.08) * smooth01((z - 1.36) / 0.06) * 0.7
            p.w[i] = mix_w(p.w[i], {f"clavicle_{side}": 1}, f)
    parts.append(finish(p, rig))

    # ---- tay áo + tay + bàn tay + ngón (hai bên)
    for side, s in (("l", 1), ("r", -1)):
        ua, la, hb = f"upperarm_{side}", f"lowerarm_{side}", f"hand_{side}"
        sh, el, wr = H(ua), H(la), H(hb)
        ax = (wr - sh).normalized()
        refy = Y

        def at_x(xa):  # điểm trên đường vai → cổ tay theo toạ độ |x|
            t = (xa - abs(sh.x)) / (abs(wr.x) - abs(sh.x))
            return sh.lerp(wr, t) if t >= 0 else sh + ax * ((xa - abs(sh.x)) * 1.0)

        # tay áo ngắn (vải dày: vòng ngoài rồi gấp vào trong)
        sleeve_w = [(0.12, {"spine_03": 0.5, f"clavicle_{side}": 0.5}), (0.19, {f"clavicle_{side}": 0.3, ua: 0.7}), (0.25, {ua: 1})]
        p = Part(f"sleeve_{side}", "shirt")
        rows = [(0.125, 0.066, 0.062), (0.17, 0.068, 0.066), (0.22, 0.068, 0.066), (0.28, 0.062, 0.060), (0.335, 0.058, 0.056), (0.352, 0.058, 0.056)]
        st = [dict(c=at_x(xa) + Vector((0, 0, -0.004 if xa < 0.2 else 0)), a=ry, b=rz, w=interp_w(xa, sleeve_w)) for xa, ry, rz in rows]
        st.append(dict(c=at_x(0.352), a=0.051, b=0.049, w={ua: 1}))
        st.append(dict(c=at_x(0.32), a=0.049, b=0.047, w={ua: 1}))
        loft(p, st, refy, seg=20, cap0=False, cap1=False)
        parts.append(finish(p, rig))
        p = Part(f"cuff_{side}", "navy")  # viền tay áo màu xanh than như đồng phục mẫu
        loft(p, [dict(c=at_x(0.333), a=0.0605, b=0.0585, w={ua: 1}), dict(c=at_x(0.342), a=0.0605, b=0.0585, w={ua: 1})], refy, seg=20, cap0=False, cap1=False)
        parts.append(finish(p, rig, subsurf=0))

        # cánh tay trần: vòng cạnh dày ở khuỷu và cổ tay
        arm_rows = [  # |x|, r_y, r_z, trọng số
            (0.26, 0.047, 0.047, {ua: 1}),
            (0.32, 0.046, 0.045, {ua: 1}),
            (0.39, 0.042, 0.041, {ua: 1}),
            (0.435, 0.039, 0.037, {ua: 0.85, la: 0.15}),
            (0.455, 0.037, 0.036, {ua: 0.65, la: 0.35}),
            (0.475, 0.037, 0.036, {ua: 0.35, la: 0.65}),
            (0.50, 0.039, 0.037, {ua: 0.1, la: 0.9}),
            (0.55, 0.042, 0.037, {la: 1}),
            (0.61, 0.038, 0.032, {la: 1}),
            (0.67, 0.033, 0.026, {la: 1}),
            (0.715, 0.029, 0.021, {la: 0.8, hb: 0.2}),
            (0.738, 0.0275, 0.0195, {la: 0.5, hb: 0.5}),
            (0.756, 0.025, 0.016, {la: 0.2, hb: 0.8}),
            (0.772, 0.020, 0.012, {hb: 1}),
        ]
        p = Part(f"arm_{side}", "skin")
        loft(p, [dict(c=at_x(xa), a=ry, b=rz, w=w) for xa, ry, rz, w in arm_rows], refy, seg=14, cap0=False, cap1=True, cap_len=0.8, cap_steps=2)
        parts.append(finish(p, rig))

        # bàn tay: lòng bàn tay (rộng theo Y, mỏng theo Z; lòng bàn tay úp xuống −Z ở tư thế T)
        hand = Part(f"hand_{side}", "skin")
        nails = Part(f"nails_{side}", "nail")
        k_in = H(f"index_01_{side}")
        k_pk = H(f"pinky_01_{side}")
        k_mid = (k_in + k_pk) / 2
        palm_dir = (k_mid - wr).normalized()
        palm_rows = [(-0.14, 0.021, 0.011, 0.010), (0.0, 0.030, 0.0185, 0.0155), (0.25, 0.039, 0.021, 0.017), (0.55, 0.044, 0.020, 0.016), (0.82, 0.046, 0.017, 0.013), (1.0, 0.045, 0.0135, 0.0105), (1.1, 0.043, 0.0105, 0.0085)]
        L = (k_mid - wr).length
        st = []
        for t, ay, bup, bdn in palm_rows:
            c = wr.lerp(k_mid, t) + Vector((0, 0, -0.002))
            # mặt trên (mu bàn tay) là +Z với tay trái lẫn phải ở tư thế T; v = trục × u
            vdir = palm_dir.cross((refy - palm_dir * refy.dot(palm_dir)).normalized())
            up_pos = vdir.z > 0
            st.append(dict(c=c, a=ay, b=bup if up_pos else bdn, bn=bdn if up_pos else bup, n=2.6, w={hb: 1}))
        loft(hand, st, refy, seg=20, cap0=True, cap1=True, cap_len=0.6, cap_steps=2)

        # bốn ngón: vòng ở mỗi khớp chia trọng số 50/50, giữa đốt 100 %
        fingers = {"index": (0.0094, 0.0079), "middle": (0.0097, 0.0081), "ring": (0.0091, 0.0077), "pinky": (0.0081, 0.0068)}
        for f, (r0, r1) in fingers.items():
            b1, b2, b3, b4 = tuple(f"{f}_0{i}_{side}" for i in (1, 2, 3)) + (f"{f}_04_leaf_{side}",)
            p1, p2, p3, p4 = H(b1), H(b2), H(b3), H(b4)
            d0 = (p2 - p1).normalized()
            rows = [
                (p1 - d0 * 0.011, 1.12, {hb: 1}),
                (p1 - d0 * 0.004, 1.08, {hb: 0.7, b1: 0.3}),
                (p1, 1.0, {hb: 0.5, b1: 0.5}),
                (p1 + d0 * 0.005, 0.98, {hb: 0.2, b1: 0.8}),
                (p1.lerp(p2, 0.5), 1.0, {b1: 1}),
                (p2 - (p2 - p1).normalized() * 0.004, 0.97, {b1: 0.75, b2: 0.25}),
                (p2, 0.95, {b1: 0.5, b2: 0.5}),
                (p2 + (p3 - p2).normalized() * 0.004, 0.95, {b1: 0.25, b2: 0.75}),
                (p2.lerp(p3, 0.5), 0.94, {b2: 1}),
                (p3, 0.9, {b2: 0.5, b3: 0.5}),
                (p3 + (p4 - p3).normalized() * 0.004, 0.9, {b2: 0.2, b3: 0.8}),
                (p3.lerp(p4, 0.55), 0.88, {b3: 1}),
                (p3.lerp(p4, 0.8), 0.86, {b3: 1}),
            ]
            st = []
            for i, (c, k, w) in enumerate(rows):
                r = lerp(r0, r1, i / (len(rows) - 1)) * k
                st.append(dict(c=c, a=r, b=r * 0.9, w=w))
            loft(hand, st, refy, seg=8, cap0=True, cap1=True, cap_len=1.05, cap_steps=3)  # gốc ngón bịt kín → khớp đốt ngón tròn khi gập
            # móng tay: mảnh dẹt trên mu đốt 3 (mu bàn tay = +Z ở tư thế T)
            dtip = (p4 - p3).normalized()
            lat = Z.cross(dtip).normalized()
            nq = Matrix((lat, dtip, dtip.cross(lat).normalized())).transposed().to_quaternion()
            rt = r1 * 0.86
            blob(nails, p3.lerp(p4, 0.74) + Z * (rt * 0.9 * 0.78), (rt * 0.78, 0.0082, 0.0017), {b3: 1}, rot=nq, seg=12, rings=6)
        # ngón cái: gò ngón cái (thenar) dày ở gốc rồi thon dần
        t1, t2, t3, t4 = tuple(f"thumb_0{i}_{side}" for i in (1, 2, 3)) + (f"thumb_04_leaf_{side}",)
        q1, q2, q3, q4 = H(t1), H(t2), H(t3), H(t4)
        base = wr.lerp(k_in, 0.18) + Vector((0, 0, -0.006))
        rows = [
            (base, 0.0175, 0.014, {hb: 1}),
            (base.lerp(q1, 0.6), 0.0178, 0.0145, {hb: 0.8, t1: 0.2}),
            (q1, 0.0165, 0.0135, {hb: 0.5, t1: 0.5}),
            (q1.lerp(q2, 0.5), 0.0145, 0.012, {t1: 1}),
            (q2, 0.0125, 0.0108, {t1: 0.5, t2: 0.5}),
            (q2.lerp(q3, 0.5), 0.0118, 0.0102, {t2: 1}),
            (q3, 0.0112, 0.0098, {t2: 0.5, t3: 0.5}),
            (q3.lerp(q4, 0.55), 0.0107, 0.0093, {t3: 1}),
            (q3.lerp(q4, 0.8), 0.0103, 0.009, {t3: 1}),
        ]
        loft(hand, [dict(c=c, a=a, b=b, w=w) for c, a, b, w in rows], Z, seg=8, cap0=True, cap1=True, cap_len=1.05, cap_steps=3)
        # móng ngón cái: quay ra xa tâm lòng bàn tay
        dt = (q4 - q3).normalized()
        toward = wr.lerp(k_mid, 0.55) - Z * 0.02 - q3
        toward = (toward - dt * toward.dot(dt)).normalized()
        nn = -toward
        lat = nn.cross(dt).normalized()
        nq = Matrix((lat, dt, nn)).transposed().to_quaternion()
        blob(nails, q3.lerp(q4, 0.78) + nn * 0.0072, (0.0078, 0.0088, 0.0017), {t3: 1}, rot=nq, seg=12, rings=6)
        parts.append(finish(hand, rig))
        parts.append(finish(nails, rig, subsurf=0))

    # ---- quần: phần hông + hai ống
    hip_w = lambda z: {"pelvis": 1}  # noqa: E731
    p = Part("pants_hip", "pants")
    rows = [(1.045, 0.152, 0.106, 0.100, 0.012), (1.0, 0.166, 0.112, 0.102, 0.014), (0.95, 0.182, 0.122, 0.104, 0.016), (0.91, 0.184, 0.120, 0.096, 0.018), (0.875, 0.168, 0.104, 0.080, 0.020), (0.855, 0.140, 0.085, 0.064, 0.020)]
    loft(p, [dict(c=Vector((0, yc, z)), a=rx, b=rb, bn=rf, n=2.3, w=hip_w(z)) for z, rx, rb, rf, yc in rows], X, seg=24, cap0=False, cap1=True, cap_len=0.12, cap_steps=2)
    for i, v in enumerate(p.bm.verts):
        if v.co.z < 0.97 and abs(v.co.x) > 0.02:
            side = "l" if v.co.x > 0 else "r"
            f = smooth01((0.97 - v.co.z) / 0.1) * smooth01((abs(v.co.x) - 0.02) / 0.06) * 0.55
            p.w[i] = mix_w(p.w[i], {f"thigh_{side}": 1}, f)
    parts.append(finish(p, rig))
    p = Part("belt", "belt")
    loft(p, [dict(c=Vector((0, 0.013, 1.012)), a=0.1655, b=0.1145, bn=0.1045, n=2.3, w={"pelvis": 1}), dict(c=Vector((0, 0.013, 1.038)), a=0.157, b=0.1095, bn=0.1025, n=2.3, w={"pelvis": 1})], X, seg=28, cap0=False, cap1=False)
    parts.append(finish(p, rig, subsurf=0))
    p = Part("buckle", "metal")
    blob(p, Vector((0, 0.013 - 0.1055, 1.025)), (0.017, 0.004, 0.012), {"pelvis": 1}, seg=12, rings=6)
    parts.append(finish(p, rig, subsurf=0))

    for side, s in (("l", 1), ("r", -1)):
        th, ca, ft, bl = f"thigh_{side}", f"calf_{side}", f"foot_{side}", f"ball_{side}"
        hp, kn, an = H(th), H(ca), H(ft)

        def leg_at(z):
            if z >= kn.z:
                return hp.lerp(kn, (hp.z - z) / (hp.z - kn.z))
            return kn.lerp(an, (kn.z - z) / (kn.z - an.z))

        rows = [  # z, r_ngang, r_trước, r_sau, trọng số
            (0.955, 0.090, 0.094, 0.102, {"pelvis": 0.5, th: 0.5}),
            (0.89, 0.089, 0.088, 0.096, {"pelvis": 0.15, th: 0.85}),
            (0.78, 0.078, 0.078, 0.082, {th: 1}),
            (0.66, 0.068, 0.068, 0.068, {th: 1}),
            (0.575, 0.061, 0.062, 0.060, {th: 0.85, ca: 0.15}),
            (0.545, 0.060, 0.062, 0.058, {th: 0.6, ca: 0.4}),
            (0.515, 0.060, 0.061, 0.059, {th: 0.35, ca: 0.65}),
            (0.48, 0.059, 0.058, 0.062, {th: 0.1, ca: 0.9}),
            (0.40, 0.058, 0.056, 0.064, {ca: 1}),
            (0.29, 0.054, 0.053, 0.056, {ca: 1}),
            (0.18, 0.052, 0.054, 0.054, {ca: 1}),
            (0.125, 0.053, 0.056, 0.054, {ca: 0.85, ft: 0.15}),
        ]
        # u = X (ngang), v = (−Z)×X = −Y (trước): b = trước, bn = sau
        # phía trong đùi hẹp hơn để hai ống không chồng nhau ở đáy quần (u = +X: trái → ngoài, phải → trong)
        inner = lambda z, rx: rx * (0.80 + 0.20 * smooth01((0.86 - z) / 0.2))  # noqa: E731
        st = []
        for z, rx, rf, rb, w in rows:
            ri = inner(z, rx)
            rf2 = rf * (0.86 + 0.14 * smooth01((0.88 - z) / 0.12))
            st.append(dict(c=leg_at(z), a=rx if s > 0 else ri, an=ri if s > 0 else rx, b=rf2, bn=rb, w=w))
        st.append(dict(c=leg_at(0.13), a=0.046, b=0.048, bn=0.047, w={ca: 0.85, ft: 0.15}))
        st.append(dict(c=leg_at(0.17), a=0.044, b=0.046, bn=0.045, w={ca: 1}))
        p = Part(f"pants_leg_{side}", "pants")
        loft(p, st, X, seg=16, cap0=False, cap1=False)
        parts.append(finish(p, rig))
        # tất (cổ chân) + giày
        p = Part(f"sock_{side}", "socks")
        loft(p, [dict(c=leg_at(0.17), a=0.036, b=0.037, w={ca: 1}), dict(c=leg_at(0.13), a=0.034, b=0.035, w={ca: 0.6, ft: 0.4}), dict(c=leg_at(0.09) + Vector((0, 0.004, 0)), a=0.036, b=0.038, w={ft: 1})], X, seg=14, cap0=False, cap1=False)
        parts.append(finish(p, rig))
        fx = an.x + s * 0.004
        shoe_rows = [  # y, nửa rộng, cao trên, cao dưới, z tâm
            (0.072, 0.035, 0.030, 0.034, 0.048),
            (0.050, 0.043, 0.048, 0.044, 0.058),
            (0.005, 0.046, 0.052, 0.048, 0.054),
            (-0.055, 0.049, 0.040, 0.044, 0.046),
            (-0.115, 0.051, 0.031, 0.036, 0.037),
            (-0.165, 0.048, 0.026, 0.031, 0.031),
            (-0.200, 0.041, 0.022, 0.027, 0.028),
        ]
        sw = [(-0.13, {bl: 1}), (-0.07, {ft: 1})]
        p = Part(f"shoe_{side}", "shoe")
        # trục −Y; u = X; v = (−Y)×X = +Z (b = trên, bn = dưới)
        loft(p, [dict(c=Vector((fx, y, z)), a=a, b=bu, bn=bd, n=2.4, w=interp_w(y, sw)) for y, a, bu, bd, z in shoe_rows], X, seg=20, cap_len=0.8)
        for v in p.bm.verts:
            v.co.z = max(v.co.z, 0.018)
        parts.append(finish(p, rig))
        p = Part(f"sole_{side}", "sole")
        loft(p, [dict(c=Vector((fx, y, 0.014)), a=a * 1.06 + 0.002, b=0.010, bn=0.014, n=4, w=interp_w(y, sw)) for y, a, bu, bd, z in shoe_rows], X, seg=20, cap_len=0.9)
        for v in p.bm.verts:
            v.co.z = max(v.co.z, 0.0)
        parts.append(finish(p, rig))

    # ---- cổ áo, cà vạt, phù hiệu
    p = Part("neck", "skin")
    loft(p, [dict(c=Vector((0, 0.018, 1.46)), a=0.055, b=0.055, bn=0.050, w={"spine_03": 0.5, "neck_01": 0.5}), dict(c=Vector((0, 0.010, 1.53)), a=0.053, b=0.053, bn=0.049, w={"neck_01": 1}), dict(c=Vector((0, 0.0, 1.60)), a=0.050, b=0.050, bn=0.046, w={"neck_01": 0.4, "Head": 0.6}), dict(c=Vector((0, -0.006, 1.64)), a=0.048, b=0.046, bn=0.044, w={"Head": 1})], X, seg=18, cap0=False, cap1=False)
    parts.append(finish(p, rig))
    p = Part("collar", "shirt")
    loft(p, [dict(c=Vector((0, 0.018, 1.468)), a=0.066, b=0.064, bn=0.062, w={"spine_03": 0.6, "neck_01": 0.4}), dict(c=Vector((0, 0.016, 1.50)), a=0.060, b=0.060, bn=0.057, w={"spine_03": 0.4, "neck_01": 0.6}), dict(c=Vector((0, 0.015, 1.512)), a=0.058, b=0.058, bn=0.055, w={"neck_01": 1})], X, seg=24, cap0=False, cap1=False)
    dead = [f for f in p.bm.faces if f.calc_center_median().y < -0.02 and abs(f.calc_center_median().x) < 0.016]
    bmesh.ops.delete(p.bm, geom=dead, context="FACES")
    for side in (1, -1):
        blob(p, Vector((side * 0.032, -0.066, 1.462)), (0.026, 0.004, 0.019), {"spine_03": 1}, rot=Euler((math.radians(-58), 0, math.radians(side * 22))), seg=12, rings=6)
    parts.append(finish(p, rig, subsurf=0))
    p = Part("tie", "navy")
    blob(p, Vector((0, chest_front(1.462) - 0.006, 1.462)), (0.011, 0.008, 0.012), {"spine_03": 1}, seg=12, rings=8)
    rows = [(1.452, 0.010), (1.40, 0.014), (1.30, 0.019), (1.20, 0.024), (1.12, 0.028), (1.095, 0.020), (1.083, 0.004)]
    st = [dict(c=Vector((0, chest_front(z) - 0.0035, z)), a=a, b=0.003, n=3, w=interp_w(z, torso_w)) for z, a in rows]
    loft(p, st, X, seg=12, cap0=False, cap1=False)
    parts.append(finish(p, rig, subsurf=0))
    p = Part("badge", "badge")
    blob(p, Vector((0.078, chest_front(1.37, 0.078) - 0.0005, 1.37)), (0.012, 0.0022, 0.011), {"spine_03": 1}, seg=12, rings=6)
    parts.append(finish(p, rig, subsurf=0))

    # ---- đầu (lưới cứng gắn Head)
    head_rows = [  # z, rx, r_trước, r_sau, y tâm
        (1.562, 0.026, 0.016, 0.018, -0.058),
        (1.574, 0.043, 0.029, 0.031, -0.050),
        (1.591, 0.058, 0.046, 0.050, -0.035),
        (1.611, 0.066, 0.061, 0.066, -0.022),
        (1.636, 0.071, 0.077, 0.080, -0.011),
        (1.665, 0.073, 0.087, 0.089, -0.005),
        (1.695, 0.076, 0.091, 0.096, -0.001),
        (1.725, 0.078, 0.091, 0.099, 0.001),
        (1.755, 0.077, 0.087, 0.100, 0.003),
        (1.785, 0.070, 0.077, 0.093, 0.005),
        (1.808, 0.057, 0.061, 0.076, 0.007),
        (1.824, 0.038, 0.040, 0.052, 0.008),
    ]
    HW = {"Head": 1}
    head = Part("head", "skin")
    st = [dict(c=Vector((0, yc, z)), a=rx * 1.06, b=rb, bn=rf, n=2.2, w=HW) for z, rx, rf, rb, yc in head_rows]
    loft(head, st, X, seg=24, cap0=True, cap1=True, cap_len=0.55, cap_steps=3)
    # hốc mắt, sống mũi, gò má (đẩy đỉnh mặt trước)
    EYE_Z, EYE_X = 1.690, 0.0335
    for v in head.bm.verts:
        c = v.co
        if c.y < -0.03:
            for ex in (EYE_X, -EYE_X):
                d = math.hypot(c.x - ex, (c.z - EYE_Z) * 1.15)
                if d < 0.027:
                    c.y += 0.0075 * (1 - (d / 0.027) ** 2) ** 2
            d = math.hypot(c.x * 1.6, c.z - 1.66)  # gò má phồng nhẹ dưới mắt
            if abs(c.x) > 0.03 and 1.62 < c.z < 1.68:
                c.y -= 0.004 * smooth01(1 - abs(c.z - 1.65) / 0.03) * smooth01((abs(c.x) - 0.03) / 0.02)
    tree = BVHTree.FromBMesh(head.bm)

    def surf_y(x, z):
        hit = tree.ray_cast(Vector((x, -0.4, z)), Vector((0, 1, 0)))
        return hit[0].y if hit[0] is not None else -0.09

    parts_head = []
    # mũi: sống mũi + đầu mũi + cánh mũi nhỏ nằm sát mặt
    nose = Part("nose", "skin")
    blob(nose, Vector((0, surf_y(0, 1.676) + 0.0035, 1.673)), (0.0078, 0.0095, 0.020), HW, seg=12, rings=8)
    tip_y = surf_y(0, 1.651) - 0.0075
    blob(nose, Vector((0, tip_y, 1.6515)), (0.0102, 0.0095, 0.0088), HW, seg=12, rings=8)
    for sx in (1, -1):
        blob(nose, Vector((sx * 0.0088, tip_y + 0.0085, 1.6490)), (0.0046, 0.0046, 0.0042), HW, seg=10, rings=6)
    parts_head.append(nose)
    # tai (đầu đã rộng × 1,06)
    ears = Part("ears", "skin")
    for sx in (1, -1):
        er = Euler((math.radians(-8), 0, math.radians(sx * 12)))
        blob(ears, Vector((sx * 0.0805, 0.010, 1.672)), (0.0095, 0.0165, 0.027), HW, rot=er, seg=12, rings=8)
        blob(ears, Vector((sx * 0.0852, 0.008, 1.674)), (0.004, 0.0105, 0.018), HW, rot=er, seg=10, rings=6)
    parts_head.append(ears)
    # mắt: lòng trắng, mống mắt, đồng tử, ánh sáng, mí trên + đường mi liền, lông mày
    whites, irises, pupils, lids, lashes, brows, shines = (Part(n, m) for n, m in (("eye_white", "eye_white"), ("iris", "iris"), ("pupil", "pupil"), ("eyelid", "skin"), ("lash", "lash"), ("brow", "brow"), ("shine", "eye_white")))
    R_EYE = 0.0152
    LID_H = 0.0088  # mép mí trên cao hơn tâm mắt: lộ gần trọn mống mắt → mắt mở, có thần (0,0046 cũ trông lờ đờ)
    for sx in (1, -1):
        ex = sx * EYE_X
        fy = surf_y(ex, EYE_Z)
        ec = Vector((ex, fy + R_EYE - 0.0040, EYE_Z))
        blob(whites, ec, (R_EYE, R_EYE, R_EYE), HW, seg=20, rings=14)
        front = ec + Vector((0, -R_EYE, 0))
        blob(irises, front + Vector((0, 0.0017, -0.0006)), (0.0097, 0.0026, 0.0101), HW, seg=24, rings=10)
        blob(pupils, front + Vector((0, 0.0005, -0.0006)), (0.0046, 0.0014, 0.0048), HW, seg=20, rings=8)
        blob(shines, front + Vector((sx * -0.0030, -0.0009, 0.0030)), (0.0017, 0.0008, 0.0017), HW, seg=10, rings=6)
        # mí trên: chỏm cầu phủ phần trên nhãn cầu; mép nghiêng nhẹ xuống phía đuôi mắt
        lid_first = len(lids.w)
        RL = R_EYE + 0.0028  # mí cách nhãn cầu 2,8 mm: mống mắt (lồi ~1,6 mm) không xuyên mí khi chớp
        blob(lids, ec, (RL, RL, RL), HW, seg=20, rings=14)
        lids.bm.verts.ensure_lookup_table()
        edge_z = lambda x: ec.z + LID_H - (x - ex) * sx * 0.06  # noqa: E731
        cut = [lids.bm.verts[i] for i in range(lid_first, len(lids.w)) if lids.bm.verts[i].co.z < edge_z(lids.bm.verts[i].co.x)]
        bmesh.ops.delete(lids.bm, geom=cut, context="VERTS")
        lids.w = [HW for _ in lids.bm.verts]  # mọi đỉnh mí đều gắn Head
        # đường mi: ống liền theo mép mí, dày dần về đuôi mắt
        arc = []
        for k in range(11):
            a = math.pi * (0.08 + 0.84 * k / 10)
            x = math.cos(a) * sx
            pz = edge_z(ex + x * RL)
            rr = math.sqrt(max(RL ** 2 - (pz - ec.z) ** 2, 1e-8))
            arc.append(dict(c=ec + Vector((x * rr, -math.sin(a) * rr, pz - ec.z)), a=0.0009 + 0.0006 * (1 - k / 10 if sx > 0 else k / 10), b=0.0008, w=HW))
        loft(lashes, arc, Vector((0, 0, 1)), seg=6, cap_len=1.0, cap_steps=1)
        # lông mày: cung nhẹ
        by = surf_y(sx * 0.037, 1.722)
        blob(brows, Vector((sx * 0.037, by + 0.0012, 1.722)), (0.0172, 0.0034, 0.0033), HW, rot=Euler((0, math.radians(sx * 6), 0)), seg=14, rings=6, bend=lambda q: q + Vector((0, 0, -0.003 * (q.x / 0.0172) ** 2)))
    parts_head += [whites, irises, pupils, shines, lids, lashes, brows]
    # miệng: đường cười nhẹ + môi dưới
    mouth = Part("mouth", "mouth")
    MZ = 1.617  # miệng cao hơn bản đầu 5 mm (nhân trung ngắn – mặt trẻ)
    my = surf_y(0, MZ)
    blob(mouth, Vector((0, my + 0.0012, MZ)), (0.0228, 0.0024, 0.0019), HW, seg=18, rings=6, bend=lambda q: q + Vector((0, 0, 0.0036 * (q.x / 0.0228) ** 2)))
    lip = Part("lip", "lip")
    blob(lip, Vector((0, surf_y(0, MZ - 0.0085) + 0.0018, MZ - 0.0085)), (0.0120, 0.0032, 0.0034), HW, seg=14, rings=6)
    # răng trên + lưỡi: dựng đủ hình; face_rig_v9.py thu gọn chúng vào sau miệng ở tư thế nghỉ, chỉ hiện qua blendshape
    teeth = Part("teeth", "teeth")
    blob(teeth, Vector((0, my - 0.0006, MZ - 0.0002)), (0.0132, 0.0022, 0.0028), HW, seg=16, rings=6, bend=lambda q: q + Vector((0, 0.006 * (q.x / 0.0118) ** 2, 0)))
    tongue = Part("tongue", "tongue")
    blob(tongue, Vector((0, my + 0.002, MZ - 0.006)), (0.0095, 0.0080, 0.0028), HW, seg=14, rings=6)
    # miệng, môi, răng bám đúng độ cong mặt da (dò tia) – khoé miệng không chìm vào má
    y0 = {z: surf_y(0, z) for z in (MZ, MZ - 0.0085)}
    for prt, z in ((mouth, MZ), (lip, MZ - 0.0085), (teeth, MZ)):
        for v in prt.bm.verts:
            v.co.y += surf_y(v.co.x, z) - y0[z]
    parts_head += [mouth, lip, teeth, tongue]
    # tóc: vỏ ôm hộp sọ, dày dần lên đỉnh, mái trước vuốt lên; khoét vùng mặt + quanh tai
    hair = Part("hair", "hair")
    hrows = [(z, rx * 1.06, rf, rb, yc) for z, rx, rf, rb, yc in head_rows if z >= 1.62]
    st = [dict(c=Vector((0, yc, z)), a=rx, b=rb, bn=rf, n=2.2, w=HW) for z, rx, rf, rb, yc in hrows]
    loft(hair, st, X, seg=28, cap0=False, cap1=True, cap_len=0.75, cap_steps=4)
    HC = Vector((0, 0.004, 1.70))
    for v in hair.bm.verts:
        c = v.co
        d = (c - HC).normalized()
        top = smooth01((c.z - 1.70) / 0.12)
        front = smooth01((-c.y - 0.02) / 0.06) * smooth01((c.z - 1.74) / 0.05)
        c += d * (0.0045 + 0.004 * top + 0.003 * front)
    dead = []
    for f in hair.bm.faces:
        c = f.calc_center_median()
        # đường chân tóc: rẽ ngôi lệch trái, mái xéo sang phải, hai bên thái dương thấp dần
        hairline = 1.752 + 0.006 * smooth01((c.x + 0.01) / 0.05) - 0.006 * smooth01((abs(c.x) - 0.04) / 0.03)
        face = c.y < -0.03 and c.z < hairline
        ear = abs(c.x) > 0.06 and c.y < 0.04 and c.z < 1.705
        low = c.z < 1.64 or (c.z < 1.665 and c.y < 0.03)
        if face or ear or low:
            dead.append(f)
    bmesh.ops.delete(hair.bm, geom=dead, context="FACES")
    parts_head.append(hair)
    # lọn tóc: dải thon chạy trên mặt đầu từ xoáy (sau đỉnh) ra mái / thái dương / gáy
    strands = Part("hair_strands", "hair")
    CROWN = Vector((0.004, 0.035, 1.70))

    def on_head(th, ph, lift):
        d = Vector((math.sin(th) * math.sin(ph), -math.sin(th) * math.cos(ph), math.cos(th)))
        hit = tree.ray_cast(CROWN, d)
        pnt = hit[0] if hit[0] is not None else CROWN + d * 0.09
        return pnt + d * lift, d

    def strand(ph0, ph1, z_end, width, lift0=0.012, th0=0.18, curl=0.0):
        pts = []
        th = th0
        while th < 2.6:
            t = min(1.0, (th - th0) / 1.4)
            ph = lerp(ph0, ph1, t)
            pnt, d = on_head(th, ph, lerp(lift0, 0.0065, t))
            pts.append((pnt, d, t))
            if pnt.z < z_end:
                break
            th += 0.09
        if len(pts) < 3:
            return
        n = len(pts)
        st = []
        for i, (pnt, d, t) in enumerate(pts):
            k = i / (n - 1)
            wdt = width * (0.8 + 0.4 * math.sin(math.pi * min(1.0, k * 1.25))) * (1 - 0.55 * k ** 3)
            pnt = pnt + d * (curl * k * k)
            st.append(dict(c=pnt, a=max(0.0025, 0.0075 * (1 - 0.7 * k)), b=max(0.002, wdt), n=2.4, w=HW, ref=d))
        ref = st[len(st) // 2]["ref"]
        loft(strands, st, ref, seg=8, cap0=True, cap1=True, cap_len=0.9, cap_steps=2)

    # mái trước: xéo sang phải nhân vật (−X), đầu lọn chạm chân tóc
    for i, ph in enumerate((-0.95, -0.7, -0.45, -0.22, 0.0, 0.22, 0.45, 0.7, 0.95)):
        strand(ph + 0.25, ph - 0.30, 1.757 - 0.004 * (i % 2), 0.021, lift0=0.016, curl=0.003)
    # hai bên thái dương → trên tai
    for sx in (1, -1):
        for ph in (1.2, 1.45, 1.7, 1.95):
            strand(sx * (ph - 0.15), sx * (ph + 0.05), 1.712, 0.019, lift0=0.012)
    # sau gáy
    for ph in (2.25, 2.55, 2.85, 3.14, 3.43, 3.73, 4.03):
        strand(ph, ph + 0.03 * math.sin(ph * 5), 1.655, 0.022, lift0=0.012, th0=0.12)
    parts_head.append(strands)
    # đầu to thêm 10 % quanh cằm (tỉ lệ ~6,8 đầu cho học sinh THPT)
    pivot = Vector((0, -0.01, 1.565))
    for hp in [head] + parts_head:
        for v in hp.bm.verts:
            v.co = pivot + (v.co - pivot) * 1.10
    parts.append(finish(head, rig))
    for hp in parts_head:
        lv = 0 if hp.name in ("iris", "pupil", "shine", "lash", "hair_strands", "teeth", "tongue") else 1
        ob = finish(hp, rig, subsurf=lv)
        if hp.name == "hair":
            sol = ob.modifiers.new("dày", "SOLIDIFY")
            sol.thickness = 0.005
            sol.offset = -1
            with bpy.context.temp_override(object=ob, active_object=ob):
                bpy.ops.object.modifier_apply(modifier=sol.name)
        parts.append(ob)
    return parts


def join(objs, name):
    ctx = {"active_object": objs[0], "selected_editable_objects": objs, "object": objs[0]}
    with bpy.context.temp_override(**ctx):
        bpy.ops.object.join()
    ob = objs[0]
    ob.name = name
    ob.data.name = name
    return ob


def bind(ob, rig):
    ob.parent = rig
    md = ob.modifiers.new("Armature", "ARMATURE")
    md.object = rig


# ------------------------------------------------------------------ clip
def _rot(m):
    return m.to_3x3().normalized().to_quaternion()


def _dir(mw, bone):
    return (mw @ bone.tail_local - mw @ bone.head_local).normalized()


def retarget_old(rig):
    """Retarget clip tự làm của V8.8 (26 xương) → bộ xương V9 theo hướng xương (cùng thuật toán retarget_library.py)."""
    scn = bpy.context.scene
    before_obj = set(bpy.data.objects)
    before_act = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=OLD)
    objs = [o for o in bpy.data.objects if o not in before_obj]
    acts = {re.sub(r"\.\d{3}$", "", a.name): a for a in bpy.data.actions if a not in before_act}
    src = next(o for o in objs if o.type == "ARMATURE")
    if src.animation_data is None:
        src.animation_data_create()
    for tr in src.animation_data.nla_tracks:
        tr.mute = True
    smw, tmw = src.matrix_world.copy(), rig.matrix_world.copy()
    sb, tb = src.data.bones, rig.data.bones
    corr = {s: _dir(tmw, tb[t]).rotation_difference(_dir(smw, sb[s])) for s, t in OLD_MAP.items()}
    s_leg = (smw @ sb["thigh_L"].head_local).z - (smw @ sb["foot_L"].head_local).z
    t_leg = (tmw @ tb["thigh_l"].head_local).z - (tmw @ tb["foot_l"].head_local).z
    ratio = t_leg / s_leg
    s_hips0, t_hips0 = smw @ sb["hips"].head_local, tmw @ tb["pelvis"].head_local
    inv = {t: s for s, t in OLD_MAP.items()}
    order = [b.name for b in rig.data.bones]
    tpb = rig.pose.bones
    made = []
    for clip in OLD_CLIPS:
        sact = acts[clip]
        src.animation_data.action = sact
        f0, f1 = int(sact.frame_range[0]), int(sact.frame_range[1])
        act = bpy.data.actions.new("rt9_" + clip)
        rig.animation_data.action = act
        for k, fr in enumerate(range(f0, f1 + 1)):
            scn.frame_set(fr)
            spb = src.pose.bones
            for pb in tpb:
                pb.rotation_quaternion = Quaternion()
                pb.location = Vector()
            bpy.context.view_layer.update()
            for name in order:
                s = inv.get(name)
                if not s:
                    continue
                pb = tpb[name]
                D = _rot(smw @ spb[s].matrix) @ _rot(smw @ sb[s].matrix_local).inverted() @ corr[s]
                Rt = D @ _rot(tmw @ tb[name].matrix_local)
                head = (tmw @ pb.matrix).translation.copy()
                if name == "pelvis":
                    head = t_hips0 + ((smw @ spb["hips"].matrix).translation - s_hips0) * ratio
                pb.matrix = tmw.inverted() @ Matrix.LocRotScale(head, Rt, Vector((1, 1, 1)))
                bpy.context.view_layer.update()
            for pb in tpb:
                pb.keyframe_insert("rotation_quaternion", frame=k)
                if pb.name == "pelvis":
                    pb.keyframe_insert("location", frame=k)
        if clip in OLD_LOOP:
            for fc in act.fcurves:
                kp = fc.keyframe_points
                if len(kp) > 1:
                    kp[-1].co.y = kp[0].co.y
        made.append((act, clip))
        rig.animation_data.action = None
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)
    for a in acts.values():
        bpy.data.actions.remove(a)
    for pb in tpb:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()
    return made


def setup_clips(rig):
    ad = rig.animation_data or rig.animation_data_create()
    for tr in list(ad.nla_tracks):
        ad.nla_tracks.remove(tr)
    ad.action = None
    for a in list(bpy.data.actions):
        if a.name not in UAL_CLIPS:
            bpy.data.actions.remove(a)
    made = retarget_old(rig)
    clips = []
    for src, name in UAL_CLIPS.items():
        a = bpy.data.actions[src]
        a.name = name
        clips.append((a, name))
    for a, name in made:
        a.name = name
        clips.append((a, name))
    for a, name in clips:
        tr = ad.nla_tracks.new()
        tr.name = name
        tr.strips.new(name, 0, a)
    return [n for _, n in clips]


# ------------------------------------------------------------------ xuất + ảnh xem trước
def export(rig, objs, path):
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_apply=False, export_yup=True, export_skins=True,
        export_animations=True, export_animation_mode="NLA_TRACKS", export_def_bones=False, export_frame_range=False,
        export_force_sampling=True, export_optimize_animation_size=True, export_extras=True, export_materials="EXPORT",
        export_morph=True, export_morph_normal=False, export_try_sparse_sk=True,
    )


def preview(rig, out_dir):
    scn = bpy.context.scene
    scn.render.engine = "BLENDER_EEVEE_NEXT"
    scn.render.resolution_x, scn.render.resolution_y = 640, 800
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.66, 0.76, 0.86, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    scn.world = world
    sun = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
    sun.data.energy = 3.0
    sun.rotation_euler = Euler((math.radians(48), math.radians(8), math.radians(-32)))
    fill = link(bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN")))
    fill.data.energy = 0.9
    fill.rotation_euler = Euler((math.radians(70), 0, math.radians(150)))
    cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
    scn.camera = cam
    s = rig.scale.x

    def shot(name, target, off, lens):
        cam.data.lens = lens
        t = Vector(target) * s
        cam.location = t + Vector(off)
        cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, name)
        bpy.ops.render.render(write_still=True)

    ad = rig.animation_data
    for tr in ad.nla_tracks:
        tr.mute = True
    ad.action = None
    scn.frame_set(0)
    for pb in rig.pose.bones:
        pb.rotation_quaternion = Quaternion()
    shot("v9-tpose-front.png", (0, 0, 0.95), (0, -4.4, 0.25), 50)
    shot("v9-hip-back.png", (0, 0, 0.95), (0.3, 1.2, 0.1), 60)
    ad.action = bpy.data.actions["Idle"]
    scn.frame_set(10)
    for label, ang in (("front", 0), ("three-quarter", 35), ("side", 90), ("back", 180)):
        a = math.radians(ang)
        shot(f"v9-{label}.png", (0, 0, 0.92), (math.sin(a) * 3.9, -math.cos(a) * 3.9, 0.3), 55)
    def bone_shot(name, bone, off, lens, along=0.0):
        pb = rig.pose.bones[bone]
        m = rig.matrix_world @ pb.matrix
        t = m.translation + (m.to_3x3() @ Vector((0, along, 0)))
        cam.data.lens = lens
        cam.location = t + Vector(off)
        cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, name)
        bpy.ops.render.render(write_still=True)

    bone_shot("v9-face.png", "Head", (0.2, -0.75, 0.10), 85, along=0.10)
    bone_shot("v9-face-front.png", "Head", (0.0, -0.75, 0.10), 85, along=0.10)
    bone_shot("v9-hand-idle.png", "hand_l", (0.25, -0.45, 0.05), 85, along=0.08)
    head = bpy.data.objects.get(ASSET_ID + "_head")
    if head and head.data.shape_keys:
        kb = head.data.shape_keys.key_blocks
        faces = {
            "smile": {"mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6, "eyeSquintLeft": 0.4, "eyeSquintRight": 0.4},
            "blink": {"eyeBlinkLeft": 1, "eyeBlinkRight": 1},
            "aa": {"jawOpen": 0.75, "mouthLowerDownLeft": 0.3, "mouthLowerDownRight": 0.3},
            "O": {"jawOpen": 0.35, "mouthFunnel": 0.9},
            "angry": {"browDownLeft": 1, "browDownRight": 1, "mouthFrownLeft": 0.8, "mouthFrownRight": 0.8, "eyeSquintLeft": 0.5, "eyeSquintRight": 0.5},
            "surprise": {"browInnerUp": 1, "browOuterUpLeft": 1, "browOuterUpRight": 1, "eyeWideLeft": 1, "eyeWideRight": 1, "jawOpen": 0.4},
            "lookleft": {"eyeLookOutLeft": 1, "eyeLookInRight": 1},
        }
        for label, vals in faces.items():
            for k in kb:
                k.value = 0.0
            for n, v in vals.items():
                kb[n].value = v
            bone_shot(f"v9-face-{label}.png", "Head", (0.0, -0.66, 0.0), 85, along=0.035)
        for k in kb:
            k.value = 0.0
    for clip, fr, ang in (("Walk", 8, 70), ("BikeSit", 0, 60), ("DriveCar", 5, 40)):
        ad.action = bpy.data.actions[clip]
        scn.frame_set(fr)
        a = math.radians(ang)
        shot(f"v9-{clip}.png", (0, 0, 0.85), (math.sin(a) * 3.6, -math.cos(a) * 3.6, 0.4), 55)
    ad.action = None


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=UAL)
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    for o in list(bpy.data.objects):
        if o is not rig:
            bpy.data.objects.remove(o, do_unlink=True)
    rig.name = "Armature"
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
    parts = build(rig)
    head_names = {"head", "nose", "ears", "eye_white", "iris", "pupil", "shine", "eyelid", "lash", "brow", "mouth", "lip", "teeth", "tongue", "hair", "hair_strands"}
    body_parts = [o for o in parts if o.name not in head_names]
    head_parts = [o for o in parts if o.name in head_names]
    body = join(body_parts, ASSET_ID + "_body")
    head = join(head_parts, ASSET_ID + "_head")
    sys.path.insert(0, HERE)
    import face_rig_v9

    face_keys = face_rig_v9.add_arkit_shape_keys(head)
    for ob in (body, head):
        for vg in [g for g in ob.vertex_groups if g.name.startswith("part:")]:
            ob.vertex_groups.remove(vg)
        bind(ob, rig)
    names = setup_clips(rig)
    rig.scale = (EXPORT_SCALE,) * 3
    bpy.context.view_layer.update()
    path = os.path.join(OUT_DIR, ASSET_ID + ".glb")
    export(rig, [body, head], path)
    tris = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)  # noqa: E731
    print(f"BUILD {ASSET_ID}: body_tris={tris(body)} head_tris={tris(head)} bones={len(rig.data.bones)} clips={len(names)} -> {path}")
    print("CLIPS", ",".join(names))
    print("FACE", len(face_keys), "blendshape:", ",".join(face_keys))
    if PREVIEW_DIR:
        os.makedirs(PREVIEW_DIR, exist_ok=True)
        preview(rig, PREVIEW_DIR)


if __name__ == "__main__":
    main()
