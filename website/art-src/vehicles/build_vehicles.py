# GameStudio V2 – V8.8 ART-03: dựng VEH-BICYCLE-001 (xe đạp), VEH-EBIKE-001 (xe đạp điện), VEH-MOTO-001 (xe gắn máy tay ga 50 cm³) bằng Blender Python.
#
# Chạy:  blender -b --factory-startup --python website/art-src/vehicles/build_vehicles.py -- <thư-mục-GLB> [--preview <thư-mục-ảnh>]
#
# Mỗi bộ phận chuyển động là một node riêng (tên cố định để game điều khiển):
#   frame (thân tĩnh) · wheel_front · wheel_rear · steer (cụm tay lái + càng + bánh trước; xoay quanh trục lái) ·
#   crank (đùi đĩa; quay quanh X) · pedal_L / pedal_R (con của crank; quay ngược để giữ bàn đạp nằm ngang) ·
#   kickstand (chân chống; nghỉ = hạ) · light_head (đèn pha, xe điện) · light_brake (đèn phanh / đèn hậu).
# Kích thước dùng chung với clip người lái: bike_spec.py.

import bpy, math, os, sys
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "characters"))
import bike_spec as B  # noqa: E402
import build_students as S  # noqa: E402

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGV[0] if ARGV else os.path.join(HERE, "out")
PREVIEW_DIR = ARGV[ARGV.index("--preview") + 1] if "--preview" in ARGV else None
# --only moto,ebike: chỉ dựng các xe này (giữ nguyên GLB xe khác)
ONLY = set(ARGV[ARGV.index("--only") + 1].split(",")) if "--only" in ARGV else None

V = Vector


def ring_yz(center, r, n=28):
    c = V(center)
    return [c + V((0, math.cos(2 * math.pi * k / n) * r, math.sin(2 * math.pi * k / n) * r)) for k in range(n)]


def wheel(name, center, mats, fat=False):
    """Bánh: lốp + vành + đùm + nan; gốc node ở tâm trục."""
    c = V(center)
    tire_r = 0.026 if not fat else 0.034
    parts = [
        S.tube(name + "_tire", [(p, tire_r, tire_r * 1.1) for p in ring_yz(c, B.WHEEL_R - tire_r, 26)], mats["tire"], seg=8, closed=True, ref=V((1, 0, 0))),
        S.tube(name + "_rim", [(p, 0.009, 0.012) for p in ring_yz(c, B.WHEEL_R - tire_r * 2 - 0.006, 24)], mats["rim"], seg=5, closed=True, ref=V((1, 0, 0))),
        S.tube(name + "_hub", [(c + V((-0.04, 0, 0)), 0.02, 0.02), (c + V((0.04, 0, 0)), 0.02, 0.02)], mats["metal"], seg=10),
    ]
    if fat:
        parts.append(S.tube(name + "_motor", [(c + V((-0.03, 0, 0)), 0.055, 0.055), (c + V((0.03, 0, 0)), 0.055, 0.055)], mats["dark"], seg=16))
    n = 16 if not fat else 10
    rr = B.WHEEL_R - tire_r * 2 - 0.006
    for k in range(n):
        a = 2 * math.pi * k / n
        side = 0.032 if k % 2 else -0.032
        p0 = c + V((side, math.cos(a) * 0.022, math.sin(a) * 0.022))
        p1 = c + V((0, math.cos(a + 0.12) * rr, math.sin(a + 0.12) * rr))
        parts.append(S.tube(f"{name}_sp{k}", [(p0, 0.0035, 0.0035), (p1, 0.0035, 0.0035)], mats["spoke"], seg=4, cap_start=False, cap_end=False))
    # phản quang trên nan
    parts.append(S.blob(name + "_refl", c + V((0.006, 0, rr * 0.62)), (0.006, 0.02, 0.012), mats["refl_y"], cuts=1))
    return S.join_objects(parts, name)


def node(ob, pivot, parent=None, parent_pivot=(0, 0, 0)):
    """Đặt gốc node tại pivot (toạ độ xe) và gắn cha – hình học đã dựng ở toạ độ xe."""
    pv = V(pivot)
    ob.data.transform(__import__("mathutils").Matrix.Translation(-pv))
    ob.location = pv - V(parent_pivot)
    if parent:
        ob.parent = parent
    return ob


