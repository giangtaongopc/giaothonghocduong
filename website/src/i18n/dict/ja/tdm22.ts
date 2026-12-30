// Từ điển Thoát Điểm Mù – nhóm 22 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm.":
    "車が強い日ざしの外から暗いトンネルに入ります。運転者は一時的に、入口付近のゆっくり走る車や障害物を見分けにくくなります。",
  "Từ ngoài nắng gắt vào hầm tối, mắt người lái cần vài giây để quen. Trong lúc đó xe đang đi chậm hay vật cản ở đầu hầm gần như không nhìn thấy. Giảm tốc trước cửa hầm, bật đèn chiếu gần và giãn khoảng cách để bù cho mấy giây mắt chưa quen.":
    "強い日ざしの外から暗いトンネルに入ると、運転者の目が慣れるまで数秒かかります。その間、入口付近のゆっくり走る車や障害物はほとんど見えません。トンネルの前で減速し、ロービームをつけ、間隔をあけて、目が慣れない数秒を補います。",
  "Vào hầm tốc độ cao, không bật đèn chiếu gần.": "ロービームをつけず、速い速度でトンネルに入る。",
  "Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "合った速度に落とし、ロービームをつけ、間隔をあけ、トンネルに入るときの明るさの変化に慣れる。",
  "Trưa nắng gắt, bạn lái ô tô vào hầm với tốc độ ≈ 60 km/h và không bật đèn. Từ ngoài nắng nhìn vào, đầu hầm chỉ là một khoảng đen. Mắt chưa kịp quen thì đuôi chiếc xe tải chở nặng đang đi chậm đã hiện ra ngay trước mặt, phanh không kịp.":
    "日ざしの強い昼、あなたは≈ 60 km/hで車を運転し、ライトをつけずにトンネルに入る。日なたから見ると、入口はただの黒い空間だ。目が慣れる前に、ゆっくり走る重い荷物を積んだトラックの後部がすぐ目の前に現れ、ブレーキが間に合わない。",
  "Thấy biển “Đường hầm”, bạn giảm tốc và bật đèn chiếu gần từ trước cửa hầm. Vào hầm chậm lại, mắt có thêm mấy giây để quen với bóng tối, bạn nhận ra xe tải từ xa rồi đi phía sau, giữ khoảng cách.":
    "「トンネル」の標識を見たあなたは、入口の前で減速し、ロービームをつける。ゆっくり入るので目が暗さに慣れる時間が数秒増え、遠くからトラックに気づき、間隔をとって後ろを走る。",
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm. Cơ chế nguy hiểm là khả năng thích nghi ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào hầm tốc độ cao, không bật đèn chiếu gần. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が強い日ざしの外から暗いトンネルに入ります。運転者は一時的に、入口付近のゆっくり走る車や障害物を見分けにくくなります。危険の仕組みは明るさの変化に目が慣れる力です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「ロービームをつけず、速い速度でトンネルに入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô đi từ ngoài nắng vào hầm, vật cản và xe đi chậm khó thấy.": "日なたからトンネルに入る車、見えにくい障害物とゆっくり走る車。",
  "Cửa hầm đường bộ có vùng chuyển tiếp sáng tối rõ rệt.": "明暗の変化がはっきりした道路トンネルの入口。",
  "Ô tô vào hầm; xe phía trước đi chậm; tường và đèn hầm.": "トンネルに入る車、前のゆっくり走る車、トンネルの壁とライト。",
  "Giả định: Trung bình, xe có xu hướng dồn khi vào cửa hầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。トンネルの入口で車が詰まりやすくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.240 đường hầm khi có bố trí, biển giới hạn tốc độ và khoảng cách.":
    "合いそうな標識：設けられていればトンネルの標識W.240、速度と車間距離の標識。",
  "Mắt mất thời gian thích nghi vùng tối; bật đèn phù hợp, giảm tốc trước cửa hầm, giữ khoảng cách an toàn. Phương án an toàn đề xuất: Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "目は暗い場所に慣れる時間が必要です。合うライトをつけ、入口の前で減速し、安全な間隔をとります。提案する安全な方法：合った速度に落とし、ロービームをつけ、間隔をあけ、トンネルに入るときの明るさの変化に慣れる。",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm.":
    "トンネルを出るとき、外の強い光で運転者がまぶしくなり、出口付近の人や車を見つけにくくなります。",
  "Ra khỏi hầm, ánh sáng ngoài trời đột ngột làm người lái bị chói. Người hoặc xe ngay ở cửa hầm bị luồng sáng đó che mất. Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, chỉ tăng tốc khi mắt đã nhìn rõ.":
    "トンネルを出ると、急な外の光が運転者をまぶしくします。出口にいる人や車がその光に隠れます。出口の前で減速し、正しい車線と間隔を守り、目がはっきり見えてから加速します。",
  "Rời hầm với tốc độ cao khi mắt bị chói.": "目がまぶしいまま、速い速度でトンネルを出る。",
  "Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "出口の前で減速し、正しい車線と間隔を守り、光の状態に合わせて確認してから加速する。",
  "Sắp ra khỏi hầm, ánh nắng ở cửa hầm hắt thẳng vào mắt nhưng bạn vẫn giữ ≈ 54 km/h. Phía ngoài, hàng xe chờ đèn đỏ đã kéo dài về gần cửa hầm, chìm trong quầng sáng. Khi bạn nhận ra ô tô cuối hàng thì đã quá gần.":
    "トンネルを出る前、出口の日ざしがまっすぐ目に入るが、あなたは≈ 54 km/hのまま。外では赤信号の列が出口の近くまで伸び、光の中に隠れている。列の最後の車に気づいたときには、もう近すぎる。",
  "Còn trong hầm, bạn đã giảm tốc, hạ tấm chắn nắng và giữ đúng làn. Ra tới cửa hầm, tốc độ chỉ ≈ 29 km/h nên bạn kịp nhìn ra hàng xe chờ đèn đỏ, dừng lại phía sau. Đèn xanh, mắt đã nhìn rõ, bạn mới tăng tốc dần.":
    "トンネルの中で、あなたはもう減速し、サンバイザーを下げ、正しい車線を守る。出口では≈ 29 km/hなので、赤信号の列に間に合って気づき、後ろで止まる。青になって目がはっきり見えてから、少しずつ加速する。",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm. Cơ chế nguy hiểm là lóa sáng cửa hầm: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rời hầm với tốc độ cao khi mắt bị chói. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トンネルを出るとき、外の強い光で運転者がまぶしくなり、出口付近の人や車を見つけにくくなります。危険の仕組みはトンネル出入口のまぶしさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「目がまぶしいまま、速い速度でトンネルを出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô ra khỏi hầm bị chói mạnh, xe phía trước có thể bị chìm trong vùng sáng.": "トンネルを出て強くまぶしい車。前の車が明るい所に隠れることがあります。",
  "Cửa ra hầm hướng về phía mặt trời hoặc trời nắng gắt.": "太陽の方向や強い日なたに向いたトンネルの出口。",
  "Ô tô ra hầm; xe máy/ô tô phía trước nếu loại hầm cho phép; vách hầm.": "トンネルを出る車、トンネルの種類が許すなら前のバイクや車、トンネルの壁。",
  "Giả định: Trung bình, thường xe chạy liên tục nên không có thời gian điều chỉnh mắt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車がふつうは続くので、目を慣らす時間がありません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển tốc độ, biển đường hầm W.240 theo tuyến; không cần biển nắng riêng.":
    "合いそうな標識：道に応じて速度の標識とトンネルの標識W.240。まぶしさ専用の標識は要りません。",
  "Từ tối ra sáng gây lóa tạm thời, khác BM106 vào tối; giữ tốc độ kiểm soát trước khi ra và tránh phanh/đánh lái bất ngờ. Phương án an toàn đề xuất: Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "暗い所から明るい所へ出ると一時的にまぶしく、暗い所に入るBM106とは違います。出口の前で速度を抑え、急ブレーキや急ハンドルを避けます。提案する安全な方法：出口の前で減速し、正しい車線と間隔を守り、光の状態に合わせて確認してから加速する。",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn.":
    "故障したバイクや車がトンネル内に止まり、前を走る大型車が止まった車を後ろの人から隠すので、気づける距離が短くなります。",
  "Xe lớn chạy phía trước che chiếc xe hỏng đang dừng trong hầm. Khi xe lớn tránh sang làn khác, xe hỏng hiện ra rất gần với người đi sau. Giảm tốc và giữ khoảng cách đủ dừng; nếu mình là xe gặp sự cố thì bật cảnh báo và báo đơn vị quản lý hầm.":
    "前の大型車が、トンネル内に止まる故障車を隠します。大型車が別の車線へよけると、後ろの人のすぐ近くに故障車が現れます。減速し、止まれる間隔をとります。自分の車が故障したときは、警告灯をつけてトンネル管理者に知らせます。",
  "Xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm.": "大型車が故障車を隠すトンネルで、後ろの車が速く走り続ける。",
  "Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "減速し、間隔をとり、止まる用意をする。自分の車が故障したら警告灯をつけ、規定どおりトンネル管理者に知らせる。",
  "Trong hầm, bạn chạy ≈ 58 km/h và bám sát sau một xe tải. Phía trước có ô tô chết máy, đã bật đèn khẩn cấp và đặt biển báo, nhưng thùng xe tải che kín nên bạn không hề biết. Xe tải lách sang làn trái, chiếc xe hỏng hiện ra ngay trước mặt. Làn trái đang có xe, bạn phanh không kịp.":
    "トンネルで、あなたは≈ 58 km/hでトラックのすぐ後ろにつく。前ではエンジンの止まった車がハザードランプをつけ警告板も置いているが、荷台が完全に隠し、あなたはまったく気づかない。トラックが左の車線へよけ、故障車がすぐ目の前に現れる。左の車線には車がいて、ブレーキが間に合わない。",
  "Đi sau xe tải trong hầm, bạn giảm tốc để giãn khoảng cách. Xe tải vừa chuyển làn, bạn thấy đèn khẩn cấp và biển cảnh báo từ xa, dừng hẳn trước biển. Chờ xe ở làn trái đi qua hết, bạn nhìn gương, bật xi nhan trái rồi mới chạy chậm vòng qua.":
    "トンネルでトラックの後ろを走るあなたは、減速して間隔をあける。トラックが車線を変えるとすぐ、遠くからハザードランプと警告板が見え、板の前で完全に止まる。左の車線の車が全部通り過ぎてから、ミラーを見て左のウインカーを出し、ゆっくりよけて通る。",
  "Điều 26 khoản 2 là việc người lái xe hỏng phải làm: đưa xe vào vị trí dừng khẩn cấp; nếu không di chuyển được thì bật đèn khẩn cấp, đặt biển hoặc đèn cảnh báo phía sau xe và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý hầm.":
    "第26条第2項は、故障車の運転者がすることです。車を非常停車の場所へ移します。移せなければハザードランプをつけ、後ろに警告板か警告灯を置き、すぐに交通警察かトンネル管理機関に知らせます。",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "故障したバイクや車がトンネル内に止まり、前を走る大型車が止まった車を後ろの人から隠すので、気づける距離が短くなります。危険の仕組みは道路トンネル内での見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「大型車が故障車を隠すトンネルで、後ろの車が速く走り続ける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô gặp phương tiện hỏng trong hầm bị xe tải đi trước chắn.": "トンネルで故障車に出会う車。前のトラックが遮っています。",
  "Đoạn hầm đường bộ có một hoặc nhiều làn cùng chiều, không gian né hạn chế.": "同じ方向に1つ以上の車線がある道路トンネルで、よける場所は限られます。",
  "Xe tải đi phía trước; ô tô người chơi; ô tô bị hỏng dừng phía trước.": "前を走るトラック、プレーヤーの車、さらに前に止まった故障車。",
  "Giả định: Trung bình, tốc độ trong hầm tạo quãng phanh cần thiết. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。トンネル内の速度によって必要なブレーキ距離が決まります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.240 và biển tốc độ trong hầm; tín hiệu làn và cảnh báo sự cố nếu có.":
    "合いそうな標識：トンネル内のW.240と速度の標識、あれば車線の信号と故障の警告。",
  "Xe tải che xe dừng, môi trường hầm hạn chế đường thoát; phải duy trì khoảng cách nhìn đủ mặt đường, tuân thủ điều khiển hầm. Phương án an toàn đề xuất: Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "トラックが止まった車を隠し、トンネルではよける場所が限られます。路面が十分見える間隔を保ち、トンネルの交通制御に従います。提案する安全な方法：減速し、間隔をとり、止まる用意をする。自分の車が故障したら警告灯をつけ、規定どおりトンネル管理者に知らせる。",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong.":
    "続くカーブで、トンネルの壁が見る角度を遮ります。来る車は、カーブを過ぎてから前のゆっくりした車や止まった車に気づきます。",
  "Vách hầm ở đoạn cong che xe đang đi chậm hay dừng phía trước. Người lái chỉ thấy xe đó sau khi qua khúc cong, lúc quãng phanh còn rất ngắn. Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng và không vượt trong hầm.":
    "カーブの壁が、前でゆっくり走る車や止まった車を隠します。運転者がそれに気づくのはカーブを過ぎたあとで、ブレーキ距離はもうとても短くなっています。見える範囲と速度標識に合わせてゆっくり走り、止まれる間隔をとり、トンネル内で追い越さないこと。",
  "Ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng.": "トンネルのカーブを速く回り、止まった車の前で急ブレーキをかける。",
  "Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "見える範囲と速度標識に合わせてゆっくり走り、止まれる間隔をとり、トンネル内で追い越さない。",
  "Biển trong hầm ghi tốc độ tối đa 50 km/h nhưng bạn vẫn ôm cua ≈ 65 km/h. Vách hầm phía trong khúc cong che kín đoạn đường phía trước. Qua khúc cong, bạn mới thấy dòng xe đang ùn, dừng ở cả hai làn. Bạn phanh gấp nhưng không còn đủ chỗ.":
    "トンネルの標識は最高速度50 km/hなのに、あなたは≈ 65 km/hでカーブを回る。カーブの内側の壁が前の道を完全に隠している。カーブを過ぎて初めて、両方の車線で車が詰まって止まっているのに気づく。急ブレーキをかけるが、もう場所が足りない。",
  "Thấy biển tốc độ và khúc cong, bạn giảm còn ≈ 36 km/h, giữ đúng làn, không vượt. Đi chậm vừa với quãng nhìn thấy được, bạn nhận ra dòng xe đang dừng và còn đủ chỗ phanh nhẹ. Khi dòng xe nhích đi, bạn đi theo và giữ khoảng cách.":
    "速度標識とカーブを見たあなたは≈ 36 km/hに落とし、正しい車線を守り、追い越さない。見える距離に合ったゆっくりした速度なので、止まった車の列に気づき、軽くブレーキをかける場所も十分ある。列が進むと、間隔をとってついて行く。",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "続くカーブで、トンネルの壁が見る角度を遮ります。来る車は、カーブを過ぎてから前のゆっくりした車や止まった車に気づきます。危険の仕組みは道路トンネル内での見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「トンネルのカーブを速く回り、止まった車の前で急ブレーキをかける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô đi qua đoạn hầm cong không thấy xe dừng sau góc.": "曲がったトンネル区間を走る車。角の先の止まった車が見えません。",
  "Hầm có đường cong, vách bê tông che đường nhìn dọc làn.": "カーブするトンネルで、コンクリートの壁が車線に沿った視界を遮ります。",
  "Ô tô người chơi; xe phía trước dừng/đi chậm; vách hầm chắn.": "プレーヤーの車、前の止まった車やゆっくり走る車、遮るトンネルの壁。",
  "Giả định: Thấp đến trung bình; nguy cơ không phụ thuộc đông vì tầm nhìn hình học cố định. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ないから中くらい。形によって視界が決まるので、危険は車の多さによりません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.240, biển tốc độ và biển/cảnh báo điện tử nếu hệ thống có.": "合いそうな標識：W.240、速度の標識、設備があれば電光の標識や警告。",
  "Vách hầm che tầm nhìn tự nhiên, không phải xe lớn; tốc độ phải phù hợp với khoảng cách nhìn thấy được trong đường cong. Phương án an toàn đề xuất: Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "視界を遮るのは大型車ではなくトンネルの壁です。カーブで見える距離に速度を合わせます。提案する安全な方法：見える範囲と速度標識に合わせてゆっくり走り、止まれる間隔をとり、トンネル内で追い越さない。",
  "Trong hầm đường bộ, ô tô xanh không bật đèn đang tới gần đuôi xe tải chở nặng chạy chậm cùng làn.":
    "道路トンネルで、ライトをつけない青い車が、同じ車線をゆっくり走る重い荷物のトラックの後ろに近づいている。",
  "Vừa từ nắng vào hầm, mắt chưa quen tối thì xe tải chạy chậm đã ở ngay trước.":
    "日なたからトンネルに入ったばかりで、目が暗さに慣れないうちに、ゆっくり走るトラックがもうすぐ前にいる。",
  "Ô tô xanh vừa ra khỏi cửa hầm, phía trước là hàng ô tô đang dừng chờ đèn đỏ ở ngã tư.":
    "青い車がトンネルを出たばかりで、前の十字路では車の列が赤信号で止まっている。",
  "Ra khỏi hầm bị chói nắng, hàng xe chờ đèn đỏ đã kéo về gần cửa hầm.": "トンネルを出て日ざしがまぶしく、赤信号の列が出口の近くまで伸びている。",
  "Trong hầm, xe tải vừa lách sang làn trái, trước ô tô xanh lộ ra ô tô vàng bị hỏng, cọc tiêu và biển cảnh báo.":
    "トンネル内でトラックが左の車線へよけたばかりで、青い車の前に故障した黄色い車、標柱、警告板が現れる。",
  "Xe tải lách ra, ô tô xanh bám sát phía sau mới thấy xe hỏng nằm giữa làn.": "トラックがよけて初めて、すぐ後ろの青い車に車線の真ん中の故障車が見える。",
  "Ô tô xanh ôm khúc cong trong hầm, phía trước ô tô và xe tải đang dừng kín cả hai làn.":
    "青い車がトンネルのカーブを回り、前では車とトラックが両方の車線をふさいで止まっている。",
  "Vách hầm cong che mất dòng xe đang ùn lại phía trước.": "カーブしたトンネルの壁が、前で詰まった車の流れを隠している。",
};
export default dict;
