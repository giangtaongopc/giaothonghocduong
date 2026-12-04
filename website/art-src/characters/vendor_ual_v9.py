# GameStudio V9.0 – tách bộ xương 65 xương + các clip cần dùng từ Quaternius Universal Animation Library (Standard, CC0)
# thành tệp nhỏ trong repo: art-src/vendor/quaternius/UAL1_Standard_v9.glb (không giữ lưới Mannequin).
#
# Chạy (Blender 4.5 LTS):
#   blender -b --factory-startup --python website/art-src/characters/vendor_ual_v9.py -- <đường-dẫn-UAL1_Standard.glb>
# Tệp gốc: kill-game-3d/Universal Animation Library[Standard]/.../Unreal-Godot/UAL1_Standard.glb (không đưa vào git) –
# sha256 ghi trong art-src/vendor/quaternius/SOURCE.md.
import os
import sys

import bpy

KEEP = [
    "A_TPose",
    "Idle_Loop",
    "Idle_Talking_Loop",
    "Walk_Loop",
    "Jog_Fwd_Loop",
    "Sprint_Loop",
    "Driving_Loop",
    "Sitting_Enter",
    "Sitting_Idle_Loop",
    "Sitting_Exit",
    "Interact",
    "PickUp_Table",
    "Crouch_Idle_Loop",
    "Push_Loop",
]

src = sys.argv[sys.argv.index("--") + 1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vendor", "quaternius", "UAL1_Standard_v9.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
for o in list(bpy.data.objects):
    if o is not arm:
        bpy.data.objects.remove(o, do_unlink=True)
for a in list(bpy.data.actions):
    if a.name not in KEEP:
        bpy.data.actions.remove(a)
missing = [k for k in KEEP if k not in bpy.data.actions]
assert not missing, f"thiếu clip: {missing}"
if arm.animation_data is None:
    arm.animation_data_create()
for tr in list(arm.animation_data.nla_tracks):
    arm.animation_data.nla_tracks.remove(tr)
arm.animation_data.action = None
for name in KEEP:
    tr = arm.animation_data.nla_tracks.new()
    tr.name = name
    tr.strips.new(name, 0, bpy.data.actions[name])
arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", use_selection=True, export_animations=True, export_animation_mode="NLA_TRACKS",
    export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=False,
)
print("VENDOR", out, len(KEEP), "clip")