def build(kind):
    S.MATS.clear()
    ebike = kind == "ebike"
    frame_col = "#2E86DE" if not ebike else "#7ED8C9"
    acc_col = "#F7F4EC" if not ebike else "#FFF1D6"
    M = {
        "frame": S.mat("frame_paint", frame_col, 0.32, coat=0.6),
        "acc": S.mat("accent_paint", acc_col, 0.4, coat=0.3),
        "tire": S.mat("tire", "#24262B", 0.85),
        "rim": S.mat("rim", "#C9CED6", 0.25),
        "metal": S.mat("metal", "#AEB4BD", 0.3),
        "spoke": S.mat("spoke", "#D6DAE0", 0.3),
        "dark": S.mat("dark_plastic", "#2E333C", 0.55),
        "grip": S.mat("grip", "#F2A33A" if not ebike else "#E86A6A", 0.7),
        "saddle": S.mat("saddle", "#3A2E2A" if not ebike else "#8C4B3A", 0.6),
        "chain": S.mat("chain", "#5D636D", 0.4),
        "refl_y": S.mat("reflector_amber", "#FFB020", 0.3, emit=0.4),
        "refl_r": S.mat("reflector_red", "#E33B3B", 0.3, emit=0.3),
        "lamp": S.mat("lamp_glass", "#FFF6D8", 0.15, emit=0.0),
        "brake_lamp": S.mat("brake_lamp", "#E8322F", 0.2, emit=0.0),
        "battery": S.mat("battery", "#3B4250", 0.5),
        "screen": S.mat("display", "#1D2A36", 0.2, emit=0.2),
    }
    t = lambda name, pts, r, mat="frame", seg=10, **kw: S.tube(name, [(V(p), r, r) for p in pts], M[mat], seg=seg, **kw)
    BB = V(B.BB)
    RA = V(B.REAR_AXLE)
    FA = V(B.FRONT_AXLE)
    HT = V(B.HEAD_TOP)
    HB = V(B.HEAD_BOTTOM)
    seat_top = V(B.SEAT)
    seat_tube_top = V((0, 0.135, 0.43))

    # ---------------- thân tĩnh
    F = []
    if not ebike:
        F.append(t("top_tube", [HT + V((0, 0.005, -0.03)), V((0, 0.0, 0.47)), seat_tube_top + V((0, -0.01, 0.0))], 0.017))
        F.append(t("down_tube", [HB + V((0, 0.01, 0.02)), BB + V((0, -0.02, 0.02))], 0.02))
    else:  # khung hạ thấp (bước qua) + ốp nhựa
        F.append(t("down_tube", [HB + V((0, 0.0, 0.03)), V((0, -0.2, 0.26)), V((0, -0.08, 0.17)), BB + V((0, -0.02, -0.01))], 0.032))
        F.append(S.blob("leg_shield", (0, -0.24, 0.36), (0.075, 0.04, 0.09), M["frame"], n=2.6, cuts=3, rot=Euler((0.35, 0, 0))))
        F.append(S.blob("floor_panel", (0, -0.05, 0.215), (0.06, 0.13, 0.025), M["acc"], n=3.0, cuts=3))
    F.append(t("seat_tube", [BB, seat_tube_top], 0.019 if not ebike else 0.026))
    F.append(t("head_tube", [HB, HT], 0.024 if not ebike else 0.03))
    for sx in (1, -1):
        F.append(t(f"chain_stay_{sx}", [BB + V((0.035 * sx, 0.02, 0)), RA + V((0.045 * sx, 0, 0))], 0.011))
        F.append(t(f"seat_stay_{sx}", [seat_tube_top + V((0.02 * sx, 0, -0.01)), RA + V((0.045 * sx, 0, 0.005))], 0.01))
    F.append(t("seat_post", [seat_tube_top, seat_top + V((0, 0.0, -0.025))], 0.014, "metal"))
    # yên
    def saddle_shape(p):
        q = p.copy()
        front = max(0.0, -q.y / 0.09)
        q.x *= 1.0 - 0.55 * front
        q.z += 0.012 * front
        return q
    F.append(S.blob("saddle", seat_top + V((0, 0.005, -0.008)), (0.062 if not ebike else 0.075, 0.09 if not ebike else 0.11, 0.024), M["saddle"], n=2.5, cuts=4, deform=saddle_shape))
    # truyền động bên phải (−X): đĩa sau + xích (tĩnh)
    cx = -0.048
    F.append(S.torus("rear_cog", (0, 0, 0), 0.032, 0.032, 0.006, M["chain"], n=16, seg=5))
    cog = F[-1]
    cog.data.transform(__import__("mathutils").Matrix.Rotation(math.pi / 2, 4, "Y"))
    cog.data.transform(__import__("mathutils").Matrix.Translation(RA + V((cx, 0, 0))))
    chain_pts = []
    for k in range(14):
        a = math.pi / 2 + math.pi * k / 13
        chain_pts.append(V((cx, BB.y + math.cos(a) * -0.072 * -1, BB.z + math.sin(a) * 0.072)))
    for k in range(10):
        a = -math.pi / 2 + math.pi * k / 9
        chain_pts.append(V((cx, RA.y + math.cos(a) * 0.034, RA.z + math.sin(a) * 0.034)))
    F.append(S.tube("chain", [(p, 0.005, 0.005) for p in chain_pts], M["chain"], seg=4, closed=True, ref=V((1, 0, 0))))
    # chắn bùn sau + phản quang / đèn hậu
    fender = [V((0, RA.y + math.cos(a) * (B.WHEEL_R + 0.02), RA.z + math.sin(a) * (B.WHEEL_R + 0.02))) for a in [math.radians(d) for d in range(30, 170, 10)]]
    F.append(S.tube("fender_rear", [(p, 0.04 if ebike else 0.03, 0.006) for p in fender], M["acc"], seg=8, ref=V((1, 0, 0))))
    if ebike:
        # pin ôm dọc ống yên (trục ống yên nghiêng ~26,6°), cách lốp + chắn bùn sau ≥ 1 cm; nắp kem ở đầu trên
        st_dir = (seat_tube_top - BB).normalized()
        st_rot = Euler((-math.asin(st_dir.y), 0, 0))
        bat_c = BB + st_dir * 0.155
        F.append(S.blob("battery", tuple(bat_c), (0.055, 0.045, 0.085), M["battery"], n=3.2, cuts=3, rot=st_rot))
        F.append(S.blob("battery_cap", tuple(bat_c + st_dir * 0.09), (0.058, 0.05, 0.016), M["acc"], n=3.0, cuts=2, rot=st_rot))
        rack = [V((0.06, 0.2, 0.45)), V((0.06, 0.48, 0.45)), V((-0.06, 0.48, 0.45)), V((-0.06, 0.2, 0.45))]
        F.append(S.tube("rack", [(p, 0.008, 0.008) for p in rack], M["metal"], seg=6, closed=True, ref=V((0, 0, 1))))
        F.append(S.blob("rack_plate", (0, 0.34, 0.455), (0.055, 0.13, 0.006), M["dark"], n=3.0, cuts=2))
        for sx in (1, -1):
            F.append(t(f"rack_strut_{sx}", [V((0.06 * sx, 0.46, 0.45)), RA + V((0.05 * sx, 0, 0))], 0.007, "metal"))
    # đèn phanh (node riêng) gắn sau
    brake_pos = V((0, 0.5 if ebike else 0.49, 0.43 if ebike else 0.36))
    brake = S.blob("light_brake", brake_pos, (0.035, 0.012, 0.02) if ebike else (0.022, 0.01, 0.016), M["brake_lamp"], n=2.6, cuts=2)

    frame = S.join_objects(F, "frame")

    # ---------------- bánh
    wr = node(wheel("wheel_rear", RA, M, fat=ebike), RA)

    # ---------------- cụm lái (con: bánh trước)
    St = []
    for sx in (1, -1):
        St.append(t(f"fork_{sx}", [HB + V((0.02 * sx, 0, 0)), HB + V((0.042 * sx, -0.03, -0.08)), FA + V((0.045 * sx, 0, 0))], 0.012 if not ebike else 0.016, "metal" if not ebike else "frame"))
    St.append(t("steerer", [HB + V((0, 0.0, -0.02)), HT + V((0, 0.0, 0.02))], 0.016, "metal"))
    stem_top = V((0, -0.24, 0.648))
    St.append(t("stem", [HT, stem_top], 0.015, "metal"))
    gl, gr = V(B.GRIP_L), V(B.GRIP_R)
    bar = [gr + V((0, 0.0, 0)), V((-0.1, -0.215, 0.655)), stem_top + V((0, 0, 0.004)), V((0.1, -0.215, 0.655)), gl]
    St.append(S.tube("handlebar", [(p, 0.012, 0.012) for p in bar], M["metal"], seg=8))
    for sx, g in ((1, gl), (-1, gr)):
        St.append(S.tube(f"grip_{sx}", [(g + V((-0.01 * sx, 0.005, 0)), 0.018, 0.018), (g + V((0.065 * sx, 0.02, 0)), 0.018, 0.018)], M["grip"], seg=10))
        lever = [g + V((-0.03 * sx, -0.015, 0.006)), g + V((0.02 * sx, -0.04, -0.004)), g + V((0.06 * sx, -0.035, -0.012))]
        St.append(S.tube(f"brake_lever_{sx}", [(p, 0.005, 0.005) for p in lever], M["dark"], seg=5))
    # chuông (bên trái tay lái)
    bell_c = V((0.085, -0.225, 0.675))
    St.append(S.blob("bell", bell_c, (0.022, 0.022, 0.014), M["metal"], cuts=2))
    St.append(S.blob("bell_top", bell_c + V((0, 0, 0.012)), (0.008, 0.008, 0.006), M["grip"], cuts=1))
    # chắn bùn trước
    fender_f = [V((0, FA.y + math.cos(a) * (B.WHEEL_R + 0.02), FA.z + math.sin(a) * (B.WHEEL_R + 0.02))) for a in [math.radians(d) for d in range(20, 150, 10)]]
    St.append(S.tube("fender_front", [(p, 0.034 if ebike else 0.026, 0.006) for p in fender_f], M["acc"], seg=8, ref=V((1, 0, 0))))
    St.append(S.blob("refl_front", FA + V((0, -0.04, B.WHEEL_R + 0.04)), (0.012, 0.004, 0.016), M["refl_y"], cuts=1))
    if ebike:
        St.append(S.blob("display", stem_top + V((0, 0.005, 0.018)), (0.04, 0.012, 0.018), M["screen"], n=3.0, cuts=2, rot=Euler((-0.5, 0, 0))))
        basket = S.blob("basket", (0, -0.34, 0.56), (0.12, 0.09, 0.075), M["dark"], n=3.4, cuts=3,
                        cut=lambda d: d.z > 0.06)
        St.append(basket)
        St.append(S.tube("basket_rim", [(p, 0.007, 0.007) for p in [V((0.12, -0.25, 0.625)), V((0.12, -0.43, 0.625)), V((-0.12, -0.43, 0.625)), V((-0.12, -0.25, 0.625))]], M["acc"], seg=5, closed=True, ref=V((0, 0, 1))))
    steer = S.join_objects(St, "steer")
    head_pos = V((0, -0.33, 0.6)) if not ebike else V((0, -0.445, 0.55))
    head = S.blob("light_head", head_pos, (0.032, 0.018, 0.03) if not ebike else (0.05, 0.022, 0.042), M["lamp"], n=2.3, cuts=2)
    head_housing = S.blob("lamp_housing", head_pos + V((0, 0.012, 0)), (0.038, 0.02, 0.036) if not ebike else (0.056, 0.024, 0.048), M["dark"], n=2.3, cuts=2)
    steer2 = S.join_objects([steer, head_housing], "steer")
    node(steer2, HB)
    wf = node(wheel("wheel_front", FA, M, fat=ebike), FA, steer2, HB)
    node(head, head_pos, steer2, HB)

    # ---------------- đùi đĩa + bàn đạp (dựng ở theta = 0: bàn đạp trái ở đỉnh)
    Cr = [S.torus("chainring", (0, 0, 0), 0.072, 0.072, 0.007, M["chain"], n=24, seg=5)]
    Cr[0].data.transform(__import__("mathutils").Matrix.Rotation(math.pi / 2, 4, "Y"))
    Cr[0].data.transform(__import__("mathutils").Matrix.Translation(BB + V((cx, 0, 0))))
    Cr.append(S.tube("bb_axle", [(BB + V((-0.09, 0, 0)), 0.014, 0.014), (BB + V((0.09, 0, 0)), 0.014, 0.014)], M["metal"], seg=8))
    pl, pr = V(B.pedal_pos(0, 1)), V(B.pedal_pos(0, -1))
    Cr.append(S.tube("crank_L", [(BB + V((0.085, 0, 0)), 0.011, 0.011), (V((0.085, pl.y, pl.z)), 0.011, 0.011)], M["metal"], seg=6))
    Cr.append(S.tube("crank_R", [(BB + V((-0.085, 0, 0)), 0.011, 0.011), (V((-0.085, pr.y, pr.z)), 0.011, 0.011)], M["metal"], seg=6))
    crank = node(S.join_objects(Cr, "crank"), BB)
    for side, p in (("L", pl), ("R", pr)):
        sx = 1 if side == "L" else -1
        pd = S.join_objects([
            S.blob(f"pedal_{side}_body", p + V((0.015 * sx, 0, 0)), (0.035, 0.045, 0.011), M["dark"], n=3.0, cuts=2),
            S.blob(f"pedal_{side}_refl", p + V((0.015 * sx, 0.046, 0)), (0.02, 0.003, 0.006), M["refl_y"], cuts=1),
        ], f"pedal_{side}")
        node(pd, p, crank, BB)

    # ---------------- chân chống (bên trái, nghỉ = đang hạ)
    hinge = V(B.KICKSTAND_HINGE)
    foot = V(B.KICKSTAND_FOOT)
    ks = S.join_objects([t("kick_leg", [hinge, foot], 0.01, "dark"), S.blob("kick_foot", foot, (0.018, 0.012, 0.006), M["dark"], cuts=1)], "kickstand")
    node(ks, hinge)

    node(brake, brake_pos)
    for ob in (frame,):
        pass
    root = bpy.data.objects.new("VEH-BICYCLE-001" if not ebike else "VEH-EBIKE-001", None)
    S.link(root)
    for ob in (frame, wr, steer2, crank, ks, brake):
        ob.parent = root
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for ob in meshes:
        for p in ob.data.polygons:
            p.use_smooth = True
    tris = sum(len(p.vertices) - 2 for o in meshes for p in o.data.polygons)
    return root, meshes, tris


