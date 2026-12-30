// Từ điển Thoát Điểm Mù – nhóm 25 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao.":
    "港の中の三差路で、高く積まれたコンテナが両方向の視界を隠します。トラクターと構内の車は、交差する地点のすぐ近くで初めておたがいが見えます。",
  "Container xếp chồng cao che cả hai hướng tại ngã ba trong bãi cảng. Xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi đã sát điểm giao, trong khi cả hai đều cần quãng dài để dừng. Đi thật chậm, theo biển báo nội bộ và kiểm tra giao cắt trước khi qua.":
    "高く積まれたコンテナが、港の構内の三差路で両方向を隠します。トラクターと構内の車は、交差する地点の近くでようやくおたがいが見えますが、どちらも止まるには長い距離が必要です。とてもゆっくり走り、構内の標識に従い、通る前に交差する場所を確認します。",
  "Đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn.": "積まれた荷物が視界を遮るのに、コンテナ置き場内の三差路を通る。",
  "Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "とても低い速度に落とし、構内の道と警告標識に従い、通る前に交差する場所を確認する。",
  "Bạn lái xe đầu kéo trong bãi cảng, giữ nguyên tốc độ khi tới ngã ba. Container xếp cao ở góc che kín đường nhánh bên phải. Xe phục vụ bãi từ đó đi ra, hai bên chỉ thấy nhau khi đã sát điểm giao, xe đầu kéo nặng không dừng kịp.":
    "あなたは港の構内でトラクターを運転し、三差路でも速度をそのままにする。角に高く積まれたコンテナが右のわき道を完全に隠している。構内の車がそこから出てきて、交差する地点の近くで初めておたがいが見え、重いトラクターは間に合って止まれない。",
  "Gặp biển báo đường giao nhau, bạn giảm tốc rất thấp và bấm còi. Bạn dừng trước ngã ba, thấy xe phục vụ bãi đi ra từ bên phải nên nhường. Xe đó qua rồi, bạn nhìn lại hai phía, thấy trống mới đi chậm qua.":
    "交差の標識を見たあなたは、とても低い速度に落とし、クラクションを鳴らす。三差路の前で止まり、右から出てくる構内の車が見えるので譲る。その車が過ぎたら左右をもう一度見て、あいてからゆっくり通る。",
  "Đây là đường nội bộ (cảng, nhà máy): Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của khu vực.":
    "これは構内の道（港、工場）です。道路交通秩序・安全法が適用されるかどうかは、対象範囲とその区域の決まりをさらに確認する必要があります。",
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "港の中の三差路で、高く積まれたコンテナが両方向の視界を隠します。トラクターと構内の車は、交差する地点のすぐ近くで初めておたがいが見えます。危険の仕組みはコンテナヤードでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「積まれた荷物が視界を遮るのに、コンテナ置き場内の三差路を通る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Đầu kéo và xe nội bộ bị các khối container che tại ngã ba cảng.": "港の三差路で、トラクターと構内の車がコンテナに隠れている。",
  "Ngã ba trong bãi container, hàng container xếp cao sát góc giao.": "コンテナ置き場の三差路で、交差する角のすぐ近くにコンテナが高く積まれています。",
  "Đầu kéo container; xe phục vụ bãi; container xếp chồng.": "コンテナのトラクター、構内の車、積まれたコンテナ。",
  "Giả định: Lưu lượng thiết bị liên tục theo ca xếp dỡ, tốc độ hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：荷役の時間に機械が続けて通り、速度は制限されています。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển tốc độ và ưu tiên nội bộ cảng, gương cầu nếu có; không tự gán biển công cộng.":
    "合いそうな標識：港の構内の速度と優先の標識、あればカーブミラー。公道の標識を勝手に付けないこと。",
  "Chỉ huấn luyện trong bối cảnh khu vực hạn chế, người đi bộ quan sát mô phỏng chứ không tự vào cảng; giảm tốc, tuân theo điều phối. Phương án an toàn đề xuất: Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "制限された区域という設定での練習です。歩く人はシミュレーションを見るだけで、自分で港に入らないこと。減速し、誘導に従います。提案する安全な方法：とても低い速度に落とし、構内の道と警告標識に従い、通る前に交差する場所を確認する。",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên.":
    "フォークリフトやリーチスタッカーがコンテナの間を動きます。荷物、運転席の柱、大きな車体が、すぐ横の歩行者や小さな作業車を隠します。",
  "Kiện hàng, cột cabin và thân máy của xe nâng container che người đi bộ hay xe nhỏ ngay sát bên. Người điều khiển ngồi cao nên vùng sát thân máy gần như không nhìn thấy. Người đi bộ không bước vào vùng xe nâng làm việc, đi đúng lối dành riêng và liên lạc với người điều khiển khi cần.":
    "コンテナ用フォークリフトの荷物、運転席の柱、車体が、すぐ横の歩行者や小さな車を隠します。運転者は高い位置に座り、車体のすぐ近くはほとんど見えません。歩行者は作業範囲に入らず、決められた通路を歩き、必要なら運転者に連絡します。",
  "Đi bộ vào vùng mù thân xe nâng container đang làm việc.": "作業中のコンテナ用フォークリフトの横の死角に歩いて入る。",
  "Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "フォークリフトの作業範囲に入らない。決められた通路と警告に従い、必要なら運転者に連絡する。",
  "Bạn thấy xe nâng đang chạy tới nhưng nghĩ người lái cũng thấy mình, nên rời lối đi bộ, đi tắt chéo sang văn phòng bãi. Thùng container đang nâng nằm ngang trước mũi che kín người lái. Bạn đi vào đúng chỗ không ai nhìn thấy.":
    "あなたはフォークリフトが来るのに気づくが、運転者にも自分が見えていると思い、歩行通路を離れ、構内事務所へななめに近道する。持ち上げているコンテナが前に横たわり、運転者から完全に隠している。あなたはちょうど誰にも見えない場所に入る。",
  "Bạn đi hết lối đi bộ tới vạch sang ngang, dừng lại và gọi bộ đàm báo người lái xe nâng. Bạn chờ xe nâng qua hẳn, nhìn hai phía rồi mới đi trong vạch sang văn phòng bãi.":
    "あなたは歩行通路を横断の線まで歩き、止まって無線で運転者に知らせる。フォークリフトが完全に通り過ぎるのを待ち、左右を見てから、線の中を通って構内事務所へ歩く。",
  "Khu vực xe nâng, thiết bị cảng: chưa xác định được điều luật đường bộ phù hợp. Cần đối chiếu quy tắc an toàn của cảng và chuyên gia.":
    "フォークリフトと港の機械の区域：合う道路の法律の条項はまだ定まっていません。港の安全規則を専門家と照合する必要があります。",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên. Cơ chế nguy hiểm là điểm mù xe nâng chuyên dụng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ vào vùng mù thân xe nâng container đang làm việc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "フォークリフトやリーチスタッカーがコンテナの間を動きます。荷物、運転席の柱、大きな車体が、すぐ横の歩行者や小さな作業車を隠します。危険の仕組みはコンテナ用フォークリフトの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「作業中のコンテナ用フォークリフトの横の死角に歩いて入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ hoặc xe chuyên dụng nhỏ sát xe nâng container.": "コンテナ用フォークリフトのすぐ横にいる歩行者や小さな作業車。",
  "Bãi xếp container có reach stacker nâng kiện hàng cao.": "リーチスタッカーが荷物を高く持ち上げるコンテナ置き場。",
  "Xe nâng container lớn; người đi bộ hoặc xe kỹ thuật bên cạnh; chồng container.":
    "大きなコンテナ用フォークリフト、すぐ横の歩行者や作業車、積まれたコンテナ。",
  "Giả định: Lưu lượng hoạt động máy cao trong ca bốc xếp, người đi bộ phải bị hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：荷役の時間は機械が多く動くので、歩行者の立ち入りを制限する必要があります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển an toàn lao động, lối đi bộ cấm vào vùng máy hoạt động; không áp dụng biển đường phố.":
    "合いそうな標識：労働安全の標識、機械の作業範囲に入れない歩行通路。街の標識は使いません。",
  "Cột cabin, khối container và tầm với nâng tạo nhiều vùng mù; phải giữ vùng cách ly an toàn quanh máy nâng. Phương án an toàn đề xuất: Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "運転席の柱、コンテナ、持ち上げる範囲が多くの死角を作ります。機械のまわりに安全な立ち入り禁止の範囲を保ちます。提案する安全な方法：フォークリフトの作業範囲に入らない。決められた通路と警告に従い、必要なら運転者に連絡する。",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp.":
    "トラクターがトレーラーを置き場の枠へバックさせます。長い荷台の後ろに入る人や小さな車は、運転者から直接見えません。",
  "Rơ-moóc dài che hoàn toàn vùng phía sau khỏi tài xế đầu kéo đang lùi vào bãi. Người hoặc xe nhỏ đi vào đó nằm đúng trong đường lùi mà không ai thấy. Người đi bộ đứng ngoài hành lang lùi và theo người cảnh giới; tài xế chỉ lùi khi đã biết chắc phía sau trống.":
    "長いトレーラーが、置き場へバックするトラクターの運転者から後ろを完全に隠します。そこに入る人や小さな車は、バックする進路の中にいるのに誰にも見えません。歩行者はバックする通路の外に立って誘導員に従い、運転者は後ろがあいているとはっきり確かめたときだけバックします。",
  "Đi bộ phía sau rơ-moóc đang lùi trong bãi cảng.": "港の構内で、バック中のトレーラーの後ろを歩く。",
  "Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "バックする通路の外に立ち、誘導員と標識に従う。運転者は後ろの人や物の状況を把握できるときだけバックする。",
  "Bạn rời lối đi bộ, đi tắt ngay sau đuôi các ô container. Container bên cạnh che chiếc rơ-moóc đang lùi vào ô trống. Thùng dài che hết phía sau nên người lái không thấy bạn, xe vẫn lùi.":
    "あなたは歩行通路を離れ、コンテナの枠のすぐ後ろを近道する。横のコンテナが、あいた枠へバックするトレーラーを隠している。長い荷台が後ろを全部隠すので、運転者にはあなたが見えず、車はバックを続ける。",
  "Người cảnh giới đứng ngoài vùng xe lùi, chỗ người lái thấy trong gương, và ra hiệu dừng. Bạn đứng chờ trên lối đi bộ. Xe vào chỗ và dừng hẳn, người cảnh giới vẫy tay thì bạn mới đi qua.":
    "誘導員はバックする範囲の外、運転者のミラーに見える場所に立ち、止まれと合図する。あなたは歩行通路で待つ。車が枠に入って完全に止まり、誘導員が手で合図してから、あなたは通る。",
  "Khoản luật trích là trách nhiệm của người lái khi lùi xe. Bãi container là đường nội bộ: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của cảng.":
    "引用した条項は、バックするときの運転者の責任です。コンテナ置き場は構内の道なので、道路交通秩序・安全法が適用されるかどうかは、対象範囲と港の決まりをさらに確認する必要があります。",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ phía sau rơ-moóc đang lùi trong bãi cảng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トラクターがトレーラーを置き場の枠へバックさせます。長い荷台の後ろに入る人や小さな車は、運転者から直接見えません。危険の仕組みはコンテナヤードでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「港の構内で、バック中のトレーラーの後ろを歩く」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Đầu kéo lùi rơ-moóc, người hoặc xe nhỏ ở sau đuôi bị khuất.": "トレーラーをバックさせるトラクター、後部の後ろに隠れた人や小さな車。",
  "Bãi chờ cảng có ô container và đường thao tác lùi.": "コンテナの枠とバックする通路がある港の待機場。",
  "Đầu kéo đang lùi; rơ-moóc dài; nhân viên bãi/xe kỹ thuật nhỏ phía sau.": "バック中のトラクター、長いトレーラー、後ろの構内作業員や小さな作業車。",
  "Giả định: Thiết bị di chuyển theo từng chuyến, có nhiều người hướng dẫn đỗ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：機械は1台ずつ動き、駐車を誘導する人が何人もいます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ nội bộ, vạch ô đỗ; tín hiệu người hướng dẫn nếu có.":
    "合いそうな標識：構内の速度制限標識、駐車枠の線、あれば誘導員の合図。",
  "Đuôi rơ-moóc quét rộng khi lùi; cấm đi vào phần sau đầu kéo, ưu tiên người cảnh giới và vùng cấm. Phương án an toàn đề xuất: Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "バックするとトレーラーの後部は広く振れます。トラクターの後ろに入ることを禁じ、誘導員と立ち入り禁止の範囲を優先します。提案する安全な方法：バックする通路の外に立ち、誘導員と標識に従う。運転者は後ろの人や物の状況を把握できるときだけバックする。",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra.":
    "港へ続く道に長く並ぶコンテナが、わきの門から来る歩行者やバイクを隠します。外側の車線の車は、急に出る人に気づきにくくなります。",
  "Hàng container chờ vào cảng che người đi bộ và xe máy từ cổng phụ khỏi xe chạy ở làn ngoài. Người bước ra từ khe giữa hai xe lớn thì xe làn ngoài chỉ thấy họ khi đã quá gần. Chờ ở điểm sang đường nhìn rõ, nhìn qua giữa các xe rồi mới đi.":
    "港に入るのを待つコンテナの列が、わきの門から来る歩行者とバイクを、外側の車線の車から隠します。2台の大型車の間から人が出ると、外側の車線の車には近すぎて初めて見えます。よく見える横断場所で待ち、車の間から先を見てから進みます。",
  "Băng từ khe hàng xe container chờ cổng cảng ra đường.": "港の門を待つコンテナの列のすき間から道に出て渡る。",
  "Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "よく見える横断場所で待ち、大型車の間を確認する。並ぶ車のすき間から飛び出さない。",
  "Bạn từ cổng phụ ra, thấy hàng xe container đứng yên nên len qua khe giữa hai xe để sang đường cho nhanh. Thùng xe cao che kín làn trong. Bạn vừa ló ra thì xe máy đã tới sát, hai bên không kịp tránh.":
    "わきの門から出たあなたは、コンテナの列が動かないので、早く渡ろうと2台の間のすき間を抜ける。高い荷台が内側の車線を完全に隠している。出たとたん、バイクがもうすぐ横にいて、おたがいによけられない。",
  "Bạn đi trên vỉa hè tới vạch qua đường phía sau đuôi hàng xe, chỗ không có xe nào che. Bạn thấy xe máy đang tới nên dừng chờ. Xe qua rồi, bạn nhìn hai phía, thấy trống mới đi trong vạch.":
    "あなたは歩道を歩いて、車に隠れない列の最後尾の後ろの横断歩道まで行く。バイクが来るのが見えるので止まって待つ。過ぎたら左右を見て、あいてから線の中を歩く。",
  "Mô phỏng dựng trên đường dẫn vào cảng. Nếu đoạn đường do cảng quản lý thì còn phải kiểm tra phạm vi áp dụng của luật và nội quy của khu vực.":
    "港へ続く道を舞台にしたシミュレーションです。その道を港が管理する場合、法律の対象範囲と区域の決まりをさらに確認する必要があります。",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng từ khe hàng xe container chờ cổng cảng ra đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "港へ続く道に長く並ぶコンテナが、わきの門から来る歩行者やバイクを隠します。外側の車線の車は、急に出る人に気づきにくくなります。危険の仕組みはコンテナヤードでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「港の門を待つコンテナの列のすき間から道に出て渡る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy hoặc người đi bộ từ cổng phụ bị dãy container chờ cảng che.": "わきの門から来るバイクや歩行者が、港を待つコンテナの列に隠れている。",
  "Đường dẫn cảng có nhiều xe container nối đuôi sát lề và đường nhỏ cắt ngang.": "道路わきにコンテナ車が何台も続いて並び、小さな道が横切る港への道。",
  "Dãy container đứng chờ; xe máy từ cổng phụ; ô tô ở làn ngoài.": "待つコンテナの列、わきの門から来るバイク、外側の車線の車。",
  "Giả định: Đông theo giờ mở cổng cảng, xe xếp hàng tạo hành lang nhìn hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：港の門が開く時間は混み、並ぶ車のために見える通路が狭くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208/R.122 tại đường nhánh nếu thực tế có; biển cấm dừng, đỗ theo tuyến.":
    "合いそうな標識：実際にあればわき道のW.208/R.122。道に沿って停車・駐車禁止の標識。",
  "Dãy xe đỗ như bức tường dài, khác một xe đỗ đơn lẻ; không băng ngang hàng xe chờ rồi lao sang làn ngoài. Phương án an toàn đề xuất: Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "止まった車の列は長い壁のようで、1台の駐車車両とは違います。待つ列を横切り、外側の車線へ飛び出さないこと。提案する安全な方法：よく見える横断場所で待ち、大型車の間を確認する。並ぶ車のすき間から飛び出さない。",
  "Xe đầu kéo container tới ngã ba trong bãi cảng, xe phục vụ bãi từ đường nhánh đi ra sau góc container xếp cao.":
    "コンテナのトラクターが港の三差路に来て、高いコンテナの角の後ろのわき道から構内の車が出てくる。",
  "Container xếp chồng che đường nhánh, hai xe chỉ thấy nhau khi đã sát ngã ba.":
    "積まれたコンテナがわき道を隠し、三差路のすぐ近くで初めて2台がおたがいに見える。",
  "Xe nâng đang giữ một container ngang trước mũi, công nhân đi bộ ngay phía trước trong vùng người lái không nhìn thấy.":
    "フォークリフトが前でコンテナを横に持ち、作業員が運転者に見えない範囲のすぐ前を歩いている。",
  "Thùng container đang nâng che kín người đi bộ phía trước xe.": "持ち上げたコンテナが、車の前の歩行者を完全に隠している。",
  "Xe đầu kéo đang lùi rơ-moóc vào ô trống giữa hai dãy container, công nhân đi bộ sắp băng qua ngay phía sau.":
    "トラクターが2列のコンテナの間のあいた枠へトレーラーをバックさせ、作業員がすぐ後ろを横切ろうとしている。",
  "Phía sau rơ-moóc dài là chỗ người lái không nhìn thấy.": "長いトレーラーの後ろは、運転者に見えない場所。",
  "Công nhân len qua khe giữa hai xe container đang xếp hàng, xe máy chạy tới ở làn bên trong bị thùng xe che khuất.":
    "作業員が並ぶ2台のコンテナ車の間を抜け、内側の車線を来るバイクが荷台に隠れている。",
  "Hàng xe container che xe máy đang chạy tới.": "コンテナ車の列が、近づくバイクを隠している。",
};
export default dict;
