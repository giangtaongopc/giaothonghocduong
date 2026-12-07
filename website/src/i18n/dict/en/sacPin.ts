// Từ điển Sạc pin an toàn (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Khuyến cáo người dân các kỹ năng phòng, chống cháy, nổ khi sạc xe điện":
    "Advice to the public on fire and explosion prevention skills when charging electric vehicles",
  "Cục Cảnh sát Phòng cháy, chữa cháy và cứu nạn, cứu hộ – Cổng thông tin điện tử Bộ Công an":
    "Fire Prevention, Firefighting and Rescue Police Department – Ministry of Public Security web portal",
  "Giờ sạc": "Charging time",
  "Đồng hồ chỉ 19:30, bố mẹ đang ở nhà, mọi người còn thức.": "The clock says 19:30; parents are home and everyone is awake.",
  "Đồng hồ chỉ 23:30, cả nhà đã đi ngủ mà xe vẫn cắm sạc tới sáng.":
    "The clock says 23:30; everyone has gone to bed but the bike stays plugged in until morning.",
  "Sạc lúc có người lớn thức để kịp phát hiện sự cố. Rút sạc trước khi đi ngủ hoặc ra khỏi nhà – không sạc qua đêm.":
    "Charge while an adult is awake so problems are spotted in time. Unplug before going to bed or leaving home – never charge overnight.",
  "ngừng sạc điện trước khi ra khỏi nhà hoặc đi ngủ, tuyệt đối không sạc qua đêm và không có người lớn ở nhà.":
    "stop charging before leaving home or going to bed; absolutely do not charge overnight or when no adult is at home.",
  "Đồ quanh xe": "Things around the bike",
  "Quanh xe để trống, không có đồ dễ cháy.": "The area around the bike is clear, with nothing flammable.",
  "Thùng các-tông, chăn cũ chất sát bên xe đang sạc.": "Cardboard boxes and old blankets are piled right next to the charging bike.",
  "Pin, bộ sạc nóng lên khi sạc. Để đồ dễ cháy sát bên, chỉ một tia lửa là cháy lan.":
    "The battery and charger heat up while charging. With flammable things nearby, a single spark can spread fire.",
  "Khi sạc điện không để xe, ắc quy, pin, bộ sạc bên trên hoặc gần các vật dụng, hàng hóa dễ cháy, nổ gần nguồn lửa, nguồn nhiệt, thiết bị sinh lửa sinh nhiệt.":
    "When charging, do not place the vehicle, battery or charger on or near flammable or explosive items or goods, near sources of fire or heat, or devices that produce fire or heat.",
  Pin: "Battery",
  "Vỏ pin phẳng, không nứt.": "The battery case is flat and not cracked.",
  "Vỏ pin phồng lên, có vết nứt.": "The battery case is swollen and cracked.",
  "Pin phồng, nứt là dấu hiệu hỏng – không sạc nữa, nhờ người lớn mang đi thay pin mới.":
    "A swollen or cracked battery is damaged – stop charging it and ask an adult to replace it.",
  "khi ắc quy, pin có dấu hiệu phù, nứt… cần thay thế ắc quy, pin mới.":
    "when a battery shows signs of swelling, cracking… it must be replaced with a new one.",
  "Bộ sạc": "Charger",
  "Bộ sạc đi theo xe, đúng loại của hãng.": "The charger came with the bike and is the maker's own type.",
  "Bộ sạc cũ hỏng, nhà mua tạm một cái ngoài chợ, không rõ có hợp với xe không.":
    "The old charger broke, so the family bought one at the market – no one knows if it suits the bike.",
  "Bộ sạc phải đúng loại, đồng bộ với pin của xe và rõ nguồn gốc.": "The charger must be the right type, matched to the bike's battery, and of known origin.",
  "khi thay thế các thiết bị, linh kiện, ắc quy, pin, bộ sạc… cần lựa chọn đúng chủng loại ắc quy, pin phù hợp, đồng bộ với các thông số quy định của sạc điện, động cơ và bộ điều khiển, không sử dụng loại không rõ nguồn gốc;":
    "when replacing devices, components, batteries, chargers… choose the correct type of battery, suitable and matched to the specified parameters of the charger, motor and controller; do not use items of unknown origin;",
  "Lúc cắm sạc": "When you plug in",
  "Đi học về, em để xe nghỉ hơn 20 phút rồi mới cắm sạc.": "Back from school, you let the bike rest more than 20 minutes before plugging it in.",
  "Vừa đi học về 2 phút, xe còn nóng, em cắm sạc ngay.": "Just 2 minutes after getting home, with the bike still hot, you plug it in right away.",
  "Chạy xong pin còn nóng – chờ khoảng 20 phút cho nguội rồi mới sạc; không sạc quá 8 giờ liên tục.":
    "After riding, the battery is still hot – wait about 20 minutes for it to cool before charging; don't charge for more than 8 hours in a row.",
  "sau khi sử dụng phải chờ bình điện nguội khoảng 20 phút rồi mới bắt đầu sạc, không sạc ngay sau khi chạy xe, không sạc quá 8 giờ liên tục":
    "after use, wait about 20 minutes for the battery to cool before starting to charge; do not charge right after riding; do not charge for more than 8 hours continuously",
  "Khóa điện xe": "Bike ignition switch",
  "Khóa điện của xe đã tắt trước khi cắm sạc.": "The bike's ignition was switched off before plugging in.",
  "Khóa điện của xe vẫn bật trong lúc sạc.": "The bike's ignition is left on while charging.",
  "Vừa sạc vừa để khóa điện bật làm bộ sạc hoạt động sai, pin có thể nóng lên – tắt khóa điện rồi mới sạc.":
    "Charging with the ignition on can make the charger work wrongly and heat the battery – switch it off before charging.",
  "khi sạc điện cần ngắt khóa điện nguồn, nếu không sẽ ảnh hưởng đến quá trình sạc điện":
    "when charging, switch off the power key, otherwise it will affect the charging process",
  "Dây sạc, ổ cắm": "Charging cable and socket",
  "Dây sạc còn nguyên vỏ, ổ cắm khô ráo.": "The cable insulation is intact and the socket is dry.",
  "Dây sạc bị chuột cắn tróc vỏ, ổ cắm ẩm ướt.": "Mice have chewed the cable's insulation and the socket is damp.",
  "Dây hở, ổ cắm ẩm dễ chập điện – báo người lớn thay dây, sửa ổ cắm trước khi sạc.":
    "Exposed wires and a damp socket can short-circuit – tell an adult to replace the cable and fix the socket before charging.",
  "Ổ sạc bị ẩm ướt, sạc nơi không thông thoáng để thiết bị có thể tản nhiệt; dây dẫn điện được đấu nối không bảo đảm yêu cầu kỹ thuật":
    "The charging socket is damp; charging in a poorly ventilated place where the device cannot dissipate heat; electrical wiring connected without meeting technical requirements",
  "Nơi sạc": "Charging place",
  "Góc sạc khô ráo, cửa sổ mở, thoáng gió.": "The charging corner is dry, with an open window and good airflow.",
  "Xe sạc trong kho nhỏ đóng kín cửa, nóng bức.": "The bike is charging in a small, closed, stuffy storeroom.",
  "Sạc ở nơi khô ráo, thoáng gió để pin, bộ sạc tản nhiệt; tránh phòng kín.":
    "Charge in a dry, airy place so the battery and charger can cool; avoid closed rooms.",
  "Sạc điện ở nơi khô ráo thoáng mát, khi sạc trong phòng cần tránh nơi kín đảm bảo điều kiện thông thoáng gió tốt":
    "Charge in a dry, cool, airy place; when charging indoors, avoid enclosed spaces and ensure good ventilation",
  "Góc sạc xe đạp điện trong nhà – chạm vào những chỗ em thấy nguy hiểm": "An indoor e-bike charging corner – tap the spots you think are dangerous",
  "🌙 Cả nhà đã ngủ": "🌙 Everyone's asleep",
  "☀️ Bố mẹ ở nhà": "☀️ Parents at home",
  "Kho đóng kín, nóng": "Closed, hot storeroom",
  "Cửa sổ mở, thoáng gió": "Window open, airy",
  BẬT: "ON",
  TẮT: "OFF",
  "Vừa về 2 phút": "Just back, 2 min",
  "Đã nghỉ 25 phút": "Rested 25 min",
  "SẠC CHỢ ?": "NO-NAME ?",
  "SẠC THEO XE": "ORIGINAL",
  "Chuyên đề · Xe điện": "Topic · Electric vehicles",
  "Sạc pin xe điện an toàn": "Charging e-vehicle batteries safely",
  "Nhiều vụ cháy xe điện bắt đầu từ lúc sạc pin. Tìm những điều nguy hiểm trong góc sạc này – mỗi lượt có 2 đến 4 chỗ cần sửa.":
    "Many e-vehicle fires start while charging. Find the dangers in this charging corner – each round has 2 to 4 things to fix.",
  "Trò chơi: Kiểm tra xe trước khi đi": "Game: Check your bike before riding",
  "Chạm vào số trên hình (hoặc nút ở danh sách) để đánh dấu chỗ nguy hiểm, chạm lần nữa để bỏ.":
    "Tap a number on the picture (or a button in the list) to mark a danger; tap again to unmark.",
  "Tìm đúng {dung}/{tong} chỗ nguy hiểm": "Found {dung}/{tong} dangers",
  "đánh dấu nhầm {n} chỗ an toàn": "{n} safe spot(s) wrongly marked",
  "Đã đánh dấu {n} chỗ nguy hiểm": "Marked {n} danger(s)",
  "Nguy hiểm!": "Danger!",
  "Nguy hiểm?": "Danger?",
  Đúng: "Correct",
  Sai: "Wrong",
  "NGUY HIỂM": "DANGER",
  "An toàn": "Safe",
  "em đánh dấu nhầm": "you marked this wrongly",
  "em bỏ sót": "you missed this",
  "Khuyến cáo của Cục Cảnh sát PCCC và CNCH": "Advice from the Fire Prevention, Firefighting and Rescue Police Department",
  "Lượt mới": "New round",
  "Kiểm tra": "Check",
  "Ghi nhớ khi sạc xe điện": "Remember when charging an e-vehicle",
  "<b>Không sạc qua đêm</b>, rút sạc trước khi đi ngủ hoặc ra khỏi nhà; sạc khi có người lớn ở nhà.":
    "<b>Don't charge overnight</b>; unplug before bed or leaving home; charge when an adult is at home.",
  "Chạy xe về <b>chờ khoảng 20 phút</b> cho pin nguội rồi mới sạc; không sạc quá 8 giờ liên tục; tắt khóa điện của xe khi sạc.":
    "After riding, <b>wait about 20 minutes</b> for the battery to cool before charging; don't charge more than 8 hours in a row; switch off the ignition while charging.",
  "Sạc ở <b>nơi khô ráo, thoáng gió</b>, xa đồ dễ cháy và nguồn nhiệt.": "Charge in a <b>dry, airy place</b>, away from flammable things and heat sources.",
  "Dùng <b>bộ sạc đúng loại</b>, rõ nguồn gốc; pin phồng, nứt thì không sạc nữa – nhờ người lớn thay pin mới.":
    "Use <b>the right charger</b> of known origin; if the battery is swollen or cracked, stop charging it – ask an adult to replace it.",
  "Không tự ý độ xe, lắp thêm còi, đèn hay thiết bị vào hệ thống điện của xe.":
    "Don't modify the bike or add horns, lights or devices to its electrical system yourself.",
  "Thấy pin bốc khói, có mùi khét: tránh xa xe và báo ngay cho người lớn.":
    "If the battery smokes or smells burnt: get away from the bike and tell an adult right away.",
  Nguồn: "Source",
  "Nội dung theo bài “{bai}” – khuyến cáo của {org}, đăng ngày {ngay}": "Content based on the article “{bai}” – advice from the {org}, published {ngay}",
  "Đây là khuyến cáo, không phải văn bản quy phạm pháp luật; các câu trích là nguyên văn bài viết. Hình căn phòng là minh hoạ.":
    "This is advice, not a legal regulation; quotes are verbatim from the article (translations are for reference). The room picture is an illustration.",
};
export default dict;
