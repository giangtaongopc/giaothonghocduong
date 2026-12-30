// Từ điển Thoát Điểm Mù – nhóm 7 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua.":
    "A container truck swings wide to turn right, creating a false gap; a motorbike squeezes onto the inside and is swept by the trailer.",
  "Container phải lấy lái rộng sang trái trước khi rẽ phải, mở ra một khoảng trống bên phải trông như mời xe chen vào. Khoảng trống đó là chỗ rơ-moóc sắp quét qua, lại nằm ở hông phải mà tài xế khó thấy. Giữ hẳn phía sau container cho đến khi xe rẽ xong thì xe máy ở ngoài đường quét.":
    "A container truck has to swing wide to the left before turning right, which opens a space on the right that seems to invite others in. That space is where the trailer is about to sweep, and it is on the right side where the driver can hardly see. Stay fully behind the container truck until it has finished turning, and the motorbike stays outside the swept path.",
  "Thấy container đánh lái rộng thì chen vào khoảng trống bên phải.": "Squeezing into the space on the right when a container truck swings wide.",
  "Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "Recognise the path of the trailer and stay fully behind and outside the area it sweeps; do not squeeze into the false gap.",
  "Container xi nhan phải, chậm lại rồi lấn sang sát tim đường để lấy lái rộng – bên phải mở ra một khoảng trống như mời vượt. Bạn tăng ga lách vào khoảng trống đó; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ bạn.":
    "The container truck signals right, slows down and moves right up to the centre line to swing wide – a space opens on the right that seems to invite you to pass. You speed up into it; the tractor unit turns across in front of you and the trailer cuts to the inside, sweeping exactly where you are.",
  "Thấy container xi nhan phải và lấy lái sang trái, bạn hiểu đó là chỗ rơ-moóc sắp quét qua: giảm tốc, dừng hẳn phía sau đuôi rơ-moóc, chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.":
    "Seeing the container truck signal right and swing left, you understand that the trailer is about to sweep that space: you slow down, stop fully behind the trailer, wait until the whole trailer has turned off the main road and only then go straight on.",
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy container đánh lái rộng thì chen vào khoảng trống bên phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A container truck swings wide to turn right, creating a false gap; a motorbike squeezes onto the inside and is swept by the trailer. The hazard here is the blind spot combined with the path of a turning vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Squeezing into the space on the right when a container truck swings wide”. Noticing each other late leaves less time to look, give way or stop.",
  "Container rẽ phải và xe máy cố luồn vào khoảng trống phía trong.":
    "A container truck turning right and a motorbike trying to slip into the space on the inside.",
  "Ngã tư rộng vừa đủ cho đầu kéo lấy lái, cạnh góc cua có lề đường.":
    "A junction just wide enough for a tractor unit to swing, with a kerb beside the corner.",
  "Đầu kéo, rơ-moóc dài; một xe máy chạy sát trong cua phải.": "A tractor unit with a long trailer; a motorbike close on the inside of the right turn.",
  "Giả định: Trung bình trên tuyến xe hàng; xe máy dễ hiểu nhầm khoảng trống được mở ra. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium on freight routes; riders easily misread the space that opens up. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn xi nhan, biển hướng đi và làn rẽ nếu có; không đặt biển giả cảnh báo quét đuôi.":
    "Signs that may fit: Turn signals, direction signs and turning lanes if present; do not add made-up signs warning about the rear sweep.",
  "Đầu xe container lấy lái sang trái trước khi rẽ phải không phải mời xe máy vượt; phải dự đoán quỹ đạo phần đuôi kéo. Phương án an toàn đề xuất: Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "The front of a container truck swinging left before a right turn is not an invitation for motorbikes to pass; predict the path of the trailer. Suggested safe approach: Recognise the path of the trailer and stay fully behind and outside the area it sweeps; do not squeeze into the false gap.",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác.":
    "A truck making a U-turn takes up several lanes; a motorbike tries to pass in front while the driver is concentrating on other directions.",
  "Xe tải quay đầu chắn nhiều làn, và khoảng ngay trước mũi xe cao nằm dưới tầm mắt tài xế. Tài xế lại đang tập trung nhìn các hướng khác, nên xe máy vượt qua đầu xe gần như vô hình. Giảm tốc, giữ khoảng cách và chờ xe quay đầu xong thì xe máy không lọt vào phạm vi quay.":
    "A truck making a U-turn blocks several lanes, and the area right in front of its high cab is below the driver's line of sight. The driver is also concentrating on other directions, so a motorbike passing in front is almost invisible. Slow down, keep your distance and wait until the truck has turned, and you stay out of its turning area.",
  "Cố vượt đầu xe tải đang quay đầu.": "Trying to pass in front of a truck making a U-turn.",
  "Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "Slow down, keep your distance and wait until the large vehicle has finished its U-turn; do not enter its turning area or the blind spot in front.",
  "Xe tải bên kia dải phân cách xi nhan trái, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn hai làn ô tô chiều bạn, mũi xe lấn vào làn xe máy. Bạn tăng ga lách sát bó vỉa cố qua trước mũi xe – sát mũi xe cao là chỗ tài xế không thấy, mũi xe tiếp tục quét tới.":
    "The truck on the other side of the divider signals left and makes a U-turn through the opening; it turns so wide that its body blocks both car lanes on your side and its front reaches into the motorbike lane. You speed up along the kerb to get past in front of it – right where the driver of a high truck cannot see, and the front keeps sweeping towards you.",
  "Thấy xe tải quay đầu cắt sang chiều mình, bạn giảm tốc, dừng cách xa phạm vi quay. Xe tải quay đầu xong vào làn ô tô và chạy đi, bạn mới đi tiếp ở làn xe máy.":
    "Seeing a truck make a U-turn onto your side, you slow down and stop well away from its turning area. When it has finished turning into the car lane and driven off, you continue in the motorbike lane.",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cố vượt đầu xe tải đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A truck making a U-turn takes up several lanes; a motorbike tries to pass in front while the driver is concentrating on other directions. The hazard here is the blind spot combined with the path of a turning vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Trying to pass in front of a truck making a U-turn”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe tải quay đầu; xe máy cố vượt qua khu vực đầu xe.": "A truck making a U-turn; a motorbike trying to pass the area in front of it.",
  "Đường hai chiều có chỗ quay đầu hoặc giao lộ cho phép quay đầu.": "A two-way road with a U-turn opening or a junction where U-turns are allowed.",
  "Xe tải đang quay đầu chiếm nhiều phần đường; xe máy áp sát đầu xe.":
    "A truck making a U-turn and taking up much of the road; a motorbike close to its front.",
  "Giả định: Mật độ trung bình, khoảng chờ quay đầu làm xe máy nôn nóng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium traffic; waiting for the U-turn makes riders impatient. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển cho phép/cấm quay đầu và vạch kẻ nếu có; không tự thêm biển.":
    "Signs that may fit: Signs allowing or banning U-turns and road markings if present; do not add your own signs.",
  "Xe tải cần không gian rất lớn khi quay đầu; không vượt trước mũi hoặc len sát thân xe ngay trong lúc xe đang xoay. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "A truck needs a very large space for a U-turn; do not pass in front or squeeze close beside it while it is turning. Suggested safe approach: Slow down, keep your distance and wait until the large vehicle has finished its U-turn; do not enter its turning area or the blind spot in front.",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe.":
    "A car makes a U-turn on a narrow road; a motorbike moves into the blind spot behind or beside it.",
  "Ô tô quay đầu trên đường hẹp phải tiến lùi nhiều lần, và đuôi, hông xe là những chỗ tài xế khó thấy. Xe máy bám sát đuôi đi vào đúng chỗ ô tô sắp lùi hoặc quét qua. Dừng ngoài quỹ đạo quay và chờ ô tô quay xong thì hai xe không chung một khoảng đường.":
    "A car making a U-turn on a narrow road has to go forward and back several times, and its back and sides are hard for the driver to see. A motorbike close behind goes right where the car is about to reverse or sweep. Stop outside the turning path and wait until the car has finished, and the two never share the same stretch of road.",
  "Bám đuôi ô tô đang quay đầu trong đường hẹp.": "Following close behind a car making a U-turn on a narrow road.",
  "Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "Stop outside the turning path and leave room for the car to finish; go only when its direction is clear.",
  "Ô tô phía trước bật xi nhan trái, chậm lại rồi dừng để quay đầu trên phố hẹp. Bạn bám sát rồi lấn sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy nằm ở góc khuất sau trái của ô tô, đầu xe quét vào bạn.":
    "The car ahead signals left, slows down and stops to make a U-turn on a narrow street. You are close behind and move left to pass just as the car turns fully left – your motorbike is in its rear left blind spot and the front of the car sweeps into you.",
  "Thấy ô tô xi nhan trái và chậm lại, bạn giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi. Ô tô tiến, lùi, tiến ba nhịp mới quay đầu xong vào làn bên kia; lúc đó bạn mới đi tiếp.":
    "Seeing the car signal left and slow down, you keep your distance and stop outside the whole area where it goes forward and back. The car goes forward, back and forward again before it has finished turning into the other lane; only then do you continue.",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám đuôi ô tô đang quay đầu trong đường hẹp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car makes a U-turn on a narrow road; a motorbike moves into the blind spot behind or beside it. The hazard here is the blind spot combined with the path of a turning vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Following close behind a car making a U-turn on a narrow road”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô quay đầu cùng xe máy theo quá sát phía sau.": "A car making a U-turn with a motorbike following too closely.",
  "Đường phố hẹp, xe ô tô phải đánh lái nhiều nhịp.": "A narrow street where cars need several moves to turn.",
  "Ô tô quay đầu; xe máy đi vào khuất đuôi và hông; phương tiện ngược chiều.":
    "A car making a U-turn; a motorbike entering the blind spot behind and beside it; oncoming vehicles.",
  "Giả định: Trung bình, dòng xe thường chậm vì ô tô quay đầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with traffic often slowed by the turning car. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển quay đầu hay cấm quay đầu, vạch phân chia theo thực tế tuyến đường.":
    "Signs that may fit: Signs allowing or banning U-turns and dividing lines according to the real road.",
  "Lúc quay đầu, phía đuôi có thể quét rộng và xe phải lùi chỉnh lái; giữ khoảng cách, không bám vào quỹ đạo đang thay đổi. Phương án an toàn đề xuất: Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "During a U-turn the back may swing wide and the car may need to reverse to correct; keep your distance and do not follow into a path that is changing. Suggested safe approach: Stop outside the turning path and leave room for the car to finish; go only when its direction is clear.",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn.":
    "When a tractor-trailer turns, the trailer wheels pass inside the path of the front wheels; two-wheelers close to the corner can be dragged in.",
  "Khi xe đầu kéo rẽ, bánh rơ-moóc đi lẹm vào phía trong góc cua hơn bánh trước. Người đứng sát góc cua thấy đầu xe đã qua nên tưởng an toàn, trong khi rơ-moóc vẫn đang tiến vào chỗ họ. Tránh xa cả vùng bánh sau cắt góc và chờ xe qua hết thì không bị cuốn vào.":
    "When a tractor-trailer turns, the trailer wheels cut further into the inside of the turn than the front wheels. Someone standing right at the corner sees the front pass and thinks it is safe, while the trailer is still moving towards them. Stay well away from the whole area cut by the rear wheels and wait until the vehicle has passed completely.",
  "Bám sát phía trong bánh rơ-moóc ở khúc cua.": "Staying close to the inside of the trailer wheels on a turn.",
  "Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "Keep your distance from the trailer and avoid the whole area cut by the rear wheels; watch for the tractor unit changing direction.",
  "Xe đầu kéo xi nhan phải, chậm lại để rẽ vào cổng kho. Bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc cổng chờ đầu kéo qua. Đầu kéo đi qua trước mặt nên tưởng đã an toàn – nhưng bánh rơ-moóc đi lẹm vào phía trong cua, quét đúng chỗ bạn đứng.":
    "The tractor-trailer signals right and slows to turn into a warehouse gate. You pass on the right of the trailer and stop at the edge of the road by the gate corner to wait for the tractor unit. It passes in front of you, so you think you are safe – but the trailer wheels cut to the inside of the turn and sweep exactly where you are standing.",
  "Thấy xe đầu kéo xi nhan phải, bạn giữ khoảng cách, dừng hẳn phía sau đuôi rơ-moóc – ngoài cả vùng bánh sau cắt góc. Chờ cả đoàn xe vào hẳn bãi kho rồi mới đi thẳng.":
    "Seeing the tractor-trailer signal right, you keep your distance and stop fully behind the trailer – outside the whole area cut by the rear wheels. You wait until the entire vehicle is inside the warehouse yard and only then go straight on.",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát phía trong bánh rơ-moóc ở khúc cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "When a tractor-trailer turns, the trailer wheels pass inside the path of the front wheels; two-wheelers close to the corner can be dragged in. The hazard here is the blind spot combined with the path of a turning vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Staying close to the inside of the trailer wheels on a turn”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp đi sát bánh sau rơ-moóc xe đầu kéo đang rẽ.": "Motorbikes and bicycles close to the rear wheels of a turning tractor-trailer.",
  "Góc đường hẹp hoặc cửa kho, xe đầu kéo rẽ qua góc vuông.": "A tight street corner or warehouse gate where a tractor-trailer turns through a right angle.",
  "Đầu kéo, rơ-moóc dài; xe hai bánh ở góc trong; bánh sau rơ-moóc.":
    "A tractor unit with a long trailer; a two-wheeler on the inside corner; the trailer's rear wheels.",
  "Giả định: Lưu lượng không nhất thiết đông; xung đột do quỹ đạo bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Traffic does not have to be heavy; the conflict comes from the path of the rear wheels. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển hạn chế xe lớn/biển hướng rẽ tùy nơi; không cần biển cho tình huống tự thân.":
    "Signs that may fit: Signs restricting large vehicles or showing turn directions depending on the place; the situation itself needs no sign.",
  "Cho thấy đường đi bánh sau cắt vào phía trong so với bánh đầu kéo; người chơi phải đứng ngoài toàn bộ quỹ đạo quét. Phương án an toàn đề xuất: Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "Show the rear wheels cutting inside the path of the tractor unit's wheels; the player must stay outside the whole swept path. Suggested safe approach: Keep your distance from the trailer and avoid the whole area cut by the rear wheels; watch for the tractor unit changing direction.",
  "Xe máy đi bên phải rơ-moóc xám, sát vệt quét màu vàng khi đầu kéo đỏ bắt đầu rẽ phải.":
    "A motorbike on the right of a grey trailer, close to the yellow swept area, as the red tractor unit begins to turn right.",
  "Thùng xe dài che người đi xe máy, còn vệt vàng cho thấy rơ-moóc sẽ quét vào trong góc cua.":
    "The long body hides the rider, and the yellow area shows where the trailer will sweep into the inside of the turn.",
  "Xe tải xoay ngang qua các làn đường trong lúc một xe máy đi tới trước mũi xe sát lề.":
    "A truck swings sideways across the lanes while a motorbike rides up in front of it beside the kerb.",
  "Xe máy tiến vào vùng gần mũi khi tài xế xe tải đang tập trung quay đầu.":
    "The motorbike enters the area near the front while the truck driver is concentrating on the U-turn.",
  "Xe máy trong vòng đỏ đi đến cạnh đuôi ô tô xanh đang xoay đầu trên đường hẹp.":
    "A motorbike inside a red circle comes up beside the back of a blue car turning around on a narrow road.",
  "Người đi xe máy áp sát góc đuôi đúng lúc ô tô chuyển hướng để quay đầu.":
    "The rider is close to the rear corner just as the car changes direction to make a U-turn.",
  "Xe máy nằm trong vòng vàng cạnh bánh rơ-moóc, khi đầu kéo tím đã hướng vào cổng kho bên phải.":
    "A motorbike inside a yellow circle beside the trailer wheels, as the purple tractor unit has already turned towards the warehouse gate on the right.",
  "Bánh rơ-moóc cắt vào trong góc cua và tiến sát xe máy đang chạy cạnh thùng xe.":
    "The trailer wheels cut to the inside of the turn and close in on the motorbike beside the trailer.",
};
export default dict;