# =============================================================================================== xe gắn máy (ART-03 phần 2)
def moto_wheel(name, center, M, disc=False):
    """Bánh xe tay ga: lốp béo + vành đúc (đĩa đặc) + đùm; bánh trước có đĩa phanh bên trái."""
    c = V(center)
    tr = 0.048
    rr = B.WHEEL_R - tr * 1.9
    parts = [
        S.tube(name + "_tire", [(p, tr, tr * 0.95) for p in ring_yz(c, B.WHEEL_R - tr, 28)], M["tire"], seg=10, closed=True, ref=V((1, 0, 0))),
        S.tube(name + "_rim", [(c + V((-0.034, 0, 0)), rr, rr), (c + V((0.034, 0, 0)), rr, rr)], M["rim"], seg=26),
        S.tube(name + "_hub", [(c + V((-0.05, 0, 0)), 0.03, 0.03), (c + V((0.05, 0, 0)), 0.03, 0.03)], M["dark"], seg=12),
    ]
    for k in range(5):  # 5 nan đúc sơn tối trên mặt vành
        a = 2 * math.pi * k / 5
        for sx in (1, -1):
            p0 = c + V((0.035 * sx, math.cos(a) * 0.032, math.sin(a) * 0.032))
            p1 = c + V((0.035 * sx, math.cos(a) * (rr - 0.012), math.sin(a) * (rr - 0.012)))
            parts.append(S.tube(f"{name}_sp{k}{sx}", [(p0, 0.009, 0.009), (p1, 0.006, 0.006)], M["dark"], seg=5))
    if disc:
        parts.append(S.tube(name + "_disc", [(c + V((0.052, 0, 0)), 0.085, 0.085), (c + V((0.058, 0, 0)), 0.085, 0.085)], M["metal"], seg=22))
    return S.join_objects(parts, name)


