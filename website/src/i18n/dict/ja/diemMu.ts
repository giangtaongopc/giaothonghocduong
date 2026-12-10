// Từ điển Điểm mù xe lớn (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Luật trích dẫn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe container": "コンテナトラック",
  Container: "コンテナ",
  "xe container": "コンテナトラック",
  "Đây là một xe container": "これはコンテナトラックです",
  "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…":
    "長さ約16メートル、運転席の高さはあなたの身長のほぼ2倍。運転手は左側に座り、フロントガラスとバックミラーで道路を見ています。それでも、運転手にはどうしても見えない場所があります…",
  "Dài nhất, có rơ-moóc phía sau: khi rẽ, thùng xe cắt vào phía trong cua rất sâu.":
    "最も長く、後ろにトレーラーがあります。曲がるとき、荷台はカーブの内側へ大きく入り込みます。",
  "Không đi song song bên phải xe": "トラックの右側を並んで走らない",
  "Tránh xa góc cua khi xe rẽ": "トラックが曲がるときは角から離れる",
  "Không chen lên trước mũi xe": "車の正面に割り込まない",
  "Vùng mù phía trước": "前方の死角",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch; bạn chen vào khoảng trống sát mũi xe thì tài xế không thấy, hoặc cùng lắm chỉ thấy đỉnh mũ của bạn.":
    "トラックやコンテナトラックの運転席はとても高く、運転手は車のすぐ前にいる人や小さな車が見えません。トラックは停止線から離れて止まるので、線で止まっているあなたは見えます。でも車の鼻先のすき間に割り込むと、運転手には見えません。見えてもヘルメットのてっぺんだけです。",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "赤信号で止まるとき、大きな車のすぐ前に割り込まないこと。",
  "Vùng mù bên phải – lớn nhất": "右側の死角 — 最も大きい",
  "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.":
    "ここが最も大きな死角です。運転手は左側に座っているので、ミラーを見てもトラックの右側すぐ横にいるあなたはとても見えにくいのです。",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.": "信号待ちでは大きな車の右側すぐ横に止まらない。右側から追い越さない。",
  "Vùng mù bên trái": "左側の死角",
  "Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết.": "運転席ドアのすぐ後ろに、左ミラーで見きれない細い範囲があります。",
  "Không đi song song sát thân xe.": "車体のすぐ横を並んで走らない。",
  "Vùng mù phía sau": "後方の死角",
  "Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.":
    "荷台が後ろを完全にふさいでいます。車のすぐ後ろについて走ると、運転手にはあなたが見えません。",
  "Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi.": "距離をとり、後ろにぴったりつかない — 特に車がバックしそうなとき。",
  "Khi xe rẽ": "トラックが曲がるとき",
  "Thùng xe cắt vào phía trong cua": "荷台がカーブの内側に入り込む",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.":
    "黄色の線は車の先端の通り道、赤い線は荷台の後端の通り道です。後端はカーブの内側へ大きくずれます — 右側の角の近くに立っている人は、運転席が通り過ぎた後でも荷台にぶつけられることがあります。絵の子のように後ろで待ちましょう。",
  "Mũi xe": "車の先端",
  "Đuôi thùng": "荷台の後端",
  "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "死角は4つ：前方、右側（最大）、左側、後方。運転手から見える場所で待ち、距離をとり、大きな車に道をゆずりましょう。",
  "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn.":
    "曲がる前に、運転者は周囲を確認し、減速し、方向指示器を出し、安全が確保できたときにだけ曲がらなければならない。",
  "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều.":
    "曲がるとき、運転者は歩行者、非動力車（電動自転車は非動力車 — 第34条）、対向車に道をゆずらなければならない。",
  "Xe tải thùng": "箱型トラック",
  "Xe tải": "トラック",
  "xe tải": "トラック",
  "Đây là một xe tải thùng": "これは箱型トラックです",
  "Xe tải chở hàng trong phố, dài khoảng 8,6 mét. Cabin cao gần bằng xe container, thùng hàng kín che hết phía sau: tài xế chỉ nhìn được ra sau qua hai gương hai bên.":
    "町なかの配送トラックで、長さ約8.6メートル。運転席はコンテナトラックと同じくらい高く、閉じた荷台が後ろを全部ふさいでいます。運転手は左右のミラーでしか後ろを見られません。",
  "Nhỏ hơn container nhưng thùng kín che hết phía sau – nguy hiểm nhất là lúc xe lùi.":
    "コンテナより小さいけれど、閉じた荷台が後ろを全部ふさぐ — 最も危ないのはバックのとき。",
  "Xe lùi: tránh xa phía sau": "バック中：後ろから離れる",
  "Không đứng, không cúi nhặt đồ sát đầu xe": "車の正面で立ち止まったり、しゃがんで物を拾ったりしない",
  "Không đi song song bên phải": "右側を並んで走らない",
  "Cabin cao, mép kính chắn gió cao hơn 2 mét: bạn đi xe đạp điện dừng ở vạch, xe tải dừng cách phía sau nên tài xế thấy bạn. Nhưng nếu bạn chen lên sát mũi xe, người bạn thấp hơn tia nhìn qua mép kính – tài xế cùng lắm chỉ thấy đỉnh mũ, rất dễ bỏ sót bạn.":
    "運転席が高く、フロントガラスの下端は2メートル以上の高さ。電動自転車で停止線に止まり、トラックが後ろに止まれば運転手にはあなたが見えます。でも鼻先に近づきすぎると、ガラスの下端ごしの視線よりあなたの体が低くなり、見えてもヘルメットのてっぺんだけ。見落とされやすくなります。",
  "Đừng chen lên, đừng đứng hay cúi xuống ngay trước đầu xe tải.": "前に割り込まない。トラックのすぐ前に立ったりしゃがんだりしない。",
  "Vùng mù bên phải": "右側の死角",
  "Tài xế ngồi bên trái nên khó thấy sát bên phải, nhất là cạnh cửa phụ và đoạn đầu thùng hàng.":
    "運転手は左側に座っているので、右側のすぐ近く、特に助手席ドアの横や荷台の前の部分が見えにくいのです。",
  "Không đi song song bên phải, không vượt bên phải xe tải.": "右側を並んで走らない。トラックを右側から追い越さない。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thùng hàng, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左ミラーに映るのは車体ぎわの細い帯だけ。車体から1メートル以上離れた荷台の横は、左ミラーにも運転手の目にも入らない場所です。",
  "Vùng mù phía sau – rất lớn": "後方の死角 — とても大きい",
  "Thùng kín che hết phía sau. Tài xế không thể nhìn thẳng ra sau – bạn đứng sát đuôi xe là hoàn toàn bị khuất.":
    "閉じた荷台が後ろを全部ふさいでいます。運転手はまっすぐ後ろを見られません — 車のすぐ後ろに立つと完全に隠れてしまいます。",
  "Không đứng, không đi sát sau đuôi xe tải.": "トラックのすぐ後ろに立ったり歩いたりしない。",
  "Khi xe lùi": "トラックがバックするとき",
  "Xe tải lùi vào cổng, vào ngõ": "門や路地にバックで入るトラック",
  "Xe tải chở hàng hay lùi vào ngõ, vào cổng để giao hàng. Thấy đèn lùi màu trắng sáng, có thể nghe tiếng “tít tít”: tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế. Luật yêu cầu tài xế khi lùi phải quan sát hai bên và phía sau – nhưng bạn đừng trông chờ tài xế nhìn thấy mình.":
    "配送トラックはよく路地や門にバックで入って荷物を降ろします。白いバックランプが光り、「ピーピー」という音が聞こえたら、車の後ろから離れ、運転手の顔が見える場所に立ちましょう。法律は運転者にバックのとき両側と後方の確認を求めています — でも、運転手が自分を見てくれると当てにしてはいけません。",
  "Xe tải cũng có đủ 4 vùng mù. Phía sau gần như không nhìn thấy gì – khi xe lùi, hãy tránh thật xa phía sau.":
    "トラックにも4つの死角があります。後ろはほとんど何も見えません — バックするときは後ろから十分に離れましょう。",
  "Khi lùi, tài xế phải quan sát hai bên và phía sau, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn.":
    "バックするとき、運転者は両側と後方を確認し、後退の合図を出し、安全が確保できたときにだけ後退しなければならない。",
  "Không được lùi xe ở nơi đường giao nhau, trên phần đường dành cho người đi bộ qua đường, nơi tầm nhìn bị che khuất…":
    "交差点、横断歩道、見通しの悪い場所…では後退してはならない。",
  "Xe trộn bê tông": "コンクリートミキサー車",
  "Trộn bê tông": "ミキサー車",
  "xe trộn bê tông": "コンクリートミキサー車",
  "Đây là một xe trộn bê tông": "これはコンクリートミキサー車です",
  "Còn gọi là xe bồn trộn bê tông. Thùng trộn phía sau luôn quay để bê tông không đông cứng. Xe chở đầy rất nặng, cabin rất cao, thường ra vào công trường.":
    "生コン車とも呼ばれます。後ろのドラムはコンクリートが固まらないように回り続けています。満載だととても重く、運転席はとても高く、工事現場によく出入りします。",
  "Cabin rất cao nên vùng mù phía trước rất dài; xe chở đầy rất nặng, khó dừng gấp.":
    "運転席がとても高いので前方の死角がとても長く、満載だととても重くて急に止まれません。",
  "Không chen lên trước mũi xe khi chờ đèn": "信号待ちで車の前に割り込まない",
  "Tránh xa xe ở cổng công trường": "工事現場の出入口ではトラックから離れる",
  "Vùng mù phía trước – rất dài": "前方の死角 — とても長い",
  "Cabin xe trộn bê tông thường rất cao, nên chỗ tài xế không thấy trước mũi xe còn dài hơn xe container – che khuất cả một bạn đi xe đạp điện chen vào sát đầu xe. Xe dừng cách xa vạch thì tài xế mới thấy bạn đang dừng ở vạch.":
    "ミキサー車の運転席はふつうとても高いので、車の前で運転手に見えない範囲はコンテナトラックよりさらに長く、車の前に割り込んだ電動自転車の生徒がすっぽり隠れてしまいます。トラックが停止線から離れて止まって、はじめて線で止まっているあなたが見えるのです。",
  "Khi chờ đèn đỏ, dừng phía sau xe, đừng chen lên trước mũi xe.": "赤信号で待つときは車の後ろに止まり、前に割り込まないこと。",
  "Kéo dài từ cửa phụ dọc theo thùng trộn. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải.":
    "助手席ドアからミキサードラムに沿って続いています。運転手は左側に座っているので、右側のすぐ近くにいるあなたはとても見えにくいのです。",
  "Không đi song song, không vượt bên phải.": "並んで走らない。右側から追い越さない。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左ミラーに映るのは車体ぎわの細い帯だけ。車体から1メートル以上離れた、運転席ドアより後ろの横は、左ミラーにも運転手の目にも入らない場所です。",
  "Thùng trộn và máng đổ bê tông che kín phía sau. Ở công trường, xe hay phải lùi.":
    "ミキサードラムとシュートが後ろを完全にふさいでいます。工事現場ではよくバックします。",
  "Tránh xa phía sau xe, nhất là gần cổng công trường.": "車の後ろから離れる。特に工事現場の出入口の近くでは。",
  "Khi đèn chuyển xanh": "信号が青に変わったとき",
  "Xe lăn bánh – tài xế không thấy bạn": "車が動き出す — 運転手にはあなたが見えない",
  "Bạn chen vào khoảng trống ngay sát mũi xe trộn bê tông đang chờ đèn. Đèn chuyển xanh, xe bắt đầu lăn bánh – nhưng tài xế không nhìn thấy bạn! Xe chở đầy bê tông rất nặng nên cũng khó dừng gấp. Đừng chen lên trước mũi xe lớn: dừng phía sau, chờ xe đi rồi mới đi.":
    "信号待ちのミキサー車のすぐ前のすき間に割り込みました。信号が青になり、車が動き出します — でも運転手にはあなたが見えません！コンクリートを満載した車はとても重く、急には止まれません。大きな車の前に割り込まず、後ろで止まって、車が行ってから進みましょう。",
  "Cabin càng cao, vùng mù phía trước càng dài. Với xe trộn bê tông: không chen lên trước mũi xe, không đi sát bên phải, tránh xa phía sau.":
    "運転席が高いほど前方の死角は長くなります。ミキサー車では：前に割り込まない、右側に近づかない、後ろから離れる。",
  "Nghiên cứu ở Anh cho thấy chiều cao cabin là yếu tố chính quyết định vùng mù lớn hay nhỏ. Với xe công trình, người đứng trước đầu xe có thể bị khuất ở khoảng cách trung bình gần gấp 3 lần so với xe tải giao hàng.":
    "イギリスの研究によると、死角の大小を決める主な要因は運転席の高さです。工事車両では、車の前に立つ人が隠れてしまう平均距離が配送トラックのほぼ3倍になります。",
  "Ở khu vực trường học, khu vực đang thi công…, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "学校の周辺、工事中の区域…では、運転者は周囲を確認し、減速し、または停止して安全を確保しなければならない。",
  "Xe bồn chở xăng dầu": "タンクローリー（燃料）",
  "Bồn xăng dầu": "タンクローリー",
  "xe bồn xăng dầu": "タンクローリー",
  "Đây là một xe bồn chở xăng dầu": "これは燃料タンクローリーです",
  "Xe chở hàng nguy hiểm, dễ cháy nổ. Bồn chứa dài che kín phía sau. Khi phanh gấp hay rẽ, xăng dầu trong bồn dồn mạnh làm xe khó dừng và dễ mất thăng bằng.":
    "燃えやすく爆発しやすい危険物を運んでいます。長いタンクが後ろを全部ふさいでいます。急ブレーキや曲がるとき、タンクの中の燃料が大きく揺れて、車は止まりにくく、バランスをくずしやすくなります。",
  "Chở hàng dễ cháy nổ: tránh xa, không bám đuôi, không vượt ẩu.": "燃えやすい荷物を運んでいる：離れる、後ろにつかない、無理に追い越さない。",
  "Giữ khoảng cách, không bám đuôi": "距離をとり、後ろにつかない",
  "Không vượt ẩu, không đi song song": "無理に追い越さない、並んで走らない",
  "Không đốt lửa gần xe bồn": "タンクローリーの近くで火を使わない",
  "Cabin cao, tài xế khó thấy người và xe nhỏ ở sát trước đầu xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch.":
    "運転席が高く、運転手は車のすぐ前の人や小さな車が見えにくいのです。トラックが停止線から離れて止まるので、線で止まっているあなたは見えます。",
  "Không chen lên trước mũi xe khi chờ đèn.": "信号待ちで車の前に割り込まないこと。",
  "Kéo dài dọc theo cửa phụ và bồn chứa. Tài xế ngồi bên trái nên khó thấy bạn ở sát bên phải.":
    "助手席ドアとタンクに沿って続いています。運転手は左側に座っているので、右側の近くにいるあなたは見えにくいのです。",
  "Bồn chứa che kín phía sau. Bám đuôi xe bồn vừa bị khuất, vừa nguy hiểm nếu xe phanh gấp.":
    "タンクが後ろを全部ふさいでいます。タンクローリーの後ろにつくと見えないうえ、急ブレーキのときに危険です。",
  "Giữ khoảng cách xa phía sau.": "後ろでは十分な距離をとる。",
  "Xe chở hàng nguy hiểm": "危険物を運ぶ車",
  "Nhận biết và tránh xa": "見分けて、離れる",
  "Xe chở xăng dầu có biểu trưng hàng nguy hiểm (hình thoi màu đỏ có ngọn lửa) và chữ CẤM LỬA. Luật yêu cầu người điều khiển phương tiện – kể cả xe đạp điện – khi gặp xe chở hàng nguy hiểm phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn. Không đi sát, không bám đuôi, không vượt ẩu; không đốt lửa gần xe. Thấy xe bồn gặp nạn, rò rỉ: tránh thật xa và báo người lớn gọi 114.":
    "タンクローリーには危険物の標識（炎の描かれた赤いひし形）と「火気厳禁」（CẤM LỬA）の文字があります。法律は、電動自転車を含む車両の運転者が危険物を運ぶ車に出会ったとき、周囲を確認し、減速し、または停止して安全を確保するよう求めています。近づかない、後ろにつかない、無理に追い越さない、車の近くで火を使わない。事故や漏れを見たら、すぐ遠くへ離れ、大人に114番（消防）へ電話してもらいましょう。",
  "Xe bồn có đủ 4 vùng mù như xe tải lớn, lại chở hàng dễ cháy nổ. Giữ khoảng cách, không bám đuôi, không vượt ẩu.":
    "タンクローリーには大型トラックと同じく4つの死角があり、しかも燃えやすい荷物を運んでいます。距離をとり、後ろにつかず、無理に追い越さないこと。",
  "Gặp xe chở hàng hóa nguy hiểm: phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "危険物を運ぶ車に出会ったとき：周囲を確認し、減速し、または停止して安全を確保しなければならない。",
  "Xe chở hàng nguy hiểm phải dán biểu trưng nhận diện, lắp đèn và tín hiệu cảnh báo – nhờ vậy bạn nhận ra để tránh xa.":
    "危険物を運ぶ車は識別標識を貼り、警告灯や警告信号を付けなければならない — だからこそ見分けて離れることができます。",
  "Xe buýt, xe đưa đón học sinh": "バス・スクールバス",
  "Xe buýt": "バス",
  "xe buýt": "バス",
  "Đây là một xe đưa đón học sinh": "これはスクールバスです",
  "Xe buýt và xe đưa đón học sinh có đầu bằng, kính chắn gió rộng và thấp, nên tài xế nhìn phía trước tốt hơn xe tải. Nhưng thân xe dài vẫn có vùng mù – và chính chiếc xe đang dừng cũng che khuất bạn với các xe khác.":
    "バスやスクールバスは前が平らで、フロントガラスが広く低いので、運転手はトラックより前がよく見えます。でも長い車体にはやはり死角があり、止まっているバスそのものが、ほかの車からあなたを隠してしまいます。",
  "Ít vùng mù phía trước hơn xe tải; nguy hiểm nhất là lúc lên, xuống xe và băng qua đầu xe.":
    "前方の死角はトラックより小さい。最も危ないのは乗り降りのときと、バスの前を横切るとき。",
  "Chờ xe trên vỉa hè, lùi xa mép đường": "歩道でバスを待ち、車道の端から離れる",
  "Xuống xe: không băng qua đầu hay đuôi xe": "降りたら：バスの前や後ろを横切らない",
  "Không đứng sát bánh sau": "後輪のそばに立たない",
  "Vùng mù phía trước – nhỏ": "前方の死角 — 小さい",
  "Kính chắn gió thấp nên vùng mù phía trước nhỏ: bạn đi xe đạp điện dừng ở vạch, xe buýt dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng một bạn nhỏ cúi nhặt đồ sát đầu xe, hay đứng ở góc trước bên phải – chỗ cột kính và gương che – vẫn có thể bị khuất.":
    "フロントガラスが低いので前方の死角は小さく、電動自転車で停止線に止まり、バスが後ろに止まれば運転手にはあなたがはっきり見えます。でも、バスのすぐ前でしゃがんで物を拾う小さな子や、右前の角 — ガラスの柱とミラーで隠れる場所 — に立つ子は隠れることがあります。",
  "Đừng đứng hay cúi nhặt đồ sát đầu xe buýt.": "バスのすぐ前で立ち止まったり、しゃがんで物を拾ったりしない。",
  "Bên phải là phía cửa lên xuống. Từ sau cửa tới bánh sau là chỗ tài xế khó thấy nhất.":
    "右側は乗り降りするドアの側です。ドアの後ろから後輪までが、運転手に最も見えにくい場所です。",
  "Không chạy theo xe, không đứng sát bánh sau khi xe sắp chạy.": "バスを追いかけて走らない。発車しそうなとき後輪のそばに立たない。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左ミラーに映るのは車体ぎわの細い帯だけ。車体から1メートル以上離れた、運転席より後ろの横は、左ミラーにも運転手の目にも入らない場所です。",
  "Tài xế khó thấy sát phía sau xe, nhất là khi xe đông người che mất kính sau.":
    "運転手はバスのすぐ後ろが見えにくく、特に混んでいて乗客が後ろの窓をふさいでいるときはなおさらです。",
  "Không đi vòng ra sau đuôi xe để qua đường.": "道路を渡るためにバスの後ろへ回り込まない。",
  "Ở điểm dừng xe buýt": "バス停で",
  "Đừng băng qua đầu xe buýt": "バスの前を横切らない",
  "Chờ xe trên vỉa hè, đứng lùi xa mép đường; chỉ lên xe khi xe đã dừng hẳn. Xuống xe rồi, đừng băng qua đường ngay trước đầu hay sau đuôi xe: xe đang dừng che khuất bạn, xe phía sau vượt lên không thấy bạn. Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ đường.":
    "歩道でバスを待ち、車道の端から十分に離れて立ちます。バスが完全に止まってから乗りましょう。降りたら、バスのすぐ前や後ろで道路を渡らないこと：止まっているバスがあなたを隠し、後ろから追い越す車にはあなたが見えません。バスが行ってから左右を確かめ、横断歩道のある所で渡りましょう。",
  "Xe buýt có 4 vùng mù; bên phải – phía cửa lên xuống – rộng hơn bên trái. Lên, xuống xe đúng cách và đừng băng qua đầu xe buýt.":
    "バスには4つの死角があり、乗り降りするドアのある右側は左側より広いのです。正しく乗り降りし、バスの前を横切らないこと。",
  "Xe ô tô kinh doanh vận tải chuyên chở học sinh phải sơn màu vàng đậm và có dấu hiệu nhận biết – nhờ vậy xe đưa đón học sinh dễ nhận ra từ xa.":
    "児童生徒を運ぶ営業用自動車は濃い黄色に塗り、識別表示を付けなければならない — だからスクールバスは遠くからでもすぐわかります。",
  "Ở điểm dừng có khách đang lên, xuống xe, các xe khác phải quan sát, giảm tốc độ hoặc dừng lại.":
    "乗客が乗り降りしている停留所では、ほかの車は周囲を確認し、減速し、または停止しなければならない。",
  "Người đi bộ chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm; nơi không có thì quan sát kỹ và ra tín hiệu bằng tay.":
    "歩行者は信号機、横断歩道、歩道橋、地下道のある所でのみ道路を横断する。ない所では、よく確かめ、手で合図をする。",
  "Xe ô tô kinh doanh vận tải chở học sinh phải có thiết bị ghi nhận hình ảnh học sinh, thiết bị cảnh báo chống bỏ quên trẻ em trên xe và màu sơn theo quy định của Chính phủ.":
    "児童生徒を運ぶ営業用自動車は、児童生徒の映像を記録する装置、子どもの置き去りを防ぐ警報装置を備え、政府の定める塗装色にしなければならない。",
  "Xe khách giường nằm": "寝台バス",
  "Giường nằm": "寝台バス",
  "xe giường nằm": "寝台バス",
  "Đây là một xe khách giường nằm": "これは寝台バスです",
  "Dài khoảng 12 mét, cao gần 4 mét, bên trong có hai tầng giường. Xe thường chạy đường dài, cả ban đêm. Thân xe rất dài nên vùng mù bên phải trải gần hết thân xe.":
    "長さ約12メートル、高さ4メートル近くで、中は2段のベッドになっています。夜も含めて長い距離を走ることが多いです。車体がとても長いので、右側の死角は車体のほぼ全体に広がっています。",
  "Dài 12 mét: vùng mù bên phải kéo dài gần hết thân xe; khi rẽ, phần sau xe cắt vào phía trong cua.":
    "長さ12メートル：右側の死角は車体のほぼ全体。曲がるとき、後ろの部分がカーブの内側に入り込みます。",
  "Xe bật xi nhan phải: dừng lại phía sau": "右ウインカーを出したら：後ろで止まる",
  "Kính chắn gió rộng nên vùng mù phía trước nhỏ hơn xe tải: bạn đi xe đạp điện dừng ở vạch, xe dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng sát đầu xe – nhất là góc trước bên phải – vẫn có chỗ khuất.":
    "フロントガラスが広いので、前方の死角はトラックより小さく、電動自転車で停止線に止まり、バスが後ろに止まれば運転手にはあなたがはっきり見えます。でも車のすぐ前 — 特に右前の角 — にはまだ隠れる場所があります。",
  "Đừng đứng sát đầu xe khi xe đang dừng.": "車が止まっているとき、車のすぐ前に立たない。",
  "Vùng mù bên phải – rất dài": "右側の死角 — とても長い",
  "Kéo dài theo thân xe 12 mét. Khi xe chuyển làn sang phải hay tấp vào lề đón khách, người đi xe máy, xe đạp điện ở bên phải rất dễ bị khuất.":
    "12メートルの車体に沿って続いています。バスが右の車線に移ったり、客を乗せるために道の端に寄ったりするとき、右側のバイクや電動自転車の人はとても隠れやすいのです。",
  "Thấy xe khách bật xi nhan phải: giảm tốc, dừng lại phía sau.": "バスが右ウインカーを出したら：スピードを落とし、後ろで止まる。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, dọc thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左ミラーに映るのは車体ぎわの細い帯だけ。車体から1メートル以上離れた、運転席より後ろの車体に沿った所は、左ミラーにも運転手の目にも入らない場所です。",
  "Hai tầng giường che kín bên trong, tài xế không nhìn được ra phía sau qua kính sau. Sát đuôi xe là vùng khuất.":
    "2段のベッドが中をふさいでいるので、運転手は後ろの窓から後方を見られません。車のすぐ後ろは隠れる場所です。",
  "Giữ khoảng cách, không bám đuôi.": "距離をとり、後ろにつかない。",
  "Thân dài: phần sau cắt vào trong cua": "長い車体：後ろがカーブの内側に入る",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của góc sau bên phải. Thân xe dài nên khi rẽ phải, phần sau đi lệch vào phía trong cua so với đầu xe. Đừng đi song song bên phải xe khách đang bật xi nhan phải – dừng lại phía sau, chờ xe rẽ xong.":
    "黄色の線はバスの先端の通り道、赤い線は右後ろの角の通り道です。車体が長いので、右に曲がるとき後ろの部分は前よりカーブの内側を通ります。右ウインカーを出しているバスの右側を並んで走らず、後ろで止まって、曲がり終わるまで待ちましょう。",
  "Góc sau bên phải": "右後ろの角",
  "Thân xe càng dài, vùng mù hai bên càng dài. Không đi song song, không vượt bên phải, chờ xe rẽ xong rồi mới đi.":
    "車体が長いほど、両側の死角も長くなります。並んで走らない、右側から追い越さない、曲がり終わるのを待ってから進む。",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "車線が引かれた道路の同じ進行方向では、非動力車はいちばん右の車線を走ります。安全のアドバイス（法律の文言ではありません）：だから電動自転車に乗っているとき、あなたはよく大きな車の右側の死角のすぐ横にいます。右側の死角は左側よりずっと広いので、大きな車の右側にぴったり並んで走らないこと。",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "電動自転車は非動力車に属する。",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "追い越しは左側から。右側から追い越してよいのは、前の車が左折している（または左折の合図を出している）とき、または作業中の特殊車両を左側から追い越せないときだけ。安全のアドバイス（法律の文言ではありません）：大きな車の右側をすり抜けないこと。",
  "Đi xe đạp điện (người lái lẫn người ngồi sau) phải đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách.":
    "電動自転車に乗るとき（運転する人も後ろに乗る人も）、基準に合ったヘルメットをかぶり、あごひもを正しく締めなければならない。",
  "Không thấy tài xế = tài xế không thấy bạn": "運転手が見えない＝運転手にもあなたは見えない",
  "Nếu bạn không nhìn thấy mặt tài xế trong gương chiếu hậu, tài xế cũng không nhìn thấy bạn.":
    "バックミラーに運転手の顔が見えなければ、運転手にもあなたは見えていません。",
  "Không đi song song bên hông xe lớn": "大きな車の横を並んで走らない",
  "Nhất là bên phải. Hãy đi chậm lại để xe lớn vượt qua, hoặc giữ khoảng cách phía sau.":
    "特に右側。スピードを落として大きな車を先に行かせるか、後ろで距離をとりましょう。",
  "Không vượt bên phải xe lớn": "大きな車を右側から追い越さない",
  "Bên phải là vùng mù lớn nhất. Xe lớn có thể rẽ hoặc tấp vào lề bất cứ lúc nào.":
    "右側は最も大きな死角です。大きな車はいつ曲がったり道の端に寄ったりするかわかりません。",
  "Khi dừng đèn đỏ, đừng len lên đứng sát trước đầu xe lớn – tài xế không nhìn thấy bạn.":
    "赤信号で、大きな車のすぐ前にすり抜けて立たないこと — 運転手にはあなたが見えません。",
  "Không bám sát đuôi xe": "大きな車のすぐ後ろにつかない",
  "Giữ khoảng cách đủ xa phía sau để tài xế thấy bạn trong gương và bạn kịp phanh.":
    "運転手がミラーであなたを見られて、あなたもブレーキが間に合うくらい、後ろで十分に距離をとりましょう。",
  "Xe lớn bật xi nhan: nhường đường": "大きな車がウインカーを出したら：道をゆずる",
  "Thấy xe lớn bật xi nhan rẽ, hãy dừng lại phía sau, chờ xe rẽ xong rồi mới đi.":
    "大きな車が曲がる合図を出したら、後ろで止まり、曲がり終わってから進みましょう。",
  "Tránh xa góc cua khi xe lớn rẽ": "大きな車が曲がるときは角から離れる",
  "Bánh sau và thùng xe đi lệch vào phía trong cua. Đứng sát góc cua là đứng trên đường quét của thùng xe.":
    "後輪と荷台はカーブの内側を通ります。角に立つことは、荷台が通る道の上に立つことです。",
  "Đèn lùi, tiếng “tít tít”: tránh xa phía sau": "バックランプ、「ピーピー」という音：後ろから離れる",
  "Xe lớn đang lùi thì không đi vòng ra phía sau. Chờ ở nơi tài xế nhìn thấy bạn.":
    "大きな車がバックしているときは、後ろへ回り込まない。運転手から見える場所で待ちましょう。",
  "Xuống xe buýt: đừng băng qua đầu xe": "バスを降りたら：前を横切らない",
  "Chờ xe buýt, xe đưa đón đi khỏi rồi quan sát hai phía, qua đường ở nơi có vạch kẻ. Xe đang dừng che khuất bạn với xe phía sau.":
    "バスやスクールバスが行ってから左右を確かめ、横断歩道のある所で渡りましょう。止まっているバスは、後ろの車からあなたを隠してしまいます。",
  "Gặp xe chở hàng nguy hiểm: tránh xa": "危険物を運ぶ車に出会ったら：離れる",
  "Xe bồn xăng dầu, xe có biểu trưng hàng nguy hiểm, chữ CẤM LỬA: không đi sát, không bám đuôi, không vượt ẩu.":
    "タンクローリー、危険物の標識や「火気厳禁」（CẤM LỬA）の文字がある車：近づかない、後ろにつかない、無理に追い越さない。",
  "Để mình được nhìn thấy": "自分を見えるようにする",
  "Mặc áo sáng màu, bật đèn khi trời tối hoặc mưa, không đi vào góc khuất.":
    "明るい色の服を着て、暗いときや雨のときはライトをつけ、見えにくい所に入らないこと。",
  "Tập trung khi đi đường": "道路では集中する",
  "Không dùng điện thoại, không đeo tai nghe – để nghe được còi và tiếng xe lớn đến gần.":
    "スマホを使わない、イヤホンをしない — クラクションや大きな車が近づく音が聞こえるように。",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.":
    "トラックやコンテナトラックの運転席はとても高く、運転手は車のすぐ前にいる人や小さな車が見えません。",
  "Chỉ gương chính": "メインミラーのみ",
  "+ gương cầu lồi / góc rộng": "+ 凸面鏡／広角ミラー",
  "+ gương sát thân & gương trước đầu xe": "+ 側方直前ミラー・前方ミラー",
  "+ camera điểm mù": "+ 死角カメラ",
  "Học sinh đi bộ": "歩いている生徒",
  "Đỉnh đầu": "頭のてっぺん",
  Vai: "肩",
  Hông: "腰",
  "Đầu gối": "ひざ",
  "Học sinh đi xe đạp / xe đạp điện": "自転車／電動自転車の生徒",
  "Đỉnh mũ bảo hiểm": "ヘルメットのてっぺん",
  "Yên xe": "サドル",
  "Bánh xe": "車輪",
  "Người đi xe máy": "バイクに乗っている人",
  "Xe container (đầu kéo + sơ mi rơ moóc)": "コンテナトラック（トラクター＋セミトレーラー）",
  "Bắt đầu": "はじめに",
  "Vùng mù {n}/4": "死角 {n}/4",
  "Tổng kết": "まとめ",
  "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn": "ミラーに運転手が見えなければ、運転手にもあなたは見えていない",
  "Phần 3 · Chuyên đề": "パート3 · テーマ",
  "Điểm mù là gì?": "死角とは？",
  "Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Chọn một loại xe, rồi cuộn xuống để camera bay quanh xe và lần lượt bật từng vùng mù.":
    "死角とは、ミラーを見ても運転手には見えない車のまわりの範囲のことです。車を選んで下にスクロールすると、カメラが車のまわりを飛び、死角を一つずつ表示します。",
  "Chọn loại xe": "車を選ぶ",
  "Cuộn hoặc dùng mũi tên để xem {xe}": "スクロールまたは矢印で{xe}を見る",
  "Câu chuyện điểm mù – {xe}": "死角のストーリー — {xe}",
  "Mô hình 3D {xe} và các vùng mù": "{xe}の3Dモデルと死角",
  "Mở phần mô tả tình huống": "場面の説明を開く",
  "Thu gọn phần mô tả tình huống": "場面の説明を閉じる",
  "Điều hướng các bước điểm mù": "死角のステップ切り替え",
  "Xem bước trước": "前のステップ",
  Trước: "前へ",
  "Xem bước tiếp theo": "次のステップ",
  Tiếp: "次へ",
  "So sánh": "くらべる",
  "6 loại xe lớn – 6 kiểu vùng mù": "6種類の大きな車 — 6通りの死角",
  "Cả 6 sơ đồ vẽ cùng một tỉ lệ, mũi xe ở cùng một chỗ: xe càng dài, vùng mù hai bên càng dài; cabin càng cao, vùng mù phía trước càng dài.":
    "6つの図は同じ縮尺で、車の先端を同じ位置にそろえています。車が長いほど両側の死角が長く、運転席が高いほど前方の死角が長くなります。",
  "So sánh vùng mù 6 loại xe": "6種類の車の死角をくらべる",
  "Đang xem": "表示中",
  "Xem câu chuyện 3D": "3Dストーリーを見る",
  "Thí nghiệm": "実験",
  "Vùng mù của {xe} thay đổi thế nào?": "{xe}の死角はどう変わる？",
  "Vùng đỏ trên mặt đường là chỗ tài xế không thể thấy bạn. Kéo để xoay xe, bấm “Xem khi xe rẽ phải” để thấy thân xe quét qua đâu.":
    "道路の赤い部分は、運転手からあなたが見えない場所です。ドラッグで車を回転させ、「右折するところを見る」を押すと、車体がどこを通るかがわかります。",
  "Đổi người đứng quanh xe và bộ gương của xe: vùng đỏ là chỗ tài xế không thể thấy, tính bằng cách dò từng tia nhìn qua kính và qua từng gương.":
    "車のまわりにいる人と車のミラーの組み合わせを変えてみましょう。赤い部分は運転手に見えない場所で、窓や各ミラーを通る視線を一本ずつたどって計算しています。",
  "Chế độ xem": "表示モード",
  "Dễ hiểu": "かんたん",
  "Chi tiết": "くわしく",
  "Thí nghiệm vùng mù {xe}": "死角の実験 — {xe}",
  "Đang tải thí nghiệm…": "実験を読み込み中…",
  "Thử tính": "計算してみよう",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài?": "なぜ運転席が高いほど前方の死角は長くなるの？",
  "Chọn một loại xe và kéo thanh chiều cao: bạn đứng gần hơn khoảng cách màu đỏ là tài xế không nhìn thấy bạn qua kính chắn gió.":
    "車を選んで身長のスライダーを動かしてみましょう。赤い距離より近くに立つと、運転手はフロントガラスごしにあなたを見られません。",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài": "なぜ運転席が高いほど前方の死角は長くなるのか",
  "Căn cứ pháp lý": "法的根拠",
  "Luật nói gì?": "法律ではどうなっている？",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 không dùng chữ “điểm mù”. Nhưng nhiều quy định giúp tránh tai nạn vì điểm mù: tài xế phải quan sát trước khi rẽ, khi lùi; gặp xe chở hàng nguy hiểm phải giảm tốc độ; xe đạp điện đi đúng làn… Dưới đây là nguyên văn các quy định liên quan.":
    "2024年の道路交通秩序・安全法には「死角」という言葉はありません。でも多くの規定が死角による事故を防ぐのに役立ちます。運転者は曲がる前やバックする前に確認する、危険物を運ぶ車に出会ったら減速する、電動自転車は正しい車線を走る…。以下は関係する規定の参考訳です。",
  "Luật nói gì về điểm mù": "死角について法律が定めていること",
  "Với {xe}": "{xe}の場合",
  "Với mọi xe lớn": "すべての大きな車",
  "Trích nguyên văn từ Luật số 36/2024/QH15 (hiệu lực từ 01/01/2025). Trang này không nêu mức phạt. Nội dung đang chờ thầy cô đối chiếu văn bản gốc.":
    "法律第36/2024/QH15号（2025年1月1日施行）の参考訳です。正式なのはベトナム語の原文です。このページでは罰金額を示していません。先生による原文との照合を待っています。",
  "Ghi nhớ": "おぼえよう",
  "{n} nguyên tắc vàng tránh điểm mù": "死角を避ける{n}つの黄金ルール",
  "Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra.": "タイトルを読んで理由を考えてから、カードをめくって確かめよう。",
  "{n} nguyên tắc vàng": "{n}つの黄金ルール",
  Nguồn: "出典",
  "Đây là sản phẩm giáo dục – có thể còn sai sót. Xem mọi nguồn, phần nào chưa kiểm chứng và cách báo sai ở trang <l>Tính minh bạch</l>.":
    "これは教育用の作品で、まだ誤りがあるかもしれません。すべての出典、まだ確認できていない部分、誤りの報告方法は<l>透明性</l>のページをご覧ください。",
  "Đến lượt bạn thử!": "あなたもやってみよう！",
  "Góc nhìn tài xế – 3 trạm trên đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.":
    "運転手の目線 — 家から学校までの道の3つのステーション：運転席に座り、正しい位置に止まり、安全に学校へ行こう。",
  "Chọn màn chơi": "ステージを選ぶ",
  "Ôn bài": "復習",
  "Phòng CSGT Công an TP.HCM": "ホーチミン市公安交通警察部",
  "khuyến cáo về điểm mù xe tải, xe container": "トラック・コンテナトラックの死角についての注意",
  "Xem {xe} 3D": "{xe}を3Dで見る",
  "Vùng đỏ: vùng mù (minh hoạ). Cả 6 loại xe vẽ cùng một tỉ lệ.": "赤い部分：死角（イメージ図）。6種類の車は同じ縮尺で描いています。",
  "Vùng quét khi rẽ – tránh xa": "曲がるときに通る範囲 — 離れて",
  "{xe} 3D đứng chờ đèn, các vùng mù tô đỏ trên mặt đường": "信号待ちをしている3Dの{xe}。死角は道路に赤で示しています",
  "Vùng mù": "死角",
  "Thân xe quét qua khi rẽ": "曲がるとき車体が通る",
  "Xem lại 4 vùng mù": "4つの死角をもう一度見る",
  "Xem khi xe rẽ phải": "右折するところを見る",
  "Kéo để xoay · chụm/cuộn để phóng to": "ドラッグで回転 · ピンチ/スクロールで拡大",
  "Vùng quét khi rẽ": "曲がるときに通る範囲",
  "Khi xe rẽ phải, thân xe quét qua cả phần mặt đường sọc cam – phần sau xe đi lệch vào phía trong cua. Đứng chờ ở đây là có thể bị cuốn vào gầm xe.":
    "車が右に曲がるとき、車体はオレンジのしま模様の部分も通ります — 後ろの部分はカーブの内側を通るのです。ここで待っていると、車の下に巻き込まれるおそれがあります。",
  "Vùng mù tính theo mô hình hình học, mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Hình vùng mù: dò tia nhìn từ mắt tài xế qua kính và 2 gương chính (mức bắt buộc theo QCVN 09:2024/BGTVT, hướng chỉnh theo QCVN 33:2024/BGTVT), người đi xe đạp. Lời khuyên đối chiếu: {nguon}.":
    "死角は幾何モデルによる計算で、イメージです。実際は車種によって異なります。死角の形：運転手の目から窓と2枚のメインミラー（QCVN 09:2024/BGTVTで義務づけられた最低限、向きはQCVN 33:2024/BGTVTに準拠）を通る視線をたどり、自転車に乗った人を対象にしています。アドバイスの照合先：{nguon}。",
  "Đèn lùi · tít tít": "バックランプ · ピーピー",
  "Đèn đỏ: đang chờ": "赤信号：待機中",
  "Đèn xanh: xe lăn bánh": "青信号：発進",
  "Xe sau không thấy bạn": "後ろの車からあなたは見えない",
  "Bản đồ vùng mù nhìn từ trên xuống": "上から見た死角マップ",
  "Chưa tải được dữ liệu vùng mù. Bạn tải lại trang thử nhé.": "死角のデータを読み込めませんでした。ページを再読み込みしてください。",
  "Đang tải bản đồ vùng mù…": "死角マップを読み込み中…",
  "Bản vẽ vùng mù {xe} nhìn từ trên xuống, {nguoi}, đường viền chính xác theo ô lưới": "{xe}の死角を上から見た図、{nguoi}、輪郭は格子どおり正確",
  "Thu nhỏ": "縮小",
  "Phóng to bản vẽ": "図を拡大",
  "{xe} 3D với bản đồ vùng mù của {nguoi}": "3Dの{xe}と{nguoi}の死角マップ",
  "Tài xế không thấy": "運転手に見えない",
  "Chỉ thấy qua gương": "ミラーでのみ見える",
  "Chỉ thấy qua camera": "カメラでのみ見える",
  "Người ở quanh xe": "車のまわりの人",
  "Xe có những gương nào": "車にどのミラーがあるか",
  "{g} (bắt buộc)": "{g}（義務）",
  "Góc xem": "視点",
  "Hiện vùng chỉ thấy qua gương": "ミラーでのみ見える範囲を表示",
  "Diện tích tài xế không thấy": "運転手に見えない面積",
  Tổng: "合計",
  "So với chỉ có gương chính: vùng mù còn": "メインミラーだけのときとくらべて、残る死角は",
  "Thêm gương giúp tài xế thấy nhiều hơn – nhưng hình trong gương cầu lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót.":
    "ミラーを増やすと運転手はより多く見えます — でも凸面鏡に映る姿はとても小さく、ちらっと見るだけでは見落としやすいのです。",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Bản đồ tính bằng cách dò từng tia nhìn từ mắt tài xế qua kính, qua từng gương, có tính phần thân xe che khuất. Theo QCVN 09:2024/BGTVT (Phụ lục C), xe ô tô bắt buộc có ít nhất 2 gương chính, mỗi bên một gương – gương góc rộng, gương sát thân, gương trước đầu xe là tuỳ chọn. Hướng chỉnh và độ cong gương lấy theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Kích thước xe, vị trí ghế lái và chỗ lắp gương vẫn là <b>số giả định</b> (chưa đối chiếu catalogue xe) – hình dạng vùng mù đúng về nguyên lý, con số cụ thể có thể khác trên xe thật.":
    "死角は幾何モデル（運転手の目の位置、運転席、ミラー）による計算で、イメージです。実際は車種によって異なります。マップは、運転手の目から窓と各ミラーを通る視線を一本ずつたどり、車体にさえぎられる部分も考えて作っています。QCVN 09:2024/BGTVT（附属書C）により、自動車には左右に1枚ずつ、少なくとも2枚のメインミラーが義務づけられています — 広角ミラー、側方直前ミラー、前方ミラーは任意です。ミラーの向きと曲率はQCVN 33:2024/BGTVTの必要視界に従っています。車の寸法、運転席の位置、ミラーの取り付け位置はまだ<b>仮定の値</b>（車両カタログと未照合）です — 死角の形は原理的には正しいものの、実車では具体的な数値が異なることがあります。",
  "Mặt cắt đầu {xe} nhìn ngang: tia nhìn của tài xế đi sát mép dưới kính chắn gió; bạn cao {h} mét đứng gần hơn {d} mét trước mũi xe thì bị khuất":
    "{xe}の前部を横から見た断面図：運転手の視線はフロントガラスの下端すれすれを通ります。身長{h}メートルの生徒が車の前{d}メートルより近くに立つと隠れます",
  "Mắt tài xế": "運転手の目",
  "Vùng tài xế không thấy": "運転手に見えない範囲",
  "Tia nhìn sát mép dưới kính chắn gió": "フロントガラス下端すれすれの視線",
  "Chiều cao của bạn: {h} m": "あなたの身長：{h} m",
  "Tính tới đỉnh đầu (đi bộ) hoặc đỉnh mũ bảo hiểm (ngồi trên xe).": "歩くときは頭のてっぺん、乗り物に乗るときはヘルメットのてっぺんまでの高さです。",
  "{h} mét": "{h} メートル",
  "Đứng trước mũi {xe} gần hơn khoảng {d} m là tài xế <b>không nhìn thấy bạn</b> qua kính chắn gió.":
    "{xe}の前、約{d} mより近くに立つと、運転手はフロントガラスごしに<b>あなたを見られません</b>。",
  "Thấy được đầu bạn": "頭は見える",
  "Bạn cao hơn tia nhìn sát mép kính của {xe}. Nhưng một bạn thấp hơn, hay một bạn đang cúi nhặt đồ sát đầu xe, vẫn có thể bị khuất.":
    "あなたは{xe}のガラスの下端ごしの視線より背が高いです。でも、もっと背の低い子や、車のすぐ前でしゃがんで物を拾っている子は隠れることがあります。",
  "Mắt tài xế càng cao, tia nhìn qua mép kính càng chúc xuống xa phía trước – vùng khuất càng dài. Đây chính là <b>hai tam giác đồng dạng</b> trong môn Toán lớp 8!":
    "運転手の目が高いほど、ガラスの下端ごしの視線が地面に届くのは前方の遠くになり、隠れる範囲が長くなります。これはまさに中学数学の<b>2つの相似な三角形</b>です！",
  "Xem cách tính": "計算のしかたを見る",
  "Mắt tài xế cao <b>{mat} m</b>, lùi sau mũi xe <b>{matLui} m</b>; mép dưới kính cao <b>{kinh} m</b>, lùi <b>{kinhLui} m</b>. Cứ đi về phía trước 1 m, tia nhìn hạ thấp {doc} m. Để hạ từ tầm mắt xuống ngang đầu bạn ({h} m) cần đi ({mat} − {h}) : {doc} ≈ {tuMat} m tính từ mắt, tức khoảng {tuMui} m tính từ mũi xe.":
    "運転手の目の高さは<b>{mat} m</b>、車の先端から<b>{matLui} m</b>後ろ。フロントガラスの下端の高さは<b>{kinh} m</b>、<b>{kinhLui} m</b>後ろ。前に1 m進むごとに、視線は{doc} m下がります。目の高さからあなたの頭（{h} m）まで下がるには({mat} − {h}) : {doc} ≈ {tuMat} m（目から）、つまり車の先端から約{tuMui} m必要です。",
  "Số đo mắt tài xế và mép kính là ước lượng minh hoạ cho từng loại xe; xe thật khác nhau theo đời xe, ghế ngồi và gương nhìn phía trước (nếu có).":
    "運転手の目とガラス下端の数値は車の種類ごとのイメージ用の見積もりです。実際の車は年式、座席、前方ミラー（ある場合）によって異なります。",
  "Sơ đồ {xe} nhìn từ trên xuống, tô đỏ {vung}": "{xe}を上から見た図。{vung}を赤で表示",
  "Sơ đồ 4 vùng mù của {xe} nhìn từ trên xuống": "{xe}の4つの死角を上から見た図",
  "Trước: tài xế thấy bạn": "前：運転手から見える",
  "2 gương chính – mức bắt buộc theo QCVN 09:2024/BGTVT Phụ lục C": "メインミラー2枚 — QCVN 09:2024/BGTVT附属書Cの義務レベル",
  "cấu hình gương ({cauHinh})": "ミラー構成（{cauHinh}）",
  "Tài xế không thấy (vùng mù)": "運転手に見えない（死角）",
  "Thấy được (trực tiếp hoặc qua gương)": "見える（直接またはミラーで）",
  "Thấy trực tiếp qua kính": "ガラスごしに直接見える",
  "Vùng tài xế không thấy {nguoi} – tổng {dt} m²": "運転手から{nguoi}が見えない範囲 — 合計{dt} m²",
  "Gương: {g}.": "ミラー：{g}。",
  " · viền theo ô lưới {o} m (chính xác)": " · 輪郭は{o} mの格子どおり（正確）",
  "Hướng chỉnh + độ cong gương theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Đầu xe hướng lên trên; chấm xanh lá: mắt tài xế.":
    "ミラーの向きと曲率はQCVN 33:2024/BGTVTの必要視界に従っています。車の前は上向き。緑の点：運転手の目。",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.":
    "死角は幾何モデル（運転手の目の位置、運転席、ミラー）による計算で、イメージです。実際は車種によって異なります。",
  "Kích thước xe, vị trí ghế lái, chỗ lắp gương là số giả định (chưa đối chiếu catalogue). Dữ liệu {ban}.":
    "車の寸法、運転席の位置、ミラーの取り付け位置は仮定の値です（カタログと未照合）。データ {ban}。",
  "Trước mũi xe": "車の前",
  "Bên phải": "右側",
  "Bên trái": "左側",
  "Sau đuôi xe": "車の後ろ",
  "Phía trước": "前方",
  "Phía sau": "後方",
  "Bản vẽ chính xác": "正確な図",
  "Từ trên cao": "上から",
  "Góc nghiêng": "ななめから",
  "Ghế tài xế": "運転席",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}項",
  "điểm {x}": "{x}号",
  "Luật 36/2024/QH15, {ref}:": "法律第36/2024/QH15号、{ref}：",
  "Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "安全が確保され、ほかの人や車の妨げにならないときにだけ進路を変えることができる。（参考訳）",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "道路交通秩序・安全法 第36/2024/QH15号",
  "Hiệu lực từ 01/01/2025. Các đoạn trích (Điều 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.":
    "2025年1月1日施行。抜粋（第12、13、14、15、16、30、31、34、46、51条）はプロジェクトチームが用意した法令ファイルからそのまま引用し、プログラムで一字ずつ、条・項・号まで照合しています。",
  "Nghị định số 151/2024/NĐ-CP của Chính phủ": "政府議定第151/2024/NĐ-CP号",
  "Xe ô tô kinh doanh vận tải chuyên chở trẻ em mầm non, học sinh sơn màu vàng đậm, có dấu hiệu nhận biết; hiệu lực từ 01/01/2025. Cần đối chiếu điều, khoản trong văn bản gốc.":
    "幼児・児童生徒を運ぶ営業用自動車は濃い黄色に塗り、識別表示を付ける。2025年1月1日施行。条・項の番号は原文との照合が必要です。",
  "Khuyến cáo của Cục Cảnh sát giao thông và Phòng CSGT Công an TP.HCM về điểm mù xe tải, xe container":
    "交通警察局およびホーチミン市公安交通警察部によるトラック・コンテナトラックの死角についての注意",
  "Không đi gần, đi ngay phía trước đầu xe, đi sát hai bên thành xe hoặc cắt ngang hướng xe; không chạy song song lâu bên xe container. Theo báo Tuổi Trẻ (04/09/2025) và Ngôi Sao (14/06/2026).":
    "車に近づかない、車のすぐ前や両側にぴったりつかない、車の進路を横切らない。コンテナトラックと長く並んで走らない。トゥオイチェー紙（2025年9月4日）とゴイサオ（2026年6月14日）の報道による。",
  "Phòng Cảnh sát giao thông Công an TP. Hồ Chí Minh – Nhận biết nguy hiểm và phòng tránh tai nạn giao thông đối với các “Điểm mù” của xe tải, xe container (12/05/2025)":
    "ホーチミン市公安交通警察部 — トラック・コンテナトラックの「死角」の危険を知り、交通事故を防ぐ（2025年5月12日）",
  "Bài khuyến cáo của Lực lượng CSGT Cát Lái: điểm mù phía trước, phía sau, hai bên hông, khi xe chuyển hướng, trên gương chiếu hậu và cột chữ A; cách nhận biết: nhìn vào kính chiếu hậu thấy tài xế thì tài xế cũng thấy bạn.":
    "カットライ交通警察隊の注意：前方、後方、両側、車が曲がるとき、バックミラー、Aピラーの死角。見分け方：ミラーに運転手が見えれば、運転手にもあなたが見えている。",
  "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Đại học Loughborough, Anh, 2016)":
    "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles（英国ラフバラー大学、2016年）",
  "Nghiên cứu do Giao thông London (TfL) đặt hàng: chiều cao cabin là yếu tố chính quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước lớn nhất.":
    "ロンドン交通局（TfL）の委託研究：運転席の高さが死角の大きさを決める主な要因で、工事車両は前方の隠れる範囲が最も大きい。",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "交通警察局の注意と、大きな車の死角に関する交通安全の啓発資料をもとにまとめたもの",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.":
    "公開前に、プロジェクトチームが公式の注意と照合して修正する必要があります。",
};
export default dict;
