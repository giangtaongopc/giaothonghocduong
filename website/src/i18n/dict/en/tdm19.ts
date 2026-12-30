// Từ điển Thoát Điểm Mù – nhóm 19 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới.":
    "A combine harvester comes from a field entrance onto a concrete road; its body and the roadside wall of trees make it hard on both sides to see an approaching motorbike.",
  "Thân máy gặt lớn và hàng cây ven đường che hai phía đường khỏi người lái máy, đồng thời che máy gặt khỏi xe máy đang tới. Máy gặt lên đường mà không dừng nhìn thì xe máy gặp nó khi đã quá gần. Máy gặt cần dừng ở lối ra ruộng, nhìn hai hướng, nhờ người cảnh giới khi cần rồi mới lên đường.":
    "The harvester's large body and the roadside trees hide both directions of the road from its driver and hide the harvester from the approaching motorbike. If it drives onto the road without stopping to look, the motorbike meets it when already too close. The harvester should stop at the field exit, look both ways, ask someone to keep watch if needed and only then enter the road.",
  "Máy gặt từ ruộng lên đường mà không nhìn hai phía.": "A harvester driving from the field onto the road without looking both ways.",
  "Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "Stop at the field exit, check both directions and have someone keep watch when needed; enter the road only when it is safe.",
  "Bạn chạy khoảng 40 km/h trên đường bê tông giữa đồng. Hàng cây rậm ven đường che kín lối ruộng bên phải. Máy gặt từ ruộng lên đường mà không dừng, không nhìn hai phía. Khi giàn cắt ló ra khỏi hàng cây thì bạn đã ở quá gần, phanh không kịp.":
    "You are riding at about 40 km/h on a concrete road through the fields. Thick roadside trees completely hide the field entrance on the right. A harvester comes onto the road without stopping or looking both ways. When its cutting head sticks out from the trees you are already too close to brake in time.",
  "Người lái máy gặt dừng trong lối ra, chưa lấn ra mặt đường, và nhờ một người đứng ở mép đường quan sát hai phía. Bạn thấy người cảnh giới nên giảm còn khoảng 18 km/h rồi đi qua. Khi đường trống cả hai hướng, người cảnh giới mới vẫy cho máy gặt xi nhan trái, rẽ chậm lên đường.":
    "The harvester driver stops inside the exit, not yet on the road, and asks someone to stand at the edge and watch both ways. You see that person, slow to about 18 km/h and ride past. Only when the road is clear in both directions does the lookout wave the harvester on; it signals left and turns slowly onto the road.",
  "Máy gặt đi từ lối ruộng ra phải nhường xe trên đường. Bạn chạy nhanh qua chỗ hàng cây che khuất cũng không đúng.":
    "A harvester coming out of a field entrance must give way to vehicles on the road. Riding fast past trees that block your view is not right either.",
  "Người lái máy gặt nhường đường và báo hướng rẽ; bạn giảm tốc ở nơi tầm nhìn bị hạn chế.":
    "The harvester driver gives way and signals the turn; you slow down where the view is limited.",
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: máy gặt từ ruộng lên đường mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A combine harvester comes from a field entrance onto a concrete road; its body and the roadside wall of trees make it hard on both sides to see an approaching motorbike. The hazard here is a blocked view on a rural road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A harvester driving from the field onto the road without looking both ways”. Noticing each other late leaves less time to look, give way or stop.",
  "Máy gặt từ ruộng đi lên đường, xe máy bị cây hàng rào che.": "A harvester coming from a field onto the road; a motorbike hidden by the row of trees.",
  "Đường bê tông nông thôn nối lối nội đồng, hàng cây cao ở góc.": "A rural concrete road joined by a field track, with tall trees at the corner.",
  "Máy gặt đập liên hợp; xe máy trên đường chính; hàng cây, mương ruộng.":
    "A combine harvester; a motorbike on the main road; a row of trees and a field ditch.",
  "Giả định: Thưa, tăng vào mùa thu hoạch khi máy nông nghiệp ra vào thường xuyên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light, rising in the harvest season when farm machines come and go often. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.205/W.208 nếu là giao lộ được quản lý, biển cảnh báo máy nông nghiệp tùy nơi.":
    "Signs that may fit: W.205/W.208 if it is a managed junction; farm machinery warning signs depending on the place.",
  "Máy gặt có bề ngang lớn và tốc độ ra đường thấp; nhìn kỹ lối ruộng, sẵn sàng nhường để tránh xung đột. Phương án an toàn đề xuất: Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "A harvester is very wide and enters the road slowly; look carefully at field entrances and be ready to give way to avoid a conflict. Suggested safe approach: Stop at the field exit, check both directions and have someone keep watch when needed; enter the road only when it is safe.",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa.":
    "A herd moves from its pasture across the road, hidden by trees or a mound of earth, so an approaching motorbike cannot notice it from far away.",
  "Hàng cây hoặc mô đất che đàn trâu bò đang qua đường khỏi người đi xe tới. Gia súc phản ứng khó đoán, nhất là khi bị còi hay xe lao tới. Giảm tốc, giữ khoảng cách với đàn và người chăn, sẵn sàng dừng chờ đàn đi qua.":
    "Trees or a mound hide the cattle crossing the road from approaching riders. Animals react unpredictably, especially when a horn sounds or a vehicle rushes at them. Slow down, keep your distance from the herd and herder and be ready to stop until they have crossed.",
  "Tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện.": "Speeding up or sounding the horn repeatedly when animals appear.",
  "Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "Slow down, keep your distance from the animals and herder and be ready to stop; do not squeeze past the herd.",
  "Bạn đi qua biển báo gia súc mà vẫn chạy khoảng 40 km/h. Bụi cây ven đường che đàn bò, tới gần bạn mới thấy con bò đầu đàn bước ra. Thay vì giảm tốc, bạn bấm còi liên tục và tăng tốc để qua trước. Con bò giật mình chạy vọt lên, bạn không tránh kịp.":
    "You pass the cattle sign but keep riding at about 40 km/h. Roadside bushes hide the cows, and only when close do you see the first one step out. Instead of slowing down, you sound the horn repeatedly and speed up to get past first. The startled cow bolts forward and you cannot avoid it.",
  "Thấy biển báo gia súc, bạn giảm tốc và để ý hai bên đường. Khi con bò đầu đàn ló ra khỏi bụi cây, bạn dừng lại cách đàn bò khoảng 8 mét, không bấm còi thúc. Bạn chờ cả đàn và người chăn qua hết, rồi đi chậm qua vì có thể còn con đi sau.":
    "Seeing the cattle sign, you slow down and watch both sides of the road. When the first cow appears from the bushes, you stop about 8 metres from the herd and do not sound your horn to hurry it. You wait until the whole herd and the herder have crossed, then go past slowly because another animal may follow.",
  "Điều 32 khoản 1 là việc người chăn phải làm: quan sát và chỉ cho vật nuôi đi ngang qua đường khi đủ điều kiện an toàn.":
    "Article 32, clause 1 is what the herder must do: look around and let the animals cross the road only when it is safe.",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A herd moves from its pasture across the road, hidden by trees or a mound of earth, so an approaching motorbike cannot notice it from far away. The hazard here is a blocked view on a rural road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Speeding up or sounding the horn repeatedly when animals appear”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy gặp đàn trâu bò từ phía sau bụi cây ven đường.": "A motorbike meeting cattle from behind roadside bushes.",
  "Đường quê ven đồng cỏ hoặc sát bãi chăn thả, cây bụi che lối đàn vật.": "A country road beside a meadow or pasture, with bushes hiding the animals' path.",
  "Xe máy; bò/trâu và người chăn nếu có; bụi cây, mô đất.": "A motorbike; cows or buffaloes and a herder if present; bushes and a mound of earth.",
  "Giả định: Thưa, gia súc có thể bước ra bất ngờ theo từng đàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light; animals may step out unexpectedly in groups. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.230 gia súc nếu đoạn thường có gia súc cắt đường.": "Signs that may fit: W.230 cattle if animals often cross on this stretch.",
  "Gia súc không phản ứng như xe có đèn xi nhan; giảm tốc, giữ khoảng trống và không bấm còi liên tục làm vật hoảng sợ. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "Animals do not react like vehicles with turn signals; slow down, leave space and do not frighten them by sounding the horn repeatedly. Suggested safe approach: Slow down, keep your distance from the animals and herder and be ready to stop; do not squeeze past the herd.",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay.":
    "A tractor with a farm trailer makes a wide U-turn at a rural T-junction; a motorbike squeezes into the hidden area beside the large wheels and into the turning path.",
  "Máy kéo kéo rơ-moóc quay đầu rộng ở ngã ba, bánh lớn và thùng rơ-moóc che xe máy sát hông khỏi người lái. Xe máy chen vào đó nằm đúng trong quỹ đạo quay. Dừng ngoài bán kính quay và chờ máy kéo quay xong rồi đi tiếp.":
    "A tractor pulling a trailer makes a wide U-turn at a T-junction, and its large wheels and trailer hide a motorbike close beside it from the driver. A motorbike that squeezes in is right in the turning path. Stop outside the turning circle and wait until the tractor has finished before continuing.",
  "Xe máy lách sát bánh máy kéo đang quay đầu.": "A motorbike squeezing past the wheels of a tractor making a U-turn.",
  "Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "Stop outside the tractor's turning circle, wait until it has finished and then continue.",
  "Máy kéo kéo rơ-moóc đi chậm phía trước, xi nhan trái để quay đầu ở ngã ba. Bạn không chờ mà lách lên bên trái, chạy sát bánh máy kéo. Chỗ đó người lái không nhìn thấy bạn. Máy kéo vừa đánh lái, đầu máy quét sang trái và ép trúng xe của bạn.":
    "A tractor with a trailer is going slowly ahead, signalling left to make a U-turn at the T-junction. Instead of waiting, you slip up on the left, close to its wheels, where the driver cannot see you. As soon as the tractor steers, its front sweeps left and hits your motorbike.",
  "Thấy máy kéo xi nhan trái và đi chậm lại, bạn giảm tốc rồi dừng cách đuôi rơ-moóc hơn 7 mét, ngoài vòng quay của máy. Máy kéo vòng rộng qua khoảng sân ở ngã ba, rơ-moóc quét vào phía trong vòng quay. Bạn chờ cả máy kéo và rơ-moóc đi qua hẳn rồi mới đi tiếp.":
    "Seeing the tractor signal left and slow down, you slow down and stop more than 7 metres behind the trailer, outside its turning circle. The tractor swings wide across the open area at the T-junction and the trailer sweeps to the inside of the turn. You wait until both have passed completely before continuing.",
  "Điều 15 khoản 2, 3 là việc người lái máy kéo phải làm khi quay đầu: báo hướng rẽ, quan sát, chỉ quay khi không gây nguy hiểm.":
    "Article 15, clauses 2 and 3 are what the tractor driver must do when making a U-turn: signal, look around and turn only when it causes no danger.",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách sát bánh máy kéo đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A tractor with a farm trailer makes a wide U-turn at a rural T-junction; a motorbike squeezes into the hidden area beside the large wheels and into the turning path. The hazard here is a blocked view on a rural road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike squeezing past the wheels of a tractor making a U-turn”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy sát hông máy kéo hoặc rơ-moóc nông nghiệp đang quay đầu.": "A motorbike close beside a tractor or farm trailer making a U-turn.",
  "Ngã ba đường nông thôn hẹp, máy kéo phải quay đầu rộng.": "A narrow rural T-junction where a tractor has to turn wide.",
  "Máy kéo, rơ-moóc kéo nông sản; xe máy đi sát góc trong.": "A tractor; a trailer carrying farm produce; a motorbike close to the inside corner.",
  "Giả định: Vừa/thấp, xung đột chủ yếu vào mùa vận chuyển nông sản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light to medium; conflicts occur mainly in the season when produce is transported. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.205 tại giao lộ không ưu tiên nếu phù hợp; biển hạn chế máy kéo nếu có.":
    "Signs that may fit: W.205 at a junction without priority if suitable; a tractor restriction sign if present.",
  "Bánh lớn và đuôi rơ-moóc quét góc rộng; không luồn bên trong quỹ đạo quay đầu dù máy kéo chạy rất chậm. Phương án an toàn đề xuất: Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "The large wheels and the rear of the trailer sweep a wide angle; do not slip inside the turning path even if the tractor is moving very slowly. Suggested safe approach: Stop outside the tractor's turning circle, wait until it has finished and then continue.",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới.":
    "A child runs onto the road from a path between fields or orchards, hidden by a green hedge from approaching riders.",
  "Hàng rào cây xanh che lối nhỏ giữa vườn khỏi người đi xe trên đường, và che xe khỏi đứa trẻ đang chạy ra. Trẻ lao ra thì hai bên chỉ thấy nhau khi đã sát. Dừng ở mép lối nhỏ, nhìn hai phía từ chỗ nhìn rõ rồi mới qua đường.":
    "The hedge hides the small garden path from riders on the road and hides vehicles from the child running out. When the child rushes out, they see each other only when very close. Stop at the edge of the path, look both ways from a clear spot and only then cross.",
  "Trẻ lao từ lối nhỏ ra đường mà không dừng quan sát.": "A child rushing from a small path onto the road without stopping to look.",
  "Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "Stop at the edge of the path and look both ways from a clear spot; cross with guidance suited to the child's age.",
  "Bạn chạy một mạch từ lối nhỏ trong vườn ra đường mà không dừng lại nhìn. Hai hàng rào cây cao hơn đầu bạn nên bạn không thấy xe máy, người lái xe cũng không thấy bạn. Bạn vừa ra khỏi hàng rào thì xe máy đã tới rất gần, phanh không kịp.":
    "You run straight from a small garden path onto the road without stopping to look. The hedges on both sides are taller than you, so you cannot see the motorbike and its rider cannot see you. When you come out past the hedge the motorbike is already very close and cannot brake in time.",
  "Người lớn dắt tay bạn đi ra. Cả hai dừng ở lề đường phía ngoài hàng rào, nơi nhìn rõ hai phía. Một xe máy đang tới nên hai người đứng chờ xe qua. Đường trống, người lớn giơ tay báo hiệu rồi dắt bạn đi bộ thẳng qua, không chạy. Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt.":
    "An adult holds your hand as you walk out. You both stop at the roadside outside the hedge, where you can see clearly both ways. A motorbike is coming, so you wait for it to pass. When the road is clear, the adult raises a hand to signal and walks you straight across without running. Children under 7 must be led by an adult when crossing the road.",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: trẻ lao từ lối nhỏ ra đường mà không dừng quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A child runs onto the road from a path between fields or orchards, hidden by a green hedge from approaching riders. The hazard here is a blocked view on a rural road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A child rushing from a small path onto the road without stopping to look”. Noticing each other late leaves less time to look, give way or stop.",
  "Trẻ nhỏ đi bộ chạy từ vườn ra, xe máy di chuyển trên đường quê.": "A small child runs out of a garden; a motorbike is moving along a country road.",
  "Đường bê tông cạnh vườn cây, lối nhỏ bị hàng rào cây xanh che kín.": "A concrete road beside an orchard, with a small path completely hidden by a hedge.",
  "Trẻ chạy ra từ lối vườn; xe máy trên đường; cây bụi ở góc.": "A child running from a garden path; a motorbike on the road; bushes at the corner.",
  "Giả định: Ít xe vào buổi trưa/chiều, trẻ có thể xuất hiện không dự báo. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Few vehicles at midday or in the afternoon; children may appear without warning. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225 nếu gần trường/nơi thường có trẻ qua; không tự cắm biển cho mọi lối vườn.":
    "Signs that may fit: W.225 if near a school or a place where children often cross; do not put up signs yourself at every garden path.",
  "Vật che là cây xanh và trẻ thấp, không phải ô tô; xe máy cần chú ý khe mở trong hàng rào dọc đường. Phương án an toàn đề xuất: Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "What blocks the view is greenery and the child is small; it is not a car. Riders must watch for gaps in the hedge along the road. Suggested safe approach: Stop at the edge of the path and look both ways from a clear spot; cross with guidance suited to the child's age.",
  "Máy gặt đỏ nhô bộ phận cắt ra từ khe hàng cây ngay trước hướng đi của xe máy trên đường làng.":
    "The cutting head of a red harvester sticks out of a gap in the trees right in front of a motorbike on a village road.",
  "Máy gặt ló ra từ khe hàng cây cạnh đường.": "A harvester appears from a gap in the roadside trees.",
  "Hai con bò vừa ló sau hàng cây, con đầu đàn bước xuống mép đường trước xe máy đang đến.":
    "Two cows have just appeared from behind the trees, the first stepping down to the edge of the road in front of an approaching motorbike.",
  "Bò đầu đàn bước ra đường từ bên hàng cây.": "The first cow steps onto the road from beside the trees.",
  "Xe máy trong vùng đỏ bên trái rơ-moóc chở hàng của máy kéo khi đi qua ngã ba đường đồng.":
    "A motorbike in the red area to the left of a tractor's loaded trailer at a T-junction among the fields.",
  "Xe máy ở sát vùng mù cạnh rơ-moóc máy kéo.": "A motorbike is close to the blind spot beside the tractor's trailer.",
  "Trẻ nhỏ vừa ra từ khe hàng cây, đứng trên phần đường có xe máy màu cam đang tiến tới từ bên trái.":
    "A small child who has just come through a gap in the trees stands on the road as an orange motorbike approaches from the left.",
  "Trẻ nhỏ ra từ khe hàng cây trước xe máy.": "A small child comes out of a gap in the trees in front of a motorbike.",
};
export default dict;
