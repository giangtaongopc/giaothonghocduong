# GameStudio V9.2 – Đầu + khuôn mặt nam sinh V9 làm lại (Polished Stylized Semi-Real). Gọi từ build_v9_student.py.
#
# Khác bản V9.1 (khối rời dán lên đầu): MỘT lớp da liền, lưới dày ở mặt, "điêu khắc" bằng trường dịch chuyển (hốc mắt, gờ mày,
# gò má, má, sống + đầu + cánh mũi, nhân trung, môi trên/dưới có khối, rãnh dưới môi, cằm). Khoé mắt và khe miệng là LỖ THẬT
# trên da, mép lỗ gấp vào trong thành bờ mí / bờ môi có độ dày → chớp mắt là da mí trượt xuống ôm nhãn cầu, há miệng thấy khoang
# miệng + răng + lưỡi. Mắt: củng mạc, mống mắt (vân + viền sẫm), đồng tử, điểm sáng – gắn xương eye_l / eye_r (xoay thật).
# Màu da vẽ theo đỉnh (má hồng, môi, hốc mắt, lỗ mũi). 52 blendshape ARKit tính tại đây theo vùng (không đoán sau khi gộp).
# Quy ước: Blender Z lên, mặt nhìn −Y, trái nhân vật = +X. Đơn vị "bản đầu" (trước khi phóng đầu ×1,10 và tỉ lệ xuất 0,92).
import math

import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# ---- mốc khuôn mặt
EZ, EX = 1.692, 0.0335  # tâm mắt
EHW, EUP, EDN, TILT = 0.0158, 0.0079, 0.0050, 0.0011  # nửa bề rộng khe mắt, cao mí trên/dưới, khoé ngoài nhếch lên
R_EYE = 0.0136
MZ, MW = 1.617, 0.0205  # miệng
BROW_Z = 1.7150
HEAD_SCALE, PIVOT = 1.10, Vector((0, -0.01, 1.565))

SKIN = "#EFC09C"  # trùng màu da thân (cổ, tay) – không lộ đường nối


def srgb_lin(h):
    h = h.lstrip("#")

    def c(x):
        x = int(h[x:x + 2], 16) / 255
        return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4

    return Vector((c(0), c(2), c(4)))


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def g2(dx, dz, sx, sz):
    return math.exp(-((dx / sx) ** 2 + (dz / sz) ** 2))


def zm(x):
    """Đường khe miệng (khoé hơi nhếch lên – nét mặt thân thiện)."""
    return MZ + 0.0016 * min(1.0, (x / MW) ** 2)


def zu(u):
    u = max(-1.0, min(1.0, u))
    return EZ + EUP * (1 - u * u) ** 0.7 * (1 - 0.12 * u) + TILT * u


def zl(u):
    u = max(-1.0, min(1.0, u))
    return EZ - EDN * (1 - u * u) ** 0.9 + TILT * 0.5 * u


def eye_u(x):
    return (abs(x) - EX) / EHW


ARKIT_52 = [
    "eyeBlinkLeft", "eyeLookDownLeft", "eyeLookInLeft", "eyeLookOutLeft", "eyeLookUpLeft", "eyeSquintLeft", "eyeWideLeft",
    "eyeBlinkRight", "eyeLookDownRight", "eyeLookInRight", "eyeLookOutRight", "eyeLookUpRight", "eyeSquintRight", "eyeWideRight",
    "jawForward", "jawLeft", "jawRight", "jawOpen",
    "mouthClose", "mouthFunnel", "mouthPucker", "mouthLeft", "mouthRight",
    "mouthSmileLeft", "mouthSmileRight", "mouthFrownLeft", "mouthFrownRight", "mouthDimpleLeft", "mouthDimpleRight",
    "mouthStretchLeft", "mouthStretchRight", "mouthRollLower", "mouthRollUpper", "mouthShrugLower", "mouthShrugUpper",
    "mouthPressLeft", "mouthPressRight", "mouthLowerDownLeft", "mouthLowerDownRight", "mouthUpperUpLeft", "mouthUpperUpRight",
    "browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
    "cheekPuff", "cheekSquintLeft", "cheekSquintRight", "noseSneerLeft", "noseSneerRight", "tongueOut",
]
SIDES = (("Left", 1), ("Right", -1))


