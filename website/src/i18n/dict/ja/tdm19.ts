// Từ điển Thoát Điểm Mù – nhóm 19 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới.":
    "コンバインが田んぼの出入り口からコンクリートの道に上がります。車体と道ばたの木の壁で、近づくバイクが両側から見えにくくなります。",
  "Thân máy gặt lớn và hàng cây ven đường che hai phía đường khỏi người lái máy, đồng thời che máy gặt khỏi xe máy đang tới. Máy gặt lên đường mà không dừng nhìn thì xe máy gặp nó khi đã quá gần. Máy gặt cần dừng ở lối ra ruộng, nhìn hai hướng, nhờ người cảnh giới khi cần rồi mới lên đường.":
    "コンバインの大きな車体と道ばたの木が、運転者から道の両側を隠し、近づくバイクからもコンバインを隠します。止まって確認せずに道に出ると、バイクが出会うときにはもう近すぎます。コンバインは田んぼの出口で止まり、両方向を見て、必要なら見張りを頼み、それから道に出ます。",
  "Máy gặt từ ruộng lên đường mà không nhìn hai phía.": "コンバインが両側を見ないで田んぼから道に出る。",
  "Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "田んぼの出口で止まり、道の両方向を確かめ、必要なら見張りをつける。安全なときだけ道に入る。",
  "Bạn chạy khoảng 40 km/h trên đường bê tông giữa đồng. Hàng cây rậm ven đường che kín lối ruộng bên phải. Máy gặt từ ruộng lên đường mà không dừng, không nhìn hai phía. Khi giàn cắt ló ra khỏi hàng cây thì bạn đã ở quá gần, phanh không kịp.":
    "あなたは田んぼの間のコンクリートの道を約40 km/hで走っている。道ばたの茂った木が右の田んぼの出入り口を完全に隠している。コンバインが止まらず、両側も見ずに道に出る。刈り取り部が木の列から突き出したとき、あなたはもう近すぎて、ブレーキが間に合わない。",
  "Người lái máy gặt dừng trong lối ra, chưa lấn ra mặt đường, và nhờ một người đứng ở mép đường quan sát hai phía. Bạn thấy người cảnh giới nên giảm còn khoảng 18 km/h rồi đi qua. Khi đường trống cả hai hướng, người cảnh giới mới vẫy cho máy gặt xi nhan trái, rẽ chậm lên đường.":
    "コンバインの運転者は、まだ路面にはみ出さず出口の中で止まり、道の端で両側を見る人を頼む。あなたは見張りの人に気づき、約18 km/hに落として通り過ぎる。両方向があいてから、見張りの人が合図し、コンバインは左のウインカーを出してゆっくり道に曲がる。",
  "Máy gặt đi từ lối ruộng ra phải nhường xe trên đường. Bạn chạy nhanh qua chỗ hàng cây che khuất cũng không đúng.":
    "田んぼの出入り口から出るコンバインは、道を走る車に譲らなければなりません。木で見えない場所をあなたが速く通るのも正しくありません。",
  "Người lái máy gặt nhường đường và báo hướng rẽ; bạn giảm tốc ở nơi tầm nhìn bị hạn chế.":
    "コンバインの運転者は譲り、曲がる方向を知らせます。あなたは視界が限られる場所で減速します。",
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: máy gặt từ ruộng lên đường mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "コンバインが田んぼの出入り口からコンクリートの道に上がります。車体と道ばたの木の壁で、近づくバイクが両側から見えにくくなります。危険の仕組みは農村の道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「コンバインが両側を見ないで田んぼから道に出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Máy gặt từ ruộng đi lên đường, xe máy bị cây hàng rào che.": "田んぼから道に上がるコンバイン、木の列に隠れたバイク。",
  "Đường bê tông nông thôn nối lối nội đồng, hàng cây cao ở góc.": "田んぼへの道とつながる農村のコンクリートの道で、角に高い木の列があります。",
  "Máy gặt đập liên hợp; xe máy trên đường chính; hàng cây, mương ruộng.": "コンバイン、大通りのバイク、木の列、田んぼの水路。",
  "Giả định: Thưa, tăng vào mùa thu hoạch khi máy nông nghiệp ra vào thường xuyên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ない。収穫の季節は農業機械がよく出入りして増えます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.205/W.208 nếu là giao lộ được quản lý, biển cảnh báo máy nông nghiệp tùy nơi.":
    "合いそうな標識：管理された交差点ならW.205/W.208。農業機械の警戒標識は場所によります。",
  "Máy gặt có bề ngang lớn và tốc độ ra đường thấp; nhìn kỹ lối ruộng, sẵn sàng nhường để tránh xung đột. Phương án an toàn đề xuất: Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "コンバインは幅が広く、道に出る速度は遅いものです。田んぼの出入り口をよく見て、衝突を避けるために譲る用意をします。提案する安全な方法：田んぼの出口で止まり、道の両方向を確かめ、必要なら見張りをつける。安全なときだけ道に入る。",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa.":
    "家畜の群れが牧草地から道を渡ります。木の列や土の山に隠れ、近づくバイクは遠くから気づけません。",
  "Hàng cây hoặc mô đất che đàn trâu bò đang qua đường khỏi người đi xe tới. Gia súc phản ứng khó đoán, nhất là khi bị còi hay xe lao tới. Giảm tốc, giữ khoảng cách với đàn và người chăn, sẵn sàng dừng chờ đàn đi qua.":
    "木の列や土の山が、道を渡る牛の群れを近づく人から隠します。家畜の反応は予測しにくく、クラクションや向かってくる車があると特にそうです。減速し、群れと世話をする人から間隔をとり、渡り終わるまで止まって待つ用意をします。",
  "Tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện.": "家畜が現れたとき、加速したりクラクションを鳴らし続けたりする。",
  "Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "減速し、家畜と世話をする人から間隔をとり、止まる用意をする。群れのすぐ横を抜けない。",
  "Bạn đi qua biển báo gia súc mà vẫn chạy khoảng 40 km/h. Bụi cây ven đường che đàn bò, tới gần bạn mới thấy con bò đầu đàn bước ra. Thay vì giảm tốc, bạn bấm còi liên tục và tăng tốc để qua trước. Con bò giật mình chạy vọt lên, bạn không tránh kịp.":
    "家畜の標識を過ぎても、あなたは約40 km/hで走っている。道ばたの茂みが牛の群れを隠し、近づいて初めて先頭の牛が出てくるのが見える。減速せず、クラクションを鳴らし続けて加速し、先に通ろうとする。牛は驚いて前へ走り出し、あなたはよけられない。",
  "Thấy biển báo gia súc, bạn giảm tốc và để ý hai bên đường. Khi con bò đầu đàn ló ra khỏi bụi cây, bạn dừng lại cách đàn bò khoảng 8 mét, không bấm còi thúc. Bạn chờ cả đàn và người chăn qua hết, rồi đi chậm qua vì có thể còn con đi sau.":
    "家畜の標識を見たあなたは減速し、道の両側に気をつける。先頭の牛が茂みから現れると、群れから約8メートル手前で止まり、せかすクラクションは鳴らさない。群れと世話をする人がみんな渡るのを待ち、あとからまだ来るかもしれないのでゆっくり通る。",
  "Điều 32 khoản 1 là việc người chăn phải làm: quan sát và chỉ cho vật nuôi đi ngang qua đường khi đủ điều kiện an toàn.":
    "第32条第1項は、家畜を世話する人がすることです。まわりを見て、安全な条件がそろったときだけ道を渡らせます。",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "家畜の群れが牧草地から道を渡ります。木の列や土の山に隠れ、近づくバイクは遠くから気づけません。危険の仕組みは農村の道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「家畜が現れたとき、加速したりクラクションを鳴らし続けたりする」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy gặp đàn trâu bò từ phía sau bụi cây ven đường.": "道ばたの茂みの後ろから来る牛の群れに出会うバイク。",
  "Đường quê ven đồng cỏ hoặc sát bãi chăn thả, cây bụi che lối đàn vật.": "草地や牧草地に面した田舎の道で、茂みが家畜の通り道を隠しています。",
  "Xe máy; bò/trâu và người chăn nếu có; bụi cây, mô đất.": "バイク、牛や水牛、いれば世話をする人、茂み、土の山。",
  "Giả định: Thưa, gia súc có thể bước ra bất ngờ theo từng đàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ない。家畜が群れで急に出てくることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.230 gia súc nếu đoạn thường có gia súc cắt đường.": "合いそうな標識：家畜がよく横切る区間なら家畜の標識W.230。",
  "Gia súc không phản ứng như xe có đèn xi nhan; giảm tốc, giữ khoảng trống và không bấm còi liên tục làm vật hoảng sợ. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "家畜はウインカーのある車のようには反応しません。減速し、場所をあけ、クラクションを鳴らし続けて驚かせないこと。提案する安全な方法：減速し、家畜と世話をする人から間隔をとり、止まる用意をする。群れのすぐ横を抜けない。",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay.":
    "農業用トレーラーを引くトラクターが、農村の三差路で大きくUターンします。バイクは大きな車輪の横の見えない場所と、曲がる軌跡に入りこみます。",
  "Máy kéo kéo rơ-moóc quay đầu rộng ở ngã ba, bánh lớn và thùng rơ-moóc che xe máy sát hông khỏi người lái. Xe máy chen vào đó nằm đúng trong quỹ đạo quay. Dừng ngoài bán kính quay và chờ máy kéo quay xong rồi đi tiếp.":
    "トレーラーを引くトラクターが三差路で大きくUターンし、大きな車輪とトレーラーの荷台が、すぐ横のバイクを運転者から隠します。入りこんだバイクはちょうど曲がる軌跡の中にいます。回転する範囲の外で止まり、トラクターが曲がり終わってから進みます。",
  "Xe máy lách sát bánh máy kéo đang quay đầu.": "Uターン中のトラクターの車輪のすぐ横をバイクで抜ける。",
  "Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.": "トラクターのUターンの範囲の外で止まり、動作が終わるのを待ってから進む。",
  "Máy kéo kéo rơ-moóc đi chậm phía trước, xi nhan trái để quay đầu ở ngã ba. Bạn không chờ mà lách lên bên trái, chạy sát bánh máy kéo. Chỗ đó người lái không nhìn thấy bạn. Máy kéo vừa đánh lái, đầu máy quét sang trái và ép trúng xe của bạn.":
    "前でトレーラーを引くトラクターがゆっくり走り、三差路でUターンしようと左のウインカーを出している。あなたは待たずに左へ出て、車輪のすぐ横を走る。そこは運転者から見えない。トラクターがハンドルを切るとすぐ前部が左へ振れ、あなたのバイクに当たる。",
  "Thấy máy kéo xi nhan trái và đi chậm lại, bạn giảm tốc rồi dừng cách đuôi rơ-moóc hơn 7 mét, ngoài vòng quay của máy. Máy kéo vòng rộng qua khoảng sân ở ngã ba, rơ-moóc quét vào phía trong vòng quay. Bạn chờ cả máy kéo và rơ-moóc đi qua hẳn rồi mới đi tiếp.":
    "トラクターが左のウインカーを出して遅くなるのを見たあなたは減速し、トレーラーの後部から7メートル以上後ろ、回転の外で止まる。トラクターは三差路のあいた場所を大きく回り、トレーラーが内側へ振れる。両方が完全に通り過ぎてから進む。",
  "Điều 15 khoản 2, 3 là việc người lái máy kéo phải làm khi quay đầu: báo hướng rẽ, quan sát, chỉ quay khi không gây nguy hiểm.":
    "第15条第2項・第3項は、トラクターの運転者がUターンするときにすることです。曲がる方向を知らせ、確認し、危険がないときだけ曲がります。",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách sát bánh máy kéo đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "農業用トレーラーを引くトラクターが、農村の三差路で大きくUターンします。バイクは大きな車輪の横の見えない場所と、曲がる軌跡に入りこみます。危険の仕組みは農村の道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「Uターン中のトラクターの車輪のすぐ横をバイクで抜ける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy sát hông máy kéo hoặc rơ-moóc nông nghiệp đang quay đầu.": "Uターン中のトラクターや農業用トレーラーのすぐ横にいるバイク。",
  "Ngã ba đường nông thôn hẹp, máy kéo phải quay đầu rộng.": "狭い農村の三差路で、トラクターは大きくUターンする必要があります。",
  "Máy kéo, rơ-moóc kéo nông sản; xe máy đi sát góc trong.": "トラクター、農産物を引くトレーラー、内側の角のすぐ横を走るバイク。",
  "Giả định: Vừa/thấp, xung đột chủ yếu vào mùa vận chuyển nông sản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ないから中くらい。主に農産物を運ぶ季節に衝突しやすくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.205 tại giao lộ không ưu tiên nếu phù hợp; biển hạn chế máy kéo nếu có.":
    "合いそうな標識：合うなら優先でない交差点にW.205。あればトラクターを制限する標識。",
  "Bánh lớn và đuôi rơ-moóc quét góc rộng; không luồn bên trong quỹ đạo quay đầu dù máy kéo chạy rất chậm. Phương án an toàn đề xuất: Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "大きな車輪とトレーラーの後部は広い角度を振れて通ります。トラクターがとても遅くても、Uターンの軌跡の内側を抜けないこと。提案する安全な方法：トラクターのUターンの範囲の外で止まり、動作が終わるのを待ってから進む。",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới.":
    "田んぼや果樹園の間の道から子どもが道路に走り出ます。生け垣が、来る人から子どもを隠しています。",
  "Hàng rào cây xanh che lối nhỏ giữa vườn khỏi người đi xe trên đường, và che xe khỏi đứa trẻ đang chạy ra. Trẻ lao ra thì hai bên chỉ thấy nhau khi đã sát. Dừng ở mép lối nhỏ, nhìn hai phía từ chỗ nhìn rõ rồi mới qua đường.":
    "生け垣が、庭の間の小道を道路を走る人から隠し、走り出る子どもからも車を隠します。子どもが飛び出すと、おたがいがすぐ近くになるまで見えません。小道の端で止まり、よく見える場所から左右を見て、それから渡ります。",
  "Trẻ lao từ lối nhỏ ra đường mà không dừng quan sát.": "子どもが止まって確認せずに小道から道路へ飛び出す。",
  "Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "小道の端で止まり、よく見える場所から左右を見る。年齢に合った案内に従って渡る。",
  "Bạn chạy một mạch từ lối nhỏ trong vườn ra đường mà không dừng lại nhìn. Hai hàng rào cây cao hơn đầu bạn nên bạn không thấy xe máy, người lái xe cũng không thấy bạn. Bạn vừa ra khỏi hàng rào thì xe máy đã tới rất gần, phanh không kịp.":
    "あなたは果樹園の小道から、止まって見ることなく一気に道路へ走る。左右の生け垣はあなたの背より高く、バイクは見えず、運転者にもあなたは見えない。生け垣を出たとたん、バイクはもうすぐ近くで、ブレーキが間に合わない。",
  "Người lớn dắt tay bạn đi ra. Cả hai dừng ở lề đường phía ngoài hàng rào, nơi nhìn rõ hai phía. Một xe máy đang tới nên hai người đứng chờ xe qua. Đường trống, người lớn giơ tay báo hiệu rồi dắt bạn đi bộ thẳng qua, không chạy. Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt.":
    "大人があなたの手を引いて出る。2人は生け垣の外の道の端、左右がよく見える場所で止まる。バイクが来るので、通り過ぎるまで立って待つ。道があいたら大人が手を上げて知らせ、走らずまっすぐ歩いて渡る。7歳未満の子どもが道を渡るときは、大人が手を引いて導かなければならない。",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: trẻ lao từ lối nhỏ ra đường mà không dừng quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "田んぼや果樹園の間の道から子どもが道路に走り出ます。生け垣が、来る人から子どもを隠しています。危険の仕組みは農村の道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「子どもが止まって確認せずに小道から道路へ飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Trẻ nhỏ đi bộ chạy từ vườn ra, xe máy di chuyển trên đường quê.": "小さな子どもが果樹園から走り出て、バイクが田舎の道を走っています。",
  "Đường bê tông cạnh vườn cây, lối nhỏ bị hàng rào cây xanh che kín.": "果樹園の横のコンクリートの道で、小道は生け垣に完全に隠れています。",
  "Trẻ chạy ra từ lối vườn; xe máy trên đường; cây bụi ở góc.": "庭の小道から走り出る子ども、道路のバイク、角の茂み。",
  "Giả định: Ít xe vào buổi trưa/chiều, trẻ có thể xuất hiện không dự báo. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：昼や午後は車が少なく、子どもが予告なく現れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225 nếu gần trường/nơi thường có trẻ qua; không tự cắm biển cho mọi lối vườn.":
    "合いそうな標識：学校や子どもがよく渡る所の近くならW.225。すべての庭の小道に自分で標識を立てないこと。",
  "Vật che là cây xanh và trẻ thấp, không phải ô tô; xe máy cần chú ý khe mở trong hàng rào dọc đường. Phương án an toàn đề xuất: Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "隠すのは木で、子どもは背が低く、車ではありません。バイクの人は道沿いの生け垣のすき間に注意します。提案する安全な方法：小道の端で止まり、よく見える場所から左右を見る。年齢に合った案内に従って渡る。",
  "Máy gặt đỏ nhô bộ phận cắt ra từ khe hàng cây ngay trước hướng đi của xe máy trên đường làng.":
    "村の道を走るバイクのすぐ前に、木の列のすき間から赤いコンバインの刈り取り部が突き出す。",
  "Máy gặt ló ra từ khe hàng cây cạnh đường.": "道ばたの木の列のすき間からコンバインが現れる。",
  "Hai con bò vừa ló sau hàng cây, con đầu đàn bước xuống mép đường trước xe máy đang đến.":
    "2頭の牛が木の列の後ろから現れたところで、先頭の牛が近づくバイクの前の道の端に下りる。",
  "Bò đầu đàn bước ra đường từ bên hàng cây.": "先頭の牛が木の列の横から道に出る。",
  "Xe máy trong vùng đỏ bên trái rơ-moóc chở hàng của máy kéo khi đi qua ngã ba đường đồng.":
    "田んぼの間の三差路を通るとき、バイクがトラクターの荷物を積んだトレーラー左の赤い範囲にいる。",
  "Xe máy ở sát vùng mù cạnh rơ-moóc máy kéo.": "バイクがトラクターのトレーラーのすぐ横の死角にいる。",
  "Trẻ nhỏ vừa ra từ khe hàng cây, đứng trên phần đường có xe máy màu cam đang tiến tới từ bên trái.":
    "小さな子どもが木の列のすき間から出たばかりで、オレンジのバイクが左から近づく路上に立っている。",
  "Trẻ nhỏ ra từ khe hàng cây trước xe máy.": "小さな子どもが木の列のすき間からバイクの前に出る。",
};
export default dict;
