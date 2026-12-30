// Từ điển Thoát Điểm Mù – nhóm 13 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh.":
    "反対方向の2台のバイクが、1台しか通れない農村の橋に上がります。橋の両端の坂が向こうの車両を隠し、頂上に着いて初めて気づくため、よける場所が足りません。",
  "Dốc ở hai đầu cầu nông thôn che xe đang lên từ bên kia, và mặt cầu chỉ đủ cho một xe. Hai xe cùng tăng tốc lên dốc chỉ thấy nhau ở đỉnh cầu, khi không còn chỗ tránh. Giảm tốc trước dốc, đi sát phần đường mình và sẵn sàng nhường lượt thì một xe chờ, một xe qua.":
    "農村の橋の両端の坂が反対側から上がる車両を隠し、橋の幅は1台分しかありません。2台とも加速して坂を上がると、頂上で初めておたがいに見え、もうよける場所がありません。坂の前で減速し、自分の側を走り、順番を譲る用意をすれば、1台が待って1台が渡れます。",
  "Hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường.": "2台のバイクが先に通ろうと、1車線の橋の頂上へ加速する。",
  "Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "橋の坂の前で減速し、自分の側を走り、交通の決まりに従って順番に渡る。安全にすれ違う。",
  "Cầu nhỏ chỉ đủ một làn nên ai cũng chạy giữa cầu. Bạn tăng ga lên dốc để qua trước, người đi xe máy bên kia cũng làm y như vậy. Dốc cầu che nên hai người không biết có nhau. Lên gần tới đỉnh mới thấy thì chỉ còn chừng một giây, lan can hai bên, không kịp tránh nhau.":
    "小さな橋は1車線なので、だれもが真ん中を走る。あなたは先に渡ろうと加速して坂を上がり、反対側のバイクの人もまったく同じことをする。橋の坂が隠すので、おたがいがいることを知らない。頂上の近くで気づいたときは残り1秒ほどで、両側は欄干、よけきれない。",
  "Thấy biển cầu hẹp, bạn giảm tốc từ xa, tấp vào chỗ tránh trước chân cầu, bấm còi và nhìn lên đỉnh cầu. Có xe đã lên cầu trước, bạn chờ xe đó qua hẳn. Mặt cầu trống bạn mới lên, đi chậm qua đỉnh dốc.":
    "狭い橋の標識を見たあなたは早めに減速し、橋の手前の待避場所に寄り、クラクションを鳴らして橋の頂上を見る。先に橋に上がった車があるので、完全に通り過ぎるのを待つ。橋があいてから上がり、頂上をゆっくり越える。",
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "反対方向の2台のバイクが、1台しか通れない農村の橋に上がります。橋の両端の坂が向こうの車両を隠し、頂上に着いて初めて気づくため、よける場所が足りません。危険の仕組みは狭い橋での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「2台のバイクが先に通ろうと、1車線の橋の頂上へ加速する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Hai xe máy ngược chiều trên cầu bê tông nông thôn hẹp.": "狭い農村のコンクリート橋の上、反対方向の2台のバイク。",
  "Cầu nhỏ qua kênh có mặt cầu chỉ đủ một xe, độ dốc hai đầu lớn.": "水路にかかる小さな橋で、幅は1台分、両端の坂が急です。",
  "Hai xe máy; lan can cầu; đỉnh cầu che đầu xe phía đối diện.": "2台のバイク、橋の欄干、相手の車両の前部を隠す橋の頂上。",
  "Giả định: Lưu lượng thấp, nhịp xe ngẫu nhiên; hai xe tới cùng lúc là nguy cơ chính. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量は少なく、車が来る時間はまちまち。2台が同時に着くのが主な危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp nếu có; biển nhường đường qua nơi hẹp nếu thực địa sử dụng.":
    "合いそうな標識：あれば狭い橋の標識W.212。現場で使われていれば、狭い場所での譲り合いの標識。",
  "Phải dừng/nhường trước khi lên cầu khi không nhìn được bên kia, không tranh lên đỉnh cầu cùng xe đối diện. Phương án an toàn đề xuất: Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "向こうが見えないときは橋に上がる前に止まって譲り、対向車と頂上を争わないこと。提案する安全な方法：橋の坂の前で減速し、自分の側を走り、交通の決まりに従って順番に渡る。安全にすれ違う。",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn.":
    "車が小さな橋を渡っているとき、欄干と橋の幅に余裕がないのにバイクが横から追い越そうとします。運転者には横のすぐ近くのバイクが見えにくく、安全によける車線もありません。",
  "Cầu nhỏ chỉ đủ cho một xe, lan can sát hai bên nên không có chỗ tránh. Xe máy chen sát hông ô tô nằm trong vùng tài xế khó thấy và bị kẹp giữa ô tô với lan can. Chờ ô tô qua hết cầu rồi mới đi thì mỗi lúc chỉ có một xe trên mặt cầu hẹp.":
    "小さな橋は1台分の幅しかなく、欄干が両側ぎりぎりにあるので、よける場所がありません。車の横に入りこんだバイクは運転者から見えにくい範囲にいて、車と欄干に挟まれます。車が橋を渡りきるのを待ってから進めば、狭い橋の上はいつも1台だけになります。",
  "Xe máy chen sát hông ô tô khi cầu chỉ đủ một xe.": "1台分しかない橋で、バイクが車のすぐ横に入りこむ。",
  "Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "狭い1車線の橋で追い越したり割りこんだりしない。大きい車両が渡るのを待ち、安全な間隔を保つ。",
  "Ô tô đang đi giữa cầu hẹp, bạn thấy bên phải còn một khe nhỏ nên luồn lên. Lúc này bạn ở trong điểm mù gương phải của ô tô. Gần hết cầu, tài xế lái dần về bên phải đường mà không biết có bạn. Bạn bị ép vào lan can, không còn chỗ thoát.":
    "車が狭い橋の真ん中を走っている。あなたは右に小さなすき間を見つけて入りこむ。そこは車の右ミラーの死角だ。橋の終わり近くで、運転者はあなたに気づかず、だんだん右に寄る。あなたは欄干に押しつけられ、逃げ場がない。",
  "Cầu chỉ đủ một ô tô, bạn giảm tốc và dừng ở đầu cầu. Ô tô qua hết cầu, mặt cầu trống, bạn mới lên và đi giữa phần đường. Chờ vài giây thì không ai bị ép vào lan can.":
    "橋は車1台分しかないので、あなたは減速して橋の手前で止まる。車が渡りきり、橋があいてから上がり、道の真ん中を走る。数秒待てば、だれも欄干に押しつけられない。",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy chen sát hông ô tô khi cầu chỉ đủ một xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が小さな橋を渡っているとき、欄干と橋の幅に余裕がないのにバイクが横から追い越そうとします。運転者には横のすぐ近くのバイクが見えにくく、安全によける車線もありません。危険の仕組みは狭い橋での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「1台分しかない橋で、バイクが車のすぐ横に入りこむ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy cố vượt song song ô tô trên cầu hẹp.": "狭い橋で車と並んで追い越そうとするバイク。",
  "Cầu nông thôn một làn, lan can cứng và không có lề thoát.": "1車線の農村の橋で、欄干は固く、逃げる端がありません。",
  "Ô tô con đang qua cầu; xe máy ép sát hông; lan can cầu.": "橋を渡る乗用車、横のすぐ近くのバイク、橋の欄干。",
  "Giả định: Ít xe nhưng không gian ngang luôn hạn chế bất kể lưu lượng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車は少ないが、交通量にかかわらず横の空間はいつも限られます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp, biển giới hạn chiều rộng nếu có.": "合いそうな標識：狭い橋の標識W.212、あれば幅の制限標識。",
  "Lan can loại bỏ đường tránh, ô tô có vùng quan sát hông; xe máy cần đi sau chờ hết cầu, không luồn cạnh xe. Phương án an toàn đề xuất: Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "欄干でよける道がなく、車の横には見えない範囲があります。バイクは後ろで橋が終わるのを待ち、車の横に入りこまないこと。提案する安全な方法：狭い1車線の橋で追い越したり割りこんだりしない。大きい車両が渡るのを待ち、安全な間隔を保つ。",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ.":
    "バイクが橋の坂を下ります。橋台や高い欄干が、橋のすぐ下の細い道から出る自転車を隠し、2台が急に出会います。",
  "Mố cầu và lan can cao che đoạn đường nhỏ sát chân cầu. Người đổ dốc rồi rẽ vào đó không thấy xe đạp đang đi ra, và xe đạp cũng không thấy họ. Giảm tốc từ trên cầu, nhìn qua mố cầu rồi mới rẽ thì còn đủ quãng để dừng hoặc nhường.":
    "橋台と高い欄干が、橋のすぐ下の細い道を隠します。坂を下ってそこへ曲がる人には出てくる自転車が見えず、自転車からもその人が見えません。橋の上から減速し、橋台の先を見てから曲がれば、止まるか譲る距離があります。",
  "Đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu.": "橋の坂を速く下り、橋台の先を確認せずにわき道へ入る。",
  "Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "橋の上から減速する。橋台の先を確認し、大通りの車に譲り、安全なときだけ向きを変える。",
  "Bạn thả dốc cầu nhanh, tới sát chân cầu mới xi nhan rồi ôm cua vào đường nhỏ. Mố cầu và bụi cây rậm che đường nhỏ nên bạn không biết có xe đạp đang đi ra. Cua rộng làm bạn lấn sang phần đường của xe đạp, thấy nhau thì đã ở ngay trước mặt.":
    "あなたは橋の坂を速く下り、橋の下まで来てからウインカーを出し、細い道へ曲がる。橋台と茂った草木が道を隠し、自転車が出てくることを知らない。大回りで自転車の側に入り、気づいたときには目の前だ。",
  "Từ trên cầu bạn đã giảm tốc và bật xi nhan phải. Tới chân cầu, bạn đi thật chậm, nhìn qua mố cầu thì thấy xe đạp, dừng nhường cho xe đạp ra hẳn. Đường trống, bạn rẽ chậm, đi sát bên phải.":
    "橋の上で、あなたはもう減速して右のウインカーを出している。橋の下ではとてもゆっくり進み、橋台の先を見て自転車に気づき、止まって出きるまで譲る。道があいたら、右側に寄ってゆっくり曲がる。",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが橋の坂を下ります。橋台や高い欄干が、橋のすぐ下の細い道から出る自転車を隠し、2台が急に出会います。危険の仕組みは狭い橋での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「橋の坂を速く下り、橋台の先を確認せずにわき道へ入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy xuống dốc cầu; xe đạp từ đường nhỏ chân cầu.": "橋の坂を下るバイク、橋の下の細い道から来る自転車。",
  "Đầu cầu cao với mố cầu và đường dân sinh giao sát dốc xuống.": "高い橋の端で、橋台があり、生活道路が坂のすぐ下で交わります。",
  "Xe máy xuống dốc; xe đạp từ đường nhỏ; mố cầu chắn tầm nhìn.": "坂を下るバイク、細い道から来る自転車、視界を遮る橋台。",
  "Giả định: Thưa trên đường nông thôn, góc nhìn chỉ mở khi xe đến gần chân cầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：農村の道で交通は少なく、橋の下に近づいて初めて見通しが開けます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh phụ tùy tổ chức; W.212 nếu cầu hẹp.":
    "合いそうな標識：わき道は交通の仕組みに応じてW.208/R.122。狭い橋ならW.212。",
  "Xe xuống dốc khó phanh hơn và mố cầu chắn xe đạp; giảm tốc từ trên cầu, không đợi tới sát chân cầu. Phương án an toàn đề xuất: Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "下り坂はブレーキがききにくく、橋台が自転車を隠します。橋の下に着くまで待たず、橋の上から減速します。提案する安全な方法：橋の上から減速する。橋台の先を確認し、大通りの車に譲り、安全なときだけ向きを変える。",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước.":
    "前を走る高い荷物の車両が、狭い橋の上の歩行者や自転車を隠します。後ろの車両は前の人に気づかず追い越そうとします。",
  "Xe chở hàng cao phía trước che người đi bộ và xe đạp trên mặt cầu hẹp. Người phía sau định vượt mà không biết có người ngay trước xe hàng. Giữ khoảng cách, giảm tốc và không vượt khi chưa thấy rõ phía trước thì không bất ngờ gặp người trên cầu.":
    "前の高い荷物の車両が、狭い橋の上の歩行者や自転車を隠します。後ろの人は、荷物の車両のすぐ前に人がいると知らずに追い越そうとします。間隔をとり、減速し、前がはっきり見えないうちは追い越さなければ、橋の上で急に人と出会いません。",
  "Đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu.": "荷物を積んだ車のすぐ後ろを走り、橋の上の歩行者が見えない。",
  "Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "狭い橋では確認できる間隔をとって減速する。前の人と道路がはっきり見えないうちは追い越さない。",
  "Bạn bám sát đuôi xe tải chở hàng cao, trước mắt chỉ thấy thùng xe. Sốt ruột vì xe tải chạy chậm, bạn lách sang trái để vượt ngay trên cầu hẹp. Người đi xe đạp ngược chiều bị thùng hàng che nãy giờ hiện ra ngay trước mặt, hai bên là xe tải và lan can.":
    "あなたは高い荷物を積んだトラックのすぐ後ろにいて、目の前には荷台しか見えない。遅いトラックに待ちきれず、狭い橋の上で左へ出て追い越す。荷台に隠れていた対向の自転車の人が目の前に現れ、両側はトラックと欄干だ。",
  "Bạn giảm tốc, giữ khoảng cách khoảng 14 m với xe tải. Nhờ lùi xa ra, bạn nhìn được mặt cầu bên cạnh xe tải và thấy người đi xe đạp từ sớm. Bạn không vượt trên cầu hẹp, đi chậm sau xe tải, qua hết cầu và nhìn rõ phía trước rồi mới tính chuyện vượt.":
    "あなたは減速し、トラックから約14 mの間隔をとる。離れたので、トラックの横の橋の上が見え、自転車の人に早く気づく。狭い橋では追い越さず、トラックの後ろをゆっくり走り、橋を渡りきって前がよく見えてから追い越しを考える。",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前を走る高い荷物の車両が、狭い橋の上の歩行者や自転車を隠します。後ろの車両は前の人に気づかず追い越そうとします。危険の仕組みは狭い橋での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「荷物を積んだ車のすぐ後ろを走り、橋の上の歩行者が見えない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy theo sau xe chở hàng cao trên cầu hẹp, người đi bộ ở phía trước.": "狭い橋で高い荷物の車両の後ろを走るバイク、前の歩行者。",
  "Cầu nông thôn không có vỉa hè riêng, luồng người và xe chung mặt cầu.": "専用の歩道がない農村の橋で、人と車が同じ橋の上を使います。",
  "Xe ba gác/xe tải chở hàng; xe máy phía sau; người đi bộ/xe đạp phía trước.": "荷物を積んだ三輪車やトラック、後ろのバイク、前の歩行者や自転車。",
  "Giả định: Trung bình vào lúc chở nông sản, không gian hẹp làm vượt xe khó. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：農作物を運ぶ時間は中くらい。狭い空間で追い越しは難しくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.212 khi cầu hẹp; biển cấm vượt nếu có; không thêm biển không phù hợp.":
    "合いそうな標識：狭い橋ならW.212。あれば追い越し禁止の標識。合わない標識を足さないこと。",
  "Hàng hóa che người đi bộ ở phía đầu cầu, phải giữ sau xe chở hàng và không vượt khi chưa xác định luồng đối diện. Phương án an toàn đề xuất: Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "荷物が橋の端の歩行者を隠します。荷物の車両の後ろにいて、対向の流れがわかるまで追い越さないこと。提案する安全な方法：狭い橋では確認できる間隔をとって減速する。前の人と道路がはっきり見えないうちは追い越さない。",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp.":
    "1台のバイクが、坂のある橋の頂上のすぐ先で故障して止まっています。反対側から来る人には頂上近くまで見えず、急ブレーキになるおそれがあります。",
  "Xe máy hỏng dừng ngay sau đỉnh cầu, và độ dốc che nó khỏi người đang lên từ phía bên kia. Lên dốc nhanh thì khi thấy xe hỏng đã không còn quãng để dừng. Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng kịp khi vật cản hiện ra.":
    "故障したバイクは橋の頂上のすぐ先に止まり、坂が反対側から上がる人からそれを隠します。速く上がると、見えたときにはもう止まる距離がありません。頂上の前で減速し、障害物が現れても止まれる速さで進みます。",
  "Lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu.": "橋の途中の故障車が見えないまま、頂上を勢いよく越える。",
  "Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "橋の頂上の前で減速し、故障車が現れたら止まれる速さで進む。譲り、現場の表示に従う。",
  "Bạn lên dốc cầu gần 50 km/h. Ngay bên kia đỉnh cầu có xe máy bị hỏng, chủ xe chưa kịp đặt gì để cảnh báo. Đỉnh dốc che kín nên khi bạn thấy xe hỏng thì khoảng trống không còn đủ để dừng.":
    "あなたは50 km/h近くで橋の坂を上がる。頂上のすぐ向こうに故障したバイクがあり、持ち主はまだ何も警告を置けていない。頂上が完全に隠すので、故障車が見えたときには止まる距離が足りない。",
  "Không nhìn được bên kia đỉnh cầu, bạn giảm tốc từ chân dốc, qua đỉnh ở mức dừng kịp. Thấy xe hỏng, bạn dừng lại, nhường xe máy ngược chiều đi qua, xi nhan trái rồi đi vòng chậm mà không đè vạch liền. Xe hỏng phải dừng trên cầu thì bật đèn khẩn cấp hoặc đặt cảnh báo phía sau xe.":
    "頂上の向こうが見えないので、あなたは坂の下から減速し、止まれる速さで頂上を越える。故障車に気づいて止まり、対向のバイクに譲り、左のウインカーを出して実線を踏まずにゆっくりよける。橋の上で止まるしかない故障車は、ハザードランプをつけるか車の後ろに警告を置く。",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "1台のバイクが、坂のある橋の頂上のすぐ先で故障して止まっています。反対側から来る人には頂上近くまで見えず、急ブレーキになるおそれがあります。危険の仕組みは狭い橋での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「橋の途中の故障車が見えないまま、頂上を勢いよく越える」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy gặp xe hỏng ngay sau đỉnh cầu.": "橋の頂上のすぐ先で故障車に出会うバイク。",
  "Cầu bê tông dốc hai bên, xe hỏng đứng ở nửa bên kia gần đỉnh.": "両側に坂のあるコンクリート橋で、故障車が向こう側の頂上近くに止まっています。",
  "Xe máy đang lên cầu; xe máy hỏng dừng; người dẫn xe nếu có.": "橋を上がるバイク、止まっている故障したバイク、いれば車を押す人。",
  "Giả định: Thưa, tình huống do một xe dừng sai vị trí khuất tầm nhìn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ない。見えない位置に止まった1台が生む場面です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; cảnh báo sự cố tạm thời nếu cơ quan quản lý bố trí.":
    "合いそうな標識：狭い橋ならW.212。管理者が設けていれば、事故・故障の仮の警告。",
  "Đỉnh cầu che xe hỏng đang đứng yên; giữ tốc độ cho phép dừng trong tầm nhìn, không vượt đỉnh cầu bằng tốc độ cao. Phương án an toàn đề xuất: Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "橋の頂上が止まった故障車を隠します。見える範囲で止まれる速度を保ち、速い速度で頂上を越えないこと。提案する安全な方法：橋の頂上の前で減速し、故障車が現れたら止まれる速さで進む。譲り、現場の表示に従う。",
  "Từ tay lái xe máy thấy xe đối diện ngay sau đỉnh cầu hẹp, ô góc trái cho thấy hai xe đang tiến lại gần.":
    "バイクのハンドル越しに、狭い橋の頂上のすぐ先の対向車両が見え、左の小さな画面で2台が近づいている。",
  "Hai xe máy gặp nhau gần đỉnh cầu hẹp.": "2台のバイクが狭い橋の頂上近くで出会う。",
  "Ô tô xanh và xe máy đi sát nhau giữa hai lan can cầu hẹp, xe máy nằm trong vòng đỏ bên phải ô tô.":
    "青い車とバイクが狭い橋の2つの欄干の間で近づき、バイクは車の右の赤い円の中にいる。",
  "Xe máy ở sát hông ô tô trên cầu hẹp.": "狭い橋で、バイクが車のすぐ横にいる。",
  "Người đi xe máy chuẩn bị rẽ vào đường nhỏ, nơi xe đạp vừa xuất hiện sau bụi cây cạnh lan can.":
    "バイクの人が細い道へ曲がろうとし、欄干の横の茂みの後ろから自転車が現れたところ。",
  "Xe đạp vừa ló ra ở góc đường nhánh.": "わき道の角に自転車が現れたところ。",
  "Từ tay lái xe máy thấy xe đạp đi ngược chiều vừa ló bên trái thùng xe tải trên cầu hẹp.":
    "バイクのハンドル越しに、狭い橋でトラックの荷台の左から対向の自転車が現れたのが見える。",
  "Xe đạp xuất hiện sau thùng xe tải trên cầu.": "橋の上で、トラックの荷台の後ろから自転車が現れる。",
  "Từ tay lái xe máy nhìn thấy xe hỏng và chủ xe sát lan can phải gần đỉnh dốc cầu, xa hơn có xe đi ngược chiều.":
    "バイクのハンドル越しに、橋の坂の頂上近く、右の欄干のそばに故障車と持ち主が見え、その先に対向車両がいる。",
  "Xe hỏng nằm sát lan can ngay sau dốc cầu.": "橋の坂のすぐ先、欄干のそばに故障車がある。",
};
export default dict;
