// Từ điển Tình huống trên đường (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe lao ra từ hẻm khuất": "A vehicle shoots out of a hidden alley",
  "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.":
    "You ride an e-bike through a residential area early in the morning. Ahead on the right is an alley entrance; house walls block any view inside.",
  "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?": "You're nearly at an alley entrance hidden by house walls. What do you do?",
  "Xe lao ra từ hẻm": "Vehicle shoots out of the alley",
  "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.": "Slow down, cover the brakes, pass the alley entrance slowly and be ready to stop.",
  "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra.":
    "Correct! If you can't see into the alley, assume a vehicle is about to shoot out. Riding slowly, you stop in time when the vehicle in the alley speeds out.",
  "Giữ tốc độ – em đang đi trên đường chính mà.": "Keep your speed – you're on the main road after all.",
  "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh.":
    "The vehicle from the alley speeds out right across your path – you didn't see it coming, so you couldn't brake in time.",
  "Nép sát lề phải cho an toàn rồi đi tiếp.": "Hug the right edge to be safe and carry on.",
  "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em.":
    "Hugging the right edge brings you even closer to the alley entrance – the vehicle shoots out straight into you.",
  "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.":
    "Approaching an alley entrance or a hidden gateway: slow down, cover the brakes, be ready to stop – don't count on being on the main road.",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "When visibility is limited you must look carefully, slow down or stop to ensure safety.",
  "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại.":
    "At road junctions and on narrow roads you must look carefully, slow down or stop.",
  "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).":
    "At junctions with poor visibility you can sound the horn or flash your lights as a warning (advice from the reference material).",
  "Quả bóng lăn ra đường": "A ball rolls into the road",
  "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.":
    "On the left side of the road some small children are playing ball in front of a house. Suddenly the ball rolls into the middle of the road.",
  "Quả bóng vừa lăn ra trước mặt em. Em làm gì?": "A ball has just rolled out in front of you. What do you do?",
  "Em nhỏ chạy theo bóng": "Small child chasing the ball",
  "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.":
    "Brake and slow down at once and stop – a ball rolling out means a child is about to run after it.",
  "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn.":
    "Correct! The ball is a warning sign. You stop in time and the child runs out to fetch the ball safely.",
  "Lách qua quả bóng rồi đi tiếp.": "Swerve around the ball and carry on.",
  "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ.":
    "Just as you swerve around the ball, the child runs out after it – you hit the child head-on.",
  "Bấm còi, giảm tốc một chút rồi đi tiếp.": "Sound the horn, slow down a little and carry on.",
  "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn.":
    "The child is busy watching the ball and doesn't hear the horn – you pass by within inches. When a ball rolls out, you must stop completely.",
  "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.":
    "When a ball rolls into the road, a dog or cat runs across, or people gather at the roadside: slow down at once and be ready to stop.",
  "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "In densely populated areas you must look carefully, slow down or stop to ensure safety.",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại.":
    "When there is an obstacle on the road you must look carefully, slow down or stop.",
  "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).":
    "Don't speed up suddenly when people or children are gathered at the roadside; keep a distance from the right edge of the road (advice from the reference material).",
  "Ô tô đỗ chiếm làn": "A car parked blocking the lane",
  "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.":
    "In front of a breakfast stall, a car is parked taking up almost all of your lane. A motorbike is coming the other way.",
  "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?":
    "To go on, you have to move into the oncoming lane to get around the car. What do you do?",
  "Xe chiều ngược lại": "Oncoming vehicle",
  "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.":
    "Slow down, stop behind the car, signal left, and wait for the oncoming vehicle to pass before going around.",
  "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua.":
    "Correct! When there's an obstacle ahead of you, you must give way to oncoming traffic. Wait a few seconds and go around once the road is clear.",
  "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.": "Steer into the oncoming lane and overtake straight away to save time.",
  "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện.":
    "You move into the oncoming lane just as the motorbike from the other way arrives – a head-on crash.",
  "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.": "Sound the horn and speed up to get around before the other vehicle gets close.",
  "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm.":
    "You get around in front of the other vehicle by a hair – it has to brake hard. Moving into the oncoming lane to race for the road is very dangerous.",
  "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.":
    "When a parked vehicle blocks your lane ahead: stop, signal, let oncoming traffic go first, then go around.",
  "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "A vehicle with an obstacle ahead must give way to a vehicle without an obstacle ahead.",
  "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).":
    "Before going around an obstacle: check the mirror, signal left, and don't swerve sharply into the oncoming lane (advice from the reference material).",
  "Xe ngược chiều sát lề": "Wrong-way rider hugging the edge",
  "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.":
    "You're riding close to the right edge. Ahead, a motorbike is going the WRONG WAY right in your lane, hugging the edge to turn into an alley.",
  "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?": "A wrong-way rider is heading towards you, right by the edge. What do you do?",
  "Xe đi ngược chiều": "Wrong-way rider",
  "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.":
    "Slow down, move towards the middle of the lane and keep your distance to let the other rider pass.",
  "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau.":
    "Correct! Meeting someone riding wrongly, you slow down and keep away from the edge – the two of you pass safely. Right or wrong, a crash hurts just the same.",
  "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.": "Stay as you are, hugging the right edge – you're the one going the right way.",
  "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện.":
    "You're going the right way, but the other rider still comes straight at you along the edge – a head-on crash.",
  "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.": "Sound the horn to make the other rider move, and only edge slightly to the left.",
  "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm.":
    "The two of you pass within a whisker – one wobble from either side and you'd crash.",
  "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.":
    "Always keep an eye on the right edge of the road; don't hug the edge near alley entrances. Meeting a wrong-way rider: slow down, keep away, don't fight for the road.",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm.":
    "Road users must keep to the right in their direction of travel – riding the wrong way is a violation.",
  "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "To avoid a vehicle coming the wrong way, you must look carefully, slow down or stop to ensure safety.",
  "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).":
    "Watch the right edge of the road carefully; don't take bends hugging the verge or pavement (advice from the reference material).",
  "Xe thồ ống nước dài": "A motorbike carrying long water pipes",
  "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.":
    "You're riding behind a motorbike carrying a bundle of water pipes almost 6 m long. The road is narrow and there's an alley ahead on the left.",
  "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?": "The motorbike carrying the pipes signals left and slows down. What do you do?",
  "Xe chở hàng dài rẽ trái": "Long-load vehicle turning left",
  "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.":
    "Slow down, keep your distance behind, and wait until it has fully turned into the alley before going on.",
  "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi.":
    "Correct! A long load sweeps across the whole road as the vehicle turns. You wait behind and go on once it has finished turning.",
  "Tăng tốc vượt lên bên trái cho nhanh.": "Speed up and overtake on the left to save time.",
  "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang.":
    "The vehicle is turning left – overtaking on the left takes you straight into the bundle of pipes sweeping across.",
  "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.": "Stay close behind; as soon as it turns, carry straight on.",
  "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau.":
    "The vehicle slows right down to turn – you nearly ram the end of the pipes sticking out behind.",
  "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.":
    "Meeting a vehicle with a bulky or long load: keep your distance behind, don't squeeze along its side, don't overtake while it's turning.",
  "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái.":
    "When the vehicle ahead is signalling left or turning left, don't overtake on the left.",
  "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại.":
    "When a vehicle ahead going the same way signals to change direction, you must look carefully, slow down or stop.",
  "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).":
    "Don't ride close to or squeeze along the side of a vehicle carrying a long load on a narrow road; keep a safe distance behind (advice from the reference material).",
  "Xe ép rác dừng thu gom": "A garbage truck stopped to collect rubbish",
  "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.":
    "A garbage truck is stopped, blocking most of your lane; the road behind it is soaked with leaking water. Sanitation workers are working around the truck.",
  "Em sắp vòng qua đuôi xe ép rác. Em làm gì?": "You're about to go around the back of the garbage truck. What do you do?",
  "Công nhân bước ra": "Worker stepping out",
  "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.":
    "Slow down from far away, hold the handlebars steady, stop and check for people around the truck before passing.",
  "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời.":
    "Correct! The back of a garbage truck is a hidden spot, and the road is slippery. You slow down and stop well back, so you see the worker stepping out in time.",
  "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.": "Overtake quickly, close to the back of the truck, to get past the smell.",
  "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn.":
    "A worker steps out just as you sweep past the back of the truck – you can't swerve in time, and you're braking on a slippery road.",
  "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.": "Overtake but a little more slowly, sounding the horn as a warning.",
  "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt.":
    "The worker steps back in surprise and you pass right by them – a near miss. You must stop completely and look before overtaking.",
  "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.":
    "Meeting a stopped garbage truck or public-service vehicle: slow down, hold the handlebars steady on the slippery road, and check for people around it before passing.",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "When there is an obstacle on the road you must look carefully, slow down or stop to ensure safety.",
  "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn.":
    "You must keep a speed suited to the road conditions (wet, slippery surface) to ensure safety.",
  "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).":
    "Don't brake or swerve sharply on slippery patches of leaking water (advice from the reference material).",
  "Xe vừa trả con bỗng quay đầu": "A car that just dropped off a child suddenly makes a U-turn",
  "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.":
    "You ride an e-bike past a primary school at rush hour. Ahead, a parent has just stopped by the kerb in front of the school gate to drop off their child.",
  "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?": "The parent's vehicle is standing by the kerb right in front of you. What do you do?",
  "Quay đầu đột ngột": "Sudden U-turn",
  "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.":
    "Slow down, keep your distance from the stopped vehicle ahead, and be ready to stop.",
  "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng.":
    "Correct! Near a school gate at drop-off time, the vehicle ahead may U-turn, open a door or stop suddenly. Riding slowly and keeping back, you stop in time.",
  "Cứ đi tiếp – xe đó đang đứng yên mà.": "Just carry on – that vehicle is standing still.",
  "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh.":
    "The parent's vehicle suddenly swings left into a U-turn, cutting right across your lane – you can't brake in time.",
  "Bấm còi rồi lách sang trái vượt lên cho nhanh.": "Sound the horn, then swerve left and overtake to save time.",
  "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp.":
    "Swerving left takes you right into the path of the U-turning vehicle – the two of you pass within inches. The horn can't make it stop in time.",
  "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.":
    "Passing a school gate at drop-off time: ride slowly and keep your distance from vehicles stopped ahead – they may U-turn suddenly.",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "In school zones you must look carefully, slow down or stop to ensure safety.",
  "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).":
    "Keep a gap of about 3 – 5 m from the vehicle ahead in busy traffic (advice from the reference material, not a figure in the law).",
  "Cửa ô tô bật mở": "A car door flies open",
  "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.":
    "A car has just parked by the kerb in front of the school gate so a parent can let their child out. You're riding right alongside the car.",
  "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?": "You're about to ride past the side of the parked car. What do you do?",
  "Cửa xe bật mở": "Car door flies open",
  "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).":
    "Slow down and ride more than a door's width away from the car (about 1 – 1.2 m or more).",
  "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em.":
    "Correct! Right after a car parks is when people inside often open the doors. You ride more than a door's width away, so even if a door flies open it won't hit you.",
  "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.": "Ride right along the side of the car to save time – it's parked and still.",
  "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường.":
    "The door flies open right in front of you – you crash straight into it. This kind of accident is very common in front of school gates.",
  "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.": "Just edge a little to the left (half a metre) and carry on.",
  "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc.":
    "Half a metre isn't enough: the door sticks out almost 1 m, and you pass the edge of the door by a hair.",
  "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.":
    "Passing a stopped or parked car: slow down and stay more than a door's width from it – a door may fly open at any moment.",
  "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu.":
    "A person opening a vehicle door must look ahead, behind and on the side of the door, and open it only when safe – people in the car are at fault if they open it carelessly.",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại.": "In school zones you must look carefully, slow down or stop.",
  "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.":
    "Keep a sideways gap of at least about 1 – 1.2 m from stopped or parked cars (advice from the reference material). Look through the rear window to see if someone inside is about to get out.",
  "Em bé lao ra từ khe hai ô tô": "A small child dashes out from between two cars",
  "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.":
    "On the other side of the road two cars are parked close together; a parent has just let their child out. The school gate is on your right.",
  "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?":
    "A small child has just run out from between the two cars, crossing the road towards the school gate. What do you do?",
  "Em bé chạy qua đường": "Small child crossing the road",
  "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.": "Brake and slow down at once, stop and let the child cross completely before going on.",
  "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn.":
    "Correct! When you see children near a school you must be ready to stop. You stop in time and the child crosses safely.",
  "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.": "Sound the horn loudly and keep your speed – the child will hear it and stop.",
  "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh.":
    "Young children who are running often don't stop – sometimes they panic and keep going – you can't brake in time.",
  "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.": "Speed up and get past before the child reaches your lane.",
  "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm.":
    "You get past first by a hair – if the child had run just a little faster, you'd have collided. Racing children for the road is extremely dangerous.",
  "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.":
    "When you see a “Children” sign or cars parked along the road near a school gate: ride slowly and watch the gaps between vehicles – children may dash out at any moment.",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường.":
    "Children under 7 must be accompanied by an adult when crossing the road – parents should not let their child cross alone.",
  "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.": "Watch the gaps between parked vehicles; the horn is no substitute for the brakes.",
  "Đám đông che vạch qua đường": "A crowd hides the zebra crossing",
  "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.":
    "At the corner of the school gate there's a breakfast cart; lots of motorbikes stopped to buy food block the pavement and road edge – you can't see the right-hand end of the zebra crossing.",
  "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?":
    "You're approaching a zebra crossing and the right side is completely hidden. What do you do?",
  "Bạn nhỏ qua đường": "Child crossing the road",
  "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.":
    "Slow right down, keep your hand ready on the brake, and be ready to stop before the zebra crossing.",
  "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch.":
    "Correct! If you can't see, assume someone is about to step out. Riding slowly, you stop in time before the crossing.",
  "Giữ tốc độ – vạch qua đường phía trước đang trống mà.": "Keep your speed – the zebra crossing ahead is empty.",
  "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh.":
    "A child steps out from behind the bikes just as you reach the crossing – you didn't see them coming, so you can't brake in time.",
  "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.": "Sound a long blast on the horn, then speed up and cross the line quickly.",
  "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe.":
    "You sweep right past the face of the child who has just stepped out – a near miss. The horn doesn't help you see people behind the crowd of bikes.",
  "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.":
    "When the view around a zebra crossing is blocked: slow right down, keep your hand ready on the brake, be ready to stop.",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại.":
    "At pedestrian crossings you must look carefully, slow down or stop.",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại.": "When visibility is limited you must look carefully, slow down or stop.",
  "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).":
    "The reference material advises slowing to below about 20 km/h when both sides of a zebra crossing are hidden (advice, not a figure in the law).",
  "Bé làm rơi mũ bảo hiểm": "A little child drops a helmet",
  "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.":
    "You're riding right behind a motorbike taking a little child to school. The child on the back keeps holding a helmet in their hands, looking around.",
  "Em đang bám khá sát sau xe chở bé. Em làm gì?": "You're following quite close behind the motorbike carrying the child. What do you do?",
  "Mũ bảo hiểm rơi": "Helmet falling",
  "Bé nhảy xuống nhặt mũ": "Child jumping off to pick up the helmet",
  "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.": "Slow down and leave a bigger gap behind the motorbike carrying the child.",
  "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp.":
    "Correct! Behind a vehicle carrying young children you must leave a wide gap. The vehicle ahead brakes hard and the child jumps off – you still stop in time.",
  "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.": "Keep your speed and stay close behind to save time.",
  "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp.":
    "The vehicle ahead brakes hard because the child dropped the helmet, and the child jumps off right behind it – you're too close and can't stop in time.",
  "Lách sang trái vượt lên trước xe chở bé.": "Swerve left and overtake the motorbike carrying the child.",
  "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách.":
    "While you're overtaking, the child jumps off on the left side to pick up the helmet – right in your path.",
  "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.":
    "Behind a vehicle carrying young children: don't tailgate, keep a wide gap – a child may drop something and suddenly jump off to pick it up.",
  "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.":
    "Don't tailgate the vehicle ahead, especially one carrying young children; leave enough distance to brake in time if it stops suddenly.",
  "Bảo vệ giơ biển dừng": "A school guard raises a stop sign",
  "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.":
    "In front of the school gate, the guard stands on the zebra crossing holding up a stop sign, leading a group of primary pupils across the road.",
  "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?":
    "The group of pupils is only halfway across; your lane is still empty. What do you do?",
  "Đoàn học sinh qua đường": "Group of pupils crossing",
  "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.":
    "Slow down, stop before the line as the guard signals, and wait for the whole group to cross.",
  "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn.":
    "Correct! When someone is directing traffic, follow their signals. You stop before the line and the whole group crosses safely.",
  "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.": "Speed up and get across the line before the pupils reach your lane.",
  "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được.":
    "You rush past right in front of the leading pupil – a near miss. Young children may suddenly run faster; you can't predict it.",
  "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.": "Carry on as normal – the guard is signalling to other vehicles.",
  "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu.": "The group has just reached your lane – you hit the leading pupil.",
  "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.":
    "When someone directing traffic holds up a stop sign in front of a school gate: stop before the line and wait for the whole group of pupils to cross.",
  "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "When meeting a group of pedestrians you must look carefully, slow down or stop to ensure safety.",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại.":
    "At pedestrian crossings, when pedestrians are crossing you must slow down or stop.",
  "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.":
    "Look from a distance and follow the directions of guards, neighbourhood wardens and student safety teams leading pupils across.",
  "Nhập vòng xoay – ai đi trước?": "Entering a roundabout – who goes first?",
  "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.":
    "You ride an e-bike from the south towards a roundabout, planning to go straight on to the north. A car is already going round the roundabout, coming from your left.",
  "Sắp tới chỗ nhập vào vòng xoay, em làm gì?": "You're nearly at the entry to the roundabout. What do you do?",
  "Xe trong vòng xoay": "Vehicle in the roundabout",
  "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.":
    "Slow down and give way to the car already going round (coming from the left), then enter.",
  "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào.":
    "Correct! At a roundabout, vehicles already going round (coming from your left) go first. Wait for the car to pass, then enter.",
  "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.": "Just go in – my bike is small, the car will steer around me.",
  "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe.":
    "The car going round can't see and avoid you in time at the entry – you crash straight into its side.",
  "Tăng tốc thật nhanh để vào trước ô tô.": "Speed up hard to get in before the car.",
  "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước.":
    "You can't win the race: the car has already reached the entry and you run into its front. At a roundabout, vehicles coming from the left go first.",
  "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.":
    "Entering a roundabout: look left, slow down, give way to vehicles already going round, then enter.",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "At junctions signed for roundabout traffic, you must give way to vehicles coming from the left.",
  "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.":
    "When approaching a junction you must look carefully and slow down (Article 22). Signal when changing direction.",
  "Xe tải ôm cua – em ở đâu?": "A truck swings round – where are you?",
  "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.":
    "You're riding in the outer ring of the roundabout to turn off to the west. To your left is a truck about to leave by the north exit.",
  "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?": "The truck signals right to leave by the north exit. What do you do?",
  "Xe tải sắp ra": "Truck about to exit",
  "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.": "Slow down, drop back behind the truck, and wait for it to leave the roundabout.",
  "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra.":
    "Correct! Behind the truck, you're where the driver can see you in the mirror and the body won't sweep into you as it swings out.",
  "Cứ chạy song song bên hông xe tải.": "Just keep riding alongside the truck.",
  "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em.":
    "You're right in the truck's right-hand blind spot. The truck swings right to exit – its body sweeps into you.",
  "Tăng tốc vượt lên trước đầu xe tải.": "Speed up and get ahead of the truck's front.",
  "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe.":
    "You slip in right in front of the truck's nose just as it turns out – the driver can't see you right below the front of the cab.",
  "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.":
    "In a roundabout, don't ride alongside or overtake large vehicles: drop back behind and let the large vehicle leave the roundabout first.",
  "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.":
    "Skills for avoiding large vehicles' blind spots (traffic police advice): don't ride alongside a truck for long, don't squeeze in front of it when it's changing direction.",
  "Xe làn trong bất ngờ cắt ra": "A car from the inner lane suddenly cuts out",
  "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.":
    "You're riding in the outer ring, carrying on to the west. A car in the inner lane, ahead on your left, wants to leave by the north exit.",
  "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?":
    "The car on your left signals right late and starts cutting into your lane. What do you do?",
  "Ô tô làn trong": "Car in the inner lane",
  "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.": "Slow down and let the car cut out first – even though you're in the right lane.",
  "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái.":
    "Correct! The car is wrong to cut across late, but giving way to avoid a crash is what keeps you safe. Watch the indicators and which way the front of cars on your left is pointing.",
  "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.": "Keep your speed – you're in the right lane, the car must wait.",
  "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn.":
    "In the right lane but still a crash: the car has cut across in front of you. Being within the law isn't enough – you have to give way to avoid an accident.",
  "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.": "Sound the horn as a warning, ease off the throttle only a little and carry on.",
  "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp.":
    "Easing off a little isn't enough – the car still cuts across in front of you. The horn can't make a vehicle that's changing direction stop in time.",
  "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.":
    "In a roundabout always watch vehicles on your left: a vehicle signalling right with its front turning outwards is about to cut out – give way first.",
  "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai.":
    "Change lanes only into an adjacent lane, signal in advance and look to ensure a safe distance – a car cutting across late is in the wrong.",
  "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).":
    "Skill: to leave a roundabout, signal right and move gradually into the outermost lane before the exit (advice, not the wording of the law).",
  "Xe máy đi tắt ngược chiều": "A motorbike takes a wrong-way shortcut",
  "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.":
    "You enter the roundabout from the south. You've looked left – no vehicles. But a motorbike is taking a wrong-way shortcut close to the edge of the roundabout.",
  "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?": "The wrong-way motorbike is heading towards you. What do you do?",
  "Đi ngược chiều": "Wrong-way rider",
  "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.": "Slow down at once, keep to the right, let the motorbike pass, then enter.",
  "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía.":
    "Correct! The other rider is in the wrong, but slowing down and giving way helps you avoid a crash. When entering a roundabout, look both ways.",
  "Cứ vào vòng xoay – em đã nhìn bên trái rồi.": "Just enter the roundabout – you've already looked left.",
  "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện.":
    "You only looked one way. The wrong-way motorbike comes from a direction you didn't expect – a head-on crash.",
  "Bóp còi thật to rồi cứ đi tiếp.": "Sound the horn loudly and carry on.",
  "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường.":
    "The horn isn't enough – the wrong-way rider is going fast and can't avoid you in time. You still have to slow down and give way.",
  "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.":
    "Looking left isn't enough when entering a roundabout: also look right and along the edge of the island – someone may be taking a wrong-way shortcut.",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai.":
    "Road users must keep to the right in their direction of travel and use the correct lane – going the wrong way round a roundabout is wrong.",
  "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.": "Defensive riding skill: don't rely on others following the law.",
  "Xe buýt tấp vào trạm ngay lối ra": "A bus pulls into a stop right by the exit",
  "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.":
    "You've just left the roundabout by the north exit. Ahead on your left is a bus, and right at the start of the road there's a bus stop.",
  "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?":
    "The bus signals right and starts pulling in to the right kerb to reach the stop. What do you do?",
  "Xe buýt vào trạm": "Bus pulling into the stop",
  "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.": "Slow down, stop behind, and let the bus pull into the stop first.",
  "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái.":
    "Correct! When you see a bus signalling right from a distance, get ready to give way. Once the bus has stopped to pick up passengers, look behind and then overtake on the left.",
  "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.": "Speed up and squeeze through on the right, between the bus and the kerb.",
  "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè.":
    "The bus is pulling in to the kerb – the gap on the right closes and you get trapped between the bus and the pavement.",
  "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.": "Keep your speed – the bus will wait for you to pass.",
  "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông.":
    "A big bus turns slowly and has a blind spot on its right – the driver can't see you right alongside.",
  "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.":
    "When you see a bus signalling right near a stop: slow down and let it pull in – don't squeeze past on the right.",
  "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại.":
    "At stops where passengers are getting on and off, drivers must look carefully, slow down or stop.",
  "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.": "Skill for avoiding a large vehicle's right-hand blind spot.",
  "Xe phía trước phanh gấp giữa vòng xoay": "The vehicle ahead brakes hard in the middle of the roundabout",
  "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.":
    "You're riding in the roundabout, with a motorbike right in front of you. The rider seems unfamiliar with the way and keeps looking at the direction signs.",
  "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?": "The motorbike ahead suddenly brakes hard to look at a sign. What do you do?",
  "Phanh gấp": "Hard braking",
  "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.": "Brake evenly with both brakes, staying in line behind the vehicle ahead.",
  "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước.":
    "Correct! Because you kept your distance beforehand, you brake in time. In a roundabout don't tailgate the vehicle ahead.",
  "Cứ đi, đợi gần sát mới phanh.": "Keep going and only brake when you get really close.",
  "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước.":
    "Braking late leaves too little stopping distance – you crash into the back of the vehicle ahead.",
  "Không phanh, lách sang trái vượt lên.": "Don't brake – swerve left and overtake.",
  "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm.":
    "You pass the vehicle ahead within inches – if there had been another vehicle on your left, you'd have crashed. Swerving to overtake in a roundabout is very dangerous.",
  "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.":
    "In a roundabout keep your distance from the vehicle ahead and be ready to brake – people unfamiliar with the way often brake suddenly.",
  "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "At road junctions, bends and so on, drivers must look carefully, slow down or stop to ensure safety.",
  "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.": "Skill: keep enough distance to brake in time, and brake evenly with both brakes.",
  "Đèn chuyển vàng": "The light turns yellow",
  "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.":
    "You're going straight towards an intersection with traffic lights. The light is green, then suddenly turns YELLOW when you're about 20 m from the stop line.",
  "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?":
    "The light has just turned yellow and you're still some way from the stop line. What do you do?",
  "Xe đề-pa sớm": "Car jumping the start",
  "Giảm tốc, dừng lại trước vạch dừng.": "Slow down and stop before the stop line.",
  "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em.":
    "Correct! On yellow you must stop before the line (unless you've already reached it). You stop safely, and the car from the side road that jumps the start doesn't touch you.",
  "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.": "Keep your speed and carry on – you can still go on yellow.",
  "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em.":
    "You enter the middle of the intersection when the light is already red – a car from the side road jumps the start and hits your side.",
  "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.": "Speed up to get through before the light turns red.",
  "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn.":
    "You rush across the intersection right in front of a car that has just moved off – a near miss. When two people are both in a hurry, accidents happen.",
  "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.":
    "Approaching an intersection: slow down; on yellow, get ready to stop before the line. Vehicles waiting at the light: don't jump the start before it's fully green.",
  "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp).":
    "On a yellow signal you must stop before the stop line (if you're already on or past the line, you may carry on).",
  "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm.":
    "A red signal means do not go – a vehicle from the side road moving off while its light is still red is breaking the law.",
  "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.":
    "Always slow down when approaching a junction so you can stop in time when the light turns yellow.",
  "Đèn đỏ – rẽ phải luôn?": "Red light – turn right anyway?",
  "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.":
    "You need to turn right at the intersection. Your light is RED, and there's no extra sign or arrow light here allowing a right turn. The cross traffic has a green light and vehicles are going straight across very fast.",
  "Đèn đỏ, em muốn rẽ phải. Em làm gì?": "The light is red and you want to turn right. What do you do?",
  "Xe đi thẳng đèn xanh": "Vehicle going straight on green",
  "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.": "Stop before the line and wait for green before turning.",
  "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn.":
    "Correct! Without an extra sign or arrow light allowing it, red means stop – even for a right turn. You wait, and the cross traffic passes safely.",
  "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.": "Turn right straight away – you don't need to wait for the light to turn right.",
  "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn.":
    "You turn out just as a vehicle going straight (on green) arrives – it hits your side right where you join the lane.",
  "Rẽ chậm chậm, vừa đi vừa quan sát.": "Turn slowly, looking as you go.",
  "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm.":
    "The vehicle going straight has to swerve and passes right by you. On red you stop – not just go slowly.",
  "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.":
    "Red means do not go, even for a right turn – unless an extra sign or arrow light allows it, and even then you must give way to vehicles going straight.",
  "Tín hiệu đèn màu đỏ là cấm đi.": "A red signal means do not go.",
  "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).":
    "Only turn right on red if an extra sign or arrow light allows it, and at the same time slow down and give way to the traffic going straight (advice from the reference material).",
  "Nắp hố ga trồi lên": "A raised manhole cover",
  "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.":
    "After last night's rain, water is still lying on the main road. In the middle of the motorbike lane ahead there's a raised manhole cover surrounded by a puddle.",
  "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?": "There's a raised manhole cover right in your path ahead. What do you do?",
  "Nắp hố ga trồi": "Raised manhole cover",
  "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.":
    "Ease off the throttle gradually from far away, check the mirror, signal, then move well over to the left, away from the manhole.",
  "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt.":
    "Correct! Seeing it from afar, ease off gradually, look and avoid it early – no hard braking or sharp swerving on a wet road.",
  "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.": "Keep your speed and ride straight over it – the manhole cover isn't very high.",
  "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái.":
    "Your front wheel hits the edge of the raised cover in the middle of the puddle – the bike jolts hard, the wheel slides, and you lose control.",
  "Đi tới sát mới phanh gấp và đánh lái tránh.": "Ride right up to it, then brake hard and swerve to avoid it.",
  "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc.":
    "Hard braking and sharp swerving in a puddle on a slippery metal cover – the bike wobbles and passes the manhole by a hair.",
  "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.":
    "When you see manhole covers, drains, or patches of sand or oil: ease off gradually from far away, hold the handlebars firmly, avoid them early – no hard braking or sudden leaning on them.",
  "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn.": "You must keep a speed suited to road and weather conditions to ensure safety.",
  "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).":
    "Avoid hard braking or sudden leaning on painted road markings and metal manhole covers (advice from the reference material).",
  "Nhóm bạn dàn hàng ngang": "A group of friends riding side by side",
  "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.":
    "Ahead, three students on e-bikes are riding three abreast, chatting as they go, taking up the whole motorbike lane and spilling into the car lane.",
  "Nhóm bạn đi chậm, che hết làn. Em làm gì?": "The group is riding slowly and blocking the whole lane. What do you do?",
  "Bạn lạng trái không xi nhan": "Rider swerving left without signalling",
  "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.":
    "Slow down and keep your distance behind; only overtake on the left when there's really enough space.",
  "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em.":
    "Correct! Groups riding side by side often change direction suddenly. You keep your distance, so even when one rider swerves left they don't touch you.",
  "Tăng ga vượt ngay bên trái nhóm bạn.": "Speed up and overtake the group straight away on the left.",
  "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau.":
    "Just as you overtake, the outermost rider swerves left without signalling – your two bikes hook together.",
  "Bấm còi liên tục rồi lách sát qua bên trái nhóm.": "Sound the horn repeatedly, then squeeze past close on the group's left.",
  "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa.":
    "A rider is startled and swerves left, and you pass right by them – a near miss. Only tap the horn lightly from a distance.",
  "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.":
    "Riding an e-bike: ride in single file, not side by side. Meeting a group riding abreast: keep your distance, tap the horn lightly from afar, overtake only when there's enough space.",
  "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một.":
    "Riders of non-motorised vehicles (including e-bikes) may only ride in single file.",
  "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2).":
    "Riding side by side is not allowed (applies to bicycles and e-bikes under Article 31(2)).",
  "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).":
    "Tap the horn lightly from a distance as a warning and only overtake on the left when there's enough space (advice from the reference material).",
  "Xe tải lớn vượt sát bên": "A big truck overtakes close alongside",
  "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.":
    "On a wide main road there's a slow motorbike ahead of you. Behind, in the car lane on the left, a big truck is coming up very fast.",
  "Xe phía trước đi chậm, em muốn vượt. Em làm gì?": "The vehicle ahead is slow and you want to overtake. What do you do?",
  "Xe tải chạy nhanh": "Fast-moving truck",
  "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.":
    "Slow down and stay behind the slow vehicle, keep to your lane on the right, and hold the handlebars firmly.",
  "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng.":
    "Correct! You keep to the right-hand lane, more than 1.5 m from the truck – the truck's draught doesn't make you wobble.",
  "Lấn sang làn ô tô để vượt xe chậm cho nhanh.": "Move into the car lane to overtake the slow vehicle quickly.",
  "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh.":
    "Just as you move into the car lane, the truck bears down from behind – the driver can't avoid you in time.",
  "Đi sát vạch chia làn để lách qua xe chậm.": "Ride along the lane divider line to squeeze past the slow vehicle.",
  "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo.":
    "The truck sweeps past just a few hand-spans from you – its draught pushes and then pulls, making your handlebars sway.",
  "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.":
    "Keep to the right-hand lane; when a large vehicle speeds past alongside: keep a wide sideways gap, hold the handlebars firmly, don't drift out of your lane.",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng.":
    "On a one-way carriageway with lane markings, non-motorised vehicles (including e-bikes) must use the rightmost lane.",
  "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).":
    "Keep a sideways gap of at least about 1.5 m from large vehicles and hold the handlebars firmly (advice from the reference material).",
  "Ngược nắng sáng sớm": "Riding into the early-morning sun",
  "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.":
    "At 6:40 in the morning you're riding towards the rising sun – it shines straight into your eyes, making it very hard to see the light's colour and the brake lights of the vehicle ahead.",
  "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?":
    "You're approaching an intersection and the glare means you can't see the light clearly. What do you do?",
  "Xe phía trước phanh": "Vehicle ahead braking",
  "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.":
    "Slow down from far away, widen the gap to the vehicle ahead, and watch how the surrounding traffic is moving.",
  "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp.":
    "Correct! If you can't see clearly, ride slowly and leave a wide gap. The vehicle ahead brakes for the yellow light, and you still stop in time.",
  "Giữ tốc độ, nheo mắt cố nhìn màu đèn.": "Keep your speed and squint to try to see the light's colour.",
  "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng.":
    "You can't see the brake lights of the vehicle ahead in the glare – you ram straight into the back of the stopped vehicle.",
  "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.": "Follow the vehicle ahead – when it goes, you go; when it stops, you stop.",
  "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay.":
    "The vehicle ahead brakes hard and you brake late – stopping just a hand-span from its back.",
  "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.":
    "Riding into the sun or in fog: slow down from far away, widen the gap, watch how traffic moves around the junction – don't guess the light's colour.",
  "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "You must keep a speed suited to the weather and other conditions to ensure safety.",
  "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).":
    "Use glasses or an anti-glare visor; slow down early from far away (advice from the reference material).",
  "Từ đường nhánh ra đường chính": "From a side road onto a main road",
  "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.":
    "You're on a side road, about to come out onto a main road to TURN LEFT. Houses on both corners block the view, and there's a sign at the end of the side road. Traffic on the main road is coming both ways.",
  "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?": "You're nearly at the end of the side road. What do you do to turn left safely?",
  "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.":
    "Slow down, stop completely before the stop line, look left, look right – wait until both vehicles on the main road have passed before turning.",
  "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ.":
    "Correct! You're on the side road, so you must give way to vehicles on the main road coming from ANY direction. Stop at the line, look both ways (the corner houses block the view), wait for the motorbike on the left and the car on the right to pass, then turn.",
  "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.": "Stop and look left; as soon as the motorbike has passed, turn.",
  "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa.":
    "You only looked one way! Turning left means crossing both directions of the main road – the car on the right is coming and hits you. Coming onto a main road, look left, look right, and look left again.",
  "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.":
    "No need to stop – just slow down and turn; vehicles on the main road will see you and give way.",
  "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường.":
    "Vehicles on the main road do NOT have to give way to you – you, coming from the side road, are the one who must give way. The corner house blocks your view, so you don't see the motorbike coming fast from the left: the two of you crash in the middle of the road.",
  "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.":
    "From a side road onto a main road: stop at the line, look both ways, give way to vehicles on the main road coming from any direction, then go.",
  "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới.":
    "A vehicle coming from a side road must give way to vehicles on the main road coming from any direction.",
  'Biển ở đầu đường nhánh – R.122 "Dừng lại" hoặc W.208 "Giao nhau với đường ưu tiên" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.':
    "The sign at the end of the side road – R.122 “Stop” or W.208 “Junction with a priority road” (QCVN 41:2024) – both tell you you're on the non-priority road. Blind corner: creep slowly up to the line and look left – right – left.",
  "Xe cứu thương hú còi phía sau": "An ambulance sounds its siren behind you",
  "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.":
    "You're in the motorbike lane on a main road. Ahead is a motorbike with a bulky load going very slowly. Behind, a siren wails: an AMBULANCE is speeding up in the left lane, red lights flashing. There's another motorbike behind you too.",
  "Xe cứu thương đang tới gần phía sau. Em làm gì?": "The ambulance is getting close behind you. What do you do?",
  "Tiếng còi hú phía sau": "Siren behind you",
  "Xe cứu thương làm nhiệm vụ": "Ambulance on an emergency call",
  "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.":
    "Signal right, slow down gradually, keep close to the right kerb behind the loaded motorbike – let the ambulance pass.",
  "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo.":
    "Correct! When a priority vehicle signals, you must slow down and keep close to the right edge (or stop) to give way. Slow down GRADUALLY so the motorbike behind can slow down too.",
  "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.":
    "Speed up and swerve into the left lane to overtake the loaded motorbike quickly before the ambulance arrives.",
  "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em.":
    "You must not overtake when a priority vehicle is coming! You swerve right into the lane the ambulance is speeding along – it can't avoid you and hits you.",
  "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.": "Brake hard and stop dead in the middle of the lane to give way.",
  "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề.":
    "Stopping to give way to a priority vehicle is right, but stopping dead suddenly without checking the mirror: the motorbike behind you can't brake in time and nearly rams your back. Slow down gradually, signal right, pull in to the kerb.",
  "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.":
    "When you hear a siren or see a priority vehicle's lights: slow down gradually, keep close to the right edge or stop to give way; don't overtake, don't swerve into the priority vehicle's lane.",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở.":
    "When a priority vehicle signals: slow down, keep close to the right edge of the road or stop to give way, and do not obstruct it.",
  "Không được vượt xe khi gặp xe ưu tiên.": "Overtaking is not allowed when meeting a priority vehicle.",
  "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.":
    "Before slowing down hard, glance in the mirror to check behind; slow down gradually so the vehicle behind can react.",
  "Đèn xanh – xe chữa cháy lao tới": "Green light – a fire engine races in",
  "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.":
    "You're going straight across an intersection and your light is GREEN. On the left, a fire engine with its siren wailing and red lights flashing is racing towards the intersection even though its light is red. The car beside you going the same way has slowed down.",
  "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?": "The light is green and a fire engine is racing in from the left. What do you do?",
  "Tiếng còi hú từ bên trái": "Siren from the left",
  "Xe chữa cháy làm nhiệm vụ": "Fire engine on an emergency call",
  "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.":
    "Slow down, stop before the stop line, let the fire engine pass, then carry on – even though the light is green.",
  "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy.":
    "Correct! A fire engine on an emergency call may go regardless of the traffic lights. When a priority vehicle signals, everyone must slow down or stop to give way – on green too.",
  "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.": "Green is my right of way – just keep my speed and carry on.",
  "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư.":
    "A green light doesn't mean a priority vehicle has to give way to you. The fire engine is very heavy and can't stop in time – it hits you in the middle of the intersection.",
  "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.": "Sound the horn and speed up to get through the intersection before the fire engine.",
  "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ.":
    "The fire engine is very fast and very heavy and can't stop in time – even speeding up you can't get through, and you're hit in the middle of the intersection. Racing a priority vehicle is extremely dangerous and holds up a vehicle on an emergency call.",
  "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.":
    "Priority vehicles (fire engines, ambulances, police…) on an emergency call may go regardless of the lights: when you hear the siren or see the priority lights, slow down and stop to give way – even on green.",
  "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông.": "Priority vehicles are allowed to go regardless of traffic lights.",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường.":
    "When a priority vehicle signals: slow down, keep close to the right edge or stop to give way.",
  "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.":
    "Approaching an intersection, even on green: listen for sirens and look both ways before entering the middle.",
  "Vượt xe ở khúc cua khuất": "Overtaking on a blind bend",
  "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.":
    "You're about to enter a sharp left-hand bend; a fence on the inside of the bend blocks the view. Ahead is a slow motorbike with a bulky load. The centre line is a solid yellow line.",
  "Xe chở hàng phía trước đi chậm quá. Em làm gì?": "The loaded motorbike ahead is going too slowly. What do you do?",
  "Xe chở hàng cồng kềnh": "Motorbike with a bulky load",
  "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.":
    "Don't overtake. Slow down, stay behind the loaded motorbike and keep a good distance until you're right through the bend.",
  "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo.":
    "Correct! On bends with limited visibility overtaking is forbidden; the solid yellow line also forbids crossing into the other lane. You kept your distance, so when the loaded motorbike slows for the bend, you can slow down too.",
  "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.":
    "Speed up and cross into the left lane to overtake the loaded motorbike before the bend.",
  "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh.":
    "The inside of the bend is hidden by the wall, so you can't see oncoming traffic. While you're in the left lane, a car comes round the bend – head to head, with nowhere to escape.",
  "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.": "Stay right behind the loaded motorbike and overtake as soon as there's room.",
  "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường.":
    "The loaded motorbike slows into the bend, its bulky load sticking out behind – you're following too closely and nearly crash into the load. Behind a loaded vehicle, leave more distance than usual.",
  "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.":
    "Blind bend, solid yellow line: don't overtake, slow down, keep your distance from the vehicle ahead – especially one with a bulky load.",
  "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế.": "Overtaking is not allowed on bends with limited visibility.",
  'Biển W.201a "Chỗ ngoặt nguy hiểm" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.':
    "Sign W.201a “Dangerous bend” (to the left) warns of the bend ahead: slow down before entering it and keep to your lane.",
  "Xe tải ôm cua rộng": "A truck takes a bend wide",
  "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.":
    "You're about to enter a sharp left-hand bend. Over the wall on the inside of the bend, you can see the roof of a big truck coming quite fast from the other side. There's a motorbike behind you.",
  "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?": "You're about to enter the bend and a big truck is coming the other way. What do you do?",
  "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.": "Slow down, keep to the right edge, and let the truck get through the bend.",
  "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em.":
    "Correct! When two vehicles going opposite ways pass each other, slow down and keep to the right. You slow down and keep to the right edge – the truck gets through the bend without touching you.",
  "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.":
    "It's my lane, so ride in the middle of it and keep my speed – the truck has to avoid me.",
  "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải.":
    "You're in your own lane, but a long truck can't take the bend tightly – its body sweeps into your lane. Keeping your speed in the middle of the lane means crashing straight into the truck's body.",
  "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.": "Keep to the right edge but keep your speed to get through the bend quickly.",
  "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe.":
    "Keeping right is correct, but without slowing down you meet the truck exactly where its body sticks out the most – you nearly scrape its cargo box.",
  "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.":
    "Entering a bend and meeting a large vehicle coming the other way: slow down and keep to the right – long vehicles always take bends wide, using your lane too.",
  "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "When two vehicles going opposite ways pass each other: slow down and keep to the right in your direction of travel.",
  "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.":
    "When long trucks and coaches go round bends, their bodies sweep much wider than the front wheels – don't ride along the centre line on bends.",
  "Đèn đỏ nháy ở đường ray": "Flashing red light at a railway crossing",
  "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.":
    "You're about to go over a level crossing (the tracks cross the road at an angle). The red lights start flashing, the bell rings, and the barrier is about to come down.",
  "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?": "The red lights at the crossing are flashing and the bell is ringing. What do you do?",
  "Tàu hoả": "Train",
  "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.":
    "Slow down and stop on the right side of the road before the stop line – wait until the train has completely passed and the barrier opens before going.",
  "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối.":
    "Correct! Flashing red lights and a ringing bell mean you must stop before the line. A train is very heavy and can't brake in time – because you stopped, you're completely safe.",
  "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.": "The barrier isn't all the way down yet – just keep going to get across in time.",
  "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới.":
    "The train arrives faster than you thought – you're in the middle of the tracks when it bears down on you.",
  "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.": "Speed up hard to get over the tracks before the train arrives.",
  "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi.":
    "You get over the tracks just ahead of the train – one beat slower, or a wheel caught in the rail, and there'd be no way back.",
  "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.":
    "At a level crossing: flashing red lights, a ringing bell or a barrier coming down mean STOP before the line. Crossing tracks at an angle: slow down and turn so you cross nearly at right angles to the rails.",
  "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "When the red lights flash, the bell rings, or the road barrier is moving or closed, you must stop on the right side of your road, before the stop line.",
  "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại.":
    "Where a road crosses a railway at the same level you must look carefully, slow down or stop.",
  "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).":
    "When crossing tracks at an angle: slow down and turn so your wheels cross almost at right angles to the rails – to avoid getting stuck or skidding (advice from the reference material).",
  "Cầu vượt cấm xe đạp điện": "Flyover closed to e-bikes",
  "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.":
    "Ahead is a flyover for cars only (with a sign banning bicycles and e-bikes). Motorbikes and e-bikes must take the service road on the right.",
  "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?": "You're nearly at the foot of the flyover; going over it would be shorter. What do you do?",
  "Ô tô lên cầu": "Car going up the flyover",
  "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.": "Obey the prohibition sign and carry on into the service road on the right.",
  "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu.":
    "Correct! A prohibition sign means don't go in. The service road is safe – you don't have to compete for the lane with cars speeding up the flyover.",
  "Chuyển sang làn trái để lên cầu cho gần.": "Move into the left lane to go over the flyover – it's shorter.",
  "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em.":
    "The lane up the flyover is a high-speed car lane – a car behind bears down and can't avoid you.",
  "Lên cầu nhưng đi sát mép phải cầu cho an toàn.": "Go over the flyover but keep close to its right edge to be safe.",
  "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm.":
    "Cars rush past right beside you on the left, with the railing on your right – nowhere to escape. Keeping to the edge doesn't remove the danger.",
  "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.":
    "Look out for prohibition and lane signs well before flyovers and underpasses; e-bikes and motorbikes take the service road as directed.",
  "Biển báo cấm để biểu thị các điều cấm.": "Prohibition signs indicate things that are forbidden.",
  "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ.":
    "Road users must keep to the right lane and section of road as prescribed and obey road signs and signals.",
  "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.":
    "Look out for lane and prohibition signs about 50 m before the structure so you can move into the service road in time (advice from the reference material). The sign codes in the scene are illustrations.",
  "Sắp trễ giờ – có nên len lỏi?": "About to be late – weave through traffic?",
  "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.":
    "6:55 – in front of the school gate the traffic is inching forward. You're afraid of being late for class. Ahead there's a narrow gap between two motorbikes.",
  "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?":
    "The traffic ahead is slowing down, and there's a narrow gap between two vehicles. What do you do?",
  "Xe bên cạnh nhích sang": "Vehicle beside you edging over",
  "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.": "Stay calm, slow down, and follow in line behind the vehicle ahead.",
  "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai.":
    "Correct! Being a few seconds late is fine – scraping another bike and falling is what really makes you late. You follow in line and keep your distance, so you don't touch anyone.",
  "Tăng ga lách vào khe giữa hai xe để lên trước.": "Speed up and squeeze into the gap between the two vehicles to get ahead.",
  "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã.":
    "The vehicle on the left edges over just as you squeeze in – handlebars hook together and both bikes fall.",
  "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.": "Go more slowly but still squeeze into the gap between the two vehicles.",
  "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn.":
    "The narrow gap closes in front of you – you have to brake hard, your handlebars brushing past your friend's bike.",
  "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.":
    "Even when it's nearly time for class, follow in line and keep your distance – weaving through heavy traffic easily causes scrapes and pile-ups.",
  "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng.": "The law strictly forbids weaving and swerving in traffic.",
  "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.":
    "Leave a few minutes earlier so you don't have to hurry; stay calm and move in turn, in line.",
  "Rẽ trái vào cổng trường": "Turning left into the school gate",
  "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.":
    "You're coming from the north; the school gate is on the other side of the road (on your left). A motorbike is coming straight towards you from the opposite direction.",
  "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?":
    "You're about to turn left into the school gate, crossing the oncoming traffic. What do you do?",
  "Xe đi thẳng": "Vehicle going straight",
  "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.":
    "Keep signalling left, slow down, stop and let vehicles going straight pass before turning.",
  "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng.":
    "Correct! Turning left across oncoming traffic means giving way to vehicles going straight. Wait a few seconds and turn into the gate once the road is clear.",
  "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.": "Turn straight away – the other rider will see your signal and stop.",
  "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm.":
    "Signalling only tells others your intention; it doesn't give you the right to go first. The vehicle going straight arrives just as you cut across – a collision.",
  "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.": "Speed up and turn quickly to get through before the other vehicle arrives.",
  "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm.":
    "You only just sweep past the front of the vehicle going straight – a moment slower and you'd have collided.",
  "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.":
    "Turning left into the school gate: signal early, slow down, give way to oncoming vehicles going straight, and turn only when the road is clear.",
  "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác.":
    "Before changing direction you must look, slow down and signal your turn; only change direction when it's safe and doesn't obstruct other people or vehicles.",
  "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).":
    "The reference material advises signalling from about 30 m before the gate and following the traffic directions of guards and student safety teams (advice).",
  "Leo vỉa hè cho nhanh?": "Ride up onto the pavement to save time?",
  "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.":
    "The road in front of the school gate is jammed. A few students ride up onto the pavement and head straight for the gate. A student is walking the other way along the pavement.",
  "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?": "The traffic is at a standstill and the pavement on the right is empty. What do you do?",
  "Bạn đi bộ trên vỉa hè": "Student walking on the pavement",
  "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.":
    "Stop and queue behind the vehicle ahead; at the gate, get off and walk your bike into the bike shed.",
  "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm.":
    "Correct! The pavement belongs to pedestrians. You queue, get off at the gate and walk your bike in – nobody gets hit.",
  "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.": "Ride up onto the pavement and head straight for the gate to save time.",
  "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ.":
    "People walking on the pavement don't expect a bike to come at them – you hit the student who's walking.",
  "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.": "Ride up onto the pavement but go slowly, sounding the horn to ask people to make way.",
  "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm.":
    "The student walking has to stop dead to dodge your bike – you're just a hand-span apart. Riding on the pavement is wrong, even slowly.",
  "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.":
    "Even in a traffic jam, don't ride onto the pavement. At the school gate: get off and walk your bike into the bike shed.",
  "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33.":
    "Riders of bicycles and power-assisted bicycles (including e-bikes) must not do the things listed in Article 33(3).",
  "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác.":
    "…including: riding into the part of the road reserved for pedestrians and other vehicles.",
  "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.":
    "At the school gate limit line: get off, switch off the motor, and walk your bike into the bike shed as the school requires.",
  "Khu dân cư, hẻm nhỏ": "Residential areas, small alleys",
  "Ngõ, hẻm, hàng quán ven đường": "Lanes, alleys, roadside stalls",
  "Qua trường tiểu học": "Past the primary school",
  "Cổng trường, vạch qua đường giờ cao điểm": "School gate, zebra crossing at rush hour",
  "Vòng xoay": "Roundabout",
  "Bùng binh nhiều làn, xe tải, xe buýt": "Multi-lane roundabout, trucks, buses",
  "Ngã tư có đèn": "Intersection with traffic lights",
  "Đại lộ, đèn tín hiệu, mặt đường xấu": "Boulevard, traffic lights, poor road surface",
  "Ngã ba, khúc cua, xe ưu tiên": "T-junctions, bends, priority vehicles",
  "Biển báo, đường nhánh ra đường chính, khúc cua khuất, nhiều xe cùng lúc": "Signs, side road onto main road, blind bends, many vehicles at once",
  "Cầu vượt, đường ray": "Flyovers, railway tracks",
  "Dốc cầu, đường gom, đường sắt cắt ngang": "Flyover ramps, service roads, railway crossings",
  "Cổng trường": "School gate",
  "Giờ vào lớp, rẽ vào cổng, nhà xe": "Arriving for class, turning into the gate, bike shed",
  "Phụ lục B": "Appendix B",
  "Phụ lục C": "Appendix C",
  "Phụ lục D": "Appendix D",
  "Phụ lục E": "Appendix E",
  Em: "You",
  "An toàn": "Safe",
  "Suýt va chạm": "Near miss",
  "Va chạm": "Collision",
  "Đã lưu vào tài khoản của em": "Saved to your account",
  "<l>Đăng nhập</l> để lưu kết quả các tình huống em đã làm.": "<l>Sign in</l> to save your results for the scenarios you've done.",
  "Tài khoản chưa được lưu kết quả – <l>xem cần làm gì</l>.": "Your account can't save results yet – <l>see what's needed</l>.",
  "Đang tải tình huống…": "Loading scenario…",
  "Tình huống {n}": "Scenario {n}",
  "Xem tình huống": "Watch the scenario",
  "Quan sát kỹ…": "Watch carefully…",
  "thân xe chỉ cách {m} m": "the vehicles were only {m} m apart",
  "Em chọn: {lua_chon}": "You chose: {lua_chon}",
  "Đọc lời giải thích": "Read the explanation aloud",
  "Ghi nhớ: {bai_hoc}": "Remember: {bai_hoc}",
  "Xem lại": "Replay",
  "Chọn cách khác": "Choose another way",
  "Tình huống tiếp": "Next scenario",
  "Xem chuyện gì xảy ra…": "Watch what happens…",
  "Cảnh 3D tình huống: {ten}": "3D scenario scene: {ten}",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bảng bên cạnh.": "Your device can't display 3D – you can still read and choose in the panel beside it.",
  "Thân xe chỉ cách {m} m": "The vehicles were only {m} m apart",
  "Đọc giải thích để biết vì sao": "Read the explanation to find out why",
  "Về danh sách tình huống": "Back to the scenario list",
  "Tình huống": "Scenarios",
  "Nhìn từ trên cao": "View from above",
  "Nhìn sau lưng xe em": "View from behind your bike",
  "Trên cao": "Above",
  "Sau lưng": "Behind",
  "Biến thể số {n}": "Variant no. {n}",
  "Tình huống gốc": "Original scenario",
  "Cảnh khác: máy dựng lại tình huống này với xe, tốc độ, vị trí khác":
    "Another scene: the computer rebuilds this scenario with different vehicles, speeds and positions",
  "Cảnh khác": "Another scene",
  "In mã QR tình huống này": "Print the QR code for this scenario",
  "Biển báo trong cảnh": "Signs in the scene",
  "Biển số {so}": "Sign {so}",
  "{nguon}, {phu_luc} (trang {trang}). Hình vẽ đơn giản hoá theo quy cách Điều 11, Bảng 1.":
    "{nguon}, {phu_luc} (page {trang}). Drawings simplified following the specifications in Article 11, Table 1.",
  "Căn cứ": "Basis",
  "{dieu}, {khoan} Luật 36/2024/QH15: {y}": "Law 36/2024/QH15, {dieu}, {khoan}: {y}",
  "Cảnh mô phỏng minh hoạ, tốc độ / khoảng cách là thông số trò chơi.": "The scene is an illustrative simulation; speeds and distances are game settings.",
  "Tính minh bạch": "Transparency",
  "Chọn tình huống": "Choose a scenario",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bên cạnh.": "Your device can't display 3D – you can still read and choose alongside.",
  "Mở toàn màn hình": "Open full screen",
  "Học đường – Học từ đường": "School Road – Learning from the Road",
  "Tình huống trên đường đến trường": "Situations on the way to school",
  "Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà.":
    "Each 3D scenario lasts about a minute: watch – stop right at the moment of danger – choose what to do – see the consequences straight away. Teachers print QR codes for the scenarios that match the area around their school (roundabouts, intersections, school gates…) for students to scan in class or at home.",
  "Không dùng điện thoại khi đang đi trên đường": "Don't use your phone while you're on the road",
  "Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.":
    "Scan the codes and watch the scenarios in class, at home, or once you've stopped safely. Holding a phone while riding easily causes accidents.",
  "Tình huống ngẫu nhiên": "Random scenario",
  "Máy dựng lại một tình huống với xe, tốc độ, vị trí, màu sắc khác – hàng nghìn cảnh không trùng, cùng bài học. Mỗi cảnh đều được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.":
    "The computer rebuilds a scenario with different vehicles, speeds, positions and colours – thousands of unique scenes with the same lesson. Every scene is checked by simulation: choose correctly and you're safe, choose wrongly and it's dangerous.",
  "Chơi cảnh ngẫu nhiên": "Play a random scene",
  "Xe nào đi trước?": "Who goes first?",
  "Ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên – máy sinh nút giao mới và giải theo Luật 36/2024 + QCVN 41:2024, có lời giải từng bước kèm căn cứ.":
    "T-junctions, intersections and roundabouts with signs, lights and priority vehicles – the computer generates new junctions and solves them under Law 36/2024 + QCVN 41:2024, with step-by-step solutions and legal basis.",
  "Luyện nhường đường": "Practise giving way",
  "Em đã xử lý đúng {n}/{tong} tình huống. Làm lại những tình huống chưa có dấu ✓ nhé!":
    "You've handled {n}/{tong} scenarios correctly. Redo the ones without a ✓!",
  "In mã QR cả chặng ({n})": "Print QR codes for the whole stage ({n})",
  "Đã xử lý đúng": "Handled correctly",
  "Chưa chọn đúng": "Not yet correct",
  "Vào tình huống": "Open scenario",
  "Mã QR": "QR code",
  "Sắp có": "Coming soon",
  "Các chặng sắp có": "Stages coming soon",
  "Mã QR: {ten}": "QR code: {ten}",
  "Quét ở lớp hoặc ở nhà – KHÔNG dùng điện thoại khi đang lái xe.": "Scan in class or at home – DON'T use your phone while riding.",
  "Chặng {ten}": "Stage: {ten}",
  "Tất cả tình huống": "All scenarios",
  "In mã QR – {ten}": "Print QR codes – {ten}",
  "In ({n} thẻ)": "Print ({n} cards)",
  "Dán ở lớp, bảng tin, nhà xe (chỗ học sinh đã dừng xe) – không dán ở nơi học sinh phải dừng giữa đường để quét.":
    "Put them up in classrooms, on notice boards or in the bike shed (where students have already stopped) – not where students would have to stop in the road to scan.",
  "XE MÁY, XE ĐẠP ĐIỆN → ĐƯỜNG GOM": "MOTORBIKES, E-BIKES → SERVICE ROAD",
  "TRƯỜNG TIỂU HỌC": "PRIMARY SCHOOL",
  "TRƯỜNG THPT": "HIGH SCHOOL",
};
export default dict;
