// Từ điển Bài học (Kiến thức) (en) – MT-015 GĐ3. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Biển báo quanh trường": "Signs around school",
  "Nhận ra 4 nhóm biển báo chính nhờ hình dạng và màu sắc.": "Recognise the 4 main sign groups by shape and colour.",
  "Biển báo là “lời nhắn” của con đường. Chỉ cần nhớ hình dạng và màu sắc, bạn đã đoán được biển đó muốn nói gì – kể cả khi chưa đọc kịp chữ.":
    "Road signs are the road’s “messages”. Just remember the shape and colour and you can guess what a sign means – even before you have time to read the words.",
  "Biển báo cấm: hình tròn, viền đỏ, nền trắng – cho biết điều KHÔNG được làm.":
    "Prohibitory signs: round, red border, white background – they tell you what you must NOT do.",
  "Biển báo nguy hiểm và cảnh báo: hình tam giác, viền đỏ, nền vàng – báo trước nguy hiểm để bạn chủ động phòng tránh.":
    "Danger and warning signs: triangle, red border, yellow background – they warn you of danger ahead so you can avoid it.",
  "Biển hiệu lệnh: hình tròn, nền xanh lam – cho biết điều BẮT BUỘC phải làm.": "Mandatory signs: round, blue background – they tell you what you MUST do.",
  "Biển chỉ dẫn: hình vuông hoặc chữ nhật, nền xanh lam – cung cấp thông tin, chỉ đường.":
    "Information signs: square or rectangle, blue background – they give information and directions.",
  "Gần trường học thường có biển cảnh báo “Trẻ em” và “Đường người đi bộ cắt ngang”: hãy đi chậm và quan sát.":
    "Near schools there are often “Children” and “Pedestrian crossing” warning signs: slow down and look around.",
  "Biển tam giác vàng có hình hai bạn nhỏ nghĩa là gì?": "What does a yellow triangle sign with two children mean?",
  "Biển cảnh báo “Trẻ em”: phía trước gần trường học, nơi vui chơi. Người lái xe phải giảm tốc độ và chú ý quan sát.":
    "“Children” warning sign: there is a school or play area ahead. Drivers must slow down and watch carefully.",
  "Biển tam giác vàng có hình người đi bộ báo điều gì?": "What does a yellow triangle sign with a walking person warn about?",
  "Sắp tới chỗ có vạch cho người đi bộ qua đường. Người lái xe giảm tốc độ và nhường đường cho người đi bộ.":
    "A pedestrian crossing is coming up. Drivers slow down and give way to pedestrians.",
  "Biển tròn đỏ có vạch trắng nằm ngang nghĩa là gì?": "What does a round red sign with a horizontal white bar mean?",
  "Biển cấm “Cấm đi ngược chiều”: không được đi vào theo chiều đặt biển – xe đạp, xe đạp điện cũng vậy.":
    "The “No entry” prohibitory sign: you may not enter in the direction the sign faces – bicycles and e-bikes included.",
  "Biển vuông xanh có hình người trên vạch kẻ là biển gì?": "What is the blue square sign with a person on stripes?",
  "Biển chỉ dẫn vị trí dành cho người đi bộ sang đường. Hãy qua đường đúng chỗ này.":
    "An information sign showing where pedestrians cross. Cross the road right here.",
  "Biển báo nguy hiểm và cảnh báo có hình dạng, màu sắc thế nào?": "What shape and colour are danger and warning signs?",
  "Tròn, nền xanh lam": "Round, blue background",
  "Tam giác, viền đỏ, nền vàng": "Triangle, red border, yellow background",
  "Vuông, nền xanh lam": "Square, blue background",
  "Tròn, viền đỏ, nền trắng": "Round, red border, white background",
  "Tam giác viền đỏ nền vàng là nhóm biển nguy hiểm và cảnh báo.": "A red-bordered yellow triangle belongs to the danger and warning group.",
  "Gặp biển “Trẻ em” gần cổng trường, người lái xe nên làm gì?": "Seeing a “Children” sign near the school gate, what should a driver do?",
  "Tăng tốc để đi qua nhanh": "Speed up to get past quickly",
  "Giảm tốc độ, chú ý quan sát": "Slow down and watch carefully",
  "Bấm còi liên tục": "Honk continuously",
  "Không cần làm gì": "Do nothing",
  "Biển cảnh báo trẻ em nhắc người lái xe đi chậm lại và quan sát kỹ.": "The children warning sign reminds drivers to slow down and look carefully.",
  "Biển hình tròn, nền xanh lam thuộc nhóm nào?": "Which group does a round sign with a blue background belong to?",
  "Biển cấm": "Prohibitory sign",
  "Biển chỉ dẫn": "Information sign",
  "Biển hiệu lệnh": "Mandatory sign",
  "Biển cảnh báo": "Warning sign",
  "Biển hiệu lệnh (tròn, xanh lam) cho biết điều bắt buộc phải làm.": "Mandatory signs (round, blue) tell you what you must do.",
  "QCVN 41:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ": "QCVN 41:2024/BGTVT – National technical regulation on road signs and signals",
  "Đối chiếu hình dạng, màu sắc và tên gọi biển báo với phụ lục của quy chuẩn.":
    "Check the shapes, colours and names of signs against the regulation’s appendices.",
  "Đi xe đạp điện, xe máy điện an toàn": "Riding e-bikes and electric motorbikes safely",
  "Những quy tắc cần nhớ mỗi ngày trên đường đến trường.": "Rules to remember every day on the way to school.",
  "Nhiều bạn tự đi xe đạp điện đến trường. Xe chạy êm và nhanh hơn xe đạp nên càng cần quan sát kỹ và đi đúng quy tắc.":
    "Many students ride e-bikes to school on their own. They are quiet and faster than bicycles, so you need to look carefully and follow the rules even more.",
  "Luôn đội mũ bảo hiểm và cài quai đúng quy cách khi đi xe đạp điện, xe máy điện.":
    "Always wear a helmet and fasten the strap properly when riding an e-bike or electric motorbike.",
  "Đi bên phải theo chiều đi, đúng làn dành cho loại xe của mình.": "Keep to the right in your direction of travel, in the lane for your type of vehicle.",
  "Không dàn hàng ngang, không lạng lách, đánh võng, không buông cả hai tay.":
    "Don’t ride side by side, don’t weave or zigzag, and never take both hands off the handlebars.",
  "Không che ô, không đeo tai nghe khi đang lái xe – luật cấm dùng ô, thiết bị âm thanh. Lời khuyên an toàn: dừng xe ở nơi an toàn rồi mới dùng điện thoại.":
    "Don’t hold an umbrella or wear earphones while riding – the law bans umbrellas and audio devices. Safety advice: stop somewhere safe before using your phone.",
  "Không chở quá số người cho phép, không chở vật cồng kềnh.": "Don’t carry more people than allowed or bulky loads.",
  "Từ 18 giờ đến 6 giờ sáng hôm sau phải dùng đèn hoặc có báo hiệu phía trước và phía sau xe. Lời khuyên an toàn: trời mưa, chạng vạng cũng nên bật đèn; kiểm tra phanh, đèn, còi trước khi đi.":
    "From 18:00 until 06:00 the next morning you must use lights or have signals at the front and rear of the bike. Safety advice: turn your lights on at dusk or in the rain too; check brakes, lights and horn before setting off.",
  "Bạn chưa đủ 16 tuổi: chỉ đi xe đạp, xe đạp điện – không được điều khiển xe máy điện, xe gắn máy.":
    "Under 16: you may only ride bicycles and e-bikes – not electric motorbikes or mopeds.",
  "Đi xe đạp điện có cần đội mũ bảo hiểm không?": "Do you need a helmet on an e-bike?",
  "Có! Đi xe đạp điện cũng phải đội mũ bảo hiểm và cài quai đúng quy cách.": "Yes! On an e-bike you must also wear a helmet and fasten the strap properly.",
  "Vì sao không được đi dàn hàng ngang?": "Why mustn’t you ride side by side?",
  "Dàn hàng ngang chiếm đường, cản trở xe khác. Xe phía sau – nhất là xe lớn – có thể không kịp tránh.":
    "Riding side by side takes up the road and blocks other vehicles. Vehicles behind – especially large ones – may not be able to avoid you in time.",
  "Trời chưa tối hẳn có cần bật đèn?": "Do you need lights if it isn’t fully dark yet?",
  "Nên bật. Luật bắt buộc dùng đèn từ 18 giờ đến 6 giờ sáng hôm sau; lúc chạng vạng, trời mưa, bật đèn giúp bạn nhìn rõ đường và giúp người khác nhìn thấy bạn.":
    "You should. The law requires lights from 18:00 to 06:00 the next morning; at dusk or in the rain, lights help you see the road and help others see you.",
  "Đeo tai nghe nghe nhạc khi đi xe có sao không?": "Is it OK to listen to music on earphones while riding?",
  "Rất nguy hiểm: bạn sẽ không nghe thấy còi xe, tiếng xe lớn đến gần. Hãy cất tai nghe khi lái xe.":
    "Very dangerous: you won’t hear horns or large vehicles coming close. Put your earphones away while riding.",
  "Bạn 14 tuổi. Loại xe nào bạn được tự điều khiển đến trường?": "You are 14. Which vehicle may you ride to school on your own?",
  "Xe máy điện": "Electric motorbike",
  "Xe đạp điện": "Electric bicycle",
  "Xe mô tô 110 cm³": "110 cm³ motorcycle",
  "Cả ba loại": "All three",
  "Chưa đủ 16 tuổi thì chỉ đi xe đạp, xe đạp điện – không điều khiển xe máy điện hay xe gắn máy.":
    "Under 16 you may only ride bicycles and e-bikes – not electric motorbikes or mopeds.",
  "Đang đi xe đạp điện thì điện thoại reo. Bạn nên làm gì?": "Your phone rings while you are riding an e-bike. What should you do?",
  "Vừa đi vừa nghe": "Answer while riding",
  "Tấp vào lề an toàn, dừng xe rồi mới nghe": "Pull over somewhere safe, stop, then answer",
  "Nhắn tin bằng một tay": "Text with one hand",
  "Đeo tai nghe để nghe": "Put in earphones to answer",
  "Dừng xe ở nơi an toàn rồi mới dùng điện thoại.": "Stop somewhere safe before using your phone.",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật số 36/2024/QH15)": "Law on Road Traffic Order and Safety 2024 (Law No. 36/2024/QH15)",
  "Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "In force from 01/01/2025. Look up the original text at vbpl.vn or the Government Portal.",
  "Đội mũ bảo hiểm đúng cách": "Wearing a helmet correctly",
  "Chọn mũ đạt chuẩn, đội ngay ngắn, cài quai vừa chặt.": "Choose a certified helmet, wear it straight, fasten the strap snugly.",
  "Mũ bảo hiểm chỉ bảo vệ được bạn khi là mũ đạt chuẩn và được đội đúng cách. Đội lệch hoặc không cài quai, mũ có thể văng ra khi va chạm.":
    "A helmet only protects you if it is certified and worn correctly. Worn crooked or unfastened, it can fly off in a crash.",
  "Chọn mũ có dấu hợp quy (CR), vừa với đầu – không quá rộng, không quá chật.":
    "Choose a helmet with the CR conformity mark that fits your head – not too loose, not too tight.",
  "Đội ngay ngắn: vành mũ trước cách lông mày khoảng 2 ngón tay, không đẩy mũ ra sau gáy.":
    "Wear it straight: the front edge about 2 finger-widths above your eyebrows; don’t push it back on your head.",
  "Dây quai hai bên tạo hình chữ V ngay dưới dái tai.": "The side straps form a V just below the earlobes.",
  "Cài khoá quai dưới cằm, độ chặt chỉ vừa luồn 1–2 ngón tay.": "Fasten the buckle under your chin so that only 1–2 fingers fit underneath.",
  "Mũ đã bị va đập mạnh thì nên thay mũ mới, kể cả khi nhìn bên ngoài vẫn lành.":
    "If a helmet has taken a hard hit, replace it – even if it looks fine on the outside.",
  "Cài quai chặt đến mức nào là vừa?": "How tight should the strap be?",
  "Chỉ luồn vừa 1–2 ngón tay giữa quai và cằm. Lỏng hơn thì mũ dễ văng khi va chạm.":
    "Just 1–2 fingers between the strap and your chin. Any looser and the helmet can fly off in a crash.",
  "Mũ đội lệch ra sau gáy có bảo vệ được trán không?": "Does a helmet pushed back on your head protect your forehead?",
  "Không. Mũ phải che được trán: vành trước cách lông mày khoảng 2 ngón tay.":
    "No. The helmet must cover your forehead: front edge about 2 finger-widths above your eyebrows.",
  "Làm sao biết mũ đạt chuẩn?": "How do you know a helmet is certified?",
  "Tìm dấu hợp quy CR trên mũ, mua ở cửa hàng uy tín. Mũ “thời trang” mỏng nhẹ thường không bảo vệ được đầu.":
    "Look for the CR conformity mark and buy from a reputable shop. Thin, light “fashion” helmets usually can’t protect your head.",
  "Quai mũ bảo hiểm cài chặt thế nào là đúng?": "How tight is the right way to fasten a helmet strap?",
  "Thả lỏng cho thoải mái": "Loose, for comfort",
  "Vừa luồn 1–2 ngón tay": "Just 1–2 fingers fit",
  "Thật chặt đến khó thở": "So tight it’s hard to breathe",
  "Không cần cài nếu đi gần": "No need to fasten on short trips",
  "Vừa luồn 1–2 ngón tay: đủ chắc để mũ không văng, vẫn thoải mái.": "Just 1–2 fingers: firm enough that the helmet won’t fly off, still comfortable.",
  "Dấu hiệu nào cho biết mũ bảo hiểm đạt chuẩn?": "Which sign shows a helmet is certified?",
  "Màu sắc đẹp": "Nice colour",
  "Có dấu hợp quy CR": "Has the CR conformity mark",
  "Giá rẻ": "Cheap",
  "Nhẹ như mũ lưỡi trai": "As light as a baseball cap",
  "Mũ đạt chuẩn có dấu hợp quy CR.": "A certified helmet has the CR conformity mark.",
  "QCVN 2:2021/BKHCN – Quy chuẩn kỹ thuật quốc gia về mũ bảo hiểm cho người đi mô tô, xe máy":
    "QCVN 2:2021/BKHCN – National technical regulation on helmets for motorcycle and moped riders",
  "Đối chiếu yêu cầu dấu hợp quy (CR) trên mũ.": "Check the requirement for the CR conformity mark on helmets.",
  "Đi đúng làn, đúng phần đường": "Ride in the right lane and part of the road",
  "Đi bên phải, đúng làn của mình, chuyển làn phải quan sát.": "Keep right, stay in your lane, look before changing lanes.",
  "Mỗi loại xe có phần đường riêng. Đi đúng làn giúp xe khác đoán được bạn sẽ đi đâu – và giữ bạn tránh xa xe lớn.":
    "Each type of vehicle has its own part of the road. Staying in your lane lets others predict where you will go – and keeps you away from large vehicles.",
  "Đi bên phải theo chiều đi của mình.": "Keep to the right in your direction of travel.",
  "Trên một chiều đường có vạch kẻ phân làn: xe đạp, xe đạp điện (xe thô sơ) đi làn bên phải trong cùng; nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.":
    "In each direction of a road with lane markings, bicycles and e-bikes (non-motorised vehicles) use the rightmost lane; where there is a section reserved for non-motorised vehicles, use that section.",
  "Muốn chuyển làn: quan sát phía sau, ra tín hiệu (xi nhan hoặc giơ tay), chỉ chuyển khi an toàn.":
    "To change lanes: look behind, signal (indicator or hand signal), and only move over when it is safe.",
  "Không đi vào làn bên trái dành cho xe cơ giới (ô tô, xe máy), không đi trên vỉa hè dành cho người đi bộ.":
    "Don’t ride in the left lanes meant for motor vehicles (cars, motorbikes) or on pavements meant for pedestrians.",
  "Không đi song song sát xe lớn: bên hông xe lớn là vùng tài xế khó nhìn thấy.":
    "Don’t ride right alongside large vehicles: their sides are where the driver can hardly see.",
  "Đường có 2 làn cùng chiều, xe đạp điện đi làn nào?": "On a road with 2 lanes in the same direction, which lane does an e-bike use?",
  "Làn bên phải trong cùng – xe đạp điện là xe thô sơ. Nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.":
    "The rightmost lane – an e-bike is a non-motorised vehicle. Where there is a section reserved for non-motorised vehicles, use that section.",
  "Trước khi chuyển làn cần làm gì?": "What should you do before changing lanes?",
  "Quan sát phía sau, ra tín hiệu từ sớm, chỉ chuyển khi không có xe đang tới gần.":
    "Look behind, signal early, and only move over when no vehicle is coming close.",
  "Vì sao không nên đi song song với xe tải?": "Why shouldn’t you ride alongside a lorry?",
  "Bạn nằm trong vùng mù bên hông. Nếu xe tải chuyển làn hoặc rẽ, tài xế không thấy bạn.":
    "You are in its side blind spot. If the lorry changes lanes or turns, the driver can’t see you.",
  "Trên đường nhiều làn, xe đạp điện nên đi ở đâu?": "On a multi-lane road, where should an e-bike ride?",
  "Làn trong cùng bên trái": "The leftmost lane",
  "Làn giữa cho nhanh": "The middle lane, it’s faster",
  "Làn bên phải trong cùng": "The rightmost lane",
  "Trên vỉa hè": "On the pavement",
  "Xe đạp điện là xe thô sơ: trên một chiều đường có vạch kẻ phân làn phải đi làn bên phải trong cùng; nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.":
    "An e-bike is a non-motorised vehicle: in each direction of a road with lane markings it must use the rightmost lane; where there is a section reserved for non-motorised vehicles, use that section.",
  "Trước khi chuyển làn bạn cần làm gì?": "What do you need to do before changing lanes?",
  "Chuyển thật nhanh": "Move over really fast",
  "Quan sát, ra tín hiệu, chuyển khi an toàn": "Look, signal, move over when safe",
  "Bấm còi rồi chuyển": "Honk, then move over",
  "Quan sát – ra tín hiệu – chỉ chuyển khi an toàn.": "Look – signal – only move over when safe.",
  "Qua giao lộ an toàn": "Crossing junctions safely",
  "Hiểu đúng đèn tín hiệu, giảm tốc và quan sát ở ngã tư.": "Understand traffic lights, slow down and look around at junctions.",
  "Giao lộ là nơi nhiều hướng xe gặp nhau. Phần lớn tình huống nguy hiểm xảy ra khi ai đó vội vàng hoặc không quan sát.":
    "A junction is where traffic from many directions meets. Most dangerous situations happen when someone is in a hurry or doesn’t look.",
  "Đèn đỏ: dừng lại trước vạch dừng.": "Red light: stop before the stop line.",
  "Đèn vàng: dừng lại trước vạch dừng; nếu đã đi quá vạch dừng thì đi tiếp.":
    "Yellow light: stop before the stop line; if you have already passed the stop line, carry on.",
  "Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc độ, chú ý quan sát, nhường đường.":
    "Flashing yellow: you may go, but slow down, watch carefully and give way.",
  "Đèn xanh: được đi – nhưng vẫn quan sát vì có thể có xe vượt đèn hoặc xe rẽ.":
    "Green light: you may go – but still look, as someone may run the light or turn.",
  "Nhường đường cho người đi bộ trên vạch kẻ đường; ra tín hiệu từ sớm khi muốn rẽ.":
    "Give way to pedestrians on the crossing; signal early when you want to turn.",
  "Không dừng sát xe lớn ở ngã tư: khi rẽ, thùng xe quét vào phía trong cua.":
    "Don’t stop right next to large vehicles at junctions: when they turn, the trailer sweeps into the inside of the bend.",
  "Đèn vàng bật khi bạn chưa tới vạch dừng – làm gì?": "The light turns yellow before you reach the stop line – what do you do?",
  "Dừng lại trước vạch dừng. Đèn vàng không phải lời mời “tăng tốc cho kịp”.":
    "Stop before the stop line. Yellow is not an invitation to “speed up and make it”.",
  "Đèn vàng nhấp nháy nghĩa là gì?": "What does a flashing yellow light mean?",
  "Được đi nhưng phải giảm tốc độ, chú ý quan sát và nhường đường.": "You may go, but slow down, watch carefully and give way.",
  "Đèn xanh rồi, có cần nhìn hai bên không?": "The light is green – do you still need to look both ways?",
  "Có! Luôn quan sát trước khi đi – có thể còn xe đang vượt đèn hoặc xe đang rẽ.":
    "Yes! Always look before you go – a vehicle may still be running the light or turning.",
  "Đèn vàng bật khi bạn chưa tới vạch dừng. Bạn nên làm gì?": "The light turns yellow before you reach the stop line. What should you do?",
  "Tăng tốc vượt qua": "Speed up and go through",
  "Dừng lại trước vạch dừng": "Stop before the stop line",
  "Bấm còi rồi đi": "Honk and go",
  "Đi lên vỉa hè": "Ride up onto the pavement",
  "Chưa tới vạch dừng thì dừng lại; chỉ đi tiếp khi đã quá vạch dừng.":
    "If you haven’t reached the stop line, stop; only carry on if you have already passed it.",
  "Đèn vàng nhấp nháy có nghĩa là?": "A flashing yellow light means?",
  "Cấm đi": "No going",
  "Được đi nhưng giảm tốc độ, quan sát, nhường đường": "You may go, but slow down, look and give way",
  "Đèn hỏng, đi tuỳ ý": "The light is broken, go as you like",
  "Chỉ ô tô được đi": "Only cars may go",
  "Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc, quan sát và nhường đường.": "Flashing yellow: you may go, but slow down, look and give way.",
  "Điểm mù của xe lớn": "Blind spots of large vehicles",
  "Nơi tài xế không thể nhìn thấy bạn – và cách tránh xa.": "Where the driver cannot see you – and how to keep away.",
  "Điểm mù là những vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Xe càng lớn, cabin càng cao thì vùng mù càng rộng.":
    "Blind spots are areas around a vehicle that the driver cannot see, even after checking the mirrors. The bigger the vehicle and the higher the cab, the larger the blind spots.",
  "Xe lớn nào cũng có 4 vùng mù: phía trước, hai bên hông, phía sau – xe container, xe tải, xe trộn bê tông, xe bồn chở xăng dầu, xe buýt, xe khách giường nằm.":
    "Every large vehicle has 4 blind spots: front, both sides and rear – container trucks, lorries, concrete mixers, fuel tankers, buses and sleeper coaches.",
  "Ở nước ta xe chạy bên phải, tài xế ngồi bên trái → vùng mù bên PHẢI là lớn nhất.":
    "In Viet Nam traffic drives on the right and the driver sits on the left → the RIGHT-side blind spot is the biggest.",
  "Cabin càng cao, vùng mù phía trước càng dài (xe trộn bê tông, xe container). Thân xe càng dài, vùng mù hai bên càng dài (xe container, xe khách giường nằm).":
    "The higher the cab, the longer the front blind spot (concrete mixers, container trucks). The longer the body, the longer the side blind spots (container trucks, sleeper coaches).",
  "Khi xe lớn rẽ, bánh sau và thùng xe đi lệch vào phía trong so với đầu xe (chênh lệch bánh xe). Đứng sát góc cua rất nguy hiểm.":
    "When a large vehicle turns, the rear wheels and trailer cut further in than the front (off-tracking). Standing close to the corner is very dangerous.",
  "Xe tải lùi: tránh xa phía sau. Xuống xe buýt: đừng băng qua đầu xe. Gặp xe chở hàng nguy hiểm: giữ khoảng cách.":
    "Lorry reversing: keep well away from the back. Getting off a bus: don’t cross in front of it. Vehicles carrying dangerous goods: keep your distance.",
  "Câu thần chú: “Nếu bạn không nhìn thấy tài xế qua gương, tài xế cũng không nhìn thấy bạn.”":
    "The golden rule: “If you can’t see the driver in the mirror, the driver can’t see you.”",
  "Vùng mù phía trước": "Front blind spot",
  "Cabin rất cao, tài xế không thấy người và xe nhỏ đứng sát ngay trước mũi xe. Đừng chen lên trước xe lớn.":
    "The cab is very high; the driver can’t see people and small vehicles right in front of the nose. Don’t squeeze in front of a large vehicle.",
  "Vùng mù bên phải": "Right blind spot",
  "Lớn nhất, vì tài xế ngồi bên trái. Không đi song song, không vượt bên phải xe lớn.":
    "The biggest, because the driver sits on the left. Don’t ride alongside or overtake a large vehicle on the right.",
  "Vùng mù bên trái": "Left blind spot",
  "Một vùng hẹp ngay sau cửa tài xế mà gương trái không thấy hết.": "A narrow area just behind the driver’s door that the left mirror can’t fully cover.",
  "Vùng mù phía sau": "Rear blind spot",
  "Thùng xe che kín phía sau. Giữ khoảng cách, không bám đuôi xe lớn.":
    "The body blocks the whole view behind. Keep your distance and don’t tailgate large vehicles.",
  "Xe tải bật đèn lùi màu trắng, kêu “tít tít”": "A lorry turns on its white reversing lights and goes “beep beep”",
  "Xe đang lùi. Thùng kín che hết phía sau – tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế.":
    "It is reversing. The closed body hides everything behind – keep well away from the back and stand where you can see the driver’s face.",
  "Vừa xuống xe buýt, nhà ở bên kia đường": "You’ve just got off the bus and home is across the road",
  "Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ. Đừng băng qua đầu hay đuôi xe buýt.":
    "Wait for the bus to leave, look both ways, then cross at a marked crossing. Don’t cross in front of or behind the bus.",
  "Xe bồn có chữ CẤM LỬA": "A tanker marked CẤM LỬA (NO NAKED FLAMES)",
  "Xe chở hàng nguy hiểm, dễ cháy nổ. Không đi sát, không bám đuôi, không vượt ẩu.":
    "It carries dangerous, flammable goods. Don’t ride close, don’t tailgate, don’t overtake recklessly.",
  "Xe trộn bê tông dừng đèn đỏ": "A concrete mixer stopped at a red light",
  "Cabin rất cao nên vùng mù phía trước rất dài. Dừng phía sau xe, đừng chen lên trước mũi xe.":
    "The cab is very high, so the front blind spot is very long. Stop behind it, don’t squeeze in front of its nose.",
  "Ở Việt Nam, vùng mù lớn nhất của xe container thường ở đâu?": "In Viet Nam, where is a container truck’s biggest blind spot usually?",
  "Phía trước": "Front",
  "Bên trái": "Left side",
  "Bên phải": "Right side",
  "Phía trên": "Above",
  "Tài xế ngồi bên trái nên khó quan sát bên phải nhất.": "The driver sits on the left, so the right side is hardest to see.",
  "Xe container bật xi nhan phải ở ngã tư, bạn đang ngay bên phải xe. Bạn nên?":
    "A container truck signals right at a junction and you are right beside it on the right. You should?",
  "Đi song song để rẽ cùng": "Ride alongside and turn with it",
  "Dừng lại, lùi về phía sau, chờ xe rẽ xong": "Stop, move back, and wait until it has finished turning",
  "Vượt lên trước mũi xe": "Overtake to get in front of it",
  "Bấm còi rồi đi tiếp": "Honk and carry on",
  "Thùng xe sẽ quét vào phía trong khi rẽ phải. Lùi lại phía sau, chờ xe rẽ xong.":
    "The trailer will sweep inwards as it turns right. Drop back and wait for it to finish turning.",
  "Bạn vừa xuống xe đưa đón học sinh, nhà ở bên kia đường. Bạn nên làm gì?":
    "You’ve just got off the school bus and home is across the road. What should you do?",
  "Chạy ngay qua đầu xe cho nhanh": "Run straight across in front of the bus",
  "Đi vòng ra sau đuôi xe rồi qua đường": "Walk round behind the bus and cross",
  "Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ": "Wait for the bus to leave, look both ways, then cross at a marked crossing",
  "Đứng sát bánh xe chờ": "Wait standing right next to the wheels",
  "Xe đang dừng che khuất bạn – xe phía sau vượt lên không thấy bạn. Chờ xe đi rồi mới qua đường.":
    "The stopped bus hides you – vehicles overtaking from behind can’t see you. Wait for it to leave before crossing.",
  "Xe tải phía trước bật đèn lùi màu trắng, kêu “tít tít”. Bạn nên làm gì?":
    "The lorry ahead turns on its white reversing lights and goes “beep beep”. What should you do?",
  "Đi vòng ra sau xe cho nhanh": "Go round behind it to save time",
  "Tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế": "Keep well away from the back, stand where you can see the driver’s face",
  "Đứng yên ngay sau xe để tài xế thấy": "Stand still right behind it so the driver can see you",
  "Bấm chuông rồi đi qua": "Ring your bell and go past",
  "Thùng kín che hết phía sau – bạn đứng sau xe đang lùi là tài xế không thấy bạn.":
    "The closed body hides everything behind – if you stand behind a reversing lorry, the driver can’t see you.",
  "Vì sao xe trộn bê tông có vùng mù phía trước rất dài?": "Why does a concrete mixer have a very long front blind spot?",
  "Vì thùng trộn luôn quay": "Because the drum is always turning",
  "Vì cabin rất cao, đầu xe che mất phía dưới": "Because the cab is very high and the front hides the area below",
  "Vì xe chạy chậm": "Because it drives slowly",
  "Vì xe có nhiều bánh": "Because it has many wheels",
  "Mắt tài xế càng cao, phần phía dưới trước mũi xe bị đầu xe che khuất càng dài.":
    "The higher the driver’s eyes, the longer the area below and in front of the nose that the front of the vehicle hides.",
  "Gặp xe bồn có chữ “CẤM LỬA” trên đường, bạn nên làm gì?": "You meet a tanker marked “CẤM LỬA” (NO NAKED FLAMES) on the road. What should you do?",
  "Bám sát phía sau cho đỡ gió": "Follow closely behind to shelter from the wind",
  "Vượt lên bên phải thật nhanh": "Overtake quickly on the right",
  "Giữ khoảng cách, không bám đuôi, không vượt ẩu": "Keep your distance, don’t tailgate, don’t overtake recklessly",
  "Đi song song để quan sát": "Ride alongside to keep an eye on it",
  "Xe chở hàng nguy hiểm, dễ cháy nổ, lại có vùng mù lớn. Giữ khoảng cách là an toàn nhất.":
    "It carries dangerous, flammable goods and has large blind spots. Keeping your distance is safest.",
  "Khuyến cáo của Cục Cảnh sát giao thông về điểm mù của xe ô tô tải, xe container":
    "Recommendations of the Traffic Police Department on blind spots of lorries and container trucks",
  "Đối chiếu nội dung với khuyến cáo chính thức đang được Cục CSGT tuyên truyền.":
    "Check the content against the official recommendations being promoted by the Traffic Police Department.",
  "Tròn, viền đỏ – điều KHÔNG được làm": "Round, red border – what you must NOT do",
  "Nguy hiểm & cảnh báo": "Danger & warning",
  "Tam giác, viền đỏ, nền vàng – báo trước nguy hiểm": "Triangle, red border, yellow background – warns of danger ahead",
  "Tròn, nền xanh lam – điều BẮT BUỘC làm": "Round, blue background – what you MUST do",
  "Vuông/chữ nhật, nền xanh – thông tin, chỉ dẫn": "Square/rectangle, blue – information, directions",
  "Chọn mũ đạt chuẩn": "Choose a certified helmet",
  "Có dấu hợp quy CR, vừa với đầu.": "Has the CR conformity mark, fits your head.",
  "Đội ngay ngắn": "Wear it level",
  "Vành trước cách lông mày khoảng 2 ngón tay.": "Front edge about 2 finger-widths above your eyebrows.",
  "Chỉnh quai chữ V": "Adjust the V straps",
  "Hai dây quai gặp nhau ngay dưới dái tai.": "The two straps meet just below the earlobe.",
  "Cài quai vừa chặt": "Fasten the strap snugly",
  "Luồn vừa 1–2 ngón tay giữa quai và cằm.": "Just 1–2 fingers fit between the strap and your chin.",
  Đỏ: "Red",
  "Đèn đỏ": "Red light",
  "Dừng lại trước vạch dừng.": "Stop before the stop line.",
  Vàng: "Yellow",
  "Đèn vàng": "Yellow light",
  "Dừng trước vạch dừng; đã quá vạch thì đi tiếp. Nhấp nháy: đi chậm, quan sát, nhường đường.":
    "Stop before the stop line; if already past it, carry on. Flashing: go slowly, look, give way.",
  "Đèn xanh": "Green light",
  "Được đi – nhưng vẫn quan sát hai bên.": "You may go – but still look both ways.",
  "Đội mũ, cài quai": "Wear a helmet, fasten the strap",
  "Bật đèn khi tối": "Lights on when it’s dark",
  "Đi bên phải, đúng làn": "Keep right, stay in your lane",
  "Dùng điện thoại": "Using a phone",
  "Đeo tai nghe": "Wearing earphones",
  "Dàn hàng ngang": "Riding side by side",
  "Vừa đi vừa che ô": "Holding an umbrella while riding",
  "Lạng lách, đánh võng": "Weaving and zigzagging",
  "Ghép biển – ghép xe": "Sign match – vehicle match",
  "Biển này cấm xe nào? Xe này bị biển nào cấm? Bấm thử từng phương án, thấy đúng thì bấm Xác nhận.":
    "Which vehicle does this sign ban? Which sign bans this vehicle? Try each option, and when it’s right, press Confirm.",
  "Xem 17 loại xe 3D": "See 17 vehicle types in 3D",
  "Bóc tách xe đạp điện 3D": "Take apart an e-bike in 3D",
  "Bấm “Bóc tách”, rồi bấm từng bộ phận: bàn đạp, ắc quy, động cơ… Chú ý bàn đạp – dấu hiệu phân biệt xe đạp điện với xe máy điện.":
    "Press “Take apart”, then press each part: pedals, battery, motor… Look at the pedals – they are how you tell an e-bike from an electric motorbike.",
  "Mở chuyên đề Cấu tạo xe": "Open the Vehicle parts topic",
  "Tự tay đội mũ cho đúng": "Put a helmet on correctly yourself",
  "Chỉnh vành mũ, dây quai chữ V và độ chặt quai cằm, rồi bấm “Thử va chạm” xem mũ có nằm yên trên đầu không.":
    "Adjust the brim, the V straps and the chin strap tightness, then press “Crash test” to see if the helmet stays on the head.",
  "Mở chuyên đề Mũ bảo hiểm": "Open the Helmet topic",
  "Mũ bảo hiểm 3D – bóc tách từng lớp": "3D helmet – take it apart layer by layer",
  "Xoay mũ, bóc tách các lớp, cắt đôi xem lớp xốp bên trong, mở – gài khóa quai.":
    "Rotate the helmet, take apart the layers, cut it in half to see the foam inside, open and close the strap buckle.",
  "Soi nhãn mũ – mũ thật hay mũ thời trang?": "Check the helmet label – real helmet or fashion helmet?",
  "Nhìn nhãn và dấu CR để nhận ra mũ đạt quy chuẩn.": "Look at the label and the CR mark to recognise a helmet that meets the standard.",
  "Xe nào đi trước?": "Which vehicle goes first?",
  "Mỗi lần một ngã tư mới do máy dựng. Chọn xe đi trước, xem lời giải từng bước theo luật.":
    "Each time a new junction built by the computer. Choose the vehicle that goes first and see the step-by-step solution based on the law.",
  "Luyện thêm / xếp hạng": "Practise more / rankings",
  "Chọn làn, chuyển làn đúng luật": "Choosing and changing lanes by the law",
  "Bấm vào làn xe của em phải đi, rồi chọn những việc phải làm khi chuyển làn. Mỗi câu có trích luật để xem lại.":
    "Tap the lane your vehicle must use, then choose what you must do when changing lanes. Each question quotes the law for you to review.",
  "Xe nào là xe thô sơ?": "Which vehicles are non-motorised?",
  "Vùng mù của 6 loại xe lớn": "Blind spots of 6 types of large vehicle",
  "Chọn từng loại xe để xem vùng tài xế không nhìn thấy và cách đứng an toàn.":
    "Choose each vehicle to see where the driver can’t see and where to stand safely.",
  "Xem 3D trong chuyên đề Điểm mù": "See it in 3D in the Blind spots topic",
  "xe đạp": "bicycle",
  "Chiều đường của em có 2 làn, kẻ vạch phân làn. Em đi xe đạp – bấm vào làn em phải đi.":
    "Your side of the road has 2 lanes with lane markings. You are riding a bicycle – tap the lane you must use.",
  "Đúng! Xe đạp là xe thô sơ, phải đi trên làn bên phải trong cùng.": "Correct! A bicycle is a non-motorised vehicle and must use the rightmost lane.",
  "Chưa đúng. Xe đạp là xe thô sơ – trên một chiều đường có vạch phân làn, xe thô sơ phải đi làn bên phải trong cùng.":
    "Not quite. A bicycle is a non-motorised vehicle – on a carriageway with lane markings, non-motorised vehicles must use the rightmost lane.",
  "xe đạp điện": "e-bike",
  "Đường rộng hơn: 3 làn cùng chiều. Em đi xe đạp điện – bấm vào làn em phải đi.":
    "A wider road: 3 lanes in the same direction. You are riding an e-bike – tap the lane you must use.",
  "Đúng! Xe đạp điện cũng là xe thô sơ (xe đạp máy), nên vẫn đi làn bên phải trong cùng – đường nhiều làn cũng vậy.":
    "Correct! An e-bike is also a non-motorised vehicle (a motorised bicycle), so it still uses the rightmost lane – on multi-lane roads too.",
  "Chưa đúng. Luật xếp xe đạp điện vào nhóm xe thô sơ (xe đạp máy) – phải đi làn bên phải trong cùng, dù đường có mấy làn.":
    "Not quite. The law places e-bikes in the non-motorised vehicle group (motorised bicycles) – they must use the rightmost lane, however many lanes there are.",
  "Đường làng hai chiều, không kẻ vạch. Em đạp xe đi lên phía trên – bấm vào bên đường em phải đi.":
    "A two-way village road with no markings. You are cycling up the screen – tap the side of the road you must use.",
  "Đúng! Người tham gia giao thông phải đi bên phải theo chiều đi của mình.": "Correct! Road users must keep to the right in their direction of travel.",
  "Chưa đúng – đó là phía xe đi ngược chiều. Phải đi bên phải theo chiều đi của mình.":
    "Not quite – that is the side for oncoming traffic. You must keep to the right in your direction of travel.",
  "Trên đường nhiều làn cùng chiều có vạch phân làn, người điều khiển xe muốn chuyển làn phải làm gì? Chọn TẤT CẢ ý đúng.":
    "On a multi-lane road in the same direction with lane markings, what must a rider or driver do to change lanes? Choose ALL correct answers.",
  "Chỉ chuyển làn ở những nơi cho phép": "Only change lanes where it is allowed",
  "Cắt thẳng qua 2 làn một lần cho nhanh": "Cut straight across 2 lanes at once to save time",
  "Có tín hiệu báo trước": "Signal in advance",
  "Sang tới làn mới rồi mới bật tín hiệu": "Only turn on the signal once in the new lane",
  "Quan sát, bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên":
    "Look and keep a safe distance from vehicles in front, behind and on both sides",
  "Mỗi lần chỉ sang một làn liền kề": "Only move into one adjacent lane at a time",
  "Luật yêu cầu: chỉ chuyển ở nơi cho phép, mỗi lần chỉ sang một làn liền kề, có tín hiệu báo trước, quan sát bảo đảm khoảng cách an toàn rồi mới chuyển.":
    "The law requires: only change where allowed, only move into one adjacent lane at a time, signal in advance, and look to make sure of a safe distance before changing.",
  "Phần 2": "Part 2",
  "Khám phá kiến thức giao thông": "Discover traffic knowledge",
  "7 bài học ngắn, mỗi bài khoảng 3 phút. Lật thẻ, trả lời câu hỏi nhanh – bài cuối cùng dẫn bạn vào thế giới điểm mù.":
    "7 short lessons, about 3 minutes each. Flip cards, answer quick questions – the last lesson leads you into the world of blind spots.",
  "Tiến độ của bạn": "Your progress",
  "{n}/{tong} bài": "{n}/{tong} lessons",
  "Số bài đã hoàn thành": "Lessons completed",
  "Đã học": "Done",
  "Bài {n}": "Lesson {n}",
  "Cầu nối sang trò chơi": "Bridge to the game",
  "Ôn lại": "Review",
  "Bắt đầu học": "Start learning",
  "Tất cả bài học": "All lessons",
  "Bài {n}/{tong}": "Lesson {n}/{tong}",
  "Đọc bài": "Read the lesson",
  "Ghi nhớ nhanh.": "Quick recap.",
  "Bạn đã hoàn thành bài này": "You have completed this lesson",
  "Ghi nhớ nhanh": "Quick recap",
  "Đọc phần ghi nhớ": "Read the recap",
  "Hình minh hoạ": "Illustration",
  "Thẻ lật": "Flip cards",
  "Đoán trước câu trả lời, rồi chạm vào thẻ để kiểm tra.": "Guess the answer first, then tap the card to check.",
  "Câu hỏi nhanh": "Quick questions",
  "Câu hỏi nhanh – tự kiểm tra": "Quick questions – test yourself",
  "Xem tận mắt vùng mù của 6 loại xe lớn trong 3D": "See the blind spots of 6 types of large vehicle in 3D",
  "Chọn xe container, xe tải, xe trộn bê tông, xe bồn, xe buýt hay xe giường nằm – cuộn trang, camera bay quanh xe và lần lượt bật từng vùng mù. Sau đó vào chơi thử!":
    "Choose a container truck, lorry, concrete mixer, tanker, bus or sleeper coach – scroll the page, the camera flies around the vehicle and turns on each blind spot in turn. Then have a go at the game!",
  "Vào chuyên đề": "Go to the topic",
  "Chuyển bài": "Lesson navigation",
  "Bài tiếp: {ten}": "Next lesson: {ten}",
  "Vào chuyên đề Điểm mù": "Go to the Blind spots topic",
  "Sơ đồ nhìn từ trên xuống – chọn một loại xe": "Top-down diagram – choose a vehicle",
  "Vùng tô đỏ là nơi tài xế khó hoặc không thể nhìn thấy bạn. Chấm trắng trong cabin là ghế tài xế – ở bên trái. Kích thước thật thay đổi theo đời xe, chiều cao cabin và cách chỉnh gương.":
    "The red areas are where the driver can hardly or not at all see you. The white dot in the cab is the driver’s seat – on the left. Real sizes vary with the model, cab height and mirror adjustment.",
  "Mặt cắt một chiều đường có hai làn: làn trái cho xe cơ giới (ô tô, xe máy), làn phải trong cùng cho xe thô sơ (xe đạp, xe đạp điện)":
    "Cross-section of one direction of a road with two lanes: the left lane for motor vehicles (cars, motorbikes), the rightmost lane for non-motorised vehicles (bicycles, e-bikes)",
  "Làn xe cơ giới": "Motor vehicles",
  "Làn xe thô sơ": "Bicycles",
  "Xe đạp, xe đạp điện là xe thô sơ: đi làn bên phải trong cùng – tránh xa làn xe cơ giới và xe lớn.":
    "Bicycles and e-bikes are non-motorised vehicles: use the rightmost lane – keep away from the motor vehicle lane and large vehicles.",
  "Nên làm": "Do",
  "Không được": "Don’t",
  "Tự tay mô phỏng": "Try the simulation yourself",
  "Đang tải mô phỏng…": "Loading simulation…",
  "Tình huống thực tế – em xử lý thế nào?": "Real situations – what would you do?",
  "Xem cảnh 3D, tới lúc nguy hiểm cảnh dừng lại để em chọn – rồi xem chuyện gì xảy ra với lựa chọn đó.":
    "Watch the 3D scene; at the dangerous moment it pauses for you to choose – then see what happens with that choice.",
  "Mặt đường nhìn từ trên xuống, xe chạy lên phía trên": "Road surface seen from above, traffic moving up the screen",
  "Bên trái đường": "Left side of the road",
  "Bên phải đường": "Right side of the road",
  "Làn thứ {n} tính từ trái": "Lane {n} from the left",
  "Em làm đúng {n}/{tong} câu.": "You got {n}/{tong} right.",
  "Làm lại": "Try again",
  "Em đang đi: {xe}": "You are riding: {xe}",
  "ý đúng": "correct item",
  "ý sai": "wrong item",
  "Xác nhận": "Confirm",
  "Đúng hết!": "All correct!",
  "Chưa đủ.": "Not quite all.",
  "Xem kết quả": "See results",
  "Câu tiếp": "Next question",
  "Biển cảnh báo: Trẻ em": "Warning sign: Children",
  "Biển cảnh báo: Đường người đi bộ cắt ngang": "Warning sign: Pedestrian crossing",
  "Biển cấm: Cấm đi ngược chiều": "Prohibitory sign: No entry",
  "Biển chỉ dẫn: Nơi người đi bộ sang đường": "Information sign: Pedestrian crossing point",
  "Biển hiệu lệnh: Hướng đi phải theo (đi thẳng)": "Mandatory sign: Direction to follow (straight ahead)",
  "Biển cấm: Cấm xe tải": "Prohibitory sign: No lorries",
  "Đi bộ và qua đường an toàn": "Walking and crossing the road safely",
  "Đi đúng phần đường, qua đường đúng chỗ, quan sát xe trước khi bước xuống lòng đường.":
    "Walk where you should, cross at the right place, and look out for vehicles before stepping into the road.",
  "Ai cũng là người đi bộ: lúc ra cổng trường, lúc xuống xe buýt, lúc sang đường mua đồ. Đi đúng chỗ và quan sát kỹ là cách tự bảo vệ mình đơn giản nhất.":
    "Everyone is a pedestrian: leaving the school gate, getting off the bus, crossing the road to buy something. Walking in the right place and looking carefully is the simplest way to protect yourself.",
  "Đi trên vỉa hè, lề đường hoặc đường dành riêng cho người đi bộ; đường không có vỉa hè, lề đường thì đi sát mép đường bên phải theo chiều đi của mình.":
    "Walk on the pavement, the roadside verge or a path reserved for pedestrians; where there is no pavement or verge, keep close to the right-hand edge of the road in your direction of travel.",
  "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ, và làm theo tín hiệu, biển báo.":
    "Only cross where there are traffic lights, road markings, a footbridge or an underpass for pedestrians, and follow the signals and signs.",
  "Chỗ không có đèn tín hiệu, vạch kẻ đường, cầu vượt hay hầm: quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn và giơ tay ra hiệu khi qua.":
    "Where there are no lights, road markings, footbridge or underpass: watch the oncoming vehicles, cross only when it is safe and raise your hand as a signal while crossing.",
  "Không vượt qua dải phân cách; không đu, bám vào xe đang chạy.": "Do not climb over the central divider; do not hang on to or grab moving vehicles.",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt. Gặp em nhỏ, người già, người khuyết tật qua đường thì giúp đỡ.":
    "Children under 7 must be led by an adult when crossing the road. When you see a small child, an elderly person or a person with a disability crossing, help them.",
  "Lời khuyên an toàn: đừng lao ra từ khe giữa hai xe đang đỗ – người lái xe khó nhìn thấy bạn; khi qua đường hãy cất điện thoại, tháo tai nghe.":
    "Safety advice: don't dash out from between two parked vehicles – drivers can hardly see you; when crossing, put your phone away and take your earphones out.",
  "Đường không có vỉa hè, lề đường – người đi bộ đi ở đâu?": "No pavement or verge – where should pedestrians walk?",
  "Đi sát mép đường bên phải theo chiều đi của mình.": "Keep close to the right-hand edge of the road in your direction of travel.",
  "Muốn sang đường, nên qua ở đâu?": "Where should you cross the road?",
  "Nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ – và làm theo tín hiệu, biển báo.":
    "Where there are traffic lights, road markings, a footbridge or an underpass for pedestrians – and follow the signals and signs.",
  "Không có vạch kẻ, không có đèn – qua đường thế nào?": "No markings, no lights – how do you cross?",
  "Quan sát các xe đang tới, chỉ qua khi bảo đảm an toàn và giơ tay ra hiệu khi qua đường.":
    "Watch the oncoming vehicles, cross only when it is safe, and raise your hand as a signal while crossing.",
  "Trèo qua dải phân cách giữa đường cho nhanh có được không?": "Can you climb over the central divider to save time?",
  "Không. Luật không cho người đi bộ vượt qua dải phân cách.": "No. The law does not allow pedestrians to cross over the divider.",
  "Em nhỏ 5 tuổi muốn tự qua đường thì sao?": "A 5-year-old wants to cross the road alone – what then?",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt. Hãy dắt em qua hoặc gọi người lớn giúp.":
    "Children under 7 must be led by an adult when crossing. Take the child across or call an adult to help.",
  "Đường không có vỉa hè, lề đường. Người đi bộ phải đi thế nào?": "There is no pavement or verge. How must pedestrians walk?",
  "Đi giữa đường cho xe dễ thấy": "Walk in the middle so vehicles can see you",
  "Đi sát mép đường bên phải theo chiều đi của mình": "Keep close to the right-hand edge in your direction of travel",
  "Đi sát dải phân cách": "Walk next to the central divider",
  "Đi bên nào cũng được": "Either side is fine",
  "Đường không có vỉa hè, lề đường thì người đi bộ đi sát mép đường bên phải theo chiều đi của mình.":
    "Where there is no pavement or verge, pedestrians keep close to the right-hand edge of the road in their direction of travel.",
  "Cách chỗ bạn đứng một đoạn có vạch kẻ đường cho người đi bộ. Bạn nên qua đường ở đâu?":
    "There is a pedestrian crossing a short distance from where you are standing. Where should you cross?",
  "Ngay chỗ đang đứng cho nhanh": "Right where you are, to save time",
  "Trèo qua dải phân cách": "Climb over the central divider",
  "Đi tới vạch kẻ đường rồi qua, làm theo đèn tín hiệu nếu có": "Walk to the crossing and cross there, following the lights if there are any",
  "Chạy thật nhanh giữa dòng xe": "Run fast through the traffic",
  "Người đi bộ chỉ được qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ.":
    "Pedestrians may only cross where there are traffic lights, road markings, a footbridge or an underpass for pedestrians.",
  "Chỗ không có đèn tín hiệu, vạch kẻ đường, cầu vượt hay hầm. Khi qua đường, bạn cần làm gì?":
    "There are no lights, road markings, footbridge or underpass. What do you need to do when crossing?",
  "Quan sát xe đang tới, chỉ qua khi an toàn và giơ tay ra hiệu": "Watch the oncoming vehicles, cross only when safe and raise your hand",
  "Cúi đầu đi thật nhanh": "Put your head down and walk fast",
  "Vừa đi vừa xem điện thoại": "Look at your phone while walking",
  "Lao ra từ khe giữa hai xe đang đỗ": "Dash out from between two parked vehicles",
  "Phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn và có tín hiệu bằng tay khi qua đường.":
    "You must watch the oncoming vehicles, cross only when it is safe and give a hand signal while crossing.",
  "Việc nào người đi bộ KHÔNG được làm?": "Which of these are pedestrians NOT allowed to do?",
  "Đi trên vỉa hè": "Walk on the pavement",
  "Qua đường ở vạch kẻ đường": "Cross at the road markings",
  "Đu, bám vào xe đang chạy": "Hang on to a moving vehicle",
  "Giơ tay ra hiệu khi qua đường": "Raise your hand when crossing",
  "Người đi bộ không được vượt qua dải phân cách, không được đu, bám vào phương tiện đang di chuyển.":
    "Pedestrians must not cross over the divider, and must not hang on to or grab vehicles that are moving.",
  "Em bé 5 tuổi qua đường thì phải thế nào?": "How must a 5-year-old cross the road?",
  "Tự qua nếu đi nhanh": "Cross alone if walking quickly",
  "Phải có người lớn dẫn dắt": "Must be led by an adult",
  "Chỉ cần đi cùng bạn 6 tuổi": "Going with a 6-year-old friend is enough",
  "Qua lúc vắng xe là được": "It's fine when there are no cars",
  "Trẻ em dưới 7 tuổi khi đi qua đường phải có người lớn dẫn dắt.": "Children under 7 must be led by an adult when crossing the road.",
  "Điều 30 – người đi bộ; trẻ em dưới 07 tuổi qua đường. Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "Article 30 – pedestrians; children under 7 crossing the road. In force from 01/01/2025. Look up the original text at vbpl.vn or the Government Portal.",
  "Đi trên vỉa hè, lề đường": "Walk on the pavement or verge",
  "Qua đường ở vạch kẻ, đèn tín hiệu, cầu vượt, hầm": "Cross at markings, lights, footbridges, underpasses",
  "Quan sát xe đang tới trước khi qua": "Look at oncoming vehicles before crossing",
  "Dắt em nhỏ dưới 7 tuổi qua đường": "Lead children under 7 across the road",
  "Vượt qua dải phân cách": "Climb over the central divider",
};
export default dict;
