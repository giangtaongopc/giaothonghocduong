// Từ điển Tình huống trên đường (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe lao ra từ hẻm khuất": "見えない路地から車が飛び出す",
  "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.":
    "朝早く、電動自転車で住宅街を走っています。右前に路地の入口があり、家の壁にさえぎられて中がまったく見えません。",
  "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?": "家の壁にかくれた路地の入口がもうすぐです。どうする？",
  "Xe lao ra từ hẻm": "路地から飛び出す車",
  "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.": "スピードを落とし、ブレーキに指をかけ、路地の入口をゆっくり通り、いつでも止まれるようにする。",
  "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra.":
    "正解！路地の中が見えないときは、車が飛び出してくると思っておこう。ゆっくり走っていたので、路地から車が飛び出してきても止まれました。",
  "Giữ tốc độ – em đang đi trên đường chính mà.": "スピードはそのまま――こちらは大通りだから。",
  "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh.":
    "路地の車が目の前に飛び出してきました――前もって見えなかったので、ブレーキが間に合いません。",
  "Nép sát lề phải cho an toàn rồi đi tiếp.": "安全のため道の右端にぴったり寄って進む。",
  "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em.": "右端に寄るほど路地の入口に近づきます――飛び出した車がまともにぶつかります。",
  "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.":
    "路地の入口や見えない門に近づいたら：スピードを落とし、ブレーキに指をかけ、止まる準備を。大通りだからと油断しない。",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "見通しが悪いときは、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại.":
    "道路が交わる所や狭い道では、よく見て、スピードを落とすか止まらなければならない。",
  "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).":
    "見通しの悪い交差点では、クラクションやライトの点滅で前もって知らせてもよい（資料のアドバイス）。",
  "Quả bóng lăn ra đường": "ボールが道路に転がってくる",
  "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.":
    "道の左側で、小さな子たちが家の前でボール遊びをしています。とつぜん、ボールが道のまん中に転がってきました。",
  "Quả bóng vừa lăn ra trước mặt em. Em làm gì?": "ボールが目の前に転がってきました。どうする？",
  "Em nhỏ chạy theo bóng": "ボールを追いかける小さな子",
  "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.":
    "すぐにブレーキをかけてスピードを落とし、止まる――ボールが転がってきたら、小さな子が追いかけてくる。",
  "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn.":
    "正解！ボールは前ぶれのサインです。止まれたので、小さな子は安全にボールを拾いに出てきました。",
  "Lách qua quả bóng rồi đi tiếp.": "ボールをよけて進む。",
  "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ.":
    "ボールをよけたとたん、小さな子が追いかけて飛び出し、まともにぶつかってしまいました。",
  "Bấm còi, giảm tốc một chút rồi đi tiếp.": "クラクションを鳴らし、少しスピードを落として進む。",
  "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn.":
    "小さな子はボールに夢中でクラクションが聞こえません――ほんのわずかの差ですれちがいました。ボールが転がってきたら、完全に止まらなければなりません。",
  "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.":
    "ボールが道に転がってきた、犬や猫が横切った、道の端に人が集まっている：すぐにスピードを落とし、止まる準備を。",
  "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "人の多い地域では、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại.": "道路に障害物があるときは、よく見て、スピードを落とすか止まらなければならない。",
  "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).":
    "道の端に人や子どもが集まっているときは急にスピードを上げない。道の右端から距離をとる（資料のアドバイス）。",
  "Ô tô đỗ chiếm làn": "車線をふさぐ駐車中の車",
  "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.":
    "朝ごはんの店の前に車が止まっていて、あなたの車線をほとんどふさいでいます。反対側からバイクが来ます。",
  "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?": "先へ進むには、対向車線にはみ出して車をよけなければなりません。どうする？",
  "Xe chiều ngược lại": "対向車",
  "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.":
    "スピードを落とし、車のうしろで止まり、左ウインカーを出し、対向車が通りすぎてから回りこむ。",
  "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua.":
    "正解！自分の前に障害物があるときは、対向車にゆずらなければなりません。数秒待って、道が空いてから回りこもう。",
  "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.": "早く行くため、すぐに対向車線に出て追いこす。",
  "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện.": "対向車線に出たちょうどそのとき、反対側のバイクが来て正面衝突。",
  "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.": "クラクションを鳴らし、相手が近づく前にスピードを上げて回りこむ。",
  "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm.":
    "相手の目の前をぎりぎりで回りこみ、相手は急ブレーキ。対向車線に出て先を争うのはとても危険です。",
  "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.":
    "前に止まった車が車線をふさいでいたら：止まって、ウインカーを出し、対向車を先に行かせてから回りこむ。",
  "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "前に障害物がある車は、前に障害物がない車に道をゆずらなければならない。",
  "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).":
    "障害物を回りこむ前に：ミラーを見て、左ウインカーを出し、対向車線に急ハンドルで入らない（資料のアドバイス）。",
  "Xe ngược chiều sát lề": "道の端を逆走するバイク",
  "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.":
    "あなたは道の右端寄りを走っています。前から、バイクがあなたの車線を逆走してきます。路地に入ろうと道の端に寄っています。",
  "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?": "逆走のバイクが道の端すれすれでこちらに向かってきます。どうする？",
  "Xe đi ngược chiều": "逆走のバイク",
  "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.": "スピードを落とし、車線のまん中寄りに移り、距離をとって相手を通す。",
  "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau.":
    "正解！まちがった走り方の相手に会ったら、スピードを落とし、道の端から離れる――安全にすれちがえました。正しくてもまちがっていても、ぶつかれば同じように痛いのです。",
  "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.": "そのまま右端に寄って進む――正しい向きに走っているのはこちらだから。",
  "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện.": "こちらは正しい向きでも、相手は道の端をまっすぐ向かってきて――正面衝突。",
  "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.": "クラクションで相手をよけさせ、自分は少しだけ左に寄る。",
  "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm.": "2台はすれすれですれちがいました――どちらかが少しふらつけば衝突です。",
  "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.":
    "道の右端にいつも目を配ろう。路地の入口の近くでは端に寄りすぎない。逆走の相手に会ったら：スピードを落とし、離れ、道を争わない。",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm.":
    "道路を使う人は、進む向きの右側を通行しなければならない――逆走は違反。",
  "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "逆走の車をよけるときは、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).":
    "道の右端をよく見る。カーブで路肩や歩道ぎりぎりに寄らない（資料のアドバイス）。",
  "Xe thồ ống nước dài": "長い水道管を積んだバイク",
  "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.":
    "6 m近い水道管の束を積んだバイクのうしろを走っています。道はせまく、左前に路地があります。",
  "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?": "水道管を積んだバイクが左ウインカーを出してスピードを落としました。どうする？",
  "Xe chở hàng dài rẽ trái": "長い荷物の車が左折",
  "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.": "スピードを落とし、うしろで距離をとり、路地に完全に入ってから進む。",
  "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi.":
    "正解！曲がるとき、長い荷物は道路全体をなぎはらうように動きます。うしろで待って、曲がり終えてから進みました。",
  "Tăng tốc vượt lên bên trái cho nhanh.": "早く行くため、スピードを上げて左から追いこす。",
  "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang.":
    "相手は左折中――左から追いこすと、横に振れる水道管の束にまっすぐ突っこみます。",
  "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.": "すぐうしろについて、曲がったらすぐ進む。",
  "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau.":
    "相手は曲がるために大きくスピードを落としました――うしろにはみ出た水道管の端にぶつかりそうになりました。",
  "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.":
    "かさばる荷物や長い荷物の車に会ったら：うしろで距離をとり、横をすりぬけず、曲がっているときは追いこさない。",
  "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái.": "前の車が左折の合図を出しているときや左折中は、左から追いこさない。",
  "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại.":
    "同じ向きに走る前の車が進路変更の合図を出したら、よく見て、スピードを落とすか止まらなければならない。",
  "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).":
    "せまい道で長い荷物を積んだ車に近づいたり、横をすりぬけたりしない。うしろで安全な距離をとる（資料のアドバイス）。",
  "Xe ép rác dừng thu gom": "ごみ収集車が止まって回収中",
  "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.":
    "ごみ収集車が止まって、あなたの車線のほとんどをふさいでいます。うしろの路面はもれた水でびしょぬれ。清掃員が車のまわりで作業しています。",
  "Em sắp vòng qua đuôi xe ép rác. Em làm gì?": "ごみ収集車のうしろを回りこもうとしています。どうする？",
  "Công nhân bước ra": "出てくる作業員",
  "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.":
    "遠くからスピードを落とし、ハンドルをしっかり持ち、止まってごみ収集車のまわりの人を確かめてから追いこす。",
  "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời.":
    "正解！ごみ収集車のうしろは見えにくい場所で、道もすべりやすい。スピードを落として離れて止まったので、作業員が出てくるのに間に合って気づけました。",
  "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.": "においをがまんしなくていいよう、ごみ収集車のうしろすれすれを急いで追いこす。",
  "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn.":
    "ごみ収集車のうしろを通りすぎるちょうどそのとき作業員が出てきました――よけきれず、しかもすべりやすい道でブレーキ。",
  "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.": "追いこすが少しゆっくり、クラクションで知らせる。",
  "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt.":
    "作業員はおどろいて下がり、あなたはすぐそばを通りすぎました――ぶつかりそうでした。完全に止まって確かめてから追いこさなければなりません。",
  "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.":
    "止まっているごみ収集車や公共サービスの車に会ったら：スピードを落とし、すべりやすい道でハンドルをしっかり持ち、追いこす前にまわりの人を確かめる。",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "道路に障害物があるときは、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn.":
    "道路の状態（ぬれてすべりやすい路面）に合ったスピードで走り、安全を確保しなければならない。",
  "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).":
    "もれた水ですべりやすい所で急ブレーキや急ハンドルをしない（資料のアドバイス）。",
  "Xe vừa trả con bỗng quay đầu": "子どもを降ろした車がとつぜんUターン",
  "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.":
    "ラッシュの時間、電動自転車で小学校の前を通ります。前で、保護者が校門の前の道の端に止まって子どもを降ろしたところです。",
  "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?": "保護者の車があなたのすぐ前の道の端に止まっています。どうする？",
  "Quay đầu đột ngột": "とつぜんのUターン",
  "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.": "スピードを落とし、前に止まっている車と距離をとり、止まる準備をする。",
  "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng.":
    "正解！送り迎えの時間の校門の近くでは、前の車がUターンしたり、ドアを開けたり、急に止まったりします。ゆっくり離れて走っていたので止まれました。",
  "Cứ đi tiếp – xe đó đang đứng yên mà.": "そのまま進む――あの車は止まっているから。",
  "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh.":
    "保護者の車がとつぜん左にUターンし、あなたの車線を横切りました――ブレーキが間に合いません。",
  "Bấm còi rồi lách sang trái vượt lên cho nhanh.": "クラクションを鳴らし、早く行くため左によけて追いこす。",
  "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp.":
    "左によけると、Uターン中の車の進路にまっすぐ入ります――2台はぎりぎりですれちがいました。クラクションでは相手を止められません。",
  "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.":
    "送り迎えの時間に校門の前を通るとき：ゆっくり走り、前に止まっている車と距離をとる――急にUターンするかもしれない。",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "学校のある地域では、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).":
    "車が多い所では、前の車と約3～5 mの距離をとる（資料のアドバイスで、法律の数字ではありません）。",
  "Cửa ô tô bật mở": "車のドアがいきなり開く",
  "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.":
    "保護者が子どもを降ろすため、車が校門の前の道の端に止まったところです。あなたは車のすぐ横を走っています。",
  "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?": "止まっている車の横を通りすぎようとしています。どうする？",
  "Cửa xe bật mở": "開くドア",
  "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).": "スピードを落とし、車体からドア1枚分以上（約1～1.2 m以上）離れて走る。",
  "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em.":
    "正解！車が止まった直後は、中の人がよくドアを開けます。ドア1枚分以上離れていたので、ドアが開いてもぶつかりません。",
  "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.": "早く行くため車のすぐ横を走る――もう止まっているから。",
  "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường.":
    "目の前でドアが開き、まともにぶつかりました。校門の前でとても多い事故です。",
  "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.": "少しだけ（50 cm）左に寄って進む。",
  "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc.":
    "50 cmでは足りません：ドアは1 m近く開くので、ドアの端をぎりぎりで通りすぎました。",
  "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.":
    "止まっている車の横を通るとき：スピードを落とし、ドア1枚分以上離れる――ドアはいつ開くかわからない。",
  "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu.":
    "車のドアを開ける人は、前・うしろ・ドアを開ける側を確かめ、安全なときだけ開けなければならない――不注意に開けると車の中の人の違反になる。",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại.": "学校のある地域では、よく見て、スピードを落とすか止まらなければならない。",
  "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.":
    "止まっている車とは横に少なくとも約1～1.2 mの距離をとる（資料のアドバイス）。うしろの窓から、中の人が降りようとしていないか見よう。",
  "Em bé lao ra từ khe hai ô tô": "2台の車のすきまから小さな子が飛び出す",
  "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.":
    "道の向こう側に2台の車がくっついて止まっていて、保護者が子どもを降ろしたところです。校門はあなたの右側にあります。",
  "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?":
    "小さな子が2台の車のすきまから走り出て、校門に向かって道をわたっています。どうする？",
  "Em bé chạy qua đường": "道をわたる小さな子",
  "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.": "すぐにブレーキでスピードを落とし、止まって小さな子がわたり終えるまで待ってから進む。",
  "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn.":
    "正解！学校の近くで子どもを見たら、止まる準備をしなければなりません。止まれたので、小さな子は安全にわたれました。",
  "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.": "クラクションを大きく鳴らしてスピードはそのまま――小さな子は聞こえて自分で止まるはず。",
  "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh.":
    "走っている小さな子はたいてい止まりません。あわててそのまま走ることもあります――ブレーキが間に合いません。",
  "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.": "小さな子があなたの車線に来る前に、スピードを上げて通りすぎる。",
  "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm.":
    "ぎりぎりで先に通りすぎました――小さな子がもう少し速く走っていたら衝突でした。子どもと道を争うのはとても危険です。",
  "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.":
    "「子どもに注意」の標識や、校門の近くに車が並んで止まっているのを見たら：ゆっくり走り、車と車のすきまに注意――子どもはいつ飛び出すかわかりません。",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường.":
    "7歳未満の子どもが道をわたるときは大人が付きそわなければならない――保護者は子どもをひとりで道にわたらせないこと。",
  "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.": "止まっている車のすきまに注意。クラクションはブレーキのかわりにはなりません。",
  "Đám đông che vạch qua đường": "人だかりで横断歩道が見えない",
  "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.":
    "校門の角に朝ごはんの屋台があり、買いに止まったたくさんのバイクが歩道と道の端をふさいでいます――右側の横断歩道の端が見えません。",
  "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?": "横断歩道に近づいていますが、右側がまったく見えません。どうする？",
  "Bạn nhỏ qua đường": "道をわたる子",
  "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.":
    "スピードをぐっと落とし、ブレーキに手をかけ、横断歩道の手前で止まる準備をする。",
  "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch.":
    "正解！見えないときは、だれかが出てくると思っておこう。ゆっくり走っていたので、横断歩道の手前で止まれました。",
  "Giữ tốc độ – vạch qua đường phía trước đang trống mà.": "スピードはそのまま――前の横断歩道はだれもいないから。",
  "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh.":
    "横断歩道に着いたちょうどそのとき、子どもがバイクのかげから出てきました――前もって見えなかったので、ブレーキが間に合いません。",
  "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.": "クラクションを長く鳴らし、スピードを上げて急いで横断歩道を通りすぎる。",
  "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe.":
    "出てきたばかりの子の目の前をすれすれで通りすぎました――ぶつかりそうでした。クラクションを鳴らしても、バイクのかげの人は見えません。",
  "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.":
    "横断歩道のまわりが見えないときは：スピードをぐっと落とし、ブレーキに手をかけ、止まる準備を。",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại.":
    "横断歩道のある所では、よく見て、スピードを落とすか止まらなければならない。",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại.": "見通しが悪いときは、よく見て、スピードを落とすか止まらなければならない。",
  "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).":
    "資料では、横断歩道の両側が見えないときは時速約20 km未満に落とすようすすめています（アドバイスで、法律の数字ではありません）。",
  "Bé làm rơi mũ bảo hiểm": "小さな子がヘルメットを落とす",
  "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.":
    "小さな子を学校に送るバイクのすぐうしろを走っています。うしろに乗った子は、ヘルメットを手に持ったまま、きょろきょろしています。",
  "Em đang bám khá sát sau xe chở bé. Em làm gì?": "子どもを乗せたバイクにかなり近づいて走っています。どうする？",
  "Mũ bảo hiểm rơi": "落ちたヘルメット",
  "Bé nhảy xuống nhặt mũ": "ヘルメットを拾いに飛び降りる子",
  "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.": "スピードを落とし、子どもを乗せた前のバイクとの距離を広げる。",
  "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp.":
    "正解！小さな子を乗せた車のうしろでは、距離を広くとらなければなりません。前のバイクが急ブレーキをかけ、子どもが飛び降りても、止まれました。",
  "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.": "早く行くため、スピードはそのまま、すぐうしろについて走る。",
  "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp.":
    "子どもがヘルメットを落としたので前のバイクが急ブレーキ、子どもはすぐうしろに飛び降りました――近すぎて止まれません。",
  "Lách sang trái vượt lên trước xe chở bé.": "左によけて、子どもを乗せたバイクを追いこす。",
  "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách.":
    "追いこしている最中、子どもがヘルメットを拾おうと左側に飛び降りました――ちょうどあなたの通り道です。",
  "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.":
    "小さな子を乗せた車のうしろでは：くっついて走らず、距離を広くとる――子どもが物を落として、とつぜん飛び降りて拾うかもしれない。",
  "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.":
    "前の車、特に小さな子を乗せた車にくっついて走らない。前の車が急に止まってもブレーキが間に合う距離をとる。",
  "Bảo vệ giơ biển dừng": "警備員が止まれの札をかかげる",
  "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.":
    "校門の前で、警備員さんが横断歩道のまん中に立って止まれの札をかかげ、小学生のグループを連れて道をわたっています。",
  "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?":
    "生徒たちはまだ道の半分までしか来ていません。あなたの車線は空いています。どうする？",
  "Đoàn học sinh qua đường": "道をわたる生徒たち",
  "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.":
    "スピードを落とし、警備員さんの合図どおり線の手前で止まり、全員がわたり終えるのを待つ。",
  "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn.":
    "正解！交通整理をしている人がいたら、その合図に従おう。線の手前で止まったので、全員が安全にわたれました。",
  "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.": "生徒たちがあなたの車線に来る前に、スピードを上げて線を通りすぎる。",
  "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được.":
    "先頭の子の目の前を走りぬけました――ぶつかりそうでした。小さな子は急に走り出すことがあり、予想できません。",
  "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.": "いつもどおり進む――警備員さんはほかの車に合図しているから。",
  "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu.": "生徒たちがちょうどあなたの車線に来ました――先頭の子にぶつかりました。",
  "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.":
    "校門の前で交通整理の人が止まれの札をかかげたら：線の手前で止まり、生徒たちが全員わたり終えるのを待つ。",
  "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "歩行者の列に会ったら、よく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại.":
    "横断歩道で歩行者がわたっているときは、スピードを落とすか止まらなければならない。",
  "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.":
    "遠くから見て、生徒をわたらせている警備員、地域の見守りの人、安全係の生徒の指示に従おう。",
  "Nhập vòng xoay – ai đi trước?": "ロータリーに入る――どちらが先？",
  "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.":
    "電動自転車で南からロータリーに来て、まっすぐ北へ行くつもりです。車が1台ロータリーの中を走っていて、あなたの左から来ます。",
  "Sắp tới chỗ nhập vào vòng xoay, em làm gì?": "ロータリーの入口がもうすぐです。どうする？",
  "Xe trong vòng xoay": "ロータリーの中の車",
  "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.":
    "スピードを落とし、ロータリーの中を走っている車（左から来る）にゆずってから入る。",
  "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào.":
    "正解！ロータリーでは、中を走っている車（あなたの左から来る）が先です。車が通りすぎてから入ろう。",
  "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.": "そのまま入る――こちらは小さいから、車がよけてくれる。",
  "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe.":
    "ロータリーの中の車は、入口であなたに気づいてよける時間がありません――車の横にまともにぶつかりました。",
  "Tăng tốc thật nhanh để vào trước ô tô.": "車より先に入ろうと、思いきりスピードを上げる。",
  "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước.":
    "先を争っても間に合いません：車はもう入口に来ていて、車の前にぶつかりました。ロータリーでは、左から来る車が先です。",
  "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.":
    "ロータリーに入るとき：左を見て、スピードを落とし、中を走っている車にゆずってから入る。",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "ロータリーの標識がある交差点では、左から来る車に道をゆずらなければならない。",
  "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.":
    "交差点に近づいたら、よく見てスピードを落とさなければならない（第22条）。向きを変えるときはウインカーを出す。",
  "Xe tải ôm cua – em ở đâu?": "トラックが曲がる――あなたはどこ？",
  "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.":
    "ロータリーの外側を走って、西へ出るところです。左にトラックがいて、北の出口から出ようとしています。",
  "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?": "トラックが北の出口から出ようと右ウインカーを出しました。どうする？",
  "Xe tải sắp ra": "出ようとするトラック",
  "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.": "スピードを落とし、トラックのうしろに下がり、ロータリーから出るのを待つ。",
  "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra.":
    "正解！トラックのうしろにいれば、運転手からミラーで見え、曲がって出るときに車体にまきこまれません。",
  "Cứ chạy song song bên hông xe tải.": "そのままトラックの横を並んで走る。",
  "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em.":
    "あなたはトラックの右側の死角にいます。トラックが右に曲がって出るとき、車体にまきこまれます。",
  "Tăng tốc vượt lên trước đầu xe tải.": "スピードを上げて、トラックの前に出る。",
  "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe.":
    "トラックが曲がって出るちょうどそのとき、鼻先のすぐ前に入ってしまいました――運転手には運転席のすぐ下にいるあなたが見えません。",
  "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.":
    "ロータリーの中では、大型車と並んだり追いこしたりしない。うしろに下がって、大型車を先に出させよう。",
  "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.":
    "大型車の死角をさけるコツ（交通警察のアドバイス）：トラックの横を長く並んで走らない、向きを変えるときに前に割りこまない。",
  "Xe làn trong bất ngờ cắt ra": "内側の車線の車がいきなり出てくる",
  "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.":
    "ロータリーの外側を走って、西へ進みます。内側の車線、あなたの左前にいる車が北の出口から出たがっています。",
  "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?":
    "左の車が遅れて右ウインカーを出し、あなたの車線に入ってきました。どうする？",
  "Ô tô làn trong": "内側車線の車",
  "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.": "スピードを落とし、車を先に出させる――こちらが正しい車線にいても。",
  "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái.":
    "正解！遅れて横切る車がまちがっていますが、ゆずってぶつからないのがいちばん安全です。左の車のウインカーと車の向きに注意しよう。",
  "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.": "スピードはそのまま――こちらが正しい車線、車が待つべきだ。",
  "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn.":
    "正しい車線にいても衝突：車が目の前を横切ってきました。ルールを守っているだけでは足りません――ゆずって事故をさけよう。",
  "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.": "クラクションで知らせ、アクセルを少しだけゆるめて進む。",
  "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp.":
    "少しゆるめるだけでは足りません――車はやはり目の前を横切ります。クラクションでは、向きを変えている車を止められません。",
  "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.":
    "ロータリーではいつも左の車に注意：右ウインカーを出し、車の前が外を向いた車は今から出てくる――先にゆずろう。",
  "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai.":
    "車線変更はとなりの車線だけ、前もって合図を出し、よく見て安全な距離を確保しなければならない――遅れて横切る車はまちがい。",
  "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).":
    "コツ：ロータリーから出るときは、出口の手前で右ウインカーを出し、少しずついちばん外側の車線に移る（アドバイスで、法律の条文ではありません）。",
  "Xe máy đi tắt ngược chiều": "近道で逆走するバイク",
  "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.":
    "南からロータリーに入ります。左は見ました――車はいません。でも、バイクが1台、ロータリーの端すれすれを近道で逆走してきます。",
  "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?": "逆走のバイクがこちらに向かってきます。どうする？",
  "Đi ngược chiều": "逆走",
  "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.": "すぐにスピードを落とし、右に寄り、そのバイクを通してから入る。",
  "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía.":
    "正解！相手がまちがっていますが、スピードを落としてゆずったので衝突をさけられました。ロータリーに入るときは両側を見よう。",
  "Cứ vào vòng xoay – em đã nhìn bên trái rồi.": "そのままロータリーに入る――左はもう見たから。",
  "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện.":
    "片側しか見ていませんでした。逆走のバイクが思いがけない方から来て――正面衝突。",
  "Bóp còi thật to rồi cứ đi tiếp.": "クラクションを大きく鳴らして進む。",
  "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường.":
    "クラクションだけでは足りません――逆走の人はスピードが出ていて、よけきれません。やはりスピードを落としてゆずらなければなりません。",
  "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.":
    "ロータリーに入るとき、左を見るだけでは足りません：右と中央の島の端も見よう――近道で逆走する人がいるかもしれません。",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai.":
    "道路を使う人は、進む向きの右側を、正しい車線で通行しなければならない――ロータリーを逆走するのはまちがい。",
  "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.": "身を守る運転のコツ：ほかの人がルールを守ってくれると思いこまない。",
  "Xe buýt tấp vào trạm ngay lối ra": "出口のすぐそばでバスが停留所に入る",
  "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.":
    "北の出口からロータリーを出たところです。左前にバスがいて、道の入口にバス停があります。",
  "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?":
    "バスが右ウインカーを出し、停留所に入ろうと右の道の端に寄ってきました。どうする？",
  "Xe buýt vào trạm": "停留所に入るバス",
  "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.": "スピードを落とし、うしろで止まり、バスを先に停留所に入らせる。",
  "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái.":
    "正解！遠くからバスの右ウインカーが見えたら、ゆずる準備を。バスが止まって客を乗せはじめたら、うしろを確かめてから左から追いこそう。",
  "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.": "スピードを上げて、右側のバスと道の端のあいだをすりぬける。",
  "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè.":
    "バスは道の端に寄ってきています――右のすきまがなくなり、バスと歩道のあいだにはさまれました。",
  "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.": "スピードはそのまま、バスが待ってくれる。",
  "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông.":
    "大きなバスは向きを変えるのがゆっくりで、右側に死角があります――運転手にはすぐ横にいるあなたが見えません。",
  "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.":
    "停留所の近くでバスが右ウインカーを出したら：スピードを落とし、バスを入らせる――右からすりぬけない。",
  "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại.":
    "客が乗り降りしている停留所では、運転する人はよく見て、スピードを落とすか止まらなければならない。",
  "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.": "大型車の右側の死角をさけるコツ。",
  "Xe phía trước phanh gấp giữa vòng xoay": "ロータリーのまん中で前の車が急ブレーキ",
  "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.":
    "ロータリーの中を走っていて、すぐ前にバイクがいます。その人は道に慣れていないようで、案内標識ばかり見ています。",
  "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?": "前のバイクが標識を見ようと、いきなり急ブレーキをかけました。どうする？",
  "Phanh gấp": "急ブレーキ",
  "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.": "前後のブレーキを均等にかけ、前の車のうしろでまっすぐのまま止まる。",
  "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước.":
    "正解！前もって距離をとっていたので、ブレーキが間に合いました。ロータリーでは前の車にくっついて走らない。",
  "Cứ đi, đợi gần sát mới phanh.": "そのまま進み、すぐ近くになってからブレーキ。",
  "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước.": "ブレーキが遅いと止まる距離が足りません――前の車のうしろにぶつかりました。",
  "Không phanh, lách sang trái vượt lên.": "ブレーキをかけず、左によけて追いこす。",
  "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm.":
    "前の車をぎりぎりで追いこしました――左にほかの車がいたら衝突でした。ロータリーの中でよけて追いこすのはとても危険です。",
  "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.":
    "ロータリーでは前の車と距離をとり、いつでもブレーキをかけられるように――道に慣れていない人はよく急ブレーキをかけます。",
  "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "道路が交わる所やカーブなどでは、運転する人はよく見て、スピードを落とすか止まって安全を確保しなければならない。",
  "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.": "コツ：ブレーキが間に合う距離をとり、前後のブレーキを均等にかける。",
  "Đèn chuyển vàng": "信号が黄色に変わる",
  "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.":
    "信号のある交差点へまっすぐ進んでいます。信号は青でしたが、停止線まで約20 mのところでとつぜん黄色に変わりました。",
  "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?": "信号が黄色に変わったばかりで、停止線まではまだ少しあります。どうする？",
  "Xe đề-pa sớm": "早く発進する車",
  "Giảm tốc, dừng lại trước vạch dừng.": "スピードを落とし、停止線の手前で止まる。",
  "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em.":
    "正解！黄色では線の手前で止まらなければなりません（もう線まで来ていれば別）。安全に止まれたので、横から早く発進した車にもぶつかりません。",
  "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.": "スピードはそのままで進む――黄色ならまだ行ける。",
  "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em.":
    "交差点のまん中に入ったときにはもう赤信号――横から早く発進した車が飛び出し、あなたの横にぶつかりました。",
  "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.": "赤になる前に通りぬけようとスピードを上げる。",
  "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn.":
    "発進したばかりの車の目の前を走りぬけました――ぶつかりそうでした。ふたりとも急いでいると事故になります。",
  "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.":
    "交差点に近づいたら：スピードを落とす。黄色なら線の手前で止まる準備を。信号待ちの車は、青になりきる前に発進しない。",
  "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp).":
    "黄色の信号では停止線の手前で止まらなければならない（線の上にいるか、もう越えていれば進んでよい）。",
  "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm.": "赤信号は進んではいけない――横の車が赤のうちに発進するのは違反。",
  "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.": "交差点に近づくときはいつもスピードを落とし、黄色になってもすぐ止まれるようにしよう。",
  "Đèn đỏ – rẽ phải luôn?": "赤信号――そのまま右折？",
  "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.":
    "交差点で右折したいです。あなたの方向の信号は赤で、ここには右折を認める補助標識も補助信号もありません。横の方向は青で、直進の車がとても速く走っています。",
  "Đèn đỏ, em muốn rẽ phải. Em làm gì?": "赤信号で、右折したいです。どうする？",
  "Xe đi thẳng đèn xanh": "青信号で直進する車",
  "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.": "線の手前で止まり、青になってから曲がる。",
  "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn.":
    "正解！右折を認める補助標識や補助信号がなければ、赤は進んではいけません――右折も同じです。待っていたので、横の車は安全に通れました。",
  "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.": "そのまま右折――右折なら信号を待たなくていい。",
  "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn.":
    "曲がって出たちょうどそのとき、（青信号で）直進する車が来て、車線に入るところであなたの横にぶつかりました。",
  "Rẽ chậm chậm, vừa đi vừa quan sát.": "ゆっくり曲がり、進みながら確かめる。",
  "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm.":
    "直進の車はよけなければならず、あなたのすぐそばを通りすぎました。赤信号では止まる――ゆっくり進むのではありません。",
  "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.":
    "赤は進んではいけません。右折も同じです――補助標識・補助信号で認められている場合は別ですが、そのときも直進の車にゆずらなければなりません。",
  "Tín hiệu đèn màu đỏ là cấm đi.": "赤信号は進んではいけない。",
  "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).":
    "赤で右折してよいのは補助標識・補助信号で認められているときだけ。そのときもスピードを落とし、直進の車の流れにゆずる（資料のアドバイス）。",
  "Nắp hố ga trồi lên": "もり上がったマンホールのふた",
  "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.":
    "ゆうべの雨で、大通りにはまだ水がたまっています。前のバイク車線のまん中に、高くもり上がったマンホールのふたがあり、まわりは水たまりです。",
  "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?": "前の、あなたの通り道にマンホールのふたがもり上がっています。どうする？",
  "Nắp hố ga trồi": "もり上がったマンホール",
  "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.":
    "遠くからゆっくりアクセルをゆるめ、ミラーを見て、ウインカーを出し、左に大きく寄ってマンホールから離れる。",
  "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt.":
    "正解！遠くから見えたら、ゆっくりアクセルをゆるめ、確かめて早めによけよう――ぬれた道で急ブレーキや急ハンドルはしない。",
  "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.": "スピードはそのまま、まっすぐ乗りこえる――マンホールのふたは低いから。",
  "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái.":
    "前輪が水たまりの中のもり上がったふたの端に乗り上げ、強くゆれて、タイヤがすべり、コントロールを失いました。",
  "Đi tới sát mới phanh gấp và đánh lái tránh.": "すぐ近くまで行ってから急ブレーキと急ハンドルでよける。",
  "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc.":
    "水たまりとすべりやすい金属のふたの上で急ブレーキと急ハンドル――車はふらつき、マンホールのすれすれを通りました。",
  "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.":
    "マンホール、みぞ、砂や油のあとを見たら：遠くからゆっくりアクセルをゆるめ、ハンドルをしっかり持ち、早めによける――その上で急ブレーキや急に車をかたむけない。",
  "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn.": "道路と天気の状態に合ったスピードで走り、安全を確保しなければならない。",
  "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).":
    "路面のペイントや金属のマンホールのふたの上で急ブレーキや急に車をかたむけることはさける（資料のアドバイス）。",
  "Nhóm bạn dàn hàng ngang": "横に並んで走る友だちグループ",
  "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.":
    "前で、電動自転車の3人が横に3列に並び、おしゃべりしながら走っていて、バイク車線をふさぎ、自動車車線にもはみ出しています。",
  "Nhóm bạn đi chậm, che hết làn. Em làm gì?": "グループはゆっくり走っていて、車線全体をふさいでいます。どうする？",
  "Bạn lạng trái không xi nhan": "ウインカーなしで左にふらつく子",
  "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.":
    "スピードを落とし、うしろで距離をとる。本当に十分なすきまがあるときだけ左から追いこす。",
  "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em.":
    "正解！横に並んで走るグループは、よく急に向きを変えます。距離をとっていたので、ひとりが左にふらついてもぶつかりません。",
  "Tăng ga vượt ngay bên trái nhóm bạn.": "スピードを上げて、すぐにグループの左から追いこす。",
  "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau.":
    "追いこしたちょうどそのとき、いちばん外側の子がウインカーなしで左にふらつき、2台がからまりました。",
  "Bấm còi liên tục rồi lách sát qua bên trái nhóm.": "クラクションを何度も鳴らし、グループの左すれすれをすりぬける。",
  "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa.":
    "その子はびっくりして左にふらつき、あなたはすぐそばを通りすぎました――ぶつかりそうでした。クラクションは遠くから軽く鳴らすだけにしよう。",
  "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.":
    "電動自転車では：1列で走り、横に並ばない。横に並んだグループに会ったら：距離をとり、遠くから軽くクラクション、十分なすきまがあるときだけ追いこす。",
  "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một.": "軽車両（電動自転車をふくむ）を運転する人は、1列で走らなければならない。",
  "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2).":
    "横に並んで走ってはいけない（第31条第2項により、自転車・電動自転車にも適用）。",
  "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).":
    "遠くから軽くクラクションで知らせ、十分なすきまがあるときだけ左から追いこす（資料のアドバイス）。",
  "Xe tải lớn vượt sát bên": "大型トラックがすぐ横を追いこす",
  "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.":
    "広い大通りで、あなたの前をゆっくりのバイクが走っています。うしろの左の自動車車線を、大型トラックがすごいスピードで近づいてきます。",
  "Xe phía trước đi chậm, em muốn vượt. Em làm gì?": "前の車が遅いので、追いこしたいです。どうする？",
  "Xe tải chạy nhanh": "スピードを出したトラック",
  "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.": "スピードを落として遅い車のうしろにつき、右側の車線を守り、ハンドルをしっかり持つ。",
  "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng.":
    "正解！右側の車線を守り、トラックから1.5 m以上離れていたので、トラックの風でふらつきませんでした。",
  "Lấn sang làn ô tô để vượt xe chậm cho nhanh.": "早く追いこそうと、自動車車線にはみ出す。",
  "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh.":
    "自動車車線に出たちょうどそのとき、トラックがうしろから迫ってきました――運転手はよけきれません。",
  "Đi sát vạch chia làn để lách qua xe chậm.": "車線の境目の線ぎりぎりを走って、遅い車の横をすりぬける。",
  "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo.":
    "トラックがほんの数十cmのところを通りすぎ、その風に押されて引っぱられ、ハンドルがゆれました。",
  "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.":
    "右側の車線を走る。大型車が横を速く通るときは：横の距離を広くとり、ハンドルをしっかり持ち、車線からはみ出さない。",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng.":
    "車線の線がある一方向の道路では、軽車両（電動自転車をふくむ）はいちばん右の車線を走らなければならない。",
  "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).":
    "大型車とは横に少なくとも約1.5 mの距離をとり、ハンドルをしっかり持つ（資料のアドバイス）。",
  "Ngược nắng sáng sớm": "朝早くの逆光",
  "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.":
    "朝6時40分、昇ってくる太陽に向かって走っています――日ざしがまっすぐ目に入り、信号の色や前の車のブレーキランプがとても見えにくいです。",
  "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?": "交差点に近づいていますが、まぶしくて信号がよく見えません。どうする？",
  "Xe phía trước phanh": "ブレーキをかける前の車",
  "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.": "遠くからスピードを落とし、前の車との距離を広げ、まわりの車の流れを見る。",
  "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp.":
    "正解！よく見えないときは、ゆっくり走って距離を広くとろう。前の車が黄色でブレーキをかけても、止まれました。",
  "Giữ tốc độ, nheo mắt cố nhìn màu đèn.": "スピードはそのまま、目を細めて信号の色を見ようとする。",
  "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng.":
    "まぶしくて前の車のブレーキランプが見えず、止まっていた車のうしろにまともにぶつかりました。",
  "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.": "前の車について行く――前が進めば進み、止まれば止まる。",
  "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay.":
    "前の車が急ブレーキ、あなたは遅れてブレーキ――前の車のうしろまで、ほんの手のひらほどで止まりました。",
  "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.":
    "逆光や霧のとき：遠くからスピードを落とし、距離を広げ、交差点のまわりの車の流れを見る――信号の色を当て推量しない。",
  "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "天気やそのほかの条件に合ったスピードで走り、安全を確保しなければならない。",
  "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).":
    "まぶしさを防ぐめがねやバイザーを使い、遠くから自分でスピードを落とす（資料のアドバイス）。",
  "Từ đường nhánh ra đường chính": "わき道から大通りへ",
  "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.":
    "わき道を走っていて、もうすぐ大通りに出て左折します。三差路の両方の角に家があって見えにくく、わき道の出口に標識があります。大通りには両方向から車が来ます。",
  "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?": "わき道の出口がもうすぐです。安全に左折するにはどうする？",
  "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.":
    "スピードを落とし、停止線の手前で完全に止まり、左を見て、右を見る――大通りの2台が通りすぎてから曲がる。",
  "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ.":
    "正解！わき道にいるので、大通りをどの方向から来る車にもゆずらなければなりません。線で止まり、両側を見て（角の家で見えにくい）、左のバイクと右の車が通りすぎてから曲がろう。",
  "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.": "止まって左を見て、バイクが通りすぎたらすぐ曲がる。",
  "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa.":
    "片側しか見ていません！左折では大通りの両方向を横切ります――右から来た車にぶつかりました。大通りに出るときは、左・右・もう一度左を見よう。",
  "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.":
    "止まらなくていい、ゆっくりにして曲がるだけ――大通りの車があなたに気づいてゆずってくれる。",
  "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường.":
    "大通りの車があなたにゆずる必要はありません――わき道から出るあなたがゆずる側です。角の家で見えず、左から速く来るバイクに気づかず、道のまん中で衝突しました。",
  "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.":
    "わき道から大通りに出るとき：線で止まり、両側を見て、大通りをどの方向から来る車にもゆずってから進む。",
  "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới.":
    "わき道から出る車は、大通りをどの方向から来る車にも道をゆずらなければならない。",
  'Biển ở đầu đường nhánh – R.122 "Dừng lại" hoặc W.208 "Giao nhau với đường ưu tiên" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.':
    "わき道の出口の標識――R.122「一時停止」かW.208「優先道路との交差」（QCVN 41:2024）――はどちらも、あなたが優先でない道にいることを示しています。見えにくい角では：線までゆっくり進み、左・右・左を見よう。",
  "Xe cứu thương hú còi phía sau": "うしろで救急車のサイレン",
  "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.":
    "大通りのバイク車線を走っています。前には、かさばる荷物を積んでとてもゆっくり走るバイク。うしろからサイレン：救急車が赤いランプを点滅させて左の車線を走ってきます。あなたのうしろにもう1台バイクがいます。",
  "Xe cứu thương đang tới gần phía sau. Em làm gì?": "救急車がうしろから近づいてきます。どうする？",
  "Tiếng còi hú phía sau": "うしろからサイレン",
  "Xe cứu thương làm nhiệm vụ": "出動中の救急車",
  "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.":
    "右ウインカーを出し、少しずつスピードを落とし、荷物を積んだバイクのうしろで道の右端に寄る――救急車を先に行かせる。",
  "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo.":
    "正解！優先車両の合図があったら、スピードを落とし、道の右端に寄って（または止まって）ゆずらなければなりません。うしろのバイクも合わせられるよう、少しずつスピードを落とそう。",
  "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.":
    "救急車が来る前に、スピードを上げて左の車線に出て、荷物のバイクを急いで追いこす。",
  "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em.":
    "優先車両が来ているときは追いこしてはいけません！救急車が猛スピードで来る車線にちょうど出てしまい、救急車はよけきれずにぶつかりました。",
  "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.": "急ブレーキで、車線のまん中でぴたっと止まってゆずる。",
  "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề.":
    "優先車両にゆずって止まるのは正しいけれど、ミラーを見ずに急に止まると、うしろのバイクがブレーキが間に合わず、ぶつかりそうになりました。少しずつスピードを落とし、右ウインカーを出し、道の端に寄ろう。",
  "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.":
    "サイレンが聞こえたり優先車両のランプが見えたら：少しずつスピードを落とし、道の右端に寄るか止まってゆずる。追いこさない、優先車両の車線に出ない。",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở.":
    "優先車両の合図があったら：スピードを落とし、道の右端に寄るか止まってゆずり、じゃまをしてはならない。",
  "Không được vượt xe khi gặp xe ưu tiên.": "優先車両に出会ったときは追いこしてはならない。",
  "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.":
    "大きくスピードを落とす前に、ミラーでうしろをちらっと確かめる。うしろの車が対応できるよう、少しずつスピードを落とそう。",
  "Đèn xanh – xe chữa cháy lao tới": "青信号――消防車が飛びこんでくる",
  "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.":
    "交差点をまっすぐ進みます。あなたの方向は青信号。左から、サイレンを鳴らし赤いランプを点滅させた消防車が、そちらの信号は赤なのに交差点に向かって走ってきます。となりの同じ向きの車はスピードを落としています。",
  "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?": "信号は青で、消防車が左から走ってきます。どうする？",
  "Tiếng còi hú từ bên trái": "左からサイレン",
  "Xe chữa cháy làm nhiệm vụ": "出動中の消防車",
  "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.":
    "スピードを落とし、停止線の手前で止まり、消防車を通してから進む――青信号でも。",
  "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy.":
    "正解！出動中の消防車は信号に関係なく進めます。優先車両の合図があったら、だれもがスピードを落とすか止まってゆずらなければなりません――青信号でも。",
  "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.": "青信号はこちらの権利――スピードはそのまま進む。",
  "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư.":
    "青信号だからといって、優先車両があなたにゆずるわけではありません。消防車はとても重く、止まりきれず、交差点のまん中でぶつかりました。",
  "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.": "クラクションを鳴らし、スピードを上げて消防車より先に交差点を通りぬける。",
  "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ.":
    "消防車はとても速くて重く、止まりきれません――スピードを上げても間に合わず、交差点のまん中でぶつかりました。優先車両と道を争うのはとても危険で、出動のじゃまにもなります。",
  "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.":
    "出動中の優先車両（消防車、救急車、警察など）は信号に関係なく進めます：サイレンや優先ランプに気づいたら、スピードを落とし、止まってゆずる――青信号でも。",
  "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông.": "優先車両は信号に関係なく進むことができる。",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường.":
    "優先車両の合図があったら：スピードを落とし、道の右端に寄るか止まってゆずる。",
  "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.":
    "交差点に来たら、青信号でも：まん中に入る前に、サイレンに耳をすまし、両側を見よう。",
  "Vượt xe ở khúc cua khuất": "見えないカーブで追いこす",
  "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.":
    "左への急なカーブに入ろうとしています。カーブの内側には塀があって見えません。前には、かさばる荷物を積んだ遅いバイク。センターラインは黄色の実線です。",
  "Xe chở hàng phía trước đi chậm quá. Em làm gì?": "前の荷物のバイクが遅すぎます。どうする？",
  "Xe chở hàng cồng kềnh": "かさばる荷物のバイク",
  "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.":
    "追いこさない。スピードを落とし、荷物のバイクのうしろで十分な距離をとって、カーブをぬけるまで走る。",
  "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo.":
    "正解！見通しの悪いカーブでは追いこしてはいけません。黄色の実線もはみ出し禁止です。距離をとっていたので、荷物のバイクがカーブでスピードを落としても、合わせて落とせました。",
  "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.": "スピードを上げて左の車線にはみ出し、カーブの前で荷物のバイクを追いこす。",
  "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh.":
    "カーブの内側は壁で見えず、対向車がわかりません。左の車線にいるときに車がカーブを回ってきて――正面から向き合い、よける場所がありません。",
  "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.": "荷物のバイクのすぐうしろについて、すきまができたらすぐ追いこす。",
  "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường.":
    "荷物のバイクがカーブでスピードを落とし、荷物がうしろにはみ出しています――近づきすぎていて、荷物にぶつかりそうになりました。荷物を積んだ車のうしろでは、いつもより距離をとろう。",
  "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.":
    "見えないカーブ、黄色の実線：追いこさない、スピードを落とす、前の車と距離をとる――とくにかさばる荷物の車とは。",
  "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế.": "見通しの悪いカーブでは追いこしてはならない。",
  'Biển W.201a "Chỗ ngoặt nguy hiểm" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.':
    "W.201a「危険なカーブ」（左）の標識がカーブを前もって知らせています：カーブに入る前にスピードを落とし、自分の車線を守ろう。",
  "Xe tải ôm cua rộng": "大回りでカーブを曲がるトラック",
  "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.":
    "左への急なカーブに入ろうとしています。カーブの内側の壁ごしに、大型トラックの屋根が向こうからかなり速く来るのが見えます。うしろにはバイクがいます。",
  "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?": "カーブに入ろうとしていて、大型トラックが向こうから来ます。どうする？",
  "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.": "スピードを落とし、道の右端に寄り、トラックにカーブを通らせる。",
  "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em.":
    "正解！反対向きの2台がすれちがうときは、スピードを落として右に寄ります。スピードを落とし右端に寄ったので、トラックはあなたにふれずにカーブを通りました。",
  "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.": "自分の車線だから、まん中をスピードそのままで走る――トラックがよけるべきだ。",
  "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải.":
    "自分の車線にいても、長いトラックはカーブを小さく曲がれず、車体があなたの車線に入ってきます。車線のまん中をスピードそのままで走れば、トラックの車体にまともにぶつかります。",
  "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.": "右端に寄るが、早くカーブをぬけるためスピードはそのまま。",
  "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe.":
    "右に寄るのは正しいけれど、スピードを落とさないと、トラックの車体がいちばんはみ出す所で出会ってしまい、荷台にこすりそうになりました。",
  "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.":
    "カーブで大型車と向かい合ったら：スピードを落とし右に寄る――長い車はいつも大回りし、こちらの車線まで使います。",
  "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "反対向きの2台がすれちがうとき：スピードを落とし、自分の進む向きの右側に寄る。",
  "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.":
    "長いトラックやバスがカーブを曲がるとき、車体は前輪よりずっと大きく外にふくらみます――カーブではセンターライン寄りを走らない。",
  "Đèn đỏ nháy ở đường ray": "踏切で赤いランプが点滅",
  "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.":
    "踏切（線路が道路をななめに横切っています）をわたろうとしています。赤いランプが点滅を始め、警報が鳴り、遮断機が下りようとしています。",
  "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?": "踏切の赤いランプが点滅し、警報が鳴っています。どうする？",
  "Tàu hoả": "列車",
  "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.":
    "スピードを落とし、停止線の手前、道の右側で止まる――列車が通りすぎ、遮断機が上がってから進む。",
  "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối.":
    "正解！赤いランプが点滅し警報が鳴ったら、線の手前で止まらなければなりません。列車はとても重く、急には止まれません――止まったので、まったく安全です。",
  "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.": "遮断機はまだ下りきっていない――急いでわたってしまう。",
  "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới.": "列車は思ったより早く来ました――線路のまん中にいるところに列車が迫ってきました。",
  "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.": "列車が来る前に、思いきりスピードを上げて線路をわたる。",
  "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi.":
    "列車のほんの少し手前で線路をわたりきりました――一瞬でも遅れたり、タイヤがレールにはさまったりしたら、もう逃げられません。",
  "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.":
    "踏切：赤いランプの点滅、警報、遮断機が下りてくるときは、線の手前で止まる。ななめの線路をわたるときは：スピードを落とし、レールにほぼ直角になるようハンドルを切る。",
  "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "赤いランプが点滅し、警報が鳴り、遮断機が動いているか閉まっているときは、自分の道の右側、停止線の手前で止まらなければならない。",
  "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại.":
    "道路と線路が同じ高さで交わる所では、よく見て、スピードを落とすか止まらなければならない。",
  "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).":
    "ななめの線路をわたるとき：スピードを落とし、タイヤがレールにほぼ直角になるようにする――はさまったりすべったりしないため（資料のアドバイス）。",
  "Cầu vượt cấm xe đạp điện": "電動自転車禁止の高架橋",
  "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.":
    "前は自動車専用の高架橋です（自転車・電動自転車禁止の標識あり）。バイクと電動自転車は右の側道を通らなければなりません。",
  "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?": "高架橋のふもとがもうすぐです。橋を通ったほうが近いです。どうする？",
  "Ô tô lên cầu": "高架橋をのぼる車",
  "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.": "禁止の標識に従い、右の側道に進む。",
  "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu.":
    "正解！禁止の標識があれば入らない。側道は安全で、高架橋をスピードを出してのぼる車と車線を争わなくてすみます。",
  "Chuyển sang làn trái để lên cầu cho gần.": "近いので、左の車線に移って高架橋をのぼる。",
  "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em.":
    "高架橋へのぼる車線は車が速く走る車線です――うしろの車が迫ってきて、よけきれません。",
  "Lên cầu nhưng đi sát mép phải cầu cho an toàn.": "高架橋をのぼるが、安全のため右端に寄って走る。",
  "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm.":
    "車が左すれすれを走りぬけ、右は手すり――逃げ場がありません。端に寄っても危険はなくなりません。",
  "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.":
    "高架橋や地下道の手前で、禁止の標識や車線の標識を遠くから確かめよう。電動自転車とバイクは案内どおり側道を通る。",
  "Biển báo cấm để biểu thị các điều cấm.": "禁止の標識は、禁止されていることを表す。",
  "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ.":
    "道路を使う人は、決められた車線・道路の部分を通行し、道路の標識や信号に従わなければならない。",
  "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.":
    "高架橋などの約50 m手前で車線や禁止の標識を確かめ、側道に入るのに間に合うようにしよう（資料のアドバイス）。場面の中の標識番号は説明のためのものです。",
  "Sắp trễ giờ – có nên len lỏi?": "遅刻しそう――すきまをすりぬける？",
  "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.":
    "6時55分、校門の前は車が少しずつしか進みません。授業に遅れそうで心配です。前のバイク2台のあいだにせまいすきまがあります。",
  "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?": "前の車の流れがゆっくりになり、2台のあいだにせまいすきまがあります。どうする？",
  "Xe bên cạnh nhích sang": "となりの車が寄ってくる",
  "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.": "落ち着いて、スピードを落とし、前の車のうしろに並んで進む。",
  "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai.":
    "正解！数秒遅れてもだいじょうぶ。ぶつかって転ぶほうが本当の遅刻です。列にそって距離をとって進んだので、だれにもぶつかりませんでした。",
  "Tăng ga lách vào khe giữa hai xe để lên trước.": "スピードを上げて2台のすきまに割りこみ、前に出る。",
  "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã.":
    "割りこんだちょうどそのとき、左の車が寄ってきて、ハンドルがからまり、2台とも倒れました。",
  "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.": "ゆっくりにするが、やはり2台のすきまに割りこむ。",
  "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn.":
    "せまいすきまが目の前で閉じ、急ブレーキ。ハンドルが友だちのバイクをかすめました。",
  "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.":
    "授業の時間ぎりぎりでも、列にそって距離をとろう――混んだ車のあいだをすりぬけると、ぶつかったり何台も倒れたりしやすいのです。",
  "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng.": "法律は、車のあいだをジグザグにすりぬける運転をきびしく禁止している。",
  "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.":
    "数分早く出発すれば急がなくてすみます。落ち着いて、順番に列にそって進もう。",
  "Rẽ trái vào cổng trường": "左折して校門へ",
  "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.":
    "北から来ています。校門は道の向こう側（あなたの左）です。反対側からバイクがまっすぐ向かってきます。",
  "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?": "左折して校門に入ろうとしています。対向の車の流れを横切ります。どうする？",
  "Xe đi thẳng": "直進する車",
  "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.": "左ウインカーを出したまま、スピードを落とし、止まって直進の車を通してから曲がる。",
  "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng.":
    "正解！対向の流れを横切って左折するときは、直進の車にゆずります。数秒待って、道が空いてから校門に入ろう。",
  "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.": "すぐに曲がる――相手はウインカーを見て止まってくれる。",
  "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm.":
    "ウインカーは知らせるだけで、先に行く権利ではありません。横切ったちょうどそのとき直進の車が来て、衝突。",
  "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.": "相手が来る前に、スピードを上げて急いで曲がる。",
  "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm.": "直進の車の前をぎりぎりで通りすぎました――少しでも遅ければ衝突でした。",
  "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.":
    "左折して校門に入るとき：早めにウインカーを出し、スピードを落とし、対向の直進車にゆずり、道が空いてから曲がる。",
  "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác.":
    "向きを変える前には、よく見て、スピードを落とし、曲がる合図を出さなければならない。安全で、ほかの人や車のじゃまにならないときだけ向きを変える。",
  "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).":
    "資料では、校門の約30 m手前からウインカーを出し、警備員や安全係の生徒の誘導に従うようすすめています（アドバイス）。",
  "Leo vỉa hè cho nhanh?": "早く行くため歩道に上がる？",
  "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.":
    "校門の前の道は大渋滞。何人かが自転車で歩道に上がり、校門までまっすぐ走っていきます。歩道には反対向きに歩いてくる生徒がいます。",
  "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?": "車の流れは止まっていて、右の歩道は空いています。どうする？",
  "Bạn đi bộ trên vỉa hè": "歩道を歩く生徒",
  "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.":
    "止まって前の車のうしろに並ぶ。校門に着いたら降りて、自転車を押して駐輪場に入る。",
  "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm.":
    "正解！歩道は歩く人のものです。並んで待ち、校門で降りて押して入ったので、だれもぶつかりませんでした。",
  "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.": "早く行くため、歩道に上がって校門までまっすぐ走る。",
  "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ.":
    "歩道を歩く人は、自転車が走ってくるとは思っていません――歩いている生徒にぶつかりました。",
  "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.": "歩道に上がるが、ゆっくり走り、クラクションで道をあけてもらう。",
  "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm.":
    "歩いている生徒は、あなたの自転車をよけるためにぴたっと止まらなければなりませんでした。ふたりのあいだは手のひらほど。歩道を自転車で走るのは、ゆっくりでもまちがいです。",
  "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.":
    "渋滞していても歩道に自転車で上がらない。校門に着いたら：降りて、自転車を押して駐輪場に入る。",
  "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33.":
    "自転車・原動機付き自転車（電動自転車をふくむ）を運転する人は、第33条第3項にあげられた行為をしてはならない。",
  "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác.":
    "…その中には：歩行者やほかの車のための道路の部分に乗り入れることがふくまれる。",
  "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.":
    "校門の境界線に来たら：降りて、モーターを切り、学校の決まりどおり押して駐輪場に入る。",
  "Khu dân cư, hẻm nhỏ": "住宅街・せまい路地",
  "Ngõ, hẻm, hàng quán ven đường": "小道・路地・道ばたの店",
  "Qua trường tiểu học": "小学校の前を通る",
  "Cổng trường, vạch qua đường giờ cao điểm": "校門・ラッシュ時の横断歩道",
  "Vòng xoay": "ロータリー",
  "Bùng binh nhiều làn, xe tải, xe buýt": "車線の多いロータリー・トラック・バス",
  "Ngã tư có đèn": "信号のある交差点",
  "Đại lộ, đèn tín hiệu, mặt đường xấu": "大通り・信号・悪い路面",
  "Ngã ba, khúc cua, xe ưu tiên": "三差路・カーブ・優先車両",
  "Biển báo, đường nhánh ra đường chính, khúc cua khuất, nhiều xe cùng lúc": "標識・わき道から大通りへ・見えないカーブ・一度にたくさんの車",
  "Cầu vượt, đường ray": "高架橋・線路",
  "Dốc cầu, đường gom, đường sắt cắt ngang": "橋の坂・側道・踏切",
  "Cổng trường": "校門",
  "Giờ vào lớp, rẽ vào cổng, nhà xe": "登校時刻・校門に曲がる・駐輪場",
  "Phụ lục B": "付録B",
  "Phụ lục C": "付録C",
  "Phụ lục D": "付録D",
  "Phụ lục E": "付録E",
  Em: "あなた",
  "An toàn": "安全",
  "Suýt va chạm": "ぶつかりそう",
  "Va chạm": "衝突",
  "Đã lưu vào tài khoản của em": "あなたのアカウントに保存しました",
  "<l>Đăng nhập</l> để lưu kết quả các tình huống em đã làm.": "<l>ログイン</l>すると、やった場面の結果を保存できます。",
  "Tài khoản chưa được lưu kết quả – <l>xem cần làm gì</l>.": "このアカウントではまだ結果を保存できません――<l>必要なことを見る</l>。",
  "Đang tải tình huống…": "場面を読みこみ中…",
  "Tình huống {n}": "場面{n}",
  "Xem tình huống": "場面を見る",
  "Quan sát kỹ…": "よく見て…",
  "thân xe chỉ cách {m} m": "車体の間はわずか{m} m",
  "Em chọn: {lua_chon}": "あなたの答え：{lua_chon}",
  "Đọc lời giải thích": "説明を読み上げる",
  "Ghi nhớ: {bai_hoc}": "覚えておこう：{bai_hoc}",
  "Xem lại": "見直す",
  "Chọn cách khác": "ほかの答えを選ぶ",
  "Tình huống tiếp": "次の場面",
  "Xem chuyện gì xảy ra…": "どうなるか見よう…",
  "Cảnh 3D tình huống: {ten}": "場面の3Dシーン：{ten}",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bảng bên cạnh.": "この端末では3Dを表示できません――となりのパネルで読んで選ぶことはできます。",
  "Thân xe chỉ cách {m} m": "車体の間はわずか{m} m",
  "Đọc giải thích để biết vì sao": "説明を読んで理由を知ろう",
  "Về danh sách tình huống": "場面の一覧へもどる",
  "Tình huống": "場面",
  "Nhìn từ trên cao": "上から見る",
  "Nhìn sau lưng xe em": "自分の自転車のうしろから見る",
  "Trên cao": "上から",
  "Sau lưng": "うしろから",
  "Biến thể số {n}": "バリエーション{n}番",
  "Tình huống gốc": "もとの場面",
  "Cảnh khác: máy dựng lại tình huống này với xe, tốc độ, vị trí khác": "別の場面：コンピューターがこの場面を、ちがう車・スピード・位置で作り直します",
  "Cảnh khác": "別の場面",
  "In mã QR tình huống này": "この場面のQRコードを印刷",
  "Biển báo trong cảnh": "場面の中の標識",
  "Biển số {so}": "標識{so}",
  "{nguon}, {phu_luc} (trang {trang}). Hình vẽ đơn giản hoá theo quy cách Điều 11, Bảng 1.":
    "{nguon}、{phu_luc}（{trang}ページ）。図は第11条・表1の規格にもとづいて簡略化しています。",
  "Căn cứ": "根拠",
  "{dieu}, {khoan} Luật 36/2024/QH15: {y}": "法律36/2024/QH15 {dieu}{khoan}：{y}",
  "Cảnh mô phỏng minh hoạ, tốc độ / khoảng cách là thông số trò chơi.": "場面は説明のためのシミュレーションで、スピードや距離はゲームの設定です。",
  "Tính minh bạch": "透明性",
  "Chọn tình huống": "場面を選ぶ",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bên cạnh.": "この端末では3Dを表示できません――となりで読んで選ぶことはできます。",
  "Mở toàn màn hình": "全画面で開く",
  "Học đường – Học từ đường": "学校の道――道から学ぶ",
  "Tình huống trên đường đến trường": "学校へ行く道での場面",
  "Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà.":
    "3Dの場面はそれぞれ約1分：見る――危ない瞬間に止まる――どうするか選ぶ――すぐに結果がわかる。先生は、学校のまわり（ロータリー、交差点、校門など）に合った場面のQRコードを印刷し、生徒が教室や家で読みとれるようにできます。",
  "Không dùng điện thoại khi đang đi trên đường": "道路を走っているときはスマホを使わない",
  "Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.":
    "コードの読みとりと場面の視聴は、教室や家、または安全に止まってからにしよう。運転中にスマホを持つと事故を起こしやすいです。",
  "Tình huống ngẫu nhiên": "ランダムな場面",
  "Máy dựng lại một tình huống với xe, tốc độ, vị trí, màu sắc khác – hàng nghìn cảnh không trùng, cùng bài học. Mỗi cảnh đều được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.":
    "コンピューターが、ちがう車・スピード・位置・色で場面を作り直します――同じ学びで、何千通りもの場面。どの場面もシミュレーションで確かめてあります：正しく選べば安全、まちがえれば危険。",
  "Chơi cảnh ngẫu nhiên": "ランダムな場面をプレイ",
  "Xe nào đi trước?": "どの車が先？",
  "Ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên – máy sinh nút giao mới và giải theo Luật 36/2024 + QCVN 41:2024, có lời giải từng bước kèm căn cứ.":
    "標識・信号・優先車両のある三差路、交差点、ロータリー――コンピューターが新しい交差点を作り、法律36/2024とQCVN 41:2024にもとづいて解き、根拠つきの手順で説明します。",
  "Luyện nhường đường": "ゆずり方を練習",
  "Em đã xử lý đúng {n}/{tong} tình huống. Làm lại những tình huống chưa có dấu ✓ nhé!":
    "{n}/{tong}の場面を正しく対応できました。✓のない場面をもう一度やってみよう！",
  "In mã QR cả chặng ({n})": "この区間のQRコードをまとめて印刷（{n}）",
  "Đã xử lý đúng": "正しく対応",
  "Chưa chọn đúng": "まだ正解していない",
  "Vào tình huống": "場面に入る",
  "Mã QR": "QRコード",
  "Sắp có": "近日公開",
  "Các chặng sắp có": "近日公開の区間",
  "Mã QR: {ten}": "QRコード：{ten}",
  "Quét ở lớp hoặc ở nhà – KHÔNG dùng điện thoại khi đang lái xe.": "教室か家で読みとろう――運転中はスマホを使わない。",
  "Chặng {ten}": "区間：{ten}",
  "Tất cả tình huống": "すべての場面",
  "In mã QR – {ten}": "QRコードを印刷――{ten}",
  "In ({n} thẻ)": "印刷（{n}枚）",
  "Dán ở lớp, bảng tin, nhà xe (chỗ học sinh đã dừng xe) – không dán ở nơi học sinh phải dừng giữa đường để quét.":
    "教室、掲示板、駐輪場（生徒がもう止まっている場所）にはろう――道の途中で止まらないと読みとれない場所にははらない。",
  "XE MÁY, XE ĐẠP ĐIỆN → ĐƯỜNG GOM": "バイク・電動自転車 → 側道",
  "TRƯỜNG TIỂU HỌC": "小学校",
  "TRƯỜNG THPT": "高等学校",
};
export default dict;
