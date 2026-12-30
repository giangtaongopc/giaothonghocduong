// Từ điển Thoát Điểm Mù – nhóm 10 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn.":
    "車が向きを変えるとき、フロントガラスと横の窓の間のAピラーが、しばらく歩行者を隠すことがあります。運転者が視点を動かさないと、気づくのが遅れます。",
  "Cột A, phần khung giữa kính trước và kính bên, đủ rộng để che một người đi bộ khi ô tô đang rẽ. Người đi bộ và cột A cùng dịch chuyển nên họ có thể bị che suốt vài giây. Nghiêng đầu nhìn quanh cột A và giảm tốc giúp tài xế thấy người qua đường kịp nhường.":
    "Aピラーは、フロントガラスと横の窓の間の枠で、曲がるときに歩行者1人を隠せるほどの幅があります。歩行者とAピラーはいっしょに動くので、何秒も隠れたままになることがあります。体を傾けてAピラーのまわりを見て減速すれば、渡る人に間に合って気づき、譲れます。",
  "Chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A.": "曲がるときに正面だけを見て、Aピラーの後ろの歩行者を見落とす。",
  "Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "安全に視点を動かしてAピラーの両側を確認する。減速し、渡る人に譲る。",
  "Bạn rẽ trái, mắt chỉ nhìn thẳng theo hướng đầu xe. Cột A – thanh đứng giữa kính trước và kính cửa – che đúng người đang đi trên vạch. Xe và người tiến cùng nhịp nên người nằm mãi sau cột A, bạn không hề thấy. Tới sát người mới ló ra khỏi cột thì đã không còn kịp phanh.":
    "あなたは左折し、車の向く方向だけを見ている。Aピラー（フロントガラスとドアの窓の間の柱）が、横断歩道の人をちょうど隠す。車と人が同じ調子で進むので、人はずっとAピラーの後ろにいて、まったく気づかない。すぐ近くで柱から現れたときには、もうブレーキが間に合わない。",
  "Vừa rẽ chậm, bạn vừa nghiêng người nhìn cả hai phía cột A nên thấy người đang sang đường. Bạn dừng trước vạch, chờ người đi qua hẳn đầu xe rồi mới đi tiếp.":
    "ゆっくり曲がりながら体を傾け、Aピラーの両側を見たので、渡っている人に気づく。あなたは横断歩道の前で止まり、人が車の前を完全に渡り終えるのを待ってから進む。",
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn. Cơ chế nguy hiểm là điểm mù cột a: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が向きを変えるとき、フロントガラスと横の窓の間のAピラーが、しばらく歩行者を隠すことがあります。運転者が視点を動かさないと、気づくのが遅れます。危険の仕組みはAピラーの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「曲がるときに正面だけを見て、Aピラーの後ろの歩行者を見落とす」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô rẽ; người đi bộ hoặc người đạp xe đi vào vùng cột A.": "曲がる車、Aピラーの範囲に入る歩行者や自転車の人。",
  "Đường phố có giao lộ và vạch qua đường, ô tô đang rẽ trái hoặc phải.": "交差点と横断歩道のある通りで、車が左折または右折しています。",
  "Ô tô có cột A kính trước; người đi bộ tại lối sang; người điều khiển ô tô.": "フロントガラスのAピラーがある車、横断場所の歩行者、車の運転者。",
  "Giả định: Trung bình, ngay cả một người đi bộ cũng có thể khuất đúng khoảnh khắc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。歩行者が1人だけでも、ちょうどその瞬間に隠れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.224, I.423 và vạch sang đường ở nơi được bố trí; không phải biển cột A.":
    "合いそうな標識：設けられた場所ではW.224、I.423、横断歩道。Aピラーの標識というものはありません。",
  "Cột A di chuyển theo góc quay xe, có thể che liên tục một người cùng vận tốc tương đối; người lái cần dịch góc nhìn kiểm tra. Phương án an toàn đề xuất: Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "Aピラーは車の回る角度とともに動き、同じ調子で動く人を隠し続けることがあります。運転者は視点を動かして確認する必要があります。提案する安全な方法：安全に視点を動かしてAピラーの両側を確認する。減速し、渡る人に譲る。",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng.":
    "高く積んだ荷物やかさばる物がリアウインドーを隠し、後退や方向転換のとき後ろが見えにくくなります。",
  "Hành lý chất cao che kín kính sau, nên gương trong xe chỉ còn thấy đồ đạc. Khi lùi hay chuyển hướng, tài xế không thấy người và xe phía sau. Xếp lại hành lý cho thoáng kính, dùng gương hai bên và nhờ người hỗ trợ khi lùi thì phía sau không còn là vùng mù.":
    "高く積んだ荷物がリアウインドーを完全に隠し、車内のミラーには荷物しか映りません。後退や方向転換のとき、後ろの人や車が見えません。窓があくように荷物を積み直し、左右のミラーを使い、後退のとき手伝ってもらえば、後ろは死角でなくなります。",
  "Chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường.": "荷物でリアウインドーを全部ふさぎ、いつもどおり運転する。",
  "Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "視界を保つように荷物を積み直す。ミラーを確認し、よく見て、必要なら後退のとき手伝ってもらう。",
  "Nhà bạn đi chơi xa, ghé trạm dừng nghỉ. Vali chất kín kính sau nên gương giữa chỉ thấy vali, vậy mà bạn không nhìn kỹ hai gương ngoài, cứ lùi ngay vào ô đỗ. Một người từ nhà hàng đi ra, vòng sau đuôi xe để tới xe của mình. Bạn không hề thấy, đuôi xe chạm vào người đó.":
    "家族で遠出し、休憩所に寄る。スーツケースがリアウインドーをふさぎ、車内のミラーにはスーツケースしか映らない。それなのに左右のミラーをよく見ず、すぐ駐車枠へ後退する。レストランから出た人が、自分の車へ行くため車の後ろを回る。あなたはまったく気づかず、車の後部がその人に当たる。",
  "Trước chuyến đi, vali đã được xếp thấp hơn mép kính nên bạn nhìn được phía sau. Bạn nhìn đủ các gương và kính sau rồi mới lùi thật chậm. Thấy người đang vòng sau đuôi xe, bạn dừng lại nhường; người đó tới xe của mình rồi, bạn mới lùi tiếp vào ô.":
    "出発の前にスーツケースを窓の端より低く積んだので、後ろが見える。あなたはすべてのミラーとリアウインドーを見てから、とてもゆっくり後退する。車の後ろを回る人に気づいて止まって譲り、その人が自分の車に着いてから、枠への後退を続ける。",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng. Cơ chế nguy hiểm là giới hạn quan sát kính sau: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "高く積んだ荷物やかさばる物がリアウインドーを隠し、後退や方向転換のとき後ろが見えにくくなります。危険の仕組みはリアウインドーからの視界の限界です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「荷物でリアウインドーを全部ふさぎ、いつもどおり運転する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô chất đầy hành lý phía sau, người/xe nằm sau xe khi lùi.": "後ろに荷物を満載した車、後退のとき後ろにいる人や車。",
  "Bãi đỗ, đường nội bộ hoặc trước cổng nhà nơi ô tô chuẩn bị lùi.": "駐車場、敷地内の道、家の前などで、車が後退しようとしています。",
  "Ô tô có hành lý che kín kính sau; người đi bộ/xe đạp phía sau.": "荷物がリアウインドーをふさいだ車、後ろの歩行者や自転車。",
  "Giả định: Lưu lượng thấp, nguy hiểm khi lùi tại nơi có người qua lại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量は少ないが、人が行き来する場所での後退は危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Không cần biển đường bộ; nội quy bãi đỗ nếu có.": "合いそうな標識：道路標識は必要ありません。あれば駐車場の規則。",
  "Không được chất hành lý cản kính hậu; trước thao tác lùi cần dọn tầm nhìn, kiểm tra trực tiếp khu vực sau xe. Phương án an toàn đề xuất: Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "リアウインドーをふさぐ荷物を積まないこと。後退の前に視界をあけ、車の後ろを直接確認します。提案する安全な方法：視界を保つように荷物を積み直す。ミラーを確認し、よく見て、必要なら後退のとき手伝ってもらう。",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn.":
    "バイクのミラーが運転者の肩しか映らない、または遠すぎる向きになっていて、車線を変えるとき見えない範囲ができます。",
  "Gương lệch chỉ thấy vai người lái hoặc nhìn quá xa, bỏ trống đúng khoảng phía sau có xe đang vượt. Người lái nhìn gương thấy trống nên chuyển làn. Chỉnh gương trước khi đi và ngoảnh đầu kiểm tra trước khi chuyển làn thì xe đang vượt hiện ra kịp.":
    "ずれたミラーは運転者の肩や遠すぎる所しか映さず、後ろから追い越す車がいるちょうどその範囲が抜けます。運転者はミラーを見て何もいないと思い、車線を変えます。乗る前にミラーを調整し、車線を変える前に振り返れば、追い越す車に間に合って気づきます。",
  "Để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn.": "バイクのミラーの向きがずれたまま、ミラーだけ見て車線を変える。",
  "Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "出発の前にミラーを調整する。前後と死角を確認し、合図を出し、安全なときに向きを変える。",
  "Gương trái lệch ra ngoài, chỉ thấy nhà bên đường. Tới sau xe đạp chạy chậm, bạn liếc gương thấy trống nên xi nhan rồi sang làn ngay. Ô tô đang chạy tới ở làn bên trái – bạn sang đúng trước đầu xe.":
    "左のミラーが外を向き、道路沿いの家しか映らない。ゆっくり走る自転車の後ろに来たあなたは、ミラーをちらっと見て何もいないと思い、ウインカーを出してすぐ車線を変える。左の車線を車が走ってくる。あなたはちょうどその前に出てしまう。",
  "Trước khi đi, bạn chỉnh gương cho thấy làn đường phía sau. Tới sau xe đạp, nhìn gương thấy ô tô đang tới nên bạn giảm tốc, chờ ô tô qua. Quay đầu nhìn lại chỗ gương không thấy, xi nhan, rồi mới sang làn vượt xe đạp.":
    "出発の前に、後ろの車線が映るようミラーを調整した。自転車の後ろに来て、ミラーで車が来るのに気づき、減速して通り過ぎるのを待つ。ミラーに映らない所を振り返って見て、ウインカーを出し、それから車線を変えて自転車を追い越す。",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn. Cơ chế nguy hiểm là gương chỉnh sai / góc mù: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクのミラーが運転者の肩しか映らない、または遠すぎる向きになっていて、車線を変えるとき見えない範囲ができます。危険の仕組みはミラーの調整不良と、それによる死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バイクのミラーの向きがずれたまま、ミラーだけ見て車線を変える」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy có gương hậu chỉnh sai, bỏ sót ô tô đang vượt.": "ミラーの調整が悪く、追い越してくる車を見落とすバイク。",
  "Đường nhiều làn cùng chiều, xe máy dự định đổi vị trí làn.": "同じ方向に複数の車線がある道で、バイクが車線を変えようとしています。",
  "Xe máy người chơi; ô tô từ phía sau bên trái; gương chiếu hậu lệch góc.": "プレーヤーのバイク、左後ろから来る車、角度のずれたミラー。",
  "Giả định: Trung bình, ô tô phía sau đi nhanh hơn xe máy. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。後ろの車はバイクより速く走ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Vạch phân làn và P.127 theo tuyến; không có biển cảnh báo gương chỉnh sai.":
    "合いそうな標識：車線の区画線とP.127は道によります。ミラーの調整不良を知らせる標識はありません。",
  "Bài kiểm tra đúng sai về góc gương và ngoảnh kiểm tra; gương chỉ thấy vai người lái không phản ánh đủ vùng đường phía sau. Phương án an toàn đề xuất: Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "ミラーの角度と振り返り確認についての正誤問題。運転者の肩しか映らないミラーでは、後ろの道路が十分にわかりません。提案する安全な方法：出発の前にミラーを調整する。前後と死角を確認し、合図を出し、安全なときに向きを変える。",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển.":
    "バイクに高く、または幅広く縛った荷物が、ミラーと運転者の見る範囲を遮ります。",
  "Hàng buộc cao, rộng che gương chiếu hậu và một phần tầm nhìn hai bên của người lái. Người khác cũng khó thấy đèn xi nhan của xe. Sắp xếp, buộc lại hàng cho gọn trước khi chạy thì người lái nhìn được và người khác thấy được tín hiệu.":
    "高く幅広く縛った荷物が、ミラーと運転者の左右の視界の一部を隠します。ほかの人からもウインカーが見えにくくなります。走る前に荷物を整えて縛り直せば、運転者はよく見え、ほかの人にも合図が見えます。",
  "Chở hàng che mắt người lái hoặc che gương, đèn tín hiệu.": "運転者の視界、またはミラーやランプをふさぐ荷物を運ぶ。",
  "Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "視界やランプをふさがず、バランスを崩さないよう荷物を整えて固定し直す。安全が確かでなければ出発しない。",
  "Kiện hàng buộc cao quá đầu, rộng ra hai bên, che kín cả hai gương và đèn phía sau. Bạn bật xi nhan rồi cho xe rời lề đường luôn. Bạn không thấy xe máy đang chạy tới phía sau, người đi xe đó cũng không thấy xi nhan của bạn nên phanh không kịp.":
    "荷物が頭より高く、左右に広く縛られ、2つのミラーと後ろのランプを完全に隠している。あなたはウインカーを出してすぐ道路の端から出る。後ろから来るバイクが見えず、その運転者にもあなたのウインカーが見えないので、ブレーキが間に合わない。",
  "Trước khi đi, bạn xếp lại hàng cho gọn và buộc chắc: hai gương thoáng, đèn sau không bị che. Lên xe, bạn bật xi nhan, nhìn gương rồi quay đầu nhìn phía sau, thấy xe máy đang tới nên chờ xe đó qua hẳn mới từ từ ra làn.":
    "出発の前に荷物をきちんと積み直して固く縛り、2つのミラーは見え、後ろのランプも隠れていない。乗ったらウインカーを出し、ミラーを見て振り返り、バイクが来るのに気づき、完全に通り過ぎるのを待ってからゆっくり車線に出る。",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển. Cơ chế nguy hiểm là hàng hóa che tầm nhìn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chở hàng che mắt người lái hoặc che gương, đèn tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクに高く、または幅広く縛った荷物が、ミラーと運転者の見る範囲を遮ります。危険の仕組みは荷物による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「運転者の視界、またはミラーやランプをふさぐ荷物を運ぶ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy chở hàng cồng kềnh; xe chạy phía sau khó được quan sát.": "かさばる荷物を運ぶバイク。後ろを走る車が見えにくくなります。",
  "Đường dân sinh hoặc tuyến giao hàng có xe hai bánh chở kiện hàng rộng.": "生活道路や配達の道で、二輪車が幅の広い荷物を運んでいます。",
  "Xe máy chở thùng hàng cao/rộng; ô tô hoặc xe máy đi phía sau.": "高い・幅の広い箱を運ぶバイク、後ろを走る車やバイク。",
  "Giả định: Giờ giao hàng mật độ trung bình, khó nhìn gương ngay khi xe còn đi thẳng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：配達の時間帯は中くらいの交通量。まっすぐ走っているときでもミラーが見にくくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển hạn chế tải trọng/kích thước nếu có; trọng tâm là xếp hàng an toàn.":
    "合いそうな標識：あれば重さや大きさの制限標識。大切なのは安全な積み方です。",
  "Hàng buộc cao che gương và cản điều khiển; chỉnh lại cách chở hoặc từ chối hành trình khi không bảo đảm tầm nhìn. Phương án an toàn đề xuất: Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "高く縛った荷物はミラーを隠し、操作の妨げになります。運び方を直すか、視界が確かでないなら出発を断ります。提案する安全な方法：視界やランプをふさがず、バランスを崩さないよう荷物を整えて固定し直す。安全が確かでなければ出発しない。",
  "Từ ghế lái nhìn ra, cột dọc kính chắn gần hết người áo xanh trên vạch qua đường.":
    "運転席から見ると、フロントガラスの横の柱が、横断歩道の青い服の人をほとんど隠している。",
  "Cột A chắn đúng phần kính mà tài xế cần nhìn qua để thấy người đi bộ khi rẽ.":
    "曲がるとき、歩行者を見つけるために見通す必要のある部分を、Aピラーがちょうど遮っている。",
  "Ba kiện hành lý lấp kính hậu ô tô xanh, một người áo xanh đang đứng phía sau xe.":
    "3つの荷物が青い車のリアウインドーをふさぎ、車の後ろに青い服の人が立っている。",
  "Hành lý che kín kính hậu nên tài xế khó thấy người đi bộ phía sau.": "荷物がリアウインドーを完全に隠し、運転者から後ろの歩行者が見えにくい。",
  "Góc nhìn từ xe máy với hai gương hậu và một khung nhìn trên cao cho thấy ô tô xanh đang vượt từ phía sau.":
    "2つのミラーがあるバイクからの視点と、後ろから青い車が追い越してくるのを示す上からの小さな画面。",
  "Ô tô xanh đang vượt, hiện trong khung nhìn trên cao và nằm ngoài phần đường thấy trong gương xe máy.":
    "追い越す青い車は上からの画面に映り、バイクのミラーに見える道路の範囲の外にいる。",
  "Xe máy chở nhiều thùng giấy sát lề, ngay phía sau là một xe máy khác trong vòng đỏ.":
    "道路の端で多くの段ボール箱を運ぶバイク。すぐ後ろの赤い円の中に別のバイクがいる。",
  "Hàng buộc cao phía sau làm người lái khó thấy xe máy từ phía sau đi lên.": "後ろに高く縛った荷物のせいで、運転者には後ろから来るバイクが見えにくい。",
};
export default dict;
