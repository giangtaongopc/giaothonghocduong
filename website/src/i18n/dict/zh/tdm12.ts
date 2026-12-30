// Từ điển Thoát Điểm Mù – nhóm 12 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh.":
    "大雨、大型车轮溅起的水和湿头盔镜片，降低了两轮车骑车人的视线。",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ ướt làm người đi xe hai bánh chỉ nhìn được rất gần. Xe phía trước có thể phanh hay dừng mà người phía sau không kịp nhận ra. Giảm tốc, giãn khoảng cách và bật đèn giúp có thêm thời gian phản ứng và để người khác thấy mình.":
    "大雨、大车轮溅起的水和湿镜片，使两轮车骑车人只能看很近的地方。前车可能刹车或停下，而后面的人来不及发觉。减速、拉开距离并打开车灯，就有更多时间反应，也让别人看见自己。",
  "Đi nhanh dưới mưa lớn, bám đuôi xe trước.": "在大雨中快速行驶，紧跟前车。",
  "Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "按雨势和路面减速，加大距离，打开合适的车灯；看不清时在安全的地方停车。",
  "Mưa lớn, kính mũ ướt nhòe mà bạn vẫn chạy ≈ 40 km/h, bám đuôi xe tải chỉ 8 m, không bật đèn. Bụi nước từ bánh xe tải trắng xóa nên bạn không thấy đèn phanh. Xe tải dừng nhường người đi bộ, bạn nhận ra thì đã quá gần, đường ướt phanh không kịp.":
    "雨很大，头盔镜片模糊，你仍以 ≈ 40 km/h 行驶，只离卡车 8 m，没有开灯。卡车车轮溅起的水雾白茫茫，你看不见刹车灯。卡车停下让行人，你发觉时已经太近，路面湿滑，来不及刹车。",
  "Bạn bật đèn chiếu gần, giảm còn ≈ 25 km/h và lùi ra xa khỏi đám bụi nước sau xe tải nên nhìn được xa hơn. Thấy xe tải dừng, bạn phanh êm, dừng cách một khoảng rồi mới đi tiếp. Mưa to tới mức không còn nhìn rõ thì tìm chỗ an toàn dừng lại.":
    "你打开近光灯，减到 ≈ 25 km/h，并远离卡车后面的水雾，因此看得更远。见卡车停下，你平稳刹车，隔一段距离停下，然后再走。雨大到看不清时，就找安全的地方停下。",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh dưới mưa lớn, bám đuôi xe trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "大雨、大型车轮溅起的水和湿头盔镜片，降低了两轮车骑车人的视线。危险的成因是天气或光线使观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在大雨中快速行驶，紧跟前车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện lưu thông dưới mưa, ô tô lớn bắn nước.": "在雨中行驶的摩托车、电动自行车；溅起水花的大型汽车。",
  "Đường đô thị hoặc quốc lộ dưới mưa nặng hạt, mặt đường có nước.": "大雨中的城市道路或国道，路面有积水。",
  "Xe máy người chơi; xe tải phía trước bắn nước; phương tiện đi cùng chiều.": "玩家的摩托车；前方溅水的卡车；同向行驶的车辆。",
  "Giả định: Có thể thưa vì mưa nhưng các xe bị giảm khoảng cách phát hiện và khoảng phanh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：下雨可能车少，但发现距离和刹车距离都变差。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: P.127 theo đoạn đường; W.222a nếu nơi có nguy cơ trơn trượt; không cần biển mưa.":
    "可能适用的标志：P.127 按路段设置；可能打滑的地方用 W.222a；不需要雨天标志。",
  "Nước trên kính mũ và bụi nước sau xe tải cùng gây mất hình ảnh; giảm tốc, tăng khoảng cách, dừng chỗ an toàn nếu không thấy rõ. Phương án an toàn đề xuất: Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "头盔镜片上的水和卡车后面的水雾一起使人看不清；减速，加大距离，看不清时停在安全的地方。建议的安全做法：按雨势和路面减速，加大距离，打开合适的车灯；看不清时在安全的地方停车。",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường.":
    "早晨或下午迎面的阳光使司机眩目，难以发现路上的行人和自行车。",
  "Nắng thấp chiếu thẳng vào mắt làm tài xế gần như không thấy người đi bộ và xe đạp trong vùng chói. Người đi đường thì tưởng tài xế đã thấy mình. Giảm tốc, hạ tấm chắn nắng và giữ kính sạch giúp tài xế có thời gian phát hiện người phía trước.":
    "低角度的阳光直射眼睛，司机几乎看不见眩光中的行人和自行车。路上的人却以为司机已经看见自己。减速，放下遮阳板并保持玻璃干净，司机就有时间发现前方的人。",
  "Tiếp tục tăng tốc khi nắng thấp làm chói mắt.": "低角度阳光刺眼时仍继续加速。",
  "Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "减速，合理使用遮阳板，保持玻璃干净；看不清时停在安全的地方。",
  "Sáng sớm, bạn lái ô tô về hướng đông, mặt trời thấp chiếu thẳng vào mắt. Bạn vẫn giữ ≈ 40 km/h. Người đi bộ đang qua đường trên vạch kẻ chìm trong vùng chói, còn họ thì tưởng bạn đã thấy mình. Tới khi bạn nhận ra, xe chỉ còn cách hơn chục mét.":
    "清晨，你开车向东，低低的太阳直射眼睛。你仍保持 ≈ 40 km/h。正在人行横道上过街的行人淹没在眩光中，他却以为你已经看见他。等你发觉时，车离他只有十几米。",
  "Vừa bị chói, bạn giảm tốc ngay và hạ tấm chắn nắng. Đi chậm ≈ 22 km/h, bạn thấy người đi bộ từ xa, dừng trước vạch chờ họ sang hẳn rồi mới đi. Kính lái sạch cũng giúp đỡ chói hơn.":
    "一感到刺眼，你就马上减速并放下遮阳板。以 ≈ 22 km/h 慢慢行驶，你从远处看见行人，在人行横道前停下，等他完全过去后才走。干净的挡风玻璃也能减轻眩光。",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp tục tăng tốc khi nắng thấp làm chói mắt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "早晨或下午迎面的阳光使司机眩目，难以发现路上的行人和自行车。危险的成因是天气或光线使观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“低角度阳光刺眼时仍继续加速”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô hoặc xe máy đi về hướng nắng thấp; xe đạp và người đi bộ phía trước.": "朝低角度阳光方向行驶的汽车或摩托车；前方的自行车和行人。",
  "Đường đông–tây buổi sáng sớm hoặc chiều, hướng mặt trời ngay đường nhìn.": "清晨或下午的东西向道路，太阳正好在视线方向。",
  "Ô tô đi theo hướng ánh sáng; người đi bộ hoặc xe đạp phía trước.": "迎着光线行驶的汽车；前方的行人或自行车。",
  "Giả định: Giờ đi học/ tan làm có thể đông; góc nắng thấp làm vật nhỏ mất tương phản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：上学或下班时可能车多；低角度阳光使小物体失去对比。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.224/W.225 tại nơi thích hợp; P.127 tùy tuyến; không có biển nắng chói phổ thông.":
    "可能适用的标志：合适的地方用 W.224/W.225；P.127 视路段而定；没有常用的阳光眩目标志。",
  "Chói do nắng thấp khiến người đi bộ tối thành bóng; giảm tốc và làm sạch kính, không chỉ nhìn vào vùng sáng. Phương án an toàn đề xuất: Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "低角度阳光使行人变成暗影；减速并清洁玻璃，不要只看明亮的地方。建议的安全做法：减速，合理使用遮阳板，保持玻璃干净；看不清时停在安全的地方。",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát.":
    "对向车辆使用强远光灯，使两轮车骑车人在短时间内失去观察能力。",
  "Đèn pha xe ngược chiều làm người đi xe hai bánh lóa mắt trong vài giây, mọi thứ ngoài luồng sáng như biến mất. Trong lúc đó người đi bộ hay vật cản ven đường hoàn toàn bị che. Chuyển đèn chiếu gần, giảm tốc và nhìn theo vạch hoặc lề phải thay vì nhìn vào luồng sáng.":
    "对向车辆的远光灯使两轮车骑车人眩目几秒，光束之外的一切好像都消失了。这时路边的行人或障碍物完全看不见。切换为近光灯，减速，看着标线或右侧路边，不要看光源。",
  "Bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng.": "用远光灯照对向车辆，或直视对方的光束。",
  "Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "按规定切换近光灯，减速，沿标线/右侧路边保持方向，看不清时停车。",
  "Đêm tối, bạn để đèn chiếu xa rọi vào ô tô ngược chiều, ô tô cũng để đèn pha rọi lại. Bạn nhìn thẳng vào luồng sáng nên lóa mắt, vẫn giữ ≈ 40 km/h và theo phản xạ dạt sang phải. Người đi bộ áo tối đi sát mép đường chỉ hiện ra khi đã ở ngay trước bánh xe.":
    "漆黑的夜晚，你用远光灯照着对向汽车，对方也用远光灯照回来。你直视光束而眩目，仍保持 ≈ 40 km/h，并本能地向右偏。穿深色衣服、紧靠路边走的行人，直到在车轮正前方才出现。",
  "Thấy ô tô ngược chiều từ xa, bạn chuyển sang đèn chiếu gần, tài xế ô tô cũng hạ đèn theo. Bạn giảm tốc, không nhìn vào luồng sáng mà nhìn theo vạch mép đường bên phải nên thấy người đi bộ. Bạn đi chậm phía sau, ô tô qua hẳn mới xi nhan trái đi vòng qua.":
    "从远处看见对向汽车，你切换为近光灯，汽车司机也随之调低灯光。你减速，不看光束，而是看右侧路边线，因此看见了行人。你在后面慢慢行驶，等汽车完全过去后才打左转向灯绕过去。",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "对向车辆使用强远光灯，使两轮车骑车人在短时间内失去观察能力。危险的成因是天气或光线使观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“用远光灯照对向车辆，或直视对方的光束”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/xe đạp điện đi ban đêm gặp ô tô bật đèn pha ngược chiều.": "夜间行驶、遇到对向开远光灯汽车的摩托车/电动自行车。",
  "Đường hai chiều thiếu phân cách, vào tối muộn hoặc sớm tinh mơ.": "没有隔离的双向道路，深夜或天亮前。",
  "Xe hai bánh; ô tô ngược chiều sử dụng đèn quá chói; người đi bộ có thể bên lề.": "两轮车；灯光过于刺眼的对向汽车；路边可能有行人。",
  "Giả định: Lưu lượng vừa/thấp ban đêm, thời gian mất tầm nhìn ngắn nhưng đủ gây va chạm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：夜间车流中等/较少，失去视线的时间短，却足以造成碰撞。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Vạch tim đường, đèn đường nếu có; không thêm biển chiếu sáng giả.":
    "可能适用的标志：道路中线，如有则为路灯；不要添加虚假的照明标志。",
  "Không nhìn trực diện nguồn pha; giảm tốc, giữ phần đường và dừng ở vị trí an toàn khi mất khả năng quan sát. Phương án an toàn đề xuất: Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "不要直视远光光源；减速，走自己的一侧，看不清时停在安全位置。建议的安全做法：按规定切换近光灯，减速，沿标线/右侧路边保持方向，看不清时停车。",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước.":
    "山路或沿河道路的浓雾，缩短了看到前方行驶或停下车辆的距离。",
  "Sương mù dày rút ngắn quãng nhìn, xe đang chạy chậm hay đứng yên phía trước chỉ hiện ra khi đã rất gần. Vượt trong sương thì không thấy xe ngược chiều. Giảm tốc, giãn khoảng cách, bật đèn đúng quy định và không vượt để luôn dừng kịp trong quãng nhìn thấy.":
    "浓雾缩短可见距离，前方慢行或停着的车要到很近时才出现。在雾中超车就看不到对向车辆。减速，拉开距离，按规定开灯，不要超车，始终能在看得见的距离内停下。",
  "Đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn.": "在雾中快速行驶，并在可见距离很短时超车。",
  "Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "减速，加大距离，按规定使用车灯；视线不足时不要超车，需要时安全停车。",
  "Đường đèo sương mù dày, bạn chỉ nhìn được ≈ 20 m mà không bật đèn. Gặp xe tải lên dốc chậm, bạn xi nhan rồi đè vạch liền vượt luôn. Ô tô ngược chiều hiện ra từ trong sương khi hai xe đã quá gần, một bên là xe tải, một bên là hộ lan, không còn chỗ tránh.":
    "山路浓雾中，你只能看 ≈ 20 m，却没有开灯。遇到慢慢上坡的卡车，你打转向灯后压过实线直接超车。对向汽车从雾中出现时，两车已经太近，一边是卡车，一边是护栏，没有避让的空间。",
  "Bạn bật đèn chiếu gần, giảm tốc để luôn dừng kịp trong quãng nhìn thấy. Gặp xe tải chậm, bạn giữ khoảng cách và không vượt. Ít giây sau ô tô ngược chiều hiện ra từ trong sương và đi qua an toàn. Sương quá dày thì tìm chỗ an toàn dừng lại chờ tan bớt.":
    "你打开近光灯，减速，确保始终能在看得见的距离内停下。遇到慢行卡车，你保持距离，不超车。几秒后，对向汽车从雾中出现并安全通过。雾太浓时，找安全的地方停下，等雾散一些。",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山路或沿河道路的浓雾，缩短了看到前方行驶或停下车辆的距离。危险的成因是天气或光线使观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在雾中快速行驶，并在可见距离很短时超车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy và ô tô đi trong sương mù, xe dừng khuất ở phía trước.": "在雾中行驶的摩托车和汽车；前方看不见的停放车辆。",
  "Đường đèo, tuyến ven sông hoặc đồng bằng sáng sớm nhiều sương.": "清晨多雾的山路、沿河道路或平原。",
  "Xe máy; ô tô phía trước hoặc xe dừng; lớp sương dày làm mất dấu xe.": "摩托车；前方汽车或停着的车；让车辆踪影消失的浓雾。",
  "Giả định: Mật độ thấp vì thời tiết xấu, cự ly nhìn hữu dụng rất ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：因天气不好车少，有效的可见距离很短。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201 tại đoạn cua nguy hiểm, P.127 theo tuyến; không có biển bắt buộc riêng do sương.":
    "可能适用的标志：危险弯道用 W.201，P.127 视路段而定；没有因雾而必须设置的专门标志。",
  "Không tăng tốc theo đèn xe trước; giảm tốc theo tầm nhìn thật, dùng đèn phù hợp và tìm nơi dừng an toàn nếu sương quá dày. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "不要跟着前车灯光加速；按真实可见距离减速，使用合适的车灯，雾太浓时找安全的地方停车。建议的安全做法：减速，加大距离，按规定使用车灯；视线不足时不要超车，需要时安全停车。",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa.":
    "没有路灯的路段，穿深色衣服的行人很难被司机从远处发现。",
  "Đường không có đèn, người đi bộ mặc đồ tối gần như lẫn vào bóng đêm. Người lái chỉ thấy họ khi đèn xe chiếu tới gần. Bật đèn đúng quy định, giảm tốc ở đoạn có người qua lại và chủ động nhìn vùng tối hai bên đường.":
    "没有路灯的道路上，穿深色衣服的行人几乎融入夜色。司机只有在车灯照到近处时才看见他们。按规定开灯，在有人来往的路段减速，主动观察道路两边的暗处。",
  "Đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ.": "在黑暗中行驶，不使用合适的车灯，也不留意行人。",
  "Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "按规定打开照明灯，在有人过街的地方减速，主动观察暗处。",
  "Đường ngoại ô không có đèn, bạn chạy ≈ 50 km/h và chỉ bật đèn chiếu gần. Người đi bộ mặc đồ tối lẫn vào bóng đêm, chỉ hiện ra khi lọt vào vùng đèn, lúc đó xe không còn đủ quãng để dừng.":
    "没有路灯的郊区道路上，你以 ≈ 50 km/h 行驶，只开近光灯。穿深色衣服的行人融入夜色，进入灯光范围时才出现，这时已没有足够的距离停车。",
  "Đường tối, vắng xe, bạn bật đèn chiếu xa, chạy chậm ≈ 30 km/h và để ý hai bên đường. Thấy người đi bộ từ xa, bạn giảm tốc, chuyển sang đèn chiếu gần cho người ta khỏi lóa rồi dừng lại nhường. Người đi bộ ban đêm nên mặc đồ sáng màu hoặc mang vật phản quang.":
    "道路黑暗、车少，你打开远光灯，以 ≈ 30 km/h 慢慢行驶，并留意道路两边。从远处看见行人，你减速，切换为近光灯以免刺眼，然后停下让行。行人在夜间应穿浅色衣服或带反光物品。",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "没有路灯的路段，穿深色衣服的行人很难被司机从远处发现。危险的成因是天气或光线使观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在黑暗中行驶，不使用合适的车灯，也不留意行人”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/ô tô gặp người đi bộ mặc tối màu khi thiếu chiếu sáng.": "照明不足时遇到穿深色衣服行人的摩托车/汽车。",
  "Đường dân sinh ngoại ô không có đèn, hai bên ít nhà dân.": "没有路灯的郊区社区道路，两边房屋很少。",
  "Người đi bộ sát mép đường; xe máy đang tới; cây hoặc vật phản quang nếu có.": "紧靠路边的行人；驶来的摩托车；如有，则有树木或反光物品。",
  "Giả định: Rất ít xe ban đêm, nhưng người đi bộ khó phân biệt khỏi nền tối. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：夜间车非常少，但行人很难从暗色背景中分辨出来。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: P.127 theo tuyến; biển cảnh báo người đi bộ nơi phù hợp; không có biển bắt buộc.":
    "可能适用的标志：P.127 视路段而定；合适的地方设行人警告标志；没有必须设置的标志。",
  "Sự tương phản thấp không phải vật che chắn; người đi bộ cần chọn lối an toàn, vật phản quang giúp tăng khả năng được nhận biết. Phương án an toàn đề xuất: Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "对比度低不是实体遮挡；行人应选择安全的路线，反光物品能让人更容易被发现。建议的安全做法：按规定打开照明灯，在有人过街的地方减速，主动观察暗处。",
  "Qua kính lấm tấm giọt mưa, thấy hai đèn đỏ và dáng xe tải mờ ngay trước tay lái xe máy.":
    "透过布满雨滴的镜片，看到摩托车车把正前方两盏红灯和模糊的卡车轮廓。",
  "Mưa và nước bắn làm nhòe đuôi xe tải đang giảm tốc ở phía trước.": "雨水和溅起的水花使前方正在减速的卡车车尾变得模糊。",
  "Ánh nắng chói thẳng vào hướng nhìn của tài xế ô tô, làm người đi bộ trên vạch sang đường mờ đi.":
    "刺眼的阳光正对汽车司机的视线，使人行横道上的行人变得模糊。",
  "Người trên vạch sang đường bị chìm trong ánh nắng chói.": "人行横道上的人淹没在刺眼的阳光中。",
  "Đèn ô tô ngược chiều lóe sáng bên trái, bên phải là xe máy tiến đến người đi bộ áo tối sát lề.":
    "左侧对向汽车的灯光很亮，右侧一辆摩托车正驶向紧靠路边、穿深色衣服的行人。",
  "Đèn xe ngược chiều làm người áo tối khó nhận ra.": "对向车灯使穿深色衣服的人难以辨认。",
  "Xe máy ở bên trái xe tải trên đèo có sương, ô tô đỏ bật đèn vừa xuất hiện theo hướng ngược lại.":
    "在有雾的山路上，摩托车在卡车左侧，一辆开着灯的红色汽车刚从对面出现。",
  "Ô tô ngược chiều hiện ra khi xe máy đang bên cạnh xe tải.": "摩托车正在卡车旁边时，对向汽车出现了。",
  "Trên đường tối, đèn xe máy chiếu tới người đi bộ mặc áo tối ngay phía trước trong làn xe.": "黑暗道路上，摩托车的灯照到车道前方穿深色衣服的行人。",
  "Người mặc áo tối vừa hiện trong vùng đèn xe máy.": "穿深色衣服的人刚出现在摩托车的灯光范围内。",
};
export default dict;
