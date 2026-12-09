// Từ điển Góc nhìn đa tình huống (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Rẽ phải ở ngã tư – xe đạp sát bên phải": "交差点で右折――右側すぐ横に自転車",
  "Rẽ phải": "右折",
  "Xe tải chờ đèn đỏ để rẽ phải. Bạn đi xe đạp chạy lên sát bên phải rồi dừng – vừa thấy trong gương, giờ ở đâu?":
    "トラックが右折しようと赤信号で待っています。自転車の子が右側すぐ横まで来て止まりました。さっきミラーに映っていたのに、今どこ？",
  "Xe tải của bạn đang chờ đèn đỏ, bật xi nhan phải. Theo dõi kính chắn gió và cả 3 gương, chạm vào người đi đường bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "あなたのトラックは右ウインカーを出して赤信号で待っています。フロントガラスと3つのミラーを見て、見えた人をタップ。青信号になったら、いつ曲がるか自分で決めよう。",
  "Cho xe rẽ phải": "右折する",
  "Bạn đi xe đạp": "自転車の子",
  "Xe máy phía sau": "うしろのバイク",
  rẽ: "曲がっています",
  "Bạn đi xe đạp dừng chéo ngay trước góc phải đầu xe: thấp dưới mép kính, táp-lô và cột kính phải che, gương không với tới. Lúc chạy lên thì hiện trong gương – dừng lại là biến mất.":
    "自転車の子は車の右前の角のすぐ前に斜めに止まりました。窓の縁より低く、ダッシュボードと右の柱にかくれ、ミラーも届きません。走ってくるときはミラーに映り、止まると消えてしまいます。",
  "Xe máy dừng sau, lệch phải: thấy được trong gương phải.": "バイクはうしろ右寄りに止まっています：右ミラーで見えます。",
  "Đi xe đạp, xe máy: đừng dừng sát bên phải xe lớn đang bật xi nhan phải – dừng lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "自転車やバイクでは、右ウインカーを出している大型車の右側すぐ横に止まらない。うしろに下がって、運転手のミラーが見える場所で止まろう。",
  "Người đi đường hiện trong gương lúc chạy lên, rồi “biến mất” khi dừng chéo ngay trước góc phải đầu xe. Rẽ phải phải chờ họ đi qua hết.":
    "走ってくるときはミラーに映った人が、右前の角のすぐ前に斜めに止まると「消えて」しまいます。右折は、その人が通りすぎるまで待とう。",
  "Lùi xe sát lề – em nhỏ sau đuôi xe": "道の端でバック――うしろに小さな子",
  "Lùi xe": "バック",
  "Xe tải đỗ sát lề cần lùi 9 m. Em nhỏ chạy ra nhặt đồ ngay sau đuôi xe – chỗ không gương nào thấy.":
    "道の端に止めたトラックが9 mバックします。小さな子がすぐうしろに落とし物を拾いに走ってきました――どのミラーにも映らない場所です。",
  "Xe tải của bạn đỗ sát lề, cần lùi lại khoảng 9 m. Theo dõi gương, chạm vào người đi đường bạn thấy. Bạn có thể xuống xe kiểm tra phía sau trước khi lùi.":
    "あなたのトラックは道の端に止まっていて、約9 mバックします。ミラーを見て、見えた人をタップ。バックの前に車を降りてうしろを確かめることもできます。",
  "Bắt đầu lùi": "バックを始める",
  "Em nhỏ đi bộ": "歩いている小さな子",
  "Xe máy chạy qua": "通りすぎるバイク",
  lùi: "バックしています",
  "Em nhỏ cúi nhặt đồ ngay sau đuôi thùng: thân xe che kín, không gương nào thấy. Em thấp nên càng khuất.":
    "小さな子は荷台のすぐうしろでかがんで拾っています。車体に完全にかくれ、どのミラーにも映りません。背が低いので、なおさら見えません。",
  "Xe máy chạy ở làn bên trái: thấy được trong gương trái rồi qua kính chắn gió, sau đó dừng chờ đèn đỏ ở ngã tư phía trước.":
    "バイクは左の車線を走ります：左ミラー、次にフロントガラスで見え、そのあと前の交差点で赤信号待ちをします。",
  "Thấy xe lớn đang lùi (đèn lùi, còi báo lùi): tránh xa phía sau đuôi xe – tài xế không thể thấy em ở đó.":
    "大型車がバックしているとき（バックランプ、ピーピー音）：うしろから離れよう。そこにいると運転手には見えません。",
  "Ngay sau đuôi xe là chỗ không gương nào thấy – trước khi lùi phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.":
    "車のすぐうしろはどのミラーにも映りません。バックの前に車を降りて確かめるか、だれかに誘導してもらおう。",
  "Xe buýt rời trạm – bạn học sinh băng qua trước đầu xe": "バスが発車――生徒が前を横切る",
  "Xe buýt": "バス",
  "Xe buýt đón trả học sinh xong, chuẩn bị ra làn. Một bạn vòng lên trước đầu xe để qua đường – rồi đứng ở đâu?":
    "バスが生徒の乗り降りを終えて、車線に出ようとしています。ひとりの生徒が前を回って道をわたろうとしました――そのあとどこに立っている？",
  "Bạn lái xe buýt vừa đón trả học sinh ở trạm, bật xi nhan trái để ra làn. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Tự quyết định lúc nào cho xe ra làn.":
    "あなたが運転するバスは停留所で生徒の乗り降りを終え、左ウインカーを出して車線に出ようとしています。フロントガラスとミラーを見て、見えた人をタップ。いつ出るか自分で決めよう。",
  "Cho xe ra làn": "車線に出る",
  "Bạn học sinh vừa xuống xe": "降りたばかりの生徒",
  "Xe máy làn bên trái": "左車線のバイク",
  "Xe máy chiều ngược lại": "対向車線のバイク",
  "ra làn": "車線に出ています",
  "Bạn đứng chờ xe chiều ngược lại ở giữa làn bên trái, cách mũi xe khoảng 4,5 m – đúng dải bị cột kính trái che. Lúc đi ngang trước đầu xe thì thấy rõ, đứng lại là “biến mất”.":
    "生徒は左車線のまん中で対向車を待っています。鼻先から約4.5 m、ちょうど左の窓の柱にかくれる帯の中です。前を横切るときはよく見えたのに、立ち止まると「消えて」しまいます。",
  "Xe máy chạy ở làn bên trái: thấy trong gương trái rồi qua kính chắn gió.": "バイクは左の車線を走ります：左ミラー、次にフロントガラスで見えます。",
  "Xe máy chiều ngược lại: thấy qua kính chắn gió.": "対向車線のバイク：フロントガラスで見えます。",
  "Xuống xe buýt: đợi xe chạy đi hẳn rồi mới qua đường, đi ở chỗ có vạch – không vòng lên trước đầu xe, không đứng chờ giữa làn.":
    "バスを降りたら：バスが走り去ってから、横断歩道のある所でわたろう。前を回らない、車線のまん中で待たない。",
  "Cột kính chắn gió che được cả một bạn học sinh đứng cách mũi xe vài mét. Trước khi cho xe chạy, nghiêng người nhìn quanh cột kính.":
    "窓の柱は、鼻先から数メートルの所に立つ生徒をまるごとかくしてしまいます。発進前に体をかたむけて柱のまわりを見よう。",
  "Container rẽ phải – thân rơ-moóc quét vào phía trong": "コンテナ車の右折――トレーラーが内側を通る",
  "Container vào cua": "コンテナ車のカーブ",
  "Xe container chờ rẽ phải. Đèn xanh, một bạn đi xe đạp điện len lên bên phải – đầu xe qua rồi, thân xe thì sao?":
    "コンテナ車が右折を待っています。青信号で、電動自転車の子が右側から前に出てきました――運転席は通りすぎたけど、荷台は？",
  "Xe container của bạn chờ đèn đỏ, bật xi nhan phải. Rơ-moóc dài sẽ cắt vào phía trong cua khi rẽ. Theo dõi kính và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "あなたのコンテナ車は右ウインカーを出して赤信号で待っています。曲がるとき、長いトレーラーはカーブの内側を通ります。窓とミラーを見て、見えた人をタップ。青信号になったら、いつ曲がるか自分で決めよう。",
  "Bạn đi xe đạp điện": "電動自転車の子",
  "Xe máy chờ đèn phía trước": "前で信号待ちのバイク",
  "Bạn len lên sát bên phải lúc đèn xanh – thấy được trong gương phải. Nhưng khi đầu kéo đã rẽ, rơ-moóc đi sau cắt vào phía trong cua: khoảng trống bên phải hẹp dần lại.":
    "青信号でその子は右側すぐ横に出てきました――右ミラーで見えます。でもトラクターが曲がると、うしろのトレーラーがカーブの内側を通り、右側のすきまがどんどんせまくなります。",
  "Xe máy chờ đèn phía trước bên phải: thấy qua kính chắn gió, đèn xanh thì đi thẳng.":
    "右前で信号待ちのバイク：フロントガラスで見え、青信号でまっすぐ進みます。",
  "Đi xe đạp, xe máy: không len lên bên phải xe dài đang bật xi nhan rẽ phải – thân xe phía sau sẽ quét vào phía trong cua. Dừng lại phía sau chờ xe rẽ xong.":
    "自転車やバイクでは、右ウインカーを出している長い車の右側から前に出ない。車のうしろの部分がカーブの内側を通ります。うしろで止まって、曲がり終えるのを待とう。",
  "Xe càng dài, thân xe càng cắt sâu vào phía trong cua. Thấy người trong gương phải thì chờ họ đi qua hẳn rồi mới rẽ.":
    "車が長いほど、車体はカーブの内側に深く入ります。右ミラーに人が見えたら、完全に通りすぎてから曲がろう。",
  "Xe bồn chuyển làn – xe máy chạy song song bên trái": "タンクローリーの車線変更――左に並んで走るバイク",
  "Chuyển làn": "車線変更",
  "Phía trước đang sửa đường, xe bồn phải chuyển sang làn trái. Xe máy vừa thấy trong gương trái – giờ đang ở đâu?":
    "前で道路工事中。タンクローリーは左の車線に移らなければなりません。さっき左ミラーに映ったバイクは、今どこ？",
  "Xe bồn của bạn chạy chậm ở làn phải, phía trước đang sửa đường. Bật xi nhan trái, theo dõi gương trái và kính, chạm vào người bạn thấy. Tự quyết định lúc nào chuyển làn – chưa chuyển thì xe tự dừng trước đoạn sửa đường.":
    "あなたのタンクローリーは右の車線をゆっくり走っていて、前は道路工事中。左ウインカーを出し、左ミラーと窓を見て、見えた人をタップ。いつ車線を変えるか自分で決めよう。変えなければ、工事の手前で自動で止まります。",
  "Chuyển sang làn trái": "左の車線に移る",
  "Xe máy chạy song song": "並んで走るバイク",
  "chuyển làn": "車線を変えています",
  "Xe máy chạy song song ngay bên hông trái, ngang giữa bồn: quá xa phía sau để nhìn qua kính, ra ngoài tầm gương trái. Lúc chạy tới thì hiện trong gương – chạy ngang hông là biến mất.":
    "バイクはタンクのまん中あたり、左側すぐ横を並んで走っています。窓から見るにはうしろすぎ、左ミラーの範囲の外です。近づくときはミラーに映ったのに、横に並ぶと消えてしまいました。",
  "Bạn đi xe đạp vượt lên ở làn trái: thấy trong gương trái rồi qua kính chắn gió.":
    "自転車の子が左の車線で追いこします：左ミラー、次にフロントガラスで見えます。",
  "Đi xe máy: không chạy song song sát hông xe lớn – vượt qua dứt khoát hoặc lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "バイクでは、大型車のすぐ横を並んで走らない。思いきって追いこすか、うしろに下がって運転手のミラーが見える場所を走ろう。",
  "Hai bên hông xe dài có chỗ gương không với tới. Trước khi chuyển làn: xi nhan sớm, nhìn gương nhiều lần, cho xe nhích từ từ.":
    "長い車の両側には、ミラーが届かない場所があります。車線変更の前に：早めにウインカー、ミラーを何度も見て、少しずつ寄せよう。",
  "Cổng trường giờ tan học – em nhỏ chạy ra trước mũi xe": "下校時刻の校門――小さな子が車の前に飛び出す",
  "Cổng trường": "校門",
  "Giờ tan học, các bạn qua vạch đi bộ trước xe tải. Đèn sắp xanh – còn em nào từ phía cổng trường chạy ra không?":
    "下校時刻、トラックの前の横断歩道を生徒たちがわたっています。もうすぐ青信号――校門の方から走ってくる子はまだいる？",
  "Xe tải của bạn chờ đèn đỏ cạnh cổng trường giờ tan học. Các bạn đang qua vạch đi bộ phía trước. Theo dõi kính, cột kính hai bên và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào đi.":
    "下校時刻、あなたのトラックは校門のそばで赤信号を待っています。生徒たちが前の横断歩道をわたっています。窓、両側の柱、ミラーを見て、見えた人をタップ。青信号になったら、いつ進むか自分で決めよう。",
  "Cho xe đi thẳng": "まっすぐ進む",
  "Bạn qua vạch đi bộ": "横断歩道をわたる生徒",
  "Bạn đi sau": "うしろを歩く生徒",
  "Em nhỏ chạy từ phía cổng trường": "校門の方から走ってくる小さな子",
  đi: "進んでいます",
  "Em chạy chéo ra đường đúng theo tia nhìn bị cột kính phải che – suốt quãng chạy, cột kính che kín em. Tới mép đường em băng thẳng qua, ngay trước mũi xe.":
    "その子は、右の窓の柱でかくれる視線にそってななめに道路へ走ってきます。走っている間ずっと柱にかくれています。道路の端まで来ると、鼻先のすぐ前をまっすぐ横切ります。",
  "Bạn qua vạch đi bộ phía trước: thấy rõ qua kính chắn gió.": "前の横断歩道をわたる生徒：フロントガラスでよく見えます。",
  "Bạn đi sau: thấy rõ qua kính chắn gió.": "うしろを歩く生徒：フロントガラスでよく見えます。",
  "Đi bộ: chỉ qua đường ở vạch kẻ, không chạy băng ra trước mũi xe lớn – nếu bạn không thấy mắt tài xế, tài xế cũng không thấy bạn.":
    "歩くとき：横断歩道だけでわたり、大型車の前に飛び出さない。運転手の目が見えなければ、運転手にもあなたは見えません。",
  "Cột kính chắn gió có thể che kín một em nhỏ đang chạy về phía xe. Gần trường học: đèn xanh rồi vẫn nhìn lại hai bên, nghiêng người nhìn quanh cột kính rồi mới đi.":
    "窓の柱は、車に向かって走ってくる小さな子をまるごとかくしてしまいます。学校の近くでは、青信号でももう一度左右を見て、体をかたむけて柱のまわりを確かめてから進もう。",
  "Khởi hành sau đèn đỏ – em nhỏ sát mũi xe": "赤信号のあとの発進――鼻先すぐ前に小さな子",
  "Khởi hành": "発進",
  "Xe trộn bê tông chờ đèn đỏ. Một em băng ngang ngay trước mũi xe rồi không thấy đâu nữa. Đèn xanh – đi được chưa?":
    "ミキサー車が赤信号で待っています。子どもが鼻先のすぐ前を横切り、そのあと見えなくなりました。青信号――進んでいい？",
  "Xe trộn bê tông của bạn chờ đèn đỏ, phía trước có khoảng trống trước vạch dừng. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào cho xe chạy.":
    "あなたのミキサー車は赤信号で待っていて、停止線の手前にすきまがあります。フロントガラスとミラーを見て、見えた人をタップ。青信号になったら、いつ発進するか自分で決めよう。",
  "Cho xe chạy": "発進する",
  "Em nhỏ băng ngang": "横切る小さな子",
  "Bạn đi xe đạp điện chờ đèn": "信号待ちの電動自転車の子",
  chạy: "走っています",
  "Em cúi nhặt đồ ngay trước cản xe: thấp hơn mép dưới kính chắn gió, nằm gọn trong vùng khuất phía trước (xe trộn bê tông khuất dài nhất, ~3,5 m). Lúc đi từ bên phải vào thì thấy – dừng lại là biến mất.":
    "その子はバンパーのすぐ前でかがんで拾っています。フロントガラスの下の縁より低く、前の死角にすっぽり入っています（ミキサー車の前の死角はいちばん長く約3.5 m）。右から歩いてくるときは見えたのに、止まると消えてしまいます。",
  "Bạn đi xe đạp điện dừng sát vạch, cách mũi xe hơn 3,5 m: thấy được qua kính chắn gió.":
    "電動自転車の子は線のところで止まり、鼻先から3.5 m以上離れています：フロントガラスで見えます。",
  "Đi bộ: không băng ngang sát mũi xe lớn đang chờ đèn, không dừng lại trước đầu xe – tài xế ngồi cao, không thấy chỗ ngay trước cản xe.":
    "歩くとき：信号待ちの大型車の鼻先すぐ前を横切らない、前で立ち止まらない。運転手は高い所に座っていて、バンパーのすぐ前は見えません。",
  "Đèn xanh không có nghĩa là phía trước trống. Người vừa đi vào trước mũi xe mà chưa thấy đi ra – họ vẫn còn ở đó.":
    "青信号だからといって前に何もないとはかぎりません。鼻先の前に入った人が出ていくのを見ていなければ、まだそこにいます。",
  "Ban đêm – xe đạp không đèn, người đi bộ áo tối": "夜――ライトなしの自転車、暗い服の歩行者",
  "Ban đêm": "夜",
  "Xe tải rẽ phải lúc trời tối. Xe đạp không bật đèn, người đi bộ mặc áo tối – bạn có nhận ra kịp?":
    "暗くなってからトラックが右折します。ライトをつけていない自転車、暗い服の歩行者――間に合うように気づける？",
  "Trời tối. Xe tải của bạn chờ đèn đỏ để rẽ phải, đã bật đèn chiếu sáng. Theo dõi kính và các gương thật kỹ – người không có đèn rất khó thấy. Chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "暗くなりました。あなたのトラックはライトをつけ、右折しようと赤信号で待っています。窓とミラーをしっかり見よう――ライトのない人はとても見えにくいのです。見えた人をタップ。青信号になったら、いつ曲がるか自分で決めよう。",
  "Xe đạp không bật đèn": "ライトなしの自転車",
  "Người đi bộ áo tối": "暗い服の歩行者",
  "Xe đạp không bật đèn chạy lên bên phải: gương phải với tới, nhưng ban đêm gần như không nhìn ra.":
    "ライトなしの自転車が右側から来ます：右ミラーには入りますが、夜はほとんど見分けられません。",
  "Người đi bộ áo tối qua vạch đi bộ ở nhánh đường bạn rẽ vào: thấy được qua kính, nhưng rất khó nhận ra trong đêm.":
    "暗い服の歩行者が、あなたが曲がって入る道の横断歩道をわたっています：窓から見えますが、夜はとても気づきにくいのです。",
  "Đi xe đạp ban đêm: bật đèn trước, đèn sau, mặc áo sáng màu hoặc có phản quang. Đi bộ: qua đường ở vạch, mặc đồ sáng màu.":
    "夜に自転車に乗るとき：前と後ろのライトをつけ、明るい色や反射材のついた服を着よう。歩くとき：横断歩道でわたり、明るい色の服を着よう。",
  "Ban đêm, người không có đèn gần như vô hình trong gương. Rẽ chậm hơn, nhìn gương lâu hơn – và luôn nhường người đi bộ.":
    "夜、ライトのない人はミラーの中でほとんど見えません。もっとゆっくり曲がり、ミラーを長めに見て、歩行者にはいつもゆずろう。",
  "Góc nhìn đa tình huống": "いろいろな場面の視点",
  "Ít xe": "車が少ない",
  "Nhiều xe": "車が多い",
  "Kính chắn gió": "フロントガラス",
  "Gương trái": "左ミラー",
  "Gương phải": "右ミラー",
  "Gương cầu lồi": "凸面鏡",
  "Nhìn thẳng": "まっすぐ見る",
  "Đèn đỏ": "赤信号",
  "Đèn vàng": "黄信号",
  "Đèn xanh": "青信号",
  "Lại gần": "近づく",
  "Xoay sang trái": "左に回す",
  "Xoay sang phải": "右に回す",
  "Ngẩng lên": "見上げる",
  "Cúi xuống": "見下ろす",
  "Gương giữa": "ルームミラー",
  "xe máy": "バイク",
  "xe đạp điện": "電動自転車",
  "xe đạp": "自転車",
  "ô tô": "乗用車",
  "xe lớn": "大型車",
  "qua kính chắn gió": "フロントガラスごしに",
  "trong gương trái": "左ミラーに",
  "trong gương phải": "右ミラーに",
  "trong gương cầu lồi": "凸面鏡に",
  "xe tải": "トラック",
  "xe container": "コンテナトラック",
  "xe trộn bê tông": "コンクリートミキサー車",
  "xe bồn chở xăng dầu": "タンクローリー",
  "xe buýt": "バス",
  "xe khách giường nằm": "寝台バス",
  "Còn {n} tình huống chưa chơi (tính 0 điểm). Kết thúc và lưu điểm {diem}/100?":
    "まだ{n}つの場面をプレイしていません（0点になります）。終了して{diem}/100点を保存しますか？",
  "Thoát? Các tình huống đã chơi trong lượt này sẽ không được lưu điểm.": "やめますか？この回でプレイした場面の点数は保存されません。",
  "Thoát màn chơi": "ステージをやめる",
  "Chọn tình huống để học": "学ぶ場面を選ぼう",
  "Không cần theo thứ tự – chọn tình huống bạn chưa biết, chơi lại bao nhiêu lần cũng được. Điểm tính lần cao nhất của mỗi tình huống.":
    "順番は自由。まだ知らない場面を選んで、何回でもやり直せます。点数は場面ごとにいちばん高い回で数えます。",
  "Chế độ tình huống": "場面モード",
  "Trời mưa": "雨",
  "Nhiều xe: thêm dòng xe ô tô, xe máy, xe buýt, xe bồn… dừng đèn đỏ, xếp hàng, chờ người qua đường – khó quan sát hơn. Xem lại có thể ngồi vào xe khác để xem gương của họ.":
    "車が多い：乗用車、バイク、バス、タンクローリーなどの流れが加わり、赤信号で止まり、列を作り、横断する人を待ちます――見るのがむずかしくなります。見直しでは、ほかの車に乗ってそのミラーを見ることができます。",
  "Ít xe: chỉ những người, xe thuộc tình huống – dễ tập trung quan sát gương. Xe nào cũng có gương chiếu hậu.":
    "車が少ない：場面に出てくる人と車だけ――ミラーに集中しやすい。どの車にもミラーがあります。",
  "Đứng yên · 5 tình huống": "止まったまま · 5つの場面",
  "Khởi động – Ngồi ghế tài xế": "ウォームアップ――運転席にすわる",
  "Xe tải đứng yên. Nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn thấy – rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "トラックは止まっています。フロントガラスと3つのミラーを見て、見えたバイクをすべてタップ。そのあと上から、運転手に見えないバイクを確かめよう。",
  "ban đêm": "夜",
  mưa: "雨",
  "Điểm: {n}/100": "点数：{n}/100",
  "Đã chơi {n}/{tong}": "プレイ済み {n}/{tong}",
  "tình huống · chưa chơi tính 0 điểm": "場面 · 未プレイは0点",
  "Kết thúc và lưu điểm": "終了して点数を保存",
  "Lưu điểm": "点数を保存",
  "Đã chơi · {n} điểm": "プレイ済み · {n}点",
  "Chưa chơi": "未プレイ",
  "Chơi lại": "もう一度",
  Chơi: "プレイ",
  "Máy hơi chậm – đã giảm độ nét gương cho mượt hơn.": "端末が少し遅いため、ミラーの画質を下げてなめらかにしました。",
  "{ten}: bạn thấy rồi.": "{ten}：もう見つけました。",
  "Thấy {ten} {kenh}! +{n}": "{ten}を発見（{kenh}）！+{n}",
  "Nhìn gần gương trái": "左ミラーを近くで見る",
  "Nhìn gần gương phải và gương cầu lồi": "右ミラーと凸面鏡を近くで見る",
  "Chỗ này không có ai.": "ここにはだれもいません。",
  "Bỏ tình huống này và quay về danh sách tình huống?": "この場面をやめて、場面の一覧にもどりますか？",
  "Va chạm": "衝突",
  "Không thể thấy": "見えない",
  "Chờ đèn xanh": "青信号を待つ",
  "Cảnh 3D: ngồi ghế tài xế {xe} – {ten}": "3Dシーン：{xe}の運転席――{ten}",
  "Bạn xuống xe, đi ra sau đuôi xe nhìn…": "車を降りて、うしろに回って見ています…",
  "Bạn xuống xe nhìn quanh phía sau…": "車を降りて、うしろのまわりを見ています…",
  "Nhìn từ trên xuống · đầu xe hướng lên trên · chấm tròn: người đi bộ.": "上から見た図 · 車の前は上向き · 丸：歩行者。",
  "Nhìn về phía": "見る方向",
  "Vuốt để nhìn quanh · chụm 2 ngón để phóng to · chạm vào người bạn thấy (cả trong gương)":
    "スワイプで見回す · 2本指でズーム · 見えた人をタップ（ミラーの中も）",
  "Kéo chuột để nhìn quanh · lăn chuột để phóng to · bấm vào người bạn thấy (cả trong gương) · phím ← → ↑ ↓ + −":
    "ドラッグで見回す · ホイールでズーム · 見えた人をクリック（ミラーの中も） · キー ← → ↑ ↓ + −",
  "Vuốt để nhìn quanh · chạm vào người bạn thấy": "スワイプで見回す · 見えた人をタップ",
  "Kéo để nhìn quanh · bấm vào người bạn thấy": "ドラッグで見回す · 見えた人をクリック",
  "Phóng to": "拡大",
  "Thu nhỏ": "縮小",
  "Đang ngồi trên {xe}": "乗っている車：{xe}",
  "xe khác": "ほかの車",
  "– ảnh trong gương là ảnh thật từ vị trí gương của xe này": "――ミラーの映像は、この車のミラーの位置から見た本当の映像です",
  "Ô đỏ: chỗ tài xế không thể thấy lúc xe đứng chờ": "赤い部分：止まって待っているとき運転手に見えない場所",
  "vuốt để xoay 360°, chụm 2 ngón để lại gần": "スワイプで360°回転、2本指で近づく",
  "kéo chuột để xoay 360°, lăn chuột để lại gần · phím ← → ↑ ↓ + −": "ドラッグで360°回転、ホイールで近づく · キー ← → ↑ ↓ + −",
  "Điều khiển góc nhìn": "視点の操作",
  "Quay một vòng 360 độ": "360度ぐるっと回る",
  "Quay một vòng 360°": "360°回る",
  "Về danh sách tình huống": "場面の一覧へもどる",
  "{den} còn {n} giây": "{den} あと{n}秒",
  "Chuyển sang bản 2D nhẹ hơn": "軽い2D版に切りかえ",
  "Chuyển sang bản 3D": "3D版に切りかえ",
  "Mở phần giải thích": "説明を開く",
  "Xem giải thích": "説明を見る",
  "trời mưa": "雨",
  "Thu gọn phần giải thích": "説明をたたむ",
  "Thu gọn phần giải thích – xem cảnh 3D cả màn hình": "説明をたたむ――3Dシーンを全画面で見る",
  "Bản 2D: sơ đồ từ trên cao (không chạm tìm người được). Tự quyết định lúc nào cho xe đi.":
    "2D版：上から見た図（タップで人をさがすことはできません）。いつ進むか自分で決めよう。",
  "Trời đang mưa: kính và gương khó nhìn hơn – quan sát chậm và kỹ hơn.": "雨が降っています：窓やミラーが見えにくいので、ゆっくりていねいに見よう。",
  "{den} · còn {n} giây": "{den} · あと{n}秒",
  "Người đi đường bạn đã thấy": "見つけた人",
  "Đã thấy {n} người": "{n}人を発見",
  "Xuống xe kiểm tra lại": "降りてもう一度確かめる",
  "Xuống xe kiểm tra phía sau": "降りてうしろを確かめる",
  "Xe đang {viec}… tiếp tục theo dõi gương.": "車は{viec}… ミラーを見つづけよう。",
  "Ngồi vào xe khác – xem gương của họ": "ほかの車に乗る――そのミラーを見る",
  "Chọn một xe rồi bấm “Xem lại”: thấy lại cả tình huống từ chỗ ngồi đó, qua gương chiếu hậu của chính xe đó.":
    "車を選んで「見直す」を押すと、その席から、その車のミラーを通して場面全体をもう一度見られます。",
  "Cách xem": "表示方法",
  "Từ trên cao": "上から",
  "Ghế tài xế": "運転席",
  "Xe khác": "ほかの車",
  "Đang xem lại…": "見直し中…",
  "Xem lại": "もう一度見る",
  "Va chạm! Xe đã chạm vào {xe} trong dòng xe.": "衝突！車の流れの中の{xe}にぶつかりました。",
  "Đông xe: ngoài người trong tình huống, còn phải để ý cả dòng xe xung quanh qua kính và gương.":
    "車が多い：場面の人だけでなく、窓とミラーでまわりの車の流れにも気をつけよう。",
  "Va chạm! Xe đã chạm vào {ten}.": "衝突！ぶつかった相手：{ten}。",
  "người đi đường": "道を通る人",
  "Người đó đang ở chỗ tài xế không thể thấy.": "その人は運転手に見えない場所にいました。",
  "Suýt va chạm!": "ぶつかりそうになった！",
  "Thân xe đi sượt qua người đi đường chưa tới 1 m.": "車体が人から1 mもないところを通りました。",
  "An toàn – bạn cho xe đi đúng lúc.": "安全――ちょうどよいタイミングで進みました。",
  "Bạn đã chờ người đi đường đi qua hết.": "人が通りすぎるまで待てました。",
  "Bạn chờ quá lâu.": "待ちすぎました。",
  "Đèn đã hết xanh mà xe vẫn đứng yên.": "青信号が終わっても車は止まったままでした。",
  "Hết thời gian mà xe chưa đi.": "時間切れまで車は動きませんでした。",
  "{n}/{max} điểm": "{n}/{max}点",
  "Từng người đi đường": "一人ひとり",
  "{ten}: bạn đã thấy {kenh}.": "{ten}：見つけました（{kenh}）。",
  "{ten}: bỏ sót – lúc bạn theo dõi, người này hiện {kenh}.": "{ten}：見のがし――見ている間、この人は見えていました（{kenh}）。",
  "{ten}: suốt lúc chờ, tài xế không thể thấy.": "{ten}：待っている間ずっと、運転手には見えませんでした。",
  "Bạn đã xuống xe kiểm tra phía sau trước khi lùi. +5": "バックの前に降りてうしろを確かめました。+5",
  "Bạn lùi mà chưa xuống xe kiểm tra phía sau – gương không thấy được ngay sau đuôi xe.":
    "降りてうしろを確かめずにバックしました――ミラーでは車のすぐうしろは見えません。",
  "Căn cứ luật": "法律の根拠",
  "Kỹ năng an toàn (lời khuyên, không phải câu chữ của luật):": "安全のコツ（アドバイスで、法律の条文ではありません）：",
  "Sơ đồ từ trên cao: {ten}": "上から見た図：{ten}",
};
export default dict;
