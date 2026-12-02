"""Retarget thư viện clip CC0 – KayKit Character Animations (Kay Lousberg) và Quaternius Universal Animation Library –
sang bộ xương 26 xương của nhân vật học sinh (build_students.py), trong Blender, không đổi ngoại hình.
Nguồn + giấy phép + sha256: art-src/vendor/kaykit/SOURCE.md, art-src/vendor/quaternius/SOURCE.md.

Cách làm (theo hướng xương, có hiệu chỉnh tư thế nghỉ):
  với mỗi cặp xương (nguồn s → đích t), mỗi khung hình f:
      A    = phép quay nhỏ nhất đưa hướng xương đích lúc nghỉ về hướng xương nguồn lúc nghỉ (chữ A → chữ T)
      Rt(f) = Rs(f) · Rs0⁻¹ · A · Rt0         (toạ độ thế giới)
  ⇒ hướng xương đích luôn trùng hướng xương nguồn; xoắn quanh trục xương đi theo nguồn.
  Hông: độ dời so với lúc nghỉ × tỉ lệ chiều dài chân (đích / nguồn) để chân vẫn chạm đất.
Xương không có cặp (shoulder_*, socket_*, neck với KayKit) giữ nguyên tư thế nghỉ cục bộ.
Bám đất từng khung: điểm thấp nhất (socket_foot_*, đầu gối) luôn ở z = 0.
"""
import os
import re

import bpy
from mathutils import Matrix, Quaternion, Vector

UPPER = ("spine", "chest", "neck", "head")
KNEE_R = 0.035  # bán kính đầu gối (lưới ống quần) – để gối không lún xuống đất khi quỳ
VENDOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vendor")

_MAP_LIMBS = lambda up, lo, hand, th, sh, ft, l, r: {  # noqa: E731
    f"{up}{l}": "upperarm_L", f"{lo}{l}": "forearm_L", f"{hand}{l}": "hand_L",
    f"{up}{r}": "upperarm_R", f"{lo}{r}": "forearm_R", f"{hand}{r}": "hand_R",
    f"{th}{l}": "thigh_L", f"{sh}{l}": "shin_L", f"{ft}{l}": "foot_L",
    f"{th}{r}": "thigh_R", f"{sh}{r}": "shin_R", f"{ft}{r}": "foot_R",
}

