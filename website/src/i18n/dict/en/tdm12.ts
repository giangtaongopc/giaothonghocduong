// Từ điển Thoát Điểm Mù – nhóm 12 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh.":
    "Heavy rain, spray from the wheels of a large vehicle and a wet helmet visor reduce the view of a two-wheeler rider.",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ ướt làm người đi xe hai bánh chỉ nhìn được rất gần. Xe phía trước có thể phanh hay dừng mà người phía sau không kịp nhận ra. Giảm tốc, giãn khoảng cách và bật đèn giúp có thêm thời gian phản ứng và để người khác thấy mình.":
    "Heavy rain, spray from large wheels and a wet visor let a rider see only a very short distance. The vehicle ahead may brake or stop before the rider behind notices. Slowing down, leaving more distance and turning on your lights give you more time to react and let others see you.",
  "Đi nhanh dưới mưa lớn, bám đuôi xe trước.": "Riding fast in heavy rain and following close behind the vehicle ahead.",
  "Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "Slow down to suit the rain and road surface, leave more distance, use suitable lights and stop in a safe place if you can no longer see clearly.",
  "Mưa lớn, kính mũ ướt nhòe mà bạn vẫn chạy ≈ 40 km/h, bám đuôi xe tải chỉ 8 m, không bật đèn. Bụi nước từ bánh xe tải trắng xóa nên bạn không thấy đèn phanh. Xe tải dừng nhường người đi bộ, bạn nhận ra thì đã quá gần, đường ướt phanh không kịp.":
    "Heavy rain, your visor blurred, yet you still ride at ≈ 40 km/h only 8 m behind a truck with no lights on. The spray from the truck's wheels is so thick that you cannot see its brake lights. The truck stops for a pedestrian; when you realise, you are too close and cannot brake in time on the wet road.",
  "Bạn bật đèn chiếu gần, giảm còn ≈ 25 km/h và lùi ra xa khỏi đám bụi nước sau xe tải nên nhìn được xa hơn. Thấy xe tải dừng, bạn phanh êm, dừng cách một khoảng rồi mới đi tiếp. Mưa to tới mức không còn nhìn rõ thì tìm chỗ an toàn dừng lại.":
    "You turn on your low beam, slow to ≈ 25 km/h and drop back out of the spray behind the truck, so you can see further. When the truck stops, you brake gently, stop some distance behind and then continue. If the rain is so heavy that you can no longer see clearly, find a safe place to stop.",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh dưới mưa lớn, bám đuôi xe trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Heavy rain, spray from the wheels of a large vehicle and a wet helmet visor reduce the view of a two-wheeler rider. The hazard here is poorer visibility caused by weather or light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding fast in heavy rain and following close behind the vehicle ahead”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện lưu thông dưới mưa, ô tô lớn bắn nước.": "Motorbikes and electric bicycles riding in the rain; a large vehicle throwing up spray.",
  "Đường đô thị hoặc quốc lộ dưới mưa nặng hạt, mặt đường có nước.": "A city street or national highway in heavy rain, with water on the road.",
  "Xe máy người chơi; xe tải phía trước bắn nước; phương tiện đi cùng chiều.":
    "The player's motorbike; a truck ahead throwing up spray; vehicles going the same way.",
  "Giả định: Có thể thưa vì mưa nhưng các xe bị giảm khoảng cách phát hiện và khoảng phanh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Traffic may be light because of the rain, but viewing distance and braking distance both get worse. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: P.127 theo đoạn đường; W.222a nếu nơi có nguy cơ trơn trượt; không cần biển mưa.":
    "Signs that may fit: P.127 depending on the road; W.222a where the road may be slippery; no rain sign is needed.",
  "Nước trên kính mũ và bụi nước sau xe tải cùng gây mất hình ảnh; giảm tốc, tăng khoảng cách, dừng chỗ an toàn nếu không thấy rõ. Phương án an toàn đề xuất: Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "Water on the visor and the spray behind the truck both take away your view; slow down, leave more distance and stop in a safe place if you cannot see clearly. Suggested safe approach: Slow down to suit the rain and road surface, leave more distance, use suitable lights and stop in a safe place if you can no longer see clearly.",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường.":
    "Low morning or afternoon sun facing the driver dazzles them, making pedestrians and bicycles on the road hard to notice.",
  "Nắng thấp chiếu thẳng vào mắt làm tài xế gần như không thấy người đi bộ và xe đạp trong vùng chói. Người đi đường thì tưởng tài xế đã thấy mình. Giảm tốc, hạ tấm chắn nắng và giữ kính sạch giúp tài xế có thời gian phát hiện người phía trước.":
    "Low sun shining straight into the driver's eyes makes pedestrians and bicycles in the glare almost invisible. People on the road think the driver has already seen them. Slowing down, lowering the sun visor and keeping the windscreen clean give the driver time to notice people ahead.",
  "Tiếp tục tăng tốc khi nắng thấp làm chói mắt.": "Continuing to speed up while the low sun is dazzling you.",
  "Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "Slow down, use the sun visor properly, keep the windscreen clean and stop in a safe place when you cannot see clearly enough.",
  "Sáng sớm, bạn lái ô tô về hướng đông, mặt trời thấp chiếu thẳng vào mắt. Bạn vẫn giữ ≈ 40 km/h. Người đi bộ đang qua đường trên vạch kẻ chìm trong vùng chói, còn họ thì tưởng bạn đã thấy mình. Tới khi bạn nhận ra, xe chỉ còn cách hơn chục mét.":
    "Early in the morning you drive east with the low sun straight in your eyes. You still keep going at ≈ 40 km/h. A pedestrian on the crossing disappears in the glare and thinks you have already seen them. When you notice, the car is only a dozen metres or so away.",
  "Vừa bị chói, bạn giảm tốc ngay và hạ tấm chắn nắng. Đi chậm ≈ 22 km/h, bạn thấy người đi bộ từ xa, dừng trước vạch chờ họ sang hẳn rồi mới đi. Kính lái sạch cũng giúp đỡ chói hơn.":
    "As soon as you are dazzled, you slow down and lower the sun visor. Driving slowly at ≈ 22 km/h, you see the pedestrian from far away, stop before the crossing, wait until they have crossed completely and only then go. A clean windscreen also reduces glare.",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp tục tăng tốc khi nắng thấp làm chói mắt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Low morning or afternoon sun facing the driver dazzles them, making pedestrians and bicycles on the road hard to notice. The hazard here is poorer visibility caused by weather or light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Continuing to speed up while the low sun is dazzling you”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô hoặc xe máy đi về hướng nắng thấp; xe đạp và người đi bộ phía trước.": "A car or motorbike heading towards low sun; bicycles and pedestrians ahead.",
  "Đường đông–tây buổi sáng sớm hoặc chiều, hướng mặt trời ngay đường nhìn.":
    "An east–west road in the early morning or afternoon, with the sun right in the line of sight.",
  "Ô tô đi theo hướng ánh sáng; người đi bộ hoặc xe đạp phía trước.": "A car driving towards the light; a pedestrian or bicycle ahead.",
  "Giả định: Giờ đi học/ tan làm có thể đông; góc nắng thấp làm vật nhỏ mất tương phản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: It may be busy when people go to school or leave work; a low sun makes small objects lose contrast. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.224/W.225 tại nơi thích hợp; P.127 tùy tuyến; không có biển nắng chói phổ thông.":
    "Signs that may fit: W.224/W.225 where suitable; P.127 depending on the road; there is no common sign for sun glare.",
  "Chói do nắng thấp khiến người đi bộ tối thành bóng; giảm tốc và làm sạch kính, không chỉ nhìn vào vùng sáng. Phương án an toàn đề xuất: Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "Glare from the low sun turns pedestrians into dark shapes; slow down and clean the windscreen, and do not look only at the bright area. Suggested safe approach: Slow down, use the sun visor properly, keep the windscreen clean and stop in a safe place when you cannot see clearly enough.",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát.":
    "An oncoming vehicle with strong high beams makes a two-wheeler rider unable to see for a moment.",
  "Đèn pha xe ngược chiều làm người đi xe hai bánh lóa mắt trong vài giây, mọi thứ ngoài luồng sáng như biến mất. Trong lúc đó người đi bộ hay vật cản ven đường hoàn toàn bị che. Chuyển đèn chiếu gần, giảm tốc và nhìn theo vạch hoặc lề phải thay vì nhìn vào luồng sáng.":
    "The high beams of an oncoming vehicle dazzle a rider for a few seconds, and everything outside the beam seems to disappear. During that time a pedestrian or obstacle at the roadside is completely hidden. Switch to low beam, slow down and look along the line or right-hand edge instead of into the light.",
  "Bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng.": "Shining your high beam at an oncoming vehicle or looking straight into its lights.",
  "Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "Switch to low beam as required, slow down and steer by the line or right-hand edge, and stop if you can no longer see.",
  "Đêm tối, bạn để đèn chiếu xa rọi vào ô tô ngược chiều, ô tô cũng để đèn pha rọi lại. Bạn nhìn thẳng vào luồng sáng nên lóa mắt, vẫn giữ ≈ 40 km/h và theo phản xạ dạt sang phải. Người đi bộ áo tối đi sát mép đường chỉ hiện ra khi đã ở ngay trước bánh xe.":
    "On a dark night you leave your high beam shining at an oncoming car, and the car shines its high beam back. You look straight into the light and are dazzled, still going at ≈ 40 km/h, and drift to the right by reflex. A pedestrian in dark clothes at the edge of the road appears only when right in front of your wheel.",
  "Thấy ô tô ngược chiều từ xa, bạn chuyển sang đèn chiếu gần, tài xế ô tô cũng hạ đèn theo. Bạn giảm tốc, không nhìn vào luồng sáng mà nhìn theo vạch mép đường bên phải nên thấy người đi bộ. Bạn đi chậm phía sau, ô tô qua hẳn mới xi nhan trái đi vòng qua.":
    "Seeing an oncoming car from far away, you switch to low beam and its driver does the same. You slow down and look along the line at the right-hand edge instead of into the light, so you see the pedestrian. You ride slowly behind them, and only when the car has passed completely do you signal left and go around.",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "An oncoming vehicle with strong high beams makes a two-wheeler rider unable to see for a moment. The hazard here is poorer visibility caused by weather or light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Shining your high beam at an oncoming vehicle or looking straight into its lights”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/xe đạp điện đi ban đêm gặp ô tô bật đèn pha ngược chiều.": "A motorbike or electric bicycle at night meeting an oncoming car with its high beams on.",
  "Đường hai chiều thiếu phân cách, vào tối muộn hoặc sớm tinh mơ.": "A two-way road without a divider, late at night or before dawn.",
  "Xe hai bánh; ô tô ngược chiều sử dụng đèn quá chói; người đi bộ có thể bên lề.":
    "A two-wheeler; an oncoming car with dazzling lights; possibly a pedestrian at the roadside.",
  "Giả định: Lưu lượng vừa/thấp ban đêm, thời gian mất tầm nhìn ngắn nhưng đủ gây va chạm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium or light night traffic; the view is lost only briefly but long enough to cause a collision. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Vạch tim đường, đèn đường nếu có; không thêm biển chiếu sáng giả.":
    "Signs that may fit: Centre line, street lights if present; do not add a made-up lighting sign.",
  "Không nhìn trực diện nguồn pha; giảm tốc, giữ phần đường và dừng ở vị trí an toàn khi mất khả năng quan sát. Phương án an toàn đề xuất: Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "Do not look straight into the lights; slow down, keep to your side and stop in a safe position when you can no longer see. Suggested safe approach: Switch to low beam as required, slow down and steer by the line or right-hand edge, and stop if you can no longer see.",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước.":
    "Thick fog on a mountain or riverside road shortens the distance at which you can see moving or stopped vehicles ahead.",
  "Sương mù dày rút ngắn quãng nhìn, xe đang chạy chậm hay đứng yên phía trước chỉ hiện ra khi đã rất gần. Vượt trong sương thì không thấy xe ngược chiều. Giảm tốc, giãn khoảng cách, bật đèn đúng quy định và không vượt để luôn dừng kịp trong quãng nhìn thấy.":
    "Thick fog shortens how far you can see, so a slow or stopped vehicle ahead appears only when very close. Overtaking in fog means you cannot see oncoming traffic. Slow down, leave more distance, use your lights as required and do not overtake, so you can always stop within the distance you can see.",
  "Đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn.": "Riding fast in fog and overtaking when you can see only a very short distance.",
  "Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "Slow down, leave more distance and use lights as required; do not overtake when you cannot see far enough, and stop safely if needed.",
  "Đường đèo sương mù dày, bạn chỉ nhìn được ≈ 20 m mà không bật đèn. Gặp xe tải lên dốc chậm, bạn xi nhan rồi đè vạch liền vượt luôn. Ô tô ngược chiều hiện ra từ trong sương khi hai xe đã quá gần, một bên là xe tải, một bên là hộ lan, không còn chỗ tránh.":
    "On a mountain pass in thick fog you can see only ≈ 20 m but have no lights on. Meeting a truck climbing slowly, you signal and cross the solid line to overtake. An oncoming car appears out of the fog when the two of you are already too close, with the truck on one side and the guard rail on the other, and no room to escape.",
  "Bạn bật đèn chiếu gần, giảm tốc để luôn dừng kịp trong quãng nhìn thấy. Gặp xe tải chậm, bạn giữ khoảng cách và không vượt. Ít giây sau ô tô ngược chiều hiện ra từ trong sương và đi qua an toàn. Sương quá dày thì tìm chỗ an toàn dừng lại chờ tan bớt.":
    "You turn on your low beam and slow down so you can always stop within the distance you can see. Behind the slow truck, you keep your distance and do not overtake. A few seconds later an oncoming car appears out of the fog and passes safely. If the fog is too thick, find a safe place to stop and wait for it to thin.",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Thick fog on a mountain or riverside road shortens the distance at which you can see moving or stopped vehicles ahead. The hazard here is poorer visibility caused by weather or light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding fast in fog and overtaking when you can see only a very short distance”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy và ô tô đi trong sương mù, xe dừng khuất ở phía trước.": "Motorbikes and cars in fog; a stopped vehicle hidden ahead.",
  "Đường đèo, tuyến ven sông hoặc đồng bằng sáng sớm nhiều sương.": "A mountain pass, riverside road or plain with a lot of early morning fog.",
  "Xe máy; ô tô phía trước hoặc xe dừng; lớp sương dày làm mất dấu xe.": "A motorbike; a car ahead or a stopped vehicle; thick fog that hides it.",
  "Giả định: Mật độ thấp vì thời tiết xấu, cự ly nhìn hữu dụng rất ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light traffic because of bad weather; the useful viewing distance is very short. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201 tại đoạn cua nguy hiểm, P.127 theo tuyến; không có biển bắt buộc riêng do sương.":
    "Signs that may fit: W.201 at a dangerous bend, P.127 depending on the road; no special sign is required for fog.",
  "Không tăng tốc theo đèn xe trước; giảm tốc theo tầm nhìn thật, dùng đèn phù hợp và tìm nơi dừng an toàn nếu sương quá dày. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "Do not speed up to follow the lights ahead; slow down to match what you can really see, use suitable lights and find a safe place to stop if the fog is too thick. Suggested safe approach: Slow down, leave more distance and use lights as required; do not overtake when you cannot see far enough, and stop safely if needed.",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa.":
    "On a road without lights, a pedestrian in dark clothes is hard for drivers to notice from far away.",
  "Đường không có đèn, người đi bộ mặc đồ tối gần như lẫn vào bóng đêm. Người lái chỉ thấy họ khi đèn xe chiếu tới gần. Bật đèn đúng quy định, giảm tốc ở đoạn có người qua lại và chủ động nhìn vùng tối hai bên đường.":
    "On an unlit road, a pedestrian in dark clothes almost blends into the night. The driver sees them only when the lights shine on them up close. Use your lights as required, slow down where people walk and actively look at the dark areas on both sides.",
  "Đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ.":
    "Travelling in the dark without suitable lights and without watching for pedestrians.",
  "Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "Turn on your lights as required, slow down where people cross and actively look at dark areas.",
  "Đường ngoại ô không có đèn, bạn chạy ≈ 50 km/h và chỉ bật đèn chiếu gần. Người đi bộ mặc đồ tối lẫn vào bóng đêm, chỉ hiện ra khi lọt vào vùng đèn, lúc đó xe không còn đủ quãng để dừng.":
    "On an unlit suburban road you ride at ≈ 50 km/h with only your low beam on. A pedestrian in dark clothes blends into the night and appears only when they enter your lights; by then there is not enough distance to stop.",
  "Đường tối, vắng xe, bạn bật đèn chiếu xa, chạy chậm ≈ 30 km/h và để ý hai bên đường. Thấy người đi bộ từ xa, bạn giảm tốc, chuyển sang đèn chiếu gần cho người ta khỏi lóa rồi dừng lại nhường. Người đi bộ ban đêm nên mặc đồ sáng màu hoặc mang vật phản quang.":
    "The road is dark and empty, so you turn on your high beam, ride slowly at ≈ 30 km/h and watch both sides. You see a pedestrian from far away, slow down, switch to low beam so as not to dazzle them, then stop and give way. Pedestrians at night should wear light colours or carry something reflective.",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "On a road without lights, a pedestrian in dark clothes is hard for drivers to notice from far away. The hazard here is poorer visibility caused by weather or light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Travelling in the dark without suitable lights and without watching for pedestrians”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/ô tô gặp người đi bộ mặc tối màu khi thiếu chiếu sáng.": "A motorbike or car meeting a pedestrian in dark clothes where there is little light.",
  "Đường dân sinh ngoại ô không có đèn, hai bên ít nhà dân.": "A local suburban road without lights and with few houses on either side.",
  "Người đi bộ sát mép đường; xe máy đang tới; cây hoặc vật phản quang nếu có.":
    "A pedestrian at the edge of the road; a motorbike approaching; trees or reflective objects if present.",
  "Giả định: Rất ít xe ban đêm, nhưng người đi bộ khó phân biệt khỏi nền tối. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very few vehicles at night, but pedestrians are hard to tell apart from the dark background. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: P.127 theo tuyến; biển cảnh báo người đi bộ nơi phù hợp; không có biển bắt buộc.":
    "Signs that may fit: P.127 depending on the road; a pedestrian warning sign where suitable; no sign is required.",
  "Sự tương phản thấp không phải vật che chắn; người đi bộ cần chọn lối an toàn, vật phản quang giúp tăng khả năng được nhận biết. Phương án an toàn đề xuất: Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "Low contrast is not a physical obstacle; pedestrians should choose a safe path, and reflective items help them to be noticed. Suggested safe approach: Turn on your lights as required, slow down where people cross and actively look at dark areas.",
  "Qua kính lấm tấm giọt mưa, thấy hai đèn đỏ và dáng xe tải mờ ngay trước tay lái xe máy.":
    "Through a visor speckled with raindrops, two red lights and the blurred shape of a truck right ahead of the motorbike's handlebars.",
  "Mưa và nước bắn làm nhòe đuôi xe tải đang giảm tốc ở phía trước.": "Rain and spray blur the back of the truck slowing down ahead.",
  "Ánh nắng chói thẳng vào hướng nhìn của tài xế ô tô, làm người đi bộ trên vạch sang đường mờ đi.":
    "Dazzling sun straight in the car driver's line of sight washes out a pedestrian on the crossing.",
  "Người trên vạch sang đường bị chìm trong ánh nắng chói.": "The person on the crossing is lost in the glare of the sun.",
  "Đèn ô tô ngược chiều lóe sáng bên trái, bên phải là xe máy tiến đến người đi bộ áo tối sát lề.":
    "The lights of an oncoming car flare on the left; on the right a motorbike approaches a pedestrian in dark clothes at the roadside.",
  "Đèn xe ngược chiều làm người áo tối khó nhận ra.": "The oncoming lights make the person in dark clothes hard to notice.",
  "Xe máy ở bên trái xe tải trên đèo có sương, ô tô đỏ bật đèn vừa xuất hiện theo hướng ngược lại.":
    "A motorbike beside the left of a truck on a foggy mountain pass, as a red car with its lights on has just appeared from the opposite direction.",
  "Ô tô ngược chiều hiện ra khi xe máy đang bên cạnh xe tải.": "The oncoming car appears while the motorbike is beside the truck.",
  "Trên đường tối, đèn xe máy chiếu tới người đi bộ mặc áo tối ngay phía trước trong làn xe.":
    "On a dark road, the motorbike's light shines on a pedestrian in dark clothes right ahead in the lane.",
  "Người mặc áo tối vừa hiện trong vùng đèn xe máy.": "The person in dark clothes has just appeared in the motorbike's light.",
};
export default dict;
