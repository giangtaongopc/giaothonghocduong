# GameStudio V9.1 – Facial rig: 52 blendshape ARKit cho lưới đầu nhân vật V9 (gọi từ build_v9_student.py).
#
# Tên blendshape đúng chuẩn ARKit (Apple ARFaceAnchor.BlendShapeLocation) – cùng tên mà TalkingHead (MIT, Mika Suominen,
# github.com/met4citizen/TalkingHead) dùng cho avatar → Facial Animation Engine (website/src/gamestudioV2/v9/face/) điều khiển
# trực tiếp. 15 viseme Oculus KHÔNG làm thành morph riêng: engine trộn từ các blendshape ARKit (giảm dung lượng GLB).
#
# Mọi biến dạng tính từ MỐC ĐO TRÊN CHÍNH LƯỚI (tâm/bán kính nhãn cầu, tâm + nửa bề rộng miệng, đầu trong/ngoài lông mày)
# theo nhóm đỉnh "part:<bộ phận>" do build_v9_student.finish() gắn – dùng lại được cho nhân vật khác cùng cách dựng.
# Quy ước Blender: Z lên, mặt nhìn −Y, trái nhân vật = +X. Đơn vị m (trước tỉ lệ xuất 0,92).
import math

from mathutils import Matrix, Vector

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


def _smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def _fall(d, r):
    """1 ở tâm → 0 ở bán kính r (mượt bậc 2)."""
    return max(0.0, 1.0 - d / r) ** 2


