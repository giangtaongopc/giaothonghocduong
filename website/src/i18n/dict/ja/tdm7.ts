// Từ điển Thoát Điểm Mù – nhóm 7 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua.":
    "コンテナトラックが右折のため大きくふくらみ、にせのすき間ができます。バイクが内側に入りこみ、トレーラーに巻きこまれます。",
  "Container phải lấy lái rộng sang trái trước khi rẽ phải, mở ra một khoảng trống bên phải trông như mời xe chen vào. Khoảng trống đó là chỗ rơ-moóc sắp quét qua, lại nằm ở hông phải mà tài xế khó thấy. Giữ hẳn phía sau container cho đến khi xe rẽ xong thì xe máy ở ngoài đường quét.":
    "コンテナトラックは右折の前に左へ大きくふくらむ必要があり、右側に入れそうなすき間が開きます。そこはこれからトレーラーが通る場所で、しかも運転者から見えにくい右側です。曲がり終わるまで完全に後ろにいれば、バイクは通り道の外にいられます。",
  "Thấy container đánh lái rộng thì chen vào khoảng trống bên phải.": "コンテナトラックがふくらむのを見て、右側のすき間に入りこむ。",
  "Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "トレーラーの軌跡を理解し、完全に後ろで、通る範囲の外にいる。にせのすき間に入らない。",
  "Container xi nhan phải, chậm lại rồi lấn sang sát tim đường để lấy lái rộng – bên phải mở ra một khoảng trống như mời vượt. Bạn tăng ga lách vào khoảng trống đó; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ bạn.":
    "コンテナトラックが右のウインカーを出し、減速して中央線ぎりぎりまで寄ってふくらむ。右側に、追い越せそうなすき間が開く。あなたは加速してそこに入る。トラクターが目の前を横切って曲がり、トレーラーが内側に折れて、ちょうどあなたのいる場所を通る。",
  "Thấy container xi nhan phải và lấy lái sang trái, bạn hiểu đó là chỗ rơ-moóc sắp quét qua: giảm tốc, dừng hẳn phía sau đuôi rơ-moóc, chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.":
    "コンテナトラックが右のウインカーを出して左へふくらむのを見て、あなたはそこがトレーラーの通る場所だとわかる。減速してトレーラーの後ろで完全に止まり、トレーラー全体が大通りから曲がり終わってから直進する。",
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy container đánh lái rộng thì chen vào khoảng trống bên phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "コンテナトラックが右折のため大きくふくらみ、にせのすき間ができます。バイクが内側に入りこみ、トレーラーに巻きこまれます。危険の仕組みは死角と曲がる車の軌跡が重なることです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「コンテナトラックがふくらむのを見て、右側のすき間に入りこむ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Container rẽ phải và xe máy cố luồn vào khoảng trống phía trong.": "右折するコンテナトラックと、内側のすき間に入ろうとするバイク。",
  "Ngã tư rộng vừa đủ cho đầu kéo lấy lái, cạnh góc cua có lề đường.": "トラクターがぎりぎりふくらめる広さの交差点で、角に縁石があります。",
  "Đầu kéo, rơ-moóc dài; một xe máy chạy sát trong cua phải.": "トラクターと長いトレーラー、右折の内側のすぐ近くを走るバイク。",
  "Giả định: Trung bình trên tuyến xe hàng; xe máy dễ hiểu nhầm khoảng trống được mở ra. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：貨物の道では中くらい。バイクの人は開いた空間を誤解しやすくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn xi nhan, biển hướng đi và làn rẽ nếu có; không đặt biển giả cảnh báo quét đuôi.":
    "合いそうな標識：ウインカー、方向の標識、あれば右左折の車線。後部の巻きこみを警告する架空の標識を置かないこと。",
  "Đầu xe container lấy lái sang trái trước khi rẽ phải không phải mời xe máy vượt; phải dự đoán quỹ đạo phần đuôi kéo. Phương án an toàn đề xuất: Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "右折の前にコンテナトラックの前部が左へふくらむのは、バイクに追い越しを勧めているのではありません。引かれる部分の軌跡を予測します。提案する安全な方法：トレーラーの軌跡を理解し、完全に後ろで、通る範囲の外にいる。にせのすき間に入らない。",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác.":
    "Uターンするトラックが何車線もふさぎます。運転者がほかの方向に集中しているとき、バイクが前を通り抜けようとします。",
  "Xe tải quay đầu chắn nhiều làn, và khoảng ngay trước mũi xe cao nằm dưới tầm mắt tài xế. Tài xế lại đang tập trung nhìn các hướng khác, nên xe máy vượt qua đầu xe gần như vô hình. Giảm tốc, giữ khoảng cách và chờ xe quay đầu xong thì xe máy không lọt vào phạm vi quay.":
    "Uターンするトラックは何車線もふさぎ、高い前部のすぐ前は運転者の視線より下になります。しかも運転者はほかの方向に集中しているので、前を通るバイクはほとんど見えません。減速し、間隔をとり、Uターンが終わるのを待てば、回る範囲に入りません。",
  "Cố vượt đầu xe tải đang quay đầu.": "Uターン中のトラックの前を通り抜けようとする。",
  "Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "減速し、間隔をとり、大型車のUターンが終わるのを待つ。回る範囲と前の死角に入らない。",
  "Xe tải bên kia dải phân cách xi nhan trái, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn hai làn ô tô chiều bạn, mũi xe lấn vào làn xe máy. Bạn tăng ga lách sát bó vỉa cố qua trước mũi xe – sát mũi xe cao là chỗ tài xế không thấy, mũi xe tiếp tục quét tới.":
    "中央分離帯の向こうのトラックが左のウインカーを出し、開口部でUターンする。大きく回るので車体があなた側の車の2車線をふさぎ、前部がバイクの車線に入る。あなたは縁石ぎりぎりで加速し、その前を抜けようとする。高い前部のすぐ前は運転者に見えない場所で、前部はさらに迫ってくる。",
  "Thấy xe tải quay đầu cắt sang chiều mình, bạn giảm tốc, dừng cách xa phạm vi quay. Xe tải quay đầu xong vào làn ô tô và chạy đi, bạn mới đi tiếp ở làn xe máy.":
    "トラックがUターンして自分の側へ来るのを見て、あなたは減速し、回る範囲から離れて止まる。トラックが車の車線に入り終えて走り去ってから、バイクの車線を進む。",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cố vượt đầu xe tải đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Uターンするトラックが何車線もふさぎます。運転者がほかの方向に集中しているとき、バイクが前を通り抜けようとします。危険の仕組みは死角と曲がる車の軌跡が重なることです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「Uターン中のトラックの前を通り抜けようとする」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe tải quay đầu; xe máy cố vượt qua khu vực đầu xe.": "Uターンするトラック、その前を通り抜けようとするバイク。",
  "Đường hai chiều có chỗ quay đầu hoặc giao lộ cho phép quay đầu.": "Uターンの開口部がある対面通行の道、またはUターンできる交差点。",
  "Xe tải đang quay đầu chiếm nhiều phần đường; xe máy áp sát đầu xe.": "Uターン中で道の多くをふさぐトラック、前部のすぐ近くのバイク。",
  "Giả định: Mật độ trung bình, khoảng chờ quay đầu làm xe máy nôn nóng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらいの交通量。Uターンを待つ時間がバイクの人をいらいらさせます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển cho phép/cấm quay đầu và vạch kẻ nếu có; không tự thêm biển.":
    "合いそうな標識：あればUターン可・禁止の標識と路面標示。勝手に標識を足さないこと。",
  "Xe tải cần không gian rất lớn khi quay đầu; không vượt trước mũi hoặc len sát thân xe ngay trong lúc xe đang xoay. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "トラックのUターンにはとても広い空間が必要です。回っている最中に前を追い越したり、車体のすぐ横に入ったりしないこと。提案する安全な方法：減速し、間隔をとり、大型車のUターンが終わるのを待つ。回る範囲と前の死角に入らない。",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe.":
    "車が狭い道でUターンします。バイクが車の後ろや横の見えない範囲に入ります。",
  "Ô tô quay đầu trên đường hẹp phải tiến lùi nhiều lần, và đuôi, hông xe là những chỗ tài xế khó thấy. Xe máy bám sát đuôi đi vào đúng chỗ ô tô sắp lùi hoặc quét qua. Dừng ngoài quỹ đạo quay và chờ ô tô quay xong thì hai xe không chung một khoảng đường.":
    "狭い道でUターンする車は何度も前後に動く必要があり、後ろや横は運転者から見えにくい場所です。すぐ後ろにいるバイクは、車が後退したり振れたりする場所に入ります。回る軌跡の外で止まり、終わるのを待てば、同じ場所を使うことはありません。",
  "Bám đuôi ô tô đang quay đầu trong đường hẹp.": "狭い道でUターンする車のすぐ後ろにつく。",
  "Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "回る軌跡の外で止まり、車が終えられる空間をあける。進む方向がはっきりしてから進む。",
  "Ô tô phía trước bật xi nhan trái, chậm lại rồi dừng để quay đầu trên phố hẹp. Bạn bám sát rồi lấn sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy nằm ở góc khuất sau trái của ô tô, đầu xe quét vào bạn.":
    "前の車が左のウインカーを出し、減速して止まり、狭い通りでUターンしようとする。すぐ後ろのあなたは、車が左へいっぱいにハンドルを切るちょうどそのとき左から追い越す。バイクは車の左後ろの死角にいて、車の前部があなたに当たる。",
  "Thấy ô tô xi nhan trái và chậm lại, bạn giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi. Ô tô tiến, lùi, tiến ba nhịp mới quay đầu xong vào làn bên kia; lúc đó bạn mới đi tiếp.":
    "車が左のウインカーを出して減速するのを見て、あなたは間隔をとり、車が前後に動く範囲の外で止まる。車は前進、後退、前進の3回で反対側の車線に入り終える。それからあなたは進む。",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám đuôi ô tô đang quay đầu trong đường hẹp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が狭い道でUターンします。バイクが車の後ろや横の見えない範囲に入ります。危険の仕組みは死角と曲がる車の軌跡が重なることです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「狭い道でUターンする車のすぐ後ろにつく」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô quay đầu cùng xe máy theo quá sát phía sau.": "Uターンする車と、すぐ後ろにつきすぎたバイク。",
  "Đường phố hẹp, xe ô tô phải đánh lái nhiều nhịp.": "狭い通りで、車は何度もハンドルを切り返します。",
  "Ô tô quay đầu; xe máy đi vào khuất đuôi và hông; phương tiện ngược chiều.": "Uターンする車、後ろと横の死角に入るバイク、対向車。",
  "Giả định: Trung bình, dòng xe thường chậm vì ô tô quay đầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車のUターンで流れが遅くなることが多い。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển quay đầu hay cấm quay đầu, vạch phân chia theo thực tế tuyến đường.":
    "合いそうな標識：Uターン可・禁止の標識、区分の線は道の実際に合わせます。",
  "Lúc quay đầu, phía đuôi có thể quét rộng và xe phải lùi chỉnh lái; giữ khoảng cách, không bám vào quỹ đạo đang thay đổi. Phương án an toàn đề xuất: Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "Uターンのとき後部が大きく振れ、車は後退して直すこともあります。間隔をとり、変わり続ける軌跡に入らないこと。提案する安全な方法：回る軌跡の外で止まり、車が終えられる空間をあける。進む方向がはっきりしてから進む。",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn.":
    "トラクターが曲がると、トレーラーの車輪は前輪の軌跡の内側を通ります。角のすぐ近くの二輪車は巻きこまれることがあります。",
  "Khi xe đầu kéo rẽ, bánh rơ-moóc đi lẹm vào phía trong góc cua hơn bánh trước. Người đứng sát góc cua thấy đầu xe đã qua nên tưởng an toàn, trong khi rơ-moóc vẫn đang tiến vào chỗ họ. Tránh xa cả vùng bánh sau cắt góc và chờ xe qua hết thì không bị cuốn vào.":
    "トラクターが曲がると、トレーラーの車輪は前輪より内側を通ります。角のすぐ近くに立つ人は、前部が過ぎたので安全だと思いますが、トレーラーはまだこちらへ近づいています。後輪が通る範囲全体から離れ、完全に通り過ぎるのを待てば、巻きこまれません。",
  "Bám sát phía trong bánh rơ-moóc ở khúc cua.": "カーブでトレーラーの車輪の内側にぴったりつく。",
  "Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "トレーラーから間隔をとり、後輪が角を切る範囲をすべて避ける。トラクターが向きを変えるのをよく見る。",
  "Xe đầu kéo xi nhan phải, chậm lại để rẽ vào cổng kho. Bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc cổng chờ đầu kéo qua. Đầu kéo đi qua trước mặt nên tưởng đã an toàn – nhưng bánh rơ-moóc đi lẹm vào phía trong cua, quét đúng chỗ bạn đứng.":
    "トラクターが右のウインカーを出し、倉庫の門へ曲がるため減速する。あなたはトレーラーの右を追い越し、門の角の道路の端で止まってトラクターが通るのを待つ。目の前を通り過ぎたので安全だと思うが、トレーラーの車輪が内側を通り、ちょうどあなたの立つ場所に来る。",
  "Thấy xe đầu kéo xi nhan phải, bạn giữ khoảng cách, dừng hẳn phía sau đuôi rơ-moóc – ngoài cả vùng bánh sau cắt góc. Chờ cả đoàn xe vào hẳn bãi kho rồi mới đi thẳng.":
    "トラクターが右のウインカーを出すのを見て、あなたは間隔をとり、トレーラーの後ろで完全に止まる。後輪が角を切る範囲の外だ。車全体が倉庫の敷地に入りきってから直進する。",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát phía trong bánh rơ-moóc ở khúc cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トラクターが曲がると、トレーラーの車輪は前輪の軌跡の内側を通ります。角のすぐ近くの二輪車は巻きこまれることがあります。危険の仕組みは死角と曲がる車の軌跡が重なることです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「カーブでトレーラーの車輪の内側にぴったりつく」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp đi sát bánh sau rơ-moóc xe đầu kéo đang rẽ.": "曲がるトレーラーの後輪のすぐ近くを走るバイクや自転車。",
  "Góc đường hẹp hoặc cửa kho, xe đầu kéo rẽ qua góc vuông.": "狭い曲がり角や倉庫の門で、トラクターが直角に曲がります。",
  "Đầu kéo, rơ-moóc dài; xe hai bánh ở góc trong; bánh sau rơ-moóc.": "トラクターと長いトレーラー、内側の角にいる二輪車、トレーラーの後輪。",
  "Giả định: Lưu lượng không nhất thiết đông; xung đột do quỹ đạo bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量が多いとは限りません。危険は後輪の軌跡から生まれます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển hạn chế xe lớn/biển hướng rẽ tùy nơi; không cần biển cho tình huống tự thân.":
    "合いそうな標識：場所により大型車の制限標識や方向の標識。この場面そのものに標識は必要ありません。",
  "Cho thấy đường đi bánh sau cắt vào phía trong so với bánh đầu kéo; người chơi phải đứng ngoài toàn bộ quỹ đạo quét. Phương án an toàn đề xuất: Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "後輪がトラクターの車輪より内側を通る様子を見せます。プレーヤーは通る範囲全体の外にいる必要があります。提案する安全な方法：トレーラーから間隔をとり、後輪が角を切る範囲をすべて避ける。トラクターが向きを変えるのをよく見る。",
  "Xe máy đi bên phải rơ-moóc xám, sát vệt quét màu vàng khi đầu kéo đỏ bắt đầu rẽ phải.":
    "赤いトラクターが右折を始めるとき、バイクは灰色のトレーラーの右、黄色い通り道のすぐ近くにいる。",
  "Thùng xe dài che người đi xe máy, còn vệt vàng cho thấy rơ-moóc sẽ quét vào trong góc cua.":
    "長い荷台がバイクの人を隠し、黄色い範囲はトレーラーが内側へ通ることを示している。",
  "Xe tải xoay ngang qua các làn đường trong lúc một xe máy đi tới trước mũi xe sát lề.":
    "トラックが車線を横切って回っているとき、バイクが道路の端をその前へ進んでくる。",
  "Xe máy tiến vào vùng gần mũi khi tài xế xe tải đang tập trung quay đầu.": "運転者がUターンに集中しているとき、バイクがトラックの前の近くに入る。",
  "Xe máy trong vòng đỏ đi đến cạnh đuôi ô tô xanh đang xoay đầu trên đường hẹp.": "赤い円の中のバイクが、狭い道で向きを変える青い車の後部の横に来ている。",
  "Người đi xe máy áp sát góc đuôi đúng lúc ô tô chuyển hướng để quay đầu.":
    "車がUターンのために向きを変えるちょうどそのとき、バイクの人が後ろの角のすぐ近くにいる。",
  "Xe máy nằm trong vòng vàng cạnh bánh rơ-moóc, khi đầu kéo tím đã hướng vào cổng kho bên phải.":
    "紫のトラクターが右の倉庫の門に向いたとき、バイクはトレーラーの車輪の横の黄色い円の中にいる。",
  "Bánh rơ-moóc cắt vào trong góc cua và tiến sát xe máy đang chạy cạnh thùng xe.": "トレーラーの車輪が内側を通り、荷台の横を走るバイクに迫っている。",
};
export default dict;
