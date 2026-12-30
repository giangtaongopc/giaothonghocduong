// Từ điển Thoát Điểm Mù – nhóm 13 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh.":
    "Two motorbikes from opposite directions ride up a rural bridge just wide enough for one vehicle. The slopes at both ends hide the vehicle on the other side; they notice each other only at the top, with no room to avoid a collision.",
  "Dốc ở hai đầu cầu nông thôn che xe đang lên từ bên kia, và mặt cầu chỉ đủ cho một xe. Hai xe cùng tăng tốc lên dốc chỉ thấy nhau ở đỉnh cầu, khi không còn chỗ tránh. Giảm tốc trước dốc, đi sát phần đường mình và sẵn sàng nhường lượt thì một xe chờ, một xe qua.":
    "The slopes at the ends of a rural bridge hide a vehicle coming up from the other side, and the bridge is wide enough for only one. Two riders both speeding up the slope see each other only at the top, when there is no room left. Slow down before the slope, keep to your own side and be ready to take turns, so that one waits while the other crosses.",
  "Hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường.": "Two motorbikes both speed up to the top of a one-lane bridge to get there first.",
  "Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "Slow down before the bridge slope, keep to your side and take turns crossing according to the traffic layout; pass each other safely.",
  "Cầu nhỏ chỉ đủ một làn nên ai cũng chạy giữa cầu. Bạn tăng ga lên dốc để qua trước, người đi xe máy bên kia cũng làm y như vậy. Dốc cầu che nên hai người không biết có nhau. Lên gần tới đỉnh mới thấy thì chỉ còn chừng một giây, lan can hai bên, không kịp tránh nhau.":
    "The small bridge has only one lane, so everyone rides in the middle. You speed up the slope to cross first, and the rider on the other side does exactly the same. The slope hides you from each other. You see each other only near the top with about one second left, railings on both sides and no time to avoid it.",
  "Thấy biển cầu hẹp, bạn giảm tốc từ xa, tấp vào chỗ tránh trước chân cầu, bấm còi và nhìn lên đỉnh cầu. Có xe đã lên cầu trước, bạn chờ xe đó qua hẳn. Mặt cầu trống bạn mới lên, đi chậm qua đỉnh dốc.":
    "Seeing the narrow bridge sign, you slow down early, pull into the passing place before the bridge, sound your horn and look up to the top. A vehicle is already on the bridge, so you wait until it has crossed completely. Only when the bridge is empty do you go up, slowly over the top.",
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Two motorbikes from opposite directions ride up a rural bridge just wide enough for one vehicle. The slopes at both ends hide the vehicle on the other side; they notice each other only at the top, with no room to avoid a collision. The hazard here is a limited view on a narrow bridge: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Two motorbikes both speed up to the top of a one-lane bridge to get there first”. Noticing each other late leaves less time to look, give way or stop.",
  "Hai xe máy ngược chiều trên cầu bê tông nông thôn hẹp.": "Two motorbikes from opposite directions on a narrow concrete rural bridge.",
  "Cầu nhỏ qua kênh có mặt cầu chỉ đủ một xe, độ dốc hai đầu lớn.": "A small canal bridge just wide enough for one vehicle, with steep slopes at both ends.",
  "Hai xe máy; lan can cầu; đỉnh cầu che đầu xe phía đối diện.":
    "Two motorbikes; the bridge railings; the top of the bridge hiding the front of the other vehicle.",
  "Giả định: Lưu lượng thấp, nhịp xe ngẫu nhiên; hai xe tới cùng lúc là nguy cơ chính. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light traffic with vehicles at random times; two arriving at once is the main risk. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp nếu có; biển nhường đường qua nơi hẹp nếu thực địa sử dụng.":
    "Signs that may fit: W.212 narrow bridge if present; a sign about giving way at a narrow place if used there.",
  "Phải dừng/nhường trước khi lên cầu khi không nhìn được bên kia, không tranh lên đỉnh cầu cùng xe đối diện. Phương án an toàn đề xuất: Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "Stop and give way before going onto the bridge when you cannot see the other side; do not race an oncoming vehicle to the top. Suggested safe approach: Slow down before the bridge slope, keep to your side and take turns crossing according to the traffic layout; pass each other safely.",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn.":
    "A car is crossing a small bridge and a motorbike tries to pass beside it although the railings and width leave no room; the driver can hardly see the motorbike close to the side and there is no safe place to move over.",
  "Cầu nhỏ chỉ đủ cho một xe, lan can sát hai bên nên không có chỗ tránh. Xe máy chen sát hông ô tô nằm trong vùng tài xế khó thấy và bị kẹp giữa ô tô với lan can. Chờ ô tô qua hết cầu rồi mới đi thì mỗi lúc chỉ có một xe trên mặt cầu hẹp.":
    "The small bridge is wide enough for only one vehicle, with railings right at both sides, so there is no room to move over. A motorbike squeezing close beside the car is in an area the driver can hardly see and is trapped between the car and the railing. Wait until the car has crossed completely, and only one vehicle is on the narrow bridge at a time.",
  "Xe máy chen sát hông ô tô khi cầu chỉ đủ một xe.": "A motorbike squeezes beside a car when the bridge is wide enough for only one vehicle.",
  "Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "Do not pass or squeeze in on a narrow one-lane bridge; wait for the larger vehicle to cross and keep a safe distance.",
  "Ô tô đang đi giữa cầu hẹp, bạn thấy bên phải còn một khe nhỏ nên luồn lên. Lúc này bạn ở trong điểm mù gương phải của ô tô. Gần hết cầu, tài xế lái dần về bên phải đường mà không biết có bạn. Bạn bị ép vào lan can, không còn chỗ thoát.":
    "A car is in the middle of a narrow bridge. You see a small gap on the right and slip in. Now you are in the blind spot of the car's right mirror. Near the end of the bridge the driver gradually moves right without knowing you are there. You are pushed against the railing with no way out.",
  "Cầu chỉ đủ một ô tô, bạn giảm tốc và dừng ở đầu cầu. Ô tô qua hết cầu, mặt cầu trống, bạn mới lên và đi giữa phần đường. Chờ vài giây thì không ai bị ép vào lan can.":
    "The bridge is wide enough for only one car, so you slow down and stop at its start. When the car has crossed and the bridge is empty, you go up in the middle of the road. By waiting a few seconds, nobody is pushed against the railing.",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy chen sát hông ô tô khi cầu chỉ đủ một xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car is crossing a small bridge and a motorbike tries to pass beside it although the railings and width leave no room; the driver can hardly see the motorbike close to the side and there is no safe place to move over. The hazard here is a limited view on a narrow bridge: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike squeezes beside a car when the bridge is wide enough for only one vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy cố vượt song song ô tô trên cầu hẹp.": "A motorbike trying to pass beside a car on a narrow bridge.",
  "Cầu nông thôn một làn, lan can cứng và không có lề thoát.": "A one-lane rural bridge with hard railings and no edge to escape to.",
  "Ô tô con đang qua cầu; xe máy ép sát hông; lan can cầu.": "A car crossing the bridge; a motorbike close to its side; the bridge railing.",
  "Giả định: Ít xe nhưng không gian ngang luôn hạn chế bất kể lưu lượng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Few vehicles, but the sideways space is always limited whatever the traffic. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp, biển giới hạn chiều rộng nếu có.": "Signs that may fit: W.212 narrow bridge, a width limit sign if present.",
  "Lan can loại bỏ đường tránh, ô tô có vùng quan sát hông; xe máy cần đi sau chờ hết cầu, không luồn cạnh xe. Phương án an toàn đề xuất: Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "The railings remove any escape path and the car has a blind area at its side; the motorbike should stay behind until the end of the bridge and not slip in beside the car. Suggested safe approach: Do not pass or squeeze in on a narrow one-lane bridge; wait for the larger vehicle to cross and keep a safe distance.",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ.":
    "A motorbike comes down a bridge slope; the bridge abutment or high railing hides a bicycle coming out of a small road right at the foot of the bridge, so the two appear to each other suddenly.",
  "Mố cầu và lan can cao che đoạn đường nhỏ sát chân cầu. Người đổ dốc rồi rẽ vào đó không thấy xe đạp đang đi ra, và xe đạp cũng không thấy họ. Giảm tốc từ trên cầu, nhìn qua mố cầu rồi mới rẽ thì còn đủ quãng để dừng hoặc nhường.":
    "The abutment and high railing hide the small road at the foot of the bridge. A rider going downhill and turning into it cannot see the bicycle coming out, and the cyclist cannot see them. Slow down while still on the bridge and look past the abutment before turning, and there is enough distance to stop or give way.",
  "Đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu.": "Riding fast down the bridge and into the side road without checking past the abutment.",
  "Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "Slow down while still on the bridge; look past the abutment, give way to main-road traffic and change direction only when it is safe.",
  "Bạn thả dốc cầu nhanh, tới sát chân cầu mới xi nhan rồi ôm cua vào đường nhỏ. Mố cầu và bụi cây rậm che đường nhỏ nên bạn không biết có xe đạp đang đi ra. Cua rộng làm bạn lấn sang phần đường của xe đạp, thấy nhau thì đã ở ngay trước mặt.":
    "You roll fast down the bridge, signal only when right at its foot and swing into the small road. The abutment and thick bushes hide it, so you do not know a bicycle is coming out. Your wide turn takes you onto the bicycle's side, and when you see each other it is right in front of you.",
  "Từ trên cầu bạn đã giảm tốc và bật xi nhan phải. Tới chân cầu, bạn đi thật chậm, nhìn qua mố cầu thì thấy xe đạp, dừng nhường cho xe đạp ra hẳn. Đường trống, bạn rẽ chậm, đi sát bên phải.":
    "You already slow down and signal right while on the bridge. At the foot you ride very slowly, look past the abutment, see the bicycle and stop to let it come out completely. When the road is clear, you turn slowly, close to the right.",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike comes down a bridge slope; the bridge abutment or high railing hides a bicycle coming out of a small road right at the foot of the bridge, so the two appear to each other suddenly. The hazard here is a limited view on a narrow bridge: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding fast down the bridge and into the side road without checking past the abutment”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy xuống dốc cầu; xe đạp từ đường nhỏ chân cầu.": "A motorbike coming down a bridge; a bicycle from the small road at its foot.",
  "Đầu cầu cao với mố cầu và đường dân sinh giao sát dốc xuống.": "The end of a high bridge with an abutment and a local road joining right at the slope.",
  "Xe máy xuống dốc; xe đạp từ đường nhỏ; mố cầu chắn tầm nhìn.": "A motorbike going downhill; a bicycle from the small road; an abutment blocking the view.",
  "Giả định: Thưa trên đường nông thôn, góc nhìn chỉ mở khi xe đến gần chân cầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light traffic on a rural road; the view opens up only near the foot of the bridge. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh phụ tùy tổ chức; W.212 nếu cầu hẹp.":
    "Signs that may fit: W.208/R.122 on the side road depending on the layout; W.212 if the bridge is narrow.",
  "Xe xuống dốc khó phanh hơn và mố cầu chắn xe đạp; giảm tốc từ trên cầu, không đợi tới sát chân cầu. Phương án an toàn đề xuất: Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "It is harder to brake going downhill and the abutment hides the bicycle; slow down while on the bridge, not only at its foot. Suggested safe approach: Slow down while still on the bridge; look past the abutment, give way to main-road traffic and change direction only when it is safe.",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước.":
    "A vehicle with a tall load ahead hides a pedestrian or bicycle on a narrow bridge; the vehicle behind wants to pass without knowing someone is ahead.",
  "Xe chở hàng cao phía trước che người đi bộ và xe đạp trên mặt cầu hẹp. Người phía sau định vượt mà không biết có người ngay trước xe hàng. Giữ khoảng cách, giảm tốc và không vượt khi chưa thấy rõ phía trước thì không bất ngờ gặp người trên cầu.":
    "The tall load ahead hides pedestrians and bicycles on the narrow bridge. The person behind wants to pass without knowing someone is right in front of the loaded vehicle. Keep your distance, slow down and do not pass until you can see clearly ahead, and you will not meet someone on the bridge by surprise.",
  "Đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu.": "Riding close behind a loaded vehicle so that you cannot see pedestrians on the bridge.",
  "Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "Keep a viewing distance and slow down on a narrow bridge; do not pass until you can clearly see people and the road ahead.",
  "Bạn bám sát đuôi xe tải chở hàng cao, trước mắt chỉ thấy thùng xe. Sốt ruột vì xe tải chạy chậm, bạn lách sang trái để vượt ngay trên cầu hẹp. Người đi xe đạp ngược chiều bị thùng hàng che nãy giờ hiện ra ngay trước mặt, hai bên là xe tải và lan can.":
    "You follow close behind a truck with a tall load and can see only its cargo box. Impatient because it is slow, you move left to pass it on the narrow bridge. An oncoming cyclist, hidden by the load until now, appears right in front of you, with the truck on one side and the railing on the other.",
  "Bạn giảm tốc, giữ khoảng cách khoảng 14 m với xe tải. Nhờ lùi xa ra, bạn nhìn được mặt cầu bên cạnh xe tải và thấy người đi xe đạp từ sớm. Bạn không vượt trên cầu hẹp, đi chậm sau xe tải, qua hết cầu và nhìn rõ phía trước rồi mới tính chuyện vượt.":
    "You slow down and keep about 14 m behind the truck. From further back you can see the bridge beside it and notice the cyclist early. You do not pass on the narrow bridge, ride slowly behind the truck, and think about passing only after the bridge when you can see clearly ahead.",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A vehicle with a tall load ahead hides a pedestrian or bicycle on a narrow bridge; the vehicle behind wants to pass without knowing someone is ahead. The hazard here is a limited view on a narrow bridge: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding close behind a loaded vehicle so that you cannot see pedestrians on the bridge”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy theo sau xe chở hàng cao trên cầu hẹp, người đi bộ ở phía trước.":
    "A motorbike following a vehicle with a tall load on a narrow bridge; a pedestrian ahead.",
  "Cầu nông thôn không có vỉa hè riêng, luồng người và xe chung mặt cầu.":
    "A rural bridge without a separate footpath, where people and vehicles share the same surface.",
  "Xe ba gác/xe tải chở hàng; xe máy phía sau; người đi bộ/xe đạp phía trước.":
    "A three-wheeler or truck carrying goods; a motorbike behind; a pedestrian or bicycle ahead.",
  "Giả định: Trung bình vào lúc chở nông sản, không gian hẹp làm vượt xe khó. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium when farm produce is being moved; the narrow space makes passing difficult. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.212 khi cầu hẹp; biển cấm vượt nếu có; không thêm biển không phù hợp.":
    "Signs that may fit: W.212 for a narrow bridge; a no-overtaking sign if present; do not add unsuitable signs.",
  "Hàng hóa che người đi bộ ở phía đầu cầu, phải giữ sau xe chở hàng và không vượt khi chưa xác định luồng đối diện. Phương án an toàn đề xuất: Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "The load hides pedestrians at the end of the bridge; stay behind the loaded vehicle and do not pass until you know what is coming the other way. Suggested safe approach: Keep a viewing distance and slow down on a narrow bridge; do not pass until you can clearly see people and the road ahead.",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp.":
    "A motorbike has broken down just past the top of a sloping bridge. Someone coming from the other end cannot see it until near the top and may have to brake hard.",
  "Xe máy hỏng dừng ngay sau đỉnh cầu, và độ dốc che nó khỏi người đang lên từ phía bên kia. Lên dốc nhanh thì khi thấy xe hỏng đã không còn quãng để dừng. Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng kịp khi vật cản hiện ra.":
    "The broken-down motorbike has stopped just past the top, and the slope hides it from anyone coming up from the other side. If you go up fast, there is no distance left to stop when you see it. Slow down before the top and go slowly enough to stop when an obstacle appears.",
  "Lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu.": "Rushing over the top of the bridge because you cannot see the broken-down vehicle.",
  "Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "Slow down before the top of the bridge and go slowly enough to stop if a broken-down vehicle appears; give way and follow the signs there.",
  "Bạn lên dốc cầu gần 50 km/h. Ngay bên kia đỉnh cầu có xe máy bị hỏng, chủ xe chưa kịp đặt gì để cảnh báo. Đỉnh dốc che kín nên khi bạn thấy xe hỏng thì khoảng trống không còn đủ để dừng.":
    "You ride up the bridge at nearly 50 km/h. Just past the top is a broken-down motorbike whose owner has not yet had time to put out any warning. The top hides everything, so when you see it there is not enough space to stop.",
  "Không nhìn được bên kia đỉnh cầu, bạn giảm tốc từ chân dốc, qua đỉnh ở mức dừng kịp. Thấy xe hỏng, bạn dừng lại, nhường xe máy ngược chiều đi qua, xi nhan trái rồi đi vòng chậm mà không đè vạch liền. Xe hỏng phải dừng trên cầu thì bật đèn khẩn cấp hoặc đặt cảnh báo phía sau xe.":
    "You cannot see past the top, so you slow down from the foot of the slope and go over at a speed that lets you stop. You see the broken-down motorbike, stop, give way to an oncoming motorbike, signal left and go around slowly without crossing the solid line. If a broken-down vehicle has to stop on a bridge, turn on its hazard lights or put a warning behind it.",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike has broken down just past the top of a sloping bridge. Someone coming from the other end cannot see it until near the top and may have to brake hard. The hazard here is a limited view on a narrow bridge: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Rushing over the top of the bridge because you cannot see the broken-down vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy gặp xe hỏng ngay sau đỉnh cầu.": "A motorbike meeting a broken-down vehicle just past the top of a bridge.",
  "Cầu bê tông dốc hai bên, xe hỏng đứng ở nửa bên kia gần đỉnh.":
    "A concrete bridge sloping on both sides, with a broken-down vehicle on the far half near the top.",
  "Xe máy đang lên cầu; xe máy hỏng dừng; người dẫn xe nếu có.": "A motorbike going up the bridge; a stationary broken-down motorbike; its owner if present.",
  "Giả định: Thưa, tình huống do một xe dừng sai vị trí khuất tầm nhìn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light; the situation comes from one vehicle stopped where it cannot be seen. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; cảnh báo sự cố tạm thời nếu cơ quan quản lý bố trí.":
    "Signs that may fit: W.212 if the bridge is narrow; temporary incident warnings if the authority provides them.",
  "Đỉnh cầu che xe hỏng đang đứng yên; giữ tốc độ cho phép dừng trong tầm nhìn, không vượt đỉnh cầu bằng tốc độ cao. Phương án an toàn đề xuất: Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "The top of the bridge hides the stationary broken-down vehicle; keep a speed that lets you stop within your view and do not go over the top fast. Suggested safe approach: Slow down before the top of the bridge and go slowly enough to stop if a broken-down vehicle appears; give way and follow the signs there.",
  "Từ tay lái xe máy thấy xe đối diện ngay sau đỉnh cầu hẹp, ô góc trái cho thấy hai xe đang tiến lại gần.":
    "From the motorbike's handlebars, an oncoming motorbike appears just past the top of a narrow bridge; the inset on the left shows the two getting close.",
  "Hai xe máy gặp nhau gần đỉnh cầu hẹp.": "Two motorbikes meet near the top of a narrow bridge.",
  "Ô tô xanh và xe máy đi sát nhau giữa hai lan can cầu hẹp, xe máy nằm trong vòng đỏ bên phải ô tô.":
    "A blue car and a motorbike side by side between the two railings of a narrow bridge, with the motorbike inside a red circle on the right of the car.",
  "Xe máy ở sát hông ô tô trên cầu hẹp.": "A motorbike close to the side of a car on a narrow bridge.",
  "Người đi xe máy chuẩn bị rẽ vào đường nhỏ, nơi xe đạp vừa xuất hiện sau bụi cây cạnh lan can.":
    "A rider is about to turn into a small road where a bicycle has just appeared from behind a bush beside the railing.",
  "Xe đạp vừa ló ra ở góc đường nhánh.": "A bicycle has just appeared at the corner of the side road.",
  "Từ tay lái xe máy thấy xe đạp đi ngược chiều vừa ló bên trái thùng xe tải trên cầu hẹp.":
    "From the motorbike's handlebars, an oncoming bicycle has just appeared to the left of the truck's cargo box on a narrow bridge.",
  "Xe đạp xuất hiện sau thùng xe tải trên cầu.": "A bicycle appears from behind the truck's cargo box on the bridge.",
  "Từ tay lái xe máy nhìn thấy xe hỏng và chủ xe sát lan can phải gần đỉnh dốc cầu, xa hơn có xe đi ngược chiều.":
    "From the motorbike's handlebars, a broken-down motorbike and its owner by the right railing near the top of the bridge, with an oncoming vehicle further away.",
  "Xe hỏng nằm sát lan can ngay sau dốc cầu.": "A broken-down vehicle beside the railing just past the top of the bridge.",
};
export default dict;