def build_face(Part, loft, blob, head_rows):
    HW = {"Head": 1}
    rows = sorted(head_rows)

    def row_at(z):
        if z <= rows[0][0]:
            return rows[0]
        for a, b in zip(rows, rows[1:]):
            if z <= b[0]:
                t = (z - a[0]) / (b[0] - a[0])
                return tuple(a[i] + (b[i] - a[i]) * t for i in range(5))
        return rows[-1]

    def skull(z, phi):
        _, rx, rf, rb, yc = row_at(z)
        rx *= 1.06
        c, s = math.cos(phi), math.sin(phi)
        n = 2.2
        X = math.copysign(abs(c) ** (2 / n), c)
        Y = math.copysign(abs(s) ** (2 / n), s)
        return Vector((rx * X, yc + (rb if Y > 0 else rf) * Y, z)), rf, yc

    # ---- lưới da: vòng dày ở phía trước (góc cong), hàng 2,5 mm ở vùng mặt
    N = 104
    phis = []
    for k in range(N):
        t = -1 + 2 * k / N
        tw = (t + 0.7 * t ** 3) / 1.7
        phis.append(1.5 * math.pi + math.pi * tw)
    zs = []
    # hàng lưới 2,5 mm, canh để một hàng MẶT nằm đúng giữa khe miệng (MZ ± 1,25 mm) → vết cắt môi đi trọn một hàng
    z = MZ - 0.00125 - 21 * 0.0025
    while z < 1.752:
        zs.append(z)
        z += 0.0025
    while z < rows[-1][0]:
        zs.append(z)
        z += 0.005
    zs.append(rows[-1][0])
    skin = Part("head", "skin_face")
    bm = skin.bm
    grid = []
    meta = {}
    for z in zs:
        ring = []
        for phi in phis:
            p, rf, yc = skull(z, phi)
            v = bm.verts.new(p)
            meta[v] = (rf, yc)
            ring.append(v)
        grid.append(ring)
    # chỏm trên: vòng thu nhỏ dần
    top = rows[-1]
    for k in range(1, 5):
        a = k / 5 * math.pi / 2
        z = top[0] + 0.016 * math.sin(a)
        ring = []
        for phi in phis:
            p, rf, yc = skull(top[0], phi)
            c = Vector((0, yc, 0))
            q = Vector((p.x * math.cos(a), yc + (p.y - yc) * math.cos(a), z))
            v = bm.verts.new(q)
            meta[v] = (rf, yc)
            ring.append(v)
        grid.append(ring)
    pole_top = bm.verts.new(Vector((0, top[4], top[0] + 0.016)))
    meta[pole_top] = (top[2], top[4])
    bot = rows[0]
    pole_bot = bm.verts.new(Vector((0, bot[4] + 0.001, bot[0] - 0.004)))
    meta[pole_bot] = (bot[2], bot[4])
    for r0, r1 in zip(grid, grid[1:]):
        for k in range(N):
            bm.faces.new((r0[k], r0[(k + 1) % N], r1[(k + 1) % N], r1[k]))
    for k in range(N):
        bm.faces.new((pole_top, grid[-1][k], grid[-1][(k + 1) % N]))
        bm.faces.new((pole_bot, grid[0][(k + 1) % N], grid[0][k]))
    # cây BVH hộp sọ trơn (cho tóc + tai) – trước khi điêu khắc mặt
    skull_tree = BVHTree.FromBMesh(bm)
    # uốn các hàng quanh miệng theo đường cong khe miệng (khoé nhếch) – mép môi mượt, không bậc thang
    for v in bm.verts:
        if v.co.y < -0.03 and abs(v.co.x) < MW + 0.012:
            f = math.exp(-(((v.co.z - MZ) / 0.006) ** 2)) * (1 - smooth((abs(v.co.x) - MW) / 0.012))
            v.co.z += (zm(v.co.x) - MZ) * f

    # ---- điêu khắc mặt (dịch theo Y ở mặt trước; + = lùi vào trong)
    def front(v):
        rf, yc = meta[v]
        ny = -(v.co.y - yc) / rf
        return smooth((ny - 0.2) / 0.4), ny

    for v in bm.verts:
        F, ny = front(v)
        if F <= 0:
            continue
        x, z = v.co.x, v.co.z
        ax = abs(x)
        dy = 0.0
        dy += 0.0095 * g2(ax - EX, z - (EZ - 0.001), 0.0185, 0.0135)  # hốc mắt
        dy -= 0.0045 * g2(ax - 0.030, z - 1.716, 0.028, 0.0075)  # gờ mày
        dy -= 0.0015 * g2(x, z - 1.712, 0.010, 0.010)  # giữa hai mày
        dy -= 0.0055 * g2(ax - 0.047, z - 1.668, 0.020, 0.013)  # gò má
        dy -= 0.0055 * g2(ax - 0.036, z - 1.640, 0.024, 0.020)  # má
        sx = 0.0066 + 0.0042 * smooth((1.672 - z) / 0.02)
        dy -= 0.0135 * math.exp(-((x / sx) ** 2)) * smooth((1.704 - z) / 0.040) * smooth((z - 1.638) / 0.006)  # sống mũi
        dy -= 0.0105 * g2(x, z - 1.652, 0.0105, 0.0095)  # đầu mũi
        dy -= 0.0068 * g2(ax - 0.0115, z - 1.6475, 0.0062, 0.0058)  # cánh mũi
        dy += 0.0012 * g2(ax - 0.0178, z - 1.649, 0.0030, 0.0060)  # rãnh sau cánh mũi
        ph = smooth((z - zm(x) - 0.0065) / 0.002) * smooth((1.640 - z) / 0.003)
        dy += ph * (0.0008 * math.exp(-((x / 0.0025) ** 2)) - 0.0006 * math.exp(-(((ax - 0.0042) / 0.0018) ** 2)))  # nhân trung
        zmx = zm(x)
        if zmx <= z <= zmx + 0.0075:
            dy -= 0.0038 * math.sin(math.pi * (z - zmx) / 0.0075) ** 0.8 * (1 - smooth((ax - 0.012) / 0.010))  # môi trên
        if zmx - 0.009 <= z <= zmx:
            dy -= 0.0048 * math.sin(math.pi * (zmx - z) / 0.009) ** 0.7 * (1 - smooth((ax - 0.010) / 0.009))  # môi dưới
        dy -= 0.0012 * g2(x, z - MZ, 0.020, 0.012)  # cả vùng miệng nhô nhẹ
        dy += 0.0018 * g2(ax - MW, z - zm(MW), 0.0035, 0.0035)  # khoé miệng lõm
        dy += 0.0016 * g2(x, z - (MZ - 0.0125), 0.016, 0.0028)  # rãnh dưới môi
        dy -= 0.0050 * g2(x, z - 1.580, 0.015, 0.011)  # cằm
        u = eye_u(x)
        if abs(u) < 1.1:
            dy += 0.0009 * math.exp(-(((z - zu(u) - 0.0042) / 0.0012) ** 2)) * (1 - smooth((abs(u) - 0.8) / 0.3))  # nếp mí
            dy -= 0.0007 * math.exp(-(((z - zl(u) + 0.0022) / 0.0016) ** 2)) * (1 - smooth((abs(u) - 0.7) / 0.4))  # bọng mí dưới
        v.co.y += dy * F
    bm.normal_update()
    face_tree = BVHTree.FromBMesh(bm)

    def surf_y(x, z, tree=face_tree):
        hit = tree.ray_cast(Vector((x, -0.4, z)), Vector((0, 1, 0)))
        return hit[0].y if hit[0] is not None else -0.09

    # ---- tâm nhãn cầu (trước khi khoét)
    eyes = {}
    for _, s in SIDES:
        ys = surf_y(s * EX, EZ)
        eyes[s] = Vector((s * EX, ys + R_EYE - 0.0034, EZ - 0.0004))
    mouth_y0 = surf_y(0, MZ)

    # ---- khoét khe miệng + khe mắt, ghim mép lỗ lên đường cong, gấp mép vào trong
    def is_mouth_face(c):
        return abs(c.x) < MW and abs(c.z - zm(c.x)) < 0.0013 and c.y < mouth_y0 + 0.02

    def is_eye_face(c):
        u = eye_u(c.x)
        return abs(u) < 1 and zl(u) < c.z < zu(u) and c.y < -0.04

    dead = [f for f in bm.faces if is_mouth_face(f.calc_center_median()) or is_eye_face(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=dead, context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    tag = {}  # BMVert → "mouth_up" | "mouth_lo" | "eye_up_{s}" | "eye_lo_{s}" | "rim_..."
    bnd_edges = [e for e in bm.edges if e.is_boundary]
    mouth_edges, eye_edges = [], {1: [], -1: []}
    for e in bnd_edges:
        c = (e.verts[0].co + e.verts[1].co) / 2
        if abs(c.z - MZ) < 0.008 and abs(c.x) < MW + 0.006:
            mouth_edges.append(e)
        else:
            eye_edges[1 if c.x > 0 else -1].append(e)
    for e in mouth_edges:
        for v in e.verts:
            if v in tag:
                continue
            up = v.co.z >= zm(v.co.x)
            v.co.z = zm(v.co.x) + (0.00012 if up else -0.00012)
            tag[v] = "mouth_up" if up else "mouth_lo"
    for s, edges in eye_edges.items():
        for e in edges:
            for v in e.verts:
                if v in tag:
                    continue
                u = eye_u(v.co.x)
                mid = (zu(u) + zl(u)) / 2
                if abs(u) > 0.96:
                    v.co.z = (zu(math.copysign(1, u)) + zl(math.copysign(1, u))) / 2
                    tag[v] = f"eye_up_{s}" if v.co.z >= mid else f"eye_lo_{s}"
                else:
                    up = v.co.z >= mid
                    v.co.z = zu(u) if up else zl(u)
                    tag[v] = f"eye_up_{s}" if up else f"eye_lo_{s}"
    # da không được lún vào nhãn cầu
    for v in bm.verts:
        for s, E in eyes.items():
            d = v.co - E
            if d.length < R_EYE + 0.0012 and v.co.y < E.y:
                v.co = E + d.normalized() * (R_EYE + 0.0012)
    # gấp mép vào trong: bờ mí (ôm nhãn cầu) + bờ môi (vào khoang miệng)
    ext = bmesh.ops.extrude_edge_only(bm, edges=mouth_edges + eye_edges[1] + eye_edges[-1])
    new_verts = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
    for v in new_verts:
        # đỉnh mới nằm đúng chỗ đỉnh cũ: tìm đỉnh gốc (cùng vị trí) để mượn nhãn
        src = None
        for e in v.link_edges:
            o = e.other_vert(v)
            if o in tag and (o.co - v.co).length < 1e-7:
                src = o
                break
        t = tag.get(src, "mouth_up")
        if t.startswith("mouth"):
            v.co.y += 0.0045
            v.co.z += (zm(v.co.x) - v.co.z) * 0.3
        else:
            s = 1 if t.endswith("_1") else -1
            E = eyes[s]
            d = v.co - E
            v.co = E + d.normalized() * (R_EYE + 0.0005)
            v.co.y += 0.0006
        tag[v] = "rim_" + t
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    verts = list(bm.verts)

    # ---- màu da theo đỉnh
    BASE, BLUSH, LIP_U, LIP_L, SOCKET, NOSTRIL, RIM_LIP, RIM_EYE = (
        srgb_lin(SKIN), srgb_lin("#F2A592"), srgb_lin("#CF7770"), srgb_lin("#D98580"), srgb_lin("#E5B394"),
        srgb_lin("#8A4E40"), srgb_lin("#A9504F"), srgb_lin("#E59A8E"),
    )

    def lerpc(a, b, t):
        return a + (b - a) * max(0.0, min(1.0, t))

    vcol = []
    for v in verts:
        x, z, ax = v.co.x, v.co.z, abs(v.co.x)
        c = BASE.copy()
        t = tag.get(v, "")
        c = lerpc(c, BLUSH, 0.22 * g2(ax - 0.040, z - 1.636, 0.018, 0.014) + 0.12 * g2(x, z - 1.652, 0.010, 0.008))
        zmx = zm(x)
        lipw = 1 - smooth((ax - 0.0185) / 0.0035)
        if zmx <= z <= zmx + 0.0070 + 0.0010 * math.cos(min(1.0, ax / 0.006) * math.pi):
            c = lerpc(c, LIP_U, 0.85 * lipw)
        if zmx - 0.0088 <= z <= zmx:
            c = lerpc(c, LIP_L, 0.85 * (1 - smooth((ax - 0.016) / 0.004)))
        u = eye_u(x)
        if abs(u) < 1.3:
            c = lerpc(c, SOCKET, 0.16 * math.exp(-(((z - zu(u) - 0.004) / 0.004) ** 2)) * (1 - smooth((abs(u) - 0.9) / 0.4)))
        if v.normal.z < -0.5:
            c = lerpc(c, NOSTRIL, 0.55 * smooth((g2(ax - 0.0072, z - 1.6438, 0.0034, 0.0022) - 0.35) / 0.4))
        if t.startswith("rim_mouth") or t.startswith("mouth"):
            c = lerpc(c, RIM_LIP, 0.9 if t.startswith("rim") else 0.4)
        if t.startswith("rim_eye"):
            c = lerpc(c, RIM_EYE, 0.8)
        if t.startswith("eye_lo"):
            c = lerpc(c, RIM_EYE, 0.25)
        vcol.append(c)
    skin.vcol = vcol
    skin.w = [HW for _ in verts]

    # ---- nhãn cầu (xương eye_l / eye_r)
    eye_parts = []
    eye_mesh = Part("eye", "eye")
    eye_mesh.vcol = []
    shine = Part("shine", "eye_shine")
    for nm, s in SIDES:
        E = eyes[s]
        EW = {f"eye_{'l' if s > 0 else 'r'}": 1}
        first = len(eye_mesh.w)
        blob(eye_mesh, E, (R_EYE, R_EYE, R_EYE), EW, seg=28, rings=20)
        WHITE, WHITE_EDGE = srgb_lin("#F6F3EE"), srgb_lin("#DCC8C0")
        eye_mesh.bm.verts.ensure_lookup_table()
        for i in range(first, len(eye_mesh.w)):
            d = (eye_mesh.bm.verts[i].co - E).normalized()
            a = math.acos(max(-1.0, min(1.0, -d.y)))
            eye_mesh.vcol.append(lerpc(WHITE, WHITE_EDGE, smooth((a - 0.7) / 1.0)))
        # mống mắt + đồng tử: đĩa nhiều vòng nằm sát mặt cầu (vòm nhẹ như sau giác mạc)
        ri, rp = 0.0078, 0.0031
        ai, ap = math.asin(ri / R_EYE), math.asin(rp / R_EYE)
        LIMBUS, IRIS_M, IRIS_I, RING, PUPIL = srgb_lin("#1E120B"), srgb_lin("#5A341D"), srgb_lin("#8E5C31"), srgb_lin("#B88246"), srgb_lin("#070605")
        NA, NR = 40, 9

        def on_eye(a, th, lift):
            d = Vector((math.sin(a) * math.cos(th), -math.cos(a), math.sin(a) * math.sin(th)))
            return E + d * (R_EYE + lift)

        center = eye_mesh.vert(on_eye(0, 0, 0.00034), EW)
        eye_mesh.vcol.append(PUPIL)
        prev = [center]
        radii = [ap * 0.5, ap] + [ap + (ai - ap) * k / (NR - 2) for k in range(1, NR - 1)]
        for ri_k, a in enumerate(radii):
            ring = []
            for k in range(NA):
                th = 2 * math.pi * k / NA
                if a <= ap + 1e-9:
                    col, lift = PUPIL, 0.00034
                else:
                    r = (a - ap) / (ai - ap)
                    col = lerpc(RING, IRIS_I, smooth(r / 0.3))
                    col = lerpc(col, IRIS_M, smooth((r - 0.3) / 0.4))
                    col = lerpc(col, LIMBUS, smooth((r - 0.8) / 0.2))
                    col = col * (1 + 0.14 * math.sin(th * 19 + r * 3) * math.sin(th * 5 + r * 9))
                    lift = 0.00032 - 0.00022 * r
                vv = eye_mesh.vert(on_eye(a, th, lift), EW)
                eye_mesh.vcol.append(col)
                ring.append(vv)
            for k in range(NA):
                if len(prev) == 1:
                    eye_mesh.bm.faces.new((prev[0], ring[(k + 1) % NA], ring[k]))
                else:
                    eye_mesh.bm.faces.new((prev[k], prev[(k + 1) % NA], ring[(k + 1) % NA], ring[k]))
            prev = ring
        # điểm sáng (phản chiếu) trên giác mạc
        for off, r in (((-0.35, 0.45), 0.0013), ((0.3, -0.25), 0.0006)):
            d = Vector((off[0] * s * -1, -1, off[1])).normalized()
            blob(shine, E + d * (R_EYE + 0.0006), (r, r * 0.5, r), EW, seg=10, rings=6)
    eye_parts += [eye_mesh, shine]

    # ---- lông mi trên: dải bám mép mí trên, dài dần về đuôi mắt
    lash = Part("lash", "lash")
    lash_src = {}
    for nm, s in SIDES:
        E = eyes[s]
        ups = sorted([v for v in verts if tag.get(v) == f"eye_up_{s}"], key=lambda v: eye_u(v.co.x))
        rowb, rowt = [], []
        for v in ups:
            u = eye_u(v.co.x)
            d = (v.co - E).normalized()
            base = v.co + d * 0.0004
            L = 0.0016 + 0.0016 * smooth((u + 0.3) / 1.1)
            tip = base + (d * 0.55 + Vector((0, -0.25, 0.6))).normalized() * L
            b = lash.vert(base, HW)
            tv = lash.vert(tip, HW)
            lash_src[len(lash.w) - 2] = v
            lash_src[len(lash.w) - 1] = v
            rowb.append(b)
            rowt.append(tv)
        for i in range(len(rowb) - 1):
            lash.bm.faces.new((rowb[i], rowb[i + 1], rowt[i + 1], rowt[i]))

    # ---- lông mày: dải có khối, đầu đậm rộng, đuôi thon
    brow = Part("brow", "brow")
    brow.vcol = []
    brow_t = []
    B_IN, B_MID, B_TAIL = srgb_lin("#4A372C"), srgb_lin("#2A1D16"), srgb_lin("#3A2A22")
    for nm, s in SIDES:
        cols = []
        n = 16
        for i in range(n):
            t = i / (n - 1)
            u = -1.05 + 2.35 * t
            x = s * (EX + u * EHW)
            zc = BROW_Z + 0.0060 * math.sin(math.pi / 2 * min(1.0, t / 0.62)) - 0.0085 * smooth((t - 0.62) / 0.38) ** 1.2
            w = 0.0042 * (1 - t) ** 0.55 + 0.0010
            if t < 0.08:
                w *= 0.85
            col_v = []
            for j, off in enumerate((-0.5, 0.0, 0.5)):
                z = zc + off * w
                y = surf_y(x, z) - 0.0007 - (0.0007 if j == 1 else 0.0)
                vv = brow.vert(Vector((x, y, z)), HW)
                c = lerpc(B_IN, B_MID, smooth(t / 0.3))
                c = lerpc(c, B_TAIL, smooth((t - 0.75) / 0.25))
                brow.vcol.append(c)
                brow_t.append((s, t))
                col_v.append(vv)
            cols.append(col_v)
        for i in range(len(cols) - 1):
            for j in range(2):
                a, b, c2, d = cols[i][j], cols[i + 1][j], cols[i + 1][j + 1], cols[i][j + 1]
                brow.bm.faces.new((a, b, c2, d) if s > 0 else (d, c2, b, a))

    # ---- khoang miệng, răng, lưỡi
    mouth = Part("mouth", "mouth")
    blob(mouth, Vector((0, mouth_y0 + 0.019, MZ - 0.004)), (0.0200, 0.0125, 0.0120), HW, seg=20, rings=12)
    teeth = Part("teeth", "teeth")
    st = []
    for i in range(15):
        x = -0.0150 + 0.030 * i / 14
        st.append(dict(c=Vector((x, surf_y(x, MZ) + 0.0034 + 0.004 * (x / 0.015) ** 2, MZ - 0.0008)), a=0.0026, b=0.0010, n=4, w=HW))
    loft(teeth, st, Vector((0, 0, 1)), seg=10, cap_len=0.5, cap_steps=1)
    n_upper = len(teeth.w)
    st = []
    for i in range(13):
        x = -0.0125 + 0.025 * i / 12
        st.append(dict(c=Vector((x, surf_y(x, MZ) + 0.0052 + 0.004 * (x / 0.0125) ** 2, MZ - 0.0050)), a=0.0021, b=0.0009, n=4, w=HW))
    loft(teeth, st, Vector((0, 0, 1)), seg=10, cap_len=0.5, cap_steps=1)
    tongue = Part("tongue", "tongue")
    blob(tongue, Vector((0, mouth_y0 + 0.0175, MZ - 0.0080)), (0.0115, 0.0095, 0.0036), HW, seg=16, rings=8)  # lùi sau rãnh dưới môi

    # ================================================================ 52 blendshape
    keys = {k: {} for k in ARKIT_52}

    def add(name, part, i, d):
        if d.length_squared < 1e-14:
            return
        k = (part.name, i)
        keys[name][k] = keys[name].get(k, Vector()) + d

    pos = {"head": [v.co.copy() for v in verts]}

    # trọng số vùng cho da
    def jaw_w(p, t):
        if t in ("mouth_lo", "rim_mouth_lo"):
            return 1.0
        if t in ("mouth_up", "rim_mouth_up"):
            return 0.0
        return smooth((zm(p.x) - 0.0004 - p.z) / 0.005) * smooth((0.072 - abs(p.x)) / 0.028)

    H = Vector((0, 0.022, 1.662))
    RJ = Matrix.Rotation(0.22, 3, "X")

    def jaw_delta(p, w):
        return (H + RJ @ (p - H) - p) * w

    def lid_w(p, t, s):
        """(trên, dưới) – mức thuộc mí trên / mí dưới mắt bên s."""
        if p.x * s <= 0:
            return 0.0, 0.0
        if t in (f"eye_up_{s}", f"rim_eye_up_{s}"):
            return 1.0, 0.0
        if t in (f"eye_lo_{s}", f"rim_eye_lo_{s}"):
            return 0.0, 1.0
        u = eye_u(p.x)
        if abs(u) > 1.3 or p.y > -0.03:
            return 0.0, 0.0
        lat = 1 - smooth((abs(u) - 0.95) / 0.35)
        du, dl = p.z - zu(u), zl(u) - p.z
        wu = (1 - smooth(du / 0.0078)) * lat if du >= -0.0004 else 0.0
        wl = (1 - smooth(dl / 0.006)) * lat if dl >= -0.0004 else 0.0
        return wu, wl

    def over_eye(p, E, rmin):
        d = p - E
        if d.length < rmin and p.y < E.y + 0.003:
            return E + d.normalized() * rmin
        return p

    for i, v in enumerate(verts):
        p = pos["head"][i]
        t = tag.get(v, "")
        x, z, ax = p.x, p.z, abs(p.x)
        # ---- mắt
        for nm, s in SIDES:
            E = eyes[s]
            wu, wl = lid_w(p, t, s)
            if wu or wl:
                u = eye_u(x)
                gap = zu(u) - zl(u) + 0.0014
                q = p + Vector((0, 0, -wu * gap + 0.0020 * wl))
                q = over_eye(q, E, (R_EYE + 0.0013) * (1 + 0.12 * wu))
                add(f"eyeBlink{nm}", skin, i, q - p)
                q = over_eye(p + Vector((0, 0, 0.0022 * wu - 0.0008 * wl)), E, R_EYE + 0.0013)
                add(f"eyeWide{nm}", skin, i, q - p)
                q = over_eye(p + Vector((0, 0, -0.0008 * wu + 0.0026 * wl)), E, R_EYE + 0.0013)
                add(f"eyeSquint{nm}", skin, i, q - p)
                add(f"eyeLookUp{nm}", skin, i, over_eye(p + Vector((0, 0, 0.0012 * wu + 0.0006 * wl)), E, R_EYE + 0.0013) - p)
                add(f"eyeLookDown{nm}", skin, i, over_eye(p + Vector((0, 0, -0.0028 * wu - 0.0008 * wl)), E, R_EYE + 0.0013) - p)
                add(f"eyeLookIn{nm}", skin, i, Vector((-s * 0.0004 * wu, 0, 0)))
                add(f"eyeLookOut{nm}", skin, i, Vector((s * 0.0004 * wu, 0, 0)))
            f = g2(x - s * 0.036, z - 1.668, 0.016, 0.010) if x * s > 0 else 0
            if f > 0.01 or wl:
                add(f"cheekSquint{nm}", skin, i, Vector((0, -0.0006 * f, 0.0024 * f + 0.0012 * wl)))
                add(f"eyeSquint{nm}", skin, i, Vector((0, -0.0003 * f, 0.0012 * f)))
            # lông mày kéo da trán
            if x * s > 0:
                fi = g2(x - s * (EX - 0.010), z - 1.722, 0.010, 0.010)
                fo = g2(x - s * (EX + 0.014), z - 1.722, 0.012, 0.010)
                fg = g2(x - s * 0.008, z - 1.712, 0.008, 0.008)
                add("browInnerUp", skin, i, Vector((0, 0, 0.0036 * fi)))
                add(f"browOuterUp{nm}", skin, i, Vector((0, 0, 0.0032 * fo)))
                add(f"browDown{nm}", skin, i, Vector((0, -0.001 * fg, -0.0018 * fg - 0.0012 * fi - 0.0008 * wu)))
                fn = g2(x - s * 0.011, z - 1.650, 0.008, 0.008)
                add(f"noseSneer{nm}", skin, i, Vector((0, -0.0004 * fn, 0.0022 * fn)))
                fp = g2(x - s * 0.042, z - 1.632, 0.020, 0.018)
                add("cheekPuff", skin, i, Vector((s * 0.004 * fp, -0.0045 * fp, 0)))
        # ---- hàm
        jw = jaw_w(p, t)
        if jw > 0:
            add("jawOpen", skin, i, jaw_delta(p, jw))
            add("tongueOut", skin, i, jaw_delta(p, jw) * 0.35)
            add("jawForward", skin, i, Vector((0, -0.005, 0)) * jw)
            add("jawLeft", skin, i, Vector((0.005, 0, 0)) * jw)
            add("jawRight", skin, i, Vector((-0.005, 0, 0)) * jw)
        # ---- miệng
        upper = t in ("mouth_up", "rim_mouth_up") or (z >= zm(x) and not t.endswith("_lo"))
        wr = g2(x, z - MZ, MW * 1.15, 0.012)
        lw = g2(x, z - (MZ - 0.004), MW, 0.008) * (0 if upper else 1)
        uw = g2(x, z - (MZ + 0.0035), MW, 0.007) * (1 if upper else 0)
        if wr > 0.01 or lw > 0.01 or uw > 0.01:
            add("mouthClose", skin, i, Vector((0, 0, 0.008 * (lw if not t.startswith("rim") else 1.0 * (not upper)))))
            add("mouthFunnel", skin, i, Vector((-x * 0.2 * wr, -0.003 * wr, (0.0024 if upper else -0.0024) * wr)))
            add("mouthPucker", skin, i, Vector((-x * 0.38 * wr, -0.0055 * wr, (-0.0004 if upper else 0.0004) * wr)))
            add("mouthLeft", skin, i, Vector((0.0045 * wr, 0, 0)))
            add("mouthRight", skin, i, Vector((-0.0045 * wr, 0, 0)))
            add("mouthRollLower", skin, i, Vector((0, 0.0022 * lw, 0.0010 * lw)))
            add("mouthRollUpper", skin, i, Vector((0, 0.0018 * uw, -0.0010 * uw)))
            add("mouthShrugLower", skin, i, Vector((0, -0.0008 * lw, 0.0022 * lw)))
            add("mouthShrugUpper", skin, i, Vector((0, 0, 0.0012 * uw)))
        fch = g2(x, z - 1.585, 0.016, 0.012)
        add("mouthShrugLower", skin, i, Vector((0, -0.0008 * fch, 0.0020 * fch)))
        for nm, s in SIDES:
            fc = g2(x - s * MW, z - zm(MW), 0.011, 0.010)
            fk = g2(x - s * 0.034, z - 1.646, 0.016, 0.013)
            add(f"mouthSmile{nm}", skin, i, Vector((s * 0.0032, -0.0016, 0.0070)) * fc + Vector((s * 0.0010, -0.0028, 0.0024)) * fk)
            add(f"mouthFrown{nm}", skin, i, Vector((s * 0.0006, 0, -0.0056)) * fc)
            add(f"mouthDimple{nm}", skin, i, Vector((s * 0.0018, 0.0012, 0)) * fc)
            add(f"mouthStretch{nm}", skin, i, Vector((s * 0.0038, 0, -0.0010)) * fc)
            m = smooth((x * s + 0.004) / 0.008)
            if wr > 0.01:
                add(f"mouthPress{nm}", skin, i, Vector((0, 0.0006, -0.0008 if upper else 0.0010)) * m * wr)
            add(f"mouthLowerDown{nm}", skin, i, Vector((0, 0, -0.0035)) * m * lw)
            add(f"mouthUpperUp{nm}", skin, i, Vector((0, 0, 0.0032)) * m * uw)

    # khoang miệng / răng / lưỡi theo hàm
    for prt in (mouth, teeth, tongue):
        prt.bm.verts.ensure_lookup_table()
        for i, v in enumerate(prt.bm.verts):
            p = v.co
            lower = prt is tongue or (prt is teeth and i >= n_upper) or (prt is mouth and p.z < MZ - 0.004)
            if lower:
                add("jawOpen", prt, i, jaw_delta(p, 1.0))
                add("tongueOut", prt, i, jaw_delta(p, 0.35))
                add("jawForward", prt, i, Vector((0, -0.005, 0)))
                add("jawLeft", prt, i, Vector((0.005, 0, 0)))
                add("jawRight", prt, i, Vector((-0.005, 0, 0)))
            if prt is tongue:
                add("tongueOut", prt, i, Vector((0, -0.020, -0.003)))

    # lông mi theo mép mí trên
    vindex = {v: i for i, v in enumerate(verts)}
    for li, src in lash_src.items():
        si = vindex[src]
        for name in list(keys):
            d = keys[name].get(("head", si))
            if d is not None and (name.startswith("eye") or name.startswith("brow")):
                add(name, lash, li, d)
    # lông mày
    for i, (s, t) in enumerate(brow_t):
        if s > 0:
            nm = "Left"
        else:
            nm = "Right"
        add("browInnerUp", brow, i, Vector((-s * 0.0010 * (1 - t), 0, 0.0078 * (1 - t) ** 1.3)))
        add(f"browOuterUp{nm}", brow, i, Vector((0, 0, 0.0075 * t ** 1.2)))
        add(f"browDown{nm}", brow, i, Vector((-s * 0.0024 * (1 - t), -0.0008, -0.0048 * (0.4 + 0.6 * (1 - t)))))

    # ---- phóng đầu ×1,10 quanh cằm (tỉ lệ ~6,8 đầu) – cả hình lẫn độ dời blendshape
    out_parts = [skin, eye_mesh, shine, lash, brow, mouth, teeth, tongue]
    for prt in out_parts:
        for v in prt.bm.verts:
            v.co = PIVOT + (v.co - PIVOT) * HEAD_SCALE
    for name in keys:
        for k in keys[name]:
            keys[name][k] = keys[name][k] * HEAD_SCALE
    eye_centers = {s: PIVOT + (E - PIVOT) * HEAD_SCALE for s, E in eyes.items()}
    return dict(parts=out_parts, keys=keys, eyes=eye_centers, skull_tree=skull_tree, surf_y=surf_y)
