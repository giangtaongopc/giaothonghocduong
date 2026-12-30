// Từ điển Thoát Điểm Mù – nhóm 24 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại.":
    "A motorbike going up and a car going down the same curved basement ramp; the ceiling, walls and slope limit the view of the rest of the way.",
  "Trần thấp, vách và độ dốc của lối xuống tầng hầm che phần đường phía sau khúc cong. Xe máy đi lên và ô tô đi xuống chỉ thấy nhau khi đã gần. Giảm tốc trước góc dốc, đi đúng làn, nhìn gương cầu lồi và nhường lượt khi lối hẹp.":
    "The low ceiling, walls and slope of a basement ramp hide what is beyond the bend. A motorbike going up and a car going down see each other only when close. Slow down before the corner of the ramp, keep to your lane, look in the convex mirror and take turns when the way is narrow.",
  "Tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược.": "Speeding up a basement ramp into a bend without seeing an oncoming vehicle.",
  "Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "Slow down before a sharp corner or slope, keep to your lane, watch the convex mirror and signs and take turns when the way is narrow.",
  "Bạn từ tầng hầm đi lên và tăng tốc ngay trước khúc cong. Vách hầm che kín dốc phía bên phải nên bạn không biết có ô tô đang xuống. Xe chạy nhanh nên cua rộng, lấn qua vạch liền sang làn bên kia, đúng lúc ô tô vừa xuống hết dốc.":
    "You come up from the basement and speed up right before the bend. The wall completely hides the ramp on the right, so you do not know a car is coming down. You are going fast and swing wide, crossing the solid line into the other lane just as the car reaches the bottom of the ramp.",
  "Bạn giảm tốc trước khúc cong và nhìn gương cầu lồi ở góc vách. Trong gương có ô tô đang xuống dốc. Bạn dừng lại bên phải, trong làn của mình, chờ ô tô qua hẳn rồi mới đi chậm lên dốc.":
    "You slow down before the bend and look in the convex mirror at the corner of the wall. In it you see a car coming down the ramp. You stop on the right, inside your own lane, and wait until the car has passed completely before going slowly up.",
  "Bãi giữ xe tầng hầm là lối đi nội bộ của toà nhà: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi; nội quy bãi xe cũng phải tuân theo.":
    "A basement car park is a private way inside a building: whether the Law on Road Traffic Order and Safety applies still has to be checked; the car park's own rules must also be followed.",
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike going up and a car going down the same curved basement ramp; the ceiling, walls and slope limit the view of the rest of the way. The hazard here is a blocked view in a basement or car park: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Speeding up a basement ramp into a bend without seeing an oncoming vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy lên dốc và ô tô xuống dốc tầng hầm gặp nhau ở đoạn cong.": "A motorbike going up and a car going down a basement ramp meet at the bend.",
  "Dốc lên xuống bãi xe ngầm có cua gấp, tường cao và trần thấp.":
    "A ramp up and down to an underground car park with a sharp bend, high walls and a low ceiling.",
  "Xe máy đang lên; ô tô đang xuống; vách ngăn hoặc cột hầm.": "A motorbike going up; a car coming down; a partition wall or basement column.",
  "Giả định: Mật độ tăng vào giờ cao điểm ra vào bãi; xe chậm nhưng góc nhìn ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Heavier at peak entry and exit times; vehicles are slow but the view is short. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ, chiều đi, gương cầu và tín hiệu nội bộ nếu có.":
    "Signs that may fit: Speed limit signs, direction of travel, a convex mirror and internal signals if present.",
  "Hai xe có thể bị khuất sau đoạn cong; bám đúng làn, nhường theo tổ chức bãi xe, không cắt cua. Phương án an toàn đề xuất: Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "Two vehicles may be hidden beyond the bend; keep to your lane, give way as the car park is organised and do not cut the corner. Suggested safe approach: Slow down before a sharp corner or slope, keep to your lane, watch the convex mirror and signs and take turns when the way is narrow.",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi.":
    "A motorbike leaves a crowded parking row; the vehicles on both sides or a basement column hide a car driving along the aisle.",
  "Xe đỗ hai bên và cột hầm che ô tô đang chạy dọc lối đi chung. Xe máy lao ra từ hàng đỗ thì tài xế ô tô không thấy, và người đi xe máy cũng không thấy ô tô. Dừng ở đầu hàng đỗ, nhìn hai phía lối đi, báo hiệu rồi nhường xe đang chạy trong lối.":
    "Parked vehicles on both sides and a basement column hide a car driving along the shared aisle. If a motorbike rushes out of the parking row, the car driver cannot see it and the rider cannot see the car. Stop at the end of the row, look both ways along the aisle, signal and give way to vehicles moving in it.",
  "Xe máy lao khỏi hàng đỗ vào lối đi chung.": "A motorbike rushing out of a parking row into the shared aisle.",
  "Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "Look both ways along the aisle before joining, signal your direction and give way to vehicles already in the shared aisle.",
  "Bạn lấy xe trong bãi giữ xe tầng hầm rồi rồ ga ra ngay, không dừng, không xi nhan. Xe van và cột hầm bên trái che chiếc ô tô đang chạy dọc lối đi chung. Bạn vừa ló đầu xe ra thì ô tô đã tới sát.":
    "You collect your motorbike in the basement car park and accelerate straight out without stopping or signalling. A van and a basement column on the left hide a car driving along the shared aisle. Just as your front wheel comes out, the car is right beside you.",
  "Bạn đi chậm ra đầu hàng đỗ, xi nhan phải và dừng khi đầu xe chưa ra khỏi ô đỗ. Bạn nhìn sang trái, thấy ô tô đang tới nên nhường. Ô tô qua rồi, bạn nhìn lại hai phía, thấy trống mới nhập vào lối đi chung.":
    "You go slowly to the end of the parking row, signal right and stop before your front comes out of the space. You look left, see a car coming and give way. When it has passed you look both ways again and join the shared aisle only when it is clear.",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lao khỏi hàng đỗ vào lối đi chung. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike leaves a crowded parking row; the vehicles on both sides or a basement column hide a car driving along the aisle. The hazard here is a blocked view in a basement or car park: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike rushing out of a parking row into the shared aisle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy rời dãy đỗ bị xe hai bên/cột hầm che ô tô trên lối chung.":
    "A motorbike leaving a parking row; a car in the shared aisle hidden by neighbouring vehicles or a column.",
  "Bãi xe tầng hầm có nhiều hàng đỗ và đường chạy ngang.": "A basement car park with many parking rows and a cross aisle.",
  "Xe máy từ ô đỗ; hai ô tô đỗ kế bên; ô tô đi trên lối chung.": "A motorbike from a parking space; two cars parked next to it; a car in the shared aisle.",
  "Giả định: Thấp tới trung bình, xe có thể xuất hiện bất chợt sau cột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light to medium; vehicles may suddenly appear from behind a column. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển dừng/nhường nội bộ bãi xe và mũi tên một chiều nếu có.":
    "Signs that may fit: The car park's own stop or give way signs and one-way arrows if present.",
  "Đầu xe máy chỉ nhô ra khi quan sát đủ, không lao khỏi vị trí đỗ; chú ý các xe khác cũng lùi hoặc rẽ. Phương án an toàn đề xuất: Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "Let the front of the motorbike come out only when you can see enough; do not rush out of the parking space, and remember that other vehicles may also reverse or turn. Suggested safe approach: Look both ways along the aisle before joining, signal your direction and give way to vehicles already in the shared aisle.",
  "Xe máy đang ôm khúc cong trong tầng hầm sát tim đường, ô tô đỏ từ dốc đi xuống ở chiều ngược lại đã tới gần.":
    "A motorbike takes a bend in a basement close to the centre line; an oncoming red car coming down the ramp is already near.",
  "Khúc cong dưới hầm che khuất, thấy ô tô xuống dốc thì đã quá gần.":
    "The basement bend hides the car; when you see it coming down the ramp it is already too close.",
  "Xe máy sắp ra khỏi chỗ để xe trong tầng hầm, ô tô đỏ trên lối đi chung bị xe van trắng và cột che khuất.":
    "A motorbike is about to leave its parking space in a basement; a red car in the shared aisle is hidden by a white van and a column.",
  "Xe van và cột nhà che mất ô tô đang chạy tới trên lối đi chung.": "The van and a building column hide a car coming along the shared aisle.",
};
export default dict;