# Mỗi nguồn: thư mục vendor, bảng ghép xương (nguồn → học sinh), xương hông + xương đùi/bàn chân trái (để đo tỉ lệ chân)
SOURCES = {
    # KayKit Character Animations 1.1 – Kay Lousberg – CC0 (vendor/kaykit/SOURCE.md)
    "kaykit": {
        "dir": "kaykit",
        "map": {"hips": "hips", "spine": "spine", "chest": "chest", "head": "head",
                **_MAP_LIMBS("upperarm", "lowerarm", "hand", "upperleg", "lowerleg", "foot", ".l", ".r")},
        "hips": "hips", "thigh": "upperleg.l", "foot": "foot.l",
    },
    # Quaternius Universal Animation Library (Standard) – CC0 (vendor/quaternius/SOURCE.md)
    "ual1": {
        "dir": "quaternius",
        "map": {"pelvis": "hips", "spine_01": "spine", "spine_03": "chest", "neck_01": "neck", "Head": "head",
                **_MAP_LIMBS("upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "_l", "_r")},
        "hips": "pelvis", "thigh": "thigh_l", "foot": "foot_l",
    },
}

# (tên clip trong game, nguồn, tệp, clip nguồn, lặp?[, tuỳ chọn]) – các hành động còn thiếu cho game an toàn giao thông.
# Tuỳ chọn "bend": giảm góc cúi của thân trên (spine/chest/neck/head) – đầu chibi to, cúi đủ góc của người lớn sẽ chạm đất.
# Không lấy KayKit Running_Strafe_*: thân xoay ~85° (chạy nghiêng), không phải bước ngang.
LIBRARY = [
    ("WalkBack", "kaykit", "Rig_Medium_MovementAdvanced.glb", "Walking_Backwards", True),
    ("Crouch", "kaykit", "Rig_Medium_MovementAdvanced.glb", "Crouching", True),
    ("DodgeBack", "kaykit", "Rig_Medium_MovementAdvanced.glb", "Dodge_Backward", False),
    ("IdleAlt", "kaykit", "Rig_Medium_General.glb", "Idle_B", True),
    ("PickUp", "kaykit", "Rig_Medium_General.glb", "PickUp", False),
    ("Interact", "kaykit", "Rig_Medium_General.glb", "Interact", False),
    ("UseItem", "kaykit", "Rig_Medium_General.glb", "Use_Item", False),
    ("SitDown", "kaykit", "Rig_Medium_Simulation.glb", "Sit_Chair_Down", False),
    ("SitIdle", "kaykit", "Rig_Medium_Simulation.glb", "Sit_Chair_Idle", True),
    ("StandUp", "kaykit", "Rig_Medium_Simulation.glb", "Sit_Chair_StandUp", False),
    ("Cheer", "kaykit", "Rig_Medium_Simulation.glb", "Cheering", False),
    ("Hold", "kaykit", "Rig_Medium_Tools.glb", "Holding_A", True),
    ("DriveCar", "ual1", "UAL1_Standard_selected.glb", "Driving_Loop", True),
    ("SitTalk", "ual1", "UAL1_Standard_selected.glb", "Sitting_Talking_Loop", True),
    ("TalkIdle", "ual1", "UAL1_Standard_selected.glb", "Idle_Talking_Loop", True),
    ("KneelCheck", "ual1", "UAL1_Standard_selected.glb", "Fixing_Kneeling", True, {"bend": 0.45}),
    ("CrouchIdle", "ual1", "UAL1_Standard_selected.glb", "Crouch_Idle_Loop", True, {"bend": 0.5}),
    ("Jog", "ual1", "UAL1_Standard_selected.glb", "Jog_Fwd_Loop", True),
]


def _rot(m):
    return m.to_3x3().normalized().to_quaternion()


def _dir(mw, bone):
    return (mw @ bone.tail_local - mw @ bone.head_local).normalized()


def _import(path):
    before_obj = set(bpy.data.objects)
    before_act = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=path)
    objs = [o for o in bpy.data.objects if o not in before_obj]
    # tên clip trùng lần nhập trước bị thêm hậu tố ".001" → bỏ hậu tố
    acts = {re.sub(r"\.\d{3}$", "", a.name): a for a in bpy.data.actions if a not in before_act}
    arm = next(o for o in objs if o.type == "ARMATURE")
    return arm, objs, acts


def _cleanup(objs, acts):
    for o in objs:
        data = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if data is not None and data.users == 0:
            if isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
            elif isinstance(data, bpy.types.Armature):
                bpy.data.armatures.remove(data)
    for a in acts.values():
        bpy.data.actions.remove(a)


def add_library_clips(rig, names=None):
    """Thêm clip thư viện vào rig (NLA track mỗi clip). Trả về danh sách tên clip đã thêm."""
    scn = bpy.context.scene
    added = []
    made = []
    tgt_pbs = rig.pose.bones
    tmw = rig.matrix_world.copy()
    order = [b.name for b in rig.data.bones]  # cha trước con (thứ tự tạo trong build_students)
    deform = [pb for pb in tgt_pbs if pb.bone.use_deform or pb.name == "root"]
    for tr in rig.animation_data.nla_tracks:
        tr.mute = True
    by_file = {}
    for clip, key, f, src, loop, *opt in LIBRARY:
        if names is None or clip in names:
            by_file.setdefault((key, f), []).append((clip, src, loop, opt[0] if opt else {}))
    for (key, fname), clips in by_file.items():
        S = SOURCES[key]
        BONE_MAP = S["map"]
        src_arm, objs, acts = _import(os.path.join(VENDOR, S["dir"], fname))
        smw = src_arm.matrix_world.copy()
        sb = src_arm.data.bones
        tb = rig.data.bones
        if src_arm.animation_data is None:
            src_arm.animation_data_create()
        for tr in src_arm.animation_data.nla_tracks:
            tr.mute = True
        # hiệu chỉnh tư thế nghỉ + tỉ lệ chân
        corr = {}
        for s, t in BONE_MAP.items():
            ds, dt = _dir(smw, sb[s]), _dir(tmw, tb[t])
            corr[s] = dt.rotation_difference(ds)  # A: dt → ds
        s_leg = (smw @ sb[S["thigh"]].head_local).z - (smw @ sb[S["foot"]].head_local).z
        t_leg = (tmw @ tb["thigh_L"].head_local).z - (tmw @ tb["foot_L"].head_local).z
        ratio = t_leg / s_leg
        s_hips0 = smw @ sb[S["hips"]].head_local
        t_hips0 = tmw @ tb["hips"].head_local
        for clip, src_name, loop, opt in clips:
            bend = opt.get("bend", 1.0)
            sact = acts[src_name]
            src_arm.animation_data.action = sact
            f0, f1 = int(sact.frame_range[0]), int(sact.frame_range[1])
            act = bpy.data.actions.new("rt_" + clip)
            made.append((act, clip))
            act.use_fake_user = True
            rig.animation_data.action = act
            for k, fr in enumerate(range(f0, f1 + 1)):
                scn.frame_set(fr)
                spb = src_arm.pose.bones
                for pb in tgt_pbs:  # về tư thế nghỉ trước khi đặt
                    pb.rotation_quaternion = Quaternion()
                    pb.location = Vector()
                bpy.context.view_layer.update()
                inv_map = {t: s for s, t in BONE_MAP.items()}
                for name in order:
                    s = inv_map.get(name)
                    if not s:
                        continue
                    pb = tgt_pbs[name]
                    Rs = _rot(smw @ spb[s].matrix)
                    Rs0 = _rot(smw @ sb[s].matrix_local)
                    Rt0 = _rot(tmw @ tb[name].matrix_local)
                    D = Rs @ Rs0.inverted() @ corr[s]
                    if bend < 1.0 and name in UPPER:
                        D = Quaternion().slerp(D, bend)
                    Rt = D @ Rt0
                    cur = tmw @ pb.matrix
                    head = cur.translation.copy()
                    if name == "hips":
                        sh = (smw @ spb[S["hips"]].matrix).translation
                        head = t_hips0 + (sh - s_hips0) * ratio
                    world = Matrix.LocRotScale(head, Rt, Vector((1, 1, 1)))
                    pb.matrix = tmw.inverted() @ world
                    bpy.context.view_layer.update()
                # bám đất: hạ/nâng hông để điểm thấp nhất (bàn chân, hoặc đầu gối khi quỳ) chạm mặt đất
                # (chân chibi ngắn hơn nguồn – ngồi ghế không treo chân, quỳ không lún gối)
                z = lambda b: (tmw @ tgt_pbs[b].matrix).translation.z  # noqa: E731
                low = min(z("socket_foot_L"), z("socket_foot_R"), z("shin_L") - KNEE_R, z("shin_R") - KNEE_R)
                hp = tgt_pbs["hips"]
                m = tmw @ hp.matrix
                m.translation.z -= low
                hp.matrix = tmw.inverted() @ m
                bpy.context.view_layer.update()
                for pb in deform:
                    pb.keyframe_insert("rotation_quaternion", frame=k)
                    if pb.name == "hips":
                        pb.keyframe_insert("location", frame=k)
            if loop:  # khung cuối = khung đầu để lặp không giật
                for fc in act.fcurves:
                    kp = fc.keyframe_points
                    if len(kp) > 1:
                        kp[-1].co.y = kp[0].co.y
            track = rig.animation_data.nla_tracks.new()
            track.name = clip
            track.strips.new(clip, 0, act)
            rig.animation_data.action = None
            added.append(clip)
        src_arm.animation_data.action = None
        _cleanup(objs, acts)
    for act, clip in made:  # đặt tên sau khi đã xoá clip nguồn trùng tên (vd. PickUp, Interact)
        act.name = clip
    for tr in rig.animation_data.nla_tracks:
        tr.mute = False
    for pb in tgt_pbs:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()
    return added
