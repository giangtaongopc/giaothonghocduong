"""Retarget clip KayKit Character Animations (CC0, Kay Lousberg – xem art-src/vendor/kaykit/SOURCE.md) sang bộ xương
26 xương của nhân vật học sinh (build_students.py), trong Blender, không đổi ngoại hình.

Cách làm (theo hướng xương, có hiệu chỉnh tư thế nghỉ):
  với mỗi cặp xương (nguồn s → đích t), mỗi khung hình f:
      A    = phép quay nhỏ nhất đưa hướng xương đích lúc nghỉ về hướng xương nguồn lúc nghỉ (chữ A → chữ T)
      Rt(f) = Rs(f) · Rs0⁻¹ · A · Rt0         (toạ độ thế giới)
  ⇒ hướng xương đích luôn trùng hướng xương nguồn; xoắn quanh trục xương đi theo nguồn.
  Hông: độ dời so với lúc nghỉ × tỉ lệ chiều dài chân (đích / nguồn) để chân vẫn chạm đất.
Xương không có cặp (neck, shoulder_*, socket_*) giữ nguyên tư thế nghỉ cục bộ.
Bám đất từng khung: bàn chân thấp nhất (socket_foot_*) luôn ở z = 0.
"""
import os
import re

import bpy
from mathutils import Matrix, Quaternion, Vector

VENDOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vendor", "kaykit")

# KayKit Rig_Medium → bộ xương học sinh
BONE_MAP = {
    "hips": "hips",
    "spine": "spine",
    "chest": "chest",
    "head": "head",
    "upperarm.l": "upperarm_L",
    "lowerarm.l": "forearm_L",
    "hand.l": "hand_L",
    "upperarm.r": "upperarm_R",
    "lowerarm.r": "forearm_R",
    "hand.r": "hand_R",
    "upperleg.l": "thigh_L",
    "lowerleg.l": "shin_L",
    "foot.l": "foot_L",
    "upperleg.r": "thigh_R",
    "lowerleg.r": "shin_R",
    "foot.r": "foot_R",
}

# (tên clip trong game, tệp KayKit, clip KayKit, lặp?) – chọn các hành động còn thiếu cho game an toàn giao thông.
# Không lấy Running_Strafe_*: thân xoay ~85° (chạy nghiêng), không phải bước ngang.
LIBRARY = [
    ("WalkBack", "Rig_Medium_MovementAdvanced.glb", "Walking_Backwards", True),
    ("Crouch", "Rig_Medium_MovementAdvanced.glb", "Crouching", True),
    ("DodgeBack", "Rig_Medium_MovementAdvanced.glb", "Dodge_Backward", False),
    ("IdleAlt", "Rig_Medium_General.glb", "Idle_B", True),
    ("PickUp", "Rig_Medium_General.glb", "PickUp", False),
    ("Interact", "Rig_Medium_General.glb", "Interact", False),
    ("UseItem", "Rig_Medium_General.glb", "Use_Item", False),
    ("SitDown", "Rig_Medium_Simulation.glb", "Sit_Chair_Down", False),
    ("SitIdle", "Rig_Medium_Simulation.glb", "Sit_Chair_Idle", True),
    ("StandUp", "Rig_Medium_Simulation.glb", "Sit_Chair_StandUp", False),
    ("Cheer", "Rig_Medium_Simulation.glb", "Cheering", False),
    ("Hold", "Rig_Medium_Tools.glb", "Holding_A", True),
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


def add_kaykit_clips(rig, names=None):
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
    for clip, f, src, loop in LIBRARY:
        if names is None or clip in names:
            by_file.setdefault(f, []).append((clip, src, loop))
    for fname, clips in by_file.items():
        src_arm, objs, acts = _import(os.path.join(VENDOR, fname))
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
        s_leg = (smw @ sb["upperleg.l"].head_local).z - (smw @ sb["foot.l"].head_local).z
        t_leg = (tmw @ tb["thigh_L"].head_local).z - (tmw @ tb["foot_L"].head_local).z
        ratio = t_leg / s_leg
        s_hips0 = smw @ sb["hips"].head_local
        t_hips0 = tmw @ tb["hips"].head_local
        for clip, src_name, loop in clips:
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
                    Rt = Rs @ Rs0.inverted() @ corr[s] @ Rt0
                    cur = tmw @ pb.matrix
                    head = cur.translation.copy()
                    if name == "hips":
                        sh = (smw @ spb["hips"].matrix).translation
                        head = t_hips0 + (sh - s_hips0) * ratio
                    world = Matrix.LocRotScale(head, Rt, Vector((1, 1, 1)))
                    pb.matrix = tmw.inverted() @ world
                    bpy.context.view_layer.update()
                # bám đất: hạ/nâng hông để bàn chân thấp nhất chạm mặt đất (chân chibi ngắn hơn nguồn – ngồi ghế không treo chân)
                low = min((tmw @ tgt_pbs[b].matrix).translation.z for b in ("socket_foot_L", "socket_foot_R"))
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