def build_moto():
    """VEH-MOTO-001: xe gắn máy tay ga 50 cm³ (hoạt hình). Dùng CHUNG điểm yên / tay nắm / sàn để chân / chân chống với xe đạp điện
    (bike_spec.py) nên clip BikeSit / BikeFootDown / BikeWalkPush khớp. Có gương hai bên, đèn pha, đèn phanh, 4 xi nhan (node riêng)."""
    S.MATS.clear()
    M = {
        "body": S.mat("moto_paint", "#E2483D", 0.3, coat=0.7),
        "acc": S.mat("accent_paint", "#FFF3DE", 0.4, coat=0.3),
        "tire": S.mat("tire", "#24262B", 0.85),
        "rim": S.mat("rim", "#B9C0C9", 0.28),
        "metal": S.mat("metal", "#AEB4BD", 0.3),
        "dark": S.mat("dark_plastic", "#2E333C", 0.55),
        "grip": S.mat("grip", "#33363D", 0.75),
        "seat": S.mat("saddle", "#2B2B31", 0.65),
        "lamp": S.mat("lamp_glass", "#FFF6D8", 0.15, emit=0.0),
        "brake_lamp": S.mat("brake_lamp", "#E8322F", 0.2, emit=0.0),
        "turn": S.mat("turn_lamp", "#FFA51F", 0.2, emit=0.0),
        "mirror": S.mat("mirror_glass", "#D8E6F0", 0.05),
        "screen": S.mat("display", "#1D2A36", 0.2, emit=0.2),
        "plate": S.mat("plate", "#F4F4F0", 0.5),
        "refl_r": S.mat("reflector_red", "#E33B3B", 0.3, emit=0.3),
    }
    t = lambda name, pts, r, mat="body", seg=10, **kw: S.tube(name, [(V(p), r, r) for p in pts], M[mat], seg=seg, **kw)
    RA, FA, HT, HB = V(B.REAR_AXLE), V(B.FRONT_AXLE), V(B.HEAD_TOP), V(B.HEAD_BOTTOM)

    # ---------------- thân tĩnh: yếm trước, sàn để chân, thân sau ôm máy, yên dài, đuôi đèn
    F = [
        S.blob("leg_shield", (0, -0.25, 0.4), (0.15, 0.05, 0.17), M["body"], n=2.6, cuts=4, rot=Euler((0.3, 0, 0))),
        S.blob("leg_shield_in", (0, -0.2, 0.38), (0.12, 0.02, 0.13), M["acc"], n=2.6, cuts=3, rot=Euler((0.3, 0, 0))),
        S.blob("floor_board", (0, -0.05, 0.215), (0.09, 0.15, 0.03), M["dark"], n=3.2, cuts=3),
        S.blob("rear_body", (0, 0.27, 0.36), (0.105, 0.25, 0.11), M["body"], n=2.4, cuts=4, rot=Euler((-0.12, 0, 0))),
        S.blob("rear_skirt", (0, 0.24, 0.29), (0.1, 0.2, 0.05), M["acc"], n=3.0, cuts=3),
        S.blob("seat", (0, 0.21, 0.478), (0.085, 0.215, 0.032), M["seat"], n=2.8, cuts=4),
        S.blob("plate", (0, 0.535, 0.33), (0.045, 0.004, 0.028), M["plate"], n=3.5, cuts=1),
        S.blob("refl_rear", (0, 0.53, 0.37), (0.02, 0.004, 0.006), M["refl_r"], cuts=1),
        t("head_tube", [HB, HT], 0.028, "dark"),
    ]
    # động cơ + càng sau (bên trái) và ống xả (bên phải, −X)
    F.append(S.blob("engine_case", (0.055, 0.2, 0.235), (0.04, 0.17, 0.05), M["dark"], n=2.6, cuts=3))
    F.append(t("muffler", [V((-0.04, 0.05, 0.21)), V((-0.085, 0.2, 0.24)), V((-0.09, 0.42, 0.28))], 0.026, "metal", seg=12))
    F.append(S.blob("muffler_guard", (-0.105, 0.3, 0.27), (0.012, 0.09, 0.025), M["dark"], n=3.0, cuts=2))
    # chắn bùn sau
    fender = [V((0, RA.y + math.cos(a) * (B.WHEEL_R + 0.03), RA.z + math.sin(a) * (B.WHEEL_R + 0.03))) for a in [math.radians(d) for d in range(40, 130, 10)]]
    F.append(S.tube("fender_rear", [(p, 0.055, 0.008) for p in fender], M["dark"], seg=8, ref=V((1, 0, 0))))
    frame = S.join_objects(F, "frame")
    brake_pos = V((0, 0.52, 0.42))
    brake = S.blob("light_brake", brake_pos, (0.05, 0.014, 0.022), M["brake_lamp"], n=2.6, cuts=2)
    turn_rl = S.blob("light_turn_L_rear", (0.075, 0.5, 0.41), (0.016, 0.012, 0.012), M["turn"], cuts=1)
    turn_rr = S.blob("light_turn_R_rear", (-0.075, 0.5, 0.41), (0.016, 0.012, 0.012), M["turn"], cuts=1)

    wr = node(moto_wheel("wheel_rear", RA, M), RA)

    # ---------------- cụm lái: phuộc, chắn bùn trước, ghi đông, ốp đầu đèn, gương, xi nhan trước
    St = []
    for sx in (1, -1):
        St.append(t(f"fork_{sx}", [HB + V((0.05 * sx, 0, 0)), FA + V((0.055 * sx, 0, 0))], 0.02, "metal", seg=10))
        St.append(t(f"fork_cover_{sx}", [HB + V((0.05 * sx, 0, -0.01)), HB + (FA - HB) * 0.45 + V((0.052 * sx, 0, 0))], 0.026, "dark", seg=10))
    St.append(t("steerer", [HB + V((0, 0.0, -0.02)), HT + V((0, 0.0, 0.03))], 0.018, "metal"))
    stem_top = V((0, -0.24, 0.648))
    St.append(t("stem", [HT, stem_top], 0.018, "dark"))
    gl, gr = V(B.GRIP_L), V(B.GRIP_R)
    bar = [gr, V((-0.1, -0.215, 0.655)), stem_top + V((0, 0, 0.004)), V((0.1, -0.215, 0.655)), gl]
    St.append(S.tube("handlebar", [(p, 0.013, 0.013) for p in bar], M["metal"], seg=8))
    for sx, g in ((1, gl), (-1, gr)):
        St.append(S.tube(f"grip_{sx}", [(g + V((-0.01 * sx, 0.005, 0)), 0.02, 0.02), (g + V((0.065 * sx, 0.02, 0)), 0.02, 0.02)], M["grip"], seg=10))
        lever = [g + V((-0.03 * sx, -0.015, 0.006)), g + V((0.02 * sx, -0.04, -0.004)), g + V((0.06 * sx, -0.035, -0.012))]
        St.append(S.tube(f"brake_lever_{sx}", [(p, 0.006, 0.006) for p in lever], M["dark"], seg=5))
        # gương chiếu hậu: cần + mặt gương (lưng tối, mặt kính quay về sau)
        base = V((0.12 * sx, -0.215, 0.675))
        tip = V((0.175 * sx, -0.19, 0.79))
        St.append(t(f"mirror_stalk_{sx}", [base, base + V((0.015 * sx, 0.0, 0.06)), tip], 0.007, "dark", seg=6))
        St.append(S.blob(f"mirror_back_{sx}", tip + V((0.012 * sx, -0.006, 0.02)), (0.04, 0.012, 0.028), M["dark"], n=2.4, cuts=2))
        St.append(S.blob(f"mirror_glass_{sx}", tip + V((0.012 * sx, 0.007, 0.02)), (0.034, 0.003, 0.023), M["mirror"], n=2.4, cuts=2))
    # ốp đầu (tay lái) + đồng hồ
    St.append(S.blob("handle_cover", stem_top + V((0, -0.02, 0.0)), (0.13, 0.055, 0.04), M["body"], n=2.6, cuts=3))
    St.append(S.blob("display", stem_top + V((0, 0.012, 0.035)), (0.045, 0.02, 0.012), M["screen"], n=3.0, cuts=2, rot=Euler((-0.5, 0, 0))))
    # chắn bùn trước
    fender_f = [V((0, FA.y + math.cos(a) * (B.WHEEL_R + 0.025), FA.z + math.sin(a) * (B.WHEEL_R + 0.025))) for a in [math.radians(d) for d in range(25, 145, 10)]]
    St.append(S.tube("fender_front", [(p, 0.05, 0.008) for p in fender_f], M["body"], seg=8, ref=V((1, 0, 0))))
    steer = S.join_objects(St, "steer")
    node(steer, HB)
    wf = node(moto_wheel("wheel_front", FA, M, disc=True), FA, steer, HB)
    head_pos = V((0, -0.318, 0.645))  # nhô trước ốp đầu (mặt trước ốp ở y ≈ −0,315)
    head = S.blob("light_head", head_pos, (0.062, 0.016, 0.028), M["lamp"], n=2.4, cuts=2)
    node(head, head_pos, steer, HB)
    for side, sx in (("L", 1), ("R", -1)):
        p = V((0.125 * sx, -0.27, 0.65))
        node(S.blob(f"light_turn_{side}_front", p, (0.016, 0.012, 0.012), M["turn"], cuts=1), p, steer, HB)

    # ---------------- chân chống nghiêng (bên trái, cùng bản lề với xe đạp)
    hinge, foot = V(B.KICKSTAND_HINGE), V(B.KICKSTAND_FOOT)
    ks = S.join_objects([t("kick_leg", [hinge, foot], 0.012, "dark"), S.blob("kick_foot", foot, (0.02, 0.014, 0.006), M["dark"], cuts=1)], "kickstand")
    node(ks, hinge)
    node(brake, brake_pos)
    node(turn_rl, (0.075, 0.5, 0.41))
    node(turn_rr, (-0.075, 0.5, 0.41))

    root = bpy.data.objects.new("VEH-MOTO-001", None)
    S.link(root)
    for ob in (frame, wr, steer, ks, brake, turn_rl, turn_rr):
        ob.parent = root
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for ob in meshes:
        for p in ob.data.polygons:
            p.use_smooth = True
    tris = sum(len(p.vertices) - 2 for o in meshes for p in o.data.polygons)
    return root, meshes, tris


