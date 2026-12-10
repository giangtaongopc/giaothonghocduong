// Từ điển Điểm mù xe lớn (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Luật trích dẫn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe container": "Container truck",
  Container: "Container",
  "xe container": "container truck",
  "Đây là một xe container": "This is a container truck",
  "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…":
    "About 16 metres long, with a cab almost twice your height. The driver sits on the left and watches the road through the windscreen and the rear-view mirrors. But there are still places the driver simply cannot see…",
  "Dài nhất, có rơ-moóc phía sau: khi rẽ, thùng xe cắt vào phía trong cua rất sâu.":
    "The longest, with a trailer behind: when it turns, the trailer cuts deep into the inside of the bend.",
  "Không đi song song bên phải xe": "Don't ride alongside the right of the truck",
  "Tránh xa góc cua khi xe rẽ": "Stay away from the corner when the truck turns",
  "Không chen lên trước mũi xe": "Don't squeeze in front of the truck's nose",
  "Vùng mù phía trước": "Front blind spot",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch; bạn chen vào khoảng trống sát mũi xe thì tài xế không thấy, hoặc cùng lắm chỉ thấy đỉnh mũ của bạn.":
    "Trucks and container trucks have very high cabs. The driver cannot see people or small vehicles right in front of the nose. The truck stops well back from the line, so the driver can see you waiting at the line; but if you squeeze into the gap right in front of the nose, the driver can't see you — or at best sees only the top of your helmet.",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "When stopped at a red light, don't squeeze in right in front of a big vehicle.",
  "Vùng mù bên phải – lớn nhất": "Right blind spot – the largest",
  "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.":
    "This is the largest blind spot. The driver sits on the left, so it is very hard to see you right beside the truck's right side, even with the mirrors.",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.":
    "While waiting at a light, don't stop right beside a big vehicle's right side; don't overtake on the right.",
  "Vùng mù bên trái": "Left blind spot",
  "Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết.":
    "Just behind the driver's door there is a narrow area the left mirror doesn't fully cover.",
  "Không đi song song sát thân xe.": "Don't ride close alongside the truck's body.",
  "Vùng mù phía sau": "Rear blind spot",
  "Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.":
    "The cargo box blocks the whole rear view. The driver can't see you when you follow right behind the truck.",
  "Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi.": "Keep your distance and don't tailgate – especially when the truck may reverse.",
  "Khi xe rẽ": "When the truck turns",
  "Thùng xe cắt vào phía trong cua": "The trailer cuts into the inside of the bend",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.":
    "The yellow track is the path of the truck's nose; the red track is the path of the end of the trailer. The rear swings well inside the bend – someone standing at the right-hand corner can be hit by the trailer even after the cab has passed. Wait further back, like the student in the picture.",
  "Mũi xe": "Truck nose",
  "Đuôi thùng": "Trailer end",
  "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "4 blind spots: front, right (the largest), left and rear. Wait where the driver can see you, keep your distance and give way to big vehicles.",
  "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn.":
    "Before turning, the driver must observe, slow down, signal the turn and turn only when it is safe.",
  "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều.":
    "When turning, the driver must give way to pedestrians, non-motorised vehicles (an electric bicycle is a non-motorised vehicle – Article 34) and oncoming vehicles.",
  "Xe tải thùng": "Box truck",
  "Xe tải": "Truck",
  "xe tải": "truck",
  "Đây là một xe tải thùng": "This is a box truck",
  "Xe tải chở hàng trong phố, dài khoảng 8,6 mét. Cabin cao gần bằng xe container, thùng hàng kín che hết phía sau: tài xế chỉ nhìn được ra sau qua hai gương hai bên.":
    "A delivery truck in town, about 8.6 metres long. Its cab is nearly as high as a container truck's, and the closed cargo box blocks everything behind: the driver can only see backwards through the two side mirrors.",
  "Nhỏ hơn container nhưng thùng kín che hết phía sau – nguy hiểm nhất là lúc xe lùi.":
    "Smaller than a container truck, but the closed box blocks the whole rear – most dangerous when it reverses.",
  "Xe lùi: tránh xa phía sau": "Reversing truck: keep well away from the back",
  "Không đứng, không cúi nhặt đồ sát đầu xe": "Don't stand or bend down to pick things up right in front of the truck",
  "Không đi song song bên phải": "Don't ride alongside on the right",
  "Cabin cao, mép kính chắn gió cao hơn 2 mét: bạn đi xe đạp điện dừng ở vạch, xe tải dừng cách phía sau nên tài xế thấy bạn. Nhưng nếu bạn chen lên sát mũi xe, người bạn thấp hơn tia nhìn qua mép kính – tài xế cùng lắm chỉ thấy đỉnh mũ, rất dễ bỏ sót bạn.":
    "High cab, with the bottom edge of the windscreen more than 2 metres up: you stop at the line on your e-bike and the truck stops further back, so the driver sees you. But if you squeeze up close to the nose, you are lower than the driver's line of sight over the windscreen edge – at best the driver sees the top of your helmet, and can easily miss you.",
  "Đừng chen lên, đừng đứng hay cúi xuống ngay trước đầu xe tải.": "Don't squeeze forward, and don't stand or crouch right in front of a truck.",
  "Vùng mù bên phải": "Right blind spot",
  "Tài xế ngồi bên trái nên khó thấy sát bên phải, nhất là cạnh cửa phụ và đoạn đầu thùng hàng.":
    "The driver sits on the left, so it is hard to see close on the right, especially beside the passenger door and the front of the cargo box.",
  "Không đi song song bên phải, không vượt bên phải xe tải.": "Don't ride alongside on the right, and don't overtake a truck on the right.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thùng hàng, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "The left mirror only shows a strip close to the body. More than a metre out from the body, level with the cargo box, is a place neither the left mirror nor the driver's eyes can reach.",
  "Vùng mù phía sau – rất lớn": "Rear blind spot – very large",
  "Thùng kín che hết phía sau. Tài xế không thể nhìn thẳng ra sau – bạn đứng sát đuôi xe là hoàn toàn bị khuất.":
    "The closed box blocks everything behind. The driver cannot look straight back – if you stand right behind the truck, you are completely hidden.",
  "Không đứng, không đi sát sau đuôi xe tải.": "Don't stand or walk right behind a truck.",
  "Khi xe lùi": "When the truck reverses",
  "Xe tải lùi vào cổng, vào ngõ": "A truck reversing into a gate or alley",
  "Xe tải chở hàng hay lùi vào ngõ, vào cổng để giao hàng. Thấy đèn lùi màu trắng sáng, có thể nghe tiếng “tít tít”: tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế. Luật yêu cầu tài xế khi lùi phải quan sát hai bên và phía sau – nhưng bạn đừng trông chờ tài xế nhìn thấy mình.":
    "Delivery trucks often reverse into alleys and gateways to unload. When you see the bright white reversing lights, and maybe hear a “beep beep”: keep well away from the back and stand where you can see the driver's face. The law requires drivers to look on both sides and behind when reversing – but don't count on the driver seeing you.",
  "Xe tải cũng có đủ 4 vùng mù. Phía sau gần như không nhìn thấy gì – khi xe lùi, hãy tránh thật xa phía sau.":
    "A truck also has all 4 blind spots. Behind it the driver can see almost nothing – when it reverses, stay well away from the back.",
  "Khi lùi, tài xế phải quan sát hai bên và phía sau, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn.":
    "When reversing, the driver must look on both sides and behind, give a reversing signal and reverse only when it is safe.",
  "Không được lùi xe ở nơi đường giao nhau, trên phần đường dành cho người đi bộ qua đường, nơi tầm nhìn bị che khuất…":
    "Reversing is not allowed at intersections, on pedestrian crossings, or where visibility is blocked…",
  "Xe trộn bê tông": "Concrete mixer truck",
  "Trộn bê tông": "Concrete mixer",
  "xe trộn bê tông": "concrete mixer truck",
  "Đây là một xe trộn bê tông": "This is a concrete mixer truck",
  "Còn gọi là xe bồn trộn bê tông. Thùng trộn phía sau luôn quay để bê tông không đông cứng. Xe chở đầy rất nặng, cabin rất cao, thường ra vào công trường.":
    "Also called a cement mixer. The drum at the back keeps turning so the concrete doesn't set. Fully loaded it is very heavy, its cab is very high, and it often goes in and out of building sites.",
  "Cabin rất cao nên vùng mù phía trước rất dài; xe chở đầy rất nặng, khó dừng gấp.":
    "A very high cab means a very long front blind spot; fully loaded it is very heavy and hard to stop suddenly.",
  "Không chen lên trước mũi xe khi chờ đèn": "Don't squeeze in front of the nose while waiting at the light",
  "Tránh xa xe ở cổng công trường": "Keep away from trucks at building-site gates",
  "Vùng mù phía trước – rất dài": "Front blind spot – very long",
  "Cabin xe trộn bê tông thường rất cao, nên chỗ tài xế không thấy trước mũi xe còn dài hơn xe container – che khuất cả một bạn đi xe đạp điện chen vào sát đầu xe. Xe dừng cách xa vạch thì tài xế mới thấy bạn đang dừng ở vạch.":
    "Concrete mixers usually have very high cabs, so the area the driver can't see in front of the nose is even longer than a container truck's – enough to hide a student on an e-bike squeezed up against the front. Only when the truck stops well back from the line can the driver see you waiting at the line.",
  "Khi chờ đèn đỏ, dừng phía sau xe, đừng chen lên trước mũi xe.": "When waiting at a red light, stop behind the truck – don't squeeze in front of its nose.",
  "Kéo dài từ cửa phụ dọc theo thùng trộn. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải.":
    "Runs from the passenger door along the mixer drum. The driver sits on the left, so it is very hard to see you close on the right.",
  "Không đi song song, không vượt bên phải.": "Don't ride alongside, and don't overtake on the right.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "The left mirror only shows a strip close to the body. More than a metre out from the body, level with the section behind the driver's door, is a place neither the left mirror nor the driver's eyes can reach.",
  "Thùng trộn và máng đổ bê tông che kín phía sau. Ở công trường, xe hay phải lùi.":
    "The mixer drum and the concrete chute block everything behind. On building sites the truck often has to reverse.",
  "Tránh xa phía sau xe, nhất là gần cổng công trường.": "Keep away from the back of the truck, especially near building-site gates.",
  "Khi đèn chuyển xanh": "When the light turns green",
  "Xe lăn bánh – tài xế không thấy bạn": "The truck moves off – the driver can't see you",
  "Bạn chen vào khoảng trống ngay sát mũi xe trộn bê tông đang chờ đèn. Đèn chuyển xanh, xe bắt đầu lăn bánh – nhưng tài xế không nhìn thấy bạn! Xe chở đầy bê tông rất nặng nên cũng khó dừng gấp. Đừng chen lên trước mũi xe lớn: dừng phía sau, chờ xe đi rồi mới đi.":
    "You squeezed into the gap right in front of a concrete mixer waiting at the light. The light turns green and the truck starts to move – but the driver can't see you! A truck full of concrete is very heavy, so it is also hard to stop suddenly. Don't squeeze in front of big vehicles: stop behind, and go only after the truck has gone.",
  "Cabin càng cao, vùng mù phía trước càng dài. Với xe trộn bê tông: không chen lên trước mũi xe, không đi sát bên phải, tránh xa phía sau.":
    "The higher the cab, the longer the front blind spot. With a concrete mixer: don't squeeze in front of the nose, don't ride close on the right, keep away from the back.",
  "Nghiên cứu ở Anh cho thấy chiều cao cabin là yếu tố chính quyết định vùng mù lớn hay nhỏ. Với xe công trình, người đứng trước đầu xe có thể bị khuất ở khoảng cách trung bình gần gấp 3 lần so với xe tải giao hàng.":
    "Research in the UK shows that cab height is the main factor deciding whether a blind spot is large or small. With construction vehicles, a person in front of the cab can be hidden at an average distance almost 3 times that of a delivery truck.",
  "Ở khu vực trường học, khu vực đang thi công…, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "In school areas, construction zones…, drivers must observe, slow down or stop to ensure safety.",
  "Xe bồn chở xăng dầu": "Fuel tanker truck",
  "Bồn xăng dầu": "Fuel tanker",
  "xe bồn xăng dầu": "fuel tanker",
  "Đây là một xe bồn chở xăng dầu": "This is a fuel tanker truck",
  "Xe chở hàng nguy hiểm, dễ cháy nổ. Bồn chứa dài che kín phía sau. Khi phanh gấp hay rẽ, xăng dầu trong bồn dồn mạnh làm xe khó dừng và dễ mất thăng bằng.":
    "It carries dangerous goods that can catch fire or explode. The long tank blocks the whole rear view. When it brakes hard or turns, the fuel surges inside the tank, making the truck hard to stop and easy to lose balance.",
  "Chở hàng dễ cháy nổ: tránh xa, không bám đuôi, không vượt ẩu.": "It carries flammable goods: stay away, don't tailgate, don't overtake recklessly.",
  "Giữ khoảng cách, không bám đuôi": "Keep your distance, don't tailgate",
  "Không vượt ẩu, không đi song song": "Don't overtake recklessly, don't ride alongside",
  "Không đốt lửa gần xe bồn": "No fire or flames near a tanker",
  "Cabin cao, tài xế khó thấy người và xe nhỏ ở sát trước đầu xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch.":
    "High cab: the driver struggles to see people and small vehicles right in front. The truck stops well back from the line, so the driver can see you waiting at the line.",
  "Không chen lên trước mũi xe khi chờ đèn.": "Don't squeeze in front of the nose while waiting at the light.",
  "Kéo dài dọc theo cửa phụ và bồn chứa. Tài xế ngồi bên trái nên khó thấy bạn ở sát bên phải.":
    "Runs along the passenger door and the tank. The driver sits on the left, so it is hard to see you close on the right.",
  "Bồn chứa che kín phía sau. Bám đuôi xe bồn vừa bị khuất, vừa nguy hiểm nếu xe phanh gấp.":
    "The tank blocks everything behind. Tailgating a tanker means you are hidden – and in danger if it brakes suddenly.",
  "Giữ khoảng cách xa phía sau.": "Keep a long distance behind.",
  "Xe chở hàng nguy hiểm": "Vehicle carrying dangerous goods",
  "Nhận biết và tránh xa": "Recognise it and keep away",
  "Xe chở xăng dầu có biểu trưng hàng nguy hiểm (hình thoi màu đỏ có ngọn lửa) và chữ CẤM LỬA. Luật yêu cầu người điều khiển phương tiện – kể cả xe đạp điện – khi gặp xe chở hàng nguy hiểm phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn. Không đi sát, không bám đuôi, không vượt ẩu; không đốt lửa gần xe. Thấy xe bồn gặp nạn, rò rỉ: tránh thật xa và báo người lớn gọi 114.":
    "Fuel tankers carry a dangerous-goods sign (a red diamond with a flame) and the words NO FIRE (CẤM LỬA). The law requires road users – including people on e-bikes – who meet a vehicle carrying dangerous goods to observe, slow down or stop to ensure safety. Don't ride close, don't tailgate, don't overtake recklessly; no fire near the truck. If you see a tanker in an accident or leaking: get far away and tell an adult to call 114.",
  "Xe bồn có đủ 4 vùng mù như xe tải lớn, lại chở hàng dễ cháy nổ. Giữ khoảng cách, không bám đuôi, không vượt ẩu.":
    "A tanker has all 4 blind spots, like a big truck – and it carries flammable goods. Keep your distance, don't tailgate, don't overtake recklessly.",
  "Gặp xe chở hàng hóa nguy hiểm: phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "When meeting a vehicle carrying dangerous goods: observe, slow down or stop to ensure safety.",
  "Xe chở hàng nguy hiểm phải dán biểu trưng nhận diện, lắp đèn và tín hiệu cảnh báo – nhờ vậy bạn nhận ra để tránh xa.":
    "Vehicles carrying dangerous goods must display identification signs and be fitted with warning lights and signals – that is how you can recognise them and stay away.",
  "Xe buýt, xe đưa đón học sinh": "Bus, school bus",
  "Xe buýt": "Bus",
  "xe buýt": "bus",
  "Đây là một xe đưa đón học sinh": "This is a school bus",
  "Xe buýt và xe đưa đón học sinh có đầu bằng, kính chắn gió rộng và thấp, nên tài xế nhìn phía trước tốt hơn xe tải. Nhưng thân xe dài vẫn có vùng mù – và chính chiếc xe đang dừng cũng che khuất bạn với các xe khác.":
    "Buses and school buses have flat fronts and wide, low windscreens, so the driver sees ahead better than in a truck. But the long body still has blind spots – and the stopped bus itself hides you from other vehicles.",
  "Ít vùng mù phía trước hơn xe tải; nguy hiểm nhất là lúc lên, xuống xe và băng qua đầu xe.":
    "Smaller front blind spot than a truck; the most dangerous moments are getting on, getting off and crossing in front of the bus.",
  "Chờ xe trên vỉa hè, lùi xa mép đường": "Wait for the bus on the pavement, well back from the kerb",
  "Xuống xe: không băng qua đầu hay đuôi xe": "After getting off: don't cross in front of or behind the bus",
  "Không đứng sát bánh sau": "Don't stand close to the rear wheels",
  "Vùng mù phía trước – nhỏ": "Front blind spot – small",
  "Kính chắn gió thấp nên vùng mù phía trước nhỏ: bạn đi xe đạp điện dừng ở vạch, xe buýt dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng một bạn nhỏ cúi nhặt đồ sát đầu xe, hay đứng ở góc trước bên phải – chỗ cột kính và gương che – vẫn có thể bị khuất.":
    "The low windscreen makes the front blind spot small: you stop at the line on your e-bike and the bus stops further back, so the driver sees you clearly. But a small child bending to pick something up right at the front, or standing at the front-right corner – where the windscreen pillar and mirror block the view – can still be hidden.",
  "Đừng đứng hay cúi nhặt đồ sát đầu xe buýt.": "Don't stand or bend down to pick things up right in front of a bus.",
  "Bên phải là phía cửa lên xuống. Từ sau cửa tới bánh sau là chỗ tài xế khó thấy nhất.":
    "The right side is where the doors are. From behind the door to the rear wheels is where the driver can see least.",
  "Không chạy theo xe, không đứng sát bánh sau khi xe sắp chạy.":
    "Don't run after the bus, and don't stand close to the rear wheels when it is about to leave.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "The left mirror only shows a strip close to the body. More than a metre out from the body, level with the section behind the driver's seat, is a place neither the left mirror nor the driver's eyes can reach.",
  "Tài xế khó thấy sát phía sau xe, nhất là khi xe đông người che mất kính sau.":
    "The driver struggles to see right behind the bus, especially when it is crowded and passengers block the rear window.",
  "Không đi vòng ra sau đuôi xe để qua đường.": "Don't walk round behind the bus to cross the road.",
  "Ở điểm dừng xe buýt": "At the bus stop",
  "Đừng băng qua đầu xe buýt": "Don't cross in front of the bus",
  "Chờ xe trên vỉa hè, đứng lùi xa mép đường; chỉ lên xe khi xe đã dừng hẳn. Xuống xe rồi, đừng băng qua đường ngay trước đầu hay sau đuôi xe: xe đang dừng che khuất bạn, xe phía sau vượt lên không thấy bạn. Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ đường.":
    "Wait for the bus on the pavement, standing well back from the kerb; only get on when the bus has fully stopped. After you get off, don't cross the road right in front of or behind the bus: the stopped bus hides you, and vehicles overtaking it can't see you. Wait until the bus has left, look both ways, then cross where there is a zebra crossing.",
  "Xe buýt có 4 vùng mù; bên phải – phía cửa lên xuống – rộng hơn bên trái. Lên, xuống xe đúng cách và đừng băng qua đầu xe buýt.":
    "A bus has 4 blind spots; the right side – where the doors are – is wider than the left. Get on and off the right way, and don't cross in front of the bus.",
  "Xe ô tô kinh doanh vận tải chuyên chở học sinh phải sơn màu vàng đậm và có dấu hiệu nhận biết – nhờ vậy xe đưa đón học sinh dễ nhận ra từ xa.":
    "Commercial vehicles transporting pupils must be painted deep yellow and carry identification markings – which is why school buses are easy to spot from afar.",
  "Ở điểm dừng có khách đang lên, xuống xe, các xe khác phải quan sát, giảm tốc độ hoặc dừng lại.":
    "At stops where passengers are getting on or off, other vehicles must observe, slow down or stop.",
  "Người đi bộ chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm; nơi không có thì quan sát kỹ và ra tín hiệu bằng tay.":
    "Pedestrians may only cross where there are traffic lights, zebra crossings, footbridges or underpasses; where there are none, they must look carefully and signal with their hand.",
  "Xe ô tô kinh doanh vận tải chở học sinh phải có thiết bị ghi nhận hình ảnh học sinh, thiết bị cảnh báo chống bỏ quên trẻ em trên xe và màu sơn theo quy định của Chính phủ.":
    "Commercial vehicles carrying pupils must have devices that record images of the pupils, an alarm to prevent children being left behind in the vehicle, and paint colours as prescribed by the Government.",
  "Xe khách giường nằm": "Sleeper coach",
  "Giường nằm": "Sleeper",
  "xe giường nằm": "sleeper coach",
  "Đây là một xe khách giường nằm": "This is a sleeper coach",
  "Dài khoảng 12 mét, cao gần 4 mét, bên trong có hai tầng giường. Xe thường chạy đường dài, cả ban đêm. Thân xe rất dài nên vùng mù bên phải trải gần hết thân xe.":
    "About 12 metres long and nearly 4 metres high, with two levels of beds inside. It often runs long distances, including at night. The body is so long that the right blind spot covers almost the whole length of the coach.",
  "Dài 12 mét: vùng mù bên phải kéo dài gần hết thân xe; khi rẽ, phần sau xe cắt vào phía trong cua.":
    "12 metres long: the right blind spot runs almost the whole length; when turning, the rear cuts into the inside of the bend.",
  "Xe bật xi nhan phải: dừng lại phía sau": "Coach signalling right: stop behind it",
  "Kính chắn gió rộng nên vùng mù phía trước nhỏ hơn xe tải: bạn đi xe đạp điện dừng ở vạch, xe dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng sát đầu xe – nhất là góc trước bên phải – vẫn có chỗ khuất.":
    "The wide windscreen makes the front blind spot smaller than a truck's: you stop at the line on your e-bike and the coach stops further back, so the driver sees you clearly. But close to the front – especially the front-right corner – there is still a hidden area.",
  "Đừng đứng sát đầu xe khi xe đang dừng.": "Don't stand close to the front of the coach while it is stopped.",
  "Vùng mù bên phải – rất dài": "Right blind spot – very long",
  "Kéo dài theo thân xe 12 mét. Khi xe chuyển làn sang phải hay tấp vào lề đón khách, người đi xe máy, xe đạp điện ở bên phải rất dễ bị khuất.":
    "It runs along the 12-metre body. When the coach changes into the right lane or pulls over to pick up passengers, people on motorbikes and e-bikes on the right are very easily hidden.",
  "Thấy xe khách bật xi nhan phải: giảm tốc, dừng lại phía sau.": "When you see a coach signalling right: slow down and stop behind it.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, dọc thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "The left mirror only shows a strip close to the body. More than a metre out from the body, along the section behind the driver's seat, is a place neither the left mirror nor the driver's eyes can reach.",
  "Hai tầng giường che kín bên trong, tài xế không nhìn được ra phía sau qua kính sau. Sát đuôi xe là vùng khuất.":
    "Two levels of beds fill the inside, so the driver can't see backwards through the rear window. Right behind the coach is a hidden area.",
  "Giữ khoảng cách, không bám đuôi.": "Keep your distance, don't tailgate.",
  "Thân dài: phần sau cắt vào trong cua": "Long body: the rear cuts into the bend",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của góc sau bên phải. Thân xe dài nên khi rẽ phải, phần sau đi lệch vào phía trong cua so với đầu xe. Đừng đi song song bên phải xe khách đang bật xi nhan phải – dừng lại phía sau, chờ xe rẽ xong.":
    "The yellow track is the path of the coach's nose; the red track is the path of the rear-right corner. Because the body is long, when it turns right the rear swings inside the bend compared with the front. Don't ride alongside the right of a coach that is signalling right – stop behind it and wait until it has finished turning.",
  "Góc sau bên phải": "Rear-right corner",
  "Thân xe càng dài, vùng mù hai bên càng dài. Không đi song song, không vượt bên phải, chờ xe rẽ xong rồi mới đi.":
    "The longer the body, the longer the blind spots on both sides. Don't ride alongside, don't overtake on the right, and wait until the vehicle has finished turning before you go.",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "In each direction of a road with lane markings, non-motorised vehicles use the rightmost lane. Safety advice (not the wording of the law): so on an e-bike you are often right next to a big vehicle's right blind spot – which is much wider than the left one – so don't ride alongside close to the right of a big vehicle.",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "Electric bicycles are non-motorised vehicles.",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "Overtake on the left; overtaking on the right is only allowed when the vehicle ahead is turning left (or signalling left) or a special-purpose vehicle is working and you cannot pass on the left. Safety advice (not the wording of the law): don't slip up the right side of a big vehicle.",
  "Đi xe đạp điện (người lái lẫn người ngồi sau) phải đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách.":
    "On an e-bike (both the rider and the passenger) you must wear a helmet that meets the standard, with the strap fastened properly.",
  "Không thấy tài xế = tài xế không thấy bạn": "Can't see the driver = the driver can't see you",
  "Nếu bạn không nhìn thấy mặt tài xế trong gương chiếu hậu, tài xế cũng không nhìn thấy bạn.":
    "If you can't see the driver's face in the rear-view mirror, the driver can't see you either.",
  "Không đi song song bên hông xe lớn": "Don't ride alongside a big vehicle",
  "Nhất là bên phải. Hãy đi chậm lại để xe lớn vượt qua, hoặc giữ khoảng cách phía sau.":
    "Especially on the right. Slow down to let the big vehicle pass, or keep your distance behind it.",
  "Không vượt bên phải xe lớn": "Don't overtake a big vehicle on the right",
  "Bên phải là vùng mù lớn nhất. Xe lớn có thể rẽ hoặc tấp vào lề bất cứ lúc nào.":
    "The right side is the largest blind spot. A big vehicle may turn or pull over at any moment.",
  "Khi dừng đèn đỏ, đừng len lên đứng sát trước đầu xe lớn – tài xế không nhìn thấy bạn.":
    "At a red light, don't slip forward to stand right in front of a big vehicle – the driver can't see you.",
  "Không bám sát đuôi xe": "Don't follow right behind a big vehicle",
  "Giữ khoảng cách đủ xa phía sau để tài xế thấy bạn trong gương và bạn kịp phanh.":
    "Keep far enough back that the driver can see you in the mirror and you have time to brake.",
  "Xe lớn bật xi nhan: nhường đường": "Big vehicle signalling: give way",
  "Thấy xe lớn bật xi nhan rẽ, hãy dừng lại phía sau, chờ xe rẽ xong rồi mới đi.":
    "When a big vehicle signals a turn, stop behind it and wait until it has finished turning before you go.",
  "Tránh xa góc cua khi xe lớn rẽ": "Stay away from the corner when a big vehicle turns",
  "Bánh sau và thùng xe đi lệch vào phía trong cua. Đứng sát góc cua là đứng trên đường quét của thùng xe.":
    "The rear wheels and the cargo box swing inside the bend. Standing at the corner means standing in the path the box sweeps through.",
  "Đèn lùi, tiếng “tít tít”: tránh xa phía sau": "Reversing lights, a “beep beep” sound: keep away from the back",
  "Xe lớn đang lùi thì không đi vòng ra phía sau. Chờ ở nơi tài xế nhìn thấy bạn.":
    "When a big vehicle is reversing, don't walk round behind it. Wait where the driver can see you.",
  "Xuống xe buýt: đừng băng qua đầu xe": "Getting off the bus: don't cross in front of it",
  "Chờ xe buýt, xe đưa đón đi khỏi rồi quan sát hai phía, qua đường ở nơi có vạch kẻ. Xe đang dừng che khuất bạn với xe phía sau.":
    "Wait until the bus or school bus has left, look both ways, and cross where there is a zebra crossing. A stopped bus hides you from vehicles behind it.",
  "Gặp xe chở hàng nguy hiểm: tránh xa": "Meeting a vehicle carrying dangerous goods: keep away",
  "Xe bồn xăng dầu, xe có biểu trưng hàng nguy hiểm, chữ CẤM LỬA: không đi sát, không bám đuôi, không vượt ẩu.":
    "Fuel tankers, vehicles with a dangerous-goods sign or the words NO FIRE (CẤM LỬA): don't ride close, don't tailgate, don't overtake recklessly.",
  "Để mình được nhìn thấy": "Make sure you can be seen",
  "Mặc áo sáng màu, bật đèn khi trời tối hoặc mưa, không đi vào góc khuất.":
    "Wear bright clothes, switch on your lights when it is dark or raining, and don't ride into hidden corners.",
  "Tập trung khi đi đường": "Focus when you're on the road",
  "Không dùng điện thoại, không đeo tai nghe – để nghe được còi và tiếng xe lớn đến gần.":
    "No phone, no earphones – so you can hear horns and big vehicles coming close.",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.":
    "Trucks and container trucks have very high cabs. The driver cannot see people or small vehicles right in front of the nose.",
  "Chỉ gương chính": "Main mirrors only",
  "+ gương cầu lồi / góc rộng": "+ convex / wide-angle mirrors",
  "+ gương sát thân & gương trước đầu xe": "+ close-proximity & front mirrors",
  "+ camera điểm mù": "+ blind-spot camera",
  "Học sinh đi bộ": "Student on foot",
  "Đỉnh đầu": "Top of head",
  Vai: "Shoulder",
  Hông: "Hip",
  "Đầu gối": "Knee",
  "Học sinh đi xe đạp / xe đạp điện": "Student on a bicycle / e-bike",
  "Đỉnh mũ bảo hiểm": "Top of helmet",
  "Yên xe": "Saddle",
  "Bánh xe": "Wheel",
  "Người đi xe máy": "Motorcyclist",
  "Xe container (đầu kéo + sơ mi rơ moóc)": "Container truck (tractor + semi-trailer)",
  "Bắt đầu": "Start",
  "Vùng mù {n}/4": "Blind spot {n}/4",
  "Tổng kết": "Summary",
  "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn": "If you can't see the driver in the mirror, the driver can't see you either",
  "Phần 3 · Chuyên đề": "Part 3 · Topic",
  "Điểm mù là gì?": "What is a blind spot?",
  "Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Chọn một loại xe, rồi cuộn xuống để camera bay quanh xe và lần lượt bật từng vùng mù.":
    "A blind spot is an area around a vehicle that the driver cannot see, even after checking the mirrors. Pick a vehicle, then scroll down: the camera flies around it and switches on each blind spot in turn.",
  "Chọn loại xe": "Choose a vehicle",
  "Cuộn hoặc dùng mũi tên để xem {xe}": "Scroll or use the arrows to explore the {xe}",
  "Câu chuyện điểm mù – {xe}": "Blind-spot story – {xe}",
  "Mô hình 3D {xe} và các vùng mù": "3D model of the {xe} and its blind spots",
  "Mở phần mô tả tình huống": "Open the scenario description",
  "Thu gọn phần mô tả tình huống": "Collapse the scenario description",
  "Điều hướng các bước điểm mù": "Blind-spot step navigation",
  "Xem bước trước": "Previous step",
  Trước: "Back",
  "Xem bước tiếp theo": "Next step",
  Tiếp: "Next",
  "So sánh": "Compare",
  "6 loại xe lớn – 6 kiểu vùng mù": "6 big vehicles – 6 kinds of blind spot",
  "Cả 6 sơ đồ vẽ cùng một tỉ lệ, mũi xe ở cùng một chỗ: xe càng dài, vùng mù hai bên càng dài; cabin càng cao, vùng mù phía trước càng dài.":
    "All 6 diagrams are drawn to the same scale with the noses in the same place: the longer the vehicle, the longer the side blind spots; the higher the cab, the longer the front blind spot.",
  "So sánh vùng mù 6 loại xe": "Compare the blind spots of 6 vehicles",
  "Đang xem": "Viewing",
  "Xem câu chuyện 3D": "Watch the 3D story",
  "Thí nghiệm": "Experiment",
  "Vùng mù của {xe} thay đổi thế nào?": "How do the {xe}'s blind spots change?",
  "Vùng đỏ trên mặt đường là chỗ tài xế không thể thấy bạn. Kéo để xoay xe, bấm “Xem khi xe rẽ phải” để thấy thân xe quét qua đâu.":
    "The red area on the road is where the driver can't see you. Drag to rotate the vehicle, and press “Watch it turn right” to see where the body sweeps.",
  "Đổi người đứng quanh xe và bộ gương của xe: vùng đỏ là chỗ tài xế không thể thấy, tính bằng cách dò từng tia nhìn qua kính và qua từng gương.":
    "Change who is standing around the vehicle and its set of mirrors: the red area is where the driver can't see, worked out by tracing every line of sight through the windows and through each mirror.",
  "Chế độ xem": "View mode",
  "Dễ hiểu": "Simple",
  "Chi tiết": "Detailed",
  "Thí nghiệm vùng mù {xe}": "Blind-spot experiment – {xe}",
  "Đang tải thí nghiệm…": "Loading the experiment…",
  "Thử tính": "Try it",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài?": "Why does a higher cab mean a longer front blind spot?",
  "Chọn một loại xe và kéo thanh chiều cao: bạn đứng gần hơn khoảng cách màu đỏ là tài xế không nhìn thấy bạn qua kính chắn gió.":
    "Pick a vehicle and drag the height slider: if you stand closer than the red distance, the driver can't see you through the windscreen.",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài": "Why a higher cab means a longer front blind spot",
  "Căn cứ pháp lý": "Legal basis",
  "Luật nói gì?": "What does the law say?",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 không dùng chữ “điểm mù”. Nhưng nhiều quy định giúp tránh tai nạn vì điểm mù: tài xế phải quan sát trước khi rẽ, khi lùi; gặp xe chở hàng nguy hiểm phải giảm tốc độ; xe đạp điện đi đúng làn… Dưới đây là nguyên văn các quy định liên quan.":
    "The 2024 Law on Road Traffic Order and Safety doesn't use the words “blind spot”. But many rules help prevent blind-spot accidents: drivers must look before turning and reversing; vehicles must slow down near trucks carrying dangerous goods; e-bikes must keep to the right lane… Below is a reference translation of the relevant provisions.",
  "Luật nói gì về điểm mù": "What the law says about blind spots",
  "Với {xe}": "For the {xe}",
  "Với mọi xe lớn": "For all big vehicles",
  "Trích nguyên văn từ Luật số 36/2024/QH15 (hiệu lực từ 01/01/2025). Trang này không nêu mức phạt. Nội dung đang chờ thầy cô đối chiếu văn bản gốc.":
    "Reference translation of Law No. 36/2024/QH15 (in force from 01/01/2025); the Vietnamese original is authoritative. This page does not state fines. Content is waiting for teachers to check against the original document.",
  "Ghi nhớ": "Remember",
  "{n} nguyên tắc vàng tránh điểm mù": "{n} golden rules for avoiding blind spots",
  "Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra.": "Read the title, guess why – then flip the card to check.",
  "{n} nguyên tắc vàng": "{n} golden rules",
  Nguồn: "Sources",
  "Đây là sản phẩm giáo dục – có thể còn sai sót. Xem mọi nguồn, phần nào chưa kiểm chứng và cách báo sai ở trang <l>Tính minh bạch</l>.":
    "This is an educational product – it may still contain mistakes. See all sources, which parts are not yet verified and how to report errors on the <l>Transparency</l> page.",
  "Đến lượt bạn thử!": "Your turn to try!",
  "Góc nhìn tài xế – 3 trạm trên đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.":
    "Driver's view – 3 stations on the way from home to school: sit in the driver's seat, stop in the right place and get to school safely.",
  "Chọn màn chơi": "Choose a level",
  "Ôn bài": "Review",
  "Phòng CSGT Công an TP.HCM": "Traffic Police Division, Ho Chi Minh City Police",
  "khuyến cáo về điểm mù xe tải, xe container": "advice on the blind spots of trucks and container trucks",
  "Xem {xe} 3D": "View the {xe} in 3D",
  "Vùng đỏ: vùng mù (minh hoạ). Cả 6 loại xe vẽ cùng một tỉ lệ.": "Red area: blind spot (illustration). All 6 vehicles are drawn to the same scale.",
  "Vùng quét khi rẽ – tránh xa": "Area swept when turning – keep away",
  "{xe} 3D đứng chờ đèn, các vùng mù tô đỏ trên mặt đường": "3D {xe} waiting at the lights, with its blind spots shaded red on the road",
  "Vùng mù": "Blind spot",
  "Thân xe quét qua khi rẽ": "Swept by the body when turning",
  "Xem lại 4 vùng mù": "See the 4 blind spots again",
  "Xem khi xe rẽ phải": "Watch it turn right",
  "Kéo để xoay · chụm/cuộn để phóng to": "Drag to rotate · pinch/scroll to zoom",
  "Vùng quét khi rẽ": "Area swept when turning",
  "Khi xe rẽ phải, thân xe quét qua cả phần mặt đường sọc cam – phần sau xe đi lệch vào phía trong cua. Đứng chờ ở đây là có thể bị cuốn vào gầm xe.":
    "When the vehicle turns right, its body sweeps across the orange-striped area too – the rear runs inside the bend. Waiting here, you could be dragged under the vehicle.",
  "Vùng mù tính theo mô hình hình học, mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Hình vùng mù: dò tia nhìn từ mắt tài xế qua kính và 2 gương chính (mức bắt buộc theo QCVN 09:2024/BGTVT, hướng chỉnh theo QCVN 33:2024/BGTVT), người đi xe đạp. Lời khuyên đối chiếu: {nguon}.":
    "Blind spots are calculated from a geometric model and are illustrative; real vehicles differ by model. Blind-spot shapes: lines of sight traced from the driver's eye through the windows and the 2 main mirrors (the minimum required by QCVN 09:2024/BGTVT, aimed according to QCVN 33:2024/BGTVT), for a cyclist. Advice checked against: {nguon}.",
  "Đèn lùi · tít tít": "Reversing lights · beep beep",
  "Đèn đỏ: đang chờ": "Red light: waiting",
  "Đèn xanh: xe lăn bánh": "Green light: moving off",
  "Xe sau không thấy bạn": "The car behind can't see you",
  "Bản đồ vùng mù nhìn từ trên xuống": "Top-down blind-spot map",
  "Chưa tải được dữ liệu vùng mù. Bạn tải lại trang thử nhé.": "Couldn't load the blind-spot data. Please try reloading the page.",
  "Đang tải bản đồ vùng mù…": "Loading the blind-spot map…",
  "Bản vẽ vùng mù {xe} nhìn từ trên xuống, {nguoi}, đường viền chính xác theo ô lưới":
    "Top-down drawing of the {xe} blind spots, {nguoi}, outlines exact to the grid",
  "Thu nhỏ": "Zoom out",
  "Phóng to bản vẽ": "Zoom in on the drawing",
  "{xe} 3D với bản đồ vùng mù của {nguoi}": "3D {xe} with the blind-spot map for a {nguoi}",
  "Tài xế không thấy": "Driver can't see",
  "Chỉ thấy qua gương": "Seen only in mirrors",
  "Chỉ thấy qua camera": "Seen only by camera",
  "Người ở quanh xe": "Person around the vehicle",
  "Xe có những gương nào": "Which mirrors does the vehicle have",
  "{g} (bắt buộc)": "{g} (required)",
  "Góc xem": "View angle",
  "Hiện vùng chỉ thấy qua gương": "Show areas seen only in mirrors",
  "Diện tích tài xế không thấy": "Area the driver can't see",
  Tổng: "Total",
  "So với chỉ có gương chính: vùng mù còn": "Compared with main mirrors only, the blind area left is",
  "Thêm gương giúp tài xế thấy nhiều hơn – nhưng hình trong gương cầu lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót.":
    "Extra mirrors help the driver see more – but images in convex mirrors are very small, and a quick glance can still miss things.",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Bản đồ tính bằng cách dò từng tia nhìn từ mắt tài xế qua kính, qua từng gương, có tính phần thân xe che khuất. Theo QCVN 09:2024/BGTVT (Phụ lục C), xe ô tô bắt buộc có ít nhất 2 gương chính, mỗi bên một gương – gương góc rộng, gương sát thân, gương trước đầu xe là tuỳ chọn. Hướng chỉnh và độ cong gương lấy theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Kích thước xe, vị trí ghế lái và chỗ lắp gương vẫn là <b>số giả định</b> (chưa đối chiếu catalogue xe) – hình dạng vùng mù đúng về nguyên lý, con số cụ thể có thể khác trên xe thật.":
    "Blind spots are calculated from a geometric model (driver's eye position, cab, mirrors) and are illustrative; real vehicles differ by model. The map is made by tracing every line of sight from the driver's eye through the windows and each mirror, taking into account the parts of the vehicle that block the view. Under QCVN 09:2024/BGTVT (Annex C), cars must have at least 2 main mirrors, one on each side – wide-angle, close-proximity and front mirrors are optional. Mirror aim and curvature follow the required fields of view in QCVN 33:2024/BGTVT. Vehicle dimensions, seat position and mirror mounting points are still <b>assumed values</b> (not yet checked against vehicle catalogues) – the blind-spot shapes are right in principle, but exact figures may differ on real vehicles.",
  "Mặt cắt đầu {xe} nhìn ngang: tia nhìn của tài xế đi sát mép dưới kính chắn gió; bạn cao {h} mét đứng gần hơn {d} mét trước mũi xe thì bị khuất":
    "Side cross-section of the {xe}'s front: the driver's line of sight runs just past the bottom edge of the windscreen; a {h}-metre-tall student standing closer than {d} metres in front of the vehicle is hidden",
  "Mắt tài xế": "Driver's eye",
  "Vùng tài xế không thấy": "Area the driver can't see",
  "Tia nhìn sát mép dưới kính chắn gió": "Line of sight just past the bottom of the windscreen",
  "Chiều cao của bạn: {h} m": "Your height: {h} m",
  "Tính tới đỉnh đầu (đi bộ) hoặc đỉnh mũ bảo hiểm (ngồi trên xe).": "Measured to the top of your head (walking) or the top of your helmet (riding).",
  "{h} mét": "{h} metres",
  "Đứng trước mũi {xe} gần hơn khoảng {d} m là tài xế <b>không nhìn thấy bạn</b> qua kính chắn gió.":
    "Stand closer than about {d} m in front of the {xe} and the driver <b>can't see you</b> through the windscreen.",
  "Thấy được đầu bạn": "Your head can be seen",
  "Bạn cao hơn tia nhìn sát mép kính của {xe}. Nhưng một bạn thấp hơn, hay một bạn đang cúi nhặt đồ sát đầu xe, vẫn có thể bị khuất.":
    "You are taller than the line of sight over the {xe}'s windscreen edge. But a shorter student, or someone bending to pick something up right at the front, could still be hidden.",
  "Mắt tài xế càng cao, tia nhìn qua mép kính càng chúc xuống xa phía trước – vùng khuất càng dài. Đây chính là <b>hai tam giác đồng dạng</b> trong môn Toán lớp 8!":
    "The higher the driver's eye, the further ahead the line of sight over the windscreen edge reaches the ground – and the longer the hidden area. This is exactly <b>two similar triangles</b> from Year 8 maths!",
  "Xem cách tính": "See how it's calculated",
  "Mắt tài xế cao <b>{mat} m</b>, lùi sau mũi xe <b>{matLui} m</b>; mép dưới kính cao <b>{kinh} m</b>, lùi <b>{kinhLui} m</b>. Cứ đi về phía trước 1 m, tia nhìn hạ thấp {doc} m. Để hạ từ tầm mắt xuống ngang đầu bạn ({h} m) cần đi ({mat} − {h}) : {doc} ≈ {tuMat} m tính từ mắt, tức khoảng {tuMui} m tính từ mũi xe.":
    "The driver's eye is <b>{mat} m</b> high and <b>{matLui} m</b> behind the front of the vehicle; the bottom of the windscreen is <b>{kinh} m</b> high and <b>{kinhLui} m</b> back. For every 1 m forward, the line of sight drops {doc} m. To drop from eye level to the top of your head ({h} m) it needs ({mat} − {h}) : {doc} ≈ {tuMat} m from the eye, which is about {tuMui} m from the front of the vehicle.",
  "Số đo mắt tài xế và mép kính là ước lượng minh hoạ cho từng loại xe; xe thật khác nhau theo đời xe, ghế ngồi và gương nhìn phía trước (nếu có).":
    "The eye and windscreen measurements are illustrative estimates for each type of vehicle; real vehicles vary by model year, seat and front-view mirror (if fitted).",
  "Sơ đồ {xe} nhìn từ trên xuống, tô đỏ {vung}": "Top-down diagram of the {xe}, with the {vung} shaded red",
  "Sơ đồ 4 vùng mù của {xe} nhìn từ trên xuống": "Top-down diagram of the 4 blind spots of the {xe}",
  "Trước: tài xế thấy bạn": "Front: the driver sees you",
  "2 gương chính – mức bắt buộc theo QCVN 09:2024/BGTVT Phụ lục C": "2 main mirrors – the minimum required by QCVN 09:2024/BGTVT Annex C",
  "cấu hình gương ({cauHinh})": "mirror set ({cauHinh})",
  "Tài xế không thấy (vùng mù)": "Driver can't see (blind spot)",
  "Thấy được (trực tiếp hoặc qua gương)": "Visible (directly or in mirrors)",
  "Thấy trực tiếp qua kính": "Seen directly through the glass",
  "Vùng tài xế không thấy {nguoi} – tổng {dt} m²": "Area where the driver can't see a {nguoi} – total {dt} m²",
  "Gương: {g}.": "Mirrors: {g}.",
  " · viền theo ô lưới {o} m (chính xác)": " · outlines follow the {o} m grid (exact)",
  "Hướng chỉnh + độ cong gương theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Đầu xe hướng lên trên; chấm xanh lá: mắt tài xế.":
    "Mirror aim + curvature follow the required fields of view in QCVN 33:2024/BGTVT. The front of the vehicle points up; green dot: driver's eye.",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.":
    "Blind spots are calculated from a geometric model (driver's eye position, cab, mirrors) and are illustrative; real vehicles differ by model.",
  "Kích thước xe, vị trí ghế lái, chỗ lắp gương là số giả định (chưa đối chiếu catalogue). Dữ liệu {ban}.":
    "Vehicle dimensions, seat position and mirror mounting points are assumed values (not checked against catalogues). Data {ban}.",
  "Trước mũi xe": "In front of the nose",
  "Bên phải": "Right side",
  "Bên trái": "Left side",
  "Sau đuôi xe": "Behind the tail",
  "Phía trước": "Front",
  "Phía sau": "Rear",
  "Bản vẽ chính xác": "Exact drawing",
  "Từ trên cao": "From above",
  "Góc nghiêng": "Angled view",
  "Ghế tài xế": "Driver's seat",
  "Điều {n}": "Article {n}",
  "điều {n}": "article {n}",
  "khoản {n}": "clause {n}",
  "điểm {x}": "point {x}",
  "Luật 36/2024/QH15, {ref}:": "Law 36/2024/QH15, {ref}:",
  "Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "Only change direction when it is safe and does not obstruct other people and vehicles. (reference translation)",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "Law on Road Traffic Order and Safety No. 36/2024/QH15",
  "Hiệu lực từ 01/01/2025. Các đoạn trích (Điều 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.":
    "In force from 01/01/2025. The excerpts (Articles 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) are taken word for word from the law file supplied by the project team; a script checks every word and the article, clause and point numbers.",
  "Nghị định số 151/2024/NĐ-CP của Chính phủ": "Government Decree No. 151/2024/NĐ-CP",
  "Xe ô tô kinh doanh vận tải chuyên chở trẻ em mầm non, học sinh sơn màu vàng đậm, có dấu hiệu nhận biết; hiệu lực từ 01/01/2025. Cần đối chiếu điều, khoản trong văn bản gốc.":
    "Commercial vehicles carrying preschool children and pupils are painted deep yellow and carry identification markings; in force from 01/01/2025. The article and clause numbers still need checking against the original document.",
  "Khuyến cáo của Cục Cảnh sát giao thông và Phòng CSGT Công an TP.HCM về điểm mù xe tải, xe container":
    "Advice from the Traffic Police Department and the Ho Chi Minh City Traffic Police Division on the blind spots of trucks and container trucks",
  "Không đi gần, đi ngay phía trước đầu xe, đi sát hai bên thành xe hoặc cắt ngang hướng xe; không chạy song song lâu bên xe container. Theo báo Tuổi Trẻ (04/09/2025) và Ngôi Sao (14/06/2026).":
    "Don't ride close to, right in front of, or tight along either side of the vehicle, or cut across its path; don't ride alongside a container truck for long. Reported by Tuổi Trẻ (04/09/2025) and Ngôi Sao (14/06/2026).",
  "Phòng Cảnh sát giao thông Công an TP. Hồ Chí Minh – Nhận biết nguy hiểm và phòng tránh tai nạn giao thông đối với các “Điểm mù” của xe tải, xe container (12/05/2025)":
    "Ho Chi Minh City Police Traffic Police Division – Recognising the danger and preventing traffic accidents in the “blind spots” of trucks and container trucks (12/05/2025)",
  "Bài khuyến cáo của Lực lượng CSGT Cát Lái: điểm mù phía trước, phía sau, hai bên hông, khi xe chuyển hướng, trên gương chiếu hậu và cột chữ A; cách nhận biết: nhìn vào kính chiếu hậu thấy tài xế thì tài xế cũng thấy bạn.":
    "Advice from the Cát Lái traffic police team: blind spots in front, behind, on both sides, when the vehicle turns, in the rear-view mirrors and at the A-pillar; how to tell: if you can see the driver in the mirror, the driver can see you too.",
  "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Đại học Loughborough, Anh, 2016)":
    "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Loughborough University, UK, 2016)",
  "Nghiên cứu do Giao thông London (TfL) đặt hàng: chiều cao cabin là yếu tố chính quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước lớn nhất.":
    "Research commissioned by Transport for London (TfL): cab height is the main factor in how large blind spots are; construction vehicles have the largest hidden area in front.",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "Compiled from Traffic Police Department advice and road-safety materials on the blind spots of big vehicles",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.":
    "The project team needs to check and adjust this against the official advice before release.",
};
export default dict;
