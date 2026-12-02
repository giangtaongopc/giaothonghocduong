# Kích thước dùng chung giữa xe (build_vehicles.py) và clip người lái (build_students.py) – GameStudio V2 V8.8 ART-02/03.
# Hệ Blender: Z lên, đầu xe hướng −Y (giống nhân vật), mét, trong KHÔNG GIAN MÔ HÌNH nhân vật (cao 1,29 m, chưa nhân tỉ lệ game).
# Xe được tỉ lệ theo dáng chibi (chân 0,53 m) nên nhỏ hơn xe thật cùng chiều cao người – đây là thông số thiết kế, không phải số đo xe.

WHEEL_R = 0.22
FRONT_AXLE = (0.0, -0.40, 0.22)
REAR_AXLE = (0.0, 0.36, 0.22)
BB = (0.0, 0.02, 0.20)            # trục giữa (giò đạp)
CRANK = 0.105                      # chiều dài đùi đĩa
PEDAL_X = 0.11                     # bàn đạp lệch trái/phải
SEAT = (0.0, 0.165, 0.50)          # mặt yên
GRIP_L = (0.19, -0.19, 0.665)      # tay nắm trái (+X = bên trái người lái)
GRIP_R = (-0.19, -0.19, 0.665)
HEAD_TOP = (0.0, -0.265, 0.585)    # trục lái (ống cổ) – trên
HEAD_BOTTOM = (0.0, -0.31, 0.43)   # trục lái – dưới
KICKSTAND_HINGE = (0.055, 0.12, 0.19)
KICKSTAND_FOOT = (0.13, 0.2, 0.004)

# tư thế chống chân: xe + người nghiêng về bên trái (+X) quanh trục dọc xe trên mặt đất
FOOTDOWN_LEAN_DEG = 10.0
FOOTDOWN_ANKLE_L = (0.245, 0.0, 0.11)   # mắt cá trái khi chạm đất (kiễng mũi)

# dắt xe: xe ở bên phải người (−X), tay phải nắm tay nắm TRÁI của xe
WALK_HAND_R = (-0.27, -0.13, GRIP_L[2])
WALK_BIKE_OFFSET = (WALK_HAND_R[0] - GRIP_L[0], WALK_HAND_R[1] - GRIP_L[1], 0.0)


def pedal_pos(theta, side):
    """Vị trí trục bàn đạp theo góc đùi đĩa theta (0 = bàn đạp trái ở đỉnh, tăng = quay tới trước). side: +1 trái, −1 phải."""
    import math
    t = theta if side > 0 else theta + math.pi
    return (PEDAL_X * side, BB[1] - CRANK * math.sin(t), BB[2] + CRANK * math.cos(t))
