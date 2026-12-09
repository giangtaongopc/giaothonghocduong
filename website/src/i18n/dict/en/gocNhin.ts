// Từ điển Góc nhìn đa tình huống (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Rẽ phải ở ngã tư – xe đạp sát bên phải": "Turning right at an intersection – a bicycle close on the right",
  "Rẽ phải": "Right turn",
  "Xe tải chờ đèn đỏ để rẽ phải. Bạn đi xe đạp chạy lên sát bên phải rồi dừng – vừa thấy trong gương, giờ ở đâu?":
    "A truck waits at a red light to turn right. A cyclist rides up close on the right and stops – just seen in the mirror, where are they now?",
  "Xe tải của bạn đang chờ đèn đỏ, bật xi nhan phải. Theo dõi kính chắn gió và cả 3 gương, chạm vào người đi đường bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "Your truck is waiting at a red light with the right signal on. Watch the windshield and all 3 mirrors and tap the road users you see. On green: decide for yourself when to turn.",
  "Cho xe rẽ phải": "Turn right",
  "Bạn đi xe đạp": "Cyclist",
  "Xe máy phía sau": "Motorbike behind",
  rẽ: "turning",
  "Bạn đi xe đạp dừng chéo ngay trước góc phải đầu xe: thấp dưới mép kính, táp-lô và cột kính phải che, gương không với tới. Lúc chạy lên thì hiện trong gương – dừng lại là biến mất.":
    "The cyclist stopped at an angle just in front of the right front corner: below the edge of the glass, hidden by the dashboard and right pillar, out of the mirrors' reach. While riding up they showed in the mirror – once stopped, they vanished.",
  "Xe máy dừng sau, lệch phải: thấy được trong gương phải.": "Motorbike stopped behind, to the right: visible in the right mirror.",
  "Đi xe đạp, xe máy: đừng dừng sát bên phải xe lớn đang bật xi nhan phải – dừng lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "On a bicycle or motorbike: don't stop close to the right of a large vehicle signalling right – stop further back, where you can see the driver's mirror.",
  "Người đi đường hiện trong gương lúc chạy lên, rồi “biến mất” khi dừng chéo ngay trước góc phải đầu xe. Rẽ phải phải chờ họ đi qua hết.":
    "A road user shows in the mirror while riding up, then “vanishes” when stopping at an angle just in front of the right front corner. Before turning right, wait until they have completely passed.",
  "Lùi xe sát lề – em nhỏ sau đuôi xe": "Reversing by the kerb – a small child behind the vehicle",
  "Lùi xe": "Reversing",
  "Xe tải đỗ sát lề cần lùi 9 m. Em nhỏ chạy ra nhặt đồ ngay sau đuôi xe – chỗ không gương nào thấy.":
    "A truck parked by the kerb needs to reverse 9 m. A small child runs out to pick something up right behind it – where no mirror can see.",
  "Xe tải của bạn đỗ sát lề, cần lùi lại khoảng 9 m. Theo dõi gương, chạm vào người đi đường bạn thấy. Bạn có thể xuống xe kiểm tra phía sau trước khi lùi.":
    "Your truck is parked by the kerb and needs to reverse about 9 m. Watch the mirrors and tap the road users you see. You can get out and check behind before reversing.",
  "Bắt đầu lùi": "Start reversing",
  "Em nhỏ đi bộ": "Small child on foot",
  "Xe máy chạy qua": "Passing motorbike",
  lùi: "reversing",
  "Em nhỏ cúi nhặt đồ ngay sau đuôi thùng: thân xe che kín, không gương nào thấy. Em thấp nên càng khuất.":
    "The child bends down to pick something up right behind the box: completely hidden by the body, no mirror can see. Being small makes them even harder to see.",
  "Xe máy chạy ở làn bên trái: thấy được trong gương trái rồi qua kính chắn gió, sau đó dừng chờ đèn đỏ ở ngã tư phía trước.":
    "The motorbike rides in the left lane: visible in the left mirror and then through the windshield, then stops at the red light at the intersection ahead.",
  "Thấy xe lớn đang lùi (đèn lùi, còi báo lùi): tránh xa phía sau đuôi xe – tài xế không thể thấy em ở đó.":
    "When a large vehicle is reversing (reversing lights, beeping): keep well away from behind it – the driver cannot see you there.",
  "Ngay sau đuôi xe là chỗ không gương nào thấy – trước khi lùi phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.":
    "Right behind the vehicle is where no mirror can see – before reversing, get out and check or have someone guide you.",
  "Xe buýt rời trạm – bạn học sinh băng qua trước đầu xe": "Bus leaving the stop – a student crossing in front",
  "Xe buýt": "Bus",
  "Xe buýt đón trả học sinh xong, chuẩn bị ra làn. Một bạn vòng lên trước đầu xe để qua đường – rồi đứng ở đâu?":
    "The bus has finished picking up and dropping off students and is about to pull out. One student walks round the front to cross the road – and then stands where?",
  "Bạn lái xe buýt vừa đón trả học sinh ở trạm, bật xi nhan trái để ra làn. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Tự quyết định lúc nào cho xe ra làn.":
    "You drive the bus that just picked up and dropped off students at the stop, and signal left to pull out. Watch the windshield and mirrors and tap the people you see. Decide for yourself when to pull out.",
  "Cho xe ra làn": "Pull out",
  "Bạn học sinh vừa xuống xe": "Student who just got off",
  "Xe máy làn bên trái": "Motorbike in the left lane",
  "Xe máy chiều ngược lại": "Oncoming motorbike",
  "ra làn": "pulling out",
  "Bạn đứng chờ xe chiều ngược lại ở giữa làn bên trái, cách mũi xe khoảng 4,5 m – đúng dải bị cột kính trái che. Lúc đi ngang trước đầu xe thì thấy rõ, đứng lại là “biến mất”.":
    "The student waits for oncoming traffic in the middle of the left lane, about 4.5 m from the front – exactly in the strip hidden by the left pillar. Walking across the front they were clearly visible; standing still, they “vanish”.",
  "Xe máy chạy ở làn bên trái: thấy trong gương trái rồi qua kính chắn gió.":
    "The motorbike rides in the left lane: visible in the left mirror and then through the windshield.",
  "Xe máy chiều ngược lại: thấy qua kính chắn gió.": "Oncoming motorbike: visible through the windshield.",
  "Xuống xe buýt: đợi xe chạy đi hẳn rồi mới qua đường, đi ở chỗ có vạch – không vòng lên trước đầu xe, không đứng chờ giữa làn.":
    "After getting off a bus: wait until it has driven away before crossing, and cross at a marked crossing – don't walk round the front or wait in the middle of the lane.",
  "Cột kính chắn gió che được cả một bạn học sinh đứng cách mũi xe vài mét. Trước khi cho xe chạy, nghiêng người nhìn quanh cột kính.":
    "A windshield pillar can hide a whole student standing a few metres from the front. Before moving off, lean and look around the pillar.",
  "Container rẽ phải – thân rơ-moóc quét vào phía trong": "Container truck turning right – the trailer sweeps inside",
  "Container vào cua": "Container turning",
  "Xe container chờ rẽ phải. Đèn xanh, một bạn đi xe đạp điện len lên bên phải – đầu xe qua rồi, thân xe thì sao?":
    "A container truck waits to turn right. On green, an e-bike rider squeezes up on the right – the cab has gone past, but what about the trailer?",
  "Xe container của bạn chờ đèn đỏ, bật xi nhan phải. Rơ-moóc dài sẽ cắt vào phía trong cua khi rẽ. Theo dõi kính và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "Your container truck waits at a red light with the right signal on. The long trailer will cut inside the curve as you turn. Watch the windshield and mirrors and tap the people you see. On green: decide for yourself when to turn.",
  "Bạn đi xe đạp điện": "E-bike rider",
  "Xe máy chờ đèn phía trước": "Motorbike waiting ahead",
  "Bạn len lên sát bên phải lúc đèn xanh – thấy được trong gương phải. Nhưng khi đầu kéo đã rẽ, rơ-moóc đi sau cắt vào phía trong cua: khoảng trống bên phải hẹp dần lại.":
    "The rider squeezes up close on the right when the light turns green – visible in the right mirror. But once the tractor has turned, the trailer behind cuts inside the curve: the space on the right keeps shrinking.",
  "Xe máy chờ đèn phía trước bên phải: thấy qua kính chắn gió, đèn xanh thì đi thẳng.":
    "Motorbike waiting ahead on the right: visible through the windshield; on green it goes straight.",
  "Đi xe đạp, xe máy: không len lên bên phải xe dài đang bật xi nhan rẽ phải – thân xe phía sau sẽ quét vào phía trong cua. Dừng lại phía sau chờ xe rẽ xong.":
    "On a bicycle or motorbike: don't squeeze up on the right of a long vehicle signalling right – the rear of the vehicle will sweep inside the curve. Stop behind and wait until it has turned.",
  "Xe càng dài, thân xe càng cắt sâu vào phía trong cua. Thấy người trong gương phải thì chờ họ đi qua hẳn rồi mới rẽ.":
    "The longer the vehicle, the deeper its body cuts inside the curve. If you see someone in the right mirror, wait until they have fully passed before turning.",
  "Xe bồn chuyển làn – xe máy chạy song song bên trái": "Tanker changing lanes – a motorbike riding alongside on the left",
  "Chuyển làn": "Lane change",
  "Phía trước đang sửa đường, xe bồn phải chuyển sang làn trái. Xe máy vừa thấy trong gương trái – giờ đang ở đâu?":
    "Roadworks ahead – the tanker has to move into the left lane. The motorbike just seen in the left mirror – where is it now?",
  "Xe bồn của bạn chạy chậm ở làn phải, phía trước đang sửa đường. Bật xi nhan trái, theo dõi gương trái và kính, chạm vào người bạn thấy. Tự quyết định lúc nào chuyển làn – chưa chuyển thì xe tự dừng trước đoạn sửa đường.":
    "Your tanker is moving slowly in the right lane with roadworks ahead. Signal left, watch the left mirror and the windshield, and tap the people you see. Decide for yourself when to change lanes – if you don't, the vehicle stops by itself before the roadworks.",
  "Chuyển sang làn trái": "Move into the left lane",
  "Xe máy chạy song song": "Motorbike riding alongside",
  "chuyển làn": "changing lanes",
  "Xe máy chạy song song ngay bên hông trái, ngang giữa bồn: quá xa phía sau để nhìn qua kính, ra ngoài tầm gương trái. Lúc chạy tới thì hiện trong gương – chạy ngang hông là biến mất.":
    "The motorbike rides right alongside the left side, level with the middle of the tank: too far back to see through the glass, outside the left mirror's reach. While approaching it showed in the mirror – riding alongside, it vanished.",
  "Bạn đi xe đạp vượt lên ở làn trái: thấy trong gương trái rồi qua kính chắn gió.":
    "The cyclist overtakes in the left lane: visible in the left mirror and then through the windshield.",
  "Đi xe máy: không chạy song song sát hông xe lớn – vượt qua dứt khoát hoặc lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "On a motorbike: don't ride close alongside a large vehicle – overtake decisively or drop back behind, where you can see the driver's mirror.",
  "Hai bên hông xe dài có chỗ gương không với tới. Trước khi chuyển làn: xi nhan sớm, nhìn gương nhiều lần, cho xe nhích từ từ.":
    "Both sides of a long vehicle have spots the mirrors can't reach. Before changing lanes: signal early, check the mirrors several times, and ease the vehicle over slowly.",
  "Cổng trường giờ tan học – em nhỏ chạy ra trước mũi xe": "School gate at home time – a small child runs out in front",
  "Cổng trường": "School gate",
  "Giờ tan học, các bạn qua vạch đi bộ trước xe tải. Đèn sắp xanh – còn em nào từ phía cổng trường chạy ra không?":
    "At home time, students cross at the zebra crossing in front of the truck. The light is about to turn green – is any child still running out from the school gate?",
  "Xe tải của bạn chờ đèn đỏ cạnh cổng trường giờ tan học. Các bạn đang qua vạch đi bộ phía trước. Theo dõi kính, cột kính hai bên và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào đi.":
    "Your truck waits at a red light by the school gate at home time. Students are crossing at the zebra crossing ahead. Watch the windshield, both pillars and the mirrors, and tap the people you see. On green: decide for yourself when to go.",
  "Cho xe đi thẳng": "Go straight",
  "Bạn qua vạch đi bộ": "Student on the crossing",
  "Bạn đi sau": "Student behind",
  "Em nhỏ chạy từ phía cổng trường": "Small child running from the school gate",
  đi: "moving off",
  "Em chạy chéo ra đường đúng theo tia nhìn bị cột kính phải che – suốt quãng chạy, cột kính che kín em. Tới mép đường em băng thẳng qua, ngay trước mũi xe.":
    "The child runs diagonally into the road exactly along the line of sight blocked by the right pillar – the pillar hides them the whole way. At the edge of the road they dash straight across, right in front of the vehicle.",
  "Bạn qua vạch đi bộ phía trước: thấy rõ qua kính chắn gió.": "Student on the crossing ahead: clearly visible through the windshield.",
  "Bạn đi sau: thấy rõ qua kính chắn gió.": "Student behind: clearly visible through the windshield.",
  "Đi bộ: chỉ qua đường ở vạch kẻ, không chạy băng ra trước mũi xe lớn – nếu bạn không thấy mắt tài xế, tài xế cũng không thấy bạn.":
    "On foot: only cross at marked crossings and never dash out in front of a large vehicle – if you can't see the driver's eyes, the driver can't see you.",
  "Cột kính chắn gió có thể che kín một em nhỏ đang chạy về phía xe. Gần trường học: đèn xanh rồi vẫn nhìn lại hai bên, nghiêng người nhìn quanh cột kính rồi mới đi.":
    "A windshield pillar can completely hide a small child running towards the vehicle. Near schools: even on green, look both ways again and lean to look around the pillars before going.",
  "Khởi hành sau đèn đỏ – em nhỏ sát mũi xe": "Moving off after a red light – a small child right at the front",
  "Khởi hành": "Moving off",
  "Xe trộn bê tông chờ đèn đỏ. Một em băng ngang ngay trước mũi xe rồi không thấy đâu nữa. Đèn xanh – đi được chưa?":
    "A concrete mixer truck waits at a red light. A child crosses right in front of it and then can't be seen any more. Green light – is it OK to go?",
  "Xe trộn bê tông của bạn chờ đèn đỏ, phía trước có khoảng trống trước vạch dừng. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào cho xe chạy.":
    "Your concrete mixer truck waits at a red light, with some space in front before the stop line. Watch the windshield and mirrors and tap the people you see. On green: decide for yourself when to move off.",
  "Cho xe chạy": "Move off",
  "Em nhỏ băng ngang": "Small child crossing",
  "Bạn đi xe đạp điện chờ đèn": "E-bike rider waiting at the light",
  chạy: "moving",
  "Em cúi nhặt đồ ngay trước cản xe: thấp hơn mép dưới kính chắn gió, nằm gọn trong vùng khuất phía trước (xe trộn bê tông khuất dài nhất, ~3,5 m). Lúc đi từ bên phải vào thì thấy – dừng lại là biến mất.":
    "The child bends down to pick something up right in front of the bumper: lower than the bottom edge of the windshield, fully inside the front blind area (the concrete mixer has the longest one, ~3.5 m). Walking in from the right they were visible – once stopped, they vanished.",
  "Bạn đi xe đạp điện dừng sát vạch, cách mũi xe hơn 3,5 m: thấy được qua kính chắn gió.":
    "The e-bike rider stops at the line, more than 3.5 m from the front: visible through the windshield.",
  "Đi bộ: không băng ngang sát mũi xe lớn đang chờ đèn, không dừng lại trước đầu xe – tài xế ngồi cao, không thấy chỗ ngay trước cản xe.":
    "On foot: don't cross right in front of a large vehicle waiting at the lights, and don't stop in front of it – the driver sits high and can't see right in front of the bumper.",
  "Đèn xanh không có nghĩa là phía trước trống. Người vừa đi vào trước mũi xe mà chưa thấy đi ra – họ vẫn còn ở đó.":
    "A green light doesn't mean the way ahead is clear. If someone walked in front of the vehicle and you haven't seen them come out – they're still there.",
  "Ban đêm – xe đạp không đèn, người đi bộ áo tối": "At night – a bicycle without lights, a pedestrian in dark clothes",
  "Ban đêm": "At night",
  "Xe tải rẽ phải lúc trời tối. Xe đạp không bật đèn, người đi bộ mặc áo tối – bạn có nhận ra kịp?":
    "A truck turns right after dark. A bicycle with no lights, a pedestrian in dark clothes – will you notice them in time?",
  "Trời tối. Xe tải của bạn chờ đèn đỏ để rẽ phải, đã bật đèn chiếu sáng. Theo dõi kính và các gương thật kỹ – người không có đèn rất khó thấy. Chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "It's dark. Your truck waits at a red light to turn right, headlights on. Watch the windshield and mirrors very carefully – people without lights are very hard to see. Tap the people you see. On green: decide for yourself when to turn.",
  "Xe đạp không bật đèn": "Bicycle without lights",
  "Người đi bộ áo tối": "Pedestrian in dark clothes",
  "Xe đạp không bật đèn chạy lên bên phải: gương phải với tới, nhưng ban đêm gần như không nhìn ra.":
    "A bicycle with no lights rides up on the right: within the right mirror's reach, but almost impossible to make out at night.",
  "Người đi bộ áo tối qua vạch đi bộ ở nhánh đường bạn rẽ vào: thấy được qua kính, nhưng rất khó nhận ra trong đêm.":
    "A pedestrian in dark clothes crosses at the zebra crossing on the road you're turning into: visible through the glass, but very hard to notice at night.",
  "Đi xe đạp ban đêm: bật đèn trước, đèn sau, mặc áo sáng màu hoặc có phản quang. Đi bộ: qua đường ở vạch, mặc đồ sáng màu.":
    "Cycling at night: use front and rear lights and wear bright or reflective clothing. On foot: cross at marked crossings and wear bright clothes.",
  "Ban đêm, người không có đèn gần như vô hình trong gương. Rẽ chậm hơn, nhìn gương lâu hơn – và luôn nhường người đi bộ.":
    "At night, people without lights are almost invisible in the mirrors. Turn more slowly, look in the mirrors longer – and always give way to pedestrians.",
  "Góc nhìn đa tình huống": "Multi-situation viewpoints",
  "Ít xe": "Light traffic",
  "Nhiều xe": "Heavy traffic",
  "Kính chắn gió": "Windshield",
  "Gương trái": "Left mirror",
  "Gương phải": "Right mirror",
  "Gương cầu lồi": "Convex mirror",
  "Nhìn thẳng": "Look ahead",
  "Đèn đỏ": "Red light",
  "Đèn vàng": "Yellow light",
  "Đèn xanh": "Green light",
  "Lại gần": "Move closer",
  "Xoay sang trái": "Rotate left",
  "Xoay sang phải": "Rotate right",
  "Ngẩng lên": "Look up",
  "Cúi xuống": "Look down",
  "Gương giữa": "Centre mirror",
  "xe máy": "motorbike",
  "xe đạp điện": "e-bike",
  "xe đạp": "bicycle",
  "ô tô": "car",
  "xe lớn": "large vehicle",
  "qua kính chắn gió": "through the windshield",
  "trong gương trái": "in the left mirror",
  "trong gương phải": "in the right mirror",
  "trong gương cầu lồi": "in the convex mirror",
  "xe tải": "truck",
  "xe container": "container truck",
  "xe trộn bê tông": "concrete mixer truck",
  "xe bồn chở xăng dầu": "fuel tanker",
  "xe buýt": "bus",
  "xe khách giường nằm": "sleeper bus",
  "Còn {n} tình huống chưa chơi (tính 0 điểm). Kết thúc và lưu điểm {diem}/100?":
    "{n} scenarios not played yet (counted as 0 points). Finish and save {diem}/100 points?",
  "Thoát? Các tình huống đã chơi trong lượt này sẽ không được lưu điểm.": "Exit? Scenarios played in this round won't have their points saved.",
  "Thoát màn chơi": "Leave level",
  "Chọn tình huống để học": "Choose a scenario to learn",
  "Không cần theo thứ tự – chọn tình huống bạn chưa biết, chơi lại bao nhiêu lần cũng được. Điểm tính lần cao nhất của mỗi tình huống.":
    "No set order – pick a scenario you don't know yet and replay as many times as you like. Each scenario counts your best score.",
  "Chế độ tình huống": "Scenario mode",
  "Trời mưa": "Rain",
  "Nhiều xe: thêm dòng xe ô tô, xe máy, xe buýt, xe bồn… dừng đèn đỏ, xếp hàng, chờ người qua đường – khó quan sát hơn. Xem lại có thể ngồi vào xe khác để xem gương của họ.":
    "Heavy traffic: adds a stream of cars, motorbikes, buses, tankers… stopping at red lights, queuing and waiting for people crossing – harder to watch. In the replay you can sit in another vehicle to see its mirrors.",
  "Ít xe: chỉ những người, xe thuộc tình huống – dễ tập trung quan sát gương. Xe nào cũng có gương chiếu hậu.":
    "Light traffic: only the people and vehicles in the scenario – easier to focus on the mirrors. Every vehicle has rear-view mirrors.",
  "Đứng yên · 5 tình huống": "Standing still · 5 scenarios",
  "Khởi động – Ngồi ghế tài xế": "Warm-up – In the driver's seat",
  "Xe tải đứng yên. Nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn thấy – rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "The truck stands still. Look through the windshield and all 3 mirrors, tap every motorbike you see – then view from above which ones the driver cannot see.",
  "ban đêm": "night",
  mưa: "rain",
  "Điểm: {n}/100": "Score: {n}/100",
  "Đã chơi {n}/{tong}": "Played {n}/{tong}",
  "tình huống · chưa chơi tính 0 điểm": "scenarios · unplayed count as 0",
  "Kết thúc và lưu điểm": "Finish and save score",
  "Lưu điểm": "Save score",
  "Đã chơi · {n} điểm": "Played · {n} points",
  "Chưa chơi": "Not played",
  "Chơi lại": "Play again",
  Chơi: "Play",
  "Máy hơi chậm – đã giảm độ nét gương cho mượt hơn.": "Your device is a bit slow – mirror detail has been lowered so it runs more smoothly.",
  "{ten}: bạn thấy rồi.": "{ten}: already spotted.",
  "Thấy {ten} {kenh}! +{n}": "Spotted: {ten} {kenh}! +{n}",
  "Nhìn gần gương trái": "Close-up of the left mirror",
  "Nhìn gần gương phải và gương cầu lồi": "Close-up of the right and convex mirrors",
  "Chỗ này không có ai.": "There's nobody here.",
  "Bỏ tình huống này và quay về danh sách tình huống?": "Leave this scenario and go back to the scenario list?",
  "Va chạm": "Collision",
  "Không thể thấy": "Can't be seen",
  "Chờ đèn xanh": "Waiting for green",
  "Cảnh 3D: ngồi ghế tài xế {xe} – {ten}": "3D scene: in the driver's seat of the {xe} – {ten}",
  "Bạn xuống xe, đi ra sau đuôi xe nhìn…": "You get out and walk to the back of the vehicle to look…",
  "Bạn xuống xe nhìn quanh phía sau…": "You get out and look around the back…",
  "Nhìn từ trên xuống · đầu xe hướng lên trên · chấm tròn: người đi bộ.": "Top-down view · vehicle front faces up · dots: pedestrians.",
  "Nhìn về phía": "Look towards",
  "Vuốt để nhìn quanh · chụm 2 ngón để phóng to · chạm vào người bạn thấy (cả trong gương)":
    "Swipe to look around · pinch to zoom · tap people you see (in the mirrors too)",
  "Kéo chuột để nhìn quanh · lăn chuột để phóng to · bấm vào người bạn thấy (cả trong gương) · phím ← → ↑ ↓ + −":
    "Drag to look around · scroll to zoom · click people you see (in the mirrors too) · keys ← → ↑ ↓ + −",
  "Vuốt để nhìn quanh · chạm vào người bạn thấy": "Swipe to look around · tap people you see",
  "Kéo để nhìn quanh · bấm vào người bạn thấy": "Drag to look around · click people you see",
  "Phóng to": "Zoom in",
  "Thu nhỏ": "Zoom out",
  "Đang ngồi trên {xe}": "Sitting in: {xe}",
  "xe khác": "another vehicle",
  "– ảnh trong gương là ảnh thật từ vị trí gương của xe này": "– the mirror images are real views from this vehicle's mirror positions",
  "Ô đỏ: chỗ tài xế không thể thấy lúc xe đứng chờ": "Red areas: where the driver can't see while waiting",
  "vuốt để xoay 360°, chụm 2 ngón để lại gần": "swipe to rotate 360°, pinch to zoom in",
  "kéo chuột để xoay 360°, lăn chuột để lại gần · phím ← → ↑ ↓ + −": "drag to rotate 360°, scroll to zoom in · keys ← → ↑ ↓ + −",
  "Điều khiển góc nhìn": "View controls",
  "Quay một vòng 360 độ": "Turn a full 360 degrees",
  "Quay một vòng 360°": "Turn 360°",
  "Về danh sách tình huống": "Back to the scenario list",
  "{den} còn {n} giây": "{den}: {n} s left",
  "Chuyển sang bản 2D nhẹ hơn": "Switch to the lighter 2D version",
  "Chuyển sang bản 3D": "Switch to the 3D version",
  "Mở phần giải thích": "Open the explanation",
  "Xem giải thích": "See explanation",
  "trời mưa": "rain",
  "Thu gọn phần giải thích": "Collapse the explanation",
  "Thu gọn phần giải thích – xem cảnh 3D cả màn hình": "Collapse the explanation – view the 3D scene full screen",
  "Bản 2D: sơ đồ từ trên cao (không chạm tìm người được). Tự quyết định lúc nào cho xe đi.":
    "2D version: top-down diagram (you can't tap to find people). Decide for yourself when to move off.",
  "Trời đang mưa: kính và gương khó nhìn hơn – quan sát chậm và kỹ hơn.":
    "It's raining: the glass and mirrors are harder to see through – watch more slowly and carefully.",
  "{den} · còn {n} giây": "{den} · {n} s left",
  "Người đi đường bạn đã thấy": "Road users you've spotted",
  "Đã thấy {n} người": "Spotted {n}",
  "Xuống xe kiểm tra lại": "Get out and check again",
  "Xuống xe kiểm tra phía sau": "Get out and check behind",
  "Xe đang {viec}… tiếp tục theo dõi gương.": "Vehicle {viec}… keep watching the mirrors.",
  "Ngồi vào xe khác – xem gương của họ": "Sit in another vehicle – see its mirrors",
  "Chọn một xe rồi bấm “Xem lại”: thấy lại cả tình huống từ chỗ ngồi đó, qua gương chiếu hậu của chính xe đó.":
    "Choose a vehicle and press “Replay”: see the whole scenario again from that seat, through that vehicle's own mirrors.",
  "Cách xem": "View mode",
  "Từ trên cao": "From above",
  "Ghế tài xế": "Driver's seat",
  "Xe khác": "Other vehicle",
  "Đang xem lại…": "Replaying…",
  "Xem lại": "Replay",
  "Va chạm! Xe đã chạm vào {xe} trong dòng xe.": "Collision! The vehicle hit a {xe} in the traffic.",
  "Đông xe: ngoài người trong tình huống, còn phải để ý cả dòng xe xung quanh qua kính và gương.":
    "Busy traffic: besides the people in the scenario, also watch the surrounding traffic through the glass and mirrors.",
  "Va chạm! Xe đã chạm vào {ten}.": "Collision! The vehicle hit: {ten}.",
  "người đi đường": "a road user",
  "Người đó đang ở chỗ tài xế không thể thấy.": "That person was where the driver couldn't see.",
  "Suýt va chạm!": "Near miss!",
  "Thân xe đi sượt qua người đi đường chưa tới 1 m.": "The vehicle passed less than 1 m from a road user.",
  "An toàn – bạn cho xe đi đúng lúc.": "Safe – you moved off at the right time.",
  "Bạn đã chờ người đi đường đi qua hết.": "You waited until the road users had all passed.",
  "Bạn chờ quá lâu.": "You waited too long.",
  "Đèn đã hết xanh mà xe vẫn đứng yên.": "The green light ended and the vehicle was still standing.",
  "Hết thời gian mà xe chưa đi.": "Time ran out and the vehicle hadn't moved.",
  "{n}/{max} điểm": "{n}/{max} points",
  "Từng người đi đường": "Each road user",
  "{ten}: bạn đã thấy {kenh}.": "{ten}: you spotted them {kenh}.",
  "{ten}: bỏ sót – lúc bạn theo dõi, người này hiện {kenh}.": "{ten}: missed – while you were watching, they were visible {kenh}.",
  "{ten}: suốt lúc chờ, tài xế không thể thấy.": "{ten}: the driver couldn't see them the whole time you waited.",
  "Bạn đã xuống xe kiểm tra phía sau trước khi lùi. +5": "You got out and checked behind before reversing. +5",
  "Bạn lùi mà chưa xuống xe kiểm tra phía sau – gương không thấy được ngay sau đuôi xe.":
    "You reversed without getting out to check behind – the mirrors can't see right behind the vehicle.",
  "Căn cứ luật": "Legal basis",
  "Kỹ năng an toàn (lời khuyên, không phải câu chữ của luật):": "Safety skills (advice, not the wording of the law):",
  "Sơ đồ từ trên cao: {ten}": "Top-down diagram: {ten}",
};
export default dict;
