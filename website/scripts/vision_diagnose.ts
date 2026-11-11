// 6 ĐIỂM THỬ CÓ ĐÁP ÁN (sửa lỗi mô hình vùng mù – Việc 1): xe container, cấu hình (a), in kết quả + lý do chi tiết.
//   npm run vision:diagnose
import { buildScene } from "../src/game/vision/scene";
import { diagnosePoint } from "../src/game/vision/diagnose";
import { VISION_VEHICLES } from "../src/game/vision/specs";
import { CONTAINER_TEST_POINTS } from "../src/game/vision/testPoints";

const spec = VISION_VEHICLES.container;
const sc = buildScene(spec);
let ok = 0;
for (const t of CONTAINER_TEST_POINTS(spec)) {
  const r = diagnosePoint(sc, t.label, t.u, t.v, t.person, "a");
  const pass = r.seen === t.expectSeen;
  if (pass) ok++;
  console.log(
    `\n${pass ? "ĐÚNG" : "SAI "} ${t.id} ${t.label} @(u=${t.u.toFixed(2)}, v=${t.v.toFixed(2)}) – cần ${t.expectSeen ? "THẤY" : "KHÔNG THẤY"}, mô hình: ${r.seen ? "THẤY" : "KHÔNG THẤY"} (${r.via.join(", ") || "không kênh nào"})`,
  );
  for (const l of r.lines) console.log(l);
}
console.log(`\n${ok}/${CONTAINER_TEST_POINTS(spec).length} điểm đúng đáp án`);