def export(root, meshes, path):
    for o in bpy.context.scene.objects:
        o.select_set(o == root or o in meshes)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=False, export_materials="EXPORT")


def preview(root, kind, out_dir):
    import bmesh
    scn = bpy.context.scene
    scn.render.engine = "BLENDER_EEVEE_NEXT"
    scn.render.resolution_x, scn.render.resolution_y = 800, 600
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.74, 0.86, 1)
    scn.world = world
    sun = S.link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
    sun.data.energy = 3.2
    sun.rotation_euler = Euler((math.radians(50), math.radians(10), math.radians(-35)))
    floor = bpy.data.meshes.new("floor")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=3)
    bm.to_mesh(floor)
    S.link(bpy.data.objects.new("floor", floor)).data.materials.append(S.mat("floor", "#DCE6EE", 0.9))
    cam = S.link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
    cam.data.lens = 60
    scn.camera = cam
    target = Vector((0, 0, 0.36))
    for label, ang in (("side", 90), ("three-quarter", 35), ("front", 0)):
        a = math.radians(ang)
        cam.location = target + Vector((math.sin(a) * 2.6, -math.cos(a) * 2.6, 0.55))
        cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(out_dir, f"{kind}-{label}.png")
        bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for kind, vid in (("bicycle", "VEH-BICYCLE-001"), ("ebike", "VEH-EBIKE-001"), ("moto", "VEH-MOTO-001")):
        if ONLY and kind not in ONLY:
            continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        root, meshes, tris = build_moto() if kind == "moto" else build(kind)
        path = os.path.join(OUT_DIR, vid + ".glb")
        export(root, meshes, path)
        print("BUILD", vid, "tris", tris, "nodes", sorted(o.name for o in meshes), "->", path)
        if PREVIEW_DIR:
            os.makedirs(PREVIEW_DIR, exist_ok=True)
            preview(root, kind, PREVIEW_DIR)


if __name__ == "__main__":
    main()
