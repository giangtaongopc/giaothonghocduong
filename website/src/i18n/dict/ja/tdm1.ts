// Từ điển Thoát Điểm Mù – nhóm 1 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng.":
    "道路の端に止まった車が車線の一部をふさいでいます。後ろから来たバイクがよけようと急に左へハンドルを切り、そのとき別の車が後ろから近づいています。進路を変えるときに衝突する危険があります。",
  "Ô tô đỗ chiếm một phần làn buộc xe máy phải tránh sang trái. Ô tô phía sau đang đi lên đúng vùng mà người đi xe máy không thấy nếu chỉ nhìn về trước. Giảm tốc, nhìn gương, ngoảnh kiểm tra và bật xi nhan giúp người lái thấy xe sau, còn xe sau biết xe máy sắp tránh.":
    "止まった車が車線の一部をふさぎ、バイクは左へよけるしかありません。後ろの車は、前だけを見ていると気づけない位置を進んできます。減速し、ミラーを見て、振り返って確認し、ウインカーを出せば、バイクは後ろの車に気づき、後ろの車もバイクがよけることを知ることができます。",
  "Giật lái tránh xe đỗ khi chưa nhìn phía sau.": "後ろを見ないまま、急ハンドルで駐車車両をよける。",
  "Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "減速する。前後を見て、ミラーと死角を確認する。車線を変えるときは合図を出す。十分な空間があるときだけよける。",
  "Xe máy giật lái tránh xe đỗ, không nhìn gương: ô tô ở làn trái đang nằm trong vùng khuất sau trái.":
    "バイクがミラーを見ずに急ハンドルで駐車車両をよける。左の車線の車は、左後ろの死角に入っている。",
  "Xe máy giảm tốc, dừng sau xe đỗ, nhìn gương và ngoảnh kiểm tra, đợi ô tô qua rồi mới tránh.":
    "バイクは減速して駐車車両の後ろで止まり、ミラーを見て振り返って確認し、車が通り過ぎてからよける。",
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: giật lái tránh xe đỗ khi chưa nhìn phía sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "道路の端に止まった車が車線の一部をふさいでいます。後ろから来たバイクがよけようと急に左へハンドルを切り、そのとき別の車が後ろから近づいています。進路を変えるときに衝突する危険があります。危険の仕組みは駐車車両による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「後ろを見ないまま、急ハンドルで駐車車両をよける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp và xe đạp điện cần đổi quỹ đạo tránh vật cản; ô tô cũng có nguy cơ tương tự.":
    "バイク、自転車、電動自転車は障害物をよけるために進路を変える必要があります。車にも似た危険があります。",
  "Đường đô thị hai chiều có ô tô đỗ sát lề, làn bên trái vẫn có xe cùng chiều đi lên.":
    "道路の端に車が止まっている市街地の対面通行の道。左の車線には同じ方向の車が進んできます。",
  "Xe máy người chơi; ô tô đỗ sát mép phải; ô tô từ phía sau đang đi lên bên trái.": "プレーヤーのバイク、右端に止まった車、左側を後ろから進んでくる車。",
  "Giả định: Giờ đi làm hoặc tan học, lưu lượng trung bình; chỉ cần một xe phía sau là đủ tạo xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：通勤や下校の時間帯で、交通量は中くらい。後ろに1台いるだけで衝突の危険が生まれます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Không cần biển bắt buộc; P.130 hoặc P.131a chỉ đưa vào nếu tuyến đường thực sự cấm dừng/đỗ.":
    "合いそうな標識：必ず必要な標識はありません。P.130やP.131aは、その道が実際に駐停車禁止のときだけ使います。",
  "Đây là xung đột đổi hướng với xe phía sau, không phải xe đỗ trực tiếp che ô tô; phải kiểm tra gương và ngoảnh nhìn vùng khuất bên trái trước khi đánh lái. Phương án an toàn đề xuất: Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "これは進路を変えるときの後ろの車との衝突の危険で、駐車車両が相手の車を直接隠しているわけではありません。ハンドルを切る前に、ミラーを見て、左の死角を振り返って確認します。提案する安全な方法：減速する。前後を見て、ミラーと死角を確認する。車線を変えるときは合図を出す。十分な空間があるときだけよける。",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất.":
    "歩行者が道路沿いに止まった2台の車の間を抜けて車道に出ます。歩行者も、近づいてくる運転者も、止まった車でおたがいが見えません。",
  "Hai ô tô đỗ che người đi bộ khỏi tầm mắt người lái xe đang tới, và che luôn chiếc xe đó khỏi tầm mắt người đi bộ. Bước ra từ khe xe thì hai bên chỉ thấy nhau khi đã quá gần. Ra chỗ thông thoáng, dừng lại nhìn hai phía rồi mới qua thì hai bên thấy nhau từ xa.":
    "止まった2台の車が、近づく運転者から歩行者を隠し、歩行者からもその車両を隠しています。すき間から出ると、おたがいに気づいたときにはもう近すぎます。見通しのよい場所へ行き、止まって左右を見てから渡れば、おたがいに遠くから見えます。",
  "Bước ngay từ khe xe đỗ xuống phần đường có xe chạy.": "駐車車両のすき間から、車が走る部分へそのまま踏み出す。",
  "Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "止まった車の間を横切らない。見通しのよい場所へ行き、止まって左右を見て、渡ってよい場所で安全なときに渡る。",
  "Người đi bộ len khe hai xe đỗ rồi bước thẳng xuống đường; người lái xe máy chỉ thấy người đó khi đã quá gần.":
    "歩行者が2台の駐車車両のすき間を抜けて、そのまま道路に出る。バイクの運転者が気づいたときにはもう近すぎる。",
  "Người đi bộ đi tới chỗ thông thoáng, dừng ở mép đường, nhìn hai phía, chờ xe máy qua rồi mới sang.":
    "歩行者は見通しのよい場所まで行き、道路の端で止まって左右を見て、バイクが通り過ぎてから渡る。",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bước ngay từ khe xe đỗ xuống phần đường có xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "歩行者が道路沿いに止まった2台の車の間を抜けて車道に出ます。歩行者も、近づいてくる運転者も、止まった車でおたがいが見えません。危険の仕組みは駐車車両による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「駐車車両のすき間から、車が走る部分へそのまま踏み出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ, đặc biệt người đi bộ nhỏ tuổi; phương tiện có thể va chạm gồm xe máy, xe đạp điện và ô tô.":
    "歩行者、特に小さい子どもの歩行者。衝突するおそれがあるのはバイク、電動自転車、車です。",
  "Đường trước cổng trường hoặc đường dân cư có hai ô tô đỗ nối tiếp cùng một lề.": "校門前や住宅地の道で、同じ側に2台の車が前後に並んで止まっています。",
  "Hai ô tô đứng yên; người đi bộ lọt giữa hai xe; xe máy đang tới ngoài làn lưu thông.": "止まっている2台の車、その間にいる歩行者、車線を近づいてくるバイク。",
  "Giả định: Tan học hoặc giờ phụ huynh đưa đón thường đông; cũng nguy hiểm khi đường ít xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校時や保護者の送り迎えの時間は混みやすい。車が少ないときも危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225 gần trường; W.224 hoặc I.423a/b và vạch qua đường tại vị trí có bố trí lối sang đường.":
    "合いそうな標識：学校の近くはW.225。横断場所がある所はW.224またはI.423a/bと横断歩道。",
  "Hai bên không thấy nhau cho đến khi trẻ vượt mép đầu hoặc đuôi xe; không được chọn khe giữa hai xe làm lối sang đường. Phương án an toàn đề xuất: Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "子どもが車の前や後ろの端を越えるまで、おたがいに見えません。2台の車のすき間を横断場所に選んではいけません。提案する安全な方法：止まった車の間を横切らない。見通しのよい場所へ行き、止まって左右を見て、渡ってよい場所で安全なときに渡る。",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột.":
    "交差点の角ぎりぎりに止まった車が、わき道から来るバイクの視界を遮ります。2台がおたがいに気づくのは、衝突しうる場所に近づいてからです。",
  "Ô tô dừng sát góc ngã tư che kín tầm nhìn từ đường nhánh ra đường chính. Người ở đường nhánh không thấy xe trên đường chính, và xe kia cũng không thấy họ. Giảm tốc, dừng ở chỗ nhìn rõ hai phía rồi nhường xe đường chính thì hai xe không gặp nhau giữa giao lộ.":
    "交差点の角ぎりぎりに止まった車が、わき道から大通りへの見通しを完全に遮っています。わき道の人からは大通りの車が見えず、その車からもわき道の人が見えません。減速し、左右がよく見える所で止まり、大通りの車に譲れば、交差点の中で出会うことはありません。",
  "Lao khỏi đường nhánh vì nghĩ đường chính đang vắng.": "大通りがすいていると思いこみ、わき道から飛び出す。",
  "Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "左右がよく見える位置まで減速して進み、必要なら止まる。優先道路の車両に譲ってから交差点に入る。",
  "Xe máy lao ra khỏi đường nhánh vì tưởng đường chính vắng; ô tô bị xe đỗ ở góc che khuất.":
    "大通りがすいていると思ったバイクがわき道から飛び出す。車は角に止まった車に隠れている。",
  "Xe máy dừng ở mép đường nhánh, nhích đầu xe tới chỗ nhìn rõ, nhường ô tô trên đường chính rồi mới rẽ.":
    "バイクはわき道の端で止まり、よく見える所まで少しずつ前に出て、大通りの車に譲ってから曲がる。",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao khỏi đường nhánh vì nghĩ đường chính đang vắng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "交差点の角ぎりぎりに止まった車が、わき道から来るバイクの視界を遮ります。2台がおたがいに気づくのは、衝突しうる場所に近づいてからです。危険の仕組みは駐車車両による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「大通りがすいていると思いこみ、わき道から飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện từ đường nhánh và ô tô/xe máy chạy trên trục chính.": "わき道から来るバイクや電動自転車と、大通りを走る車やバイク。",
  "Ngã ba, ngã tư khu dân cư hoặc hẻm thông ra đường chính, xe đỗ ngay gần góc.":
    "住宅地のT字路や十字路、大通りにつながる路地で、角のすぐ近くに車が止まっています。",
  "Ô tô đỗ che góc quan sát; xe máy từ đường nhánh; ô tô chạy trên đường chính.": "角の見通しを遮る駐車車両、わき道から来るバイク、大通りを走る車。",
  "Giả định: Trung bình, nhiều chuyến xe nối nhau trên trục chính; đường vắng vẫn không đồng nghĩa an toàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらいで、大通りでは車が次々と続きます。道がすいていても、安全とは限りません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.207 trên đường ưu tiên; chọn đúng hướng biển, không ghép tùy tiện.":
    "合いそうな標識：優先でない側の道にあればW.208またはR.122、優先道路にはW.207。向きに合う標識を選び、勝手に組み合わせないこと。",
  "Thiết kế góc nhìn từ đầu hẻm; vị trí quan sát an toàn không được lấn sâu vào quỹ đạo xe trên đường chính. Phương án an toàn đề xuất: Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "路地の出口からの視点で作ります。安全に確認できる位置は、大通りの車の進路に深く入りこんではいけません。提案する安全な方法：左右がよく見える位置まで減速して進み、必要なら止まる。優先道路の車両に譲ってから交差点に入る。",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn.":
    "配達のトラックやバンが道路沿いに止まっています。その車の前から歩行者が現れ、となりの車線の運転者は気づくのが遅れます。",
  "Xe van giao hàng đỗ ven đường che khoảng đường ngay trước đầu xe. Người đi bộ bước ra từ đó không thấy xe đang tới, còn người lái chỉ thấy họ khi đã sát. Giảm tốc và đi cách xa thân xe van giúp có thêm thời gian để dừng kịp.":
    "道路沿いに止まった配達のバンが、すぐ前の道路を隠しています。そこから出てきた歩行者には近づく車両が見えず、運転者も間近になるまで歩行者が見えません。減速してバンの車体から離れて走れば、止まるための時間が増えます。",
  "Vượt sát xe van mà không dự phòng người đi bộ bất ngờ.": "歩行者が急に出てくることを考えずに、バンのすぐ横を追い越す。",
  "Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "減速し、横の間隔を広げ、配達車の前から人が現れたら止まれるようにする。見通しが足りないときは追い越さない。",
  "Xe máy giữ 32 km/h sát thân xe giao hàng; người đi bộ khuất sau đầu xe, phát hiện thì không kịp dừng.":
    "バイクが32 km/hのまま配達車のすぐ横を走る。歩行者は車の前に隠れていて、気づいたときには止まりきれない。",
  "Xe máy giảm còn khoảng 15 km/h khi đi ngang xe đỗ, giữ cách thân xe, nên kịp dừng nhường người đi bộ.":
    "バイクは止まった車の横を通るとき約15 km/hに落とし、車体から離れて走るので、歩行者に譲って止まることができる。",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát xe van mà không dự phòng người đi bộ bất ngờ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "配達のトラックやバンが道路沿いに止まっています。その車の前から歩行者が現れ、となりの車線の運転者は気づくのが遅れます。危険の仕組みは駐車車両による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「歩行者が急に出てくることを考えずに、バンのすぐ横を追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp, xe đạp điện và ô tô đi ngang xe tải giao hàng; người đi bộ là đối tượng bị khuất.":
    "配達トラックの横を通るバイク、自転車、電動自転車、車。隠れて見えないのは歩行者です。",
  "Đường phố có cửa hàng hoặc chợ, xe van giao hàng dừng ven đường sát luồng xe chạy.":
    "店や市場のある通りで、配達のバンが車の流れのすぐそばに止まっています。",
  "Xe van hoặc xe tải giao hàng đỗ; người đi bộ xuất hiện từ trước mũi xe; xe máy đi sát bên xe giao hàng.":
    "止まった配達のバンやトラック、その前から現れる歩行者、配達車のすぐ横を走るバイク。",
  "Giả định: Cao trong khung giờ giao nhận hàng hoặc giờ chợ; có thể chỉ một xe máy đang tới. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：荷物の受け渡しや市場の時間帯は多い。近づいてくるのがバイク1台だけのこともあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.224 ở đoạn có người đi bộ cắt ngang; P.130/P.131a nếu vị trí có lệnh cấm; không tự thêm biển.":
    "合いそうな標識：歩行者が横切る区間はW.224。その場所に禁止の規制があればP.130/P.131a。勝手に標識を足さないこと。",
  "Người đi bộ ló ra từ đầu xe giao hàng chứ không đi giữa hai xe đỗ. Giữ khoảng cách ngang với xe van để còn thời gian xử lý. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "歩行者は配達車の前から現れます。2台の駐車車両の間からではありません。対応する時間を残すため、バンとの横の間隔を保ちます。提案する安全な方法：減速し、横の間隔を広げ、配達車の前から人が現れたら止まれるようにする。見通しが足りないときは追い越さない。",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện.":
    "バイクが止まった車をよけて対向側にはみ出しますが、その車とカーブのせいで対向車が見えにくくなっています。",
  "Ô tô đỗ và khúc cong cùng che phần đường ngược chiều. Người lấn trái để tránh xe đỗ không thấy xe đối diện, và xe đối diện cũng không thấy họ cho đến khi đã gần. Dừng sau xe đỗ, nhìn hết đoạn cần tránh rồi nhường xe ngược chiều thì không bị kẹt giữa đường.":
    "止まった車とカーブが、いっしょに対向側の道路を隠しています。左にはみ出してよける人には対向車が見えず、対向車からも近づくまでその人が見えません。止まった車の後ろで止まり、よけるのに必要な区間を全部見て対向車に譲れば、道の真ん中で動けなくなることはありません。",
  "Lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều.": "対向側がよく見えないうちに、左にはみ出して駐車車両をよける。",
  "Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "止まった車の後ろで停止または減速し、よけるのに必要な区間を全部確認する。障害物が自分の側にあるときは対向車に譲る。",
  "Xe máy lấn trái vượt xe đỗ ngay trước khúc cua; nhà và cây che ô tô đang tới.":
    "バイクがカーブのすぐ手前で左にはみ出して駐車車両を追い越す。家と木が近づく車を隠している。",
  "Xe máy dừng sau xe đỗ, chờ ô tô ngược chiều qua hết, rồi mới tránh khi phần đường trống.":
    "バイクは止まった車の後ろで止まり、対向車が通り過ぎるのを待ち、道があいてからよける。",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが止まった車をよけて対向側にはみ出しますが、その車とカーブのせいで対向車が見えにくくなっています。危険の仕組みは駐車車両による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「対向側がよく見えないうちに、左にはみ出して駐車車両をよける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện và ô tô phải tránh xe đang đỗ trên phần đường hẹp.": "狭い道に止まった車をよけるバイク、電動自転車、車。",
  "Đường hai chiều nhỏ, hơi cong; ô tô đỗ chiếm một phần làn khiến xe hai bánh phải tránh sang trái.":
    "少しカーブした狭い対面通行の道。止まった車が車線の一部をふさぎ、二輪車は左へよけるしかありません。",
  "Một ô tô đứng yên; xe máy tìm cách vượt qua; xe ngược chiều ở sau khúc cong.": "止まっている車1台、追い越そうとするバイク、カーブの先の対向車。",
  "Giả định: Lưu lượng thấp đến trung bình nhưng không thể thấy hết xe đối diện từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量は少ないから中くらいですが、遠くから対向車をすべて見ることはできません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201a/b nếu có đoạn cua nguy hiểm; W.203 nếu đường thực sự thu hẹp; không bắt buộc biển riêng.":
    "合いそうな標識：危険なカーブがあればW.201a/b、道が実際に狭くなるならW.203。専用の標識は必須ではありません。",
  "Cần đợi tầm nhìn đủ xa về phía đối diện trước khi tránh; không đánh đồng với BM001 vì nguy cơ chính ở đây là xe ngược chiều. Phương án an toàn đề xuất: Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "よける前に、対向側が十分遠くまで見えるのを待ちます。ここでの主な危険は対向車なので、BM001と同じものと考えないこと。提案する安全な方法：止まった車の後ろで停止または減速し、よけるのに必要な区間を全部確認する。障害物が自分の側にあるときは対向車に譲る。",
  "Nhiều ô tô đậu hàng dài trên đường Alexandre de Rhodes, quận 1, TP.HCM - Ảnh: THANH HIỆP":
    "ホーチミン市1区アレクサンドル・ドゥ・ロード（Alexandre de Rhodes）通りに長い列で止まる車 - 写真：THANH HIỆP",
  "Xe máy ở làn phải giữa ô tô xám đỗ sát lề và ô tô xanh đang tiến lên ở làn bên trái.":
    "右の車線のバイク。端に止まった灰色の車と、左の車線を進んでくる青い車の間にいる。",
  "Chiếc ô tô đỗ chiếm chỗ phía trước, còn ô tô xanh đang tiến lên từ phía sau.": "止まった車が前の場所をふさぎ、青い車が後ろから進んでくる。",
  "Người áo xanh đứng trong khe giữa hai ô tô đỗ, một xe máy đỏ đang đến ở phía sau ô tô xám.":
    "青い服の人が2台の駐車車両のすき間に立ち、灰色の車の後ろから赤いバイクが近づいている。",
  "Thân ô tô xám che người sắp bước ra đường khỏi tầm nhìn của người đi xe máy.":
    "灰色の車の車体が、これから道路に出る人をバイクの運転者の視界から隠している。",
  "Xe máy ra từ đường nhánh, cạnh ô tô xám đỗ sát góc và ô tô xanh đang đi trên đường chính.":
    "わき道から出るバイク。横には角ぎりぎりに止まった灰色の車、大通りには走っている青い車。",
  "Ô tô đỗ sát góc làm người ở đường nhánh khó thấy xe đang chạy trên đường chính.":
    "角ぎりぎりに止まった車のせいで、わき道の人には大通りを走る車が見えにくい。",
  "Từ tay lái xe máy, thấy một người áo xanh bước ra giữa đường cạnh đầu xe giao hàng màu kem.":
    "バイクのハンドル越しに、クリーム色の配達車の前の横から青い服の人が道路に出てくるのが見える。",
  "Người đi bộ vừa bước ra khỏi phần đường bị thân xe giao hàng che khuất.": "歩行者が、配達車の車体で隠れていた部分から出てきたところ。",
  "Xe máy đi về phía đoạn đường hẹp có ô tô xám đỗ bên phải và ô tô đỏ vừa ra khỏi khúc cua.":
    "バイクが、右に灰色の車が止まった狭い区間へ向かい、赤い車がカーブを抜けてきたところ。",
  "Ô tô đỗ và khúc cua làm người đi xe máy khó thấy ô tô đang tới từ chiều ngược lại.":
    "止まった車とカーブのせいで、バイクの運転者には反対側から来る車が見えにくい。",
  "Ô tô dừng, đỗ sát lề đường chiếm một phần không gian lưu thông. Người điều khiển xe máy không giảm tốc, không quan sát gương chiếu hậu và không kiểm tra vùng khuất phía sau trước khi đánh lái sang trái để tránh xe đỗ. Trong khi đó, ô tô phía sau đang tiến đến, tạo nguy cơ va chạm ngang hoặc va chạm từ phía sau.":
    "道路の端に駐停車した車が、通行する空間の一部をふさいでいます。バイクの運転者は、減速もせず、ミラーも見ず、後ろの死角も確認しないまま、左へハンドルを切ってよけます。そのとき後ろから車が近づいていて、側面衝突や追突の危険が生まれます。",
  "Xe đạp, xe đạp điện, xe gắn máy, xe máy điện và xe mô tô. Tình huống cũng có thể xảy ra đối với ô tô khi tránh phương tiện đang dừng, đỗ bên đường.":
    "自転車、電動自転車、原付、電動バイク、オートバイ。道路沿いに駐停車した車両をよける車でも起こります。",
  "Đường đô thị hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ hoặc đường có mặt cắt ngang hẹp. Thường gặp tại những tuyến đường không có khu vực đỗ xe riêng biệt và xe dừng, đỗ chiếm một phần không gian lưu thông.":
    "市街地の対面通行の道、住宅地の道、校門前の道、市場沿いの道、幅の狭い道。専用の駐車場所がなく、駐停車した車が通行空間の一部をふさぐ道でよく起こります。",
  "Ba phương tiện chính: xe máy do người chơi điều khiển; ô tô đang đỗ sát lề phải; ô tô đang lưu thông cùng chiều từ phía sau. Phương tiện bổ sung có thể gồm xe đạp, xe máy khác hoặc ô tô đi ngược chiều để tăng độ khó.":
    "主な車両は3台。プレーヤーが運転するバイク、右端に駐車した車、後ろから同じ方向に走る車。難しくするために自転車、別のバイク、対向車を加えられます。",
  "Mật độ giao thông trung bình đến cao, thường có nhiều xe máy và ô tô lưu thông cùng chiều. Tình huống vẫn có thể xảy ra khi đường vắng. Nguy cơ tăng vào giờ đi học, tan trường, giờ đi làm và tan ca.":
    "交通量は中くらいから多めで、同じ方向に走るバイクや車が多いのが普通です。道がすいていても起こります。登校、下校、出勤、退勤の時間帯は危険が高まります。",
  "Tình huống không bắt buộc có biển báo. Các biển trên là những lựa chọn tùy theo bối cảnh thực tế, không nhất thiết xuất hiện đồng thời. Không mặc định ô tô đỗ xe trái phép.":
    "この場面に標識は必須ではありません。上の標識は実際の環境に応じた候補で、すべて同時に現れるとは限りません。車が違法に駐車していると決めつけないこと。",
  "Nguy cơ chính là người đi xe máy không quan sát đầy đủ phía sau trước khi thay đổi quỹ đạo. Ô tô đang đỗ tạo ra nhu cầu tránh xe nhưng không nhất thiết trực tiếp che khuất ô tô phía sau.\n\nCần mô phỏng vùng quan sát qua gương chiếu hậu, vùng mù bên trái, tín hiệu chuyển hướng và quỹ đạo của hai phương tiện. Không kết hợp tình huống mở cửa ô tô đột ngột vì đó là một cơ chế nguy hiểm khác.":
    "主な危険は、バイクの運転者が進路を変える前に後ろを十分に確認しないことです。止まった車はよける必要を生みますが、後ろの車を直接隠しているとは限りません。\n\nミラーで見える範囲、左の死角、方向の合図、2台の軌跡を再現する必要があります。車のドアが急に開く場面とは組み合わせないこと。それは別の仕組みの危険です。",
  "Ô tô dừng, đỗ quá gần góc giao lộ, che khuất tầm nhìn giữa người điều khiển xe máy từ đường nhánh và phương tiện đang lưu thông trên đường chính. Người đi xe máy không giảm tốc hoặc không quan sát đầy đủ trước khi tiến vào giao lộ. Hai phương tiện chỉ phát hiện được nhau khi đã đến gần khu vực xung đột, làm tăng nguy cơ va chạm.":
    "交差点の角に近すぎる場所に駐停車した車が、わき道のバイクの運転者と大通りを走る車両の間の視界を遮ります。バイクの運転者は減速しない、または十分に確認しないまま交差点に入ります。2台は衝突しうる場所の近くに来て初めて気づき、衝突の危険が高まります。",
  "Thường xảy ra đối với xe đạp, xe đạp điện, xe gắn máy, xe máy điện, xe mô tô và ô tô đi từ đường nhánh ra đường chính. Các phương tiện đỗ có kích thước lớn như SUV, xe bán tải, xe tải, xe khách và xe buýt có thể làm tăng phạm vi che khuất tầm nhìn.":
    "わき道から大通りに出る自転車、電動自転車、原付、電動バイク、オートバイ、車でよく起こります。SUV、ピックアップトラック、トラック、長距離バス、路線バスなど大きな車が止まっていると、隠れる範囲が広がります。",
  "Đường đô thị, đường nội khu dân cư, đường hẻm nối với đường chính, ngã ba, ngã tư và các giao lộ không có đèn tín hiệu. Đặc biệt nguy hiểm tại những nơi có mặt đường hẹp, phương tiện đỗ sát góc giao lộ hoặc tầm nhìn từ đường nhánh bị hạn chế.":
    "市街地の道、住宅地の道、大通りにつながる路地、T字路、十字路、信号のない交差点。道幅が狭い所、角ぎりぎりに車が止まっている所、わき道からの見通しが悪い所は特に危険です。",
  "Ba phương tiện chính gồm một ô tô đang đỗ sát góc giao lộ, một xe máy do người chơi điều khiển từ đường nhánh và một xe máy hoặc ô tô đang lưu thông trên đường chính. Có thể bổ sung phương tiện đi từ hướng đối diện ở các cấp độ khó hơn.":
    "主な車両は3台。交差点の角ぎりぎりに止まった車、プレーヤーがわき道から運転するバイク、大通りを走るバイクまたは車。難しいレベルでは反対方向からの車両を加えられます。",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng vào giờ cao điểm, giờ đi học, tan trường và tại các khu dân cư đông đúc. Đề xuất mật độ giao thông trung bình cho kịch bản mô phỏng cơ bản.":
    "道がすいているときも含め、どんな交通量でも起こります。ラッシュ時、登下校の時間、人の多い住宅地では危険が高まります。基本のシミュレーションには中くらいの交通量を提案します。",
  "Tùy tổ chức giao thông thực tế, có thể xuất hiện biển W.208 – Giao nhau với đường ưu tiên; R.122 – Dừng lại; W.207 – Giao nhau với đường không ưu tiên; W.205 – Đường giao nhau; I.401 – Bắt đầu đường ưu tiên; P.130 – Cấm dừng xe và đỗ xe; P.131a – Cấm đỗ xe. Có thể bố trí vạch dừng xe 7.1 hoặc vạch nhường đường 7.2 phù hợp. Không bố trí đồng thời các biển có nội dung mâu thuẫn.":
    "実際の交通の仕組みに応じて、標識W.208 – 優先道路との交差、R.122 – 止まれ、W.207 – 優先でない道路との交差、W.205 – 道路の交差、I.401 – 優先道路の始まり、P.130 – 駐停車禁止、P.131a – 駐車禁止が現れることがあります。場所に合わせて停止線7.1や譲れの線7.2を置けます。意味が矛盾する標識を同時に置かないこと。",
  "Đây là tình huống khuất tầm nhìn hai chiều tại giao lộ. Kích thước ô tô đỗ, khoảng cách từ xe đỗ đến mép đường giao nhau, góc giao lộ và tốc độ phương tiện ảnh hưởng trực tiếp đến khả năng phát hiện nguy hiểm. Người điều khiển xe máy cần giảm tốc, quan sát hai hướng, dừng nếu cần và nhường đường theo biển báo, tín hiệu và quy tắc giao nhau. Không được tiến sâu vào làn xe đang lưu thông chỉ để quan sát. Không mặc định đường rộng hơn luôn là đường ưu tiên.":
    "これは交差点で双方向とも見通しが悪い場面です。止まった車の大きさ、交わる道の端までの距離、交差点の角度、車両の速度が、危険に気づく早さに直接影響します。バイクの運転者は減速し、左右を見て、必要なら止まり、標識、信号、交差点の規則に従って譲る必要があります。見るためだけに、車が走る車線へ深く入ってはいけません。広い道が必ず優先道路だと決めつけないこと。",
  "Hai ô tô đỗ ven đường che khuất tầm nhìn giữa học sinh đi bộ và người điều khiển phương tiện đang lưu thông. Học sinh len qua khoảng trống giữa hai xe rồi bước xuống lòng đường khi chưa quan sát đầy đủ. Hai bên chỉ phát hiện được nhau khi khoảng cách đã quá gần, làm tăng nguy cơ va chạm.":
    "道路沿いに止まった2台の車が、歩いている生徒と走行中の運転者の間の視界を遮ります。生徒は2台のすき間を抜け、十分に確認しないまま車道に出ます。おたがいに気づくのは距離が近くなりすぎてからで、衝突の危険が高まります。",
  "Tình huống thường xảy ra giữa người đi bộ và các phương tiện đang lưu thông như xe đạp, xe đạp điện, xe gắn máy, xe mô tô, ô tô con, xe tải và xe buýt. Các phương tiện có thân xe cao như SUV, xe bán tải, xe tải và xe khách khi đỗ ven đường có thể làm tăng mức độ che khuất học sinh.":
    "歩行者と、自転車、電動自転車、原付、オートバイ、乗用車、トラック、バスなど走行中の車両の間でよく起こります。SUV、ピックアップトラック、トラック、長距離バスなど車高の高い車が道路沿いに止まっていると、生徒はさらに隠れやすくなります。",
  "Đường đô thị một chiều hoặc hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ và các tuyến đường có nhiều ô tô đỗ nối tiếp sát lề. Nguy cơ tăng tại những đoạn đường có tầm nhìn hạn chế hoặc thiếu vị trí sang đường thuận tiện cho người đi bộ.":
    "市街地の一方通行や対面通行の道、住宅地の道、校門前の道、市場沿いの道、多くの車が端に並んで止まる道。見通しが悪い所や、歩行者が渡りやすい場所のない所では危険が高まります。",
  "Hai ô tô đang đỗ nối tiếp nhau sát lề đường; một xe máy hoặc ô tô đang lưu thông trên đường; một học sinh đi bộ chuẩn bị sang đường từ khoảng trống giữa hai ô tô. Có thể bổ sung phương tiện đi ngược chiều ở các cấp độ khó hơn.":
    "道路の端に前後に並んで止まった2台の車、道路を走るバイクまたは車、2台のすき間から渡ろうとする生徒。難しいレベルでは対向車を加えられます。",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng tại khu vực có nhiều xe dừng, đỗ vào giờ đưa đón học sinh, giờ tan trường và giờ cao điểm. Mật độ giao thông trung bình được đề xuất cho kịch bản mô phỏng cơ bản.":
    "道がすいているときも含め、どんな交通量でも起こります。送り迎え、下校、ラッシュの時間に駐停車が多い場所では危険が高まります。基本のシミュレーションには中くらいの交通量を提案します。",
  "Các biển báo trên được lựa chọn tùy theo hiện trường. Không bắt buộc xuất hiện đồng thời và không mặc định hai ô tô đang đỗ trái phép. Cần đối chiếu quy chuẩn báo hiệu đường bộ hiện hành trước khi dựng chính thức.":
    "上の標識は現場に合わせて選びます。同時に現れるとは限らず、2台の車が違法駐車だと決めつけないこと。正式に作る前に、現行の道路標識の基準と照合する必要があります。",
  "Đây là tình huống khuất tầm nhìn hai chiều. Học sinh không nhìn thấy phương tiện đang tới và người lái xe cũng không nhìn thấy học sinh do thân ô tô đang đỗ che khuất. Chiều cao của học sinh, chiều cao phương tiện đỗ, khoảng cách giữa hai xe và tốc độ phương tiện đang lưu thông ảnh hưởng đến khả năng phát hiện nguy hiểm.\n\nHọc sinh cần tránh sang đường giữa hai xe đỗ, lựa chọn vị trí thông thoáng, dừng lại quan sát hai hướng và chỉ qua đường tại nơi được phép khi an toàn. Người điều khiển phương tiện cần giảm tốc khi đi qua khu vực có tầm nhìn hạn chế.":
    "これは双方向とも見えない場面です。止まった車の車体に隠れて、生徒には近づく車両が見えず、運転者にも生徒が見えません。生徒の身長、止まった車の高さ、2台の間隔、走る車両の速度が、危険に気づく早さに影響します。\n\n生徒は止まった車の間を渡るのを避け、見通しのよい場所を選び、止まって左右を確認し、渡ってよい場所で安全なときだけ渡ります。運転者は見通しの悪い場所を通るとき減速する必要があります。",
};
export default dict;
