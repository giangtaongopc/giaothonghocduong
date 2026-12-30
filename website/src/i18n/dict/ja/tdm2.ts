// Từ điển Thoát Điểm Mù – nhóm 2 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau.":
    "小さい子どもが、後退しようとするSUVのすぐ後ろに座っていたり遊んでいたりします。運転者にはミラーでもリアウインドーでも子どもが見えないことがあります。",
  "Trẻ nhỏ ngồi chơi sát đuôi xe SUV thấp hơn kính sau, nên tài xế không thấy trẻ qua gương hay kính. Chỉ nhìn gương rồi lùi là đưa xe vào đúng chỗ trẻ ngồi. Dừng lại, kiểm tra trực tiếp quanh đuôi xe và chờ trẻ ra xa rồi mới lùi chậm.":
    "SUVのすぐ後ろで遊ぶ小さい子どもはリアウインドーより低いので、運転者にはミラーでも窓でも見えません。ミラーだけ見て後退すると、車は子どもがいる場所へ向かいます。止まって車の後ろを直接確かめ、子どもが離れてからゆっくり後退します。",
  "Cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em.": "車のすぐ後ろに子どもがいないか確かめずに後退する。",
  "Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "車を止める。直接見て、ミラーやカメラも使い、必要なら人に手伝ってもらう。子どもが後退する範囲から離れたことを確かめてから動かす。",
  "Tài xế lên xe lùi ngay, chỉ nhìn gương; trẻ ngồi sát đuôi xe nằm hoàn toàn trong vùng khuất.":
    "運転者は車に乗るとすぐ、ミラーだけ見て後退する。車のすぐ後ろに座る子どもは完全に死角の中にいる。",
  "Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm.":
    "運転者は車のまわりを一周して子どもに気づき、中へ連れて行ってからゆっくり後退する。",
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小さい子どもが、後退しようとするSUVのすぐ後ろに座っていたり遊んでいたりします。運転者にはミラーでもリアウインドーでも子どもが見えないことがあります。危険の仕組みは後退時の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「車のすぐ後ろに子どもがいないか確かめずに後退する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ là trẻ nhỏ; phương tiện gây nguy cơ chính là SUV hoặc bán tải đang lùi.":
    "歩行者は小さい子ども。主な危険を生むのは後退するSUVやピックアップトラックです。",
  "Sân nhà, sân trường hoặc bãi đỗ có trẻ chơi gần mũi và đuôi xe.": "家の庭、校庭、駐車場などで、子どもが車の前や後ろの近くで遊んでいます。",
  "Trẻ nhỏ thấp hơn mép kính; SUV chuẩn bị lùi; người lái và người trông trẻ.": "窓の下の端より背の低い子ども、後退しようとするSUV、運転者と子どもを見守る人。",
  "Giả định: Giao thông rất thưa; nguy cơ vẫn nghiêm trọng ngay trong sân kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車はとても少ない。それでも、囲まれた庭の中でも危険は重大です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Không có biển báo đường bộ bắt buộc; biển cảnh báo trẻ em nội bộ nếu cơ sở có sử dụng.":
    "合いそうな標識：必須の道路標識はありません。施設で使っていれば、内部用の子ども注意の表示。",
  "Thấp hơn đường nhìn qua kính và gương; trước khi lùi phải kiểm tra trực tiếp quanh xe, không xem camera lùi là bảo đảm tuyệt đối. Phương án an toàn đề xuất: Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "子どもは窓やミラーを通した視線より低い位置にいます。後退の前に車のまわりを直接確かめ、バックカメラを絶対の保証と考えないこと。提案する安全な方法：車を止める。直接見て、ミラーやカメラも使い、必要なら人に手伝ってもらう。子どもが後退する範囲から離れたことを確かめてから動かす。",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế.":
    "トラックが狭い路地へゆっくり後退しています。歩行者が荷台の後ろを横切ろうとしますが、運転者の視界は限られています。",
  "Thùng xe tải dài che người đi bộ khỏi tài xế đang lùi vào hẻm. Người băng ngang sau thùng xe đi đúng vào đường lùi mà tài xế không thấy. Đứng ngoài đường lùi và chờ xe dừng hẳn thì người đi bộ không ở trong vùng nguy hiểm lúc nào.":
    "長い荷台が、路地へ後退する運転者から歩行者を隠します。荷台の後ろを横切る人は、運転者に見えない後退の進路へそのまま入ります。進路の外に立ち、トラックが完全に止まるのを待てば、危険な範囲に入ることはありません。",
  "Người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát.":
    "歩行者が後退中のトラックの後ろを横切る、または死角を確認しないまま運転者が後退する。",
  "Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "後退の進路から離れ、トラックが止まるのを待つ。運転者は車の後ろを確認し、合図を出し、必要なら誘導する人に頼む。",
  "Người đi bộ băng qua sau thùng xe tải đang lùi; tài xế không nhìn thấy, người đi bộ lại tưởng xe sẽ dừng.":
    "歩行者が後退中のトラックの後ろを横切る。運転者には見えず、歩行者は車が止まってくれると思っている。",
  "Người đi bộ đứng cách xa, đợi xe tải lùi hẳn vào hẻm rồi mới đi qua.": "歩行者は離れて立ち、トラックが路地に入りきるのを待ってから通る。",
  "Khoản về lùi xe là trách nhiệm của tài xế xe tải.": "後退に関する項は、トラックの運転者の責任です。",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トラックが狭い路地へゆっくり後退しています。歩行者が荷台の後ろを横切ろうとしますが、運転者の視界は限られています。危険の仕組みは後退時の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「歩行者が後退中のトラックの後ろを横切る、または死角を確認しないまま運転者が後退する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ, xe máy và xe đạp điện gần xe tải lùi.": "後退するトラックの近くの歩行者、バイク、電動自転車。",
  "Đường hẻm nhỏ nhận hàng, phía sau xe tải ít diện tích quan sát.": "荷物を受け取る狭い路地で、トラックの後ろは見える範囲がわずかです。",
  "Xe tải thùng lùi vào hẻm; người đi bộ cố băng ngang phía sau; người cảnh giới nếu có.":
    "路地へ後退する箱型トラック、後ろを横切ろうとする歩行者、いれば見張りの人。",
  "Giả định: Lưu thông ít nhưng người và xe cùng dùng một không gian rất hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通は少ないが、人と車がとても狭い空間をいっしょに使います。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Có thể bố trí biển hạn chế xe tải hoặc biển công trường tùy nơi; không bắt buộc.":
    "合いそうな標識：場所によってトラック制限の標識や工事の標識を置けます。必須ではありません。",
  "Thùng xe tải che người phía sau; tài xế phải lùi khi điều kiện bảo đảm, có người hướng dẫn khi cần, người đi bộ chờ xe hoàn tất. Phương án an toàn đề xuất: Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "トラックの荷台が後ろの人を隠します。運転者は安全な条件がそろったときに後退し、必要なら誘導する人に頼み、歩行者は後退が終わるのを待ちます。提案する安全な方法：後退の進路から離れ、トラックが止まるのを待つ。運転者は車の後ろを確認し、合図を出し、必要なら誘導する人に頼む。",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế.":
    "向かい合って止まった2台の車が同時に共用の通路へ後退します。止まった車と柱が、それぞれの運転者の横の視界を遮ります。",
  "Hai xe đỗ đối diện cùng lùi ra một lối đi, trong khi xe bên cạnh và cột đỗ che tầm nhìn ngang của cả hai tài xế. Mỗi người đều nghĩ lối đi đang trống. Dừng ngay khi thấy xe kia cũng lùi, nhường lượt rồi kiểm tra hai bên thì mỗi lúc chỉ một xe di chuyển.":
    "向かい合って止まった2台が同じ通路へ後退し、となりの車と柱が両方の運転者の横の視界を遮ります。どちらも通路はあいていると思っています。相手も後退していると気づいたらすぐ止まり、順番を譲り、左右を確認すれば、一度に動くのは1台だけになります。",
  "Hai xe cùng lùi mà không nhường và không nhìn chéo hai bên.": "2台が同時に後退し、譲らず、斜め左右も見ない。",
  "Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "向かいの車も後退していると気づいたらすぐ止まる。合図を交わして順番を譲り、左右を確認してから続ける。",
  "Hai tài xế cùng lùi ra lối đi, xe đỗ hai bên và cột che tầm nhìn ngang, hai đuôi xe va nhau.":
    "2人の運転者が同時に通路へ後退する。両側の車と柱が横の視界を遮り、2台の後部がぶつかる。",
  "Bạn lùi rất chậm từng chút, thấy xe đối diện đang lùi thì dừng, nhường xe kia ra trước.":
    "あなたは少しずつとてもゆっくり後退し、向かいの車の後退に気づいて止まり、先に出てもらう。",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng lùi mà không nhường và không nhìn chéo hai bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "向かい合って止まった2台の車が同時に共用の通路へ後退します。止まった車と柱が、それぞれの運転者の横の視界を遮ります。危険の仕組みは後退時の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「2台が同時に後退し、譲らず、斜め左右も見ない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô trong bãi xe; người đi bộ và xe máy đi ngang lối chung cũng bị ảnh hưởng.": "駐車場の車。共用の通路を通る歩行者やバイクも影響を受けます。",
  "Bãi xe có hai ô đỗ đối diện và lối chạy chung ở giữa, có thể có cột bê tông.":
    "向かい合う2つの駐車枠と、その間の共用の通路がある駐車場。コンクリートの柱があることもあります。",
  "Hai ô tô cùng bắt đầu lùi; cột và xe đỗ ở bên cạnh; người điều khiển từng xe.": "同時に後退を始める2台の車、横の柱と駐車車両、それぞれの車の運転者。",
  "Giả định: Tốc độ bãi xe rất chậm, lưu lượng tăng vào lúc trả xe hoặc tan ca. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：駐車場内の速度はとても低く、車を取りに来る時間や退勤時に交通が増えます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn một chiều và tốc độ nội bộ bãi xe nếu có; không cần biển đường bộ cố định.":
    "合いそうな標識：あれば駐車場内の一方通行や速度の表示。固定の道路標識は必要ありません。",
  "Hai xe lùi có thể cùng vào một điểm giao; phải quan sát chéo, nhường nhau theo tổ chức bãi xe và dừng nếu mất tầm nhìn. Phương án an toàn đề xuất: Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "後退する2台が同じ地点に入ることがあります。斜めも見て、駐車場の決まりに従って譲り合い、見えなくなったら止まります。提案する安全な方法：向かいの車も後退していると気づいたらすぐ止まる。合図を交わして順番を譲り、左右を確認してから続ける。",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang.":
    "車が家の庭や、すき間のない門から道路へ後退します。塀が、横切る自転車やバイクを隠します。",
  "Tường rào cổng nhà che kín hai bên đường, nên tài xế lùi ra không thấy xe đạp, xe máy đang đi ngang. Người đi đường cũng chỉ thấy đuôi xe khi nó đã nhô ra. Lùi thật chậm, dừng ở mép cổng để nhìn hai phía, nhờ người cảnh giới khi cần thì hai bên có thời gian thấy nhau.":
    "門の塀が道路の両側を完全に隠すので、後退して出る運転者には横切る自転車やバイクが見えません。道路の人にも、車の後部が出てきて初めて見えます。とてもゆっくり後退し、門の端で止まって左右を見て、必要なら人に誘導してもらえば、おたがいに気づく時間ができます。",
  "Lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới.": "車は来ないと決めこみ、すき間のない門から道路へ速く後退する。",
  "Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "後ろと左右を確認し、必要なら人に誘導してもらう。とてもゆっくり、後ろの道路が安全なときだけ後退する。",
  "Ô tô lùi thẳng ra đường; tường rào cao che xe đạp đang đi sát cổng, hai bên chỉ thấy nhau khi đuôi xe đã ra lòng đường.":
    "車がまっすぐ道路へ後退する。高い塀が門のすぐそばを走る自転車を隠し、車の後部が車道に出てからおたがいに気づく。",
  "Ô tô dừng ở mép cổng, nhích đuôi xe thật chậm (tốt nhất có người đứng ngoài hướng dẫn), chờ xe đạp qua rồi mới lùi ra.":
    "車は門の端で止まり、とてもゆっくり後部を出し（外で誘導する人がいるのが一番よい）、自転車が通り過ぎてから後退して出る。",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が家の庭や、すき間のない門から道路へ後退します。塀が、横切る自転車やバイクを隠します。危険の仕組みは後退時の死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「車は来ないと決めこみ、すき間のない門から道路へ速く後退する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô lùi từ nhà; xe đạp, xe máy và người đi bộ chạy dọc phố.": "家から後退する車、通りを走る自転車、バイク、歩行者。",
  "Cổng nhà kín, tường rào cao sát ranh đường, xe phải lùi ngang lối đi bộ.":
    "すき間のない門と、境界ぎりぎりの高い塀。車は歩行者の通り道を横切って後退するしかありません。",
  "Ô tô từ sân nhà; xe đạp hoặc xe máy đi ngang ngoài cổng; tường chắn hai bên.": "庭から出る車、門の外を横切る自転車やバイク、両側の塀。",
  "Giả định: Sáng đi học và chiều tan tầm có nhiều xe hai bánh; nguy hiểm cả khi ít người. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：朝の登校と夕方の退勤の時間は二輪車が多い。人が少ないときも危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển khu dân cư hoặc giới hạn tốc độ có thể có; không đặt biển bắt buộc riêng tại từng cổng.":
    "合いそうな標識：住宅地や制限速度の標識があることもあります。門ごとに専用の標識を置く必要はありません。",
  "Tường cổng che cả hai phía; ưu tiên bố trí người quan sát ngoài cổng hoặc dừng kiểm tra, không lùi mù qua vỉa hè. Phương án an toàn đề xuất: Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "門の塀が両側を隠します。門の外で見る人を置くか、止まって確認するのがよく、見えないまま歩道を横切って後退しないこと。提案する安全な方法：後ろと左右を確認し、必要なら人に誘導してもらう。とてもゆっくり、後ろの道路が安全なときだけ後退する。",
  "Một trẻ nhỏ ở trong vòng đỏ phía sau chiếc SUV màu xám trước cửa ga-ra.": "車庫の前にある灰色のSUVの後ろ、赤い円の中に小さい子どもがいる。",
  "Trẻ ở ngay vùng mù phía sau SUV, nơi tài xế khó thấy trước khi lùi.": "子どもはSUVの後ろの死角の中にいて、後退の前に運転者からは見えにくい。",
  "Người áo xanh đứng trong vòng đỏ ở miệng hẻm, cạnh phía sau xe tải thùng trắng đang lùi.":
    "路地の入口の赤い円の中に青い服の人が立ち、横に後退中の白い箱型トラックの後部がある。",
  "Thùng xe tải che người đi bộ đang đứng sát phía xe lùi vào hẻm.": "路地へ後退する側のすぐそばに立つ歩行者を、トラックの荷台が隠している。",
  "Hai ô tô xanh và đỏ cùng lùi vào lối đi giữa hai dãy xe đỗ đối diện.": "青と赤の2台の車が、向かい合う駐車の列の間の通路へ同時に後退している。",
  "Xe đỗ và cột trong bãi hạn chế góc nhìn khi hai ô tô cùng lùi ra lối chung.": "2台が同時に共用の通路へ後退するとき、止まった車と柱が見える範囲をせばめる。",
  "Ô tô xanh lùi chéo qua cổng tường xám khi một người đi xe đạp tới sát bờ đường.":
    "青い車が灰色の塀の門から斜めに後退して出るとき、自転車の人が道路の端に来ている。",
  "Tường cạnh cổng che xe đạp cho tới khi ô tô đã lùi ra gần lòng đường.": "車が車道の近くまで後退するまで、門の横の塀が自転車を隠している。",
};
export default dict;
