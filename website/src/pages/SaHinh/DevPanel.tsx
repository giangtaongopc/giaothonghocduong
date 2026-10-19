// Bảng chỉnh thông số trực tiếp (đặc tả nâng cấp mục 2) – CHỈ tải khi mở trang với ?dev=1 (React.lazy), không nằm trong
// bản chính thức. Sửa thẳng vào PHYSICS / TILT đang dùng → lượt đang chạy đổi cảm giác ngay; tải lại trang là về mặc định.
import { useEffect } from "react";
import { Leva, useControls } from "leva";
import { PHYSICS, TILT } from "@/game/sahinh/config";

export default function DevPanel() {
  const motion = useControls("Chuyển động", {
    maxLean: { value: PHYSICS.maxLean, min: 0.2, max: 0.9, step: 0.01, label: "nghiêng tối đa (rad)" },
    leanFadeSpeed: { value: PHYSICS.leanFadeSpeed, min: 1, max: 8, step: 0.1, label: "giảm nhạy theo tốc độ" },
    turnGain: { value: PHYSICS.turnGain, min: 0.4, max: 2, step: 0.05, label: "hệ số rẽ" },
    leanStiffness: { value: PHYSICS.leanStiffness, min: 5, max: 80, step: 1, label: "độ cứng nghiêng" },
    leanDamping: { value: PHYSICS.leanDamping, min: 0.3, max: 2, step: 0.05, label: "giảm chấn" },
    maxSpeed: { value: PHYSICS.maxSpeed, min: 2, max: 8, step: 0.1, label: "tốc độ tối đa (m/s)" },
    cruiseGain: { value: PHYSICS.cruiseGain, min: 0.3, max: 4, step: 0.1, label: "bám nấc ga" },
  });
  const balance = useControls("Thăng bằng", {
    stableSpeed: { value: PHYSICS.stableSpeed, min: 0.5, max: 3, step: 0.05, label: "tốc độ vững (m/s)" },
    slowRisk: { value: PHYSICS.slowRisk, min: 0, max: 3, step: 0.05, label: "chòng chành khi chậm" },
    leanRisk: { value: PHYSICS.leanRisk, min: 0, max: 3, step: 0.05, label: "nghiêng nhiều khi chậm" },
    recover: { value: PHYSICS.recover, min: 0.1, max: 2, step: 0.05, label: "tự hồi" },
    footDownAt: { value: PHYSICS.footDownAt, min: 0.3, max: 0.95, step: 0.01, label: "ngưỡng chạm chân" },
  });
  const tilt = useControls("Nghiêng điện thoại", {
    androidFull: { value: TILT.android.fullDeg, min: 10, max: 45, step: 1, label: "Android: độ để lái hết cỡ" },
    androidDead: { value: TILT.android.deadDeg, min: 0, max: 8, step: 0.5, label: "Android: vùng chết" },
    iosFull: { value: TILT.ios.fullDeg, min: 10, max: 45, step: 1, label: "iOS: độ để lái hết cỡ" },
    iosDead: { value: TILT.ios.deadDeg, min: 0, max: 8, step: 0.5, label: "iOS: vùng chết" },
  });

  useEffect(() => {
    Object.assign(PHYSICS, motion, balance);
    TILT.android.fullDeg = tilt.androidFull;
    TILT.android.deadDeg = tilt.androidDead;
    TILT.ios.fullDeg = tilt.iosFull;
    TILT.ios.deadDeg = tilt.iosDead;
  }, [motion, balance, tilt]);

  // nằm gọn góc dưới bên trái – không che nút góc nhìn / âm thanh / tạm dừng
  return (
    <div className="absolute bottom-14 left-2 z-20 max-h-[70vh] w-80 overflow-auto">
      <Leva fill collapsed titleBar={{ title: "Thông số (thử nghiệm)" }} />
    </div>
  );
}