def add_arkit_shape_keys(ob):
    me = ob.data
    base = [v.co.copy() for v in me.vertices]
    groups = {g.index: g.name[5:] for g in ob.vertex_groups if g.name.startswith("part:")}
    part = {}
    for v in me.vertices:
        for g in v.groups:
            if g.group in groups:
                part.setdefault(groups[g.group], []).append(v.index)
                break

    def idx(name, side=0):
        out = part.get(name, [])
        return [i for i in out if side == 0 or base[i].x * side > 0]

    def centroid(ids):
        c = Vector()
        for i in ids:
            c += base[i]
        return c / max(1, len(ids))

    # ---- mốc
    eye = {}
    for _, s in SIDES:
        w = idx("eye_white", s)
        c = centroid(w)
        eye[s] = (c, max((base[i] - c).length for i in w))
    mouth_ids = idx("mouth")
    M = centroid(mouth_ids)
    MW = max(abs(base[i].x) for i in mouth_ids)
    # đường giữa miệng (miệng cong cười nhẹ): z giữa theo x
    mid = {}
    for i in mouth_ids:
        k = round(base[i].x / (MW / 6))
        lo, hi = mid.get(k, (9, -9))
        mid[k] = (min(lo, base[i].z), max(hi, base[i].z))

    def mouth_mid_z(x):
        k = round(x / (MW / 6))
        if k in mid:
            return sum(mid[k]) / 2
        return M.z

    brow = {}
    for _, s in SIDES:
        b = idx("brow", s)
        xs = [abs(base[i].x) for i in b]
        brow[s] = (centroid(b), min(xs), max(xs))
    skin = idx("head")
    face_front_y = M.y
    lower = {i for i in mouth_ids if base[i].z < mouth_mid_z(base[i].x)}
    upper = set(mouth_ids) - lower
    lip = idx("lip")
    nose = idx("nose")
    teeth = idx("teeth")
    tongue = idx("tongue")
    lids = {s: idx("eyelid", s) + idx("lash", s) for _, s in SIDES}
    eyeball = {s: idx("iris", s) + idx("pupil", s) + idx("shine", s) for _, s in SIDES}

    # răng + lưỡi: lưu hình đủ, rồi thu gọn ở tư thế nghỉ (lùi sau miệng, dẹt) → chỉ hiện khi mở miệng / thè lưỡi
    full = {i: base[i].copy() for i in teeth + tongue}
    tc = centroid(teeth) if teeth else M
    for i in teeth:
        p = base[i]
        base[i] = Vector((tc.x + (p.x - tc.x) * 0.85, M.y + 0.006, tc.z + (p.z - tc.z) * 0.05))
    gc = centroid(tongue) if tongue else M
    for i in tongue:
        p = base[i]
        base[i] = Vector((gc.x + (p.x - gc.x) * 0.8, gc.y + 0.004 + (p.y - gc.y) * 0.5, gc.z + (p.z - gc.z) * 0.6))
    for v in me.vertices:
        v.co = base[v.index]

    # ---- trọng số vùng da
    def jaw_w(p):
        below = _smooth((M.z + 0.002 - p.z) / 0.03)
        front = _smooth((face_front_y + 0.075 - p.y) / 0.05)
        lat = _smooth((0.09 - abs(p.x)) / 0.035)
        return below * front * lat

    def near(p, c, r):
        return _fall((p - c).length, r)

    def corner(s):
        return Vector((s * MW, M.y, mouth_mid_z(s * MW)))

    def side_w(p, s):
        return _smooth((p.x * s) / MW)

    def rot_about(p, c, axis, ang, push=1.0):
        return c + (Matrix.Rotation(ang, 3, axis) @ (p - c)) * push

    keys = {}

    def key(name):
        keys[name] = {}
        return keys[name]

    def add(d, i, delta):
        d[i] = d.get(i, Vector()) + delta

    # ---- mắt
    for nm, s in SIDES:
        E, R = eye[s]
        d = key(f"eyeBlink{nm}")
        for i in lids[s]:
            add(d, i, rot_about(base[i], E, "X", 1.0, 1.06) - base[i])
        d = key(f"eyeWide{nm}")
        for i in lids[s]:
            add(d, i, rot_about(base[i], E, "X", -0.2) - base[i])
        bc, _, _ = brow[s]
        for i in idx("brow", s):
            add(d, i, Vector((0, 0, 0.002)))
        d = key(f"eyeSquint{nm}")
        for i in lids[s]:
            add(d, i, rot_about(base[i], E, "X", 0.16) - base[i])
        below_eye = E + Vector((0, -0.004, -0.022))
        for i in skin:
            f = near(base[i], below_eye, 0.02)
            if f > 0:
                add(d, i, Vector((0, 0, 0.0025 * f)))
        look = {
            "Up": ("X", -0.26, -0.1),
            "Down": ("X", 0.26, 0.22),
            "In": ("Z", -0.3 * s, 0.0),
            "Out": ("Z", 0.3 * s, 0.0),
        }
        for dirn, (axis, ang, lid) in look.items():
            d = key(f"eyeLook{dirn}{nm}")
            for i in eyeball[s]:
                add(d, i, rot_about(base[i], E, axis, ang) - base[i])
            if lid:
                for i in lids[s]:
                    add(d, i, rot_about(base[i], E, "X", lid) - base[i])

    # ---- lông mày
    for nm, s in SIDES:
        bc, xin, xout = brow[s]
        d = key(f"browDown{nm}")
        for i in idx("brow", s):
            inner = 1 - (abs(base[i].x) - xin) / max(1e-4, xout - xin)
            add(d, i, Vector((0, 0.001, -0.0035 - 0.002 * inner)))
        for i in skin:
            f = near(base[i], bc, 0.02)
            if f > 0:
                add(d, i, Vector((0, 0, -0.0015 * f)))
        d = key(f"browOuterUp{nm}")
        for i in idx("brow", s):
            outer = (abs(base[i].x) - xin) / max(1e-4, xout - xin)
            add(d, i, Vector((0, 0, 0.0065 * (0.2 + 0.8 * outer))))
    d = key("browInnerUp")
    for nm, s in SIDES:
        bc, xin, xout = brow[s]
        for i in idx("brow", s):
            inner = 1 - (abs(base[i].x) - xin) / max(1e-4, xout - xin)
            add(d, i, Vector((0, 0, 0.0065 * (0.2 + 0.8 * inner))))
        for i in skin:
            f = near(base[i], Vector((s * (xin + 0.004), bc.y, bc.z + 0.006)), 0.02)
            if f > 0:
                add(d, i, Vector((0, 0, 0.0025 * f)))

    # ---- hàm
    T = Vector((0, 0.003, -0.016))
    d = key("jawOpen")
    for i in skin:
        w = jaw_w(base[i])
        if w > 0:
            add(d, i, T * w)
    for i in list(lower) + lip:
        add(d, i, T + Vector((0, -0.0015, 0)))
    for i in teeth:
        add(d, i, full[i] - base[i] + Vector((0, -0.0004, 0.0002)))
    for i in tongue:
        add(d, i, T * 0.6)
    for nm, vec in (("jawForward", Vector((0, -0.005, 0))), ("jawLeft", Vector((0.006, 0, 0))), ("jawRight", Vector((-0.006, 0, 0)))):
        d = key(nm)
        for i in skin:
            w = jaw_w(base[i])
            if w > 0:
                add(d, i, vec * w)
        for i in list(lower) + lip:
            add(d, i, vec)

    # ---- miệng
    mouth_all = mouth_ids + lip
    d = key("mouthClose")
    for i in list(lower) + lip:
        add(d, i, Vector((0, 0, 0.011)))
    for nm, sx, sz, dy, skin_dy in (("mouthFunnel", 0.72, 2.4, -0.004, -0.003), ("mouthPucker", 0.55, 1.3, -0.006, -0.004)):
        d = key(nm)
        for i in mouth_all:
            p = base[i]
            add(d, i, Vector((p.x * (sx - 1), dy, (p.z - M.z) * (sz - 1) if i in mouth_ids else 0)))
        for i in skin:
            f = near(base[i], M, 0.032)
            if f > 0:
                add(d, i, Vector((base[i].x * -0.15 * f, skin_dy * f, 0)))
    for nm, sx in (("mouthLeft", 1), ("mouthRight", -1)):
        d = key(nm)
        for i in mouth_all:
            add(d, i, Vector((0.006 * sx, 0, 0)))
        for i in skin:
            f = near(base[i], M, 0.03)
            if f > 0:
                add(d, i, Vector((0.004 * sx * f, 0, 0)))
    for nm, s in SIDES:
        C = corner(s)
        for kname, dec, sk in (
            ("mouthSmile", Vector((0.0028 * s, -0.0008, 0.0095)), Vector((0.002 * s, -0.002, 0.0055))),
            ("mouthFrown", Vector((0.0005 * s, 0, -0.0065)), Vector((0, 0, -0.0042))),
            ("mouthDimple", Vector((0.0025 * s, 0.001, 0)), Vector((0.001 * s, 0.0008, 0))),
            ("mouthStretch", Vector((0.0042 * s, 0, -0.001)), Vector((0.003 * s, 0, -0.0005))),
        ):
            d = key(kname + nm)
            for i in mouth_all:
                w = side_w(base[i], s) ** 1.5
                if w > 0:
                    add(d, i, dec * w)
            for i in skin:
                f = near(base[i], C, 0.03)
                if f > 0:
                    add(d, i, sk * f)
        d = key("mouthPress" + nm)
        for i in mouth_ids:
            w = side_w(base[i], s)
            if w > 0:
                add(d, i, Vector((0, 0, (mouth_mid_z(base[i].x) - base[i].z) * 0.6 * w)))
        for i in lip:
            add(d, i, Vector((0, -0.0006, 0.0006)) * max(0.0, side_w(base[i], s)))
        d = key("mouthLowerDown" + nm)
        for i in [j for j in list(lower) + lip if base[j].x * s > -0.004]:
            add(d, i, Vector((0, 0, -0.004)) * (0.4 + 0.6 * side_w(base[i], s)))
        for i in teeth:
            add(d, i, (full[i] - base[i]) * 0.25)
        d = key("mouthUpperUp" + nm)
        for i in [j for j in upper if base[j].x * s > -0.004]:
            add(d, i, Vector((0, 0, 0.003)) * (0.4 + 0.6 * side_w(base[i], s)))
        for i in skin:
            f = near(base[i], C + Vector((-s * 0.006, 0, 0.008)), 0.018)
            if f > 0:
                add(d, i, Vector((0, 0, 0.002 * f)))
        for i in teeth:
            add(d, i, (full[i] - base[i]) * 0.35)
    d = key("mouthRollLower")
    for i in lip:
        add(d, i, Vector((0, 0.0025, 0.0015)))
    for i in lower:
        add(d, i, Vector((0, 0, 0.0008)))
    d = key("mouthRollUpper")
    for i in upper:
        add(d, i, Vector((0, 0, -0.0008)))
    for i in skin:
        f = near(base[i], M + Vector((0, 0, 0.007)), 0.016)
        if f > 0:
            add(d, i, Vector((0, 0.001 * f, 0)))
    d = key("mouthShrugLower")
    for i in lip + list(lower):
        add(d, i, Vector((0, -0.0005, 0.003)))
    for i in skin:
        f = near(base[i], M + Vector((0, 0, -0.02)), 0.025)
        if f > 0:
            add(d, i, Vector((0, -0.001 * f, 0.003 * f)))
    d = key("mouthShrugUpper")
    for i in upper:
        add(d, i, Vector((0, 0, 0.0008)))
    for i in skin:
        f = near(base[i], M + Vector((0, 0, 0.01)), 0.018)
        if f > 0:
            add(d, i, Vector((0, 0, 0.0015 * f)))

    # ---- má, mũi, lưỡi
    d = key("cheekPuff")
    for _, s in SIDES:
        c = Vector((s * 0.047, M.y + 0.012, M.z + 0.012))
        for i in skin:
            f = near(base[i], c, 0.032)
            if f > 0:
                add(d, i, Vector((s * 0.0045, -0.004, 0)) * f)
    for nm, s in SIDES:
        E, _ = eye[s]
        d = key("cheekSquint" + nm)
        for i in skin:
            f = near(base[i], E + Vector((0.004 * s, -0.004, -0.024)), 0.02)
            if f > 0:
                add(d, i, Vector((0, -0.0006, 0.003)) * f)
        d = key("noseSneer" + nm)
        for i in nose:
            w = 0.35 + 0.65 * _smooth((base[i].x * s + 0.004) / 0.012)
            add(d, i, Vector((0, 0, 0.002 * w)))
        nc = centroid(nose) + Vector((s * 0.012, 0.004, -0.004))
        for i in skin:
            f = near(base[i], nc, 0.014)
            if f > 0:
                add(d, i, Vector((0, 0, 0.0018 * f)))
    d = key("tongueOut")
    for i in tongue:
        add(d, i, full[i] - base[i] + Vector((0, -0.011, -0.004)))
    for i in list(lower) + lip:
        add(d, i, T * 0.45)
    for i in skin:
        w = jaw_w(base[i])
        if w > 0:
            add(d, i, T * 0.45 * w)

    missing = [k for k in ARKIT_52 if k not in keys]
    assert not missing, f"thiếu blendshape: {missing}"
    ob.shape_key_add(name="Basis", from_mix=False)
    for name in ARKIT_52:
        sk = ob.shape_key_add(name=name, from_mix=False)
        for i, dv in keys[name].items():
            sk.data[i].co = base[i] + dv
    return ARKIT_52
