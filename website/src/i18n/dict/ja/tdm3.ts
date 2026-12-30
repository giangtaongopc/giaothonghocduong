// Từ điển Thoát Điểm Mù – nhóm 3 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước.":
    "バイクが背の高いトラックのすぐ前に止まっています。トラックの運転者は、前のバンパーのすぐ近くにいる低い車両に気づきにくいことがあります。",
  "Cabin xe tải rất cao, nên khoảng sát cản trước nằm dưới tầm mắt tài xế. Xe máy dừng ở đó gần như vô hình với người lái xe tải khi đèn chuyển xanh. Lùi về chỗ tài xế nhìn thấy qua kính hoặc gương thì xe tải biết có xe máy trước khi chạy.":
    "トラックの運転台はとても高いので、前のバンパーのすぐ近くは運転者の視線より下になります。青信号になったとき、そこに止まったバイクは運転者からほとんど見えません。窓やミラーで見える位置まで下がれば、トラックの運転者は発進の前にバイクに気づきます。",
  "Đặt xe máy sát cản trước xe tải đang chờ đèn.": "信号を待つトラックの前のバンパーのすぐ近くにバイクを止める。",
  "Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "トラックのすぐ前には止まらない。運転者から見える位置で間隔をとり、正しい信号を待つ。",
  "Xe máy luồn lên đứng sát đầu xe tải; đèn xanh, xe máy chậm nổ máy, tài xế không thấy nên xe tải lăn bánh.":
    "バイクがすり抜けてトラックのすぐ前に立つ。青信号になってもバイクの発進が遅れ、気づかない運転者がトラックを動かす。",
  "Xe máy dừng ở làn bên, lùi về sau ngang cửa cabin, nơi tài xế nhìn thấy qua gương, đợi xe tải đi rồi mới chạy.":
    "バイクはとなりの車線で、運転台のドアの横まで下がって止まる。運転者がミラーで見える位置で、トラックが行ってから走り出す。",
  "Khoản này là trách nhiệm của tài xế xe tải khi cho xe chạy. Trong các điều đã đối chiếu của Luật 36 chưa thấy khoản riêng cấm xe máy dừng sát đầu xe tải; đây là lời khuyên an toàn.":
    "この項は、トラックを発進させる運転者の責任です。照合した法律36号の条文では、バイクがトラックのすぐ前に止まることを禁じる独立した項はまだ見つかっていません。これは安全のための助言です。",
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đặt xe máy sát cản trước xe tải đang chờ đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが背の高いトラックのすぐ前に止まっています。トラックの運転者は、前のバンパーのすぐ近くにいる低い車両に気づきにくいことがあります。危険の仕組みは車両前方の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「信号を待つトラックの前のバンパーのすぐ近くにバイクを止める」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện ở sát mũi xe tải hoặc xe buýt cao.": "トラックや背の高いバスのすぐ前にいるバイクや電動自転車。",
  "Ngã tư có đèn tín hiệu, các phương tiện xếp hàng chờ cùng chiều.": "信号のある交差点で、同じ方向の車両が並んで待っています。",
  "Xe tải thùng cao; một xe máy dừng ngay trước cản xe tải; các xe xếp hàng đèn đỏ.":
    "背の高い箱型トラック、そのバンパーのすぐ前に止まったバイク、赤信号で並ぶ車両。",
  "Giả định: Mật độ đông vào giờ cao điểm, khoảng cách xếp hàng ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：ラッシュ時は混み、並ぶ間隔が短くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu và vạch dừng xe; biển P.127 nếu có, không tự đặt biển về điểm mù.":
    "合いそうな標識：信号機と停止線。あればP.127。死角についての標識を勝手に置かないこと。",
  "Điểm mù ngay trước mũi xe lớn khác điểm mù bên hông; xe máy không được dừng trong khoảng sát cản trước của xe tải. Phương án an toàn đề xuất: Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "大型車のすぐ前の死角は、側面の死角とは違います。バイクはトラックの前のバンパーのすぐ近くに止まってはいけません。提案する安全な方法：トラックのすぐ前には止まらない。運転者から見える位置で間隔をとり、正しい信号を待つ。",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ.":
    "歩行者が止まっているバスのすぐ前を横切ります。バスの運転者やほかの車両からは、急に現れる歩行者が見えにくくなっています。",
  "Xe buýt đang dừng che người đi bộ khỏi xe chạy ở làn bên, còn đầu xe cao che họ khỏi tài xế xe buýt. Băng ngay trước đầu xe, người đi bộ xuất hiện bất ngờ với cả hai xe. Chờ xe buýt đi hoặc ra điểm qua đường thông thoáng thì người đi bộ thấy xe và xe cũng thấy họ.":
    "止まったバスがとなりの車線の車から歩行者を隠し、高い前部がバスの運転者からも隠します。バスのすぐ前を横切ると、歩行者はどちらの車にも急に現れます。バスが出るのを待つか、見通しのよい横断場所へ行けば、歩行者から車が見え、車からも歩行者が見えます。",
  "Băng qua ngay trước đầu xe buýt sau khi xuống xe.": "バスを降りたあと、バスのすぐ前を横切る。",
  "Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "安全な待つ場所に立つ。バスのすぐ前や後ろを横切らない。適切な横断場所へ行き、左右をよく見て、安全なときだけ渡る。",
  "Người đi bộ vòng trước đầu xe buýt sang đường ngay; ô tô làn trái bị thân xe buýt che, thấy người đó khi đã quá gần.":
    "歩行者がバスの前を回ってすぐ道路を渡る。左の車線の車はバスの車体で視界を遮られ、気づいたときにはもう近すぎる。",
  "Người đi bộ đứng trên hè chờ xe buýt chạy đi, nhìn rõ hai phía, đợi ô tô qua rồi mới sang đường.":
    "歩行者は歩道でバスが出るのを待ち、左右をよく見て、車が通り過ぎてから渡る。",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng qua ngay trước đầu xe buýt sau khi xuống xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "歩行者が止まっているバスのすぐ前を横切ります。バスの運転者やほかの車両からは、急に現れる歩行者が見えにくくなっています。危険の仕組みは車両前方の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バスを降りたあと、バスのすぐ前を横切る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ; xe buýt đưa đón và xe máy/ô tô đi qua.": "歩行者、乗客を運ぶバス、通り過ぎるバイクや車。",
  "Trước cổng trường hoặc điểm dừng xe buýt có lối đi bộ và làn xe kế bên.": "校門前やバス停で、歩道ととなりの車線があります。",
  "Xe buýt dừng đón trả khách; người đi bộ đi sát phía trước; phương tiện ở làn bên.":
    "乗客を乗せ降ろしするために止まったバス、そのすぐ前を歩く歩行者、となりの車線の車両。",
  "Giả định: Tan trường đông người và xe; lưu lượng thay đổi khi xe buýt vừa trả khách. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校時は人も車も多い。バスが乗客を降ろした直後は交通の流れが変わります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225, W.224 và I.423 nếu có lối qua đường; biển bến xe buýt theo bố trí thật.":
    "合いそうな標識：横断場所があればW.225、W.224、I.423。バス停の標識は実際の配置に従います。",
  "Trẻ sát mũi xe buýt có thể khuất đối với tài xế và xe ở làn khác; phải tách hành trình qua đường khỏi khu vực sát đầu xe buýt. Phương án an toàn đề xuất: Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "バスのすぐ前にいる子どもは、運転者にもほかの車線の車にも見えないことがあります。渡る道すじはバスのすぐ前から離す必要があります。提案する安全な方法：安全な待つ場所に立つ。バスのすぐ前や後ろを横切らない。適切な横断場所へ行き、左右をよく見て、安全なときだけ渡る。",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp.":
    "小さい子どもがSUVのすぐ前に立っているか座っています。高いボンネットのせいで、直接見えない範囲ができます。",
  "Nắp ca-pô SUV cao che kín khoảng sát mũi xe, nên trẻ nhỏ đứng hay ngồi ở đó không hiện trong tầm nhìn của tài xế. Ngồi trong xe nhìn ra, phía trước trông như trống. Đưa trẻ ra xa và kiểm tra quanh đầu xe trước khi chạy thì không còn ai trong vùng khuất.":
    "SUVの高いボンネットがすぐ前を完全に隠すので、そこに立ったり座ったりしている小さい子どもは運転者の視界に入りません。車内から見ると、前は何もないように見えます。発進の前に子どもを離れた所へ連れて行き、車の前のまわりを確かめれば、見えない範囲に人はいなくなります。",
  "Để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát.": "子どもをSUVのすぐ前で遊ばせたまま発進する。",
  "Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "子どもを車の範囲から離す。運転者は発進の前に、車のすぐ前の範囲を全部確かめる。",
  "Tài xế lên xe, nhìn qua kính thấy sân trống và cho xe tiến; trẻ ngồi sát mũi xe nằm khuất dưới nắp ca-pô.":
    "運転者は車に乗り、窓から庭に何もないのを見て前へ進む。車のすぐ前に座る子どもはボンネットの下に隠れている。",
  "Tài xế đi một vòng quanh xe trước khi lên, thấy trẻ, đưa trẻ vào chỗ an toàn rồi mới cho xe chạy chậm.":
    "運転者は乗る前に車のまわりを一周し、子どもに気づき、安全な場所へ連れて行ってからゆっくり発進する。",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小さい子どもがSUVのすぐ前に立っているか座っています。高いボンネットのせいで、直接見えない範囲ができます。危険の仕組みは車両前方の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「子どもをSUVのすぐ前で遊ばせたまま発進する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Trẻ đi bộ hoặc chơi gần ô tô SUV, bán tải; tài xế xe lớn là chủ thể quan sát.":
    "SUVやピックアップトラックの近くを歩いたり遊んだりする子ども。確認するべきなのは大きな車の運転者です。",
  "Sân gia đình, bãi xe trường học hoặc khu nhà ở có xe thân cao.": "家の庭、学校の駐車場、車高の高い車がある住宅地。",
  "Một SUV hoặc bán tải chuẩn bị tiến; trẻ đứng sát cản trước; người lái trên ghế cao.":
    "前へ進もうとするSUVやピックアップトラック、前のバンパーのすぐ近くに立つ子ども、高い座席の運転者。",
  "Giả định: Lưu lượng phương tiện gần bằng không, nhưng nguy cơ do bố trí không gian và chiều cao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量はほぼゼロですが、場所の配置と高さの違いが危険を生みます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Không yêu cầu biển đường bộ; có thể có cảnh báo nội bộ khu vui chơi hoặc bãi xe.":
    "合いそうな標識：道路標識は求められません。遊び場や駐車場に内部の注意表示があることもあります。",
  "Nắp ca-pô cao che khu vực sát đầu xe; kiểm tra quanh xe trước khi khởi hành, quản lý trẻ ở khu vực tách biệt đường xe. Phương án an toàn đề xuất: Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "高いボンネットが車のすぐ前を隠します。発進の前に車のまわりを確かめ、子どもは車の通り道と分けた場所で見守ります。提案する安全な方法：子どもを車の範囲から離す。運転者は発進の前に、車のすぐ前の範囲を全部確かめる。",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế.":
    "発進しようとするトラックの前で、人が落とし物を拾おうとかがみます。運転者の直接の視線より下にいます。",
  "Người cúi nhặt đồ trước đầu xe tải ở thấp hơn tầm mắt tài xế. Từ cabin cao, tài xế thấy mặt đường phía trước trống và cho xe chạy. Ra hiệu cho tài xế, lùi ra xa và chờ xe đứng yên rồi mới lấy đồ thì tài xế luôn biết có người trước xe.":
    "トラックの前でかがむ人は、運転者の視線より低い位置にいます。高い運転台からは前の路面に何もないように見え、トラックは動き出します。運転者に合図し、離れて下がり、止まったままであることを確かめてから拾えば、運転者は前に人がいることをいつも知っています。",
  "Cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy.": "動き出そうとするトラックのすぐ前で、かがんで物を拾う。",
  "Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "動き出しそうな車の前に近づかない。運転者に止まるよう伝え、確実に止まっていることを確かめてから拾う。",
  "Người đi bộ chui ra trước đầu xe tải cúi nhặt đồ; tài xế nhìn gương, thấy đường trống và cho xe chạy.":
    "歩行者がトラックの前に入りこみ、かがんで物を拾う。運転者はミラーを見て、道があいていると思い発進する。",
  "Người đi bộ đứng trên hè, ra hiệu và đợi xe tải đi hẳn rồi mới nhặt đồ.": "歩行者は歩道に立って合図し、トラックが行ってしまってから拾う。",
  "Khoản về quan sát là trách nhiệm của tài xế xe tải.": "確認に関する項は、トラックの運転者の責任です。",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "発進しようとするトラックの前で、人が落とし物を拾おうとかがみます。運転者の直接の視線より下にいます。危険の仕組みは車両前方の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「動き出そうとするトラックのすぐ前で、かがんで物を拾う」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ cúi người trước xe tải; tài xế xe tải hoặc container.": "トラックの前でかがむ歩行者、トラックやコンテナトラックの運転者。",
  "Khu bốc hàng, điểm giao nhận, phố có xe tải đỗ chuẩn bị xuất phát.": "荷物を積む場所、受け渡しの場所、発進しようとするトラックが止まっている通り。",
  "Xe tải đang đứng yên; người cúi nhặt vật sát đầu xe; tài xế lên cabin.": "止まっているトラック、すぐ前でかがんで物を拾う人、運転台に乗る運転者。",
  "Giả định: Lưu lượng thưa tại kho nhưng người đi bộ xuất hiện gần đầu xe; khu phố có thể đông. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：倉庫では車は少ないが、歩行者が車の前の近くに現れます。街の通りは混むこともあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển nội quy kho hoặc vùng cấm đi bộ nếu có; không suy diễn có biển đường bộ.":
    "合いそうな標識：あれば倉庫の規則や歩行禁止区域の表示。道路標識があると決めつけないこと。",
  "Khi người cúi thấp, vùng mù trước đầu xe lớn tăng lên; phải bảo đảm trước xe hoàn toàn trống trước khi cho xe chuyển bánh. Phương án an toàn đề xuất: Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "人が低くかがむと、大型車の前の死角に入りやすくなります。車が動き出す前に、前に誰もいないことを確実にします。提案する安全な方法：動き出しそうな車の前に近づかない。運転者に止まるよう伝え、確実に止まっていることを確かめてから拾う。",
  "Xe máy đỏ nằm trong vòng đỏ ngay trước đầu xe tải trắng tại vạch dừng của giao lộ.":
    "交差点の停止線で、白いトラックのすぐ前の赤い円の中に赤いバイクがいる。",
  "Cabin xe tải cao khiến tài xế khó thấy xe máy vừa chen sát ngay trước mũi.": "トラックの運転台が高く、すぐ前に入りこんだバイクが運転者から見えにくい。",
  "Người vừa xuống xe đi ra trước xe buýt vàng, trong làn có ô tô xanh đang đi lên.":
    "バスを降りたばかりの人が黄色いバスの前に出て、青い車が進んでくる車線に入っている。",
  "Xe buýt đang dừng che người đi bộ khỏi tầm nhìn của ô tô vượt ở làn bên.": "止まったバスが、となりの車線を追い越す車から歩行者を隠している。",
  "Một trẻ nhỏ ở trong vòng đỏ ngay trước mũi chiếc SUV xám đang ở trong sân.": "庭にある灰色のSUVのすぐ前、赤い円の中に小さい子どもがいる。",
  "Nắp ca-pô cao che phần sân sát mũi xe, đúng chỗ trẻ đang đứng.": "高いボンネットが車のすぐ前の地面を隠し、ちょうどそこに子どもが立っている。",
  "Người áo xanh và một hộp nhỏ nằm trong vòng đỏ ngay trước cabin xe tải trắng.": "青い服の人と小さな箱が、白いトラックの運転台のすぐ前の赤い円の中にある。",
  "Chiếc cabin cao làm tài xế khó nhìn thấy người ở sát cản trước.": "高い運転台のせいで、前のバンパーのすぐ近くの人が運転者から見えにくい。",
};
export default dict;
