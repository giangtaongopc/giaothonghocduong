// Từ điển Thoát Điểm Mù – nhóm 4 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng.":
    "バイクがコンテナトラックの右側のすぐ横を長く走っています。運転者から見えにくい範囲に入り、トラックが向きを変えると挟まれやすくなります。",
  "Hông phải container dài là chỗ tài xế khó quan sát nhất, kể cả khi đã nhìn gương. Xe máy chạy lâu ở đó không được tài xế thấy, nên khi container rẽ hay dịch làn, xe máy bị ép vào giữa. Giảm tốc lùi về phía sau, nơi tài xế thấy được qua gương, thì xe máy ra khỏi vùng kẹp.":
    "長いコンテナトラックの右側は、ミラーを見ても運転者から最も見えにくい場所です。バイクが長くそこを走ると運転者に見えず、トラックが曲がったり寄ったりしたときに挟まれます。減速してミラーに映る後ろまで下がれば、挟まれる範囲から出られます。",
  "Đi xe máy lâu sát hông phải container.": "コンテナトラックの右側のすぐ横をバイクで長く走る。",
  "Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "大型車の横の死角を走らない。減速して安全に後ろへ下がるか、条件がそろったときに規則どおり追い越す。",
  "Xe máy chạy song song sát hông phải container suốt đoạn dài; container rẽ phải, xe máy nằm trong vùng tài xế không thấy.":
    "バイクがコンテナトラックの右側にぴったり並んで長く走る。トラックが右折し、バイクは運転者に見えない範囲にいる。",
  "Xe máy giảm tốc, lùi lại phía sau container, thấy xe xi nhan rẽ thì dừng chờ xe rẽ xong.":
    "バイクは減速してコンテナトラックの後ろに下がり、ウインカーに気づいて止まり、曲がり終わるのを待つ。",
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi xe máy lâu sát hông phải container. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクがコンテナトラックの右側のすぐ横を長く走っています。運転者から見えにくい範囲に入り、トラックが向きを変えると挟まれやすくなります。危険の仕組みは大型車の側面の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「コンテナトラックの右側のすぐ横をバイクで長く走る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện chạy sát hông container hoặc sơ-mi rơ-moóc.": "コンテナトラックやセミトレーラーのすぐ横を走るバイクや電動自転車。",
  "Đường lớn có xe container cùng chiều, đặc biệt gần lối rẽ phải.": "同じ方向にコンテナトラックが走る大きな道。特に右折口の近く。",
  "Xe đầu kéo kéo rơ-moóc; xe máy chạy song song sát hông phải; phương tiện phía trước.":
    "トレーラーを引くトラクター、右側のすぐ横を並んで走るバイク、前の車両。",
  "Giả định: Trung bình đến cao trên tuyến logistics; xe lớn tạo chuỗi che khuất kéo dài. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：物流の道では中くらいから多め。大型車が長く続く見えない範囲を作ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển phân làn R.412 theo thực tế; biển cấm xe máy trên tuyến nếu áp dụng.":
    "合いそうな標識：実際に合わせた車線の標識R.412。その道で適用されるならバイク通行禁止の標識。",
  "Vùng mù dọc hông phải cùng quỹ đạo bánh sau khi rẽ; không cố đi kề xe container và không tạt vào góc trong. Phương án an toàn đề xuất: Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "右側の死角に、曲がるときの後輪の軌跡が重なります。コンテナトラックの横に並ぼうとせず、曲がる内側に切りこまないこと。提案する安全な方法：大型車の横の死角を走らない。減速して安全に後ろへ下がるか、条件がそろったときに規則どおり追い越す。",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn.":
    "バイクが車の左後ろか右後ろの角のすぐ近くにいます。運転者はミラーを十分に確認しないまま車線を変えます。",
  "Xe máy chạy ở góc sau bên hông ô tô nằm ngoài tầm gương chiếu hậu. Tài xế nhìn gương một lần thấy làn trống nên chuyển làn, cắt ngang đường xe máy. Ngoảnh đầu kiểm tra vùng khuất và bật xi nhan sớm giúp tài xế thấy xe máy, còn xe máy biết ô tô sắp chuyển làn.":
    "車の横の後ろの角を走るバイクは、ミラーに映る範囲の外にいます。運転者はミラーを一度見て車線があいていると思い、車線を変えてバイクの進路を横切ります。振り返って死角を確認し、早めにウインカーを出せば、運転者はバイクに気づき、バイクも車が車線を変えることを知ることができます。",
  "Ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau.": "車がミラーを一度見ただけで車線を変え、斜め後ろのバイクを見落とす。",
  "Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "ミラーと左右の死角を確認し、先に合図を出す。十分な空間があるとき1車線ずつ移り、ほかの車両を押しのけない。",
  "Tài xế chỉ liếc gương rồi đánh lái sang trái; xe máy nằm trong góc sau trái mà gương không bao quát.":
    "運転者がミラーをちらっと見ただけで左へハンドルを切る。バイクはミラーに映らない左後ろの角にいる。",
  "Tài xế bật xi nhan, nhìn gương và ngoảnh đầu kiểm tra góc mù, thấy xe máy nên giảm tốc chờ xe máy vượt qua rồi mới chuyển làn.":
    "運転者はウインカーを出し、ミラーを見て振り返って死角を確認し、バイクに気づいて減速し、先に行かせてから車線を変える。",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが車の左後ろか右後ろの角のすぐ近くにいます。運転者はミラーを十分に確認しないまま車線を変えます。危険の仕組みは大型車の側面の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「車がミラーを一度見ただけで車線を変え、斜め後ろのバイクを見落とす」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô đổi làn; xe máy hoặc xe đạp điện chạy ở góc sau hai bên.": "車線を変える車、左右の後ろの角を走るバイクや電動自転車。",
  "Đường nhiều làn cùng chiều, không có vật cản tĩnh.": "同じ方向に複数の車線があり、固定の障害物はない道。",
  "Ô tô chuyển làn; xe máy đang chạy sát góc sau bên trái hoặc phải; các xe ở làn bên.":
    "車線を変える車、左後ろか右後ろの角のすぐ近くを走るバイク、となりの車線の車。",
  "Giả định: Trung bình, tốc độ khác nhau giữa các làn là nguyên nhân xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車線ごとの速度の違いが衝突の原因になります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Vạch phân làn và R.412 nếu có; P.127 theo tuyến; không cần biển cảnh báo riêng.":
    "合いそうな標識：あれば車線の区画線とR.412。P.127は道によります。専用の警戒標識は必要ありません。",
  "Gương có thể bỏ sót xe ở góc sau; người lái ô tô phải kiểm tra trực tiếp điểm mù, người đi xe máy tránh lưu lại ở vị trí này. Phương án an toàn đề xuất: Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "ミラーは後ろの角の車両を見落とすことがあります。車の運転者は死角を直接確認し、バイクの人はこの位置に居続けないようにします。提案する安全な方法：ミラーと左右の死角を確認し、先に合図を出す。十分な空間があるとき1車線ずつ移り、ほかの車両を押しのけない。",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào.":
    "トラックが交差点で右折しようとしています。自転車が曲がる内側のすぐ近くにいて、後輪に巻きこまれるおそれがあります。",
  "Khi xe tải rẽ phải, bánh sau đi lẹm vào phía trong góc cua hơn bánh trước, và hông phải xe là chỗ tài xế khó thấy. Xe đạp chờ sát phía trong nằm đúng đường quét của bánh sau. Dừng phía sau xe tải và chờ xe rẽ xong thì xe đạp ở ngoài quỹ đạo đó.":
    "トラックが右折すると、後輪は前輪より内側を通ります。しかも右側は運転者から見えにくい場所です。内側で待つ自転車は、後輪が通る道すじの上にいます。トラックの後ろで止まり、曲がり終わるのを待てば、その軌跡の外にいられます。",
  "Xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải.": "自転車やバイクが、右折するトラックの内側に入りこむ。",
  "Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "曲がる内側や後輪が通る範囲に入らない。トラックの後ろで止まり、曲がり終わってから進む。",
  "Xe đạp đi thẳng sát mép phải, cạnh hông xe tải; xe tải rẽ phải, bánh sau cắt vào trong cua.":
    "自転車が右端をトラックの横に並んで直進する。トラックが右折し、後輪が内側に切りこむ。",
  "Xe đạp dừng lại phía sau xe tải khi thấy xi nhan rẽ phải, đợi xe tải rẽ xong mới đi tiếp.":
    "自転車は右のウインカーに気づいてトラックの後ろで止まり、曲がり終わるのを待ってから進む。",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トラックが交差点で右折しようとしています。自転車が曲がる内側のすぐ近くにいて、後輪に巻きこまれるおそれがあります。危険の仕組みは大型車の側面の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「自転車やバイクが、右折するトラックの内側に入りこむ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe đạp, xe máy đi sát phía trong xe tải rẽ phải.": "右折するトラックの内側のすぐ近くを走る自転車やバイク。",
  "Ngã tư có góc cua hẹp, xe tải phải đánh lái rộng.": "曲がり角がきつく、トラックが大きくハンドルを切る必要がある交差点。",
  "Xe tải thùng hoặc đầu kéo đang rẽ; xe đạp ở sát góc trong; người đi đường gần giao lộ.":
    "右折する箱型トラックやトラクター、内側の角にいる自転車、交差点の近くを通る人。",
  "Giả định: Giờ đông xe hai bánh làm tăng khả năng xe nằm cạnh bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：二輪車の多い時間は、後輪の横に入る車両が増えやすくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu rẽ, vạch dừng và phân làn theo hiện trường; không cần thêm biển giả.":
    "合いそうな標識：現場に合わせた右左折の信号、停止線、車線の表示。架空の標識を足さないこと。",
  "Bánh sau cắt góc cua khác đường đi bánh trước; xe đạp phải chờ xe tải rẽ xong, không chen vào khoảng hẹp bên phải. Phương án an toàn đề xuất: Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "後輪は前輪と違う道すじで角を通ります。自転車はトラックが曲がり終わるのを待ち、右側の狭いすき間に入らないこと。提案する安全な方法：曲がる内側や後輪が通る範囲に入らない。トラックの後ろで止まり、曲がり終わってから進む。",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn.":
    "バイクが歩道側からバスの右を追い越そうとします。バスが停留所に寄るか右折すると、安全なすき間がなくなります。",
  "Khi xe buýt tấp vào trạm hoặc rẽ phải, khoảng trống giữa xe buýt và vỉa hè hẹp dần. Xe máy đi trong khe đó nằm sát hông phải, nơi tài xế xe buýt khó thấy. Giảm tốc, ở phía sau xe buýt và chờ xe đón trả khách xong thì không bị kẹp vào lề.":
    "バスが停留所に寄るか右折すると、バスと歩道の間はだんだん狭くなります。そのすき間にいるバイクは右側のすぐ横にいて、バスの運転者から見えにくくなります。減速してバスの後ろにいて、乗り降りが終わるのを待てば、道路の端に挟まれません。",
  "Vượt sát mép phải xe buýt khi xe đang tấp trạm.": "停留所に寄っているバスの右側のすぐ横を追い越す。",
  "Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "バスと歩道の間に入りこまない。減速し、間隔をとり、乗り降りが終わるのを待つ。",
  "Xe máy lách lên bên phải xe buýt sát vỉa hè; xe buýt tấp vào trạm, khe hở khép lại.":
    "バイクが歩道側からバスの右へ入りこむ。バスが停留所に寄り、すき間が閉じる。",
  "Xe máy giữ khoảng cách sau xe buýt, đợi xe dừng hẳn rồi vượt bên trái khi phía trước và ngược chiều an toàn.":
    "バイクはバスの後ろで間隔をとり、完全に止まるのを待ち、前方と対向側が安全なとき左側から追い越す。",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát mép phải xe buýt khi xe đang tấp trạm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが歩道側からバスの右を追い越そうとします。バスが停留所に寄るか右折すると、安全なすき間がなくなります。危険の仕組みは大型車の側面の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「停留所に寄っているバスの右側のすぐ横を追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/xe đạp điện đi bên phải xe buýt ở sát lề.": "バスの右側、道路の端のすぐ近くを走るバイクや電動自転車。",
  "Làn xe buýt hoặc tuyến phố có trạm dừng ven vỉa hè.": "バス専用の車線、または歩道沿いに停留所がある通り。",
  "Xe buýt chuẩn bị tấp bến; xe máy đi lọt giữa xe và vỉa hè; hành khách đang chờ.": "停留所に寄ろうとするバス、バスと歩道の間を走るバイク、待っている乗客。",
  "Giả định: Mật độ trung bình quanh trạm, có người đi bộ lên xuống liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：停留所のまわりは中くらいの交通量で、乗り降りする人が絶えません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch kẻ bến nếu có; không đặt giả biển khác.":
    "合いそうな標識：バス停の標識と、あれば停留所の表示。ほかの架空の標識を置かないこと。",
  "Khoảng hở bên phải bị thu hẹp khi xe buýt áp lề; giữ sau xe, không chen giữa thân xe lớn và vỉa hè. Phương án an toàn đề xuất: Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "バスが端に寄ると右のすき間は狭くなります。後ろにいて、大型車と歩道の間に入りこまないこと。提案する安全な方法：バスと歩道の間に入りこまない。減速し、間隔をとり、乗り降りが終わるのを待つ。",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn.":
    "バイクが2台のトラックの間の狭いすき間を走っています。車線を変えるとき、どちらの運転者もバイクの位置をつかみにくくなります。",
  "Xe máy chạy giữa hai xe tải nằm trong vùng hông của cả hai tài xế, nên không ai theo dõi được vị trí của nó. Khi một xe dịch làn, khe hẹp khép lại, và tăng tốc chỉ làm xe máy kẹt sâu hơn. Giảm tốc để tụt ra phía sau thì cả hai tài xế thấy được xe máy qua gương.":
    "2台のトラックの間を走るバイクは、両方の運転者の側面の死角にいるため、だれも位置をつかめません。1台が寄るとすき間が閉じ、加速してもさらに深く挟まれるだけです。減速して後ろへ下がれば、両方の運転者がミラーでバイクを見られます。",
  "Đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn.": "2台の大型車の間を走り、1台が寄り始めたときに加速する。",
  "Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "減速して安全な間隔を作り、すき間から出る。2台の大型車の間に入りこまない。",
  "Bạn muốn rẽ trái ở ngã tư nên tăng tốc chạy trên vạch, len vào khe giữa đuôi xe tải và hông trái ô tô; ô tô xi nhan trái nhập làn mà không thấy bạn.":
    "あなたは交差点で左折しようと加速し、区画線の上を走ってトラックの後ろと車の左側の間に入りこむ。車は左のウインカーを出して車線に入るが、あなたに気づいていない。",
  "Bạn giảm tốc ở làn xe máy, chờ ô tô nhập làn xong mới xi nhan sang làn trái phía sau, dừng chờ đèn rồi rẽ trái theo sau ô tô.":
    "あなたはバイクの車線で減速し、車が入り終わってからウインカーを出して、その後ろの左の車線へ移り、信号で止まって、車のあとに左折する。",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが2台のトラックの間の狭いすき間を走っています。車線を変えるとき、どちらの運転者もバイクの位置をつかみにくくなります。危険の仕組みは大型車の側面の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「2台の大型車の間を走り、1台が寄り始めたときに加速する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy ở giữa hai xe tải, xe khách hoặc container.": "2台のトラック、長距離バス、コンテナトラックの間にいるバイク。",
  "Đường có nhiều làn cùng chiều, phương tiện lớn di chuyển song song.": "同じ方向に複数の車線があり、大型車が並んで走る道。",
  "Hai xe tải ở hai phía; một xe máy bị kẹp ở khe giữa; lái xe lớn hai bên.": "両側の2台のトラック、間に挟まれた1台のバイク、両側の大型車の運転者。",
  "Giả định: Giờ cao điểm công nghiệp, tốc độ có thể không cao nhưng không gian ngang rất nhỏ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：工業地帯のラッシュ時。速度は高くなくても、横の空間はとても狭くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Vạch chia làn và biển phân làn tại tuyến có bố trí; không có biển điểm mù riêng.":
    "合いそうな標識：設けられている道では車線の区画線と車線の標識。死角専用の標識はありません。",
  "Hai vùng mù chồng lên nhau làm xe máy không còn đường thoát; giảm tốc để ra khỏi khe hẹp an toàn, không tăng tốc chen giữa. Phương án an toàn đề xuất: Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "2つの死角が重なり、バイクの逃げ道がなくなります。減速して安全にすき間から出ること。加速して割りこまないこと。提案する安全な方法：減速して安全な間隔を作り、すき間から出る。2台の大型車の間に入りこまない。",
  "Xe máy đi vào vòng đỏ sát bên phải rơ-moóc container khi đầu kéo đỏ đến góc rẽ.":
    "赤いトラクターが曲がり角に来たとき、バイクがコンテナトレーラーの右側のすぐ横の赤い円に入っている。",
  "Thân container che xe máy đang đi sát bên phải, ngay phía trong góc rẽ.": "コンテナの車体が、右側のすぐ横、曲がる内側を走るバイクを隠している。",
  "Xe máy đi trong vòng đỏ chếch sau góc phải của ô tô xanh đang đi gần vạch chia làn.":
    "区画線の近くを走る青い車の右の角の斜め後ろ、赤い円の中をバイクが走っている。",
  "Xe máy ở góc sau phải dễ lọt khỏi tầm quan sát của tài xế khi ô tô sắp rẽ.": "車が曲がろうとするとき、右後ろの角のバイクは運転者の視界から外れやすい。",
  "Người đi xe đạp áp sát bên phải xe tải trắng ở góc giao lộ có dải cỏ.": "芝生のある交差点の角で、自転車の人が白いトラックの右側にぴったり寄っている。",
  "Hông xe tải che người đi xe đạp ở phía trong hướng rẽ phải.": "トラックの側面が、右折の内側にいる自転車の人を隠している。",
  "Xe máy ở giữa hông xe buýt màu vàng và vỉa hè, phía trước có biển bến xe buýt.": "バイクが黄色いバスの横と歩道の間にいて、前にバス停の標識がある。",
  "Người đi xe máy lọt vào vùng mù bên phải khi xe buýt đang tấp vào bến.": "バスが停留所に寄るとき、バイクの人は右側の死角に入っている。",
  "Xe máy đi cạnh ô tô xanh đang áp sang, với một xe tải thùng ở phía trước làn trái.":
    "寄ってくる青い車の横にバイクがいて、左の車線の前方に箱型トラックがいる。",
  "Xe máy ở sát ô tô đang đổi làn nên tài xế khó theo dõi vị trí xe nhỏ.": "バイクが車線を変える車に近すぎて、運転者は小さな車両の位置をつかみにくい。",
};
export default dict;
