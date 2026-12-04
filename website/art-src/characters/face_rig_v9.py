# GameStudio V9.2 – gắn 52 blendshape ARKit vào lưới đầu đã gộp.
#
# head_v9.build_face() tính độ dời theo TỪNG BỘ PHẬN (da, nhãn cầu, mi, mày, khoang miệng, răng, lưỡi) với chỉ số đỉnh cục bộ;
# ở đây đổi (bộ phận, chỉ số cục bộ) → chỉ số đỉnh sau khi gộp nhờ nhóm "part:<tên>" mà build_v9_student.finish() gắn
# (gộp lưới giữ nguyên thứ tự đỉnh trong mỗi bộ phận). Tên blendshape đúng chuẩn ARKit – cùng tên TalkingHead (MIT,
# Mika Suominen) dùng → Facial Animation Engine (website/src/gamestudioV2/v9/face/) điều khiển trực tiếp.
from head_v9 import ARKIT_52


def add_arkit_shape_keys(ob, keys):
    me = ob.data
    groups = {g.index: g.name[5:] for g in ob.vertex_groups if g.name.startswith("part:")}
    members = {}
    for v in me.vertices:
        for g in v.groups:
            if g.group in groups:
                members.setdefault(groups[g.group], []).append(v.index)
                break
    for lst in members.values():
        lst.sort()
    ob.shape_key_add(name="Basis", from_mix=False)
    for name in ARKIT_52:
        sk = ob.shape_key_add(name=name, from_mix=False)
        for (part, i), d in keys.get(name, {}).items():
            idx = members[part][i]
            sk.data[idx].co = me.vertices[idx].co + d
    return ARKIT_52
