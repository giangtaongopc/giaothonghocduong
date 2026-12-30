// Từ điển Thoát Điểm Mù – nhóm 14 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người.":
    "荷物を積んだトラックがフェリー乗り場の坂を下り、車体がすぐ横を歩く人を隠します。運転者や後ろの車から人が見えないことがあります。",
  "Xe tải xuống dốc cầu dẫn bến phà, thân xe che người đi bộ sát bên khỏi tài xế và các xe phía sau. Người đi sát đuôi hay hông xe tải nằm ở chỗ không ai nhìn thấy. Đứng ngoài lối xe chạy và chờ xe lên xuống xong theo hướng dẫn của nhân viên phà.":
    "フェリー乗り場の坂を下るトラックの車体が、すぐ横の歩行者を運転者からも後ろの車からも隠します。トラックのすぐ後ろや横を歩く人は、だれからも見えない場所にいます。車の通り道の外に立ち、フェリー係員の案内に従って、車の乗り降りが終わるのを待ちます。",
  "Đi bộ sát đuôi xe tải đang lên/xuống phà.": "フェリーに乗り降りするトラックのすぐ後ろを歩く。",
  "Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "フェリー係員の案内に従う。車両が順番に乗り降りし終わるのを待ち、車が動く範囲の外に立つ。",
  "Bạn đi bộ xuống phà cùng lúc với xe tải, sát hông phải của xe. Chỗ này là điểm mù, tài xế không thấy bạn. Vừa xuống tới sàn phà, xe đánh lái sang phải để vào hàng đỗ và ép trúng bạn.":
    "あなたはトラックと同時に、車の右側すぐ横を歩いてフェリーへ下りる。ここは死角で、運転者にはあなたが見えない。甲板に着いたとたん、車は駐車の列に入ろうと右へハンドルを切り、あなたに当たる。",
  "Bạn đứng ở khu chờ trên bờ, cách xa lối xe chạy. Xe tải xuống phà trước và dừng hẳn. Nhân viên bến phà ra hiệu, bạn nhìn lại hai bên rồi mới đi bộ xuống, vào lối dành cho hành khách.":
    "あなたは車の通り道から離れた岸の待合場所に立つ。トラックが先に下りて完全に止まる。係員の合図で左右をもう一度見てから、歩いて下り、乗客用の通路に入る。",
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ sát đuôi xe tải đang lên/xuống phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "荷物を積んだトラックがフェリー乗り場の坂を下り、車体がすぐ横を歩く人を隠します。運転者や後ろの車から人が見えないことがあります。危険の仕組みは死角とフェリー乗り場での動線の交錯です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「フェリーに乗り降りするトラックのすぐ後ろを歩く」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe tải xuống phà, người đi bộ đi sát cạnh bị thân xe che.": "フェリーへ下りるトラック、すぐ横を歩いて車体に隠れる歩行者。",
  "Dốc cầu dẫn bến phà, mặt đường hẹp, khu vực xếp hàng và hành khách.": "フェリー乗り場の坂で、路面が狭く、待つ列と乗客の場所があります。",
  "Xe tải đang xuống dốc; hành khách đi bộ; nhân viên bến phà.": "坂を下るトラック、歩いている乗客、フェリー係員。",
  "Giả định: Dồn đông theo chuyến phà, hành khách đi bộ xen lẫn xe hàng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：便ごとに混み、歩く乗客と貨物の車がまじります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.217 bến phà trên đường tiếp cận; biển nội quy và hiệu lệnh nhân viên.":
    "合いそうな標識：近づく道にフェリー乗り場の標識W.217。規則の表示と係員の指示。",
  "Giữ hành lang người đi bộ tách khỏi xe tải trên dốc, tuân theo điều phối tại bến, không đi sát bên thân xe lớn. Phương án an toàn đề xuất: Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "坂では歩行者の通り道をトラックと分け、乗り場の案内に従い、大型車のすぐ横を歩かないこと。提案する安全な方法：フェリー係員の案内に従う。車両が順番に乗り降りし終わるのを待ち、車が動く範囲の外に立つ。",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính.":
    "バイクがフェリー乗り場への道から県道に出ます。フェリー待ちの車列や売店が、大通りの車の流れを隠します。",
  "Hàng xe chờ phà và quầy bán hàng che tầm nhìn từ đường dẫn bến phà ra tỉnh lộ. Người đi xe máy ra không thấy xe trên đường chính, và xe đó cũng không thấy họ. Dừng ở mép đường, nhìn hai phía rồi nhường xe đường chính trước khi lên.":
    "フェリー待ちの車列と売店が、乗り場への道から県道への視界を遮ります。出てくるバイクの人には大通りの車が見えず、その車からもバイクが見えません。道路の端で止まり、左右を見て、大通りの車に譲ってから出ます。",
  "Xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát.": "バイクがフェリー乗り場から、確認せずそのまま大通りに出る。",
  "Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "道路に入る端で止まり、左右を見て、大通りの車に譲り、安全なときに出る。",
  "Vừa rời bến phà, bạn chạy thẳng ra tỉnh lộ để rẽ phải. Hàng xe chờ phà và quầy bán hàng ở góc đường che hết phía bên trái. Ló ra khỏi quầy hàng mới thấy ô tô đang tới, cả hai đều phanh không kịp.":
    "フェリー乗り場を出たばかりのあなたは、右折しようとそのまま県道に出る。フェリー待ちの車列と角の売店が左側を全部隠している。売店を過ぎて初めて車が見え、どちらもブレーキが間に合わない。",
  "Tới gần tỉnh lộ, bạn giảm tốc, xi nhan phải và dừng trước vạch. Quầy hàng còn che bên trái nên bạn nhích lên từng chút tới mép đường, nhìn cả hai phía. Có ô tô đang tới, bạn nhường cho xe đi qua rồi mới rẽ phải.":
    "県道の近くで、あなたは減速して右のウインカーを出し、線の前で止まる。売店がまだ左を隠すので、少しずつ道路の端まで出て左右を見る。車が来るので通り過ぎるまで譲り、それから右折する。",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクがフェリー乗り場への道から県道に出ます。フェリー待ちの車列や売店が、大通りの車の流れを隠します。危険の仕組みは死角とフェリー乗り場での動線の交錯です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バイクがフェリー乗り場から、確認せずそのまま大通りに出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy từ bến phà nhập tỉnh lộ, xe đường chính bị hàng chờ phà che.": "フェリー乗り場から県道に入るバイク、フェリー待ちの車列に隠れた大通りの車。",
  "Nút giao đường dẫn phà và tỉnh lộ, có hàng ô tô chờ sát lề.": "フェリーへの道と県道の交差点で、車が端に並んで待っています。",
  "Xe máy rời phà; ô tô chờ phà; xe máy/ô tô trên tỉnh lộ.": "フェリーを離れるバイク、フェリーを待つ車、県道のバイクや車。",
  "Giả định: Đông từng đợt khi phà cập bến, ngoài thời điểm có thể rất thưa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：フェリーが着くたびに混み、ほかの時間はとてもすいていることもあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.217 bến phà; W.208 hoặc R.122 ở đường phụ nếu có.": "合いそうな標識：フェリー乗り場の標識W.217。わき道にあればW.208またはR.122。",
  "Hàng xe chờ tạo màn che tĩnh, không thể dùng khoảng trống giữa hàng chờ để suy luận đường chính an toàn. Phương án an toàn đề xuất: Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "待つ車列は動かない幕です。車列のすき間を見て、大通りが安全だと決めてはいけません。提案する安全な方法：道路に入る端で止まり、左右を見て、大通りの車に譲り、安全なときに出る。",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần.":
    "歩行者が車の列の間を歩き、フェリーに乗り降りしようとする車高の高い車のすぐ前で止まります。運転者には近くの人が見えないことがあります。",
  "Đầu ô tô cao che người đứng sát mũi xe khỏi tầm mắt tài xế. Trên phà chật, ô tô có thể bắt đầu chạy khi được lệnh mà tài xế không biết có người ngay trước xe. Đứng đúng chỗ dành cho hành khách theo hướng dẫn thuyền viên, tránh xa đầu và đuôi xe.":
    "高い車の前部が、すぐ前に立つ人を運転者の視線から隠します。狭いフェリーでは、合図で車が動き出しても、運転者がすぐ前の人に気づかないことがあります。船員の案内に従って乗客用の場所に立ち、車の前と後ろから離れます。",
  "Đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà.": "フェリーで車が動き出そうとするとき、そのすぐ前に立つ。",
  "Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "船員の案内に従って乗客の場所にいる。動く車両の前後の範囲を避ける。",
  "Phà vừa cập bến, bạn rời lối hành khách, len qua giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ. Đầu xe cao che mất bạn. Tới lượt lên bờ, tài xế cho xe chạy mà không biết có người đứng sát mũi xe.":
    "フェリーが着いたとき、あなたは乗客用の通路を離れ、車の間を抜け、岸を見ようとトラックのすぐ前に立つ。高い前部があなたを隠す。岸へ上がる番が来ると、運転者はすぐ前に人がいると知らずに発進する。",
  "Bạn đứng ở lối dành cho hành khách, xa đầu và đuôi xe. Phà cập bến, nhân viên ra hiệu, người đi bộ lên bờ trước. Bạn đi hẳn về khu chờ, xe tải mới bắt đầu chạy lên.":
    "あなたは乗客用の通路に立ち、車の前後から離れている。フェリーが着くと係員が合図し、歩行者が先に上がる。あなたが待合場所に着いてから、トラックが上がり始める。",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "歩行者が車の列の間を歩き、フェリーに乗り降りしようとする車高の高い車のすぐ前で止まります。運転者には近くの人が見えないことがあります。危険の仕組みは死角とフェリー乗り場での動線の交錯です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「フェリーで車が動き出そうとするとき、そのすぐ前に立つ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ đứng sát đầu ô tô trên phà.": "フェリーの上で車のすぐ前に立つ歩行者。",
  "Sàn phà hoặc đường dẫn với hàng ô tô đỗ sát nhau, diện tích di chuyển hẹp.": "フェリーの甲板や坂で、車が並んで止まり、動ける場所が狭い所。",
  "Ô tô SUV chuẩn bị tiến; hành khách đang đứng sát mũi; nhân viên điều phối.": "前へ進もうとするSUV、そのすぐ前に立つ乗客、案内の係員。",
  "Giả định: Mật độ người và xe đông vào lúc rời phà nhưng vận tốc xe rất thấp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：フェリーを出るときは人も車も多いが、車の速度はとても低くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển nội quy trên phà và hướng dẫn nhân viên, không áp dụng tùy tiện biển đường bộ.":
    "合いそうな標識：フェリーの規則の表示と係員の案内。道路標識を勝手に当てはめないこと。",
  "Trên phà có chuyển động mặt sàn và khoảng trống nhỏ; chỉ đứng ở vùng hành khách quy định, không len giữa hàng xe. Phương án an toàn đề xuất: Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "フェリーは甲板が揺れ、すき間も小さくなります。決められた乗客の場所だけに立ち、車の列の間に入らないこと。提案する安全な方法：船員の案内に従って乗客の場所にいる。動く車両の前後の範囲を避ける。",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu.":
    "小さな舟が川の航路の交わる所を渡ろうとしますが、大きな貨物船の船体が、後ろや向こう側から来る別の船を隠しています。",
  "Thân tàu hàng lớn che ghe nhỏ khỏi các phương tiện đang tới từ phía sau hoặc bên kia tàu. Ghe cắt ngang trước mũi tàu thì không thấy phương tiện đó, còn tàu lớn cũng khó thấy ghe nhỏ sát mũi. Ghe cần giữ xa luồng tàu lớn, chờ tàu qua và nhìn hết các hướng rồi mới qua luồng theo quy tắc đường thủy.":
    "大きな貨物船の船体が、後ろや向こう側から来る船から小さな舟を隠します。舟が船首の前を横切るとそれらの船が見えず、大きな船からも船首のすぐ近くの小さな舟は見えにくくなります。舟は大きな船の航路から離れ、通り過ぎるのを待ち、すべての方向を見てから、水路の規則に従って渡ります。",
  "Ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn.": "小さな舟が、見通しを確認せず大きな船の船首のすぐ前を横切る。",
  "Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "大きな船の航路から離れ、船が来るすべての方向を見る。水路の規則に従って安全なすき間を待つ。",
  "Ghe của bạn từ kênh nhánh ra sông, thấy tàu hàng còn cách một đoạn nên cắt ngang trước mũi tàu. Thân tàu cao che kín phía bên kia. Vừa qua khỏi mũi tàu thì gặp ghe máy đang vượt lên ở bên đó, ghe không dừng gấp được nên hai ghe đâm nhau.":
    "あなたの舟は枝の水路から川に出て、貨物船までまだ距離があると見て船首の前を横切る。高い船体が向こう側を完全に隠している。船首を過ぎたとたん、向こう側を追い越してくるモーター舟に出会う。舟は急に止まれず、2そうがぶつかる。",
  "Bạn cho ghe chậm lại, chờ trong miệng kênh, không cắt trước mũi tàu lớn. Tàu hàng và chiếc ghe máy bị tàu che đều đi qua hết. Bạn nhìn cả hai phía thấy sông trống rồi mới cho ghe qua, ở phía sau tàu.":
    "あなたは舟を遅くし、水路の口で待ち、大きな船の船首の前を横切らない。貨物船も、船に隠れていたモーター舟も通り過ぎる。左右を見て川があいているのを確かめてから、船の後ろを渡る。",
  "Hành trình của ghe, tàu trên sông không thuộc Luật Trật tự, an toàn giao thông đường bộ. Cần đối chiếu pháp luật về giao thông đường thủy nội địa và quy định về luồng chạy; hiện chưa có văn bản này trong kho căn cứ.":
    "川の舟や船の航行は、道路交通秩序安全法の対象ではありません。内陸水路の交通に関する法律と航路の規定と照合する必要がありますが、その文書はまだ根拠資料にありません。",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu. Cơ chế nguy hiểm là che khuất tầm nhìn trên đường thủy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小さな舟が川の航路の交わる所を渡ろうとしますが、大きな貨物船の船体が、後ろや向こう側から来る別の船を隠しています。危険の仕組みは水路での視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「小さな舟が、見通しを確認せず大きな船の船首のすぐ前を横切る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ghe nhỏ bị tàu hàng che tàu khác khi cắt luồng sông.": "川の航路を渡るとき、貨物船に別の船を隠された小さな舟。",
  "Ngã ba sông hoặc tuyến vận tải thủy có tàu hàng lớn đi qua.": "川の合流点や水運の航路で、大きな貨物船が通ります。",
  "Ghe hoặc xuồng nhỏ; tàu hàng phía trước; phương tiện thủy khác bị che.": "小さな舟、前の貨物船、隠れた別の船。",
  "Giả định: Luồng ít đến trung bình, nhưng ghe nhỏ khó nhận rõ qua tàu lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：船は少ないから中くらいですが、大きな船の近くの小さな舟は見分けにくくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Hệ thống báo hiệu đường thủy nội địa tương ứng, KHÔNG gán biển đường bộ QCVN 41.":
    "合いそうな標識：対応する内陸水路の標識。QCVN 41の道路標識を当てはめないこと。",
  "Khác 100 tình huống đường bộ: phải tách quy tắc an toàn giao thông thủy nội địa, không đi vào phía khuất thân tàu lớn khi chưa quan sát được luồng. Phương án an toàn đề xuất: Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "100の道路の場面とは違い、内陸水路の安全規則として分けて考えます。航路が見えないうちに、大きな船の陰の側へ入らないこと。提案する安全な方法：大きな船の航路から離れ、船が来るすべての方向を見る。水路の規則に従って安全なすき間を待つ。",
  "Một hành khách đứng trong vòng đỏ ngay bên phải thùng xe tải lớn trên sàn phà, sát cabin xe.":
    "フェリーの甲板で、乗客が大きなトラックの荷台の右側すぐ横、運転台の近くの赤い円の中に立っている。",
  "Hành khách đi bộ lọt vào vùng mù của xe tải xuống phà.": "歩いている乗客が、フェリーへ下りるトラックの死角に入る。",
  "Xe máy từ bến phà tới vạch dừng, ô tô xanh trên tỉnh lộ vừa ló ra sau thùng xe tải ở góc trái.":
    "フェリー乗り場から来たバイクが停止線に着き、県道の青い車が左の角のトラックの荷台の後ろから現れたところ。",
  "Ô tô trên tỉnh lộ ló ra sau xe tải ở lối ra bến phà.": "フェリー乗り場の出口で、県道の車がトラックの後ろから現れる。",
  "Hành khách đứng trong hình tròn đỏ ngay trước mũi xe tải đang chờ lên bờ từ sàn phà.":
    "甲板から岸へ上がるのを待つトラックのすぐ前、赤い円の中に乗客が立っている。",
  "Hành khách đứng ngay trước đầu xe tải trên phà.": "フェリーの上で、乗客がトラックのすぐ前に立っている。",
  "Hai ghe nhỏ màu nâu hội tụ gần mũi tàu lớn, một ghe vừa vượt lên từ phía bên kia thân tàu.":
    "茶色の小さな舟2そうが大きな船の船首近くで出会う。1そうは船体の向こう側から出てきたところ。",
  "Ghe máy vừa xuất hiện từ phía bên kia tàu lớn.": "モーター舟が大きな船の向こう側から現れたところ。",
};
export default dict;
